// Halden Terrace civilian simulation & transportation runtime:
// - Street speeder traffic and scheduled freight deliveries (instanced trafficGeos, yielding & solid)
// - Public transit stops with boarding, destination selection, fare, travel & arrival
// - Vehicle access: adopt nearby street speeders or hail a Terrace Runabout at the East Arrival Gate
// - Occupational NPCs (freight porters, maintenance techs, campaign-reactive security patrols) via addStation
import { THREE, G, V3, Kit, mats, clamp, angDelta } from './core.js';
import { roots, addProvider } from './world.js';
import { addStation } from './crowd.js';
import { trafficGeos, carSpec } from './ships.js';
import { registerGround, groundFor, makeGround } from './ground.js';
import { enterRover, removeVehicle, P } from './player.js';
import { cityGroundSupport } from './surface-network.js';
import { spend } from './commerce.js';
import { isFree } from './liberation.js';
import { env } from './city.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import {
  HALDEN_BOULEVARD, HALDEN_FREIGHT_LOOP, HALDEN_SPEEDERS,
  HALDEN_TRANSIT_STOPS, transitDestinations, transitFare,
  HALDEN_WORK_ROSTER, haldenDutyLine, loopLength, loopPose, inWay,
} from './halden-activity-plan.js';

export const SHOW_RANGE = 230, HIDE_RANGE = 260;
const CAR_SCALE = 1.3, ADOPT_REACH = 7, RUNABOUT_TYPE = 'halden-runabout', RUNABOUT_FARE = 20;
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), at = new THREE.Vector3(), sz = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0), ZERO = new THREE.Vector3(0, 0, 0), col = new THREE.Color();

let state = null, adopted = null, hailHandle = null;

function ensureRunaboutType() {
  if (groundFor('city', RUNABOUT_TYPE)) return RUNABOUT_TYPE;
  const spec = carSpec(0);
  registerGround('city', RUNABOUT_TYPE, {
    spec: { ...spec, name: 'Terrace runabout', max: 20, boost: 28, bodyHeight: 2.2 },
    maxRise: 0.7, maxDrop: 0.9, support: cityGroundSupport,
    build() {
      const geo = trafficGeos()[0];
      const group = new THREE.Group(), inner = new THREE.Group();
      const lit = new THREE.Mesh(geo.lit, mats.lit), glow = new THREE.Mesh(geo.glow, mats.glow);
      lit.scale.setScalar(CAR_SCALE); glow.scale.setScalar(CAR_SCALE);
      inner.add(lit, glow); group.add(inner);
      return { group, inner, seatY: 0.85, dispose() {} };
    },
    animate(v, speed, dt) {
      v.clock = (v.clock || 0) + dt;
      v.inner.position.y = Math.sin(v.clock * 2.5) * 0.03 + Math.min(0.1, Math.abs(speed) * 0.004);
    },
  });
  return RUNABOUT_TYPE;
}

function dropAdopted() {
  if (!adopted) return;
  const { v, onRelease } = adopted;
  adopted = null;
  if (v && G.veh !== v) removeVehicle(v);
  onRelease?.();
}

function boardRunabout(x, y, z, yaw, onRelease = null) {
  dropAdopted();
  const type = ensureRunaboutType();
  const v = makeGround(type, 'city', V3(x, y + carSpec(0).rest, z), yaw);
  if (!v) { onRelease?.(); return false; }
  adopted = { v, onRelease };
  enterRover(v);
  return true;
}

