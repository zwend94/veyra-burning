// Actual terrain, flight/ground controls, bolts and prologue orchestration,
// with a renderless scene, ring/UI/disk harness, and registered-arrival fixture.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop = () => {};
const any = () => new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true,
});
const listeners = new Map();
const add = (k, f) => listeners.set(k, [...(listeners.get(k) || []), f]);
const send = (k, e) => { for (const f of listeners.get(k) || []) f({ preventDefault: noop, ...e }); };
Object.assign(globalThis, { document: any(), window: globalThis, innerWidth: 960, innerHeight: 540, addEventListener: add,
  matchMedia: () => ({ matches: false, addEventListener: noop }) });

const { G, V3, THREE, rng } = await import('../js/core.js');
Math.random = rng(512);
const { P, aimDir, camera: updateCamera, enter, initPlayer, makeVehicle, updatePlayer, placePlayer, hardFoot, resetAircraftForSpawn } = await import('../js/player.js');
const { initInput, pollInput, inp, releaseAll } = await import('../js/input.js');
const { armCaps, hostile, spawnShips, spawnTroops, removeEnts, updateCombat, updateBolts, clearZone } = await import('../js/combat.js');
const { roots, addProvider, setFloor, solid } = await import('../js/world.js');
const { registerOrbit } = await import('../js/universe.js');
const { height } = await import('../js/khland.js');
const { buildScene } = await import('../js/khscene.js');
const { createSaves, upgrade } = await import('../js/saves.js');
const { createPrologue } = await import('../js/prologue.js');
const { prologueCheckpoint, advancePrologue, defeated, PROLOGUE_TITLE } = await import('../js/prologue-state.js');
const { ui } = await import('../js/ui.js');
const { caps } = await import('../js/space.js');
const { bolt } = await import('../js/fx.js');
const { VEH } = await import('../js/ships.js');
const { audio } = await import('../js/audio.js');
for (const k of ['sfx', 'engine']) audio[k] = noop;
for (const k of ['banner', 'toast', 'damage']) ui[k] = noop;
ui.isOpen = () => false;
let dialog, death;
ui.dead = o => { death = o; };
ui.choose = o => { dialog = o; };

const make = (flags, fields = {}) => ({ v: 2, story: 0, step: 0, last: 'halden', lastZone: 'city', credits: 250, ship: 'kestrel', flags, ...fields });
const values = new Map(), disk = createSaves({
  ls: { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v) },
  ships: VEH, title: (n, s) => prologueCheckpoint(s) ? PROLOGUE_TITLE : 'Grease and Gravity',
});
for (const invalid of [2, null, [], {}, 'done', 'constructor']) {
  const raw = make({ prologue: invalid, unrelated: { keep: true } });
  assert.equal(upgrade(raw, VEH).flags.prologue, undefined);
  assert.deepEqual(upgrade(raw, VEH).flags.unrelated, { keep: true });
  assert.equal(raw.flags.prologue, invalid, 'save parser does not mutate its input');
}
for (const fields of [{ story: 1 }, { step: 3 }, { last: 'ashwater' }, { lastZone: 'space' }, { joined: true }, { job: { kind: 'errand' } }]) {
  assert.equal(prologueCheckpoint(upgrade(make({ prologue: 'flight' }, fields), VEH)), null);
}
assert.equal(prologueCheckpoint(upgrade(make({}, { v: undefined }), VEH)), null, 'old saves never enter the prelude');
disk.write(2, make({}, { story: 5, step: 2, credits: 812 }));
assert.equal(advancePrologue('flight', 'transmit'), 'flight');
assert.equal(defeated([{ alive: false, removed: true, hull: 0 }]), false);
assert.equal(defeated([]), false);

