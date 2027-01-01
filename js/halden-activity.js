// Halden Terrace civilian simulation & transportation runtime:
// - Street speeder traffic and scheduled freight deliveries (instanced trafficGeos, yielding & solid)
// - Public transit stops with boarding, destination selection, fare, travel & arrival
// - Vehicle access: promote nearby street speeders through transport-runtime
// - Occupational NPCs (freight porters, maintenance techs, campaign-reactive security patrols) via addStation
import { THREE, G, V3, mats, clamp, angDelta } from './core.js';
import { roots, addProvider } from './world.js';
import { addStation } from './crowd.js';
import { trafficGeos, carSpec } from './ships.js';
import { spend } from './commerce.js';
import { isFree } from './liberation.js';
import { env } from './city.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { adoptCityVehicle } from './transport-city.js';
import {
  HALDEN_BOULEVARD, HALDEN_FREIGHT_LOOP, HALDEN_SPEEDERS,
  HALDEN_TRANSIT_STOPS, transitDestinations, transitFare,
  HALDEN_WORK_ROSTER, haldenDutyLine, loopLength, loopPose, inWay,
} from './halden-activity-plan.js';

export const SHOW_RANGE = 230, HIDE_RANGE = 260;
const CAR_SCALE = 1.3, ADOPT_REACH = 7;
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), at = new THREE.Vector3(), sz = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0), ZERO = new THREE.Vector3(0, 0, 0), col = new THREE.Color();

let state = null, hailHandle = null, hailCar = null, transit = false;

const reachHandle = h => !!h && G.handles.includes(h) && G.player?.body?.p &&
  Math.abs(h.pos.y - G.player.body.p.y) <= 3.2 &&
  Math.hypot(h.pos.x - G.player.body.p.x, h.pos.z - G.player.body.p.z) <= h.r;
const liveMount = current => !!current && state === current && current.shown &&
  G.places?.find(p => p.id === 'halden') === current.pl && G.zone === 'city';
function openTransitMenu(stop, current, handle) {
  const blocked = transitBlocked();
  if (blocked || !liveMount(current) || !reachHandle(handle)) return ui.toast(blocked || 'That transit stop is no longer available.', 'info');
  const flags = G.flags, body = G.player.body, free = isFree('halden');
  const opts = transitDestinations(stop.id, free).flatMap(d => {
    const target = transitTarget(d);
    if (!target) return [];
    const fareLabel = d.cost === 0 ? 'Free' : `${d.cost} cr`;
    return [{
      t: `${d.name} — ${fareLabel}`,
      off: d.cost > 0 && G.credits < d.cost,
      f: () => travelTransit({ destination: d, target: { place: target.place, at: [...target.at] }, stop, current, handle, flags, body }),
    }];
  });
  ui.choose({
    name: `Halden Transit · ${stop.name}`,
    sub: free ? 'Port Watch · Free local service' : 'Terrace Loop & Concord Shuttle',
    text: `${stop.blurb}. Board for local districts or take the Concord Shuttle to connected quarters.`,
    opts: [...opts, { t: 'Leave' }],
  });
}

