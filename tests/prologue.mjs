// Actual terrain, flight/ground controls, bolts and prologue orchestration,
// with a renderless scene, ring/UI/disk harness, and registered-arrival fixture.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop = () => {};
const any = () => new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true,
});
const listeners = new Map();
const add = (k, f) => listeners.set(k, [...(listeners.get(k) || []), f]);
const send = (k, e) => { for (const f of listeners.get(k) || []) f({ preventDefault: noop, ...e }); };
const docEvents = new Map(), inputCanvas = { addEventListener: noop };
let pointerLockElement = null;
const doc = new Proxy(any(), {get(target,k) {
  if(k==='pointerLockElement')return pointerLockElement;
  if(k==='addEventListener')return (name,fn)=>docEvents.set(name,[...(docEvents.get(name)||[]),fn]);
  return Reflect.get(target,k);
}});
Object.assign(globalThis, { document: doc, window: globalThis, innerWidth: 960, innerHeight: 540, addEventListener: add,
  matchMedia: () => ({ matches: false, addEventListener: noop }) });

const { G, V3, THREE, rng } = await import('../js/core.js');
Math.random = rng(512);
const { P, aimDir, camera: updateCamera, enter, initPlayer, makeVehicle, skipTo, updatePlayer, placePlayer, hardFoot, resetAircraftForSpawn } = await import('../js/player.js');
const { initInput, pollInput, inp, releaseAll, hit } = await import('../js/input.js');
const { armCaps, hostile, spawnShips, spawnTroops, removeEnts, updateCombat, updateBolts, clearZone } = await import('../js/combat.js');
const { roots, addProvider, setFloor, solid } = await import('../js/world.js');
const { registerOrbit, surfaceFor, chartedPlanetsFrom, orbitJump, descentTarget } = await import('../js/universe.js');
const { height } = await import('../js/khland.js');
const { buildScene } = await import('../js/khscene.js');
const { createSaves, upgrade } = await import('../js/saves.js');
const { createPrologue } = await import('../js/prologue.js');
const { VALECH, FLAGSHIP, BRIDGE_ASSETS, bridgeScript, makeBridgeFilm } = await import('../js/prologue-bridge.js');
const { prologueCheckpoint, advancePrologue, defeated, PROLOGUE_TITLE } = await import('../js/prologue-state.js');
const { ui } = await import('../js/ui.js');
const { caps } = await import('../js/space.js');
const { bolt } = await import('../js/fx.js');
const { VEH } = await import('../js/ships.js');
const { audio } = await import('../js/audio.js');
for (const k of ['sfx', 'engine']) audio[k] = noop;
for (const k of ['banner', 'toast', 'damage', 'radio', 'fade']) ui[k] = noop;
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
const combined = upgrade(make({ prologue: 'chart', orbitalOps: { 'kharuun-orbit': { 'water-manifest': 2, broken: 42 } } }), VEH);
assert.equal(prologueCheckpoint(combined), 'chart');
assert.deepEqual(combined.flags.orbitalOps, { 'kharuun-orbit': { 'water-manifest': 2 } });

disk.write(2, make({}, { story: 5, step: 2, credits: 812 }));
assert.equal(advancePrologue('flight', 'transmit'), 'flight');
assert.equal(defeated([{ alive: false, removed: true, hull: 0 }]), false);
assert.equal(defeated([]), false);