function openTransitMenu(stop) {
  if (G.mode !== 'foot' || G.zone !== 'city') return;
  const free = isFree('halden');
  const dests = transitDestinations(stop.id, free);
  const opts = dests.map(d => {
    const fareLabel = d.cost === 0 ? 'Free' : `${d.cost} cr`;
    return {
      t: `${d.name} — ${fareLabel}`,
      off: d.cost > 0 && G.credits < d.cost,
      f: () => {
        if (G.mode !== 'foot' || G.zone !== 'city') return;
        if (d.cost > 0 && !spend(d.cost)) return ui.toast('Not enough credits for the fare.', 'bad');
        const travel = () => {
          G.api.placeAtPoint(d.at[0], d.at[1], d.at[2]);
          audio.sfx('ui');
          ui.banner(d.name, d.local ? 'Halden Public Transit' : `Concord Shuttle · ${d.blurb}`);
          G.api.save?.();
        };
        if (typeof ui.fade === 'function') {
          ui.fade(true, 0.2).then(() => { travel(); ui.fade(false, 0.35); });
        } else travel();
      },
    };
  });
  if (stop.id === 'halden-east-gate') {
    const hireCost = free ? Math.ceil(RUNABOUT_FARE / 2) : RUNABOUT_FARE;
    opts.push({
      t: `Hail Terrace Runabout — ${hireCost} cr`,
      off: G.credits < hireCost,
      f: () => {
        if (G.mode !== 'foot' || G.zone !== 'city') return;
        if (!spend(hireCost)) return ui.toast('Not enough credits.', 'bad');
        if (!boardRunabout(256, 0, 144, Math.PI / 2)) return ui.toast('Lane is blocked right now.', 'bad');
        ui.toast('Terrace runabout ready on the east lane.', 'good');
      },
    });
  }
  ui.choose({
    name: `Halden Transit · ${stop.name}`,
    sub: free ? 'Port Watch · Free local service' : 'Terrace Loop & Concord Shuttle',
    text: `${stop.blurb}. Board for local districts or take the Concord Shuttle to connected quarters.`,
    opts: [...opts, { t: 'Leave' }],
  });
}

function nearestHaldenCar(x, z, reach) {
  if (!state || !state.shown) return null;
  let best = null, bd = reach;
  for (const c of state.cars) {
    if (c.freight || c.held) continue;
    const d = Math.hypot(c.pose.x - x, c.pose.z - z);
    if (d < bd) { bd = d; best = c; }
  }
  return best && {
    x: best.pose.x, y: 0, z: best.pose.z,
    yaw: Math.atan2(-best.pose.dx, -best.pose.dz),
    hold: () => { best.held = true; best.v = 0; },
    release: () => { best.held = false; },
  };
}

function build(pl) {
  const group = new THREE.Group();
  group.name = 'halden-activity';
  roots.city.add(group);

  // 1. Instanced street speeders & freight hauler (reuses ships.js trafficGeos, no shadows)
  const geos = trafficGeos();
  const hulls = new Map();
  for (const model of new Set(HALDEN_SPEEDERS.map(s => s.model))) {
    const count = HALDEN_SPEEDERS.filter(s => s.model === model).length;
    const lit = new THREE.InstancedMesh(geos[model].lit, mats.lit, count);
    const glow = new THREE.InstancedMesh(geos[model].glow, mats.glow, count);
    lit.frustumCulled = glow.frustumCulled = false;
    lit.receiveShadow = true;
    lit.name = 'halden-traffic-' + model;
    glow.name = 'halden-traffic-glow-' + model;
    group.add(lit, glow);
    hulls.set(model, { lit, glow, n: 0 });
  }

  const loops = {
    boulevard: { ...HALDEN_BOULEVARD, len: loopLength(HALDEN_BOULEVARD.pts) },
    freight: { ...HALDEN_FREIGHT_LOOP, len: loopLength(HALDEN_FREIGHT_LOOP.pts) },
  };
  const cars = HALDEN_SPEEDERS.map(s => {
    const lp = loops[s.loop];
    const h = hulls.get(s.model), idx = h.n++;
    h.lit.setColorAt(idx, col.setHex(s.color));
    const startS = s.frac * lp.len;
    return {
      ...s, lp, h, idx, s: startS, v: 0, dwell: 0, lastStop: -1, held: false,
      pose: loopPose(lp.pts, startS, {}),
      box: { x0: 0, x1: 0, y0: 0, y1: 1.7, z0: 0, z1: 0 },
    };
  });

  // 2. Transit stop posts (single batched Kit mesh) + interaction handles
  const k = new Kit();
  const handles = [];
  for (const stop of HALDEN_TRANSIT_STOPS) {
    const [sx, sy, sz0] = stop.at;
    k.box(sx, sy + 0.75, sz0, 0.24, 1.5, 0.24, 0x2c2c32, { flat: true });
    k.box(sx, sy + 1.65, sz0, 0.85, 0.48, 0.14, 0x20242c, { flat: true });
    k.box(sx, sy + 1.65, sz0 + 0.08, 0.7, 0.32, 0.02, 0x59d8ff, { glow: 1.0 });
    handles.push(G.api.interact({
      zone: 'city', pos: V3(sx, sy, sz0), r: 2.8, footOnly: true,
      label: `Board Halden Transit (${stop.name})`,
      f: () => openTransitMenu(stop),
    }));
  }
  const postsMesh = k.build({ cast: false });
  postsMesh.name = 'halden-transit-posts';
  group.add(postsMesh);

  // 3. Dynamic collision provider for active street speeders
  const unprovide = addProvider('city', (x, z, r, out) => {
    if (!state?.shown) return;
    for (const c of cars) {
      if (c.held) continue;
      const b = c.box;
      if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
    }
  });

  // 4. Occupational NPCs via addStation (0 extra draw calls)
  const workers = [];
  if (pl.people) {
    for (const w of HALDEN_WORK_ROSTER) {
      const [x, y, z] = w.from || w.at;
      const yaw = w.yaw ?? Math.atan2(w.to[0] - w.from[0], w.to[2] - w.from[2]);
      const free = isFree('halden');
      const a = addStation(pl, {
        name: w.name,
        job: w.duty === 'patrol' && free ? 'port watch' : w.job,
        x, y, z, yaw, seed: w.seed,
        coat: w.duty === 'patrol' && free ? w.freeCoat : w.coat,
      });
      a.duty = { kind: w.duty, t: (w.seed % 17) * 0.37, stride: null };
      a.crewTalk = () => {
        const line = haldenDutyLine(w, G.flags, { rain: env.rain || 0, night: env.night?.value || 0 }, G.heat || 0);
        ui.toast(`${a.name} (${a.job}): "${line}"`, 'info');
      };
      workers.push({ spec: w, actor: a, leg: 1, rest: 0 });
    }
  }

  return { pl, group, hulls, cars, handles, postsMesh, unprovide, workers, shown: true };
}

