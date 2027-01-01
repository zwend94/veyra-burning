// Halden Terrace civilian simulation & transportation tests against actual built Halden geometry.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);
}`));
const noop = () => {};
const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : noop, set: (t, k, v) => (t[k] = v, true) });
const el = () => ({ style: {}, children: [], appendChild: noop, addEventListener: noop, setAttribute: noop, classList: { add: noop, remove: noop, toggle: noop }, getContext: () => ctx });
globalThis.document = { createElement: el, getElementById: el, body: el(), head: el(), addEventListener: noop };
globalThis.window = globalThis; globalThis.addEventListener = noop; globalThis.removeEventListener = noop;
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop }); globalThis.innerWidth = 1280; globalThis.innerHeight = 720;

const { G, V3 } = await import('../js/core.js');
const { DISTRICTS, buildDistrict } = await import('../js/districts.js');
const { linkNodes, populate, initCrowd, updateCrowd } = await import('../js/crowd.js');
const { CH } = await import('../js/city.js');
const {
  HALDEN_BOULEVARD, HALDEN_FREIGHT_LOOP, HALDEN_SPEEDERS,
  HALDEN_TRANSIT_STOPS, HALDEN_WORK_ROSTER,
  loopLength, loopPose, inWay, transitFare, transitDestinations, dutyPose, haldenDutyLine,
} = await import('../js/halden-activity-plan.js');
const { initHaldenActivity, updateHaldenActivity, releaseHaldenActivity, haldenActivityState, nearestHaldenCar } = await import('../js/halden-activity.js');

// 1. Build actual Halden geometry and verify all loops, stops, and work posts are collision-clear
const D = DISTRICTS.find(q => q.id === 'halden');
const built = buildDistrict(D, { surfaceRoads: true });
const X = (D.cx + 0.5) * CH, Z = (D.cz + 0.5) * CH;
const pl = { ...built, id: D.id, zone: 'city', x: X, y: D.y, z: Z, pos: V3(X, D.y, Z), seed: 11 };
pl.links = linkNodes(pl.nodes, pl.boxes);
const dummyScene = { add: noop, remove: noop };
initCrowd(dummyScene);
populate(pl);
const basePeopleCount = pl.people.length;

const hitsBox = (x, z, r = 1.1) => built.boxes.some(b => b.y1 > 0.1 && b.y0 < 3 && b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r);
const hitsPad = (x, z) => built.pads.some(p => Math.hypot(p.x - x, p.z - z) < 16);

for (const lp of [HALDEN_BOULEVARD, HALDEN_FREIGHT_LOOP]) {
  const L = loopLength(lp.pts);
  assert.ok(L > 100, `${lp.id} loop has positive length`);
  for (let s = 0; s < L; s += 2) {
    const q = loopPose(lp.pts, s, {});
    assert.equal(hitsBox(q.x, q.z, 1.1), false, `${lp.id} clear of boxes at (${q.x.toFixed(1)}, ${q.z.toFixed(1)})`);
    assert.equal(hitsPad(q.x, q.z), false, `${lp.id} clear of pads at (${q.x.toFixed(1)}, ${q.z.toFixed(1)})`);
  }
}

for (const st of HALDEN_TRANSIT_STOPS) {
  assert.equal(hitsBox(st.at[0], st.at[2], 1.2), false, `transit stop ${st.id} clear of boxes`);
  assert.equal(hitsPad(st.at[0], st.at[2]), false, `transit stop ${st.id} clear of pads`);
}

for (const w of HALDEN_WORK_ROSTER) {
  const pts = w.from ? [w.from, w.to] : [w.at];
  for (const [x, , z] of pts) {
    assert.equal(hitsBox(x, z, 0.8), false, `worker ${w.id} clear of boxes`);
  }
}

// 2. Yielding, transit fares, occupational poses & campaign-aware dialogue
assert.equal(inWay({ x: 100, z: 100, dx: 1, dz: 0 }, 105, 100), true, 'inWay detects object ahead');
assert.equal(inWay({ x: 100, z: 100, dx: 1, dz: 0 }, 95, 100), false, 'inWay ignores object behind');
assert.equal(transitFare({ local: true }, false), 4);
assert.equal(transitFare({ local: true }, true), 0);
assert.equal(transitFare({ fare: 12 }, false), 12);
assert.equal(transitFare({ fare: 12 }, true), 6);
assert.equal(transitDestinations('halden-east-gate', false).length, 6);

const pose = new Float32Array(11);
for (const kind of ['maintain', 'freight', 'patrol']) {
  dutyPose(kind, 1.5, kind === 'patrol' ? 2.0 : null, pose);
  for (let i = 0; i < 10; i++) assert.ok(Number.isFinite(pose[i]), `${kind} pose[${i}] finite`);
}

const patrolSpec = HALDEN_WORK_ROSTER.find(w => w.duty === 'patrol');
const occupiedLine = haldenDutyLine(patrolSpec, { posts: { halden: 0 } }, { rain: 0, night: 0 }, 0);
const freeLine = haldenDutyLine(patrolSpec, { posts: { halden: 7 } }, { rain: 0, night: 0 }, 0);
assert.notEqual(occupiedLine, freeLine, 'patrol dialogue reflects campaign liberation');

// 3. Runtime lifecycle: mount, step, yield, liberation shift, release & re-entry
G.zone = 'city'; G.mode = 'foot'; G.places = [pl]; G.handles = [];
G.flags = { posts: { halden: 0 } };
G.api = {
  interact(h) { const item = { ...h, remove() { const i = G.handles.indexOf(item); if (i >= 0) G.handles.splice(i, 1); } }; G.handles.push(item); return item; },
  placeAtPoint: noop, save: noop,
};
G.player = { pos: V3(268, 0, 144), body: { p: V3(268, 0, 144) }, alive: true };
G.cam = { position: V3(268, 2, 144), getWorldDirection: v => v.set(0, 0, -1) };

initHaldenActivity(pl);
const st = haldenActivityState();
assert.ok(st, 'halden activity mounted');
assert.equal(st.cars.length, HALDEN_SPEEDERS.length);
assert.equal(st.workers.length, HALDEN_WORK_ROSTER.length);
assert.equal(pl.people.length, basePeopleCount + HALDEN_WORK_ROSTER.length);
assert.equal(G.handles.length, HALDEN_TRANSIT_STOPS.length);

// Step simulation and verify crowd + workers + traffic advance without errors
for (let i = 0; i < 20; i++) {
  G.time += 0.1;
  updateHaldenActivity(G.player.pos, 0.1);
  updateCrowd(G.player.pos, 0.1);
}
assert.ok(st.cars[0].s > 0, 'boulevard speeder moves');

// Verify nearestHaldenCar finds a speeder when player stands next to it
const c0 = st.cars[0];
const found = nearestHaldenCar(c0.pose.x, c0.pose.z, 7);
assert.ok(found, 'nearestHaldenCar finds nearby street speeder');

// Verify liberation updates patrol job/coat dynamically
G.flags.posts.halden = 7;
updateHaldenActivity(G.player.pos, 0.1);
const pWorker = st.workers.find(w => w.spec.duty === 'patrol');
assert.equal(pWorker.actor.job, 'port watch', 'patrol updates to port watch on liberation');

// Verify release cleans up handles and state, and re-entry works
releaseHaldenActivity();
assert.equal(haldenActivityState(), null, 'state cleared on release');
assert.equal(G.handles.length, 0, 'all transit handles removed on release');

console.log('ok   Halden Terrace civilian simulation, traffic, transit, occupational NPCs, and lifecycle');