Object.assign(G, { flags: {}, sceneRoot: new THREE.Scene(), quality: 0, safe: false, slow: 1, handles: [], lastZone: 'city', last: 'halden' });
G.sceneAdd = o => G.sceneRoot.add(o);
const camera = new THREE.PerspectiveCamera();
G.cam = camera;
initPlayer(camera, G.sceneRoot);
initInput({ addEventListener: noop }, () => true);
registerOrbit({ zone: 'space', name: 'Veyra orbit' });
setFloor('kharuun', height);
const kharuun = buildScene();
const removeBoxes = addProvider('kharuun', (x, z, r, out) => {
  for (const b of kharuun.boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
});
const oldZone = G.zone; G.zone = 'kharuun';
for (let z = 86; z <= 112; z += .5) assert.equal(solid(22, height(22, z) + .9, z, .46, .91).length, 0, 'clear walk outside established settlement collision');
G.zone = oldZone;
let ring, finish = 0;
const clean = () => { hardFoot(); clearZone(); resetAircraftForSpawn(); releaseAll(); Object.assign(P, { alive: true, energy: 0, cd: 0, hp: 100, weapon: 0, dodge: 0 }); };
G.api = {
  placeAt: () => null, recoveryPlace: () => null, radio: noop,
  ringSet(pts) { ring = { pts, next: 0, done: false, remove() { ring = null; } }; return ring; },
  spawnShips, spawnTroops, removeEnts,
  save() { disk.write(1, make({ prologue: G.flags.prologue })); },
};
const prelude = createPrologue({
  orbit(at, facing) {
    clean(); G.zone = 'space'; G.flags.flown = 1;
    const v = makeVehicle('finch', 'space', at, 0); v.taken = true; P.pos.copy(at); enter(v);
    v.q.setFromRotationMatrix(new THREE.Matrix4().lookAt(at, facing, V3(0, 1, 0)));
  },
  ground(at) { clean(); G.zone = 'kharuun'; placePlayer(at.x, at.y, at.z, Math.PI); },
  destination: () => V3(26000, 1800, -9000), destinationOrbit: () => 'space', arrivalRadius: () => 3100,
  finish() { clean(); G.zone = 'city'; G.flags = {}; finish++; G.api.save(); },
});
let seconds = 0;
function frame(dt = 1 / 60) {
  G.time += dt; seconds += dt; G.dt = dt; pollInput(dt, G.mode === 'fly'); updatePlayer(dt);
  if (ring && !ring.done && P.pos.distanceTo(ring.pts[ring.next]) < 24) ring.done = ++ring.next >= ring.pts.length;
  updateCombat(dt); prelude.update(dt); updateCamera(dt);
}
const set = (code, on) => send(on ? 'keydown' : 'keyup', { code });
const follow = (p, thr, fire = false) => {
  const v = G.veh, dir = p.clone().sub(v.pos).normalize(), d = dir.clone().applyQuaternion(v.q.clone().invert());
  const g = x => Math.sign(x) * Math.min(1, Math.pow(Math.abs(x) * 2.2, .75));
  const coord = x => Math.sign(x) * (Math.abs(x) / 1.5 + .06);
  const bx = d.z > 0 ? Math.sign(d.x || 1) : Math.atan2(d.x, -d.z), by = Math.asin(d.y);
  send('mousemove', { clientX: (1 + coord(g(bx))) * innerWidth / 2, clientY: (1 + coord(g(-by))) * innerHeight / 2, movementX: 0, movementY: 0 });
  set('KeyW', v.thr < thr - .025); set('KeyS', v.thr > thr + .025);
  set('ControlLeft', fire && aimDir(V3()).dot(dir) > .988);
};
const until = (predicate, input, max) => {
  const start = seconds;
  while (seconds - start < max && !predicate() && P.alive) { input(); frame(); }
  assert.ok(predicate(), JSON.stringify({ stage: prelude.stage, pos: P.pos, alive: P.alive, targets: prelude.markers().map(x => x.label) }));
};
assert.ok(prelude.start('flight'));
assert.equal(prelude.permits('space', 'kharuun'), false);
assert.equal(disk.list()[0].prologue, true);
assert.equal(disk.list()[0].title, PROLOGUE_TITLE);
assert.match(prelude.objective().hint.keys[0][0], /W \/ S/);
inp.touch = true; assert.match(prelude.objective().hint.keys[0][0], /Speed slider/); inp.touch = false;
G.hints = false; assert.equal(prelude.objective().hint, null); G.hints = true;
until(() => prelude.stage === 'battle', () => follow(prelude.markers()[0].pos, .48), 24);
assert.equal(prologueCheckpoint(disk.read(1)), 'battle');
assert.equal(prelude.markers().length, 2);
prelude.retry();
assert.equal(prelude.markers().length, 2, 'checkpoint retry replaces, not duplicates, enemies');
const scheduled = [], timer = globalThis.setTimeout;
try {
  globalThis.setTimeout = fn => { scheduled.push(fn); };
  P.hit(9999); assert.equal(P.alive, false);
  prelude.retry(); assert.equal(P.alive, true);
  scheduled.shift()();
  assert.equal(death, undefined, 'old death callback cannot reclaim a restarted pilot');
  P.hit(9999); scheduled.shift()();
  assert.match(death.text, /No recovery fee/);
  prelude.retry();
} finally { globalThis.setTimeout = timer; }
const shuttle = G.ents.find(e => e.name === 'Ashwater relay shuttle');
assert.ok(G.ents.some(e => e.target === shuttle), 'the escort is a real opponent target');
shuttle.hit(9999, G.ents.find(e => e.faction === 'pirate')); // named negative fixture, not the playthrough
frame();
assert.equal(prelude.stage, 'battle', 'a lost shuttle rewinds instead of allowing an empty victory');
assert.equal(G.ents.filter(e => e.name === shuttle.name && e.alive).length, 1);
assert.equal(prelude.markers().length, 2);
until(() => prelude.stage === 'chart', () => {
  const e = G.ents.filter(e => e.alive && e.faction === 'pirate').sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0];
  // Use the real lead prediction threshold/bolts. Keep the sight on the crossing target.
  follow(e.pos.clone().addScaledVector(e.vel, e.pos.distanceTo(P.pos) / 1050), .64, true);
}, 66);
set('ControlLeft', false);
assert.equal(prologueCheckpoint(disk.read(1)), 'chart');
assert.equal(prelude.permits('space', 'city'), false);
assert.equal(prelude.permits('space', 'kharuun'), true);
assert.equal(prelude.arrived(), false, 'arrival can only complete in the registered surface zone');
// Simulate a future orbital registry that already mounted a subsystem before
// this prologue entered. Neither direct damage nor normal projectiles may touch it.
const hull = { alive: true, dying: 0, faction: 'dominion', type: 'station', name: 'Isolation fixture',
  pos: P.pos.clone().add(V3(0, 0, -65)), defs: [{ kind: 'core', name: 'core', p: [0, 0, 0], hull: 45, r: 3 }] };
