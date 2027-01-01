// Working hands around Odessa's bay: a mechanic on the skimmer, a porter moving
// stock on the apron and a warden walking the landing edge. They are townsfolk at
// stations (crowd.js), so they add no meshes of their own; their tools and the
// crates share one instanced draw. js/odessa-workshop.js mounts and steps them.
// No layout stream is drawn from and nothing is saved.
import { THREE, G, V3, clamp, angDelta } from './core.js';
import { roots, addProvider } from './world.js';
import { addStation } from './crowd.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { WORK_POSTS, STACKS, CRATE, PATROL_SPEED, PATROL_REST, stockBeat, handAt } from './halden-work-data.js';

const DRAW = 90, WOOD = 0x8a6a42, BAND = 0x4a4038, STEEL = 0xb8c0c8, GRIP = 0xc4562a, BRASS = 0xd9a441, LIT = 0xffd27a;
let work = null;

const yawOf = (site, [x, z]) => Math.atan2(x * Math.cos(site.yaw) + z * Math.sin(site.yaw), -x * Math.sin(site.yaw) + z * Math.cos(site.yaw));
const place = (site, [x, z]) => { const c = Math.cos(site.yaw), s = Math.sin(site.yaw); return [site.x + x * c + z * s, site.y, site.z - x * s + z * c]; };

// The ship the player is flying, read from the same vehicle Odessa repairs.
export function shipDamage() {
  const v = G.veh?.type === G.ship ? G.veh : G.vehicles.find(q => q.type === G.ship);
  const max = v?.hullMax || v?.D?.hull;
  return v && max && v.hull < max ? Math.ceil(max - v.hull) : 0;
}
function askMechanic() {
  const hurt = shipDamage();
  if (!hurt) { audio.sfx('ui'); ui.toast(`${WORK_POSTS.repair.name}: "Your ship's hull reads clean. Bring her back when it doesn't."`, 'info'); return; }
  ui.toast(`${WORK_POSTS.repair.name}: "She is down ${hurt} hull. Odessa's book is open."`, 'info');
  G.api.shop('odessa', 'serve');
}
function talkWork(a, title, text) {
  if (a.down) return;
  a.talk = 3;
  ui.choose({ name: a.name, sub: title, text, opts: [{ t: 'Leave' }] });
}
function porterLine() {
  const freed = ((G.flags.posts?.halden | 0) & 7) === 7;
  return freed ? 'The pallets have no checkpoint chalk on them now. I still count every crate before it leaves the apron.' : 'I count freight twice: once off the truck, once before Odessa signs it. A missing seal is a missing fitting.';
}
function wardenLine() {
  if (G.heat >= 1) return 'The patrol board is live. Keep back from the landing edge until the pursuit clears.';
  const freed = ((G.flags.posts?.halden | 0) & 7) === 7;
  return freed ? 'No papers between the public and the pads now. I still keep the edge clear for landings.' : 'I keep the apron clear, the papers moving and nobody under a descending skiff. The bay can be loud; it cannot be careless.';
}

export function initHaldenWork(pl, site) {
  if (work || !pl?.people) return work;
  const post = (key, local, yaw) => {
    const { name, job, coat, seed } = WORK_POSTS[key], [x, y, z] = place(site, local);
    const a = addStation(pl, { name, job, coat, seed, x, y, z, yaw });
    // On shift: the townsfolk's night-time thinning never sends these three home.
    Object.defineProperty(a, 'in', { get: () => false, set() {} });
    a.robe = false; a.work = { kind: key, t: 0, stride: null, arms: new Float32Array(5), posed: false };
    return a;
  };
  const stockYaw = yawOf(site, WORK_POSTS.stock.face), stockTurn = yawOf(site, WORK_POSTS.stock.turn);
  const mechanic = post('repair', WORK_POSTS.repair.at, yawOf(site, WORK_POSTS.repair.face));
  const porter = post('stock', WORK_POSTS.stock.at, stockYaw);
  const warden = post('patrol', WORK_POSTS.patrol.from, 0);

  const stacks = STACKS.map(s => place(site, s));
  const half = CRATE / 2, solids = stacks.map(([x, y, z]) => ({ x0: x - half, x1: x + half, y0: y, y1: y + CRATE * 2, z0: z - half, z1: z + half }));
  addProvider('city', (x, z, r, out) => { for (const k of solids) if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) out.push(k); });

  // one unit box, placed and dyed per instance: crates, bands, spanner, lamp
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .75, metalness: .15 }), 16);
  mesh.name = 'Halden work props'; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; mesh.visible = false;
  roots.city.add(mesh);

  G.handles.push({
    get zone() { return G.mode === 'foot' && !mechanic.down ? 'city' : ''; }, footOnly: true,
    pos: new THREE.Vector3(...place(site, [WORK_POSTS.repair.at[0] + .9, WORK_POSTS.repair.at[1] + .2])), r: 1.5,
    label: `Ask ${WORK_POSTS.repair.name} about your ship`, f: askMechanic, remove() { },
  });
  const porterHandle = { get zone() { return G.mode === 'foot' && !porter.down ? 'city' : ''; }, footOnly: true, pos: V3(porter.x, porter.y, porter.z), r: 1.7, label: `Ask ${WORK_POSTS.stock.name} about the freight`, f: () => talkWork(porter, 'Cargo porter', porterLine()), remove() { } };
  const patrolHandle = { get zone() { return G.mode === 'foot' && !warden.down ? 'city' : ''; }, footOnly: true, pos: V3(warden.x, warden.y, warden.z), r: 1.7, label: `Ask ${WORK_POSTS.patrol.name} about the patrol`, f: () => talkWork(warden, 'Dock warden', wardenLine()), remove() { } };
  G.handles.push(porterHandle, patrolHandle);
  work = { site, mesh, mechanic, porter, warden, stacks, stockYaw, stockTurn, porterHandle, patrolHandle, leg: 1, rest: 0, ends: [place(site, WORK_POSTS.patrol.from), place(site, WORK_POSTS.patrol.to)] };
  updateHaldenWork(site, 0, true);
  return work;
}