Object.assign(G, { flags: {}, sceneRoot: new THREE.Scene(), quality: 0, safe: false, slow: 1, handles: [], lastZone: 'city', last: 'halden' });
G.sceneAdd = o => G.sceneRoot.add(o);
const camera = new THREE.PerspectiveCamera();
G.cam = camera;
initPlayer(camera, G.sceneRoot);
initInput(inputCanvas, () => true);
registerOrbit({ zone: 'space', name: 'Veyra orbit', capitals: () => caps });
await import('../js/kharuun.js'); // actual registered planet + distinct orbit
const planet = surfaceFor('kharuun'), destination = planet.center, destinationOrbit = planet.orbit;
assert.notEqual(destinationOrbit, 'space');
assert.ok(chartedPlanetsFrom('space').includes(planet));
setFloor('kharuun', height);
const kharuun = buildScene();
const removeBoxes = addProvider('kharuun', (x, z, r, out) => {
  for (const b of kharuun.boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
});
const oldZone = G.zone; G.zone = 'kharuun';
for (let z = 86; z <= 112; z += .5) assert.equal(solid(22, height(22, z) + .9, z, .46, .91).length, 0, 'clear walk outside established settlement collision');
G.zone = oldZone;
let ring, film, arrivedPlanet, filmCloses = 0, finish = 0;
const clean = () => { hardFoot(); clearZone(); resetAircraftForSpawn(); releaseAll(); Object.assign(P, { alive: true, energy: 0, cd: 0, hp: 100, weapon: 0, dodge: 0 }); };
G.api = {
  placeAt: () => null, recoveryPlace: () => null, radio: noop,
  ringSet(pts) { ring = { pts, next: 0, done: false, remove() { ring = null; } }; return ring; },
  spawnShips, spawnTroops, removeEnts,
  arriveOrbit(v, p) { const route = orbitJump(G.zone, p); if (!route || !prelude.active) return false; v.zone = G.zone = route.zone; return true; },
  descend(p) { arrivedPlanet = p; },
  save() { disk.write(1, make({ prologue: G.flags.prologue })); },
};
const prelude = createPrologue({
  film(config) { film = config; return () => { film = null; filmCloses++; }; },
  orbit(at, facing) {
    clean(); G.zone = 'space'; G.flags.flown = 1;
    const v = makeVehicle('finch', 'space', at, 0); v.taken = true; P.pos.copy(at); enter(v);
    v.q.setFromRotationMatrix(new THREE.Matrix4().lookAt(at, facing, V3(0, 1, 0)));
  },
  ground(at) { clean(); G.zone = 'kharuun'; placePlayer(at.x, at.y, at.z, Math.PI); },
  destination: () => destination, destinationOrbit: () => destinationOrbit, arrivalRadius: () => planet.entryRadius,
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
// Geometry and animation are real; the modal and WebGL draw are acceptance boundaries.
const render = makeBridgeFilm();
const bridge = bridgeScript('briefing'), stinger = bridgeScript('debrief');
assert.equal(Object.keys(BRIDGE_ASSETS).length, 4);
assert.ok(bridge.every(p => p.line && p.action));
assert.equal(bridge.at(-1).action, 'Launch the cutter');
assert.match(stinger.at(-1).line, /both received before the pilot launched/);
assert.match(bridge.filter(p => p.who === VALECH).map(p => p.line).join(' '), /certify a delivery/);
const lens = [[1280, 800], [390, 844], [844, 390], [820, 1180]];
const scenes = new Set();
for (const [w, h] of lens) for (const page of [...bridge, ...stinger]) {
  render.cue(page);
  assert.ok(render.update(.02, w / h, true));
  assert.equal(render.camera.aspect, w / h);
  const fixed = render.camera.position.clone();
  render.update(8, w / h, true);
  assert.deepEqual(render.camera.position.toArray(), fixed.toArray(), 'reduced motion locks framing');
  assert.ok(render.camera.matrixWorld.elements.every(Number.isFinite));
  scenes.add(render.scene);
}
assert.equal(scenes.size, 2, 'bridge and exterior use separate bounded sets');
for (const s of scenes) {
  let draw = 0, triangles = 0;
  s.traverseVisible(o => { if (o.isMesh) { draw++; triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count)/3; } });
  assert.ok(draw >= 4 && draw < 49, 'bridge and launch geometry have a compact draw limit: ' + draw);
  assert.ok(triangles < 58_000, 'bridge film budget includes Veyra planet and shell: ' + triangles);
}
render.dispose(); render.dispose();
assert.ok([...scenes].every(s => s.children.length === 0), 'film disposal releases scene ownership');
assert.equal(render.update(.1, 1), false);
// Exercise the merged loader's real exterior, and the late-load disposal path.
const { createAssetLibrary } = await import('../js/asset-library.js');
const root = new URL('../', import.meta.url);
const library = createAssetLibrary({ root: new URL('https://fixture.invalid/'), fetcher: async url => {
  const f = await readFile(new URL(url.pathname.slice(1), root));
  return { ok: true, json: async () => JSON.parse(f.toString()), arrayBuffer: async () => f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength) };
} });
const loaded = makeBridgeFilm({ loadExterior: library.get });
assert.equal(await loaded.ready, true);
loaded.cue(bridge.at(-1)); assert.equal(loaded.exteriorMounted, true);
loaded.dispose(); assert.equal(loaded.exteriorMounted, false);
const late = makeBridgeFilm({ loadExterior: library.get }); late.dispose();
assert.equal(await late.ready, false, 'late model acquisition releases its ownership');
const missing = makeBridgeFilm({ loadExterior: () => Promise.reject(Error('fixture offline')) });
assert.equal(await missing.ready, false);
missing.cue(bridge.at(-1)); assert.equal(missing.exteriorMounted, false); missing.dispose();


assert.ok(prelude.start('briefing'));
assert.equal(prologueCheckpoint(disk.read(1)), 'briefing');
assert.equal(prelude.objective(), null, 'no gameplay HUD under subtitles');
assert.equal(film.title, FLAGSHIP);
assert.equal(film.skipLabel, 'Skip briefing');
prelude.start(prologueCheckpoint(disk.read(1))); // title Continue re-opens the briefing
assert.equal(filmCloses, 1);
film.onEnd(); // same safe launch for normal last action or skip of only the briefing
assert.equal(filmCloses, 2);
assert.equal(prelude.stage, 'flight');
assert.equal(prologueCheckpoint(disk.read(1)), 'flight');
assert.equal(prelude.permits('space', 'kharuun'), false);
assert.equal(disk.list()[0].prologue, true);
assert.equal(disk.list()[0].title, PROLOGUE_TITLE);
assert.match(prelude.objective().hint.keys[0][0], /W \/ S/);
inp.touch = true; assert.match(prelude.objective().hint.keys[0][0], /Speed slider/); inp.touch = false;
G.hints = false; assert.equal(prelude.objective().hint, null); G.hints = true;
until(() => prelude.stage === 'battle', () => follow(prelude.markers()[0].pos, .48), 24);
assert.equal(prologueCheckpoint(disk.read(1)), 'battle');
const liveTutorial = () => G.ents.filter(e => e.alive && e.prologue && e.faction === 'pirate');
assert.equal(prelude.markers().length, 1);
assert.deepEqual(liveTutorial().map(e => e.type), ['scrapper']);
assert.ok(liveTutorial().every(e => e.tutorialEase && e.ai.fire >= 5), 'opening grace and local difficulty');
prelude.retry();
assert.equal(prelude.markers().length, 1, 'checkpoint retry replaces, not duplicates, the fighter');
assert.equal(liveTutorial().length, 1);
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
// Independently reproduce the browser fixture's race using the real pointer-lock
// handler: an exit notification after the retry queues the ordinary pause action.
// main.step consumes that edge before reaching prologue.update; the paused modal
// leaves the stage at battle but suppresses escort recreation.
const lockEvent=()=>{for(const fn of docEvents.get('pointerlockchange')||[])fn();};
pointerLockElement=inputCanvas;lockEvent();
pointerLockElement=null;lockEvent();
assert.ok(hit('menu'),'late pointer-lock exit queues the pause action after retry');
shuttle.hit(9999, G.ents.find(e => e.faction === 'pirate')); // named negative fixture, not the playthrough
G.safe=true;frame(); // actual prologue guard while the modal is open
assert.equal(prelude.stage,'battle');
assert.equal(G.ents.filter(e=>e.name===shuttle.name&&e.alive).length,0,'reproduces old single-step browser assertion while paused');
G.safe=false;frame();
assert.equal(prelude.stage, 'battle', 'a lost shuttle rewinds instead of allowing an empty victory');
const replacement=G.ents.filter(e => e.name === shuttle.name && e.alive);
assert.equal(replacement.length,1);
assert.notEqual(replacement[0].id,shuttle.id,'normal unpaused update creates a new escort, not the dead instance');
assert.equal(prelude.markers().length, 1);
assert.equal(liveTutorial().length, 1);
const openingFoe = liveTutorial()[0], time0 = seconds;
while (seconds - time0 < 3) frame();
assert.equal(prelude.stage, 'battle');
assert.equal(liveTutorial().length, 1, 'no reinforcements in learning window');
assert.ok(!openingFoe.ai.burst, 'no early attacks during learning window');
while(seconds - time0 < 9) frame();
assert.equal(prelude.stage, 'battle');
assert.equal(liveTutorial().length, 1);
assert.equal(P.alive, true, 'beginner can remain in the interception without losing the pilot');
until(() => prelude.stage === 'chart', () => {
  const e = G.ents.filter(e => e.alive && e.faction === 'pirate').sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0];
  // Use the real lead prediction threshold/bolts. Keep the sight on the crossing target.
  follow(e.pos.clone().addScaledVector(e.vel, e.pos.distanceTo(P.pos) / 1050), .35, true);
}, 66);
set('ControlLeft', false);
assert.equal(prologueCheckpoint(disk.read(1)), 'chart');
assert.equal(prelude.permits('space', 'city'), false);
assert.equal(prelude.permits('space', 'kharuun'), false);
assert.equal(prelude.permits(destinationOrbit, 'kharuun'), true);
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
const jump = orbitJump('space', planet);
skipTo(planet.point, planet.skipRadius, planet.name, jump.heading, jump.arrival, planet);
until(() => G.zone === destinationOrbit && !G.skip, noop, 7);
assert.ok(P.pos.distanceTo(destination) < planet.entryRadius + 3500, 'registered Kharuun skip moves the leash to the descent envelope');
assert.equal(descentTarget('space', destination), null);
until(() => arrivedPlanet === planet, () => follow(destination, .85), 35);
// Actual skipTick, registry identity, and descent trigger proven. The main.js
// asynchronous zone-crossing/fade and real surface landing remain browser gates.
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
assert.deepEqual(liveTutorial().map(e => e.type).sort(), ['thug', 'wisp']);
assert.ok(liveTutorial().every(e => e.tutorialEase && e.cd >= 5 && !e.alert));
const groundActive = liveTutorial(), groundTime = seconds;
while(seconds - groundTime < 3) frame();
assert.equal(prelude.stage, 'defend');
assert.equal(liveTutorial().length, 2);
assert.ok(groundActive.every(e => !e.n), 'both enemies allow a learning window');
assert.ok(groundActive.find(e => e.type === 'wisp').fl.length() <= 2.01, 'introductory airborne actor is slow');
while(seconds - groundTime < 12) frame();
assert.equal(prelude.stage, 'defend');
assert.equal(liveTutorial().length, 2);
assert.ok(P.alive && P.hp >= 95, 'standing still through the initial lesson does not cause repeated deaths');
assert.equal(roots.kharuun.children.filter(c => c === G.ents.find(e => e.group === c)?.group).length, 2);
const aimFoot = p => {
  const dx = p.x - P.pos.x, dz = p.z - P.pos.z;
  const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  send('mousemove', { clientX: 480, clientY: 270, movementX: -delta(P.camYaw, Math.atan2(-dx, -dz)) / .0022,
    movementY: -delta(P.camPitch, Math.atan2(p.y - P.pos.y, Math.hypot(dx, dz))) / .0022 });
};
set('ControlLeft', true);
until(() => liveTutorial().length === 1, () => {
  const e = liveTutorial().sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];
  aimFoot(e.pos);
}, 15);
assert.equal(prelude.stage, 'defend', 'both grounded and airborne opponents must be cleared');
assert.equal(prelude.interaction(), null);
until(() => prelude.stage === 'listen', () => {
  const e = liveTutorial().sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];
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
assert.equal(finish, 0, 'receipt does not bypass the cinematic stinger');
assert.equal(prelude.stage, 'debrief');
assert.equal(prologueCheckpoint(disk.read(1)), 'debrief');
assert.equal(film.skipLabel, 'Skip closing scene');
assert.equal(roots.kharuun.children.length, 0, 'film begins after unloading its last tutorial actor');
prelude.start(prologueCheckpoint(disk.read(1)));
assert.equal(film.script[0].shot, 'late', 'Continue resumes the closing beat, not the fight');
film.onEnd();
assert.equal(finish, 1);
assert.equal(G.prologueActive, false);
assert.equal(roots.kharuun.children.length, 0, 'retry and completion release scene content and enemies');
assert.equal(solid(consolePos.x, consolePos.y + .5, consolePos.z - .72, .1).length, 0, 'relay collision unregisters');
assert.equal(prologueCheckpoint(disk.read(1)), null);
assert.equal(disk.read(1).credits, 250);
assert.equal(disk.read(2).credits, 812, 'alternate slot untouched');
assert.ok(prelude.start('briefing'));
prelude.finish(); // equivalent to a caller's whole-prologue skip; no scenes or flags linger
assert.equal(finish, 2);
assert.equal(film, null);
assert.equal(prologueCheckpoint(disk.read(1)), null);
assert.ok(prelude.start('battle'));
const lastModal = death;
try {
  globalThis.setTimeout = fn => { scheduled.push(fn); };
  P.hit(9999);
  prelude.finish();
  scheduled.shift()();
  assert.equal(death, lastModal, 'no stale fee or recovery modal after skipping while down');
} finally { globalThis.setTimeout = timer; }
assert.equal(finish, 3);
assert.equal(disk.read(2).story, 5);
const normalShip = spawnShips('scrapper', 'pirate', 1, P.pos.clone().add(V3(100, 0, 0)), {spread: 0})[0];
assert.equal(normalShip.hull, VEH.scrapper.hull);
assert.equal(normalShip.shield, VEH.scrapper.shield);
assert.equal(normalShip.tutorialEase, undefined, 'ordinary ship uses unchanged archetype');
removeEnts([normalShip]);
G.zone = 'kharuun';
const normalGround = spawnTroops(['thug','wisp'], 'pirate', [{x:22,y:height(22,112),z:112},{x:25,y:height(25,112),z:112}], {alert:true});
assert.deepEqual(normalGround.map(e=>e.hull), [45,30]);
assert.ok(normalGround.every(e=>e.alert && !e.tutorialEase));
removeEnts(normalGround);
removeBoxes(); kharuun.dispose();
console.log('ok    bounded format-2 commander film, stinger and skip, real flight and ground shooting, escort/defeat retry, orbit isolation, chart leash, relay interaction and cleanup; registered Kharuun skip and descent trigger; crossing/UI fixtures only');