const transitBlocked = (duringFade = false) => {
  if (G.prologueActive || G.crossing || (!duringFade && G.frozen) || G.mode !== 'foot' || G.zone !== 'city' || !G.player?.alive) return 'Halden Transit is outside this scene.';
  if (G.heat >= 1) return 'The transit line is holding for patrol clearance. Lose the pursuit first.';
  if (G.api.busy?.()) return 'Finish the active job before using fast transit.';
  return '';
};
function transitTarget(destination) {
  if (destination.local) {
    const at = destination.at;
    return state?.pl && Array.isArray(at) ? { at, place: state.pl } : null;
  }
  const place = G.places?.find(p => p.zone === 'city' && p.id === destination.id && p.spots?.spawn);
  return place ? { at: [place.spots.spawn.x, place.spots.spawn.y, place.spots.spawn.z], place } : null;
}
async function travelTransit(quote) {
  const { destination, target, stop, current, handle, flags, body } = quote;
  const valid = duringFade => {
    if (flags !== G.flags || body !== G.player?.body || !liveMount(current) ||
        !reachHandle(handle) || transitBlocked(duringFade)) return false;
    const d = transitDestinations(stop.id, isFree('halden')).find(q => q.id === destination.id && q.local === destination.local);
    const t = d && transitTarget(d);
    return !!t && d.cost === destination.cost && t.place === target.place &&
      t.at.every((n, i) => Number.isFinite(n) && n === target.at[i]);
  };
  const blocked = transitBlocked();
  if (transit || !body || !valid(false) || destination.cost > G.credits || typeof G.api.placeAtPoint !== 'function') {
    if (blocked) ui.toast(blocked, 'info');
    else if (destination.cost > G.credits) ui.toast('Not enough credits for the fare.', 'bad');
    else ui.toast('That transit offer is no longer available.', 'info');
    return false;
  }
  const from = body.p.clone(), frozen = G.frozen;
  transit = true; G.frozen = true;
  let faded = false;
  try {
    faded = await ui.fade(true, .2);
    if (faded === false || !valid(true) || body.p.distanceTo(from) > 2 || !spend(destination.cost)) return false;
    try {
      if (G.api.placeAtPoint(...target.at) === false) { G.credits += destination.cost; return false; }
    } catch (error) {
      G.credits += destination.cost; throw error;
    }
    G.last = target.place.id; G.lastZone = target.place.zone;
    audio.sfx('ui');
    ui.banner(destination.name, destination.local ? 'Halden Public Transit' : `Concord Shuttle · ${destination.blurb}`);
    G.api.save?.();
    return true;
  } finally {
    transit = false;
    if (G.flags === flags && G.player?.body === body && G.zone === 'city' && G.mode === 'foot' && !G.crossing) G.frozen = frozen;
    if (faded !== false && !G.crossing) ui.fade(false, .35);
  }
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
    source: best,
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

  // 2. Transit interactions use the approved walk/door points. No extra sign meshes.
  const handles = []; let mounted;
  for (const stop of HALDEN_TRANSIT_STOPS) {
    const [sx, sy, sz0] = stop.at;
    const handle = G.api.interact({
      zone: 'city', pos: V3(sx, sy, sz0), r: 2.8, footOnly: true,
      label: `Board Halden Transit (${stop.name})`,
      f: () => openTransitMenu(stop, mounted, handle),
    });
    handles.push(handle);
  }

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
        const p = G.player?.body?.p;
        if (!liveMount(mounted) || G.mode !== 'foot' || !G.player?.alive || !p || !pl.people.includes(a) || a.down || a.in ||
            Math.abs(a.y - p.y) > 3.2 || Math.hypot(a.x - p.x, a.z - p.z) > 2.1) return;
        const line = haldenDutyLine(w, G.flags, { rain: env.rain || 0, night: env.night?.value || 0 }, G.heat || 0);
        ui.toast(`${a.name} (${a.job}): "${line}"`, 'info');
      };
      workers.push({ spec: w, actor: a, leg: 1, rest: 0 });
    }
  }

  return mounted = { pl, group, hulls, cars, handles, unprovide, workers, shown: true };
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
    // The traffic moves every step; stale instance bounds could hide a car
    // entering view. Refresh both conservative bounds rather than bypassing
    // frustum culling and drawing the whole district through the camera.
    for (const m of [h.lit, h.glow]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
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
  if (state && state.pl !== G.places?.find(p => p.id === 'halden')) releaseHaldenActivity();
  if (!state) {
    const pl = G.places?.find(p => p.id === 'halden');
    if (pl) initHaldenActivity(pl);
  }
  if (!state) return;
  const d = Math.hypot(pos.x - state.pl.x, pos.y - state.pl.y, pos.z - state.pl.z);
  const shown = state.shown ? d < HIDE_RANGE : d < SHOW_RANGE;
  state.shown = state.group.visible = shown;
  if (!shown) { hailHandle?.remove(); hailHandle = hailCar = null; return; }
  stepTraffic(dt);
  stepWorkers(dt, pos);

  // Promotion, hire, movement, exit and parking remain transport-runtime's job.
  const car = G.mode === 'foot' ? nearestHaldenCar(pos.x, pos.z, ADOPT_REACH) : null;
  if (!car) { hailHandle?.remove(); hailHandle = hailCar = null; return; }
  if (hailHandle && hailCar === car.source) { hailHandle.pos.set(car.x, car.y, car.z); return; }
  hailHandle?.remove();
  hailCar = car.source;
  const mounted = state;
  const handle = hailHandle = G.api.interact({
    zone: 'city', pos: V3(car.x, car.y, car.z), r: ADOPT_REACH, footOnly: true,
    label: 'Board the Terrace runabout',
    f: () => {
      if (G.mode !== 'foot' || !G.player?.alive || G.crossing || G.frozen || !liveMount(mounted) || hailHandle !== handle || !reachHandle(handle) ||
          !mounted.cars.includes(car.source) || car.source.held || Math.hypot(car.source.pose.x - G.player.body.p.x, car.source.pose.z - G.player.body.p.z) > ADOPT_REACH) return;
      adoptCityVehicle({ id: 'terrace-runabout', at: [car.source.pose.x, car.source.pose.z], y: 0, yaw: Math.atan2(-car.source.pose.dx, -car.source.pose.dz), onTake: car.hold, onRelease: car.release });
    },
  });
}

export function releaseHaldenActivity() {
  hailHandle?.remove(); hailHandle = hailCar = null;
  if (!state) return;
  const s = state;
  state = null;
  const workers = new Set(s.workers.map(w => w.actor));
  for (let i = s.pl.people.length - 1; i >= 0; i--) if (workers.has(s.pl.people[i])) s.pl.people.splice(i, 1);
  for (const h of s.handles) h.remove();
  s.unprovide();
  for (const h of s.hulls.values()) { h.lit.dispose(); h.glow.dispose(); }
  s.group.removeFromParent();
}

export const haldenActivityState = () => state;
export { nearestHaldenCar };