caps.isolationFixture = hull;
G.prologueActive = false; armCaps(); G.prologueActive = true;
const core = hull.subs[0];
assert.equal(hostile(P, core), false);
core.hit(9999, P);
bolt(P.pos.clone(), V3(0, 0, -1), 480, { own: P, fac: 'player', dmg: 9999, life: 1, col: 0xffffff, w: .2, len: 3 });
updateBolts(.2);
bolt(core.pos.clone(), V3(0, 0, -1), 0, { own: P, fac: 'player', dmg: 9999, boom: 10, life: .05, col: 0xffffff, w: .4, len: 3 });
updateBolts(.1);
assert.equal(core.hull, 45, 'future station remains undamaged by impacts and blast splash');
assert.equal(hull.dying, 0);
armCaps();
assert.ok(!G.ents.some(e => e.kind === 'sub'), 'capital subs do not arm during the prelude');
delete caps.isolationFixture;
const resetAt = G.veh.pos.clone();
P.pos.add(V3(4300, 0, 0)); prelude.update(.03);
assert.ok(P.pos.distanceTo(resetAt) < 2000, 'chart cannot wander away along Veyra orbit');
G.skip = { name: 'Kharuun', done: true };
P.pos.set(26000, 1800, -4650); prelude.update(.03);
G.skip = null; prelude.update(.03);
assert.ok(P.pos.distanceTo(V3(26000, 1800, -4650)) < 1, 'registered Kharuun skip gets its descent envelope');
// The real asynchronous skip + crossing is browser acceptance, not this fixture.
G.zone = 'kharuun';
assert.equal(prelude.arrived(), true);
assert.equal(prologueCheckpoint(disk.read(1)), 'walk');
assert.equal(roots.kharuun.children.length, 2, 'relay plus operator');
set('KeyW', true);
until(() => prelude.stage === 'defend', noop, 12);
set('KeyW', false);
assert.equal(prelude.interaction(), null, 'relay cannot be used during combat');
assert.equal(prologueCheckpoint(disk.read(1)), 'defend');
prelude.start(prologueCheckpoint(disk.read(1)));
assert.equal(prelude.markers().length, 2);
assert.equal(roots.kharuun.children.filter(c => c === G.ents.find(e => e.group === c)?.group).length, 2);
const aimFoot = p => {
  const dx = p.x - P.pos.x, dz = p.z - P.pos.z;
  const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  send('mousemove', { clientX: 480, clientY: 270, movementX: -delta(P.camYaw, Math.atan2(-dx, -dz)) / .0022,
    movementY: -delta(P.camPitch, Math.atan2(p.y - P.pos.y, Math.hypot(dx, dz))) / .0022 });
};
set('ControlLeft', true);
until(() => prelude.stage === 'listen', () => {
  const e = G.ents.find(e => e.alive && e.type === 'wisp');
  aimFoot(e.pos);
}, 20);
set('ControlLeft', false);
assert.equal(prologueCheckpoint(disk.read(1)), 'listen');
assert.equal(prelude.interaction(), null, 'must walk to the console');
const consolePos = prelude.markers()[0].pos;
assert.ok(solid(consolePos.x, consolePos.y + .5, consolePos.z - .72, .1).length, 'relay mesh shares physical collision');
set('KeyW', true);
until(() => !!prelude.interaction(), () => aimFoot(consolePos), 8);
set('KeyW', false);
prelude.interaction().f();
assert.match(dialog.text.join(' '), /Hush/);
dialog.opts[0].f();
assert.equal(finish, 1);
assert.equal(G.prologueActive, false);
assert.equal(roots.kharuun.children.length, 0, 'retry and completion release scene content and enemies');
assert.equal(solid(consolePos.x, consolePos.y + .5, consolePos.z - .72, .1).length, 0, 'relay collision unregisters');
assert.equal(prologueCheckpoint(disk.read(1)), null);
assert.equal(disk.read(1).credits, 250);
assert.equal(disk.read(2).credits, 812, 'alternate slot untouched');
removeBoxes(); kharuun.dispose();
console.log('ok    bounded format-2 prologue, real flight and ground shooting, escort/defeat retry, orbit isolation, chart leash, relay interaction and cleanup; travel/UI fixtures only');