function stepTraffic(dt) {
  const step = Math.min(dt, 0.1);
  const me = G.player?.body?.p;
  for (let i = 0; i < state.cars.length; i++) {
    const c = state.cars[i];
    if (c.held) continue;
    if (c.dwell > 0) {
      c.dwell -= step;
      c.v = 0;
    } else {
      const q = c.pose;
      const blocked =
        (me && Math.abs(me.y) < 2.5 && inWay(q, me.x, me.z, 9.5, 2.4)) ||
        (G.vehicles || []).some(v => v.zone === 'city' && Math.abs(v.pos.y) < 3 && inWay(q, v.pos.x, v.pos.z, 11, 2.8)) ||
        state.cars.some((o, j) => o !== c && !o.held && inWay(q, o.pose.x, o.pose.z, 9.5, 2.4) && !(j > i && inWay(o.pose, q.x, q.z, 9.5, 2.4)));
      c.v = blocked ? 0 : Math.min(c.lp.speed, c.v + step * 6);
      c.s += c.v * step;
      loopPose(c.lp.pts, c.s, c.pose);
      if (c.freight && c.lp.stops) {
        for (let si = 0; si < c.lp.stops.length; si++) {
          const st = c.lp.stops[si];
          if (si !== c.lastStop && Math.hypot(c.pose.x - st.x, c.pose.z - st.z) < 1.2) {
            c.lastStop = si;
            c.dwell = c.lp.dwell;
            c.v = 0;
            break;
          }
        }
      }
    }
    const along = Math.abs(c.pose.dx) > 0.5, hx = along ? 2.1 : 1.15, hz = along ? 1.15 : 2.1;
    c.box.x0 = c.pose.x - hx; c.box.x1 = c.pose.x + hx;
    c.box.z0 = c.pose.z - hz; c.box.z1 = c.pose.z + hz;
  }

  for (const c of state.cars) {
    if (c.held) {
      m4.compose(at.set(0, -50, 0), q4, ZERO);
    } else {
      const yaw = Math.atan2(-c.pose.dx, -c.pose.dz);
      q4.setFromAxisAngle(UP, yaw);
      m4.compose(at.set(c.pose.x, carSpec(c.model).rest, c.pose.z), q4, sz.setScalar(CAR_SCALE));
    }
    c.h.lit.setMatrixAt(c.idx, m4);
    c.h.glow.setMatrixAt(c.idx, m4);
  }
  for (const h of state.hulls.values()) {
    h.lit.instanceMatrix.needsUpdate = true;
    h.glow.instanceMatrix.needsUpdate = true;
  }
}