const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), at = new THREE.Vector3(), size = new THREE.Vector3(), colour = new THREE.Color(), hand = [0, 0, 0], other = [0, 0, 0];
function box(i, x, y, z, w, h, d, col, yaw = 0, pitch = 0) {
  work.mesh.setMatrixAt(i, m.compose(at.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, 0)), size.set(w, h, d)));
  work.mesh.setColorAt(i, colour.setHex(col));
}
// where a worker's hand is in the world, from the angles the crowd last drew
function grip(a, side, out) {
  const p = a.work.arms, k = side > 0 ? 0 : 2, h = a.h * .985, c = Math.cos(a.yaw), s = Math.sin(a.yaw);
  handAt(side, p[k], p[k + 1], p[4], out);
  const [x, y, z] = out; out[0] = a.x + h * (c * x + s * z); out[1] = a.y + h * y; out[2] = a.z + h * (c * z - s * x); return out;
}

function walk(cam, dt) {
  const a = work.warden, [tx, , tz] = work.ends[work.leg], dx = tx - a.x, dz = tz - a.z, D = Math.hypot(dx, dz);
  a.work.stride = null;
  if (a.down || a.hurt > 0 || a.talk > 0) return;
  // waits rather than walk through the player
  const p = G.player?.pos, blocked = p && G.mode === 'foot' && Math.hypot(p.x - a.x, p.z - a.z) < 1.4 && (p.x - a.x) * dx + (p.z - a.z) * dz > 0;
  if (work.rest > 0) { work.rest -= dt; return; }
  if (blocked) return;
  if (D < .05) { work.leg ^= 1; work.rest = PATROL_REST; return; }
  a.yaw += angDelta(a.yaw, Math.atan2(dx, dz)) * clamp(dt * 5, 0, 1);
  const step = Math.min(D, PATROL_SPEED * dt);
  a.x += dx / D * step; a.z += dz / D * step; a.ph += step * 3.4; a.work.stride = a.ph;
  a.stationary[0] = a.x; a.stationary[2] = a.z;
}

export function updateHaldenWork(cam, dt, still = false) {
  if (!work) return;
  const { mesh, mechanic, porter, warden, stacks, site } = work;
  const near = Math.hypot(cam.x - site.x, cam.z - site.z) < DRAW && Math.abs(cam.y - site.y) < 60;
  mesh.visible = near;
  const step = still ? 0 : Math.min(dt, .1);
  for (const a of [mechanic, porter, warden]) a.work.t += step;
  if (step) walk(cam, step);
  work.porterHandle.pos.set(porter.x, porter.y, porter.z);
  work.patrolHandle.pos.set(warden.x, warden.y, warden.z);
  const beat = stockBeat(porter.work.t);
  if (!porter.down && !(porter.talk > 0)) porter.yaw = work.stockYaw + angDelta(work.stockYaw, work.stockTurn) * beat.turn;
  if (!mechanic.down && !(mechanic.talk > 0)) mechanic.yaw = yawOf(site, WORK_POSTS.repair.face);
  if (!near) return;

  let i = 0;
  const crate = (x, y, z, yaw) => { box(i++, x, y, z, CRATE, CRATE - .01, CRATE, WOOD, yaw); box(i++, x, y, z, CRATE + .02, .09, CRATE + .02, BAND, yaw); };
  for (const [x, y, z] of stacks) crate(x, y + CRATE / 2, z, site.yaw);
  if (beat.crate === 1 && porter.work.posed && !porter.down) {
    grip(porter, 1, hand); grip(porter, -1, other);
    const s = Math.sin(porter.yaw), c = Math.cos(porter.yaw);
    crate((hand[0] + other[0]) / 2 + s * .14, (hand[1] + other[1]) / 2, (hand[2] + other[2]) / 2 + c * .14, porter.yaw);
  } else {
    const [x, y, z] = stacks[beat.crate === 2 ? 1 : 0];
    crate(x, y + CRATE * 1.5, z, site.yaw);
  }
  if (!mechanic.down) {
    grip(mechanic, -1, hand);
    const y = mechanic.yaw, s = Math.sin(y), c = Math.cos(y), tilt = mechanic.work.arms[3] * .35;
    box(i++, hand[0] + s * .13, hand[1], hand[2] + c * .13, .05, .045, .34, STEEL, y, tilt);
    box(i++, hand[0] + s * .31, hand[1] - Math.sin(tilt) * .18, hand[2] + c * .31, .15, .05, .1, STEEL, y, tilt);
    box(i++, hand[0], hand[1], hand[2], .065, .06, .14, GRIP, y, tilt);
  }
  if (!warden.down) {
    grip(warden, -1, hand);
    box(i++, hand[0], hand[1] - .07, hand[2], .03, .14, .03, BRASS, warden.yaw);
    box(i++, hand[0], hand[1] - .21, hand[2], .14, .17, .14, LIT, warden.yaw);
    box(i++, hand[0], hand[1] - .115, hand[2], .17, .035, .17, BRASS, warden.yaw);
  }
  mesh.count = i; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
}

export const haldenWorkState = () => work;