function stepWorkers(dt, pos) {
  const free = isFree('halden');
  for (const w of state.workers) {
    const a = w.actor;
    a.duty.t += dt;
    a.duty.stride = null;
    if (w.spec.duty === 'patrol') {
      a.job = free ? 'port watch' : w.spec.job;
      a.co = free ? w.spec.freeCoat : w.spec.coat;
      if (a.down || a.hurt > 0 || a.talk > 0) continue;
      if (w.rest > 0) { w.rest -= dt; continue; }
      const tgt = w.leg ? w.spec.to : w.spec.from;
      const dx = tgt[0] - a.x, dz = tgt[2] - a.z, D = Math.hypot(dx, dz);
      const blocked = pos && G.mode === 'foot' && Math.hypot(pos.x - a.x, pos.z - a.z) < 1.4 && (pos.x - a.x) * dx + (pos.z - a.z) * dz > 0;
      if (blocked) continue;
      if (D < 0.08) { w.leg ^= 1; w.rest = w.spec.rest; continue; }
      a.yaw += angDelta(a.yaw, Math.atan2(dx, dz)) * clamp(dt * 5, 0, 1);
      const step = Math.min(D, w.spec.speed * dt);
      a.x += (dx / D) * step; a.z += (dz / D) * step;
      a.ph += step * 3.4; a.duty.stride = a.ph;
      a.stationary[0] = a.x; a.stationary[2] = a.z;
    }
  }
}

export function initHaldenActivity(pl) {
  if (!pl || pl.id !== 'halden' || state) return state;
  state = build(pl);
  stepTraffic(0);
  return state;
}

export function updateHaldenActivity(pos, dt = 0) {
  if (G.zone !== 'city' || !pos) { releaseHaldenActivity(); return; }
  if (adopted && G.veh !== adopted.v && Math.hypot(pos.x - adopted.v.pos.x, pos.z - adopted.v.pos.z) > 26) {
    dropAdopted();
  }
  if (!state) {
    const pl = G.places?.find(p => p.id === 'halden');
    if (pl) initHaldenActivity(pl);
  }
  if (!state) return;
  const d = Math.hypot(pos.x - state.pl.x, pos.y - state.pl.y, pos.z - state.pl.z);
  const shown = state.shown ? d < HIDE_RANGE : d < SHOW_RANGE;
  state.shown = state.group.visible = shown;
  if (!shown) return;
  stepTraffic(dt);
  stepWorkers(dt, pos);

  // Update street speeder boarding prompt when on foot near a moving speeder
  hailHandle?.remove(); hailHandle = null;
  if (G.mode === 'foot' && !adopted) {
    const car = nearestHaldenCar(pos.x, pos.z, ADOPT_REACH);
    if (car) {
      hailHandle = G.api.interact({
        zone: 'city', pos: V3(car.x, car.y, car.z), r: ADOPT_REACH, footOnly: true,
        label: 'Board Terrace runabout',
        f: () => {
          if (G.mode !== 'foot' || G.zone !== 'city') return;
          car.hold();
          boardRunabout(car.x, car.y, car.z, car.yaw, car.release);
        },
      });
    }
  }
}

export function releaseHaldenActivity() {
  hailHandle?.remove(); hailHandle = null;
  dropAdopted();
  if (!state) return;
  const s = state;
  state = null;
  for (const h of s.handles) h.remove();
  s.unprovide();
  for (const h of s.hulls.values()) { h.lit.dispose(); h.glow.dispose(); }
  s.postsMesh.traverse(o => o.geometry?.dispose());
  s.group.removeFromParent();
}

export const haldenActivityState = () => state;
export { nearestHaldenCar };
