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
const { P, aimDir, camera: updateCamera, enter, initPlayer, makeVehicle, skipTo, updatePlayer, placePlayer, hardFoot, resetAircraftForSpawn, interaction } = await import('../js/player.js');
const { initInput, pollInput, inp, releaseAll, hit } = await import('../js/input.js');
const { armCaps, hostile, spawnShips, spawnTroops, removeEnts, updateCombat, updateBolts, clearZone } = await import('../js/combat.js');
const { roots, addProvider, setFloor, solid } = await import('../js/world.js');
const { registerOrbit, surfaceFor, chartedPlanetsFrom, orbitJump, descentTarget } = await import('../js/universe.js');
const { planetEntryDecision, setWorldAccessMode, setWorldAccessOverride } = await import('../js/access.js');
const { height } = await import('../js/khland.js');
const { buildScene } = await import('../js/khscene.js');
const { createSaves, upgrade } = await import('../js/saves.js');
const { createPrologue } = await import('../js/prologue.js');
const { claimEntityMarker } = await import('../js/hud-markers.js');
const { VALECH, FLAGSHIP, BRIDGE_ASSETS, bridgeScript, makeBridgeFilm } = await import('../js/prologue-bridge.js');
const { prologueCheckpoint, prologueRequiredZone, advancePrologue, defeated, PROLOGUE_TITLE, STAGES, RELIEF_STAGES, FOOTWORK_STAGES, HUSH_STAGES, TRANSPORT_STAGE, PROJECTILE_GUARD_STAGES, FLIGHT_PRACTICE_STAGES, SHIPBOARD_STAGES, SHIPBOARD_PRACTICE_STAGES, validShipboardReceipt, memoryKit, hushAvailable, bladeAvailable } = await import('../js/prologue-state.js');
const { ui } = await import('../js/ui.js');
const { caps,PR,setVeyraGlobePresentation } = await import('../js/space.js');
const { bolt, bolts } = await import('../js/fx.js');
const { on: onCombatEvent } = await import('../js/combat-events.js');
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
assert.equal(advancePrologue('briefing','shipboard'),'bridgeOrders');
assert.equal(advancePrologue('bridgeDispatch','shipboardComplete'),'flight');
assert.equal(advancePrologue('bridgeManifest','shipboardPractice'),'bridgeInventory');
for(const [id,receipt,next] of [['bridgeInventory','inventory-filter','bridgeJournal'],['bridgeJournal','journal-show-map','bridgeChart'],['bridgeChart','deck-lift-marker','bridgeLift']]){
  assert.equal(advancePrologue(id,'shipboardComplete'),id,'opening a screen alone cannot advance the review');
  assert.equal(advancePrologue(id,'invalid'),id);assert.equal(validShipboardReceipt(id,receipt),true);
  assert.equal(advancePrologue(id,receipt),next);assert.equal(prologueCheckpoint(upgrade(make({prologue:id}),VEH)),id);
}
assert.equal(advancePrologue('bridgeJournal','inventory-filter'),'bridgeJournal','stale receipt does not advance a later review');
assert.equal(advancePrologue('survey','practiceFootwork'),'reliefDodge');assert.equal(advancePrologue('reliefDodge','heldBladeGuard'),'reliefDodge');assert.equal(advancePrologue('reliefDodge','movedDuringDodge'),'reliefGuard');assert.equal(advancePrologue('reliefGuard','movedDuringDodge'),'reliefGuard');assert.equal(advancePrologue('reliefGuard','heldBladeGuard'),'defend');
assert.equal(advancePrologue('survey','practiceHush'),'reliefPull');assert.equal(advancePrologue('reliefPull','enemyPushed'),'reliefPull');assert.equal(advancePrologue('reliefPull','enemyPulled'),'reliefPush');assert.equal(advancePrologue('reliefPush','enemyPulled'),'reliefPush');assert.equal(advancePrologue('reliefPush','enemyPushed'),'defend');
assert.equal(advancePrologue('survey','practiceRover'),TRANSPORT_STAGE);assert.equal(advancePrologue(TRANSPORT_STAGE,'enemyPulled'),TRANSPORT_STAGE);assert.equal(advancePrologue(TRANSPORT_STAGE,'roverDelivered'),'defend');
assert.equal(advancePrologue('survey','practiceProjectileGuard'),'reliefBlockShot');assert.equal(advancePrologue('reliefBlockShot','shotDeflected'),'reliefBlockShot');assert.equal(advancePrologue('reliefBlockShot','shotBlocked'),'reliefDeflectShot');assert.equal(advancePrologue('reliefDeflectShot','shotBlocked'),'reliefDeflectShot');assert.equal(advancePrologue('reliefDeflectShot','shotDeflected'),'defend');
assert.equal(advancePrologue('bridgeDispatch','practiceLaunch'),'flightPracticeView');assert.equal(advancePrologue('flightPracticeView','invalid'),'flightPracticeView');assert.equal(advancePrologue('flightPracticeView','viewsWitnessed'),'flightPracticeManeuver');assert.equal(advancePrologue('flightPracticeManeuver','maneuversWitnessed'),'flightPracticeGates');assert.equal(advancePrologue('flightPracticeGates','gates'),'flightPracticeSecondary');assert.equal(advancePrologue('flightPracticeSecondary','lockedSecondary'),'battle');
for(const id of [...FOOTWORK_STAGES,...HUSH_STAGES,TRANSPORT_STAGE,...PROJECTILE_GUARD_STAGES,...FLIGHT_PRACTICE_STAGES])assert.equal(prologueCheckpoint(upgrade(make({prologue:id}),VEH)),id);
for (const stage of [...STAGES, ...RELIEF_STAGES, ...FOOTWORK_STAGES, ...HUSH_STAGES, TRANSPORT_STAGE, ...PROJECTILE_GUARD_STAGES, ...FLIGHT_PRACTICE_STAGES, ...SHIPBOARD_STAGES, ...SHIPBOARD_PRACTICE_STAGES]) {
  const expectedZone = ['landing', 'walk', 'survey', ...RELIEF_STAGES, ...FOOTWORK_STAGES, ...HUSH_STAGES, TRANSPORT_STAGE, ...PROJECTILE_GUARD_STAGES, 'defend', 'confront', 'duel', 'listen'].includes(stage) ? 'kharuun' : null;
  assert.equal(prologueRequiredZone(stage), expectedZone, `only actual ground or surface-flight checkpoints require Kharuun: ${stage}`);
  const state={prologueActive:true,zone:'kharuun',mode:'foot',flags:{prologue:stage}};
  const expected=['walk','survey',...RELIEF_STAGES,...FOOTWORK_STAGES,...HUSH_STAGES,TRANSPORT_STAGE,...PROJECTILE_GUARD_STAGES,'defend','confront','duel'].includes(stage);
  assert.equal(memoryKit(state),expected); assert.equal(hushAvailable(state),expected); assert.equal(bladeAvailable(state),expected);
  assert.equal(memoryKit({...state,mode:'fly'}),false);
  assert.equal(memoryKit({...state,zone:'city'}),false);
  assert.equal(hushAvailable({...state,prologueActive:false}),false);
}
assert.equal(hushAvailable({flags:{hush:1}}),true);
assert.equal(bladeAvailable({flags:{blade:1}}),true);
assert.equal(hushAvailable({prologueActive:true,zone:'space',mode:'foot',flags:{prologue:'briefing',hush:1}}),false);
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
let ring, film, arrivedPlanet, filmCloses = 0, finish = 0, landingAdvice = 0;
const clean = () => { hardFoot(); clearZone(); resetAircraftForSpawn(); releaseAll(); Object.assign(P, { alive: true, energy: 0, cd: 0, hp: 100, weapon: 0, dodge: 0 }); };
G.api = {
  placeAt: () => null, recoveryPlace: () => null, radio: (speaker, line) => { if (speaker === 'Mara Tesk' && /Move closer to the Landing flats marker/.test(line)) landingAdvice++; },
  ringSet(pts) { ring = { pts, next: 0, done: false, remove() { ring = null; } }; return ring; },
  spawnShips, spawnTroops, removeEnts,
  // Renderless G.api mirrors main's actual centralized entry decision. It
  // uses the live prelude stage (not fabricated progress) at plot and arrival.
  planetEntry(p,from=G.zone){return planetEntryDecision(G.worldAccess,from,p,{historical:!!G.prologueActive||prelude.active,historicalStage:prelude.stage});},
  arriveOrbit(v, p) { const route = orbitJump(G.zone, p); if (!route || !prelude.active || !G.api.planetEntry(p).ok) return false; v.zone = G.zone = route.zone; return true; },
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
  surfaceFlight(at, facing) {
    clean(); G.zone = 'kharuun'; G.flags.flown = 1;
    const v = makeVehicle('finch', 'kharuun', at, 0); v.taken = true; P.pos.copy(at); enter(v);
    v.q.setFromRotationMatrix(new THREE.Matrix4().lookAt(at, facing, V3(0, 1, 0)));
  },
  landingInteraction: interaction,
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
const liveVeyra=()=>roots.space.children.filter(o=>o.geometry?.type==='SphereGeometry'&&[PR,PR*1.028].includes(o.geometry.parameters.radius));
assert.equal(liveVeyra().length,0,'historical film can start before any runtime Veyra presentation');
const render = makeBridgeFilm();
const bridge = bridgeScript('briefing'), stinger = bridgeScript('debrief');
render.cue(bridge[0]);const outsideVeyra=render.scene.getObjectByName('exterior-veyra').children;
render.cue(bridge.find(p=>p.shot==='wide'));const windowVeyra=render.scene.getObjectByName('bridge-veyra').children;
assert.equal(liveVeyra().length,0,'historical film does not mount the live globe');
const ownedFilmGeos=outsideVeyra.map(m=>m.geometry),ownedFilmMats=[...outsideVeyra,...windowVeyra].map(m=>m.material);
assert.equal(new Set(ownedFilmGeos).size,2);assert.equal(new Set(ownedFilmMats).size,4);
for(const [i,m] of windowVeyra.entries())assert.equal(m.geometry,ownedFilmGeos[i],'full film views share one film-owned pair');
const filmDisposals=new Map([...ownedFilmGeos,...ownedFilmMats].map(r=>[r,0]));for(const r of filmDisposals.keys())r.addEventListener('dispose',()=>filmDisposals.set(r,filmDisposals.get(r)+1));
assert.equal(setVeyraGlobePresentation(true),true);const livePair=liveVeyra();assert.equal(livePair.length,2);
for(const [i,m] of livePair.entries()){
  assert.notEqual(m.geometry,ownedFilmGeos[i]);assert.notEqual(m.material,outsideVeyra[i].material);assert.deepEqual(m.geometry.parameters,ownedFilmGeos[i].parameters);
  assert.equal(m.material.vertexShader,outsideVeyra[i].material.vertexShader);
  assert.equal(m.material.uniforms.uSun.value.equals(outsideVeyra[i].material.uniforms.uSun.value),true,'same sun snapshot; native runtime clone independent');
  assert.notEqual(m.material.uniforms.uSun.value,outsideVeyra[i].material.uniforms.uSun.value);
}
assert.equal(setVeyraGlobePresentation(false),true);assert.equal(liveVeyra().length,0);assert.ok([...filmDisposals.values()].every(n=>n===0),'runtime retirement never disposes film resources');
assert.equal(setVeyraGlobePresentation(true),true);const resumedPair=liveVeyra(),runtimeDisposals=new Map(resumedPair.flatMap(m=>[m.geometry,m.material]).map(r=>[r,0]));
for(const r of runtimeDisposals.keys())r.addEventListener('dispose',()=>runtimeDisposals.set(r,runtimeDisposals.get(r)+1));
assert.equal(Object.keys(BRIDGE_ASSETS).length, 6);
assert.ok(bridge.every(p => p.line && p.action));
assert.equal(bridge.at(-1).action, 'Launch the cutter');
assert.equal(bridge[0].shot, 'reveal');
assert.equal(stinger.at(-2).shot, 'arrival','the original Kharuun arrival is preserved');
assert.equal(stinger.at(-1).shot, 'reveal');assert.equal(stinger.at(-1).era,'present');
assert.match(stinger.at(-1).who,/Veyra.*Years later.*Halden Terrace/);assert.equal(stinger.at(-1).action,'Continue to Halden Terrace');
assert.match(stinger.at(-1).line,/Ivo.*Mara.*Valech.*Odessa/);
assert.match(stinger.find(p => p.shot === 'last').line, /both received before the pilot launched/);
assert.match(stinger.find(p => p.shot === 'last').line, /could be the recorders/);
assert.match(bridge[0].line,/refugee evacuation convoy.*Dominion rule/);
assert.match(bridge.find(p=>p.shot==='desk').line,/ready to receive.*hasn’t told us who has arrived/);
assert.match(bridge.find(p=>p.shot==='vale').line,/do not know who reached safety.*my name on it, not Serrat’s/);
assert.match(bridge.find(p=>p.shot==='dispatch').line,/Keelside lifts.*receiving crew/);
assert.match(stinger.find(p=>p.shot==='late').line,/confirmed the people they received.*missing names/);
assert.match(stinger.find(p=>p.shot==='reports').line,/confirmed evacuees.*Two different sets of hands/);
const lens = [[1280, 800], [390, 844], [844, 390], [820, 1180]];
const scenes = new Set();
let maxDraws = 0, maxTriangles = 0;
for (const [w, h] of lens) for (const page of [...bridge, ...stinger]) {
  render.cue(page);
  assert.ok(render.update(.02, w / h, true));
  assert.equal(render.camera.aspect, w / h);
  const fixed = render.camera.position.clone();
  render.update(8, w / h, true);
  assert.deepEqual(render.camera.position.toArray(), fixed.toArray(), 'reduced motion locks framing');
  assert.ok(render.camera.matrixWorld.elements.every(Number.isFinite));
  scenes.add(render.scene);
  // Verify the named principal in frame with real model bounding boxes, at
  // desktop and phone dimensions. No screenshot/visual pass is implied.
  render.scene.updateMatrixWorld(true);
  const inFrame = (name, maxX=.87, maxY=.78) => {
    const object = render.scene.getObjectByName(name);
    const p = new THREE.Box3().setFromObject(object).getCenter(V3()).project(render.camera);
    assert.ok(Math.abs(p.x) < maxX && Math.abs(p.y) < maxY && Math.abs(p.z) <= 1,
      JSON.stringify({ shot: page.shot, aspect: w/h, name, projected:p.toArray() }));
  };
  if (page.shot.startsWith('battle-')) {
    inFrame('kharuun-opening-confrontation',.9,.9);
    assert.equal(render.scene.getObjectByName('relief-convoy').visible,false);
    assert.ok(render.scene.getObjectByName('exterior-kharuun').visible);
  }
  if (['reveal','launch','approach','arrival'].includes(page.shot) && page.era!=='present') inFrame('measured-horizon-fallback', .55, .55);
  if(page.era==='present'){
    assert.equal(render.shot,'present-veyra');inFrame('exterior-veyra',.55,.55);
    const globe=render.scene.getObjectByName('exterior-veyra');
    assert.equal(globe.visible,true);assert.equal(render.scene.getObjectByName('exterior-kharuun').visible,false);
    assert.equal(render.scene.getObjectByName('relief-convoy').visible,false,'historical fleet cannot appear in the later Veyra scene');
    assert.equal(render.scene.getObjectByName('launch-finch').visible,false);
    assert.deepEqual(globe.children.map(m=>m.geometry),ownedFilmGeos,'present-day reveal uses the exact existing film-owned globe pair');
  }
  if (page.shot === 'dispatch') inFrame('dispatch-evidence');
  if (page.shot === 'reports') { inFrame('veyra-return'); inFrame('kharuun-return'); }
  if (['vale','last'].includes(page.shot)) {
    const p = render.scene.getObjectByName('valech').userData.j.head.getWorldPosition(V3()).project(render.camera);
    assert.ok(Math.abs(p.x)<.65 && Math.abs(p.y)<.65 && Math.abs(p.z)<=1, 'commander face stays in frame');
  }

  let draw = 0, triangles = 0;
  render.scene.traverseVisible(o => { if (o.isMesh) { draw++; triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count)/3; } });
  maxDraws = Math.max(maxDraws, draw); maxTriangles = Math.max(maxTriangles, triangles);
  if(page.era==='present')assert.ok(draw>=2&&draw<49,'the quiet contemporary globe shot keeps the existing draw ceiling: '+draw);
  else assert.ok(draw >= 4 && draw < 49, 'each historical shot retains the compact draw limit: ' + page.shot + ' ' + draw);
  assert.ok(triangles < 58_000, 'each shot retains the cinematic geometry budget: ' + page.shot + ' ' + triangles);
}
assert.equal(scenes.size, 2, 'bridge and exterior use separate bounded sets');
render.cue(bridge[0]); render.update(0, 1.6);
const first = render.camera.position.clone();
render.update(3, 1.6);
assert.ok(render.camera.position.distanceTo(first) > 20, 'the opening uses a real orbital tracking rail');
assert.equal(render.scene.getObjectByName('relief-convoy').children.length, 5, 'only flagship and four civil ships in the film');
assert.ok(render.scene.getObjectByName('exterior-veyra').visible);
assert.equal(render.scene.getObjectByName('exterior-kharuun').visible, false);
render.cue(bridge.find(p => p.shot === 'dispatch')); render.update(2, .48);
assert.ok(render.scene.getObjectByName('dispatch-evidence').visible);
assert.equal(render.scene.getObjectByName('kharuun-return').visible, false, 'private reports are not disclosed to Ivo');
render.cue(stinger.find(p => p.shot === 'reports')); render.update(2, .48);
assert.ok(render.scene.getObjectByName('veyra-return').visible && render.scene.getObjectByName('kharuun-return').visible);
assert.equal(render.scene.getObjectByName('dispatch-evidence').visible, false);
render.cue(stinger.at(-2)); render.update(0, 1.6);
assert.ok(render.scene.getObjectByName('exterior-kharuun').visible);
assert.equal(render.scene.getObjectByName('exterior-veyra').visible, false);
const endStart = render.camera.position.clone(); render.update(4, 1.6);
assert.ok(render.camera.position.distanceTo(endStart) > 20, 'the finale tracks the arriving relief flagship');
render.cue(stinger.at(-1));render.update(0,1.6);const returnStart=render.camera.position.clone();render.update(4,1.6);
assert.ok(render.camera.position.distanceTo(returnStart)>20,'the contemporary return also advances its own camera rail');
console.log(JSON.stringify({cinematicMaxDraws:maxDraws, cinematicMaxTriangles:maxTriangles}));
render.dispose(); render.dispose();
assert.ok([...filmDisposals.values()].every(n=>n===1),'each exclusive film geometry and material disposed exactly once');
assert.ok([...runtimeDisposals.values()].every(n=>n===0),'film teardown preserves independently mounted live Veyra pair');
assert.equal(setVeyraGlobePresentation(false),true);assert.ok([...runtimeDisposals.values()].every(n=>n===1));assert.equal(liveVeyra().length,0);
assert.ok([...scenes].every(s => s.children.length === 0), 'film disposal releases scene ownership');
assert.equal(render.update(.1, 1), false);
// Exercise the merged loader's real exterior, and the late-load disposal path.
const { createAssetLibrary } = await import('../js/asset-library.js');
const root = new URL('../', import.meta.url);
const library = createAssetLibrary({ root: new URL('https://fixture.invalid/'), fetcher: async url => {
  const f = await readFile(new URL(url.pathname.slice(1), root));
  return { ok: true, json: async () => JSON.parse(f.toString()), arrayBuffer: async () => f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength) };
} });
// Closing scene is a fresh film, not a reused opening asset. Its initial
// Approach must mount the detailed hull and all four leases before painting.
const {createPreludeCueGate}=await import('../js/prelude-cue-gate.js');
const closing=makeBridgeFilm({loadExterior:library.get});
let closingUpdates=0;
const closingGate=createPreludeCueGate(closing,()=>{closingUpdates++;closing.update(0,1.6);});
const firstClosing=closingGate.cue(stinger.find(p=>p.shot==='approach'));
assert.equal(closing.shot,undefined,'no blocky frame before staging');
assert.equal(await firstClosing,true);
assert.equal(closing.shot,'approach');assert.equal(closing.exteriorMounted,true);
assert.equal(closing.escortCount,4);assert.equal(closingUpdates,1);
closingGate.close();closing.dispose();
// Stale waiting cue cannot render after Skip and cancellation clears timeout.
let resolveLate;const pending=new Promise(r=>{resolveLate=r;});
let calls=0,cleared=0,deadline;
const stalled={ready:pending,escortReady:pending,cue(){calls++;}};
const gate=createPreludeCueGate(stalled,()=>{},{
  schedule(fn){deadline=fn;return 123;},cancel(){cleared++;}
});
const skipped=gate.cue(stinger.find(p=>p.shot==='approach'));gate.close();assert.equal(await skipped,false);
assert.equal(calls,0);assert.equal(cleared,1);resolveLate();await Promise.resolve();
const slow={ready:new Promise(()=>{}),escortReady:new Promise(()=>{}),cue(){calls++;}};
const timeoutGate=createPreludeCueGate(slow,()=>{},{
  schedule(fn){deadline=fn;return 456;},cancel(){cleared++;}
});
const bounded=timeoutGate.cue(stinger.find(p=>p.shot==='approach'));deadline();assert.equal(await bounded,true);
assert.equal(calls,1,'offline uses authored fallback after bounded wait');timeoutGate.close();
const loaded = makeBridgeFilm({ loadExterior: library.get });
loaded.cue(bridge[0]); // start the shot before the shared catalog has answered
assert.equal(await loaded.ready, true);
assert.equal(loaded.exteriorMounted, false, 'never swap the asset mid-shot');
assert.equal(await loaded.interiorReady,true);
assert.deepEqual(await loaded.escortReady,[true,true,true,true],'existing four escort leases load before next exterior cut');
assert.equal(loaded.interiorMounted,false);
loaded.cue(bridge.find(p=>p.shot==='wide')); loaded.update(2,1.6);
assert.ok(loaded.interiorMounted);
for(const k of ['interior','dressing','commander','officer','returns']) assert.ok(loaded.scene.getObjectByName('catalog-'+k));
assert.equal(loaded.scene.getObjectByName('catalog-returns').visible,false,'private returns never appear in briefing');
loaded.cue(stinger.find(p=>p.shot==='reports')); loaded.update(2,.46);
assert.ok(loaded.scene.getObjectByName('catalog-returns').visible);
assert.equal(loaded.scene.getObjectByName('dispatch-evidence').visible,false);
const cbox = new THREE.Box3().setFromObject(loaded.scene.getObjectByName('catalog-returns'));
assert.ok(cbox.getCenter(V3()).project(loaded.camera).x < .9);

loaded.cue(bridge.at(-1)); assert.equal(loaded.exteriorMounted, true); assert.equal(loaded.escortCount,4,'all actual catalog escorts mount at an authored cut');
loaded.update(4, .48, true);
assert.equal(loaded.scene.getObjectByName('measured-horizon-fallback').visible, false);
assert.ok(loaded.scene.getObjectByName('measured-horizon-catalog'));
let count = 0;
loaded.scene.traverseVisible(o => { if (o.isMesh) count += (o.geometry.index?.count ?? o.geometry.attributes.position.count)/3; });
assert.ok(count < 58_000, 'the real catalog exterior also respects the existing scene geometry bound');
// Full assembled catalog set: every named cut at the four target aspects,
// with the same caps as the procedural film and a real animated GLB pose.
let catalogDraws=0,catalogTriangles=0;
const pose = root => { const state=[]; root.traverse(o=>state.push(...o.position.toArray(),...o.quaternion.toArray())); return state; };
loaded.cue(bridge.find(p=>p.shot==='dispatch')); loaded.update(0,1.6);
const performer=loaded.scene.getObjectByName('catalog-commander'), firstPose=pose(performer);
loaded.update(.65,1.6); assert.notDeepEqual(pose(performer),firstPose,'real Offer animation advances');
loaded.update(.1,1.6,true); const stillPose=pose(performer);
loaded.update(8,1.6,true); assert.deepEqual(pose(performer),stillPose,'reduced motion freezes loaded cast');
for(const [w,h] of lens) for(const page of [...bridge,...stinger]) {
  if(page.shot==='battle-open')assert.equal(await loaded.prepareBattle(),true,'all approved native cinematic fittings actually load');
  loaded.cue(page); loaded.update(.1,w/h,true);
  let draws=0, tris=0;
  loaded.scene.traverseVisible(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  catalogDraws=Math.max(catalogDraws,draws);catalogTriangles=Math.max(catalogTriangles,tris);
  if(page.shot.startsWith('battle-')) {
    assert.ok(loaded.battleFittings>=4,'native detail mounted on both compact capital hulls');
    if(w===lens[0][0]&&h===lens[0][1])console.log(JSON.stringify({battleShot:page.shot,draws,triangles:tris,nativeFittings:loaded.battleFittings}));
    const lp=loaded.scene.getObjectByName('long-patience'),dom=loaded.scene.getObjectByName('dominion-capital');
    assert.ok(lp?.visible&&dom?.visible,'recognizable original capital silhouettes present');
    if(page.shot==='battle-break') {
      for(const name of ['harbor-thread','stillwater-escort','quay-relay'])assert.equal(loaded.scene.getObjectByName(name).visible,false);
      assert.equal(loaded.scene.getObjectByName('escaping-finch').visible,true);
      assert.ok(lp.position.x>65,'Long Patience is the escaping survivor');
    }
  }
  assert.ok(draws<49 && tris<58_000,JSON.stringify({shot:page.shot,draws,tris}));
  const sight = {wide:[[-.82,1.62,-2.27],[1.23,1.58,-2.57]],vale:[[-.82,1.62,-2.27]],two:[[-.82,1.62,-2.27],[1.23,1.58,-2.57]],late:[[-.82,1.62,-2.27],[1.23,1.58,-2.57]],last:[[-.82,1.62,-2.27]],desk:[[-.26,.95,-.8]],dispatch:[[-.26,.95,-.8]],reports:[[-.615,.945,-.8],[.045,.945,-.8]]};
  if(sight[page.shot]) {
    const sets=['catalog-interior','catalog-dressing'].map(n=>loaded.scene.getObjectByName(n));
    loaded.scene.updateMatrixWorld(true);
    const sides=new Map();
    for(const set of sets) set.traverse(o=>{if(o.isMesh&&!sides.has(o.material)){sides.set(o.material,o.material.side);o.material.side=THREE.DoubleSide;}});
    for(const dest of sight[page.shot]) {
      const origin=loaded.camera.position.clone(), direction=V3(...dest).sub(origin), dist=direction.length();
      const hit=new THREE.Raycaster(origin,direction.normalize(),.05,dist-.035).intersectObjects(sets,true)[0];
      assert.ok(!hit,JSON.stringify({shot:page.shot,aspect:w/h,blocked:hit?.point.toArray()}));
    }
    for(const [m,side] of sides)m.side=side;
  }
  if(page.shot==='reports') {
    const b=new THREE.Box3().setFromObject(loaded.scene.getObjectByName('catalog-returns'));
    for(const x of [b.min.x,b.max.x]) {
      const p=V3(x,b.max.y,(b.min.z+b.max.z)/2).project(loaded.camera);
      assert.ok(Math.abs(p.x)<.98,JSON.stringify({shot:page.shot,aspect:w/h,projected:p.toArray()}));
    }
  }
}
console.log(JSON.stringify({catalogMaxDraws:catalogDraws,catalogMaxTriangles:catalogTriangles}));

loaded.dispose(); assert.equal(loaded.exteriorMounted, false); assert.equal(loaded.interiorMounted,false);
const late = makeBridgeFilm({ loadExterior: library.get }); const lateBattle=late.prepareBattle();late.dispose();assert.equal(await lateBattle,false,'canceled early battle does not mount late assets');
assert.equal(await late.ready, false, 'late model acquisition releases its ownership');
assert.equal(await late.interiorReady,false);
const missing = makeBridgeFilm({ loadExterior: () => Promise.reject(Error('fixture offline')) });
assert.equal(await missing.ready, false);
assert.equal(await missing.interiorReady,false);
missing.cue(bridge.at(-1)); assert.equal(missing.exteriorMounted, false); missing.dispose();
let leases=0;
const partial=makeBridgeFilm({loadExterior:async id=>{
  if(id==='officer-quill') throw Error('fixture missing actor');
  const l=await library.get(id); leases++; let released=false;
  return {...l,release(){if(!released){released=true;leases--;l.release();}}};
}});
assert.equal(await partial.ready,true); assert.equal(await partial.interiorReady,false);
assert.deepEqual(await partial.escortReady,[true,true,true,true]);
assert.equal(leases,5,'failed atomic interior releases every sibling; only one hull and four independently valid escort leases remain');
partial.cue(bridge.find(p=>p.shot==='wide'));
assert.equal(partial.interiorMounted,false);
partial.dispose(); assert.equal(leases,0,'exterior also released on skip');


// A real skinned commander replaces only the catalog actor on an interior cut.
// The fallback test above remains untouched; all existing cinematic caps apply.
const {decodeHeroGLB}=await import('../js/hero-model.js');
const heroBytes=await readFile(new URL('assets/characters/valech-hero.glb',root));
const makeHero=()=>decodeHeroGLB(heroBytes.buffer.slice(heroBytes.byteOffset,heroBytes.byteOffset+heroBytes.byteLength));
const hero=makeHero(),heroFilm=makeBridgeFilm({loadExterior:library.get,loadCaptain:async()=>hero});
let disposedHeroMeshes=0;for(const m of hero.meshes)m.geometry.addEventListener('dispose',()=>disposedHeroMeshes++);
assert.equal(await heroFilm.captainReady,true);assert.equal(await heroFilm.interiorReady,true);
assert.equal(await heroFilm.ready,true);await heroFilm.escortReady;
heroFilm.cue(bridge[0]);assert.equal(heroFilm.captainMounted,false,'no hero on exterior shot');
const exteriorGlobeMeshes=heroFilm.scene.getObjectByName('exterior-veyra').children;
const exteriorGlobeGeometries=exteriorGlobeMeshes.map(m=>m.geometry);let exteriorGeometryDisposals=0;
for(const g of exteriorGlobeGeometries)g.addEventListener('dispose',()=>exteriorGeometryDisposals++);

heroFilm.cue(bridge.find(p=>p.shot==='vale'));assert.equal(heroFilm.captainMounted,true);
assert.equal(heroFilm.scene.getObjectByName('valech-hero'),hero.scene);
assert.equal(heroFilm.scene.getObjectByName('catalog-commander').visible,false);
const windowGlobeMeshes=heroFilm.scene.getObjectByName('bridge-veyra').children;
let windowGeometryDisposals=0;
for(const [i,m] of windowGlobeMeshes.entries()){
  assert.notEqual(m.geometry,exteriorGlobeGeometries[i],'window-only tessellation never mutates actual/shared globe');
  assert.equal(m.geometry.parameters.radius,exteriorGlobeGeometries[i].parameters.radius);
  assert.equal(m.material.fragmentShader,exteriorGlobeMeshes[i].material.fragmentShader);
  m.geometry.addEventListener('dispose',()=>windowGeometryDisposals++);
}
heroFilm.update(5,1.6);
heroFilm.cue(bridge.find(p=>p.shot==='dispatch'));heroFilm.update(0,1.6);heroFilm.update(1,1.6);
assert.ok(hero.bones['forearm.R'].quaternion.angleTo(new THREE.Quaternion())>.8,'new shot offer begins promptly even after a long preceding cut');
heroFilm.update(.1,1.6,true);const stillHero=pose(hero.scene);heroFilm.update(8,1.6,true);assert.deepEqual(pose(hero.scene),stillHero);
let heroDraws=0,heroTriangles=0;
for(const [w,h] of lens)for(const page of [...bridge,...stinger]){
  heroFilm.cue(page);heroFilm.update(.1,w/h,true);
  let draws=0,tris=0;heroFilm.scene.traverseVisible(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  heroDraws=Math.max(heroDraws,draws);heroTriangles=Math.max(heroTriangles,tris);
  assert.ok(draws<49&&tris<58000,JSON.stringify({shot:page.shot,aspect:w/h,draws,tris}));
}
heroFilm.dispose();heroFilm.dispose();assert.equal(disposedHeroMeshes,hero.meshes.length);assert.equal(heroFilm.captainMounted,false);assert.equal(windowGeometryDisposals,2);assert.equal(exteriorGeometryDisposals,2,'full globe is now film-owned; both unique geometries retire once, not world-borrowed');
const heroOffline=makeBridgeFilm({loadExterior:library.get,loadCaptain:async()=>{throw Error('offline hero');}});
assert.equal(await heroOffline.captainReady,false);assert.equal(await heroOffline.interiorReady,true);
heroOffline.cue(bridge.find(p=>p.shot==='vale'));assert.equal(heroOffline.captainMounted,false);
assert.equal(heroOffline.scene.getObjectByName('catalog-commander').visible,true);heroOffline.dispose();
const pendingHero=makeHero();let lateHeroDone,lateHeroDisposals=0;
for(const m of pendingHero.meshes)m.geometry.addEventListener('dispose',()=>lateHeroDisposals++);
const heroLateFilm=makeBridgeFilm({loadExterior:library.get,loadCaptain:()=>new Promise(r=>{lateHeroDone=r;})});
assert.equal(await heroLateFilm.interiorReady,true);heroLateFilm.cue(bridge.find(p=>p.shot==='vale'));assert.equal(heroLateFilm.captainMounted,false);
lateHeroDone(pendingHero);assert.equal(await heroLateFilm.captainReady,true);
heroLateFilm.update(5,1.6);assert.equal(heroLateFilm.captainMounted,false,'late model cannot replace a shot already playing');
heroLateFilm.cue(bridge.find(p=>p.shot==='dispatch'));assert.equal(heroLateFilm.captainMounted,true);
heroLateFilm.dispose();assert.equal(lateHeroDisposals,pendingHero.meshes.length);
const closedHero=makeHero();let closedHeroDone,closedHeroDisposals=0;
for(const m of closedHero.meshes)m.geometry.addEventListener('dispose',()=>closedHeroDisposals++);
const heroClosedFilm=makeBridgeFilm({loadExterior:library.get,loadCaptain:()=>new Promise(r=>{closedHeroDone=r;})});
await Promise.resolve();heroClosedFilm.dispose();closedHeroDone(closedHero);
assert.equal(await heroClosedFilm.captainReady,false);assert.equal(closedHeroDisposals,closedHero.meshes.length);
console.log(JSON.stringify({skinnedMaxDraws:heroDraws,skinnedMaxTriangles:heroTriangles,heroFallbackAndLateDisposal:true}));

{
const key=code=>{set(code,true);frame();set(code,false);frame();};
prelude.start('flightPracticeView');assert.equal(prologueCheckpoint(disk.read(1)),'flightPracticeView');assert.equal(G.veh.type,'finch');assert.equal(G.veh.owned,false);assert.ok(G.veh.group.visible);for(let i=0;i<15;i++)frame();assert.equal(prelude.stage,'flightPracticeView','default chase is not a view receipt');
key('KeyV');assert.equal(G.veh.group.visible,false);assert.ok(G.cam.near<=.09);assert.equal(prelude.stage,'flightPracticeView');prelude.retry();assert.ok(G.veh.group.visible);assert.equal(prelude.stage,'flightPracticeView');
const borrowed=G.veh;key('KeyV');key('KeyV');assert.equal(prelude.stage,'flightPracticeManeuver');assert.equal(G.veh,borrowed);assert.ok(borrowed.group.visible);
const rollAt=borrowed.pos.clone();key('KeyA');key('KeyA');assert.ok(borrowed.roll>0);until(()=>/Roll complete/.test(prelude.objective().sub),noop,2);assert.ok(borrowed.pos.distanceTo(rollAt)>=4,'actual native barrel roll moves craft');
const boostAt=borrowed.pos.clone(),boost=borrowed.boost;set('ShiftLeft',true);until(()=>prelude.stage==='flightPracticeGates',noop,3);const boostProof={charge:borrowed.boost,distance:borrowed.pos.distanceTo(boostAt),speed:borrowed.vel.length(),normal:borrowed.D.max*2};set('ShiftLeft',false);frame();assert.ok(boostProof.charge<boost&&boostProof.distance>=20&&boostProof.speed>boostProof.normal,JSON.stringify(boostProof));assert.equal(G.veh,borrowed);
until(()=>prelude.stage==='flightPracticeSecondary',()=>follow(prelude.markers()[0].pos,.48),24);assert.equal(G.veh,borrowed);assert.equal(G.ents.filter(e=>e.prologue&&e.faction==='pirate'&&e.alive).length,1);
const initialAmmo=borrowed.missiles;key('KeyQ');assert.ok(borrowed.missiles<initialAmmo);assert.equal(prelude.stage,'flightPracticeSecondary','unlocked secondary is not a receipt');
prelude.start(prologueCheckpoint(disk.read(1)));assert.equal(prelude.stage,'flightPracticeSecondary');const resumed=G.veh,foe=prelude.markers()[0].entity,escort=G.ents.find(e=>e.name==='Ashwater relay shuttle');key('KeyR');
until(()=>G.target===foe&&G.lock>=1,()=>follow(foe.pos,.22),30);const ammo=resumed.missiles;key('KeyQ');assert.equal(prelude.stage,'battle');assert.ok(resumed.missiles<ammo);assert.equal(G.veh,resumed);assert.ok(G.ents.includes(foe)&&G.ents.includes(escort),'same original raider and shuttle after locked launch');
assert.equal(disk.read(1).credits,250);assert.equal(G.flags.capitalFleet,undefined);
prelude.start('flightPracticeView');const skipCraft=G.veh;prelude.interaction().f();assert.equal(prelude.stage,'flight');assert.equal(G.veh,skipCraft,'leaving optional preflight uses the same temporary craft');
console.log('ok    native historical Finch camera/chase, real roll/boost displacement, original gates, locked secondary and direct optional leave; unchanged campaign funds/fleet');
}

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
assert.match(prelude.objective().sub, /Scene 2 of 12/);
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
assert.match(prelude.objective().text,/Open the chart.*Kharuun/,'outbound travel starts with the chart');
assert.match(prelude.objective().hint.keys[0][0],/Skip drive/);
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
const beforeWorldAccess=G.worldAccess;
G.worldAccess=setWorldAccessOverride(setWorldAccessMode(G.worldAccess,'developer-override'),'planet:kharuun','locked');
assert.equal(planetEntryDecision(G.worldAccess,'space',planet).ok,false,'ordinary developer lock remains effective');
assert.equal(planetEntryDecision(G.worldAccess,'space',planet,{historical:true,historicalStage:'battle'}).ok,false,'historical exemption does not permit an earlier stage');
assert.equal(G.api.planetEntry(planet,'space').ok,true,'only actual chart stage may finish historical Kharuun passage');
skipTo(planet.point, planet.skipRadius, planet.name, jump.heading, jump.arrival, planet);
const jumpingObjective=prelude.objective();
until(() => G.zone === destinationOrbit && !G.skip, noop, 7);
assert.match(prelude.objective().text,/Fly toward Kharuun/,'arrival in Kharuun orbit must not tell the pilot to skip again');
assert.match(prelude.objective().hint.keys[0][0],/W \/ S/);
assert.doesNotMatch(prelude.objective().hint.keys[0][0],/Skip drive/);
inp.touch=true; assert.match(prelude.objective().hint.keys[0][0],/Speed slider/); inp.touch=false;
assert.match(jumpingObjective.text,/Skip drive to Kharuun in progress/); assert.equal(jumpingObjective.hint,null);
assert.ok(P.pos.distanceTo(destination) < planet.entryRadius + 3500, 'registered Kharuun skip moves the leash to the descent envelope');
assert.equal(G.worldAccess.overrides['planet:kharuun'],'locked','historical travel never changes development preference');
G.worldAccess=beforeWorldAccess;
assert.equal(descentTarget('space', destination), null);
until(() => arrivedPlanet === planet, () => follow(destination, .85), 35);
// Actual skipTick, registry identity, and descent trigger proven. The main.js
// asynchronous zone-crossing/fade and real surface landing remain browser gates.
const inbound = G.veh, inboundHealth = [inbound.hull, inbound.shield];
const rotation = new THREE.Euler().setFromQuaternion(inbound.q, 'YXZ');
planet.arrive({ v: inbound, e: rotation, changeZone: z => { G.zone = z; }, banner: noop });
inbound.zone = G.zone; roots[G.zone].add(inbound.group); inbound.q.setFromEuler(rotation);
P.pos.copy(inbound.pos);
assert.equal(prelude.arrived(), true);
assert.equal(prologueCheckpoint(disk.read(1)), 'landing');
assert.equal(G.mode, 'fly');
assert.equal(G.veh, inbound, 'registered arrival keeps the same craft');
assert.deepEqual([G.veh.hull,G.veh.shield], inboundHealth);
assert.ok(inbound.pos.y-height(inbound.pos.x,inbound.pos.z)>500);
assert.equal(prelude.interaction(), null, 'far above the flats cannot land or get out');
assert.equal(prelude.markers()[0].label, 'Landing flats');
assert.match(prelude.objective().text,/Ashwater.*marked flats/,'surface arrival advises marked flats rather than another orbital action');
assert.match(prelude.objective().sub,/slope|shallow/i,'guide a forward approach without changing flight physics');
const approachFlats=prelude.markers()[0].pos, horizontalGap=Math.hypot(inbound.pos.x-approachFlats.x,inbound.pos.z-approachFlats.z);
assert.ok(horizontalGap>300,`ordinary registered approach starts ${horizontalGap.toFixed(1)} m horizontally from the flats`);
assert.ok(Math.abs(rotation.x)<.5,'arrival pitch is not a vertical dive');
console.log(`ok    Ashwater registered entry offset ${horizontalGap.toFixed(1)} m horizontally, pitch ${rotation.x.toFixed(2)} rad; player still flying`);
// QA-12: original low hover outside the authored 16m flats circle has no
// Land prompt. Verify the actual objective at 53m and exact boundary without
// changing the registered arrival or claiming an ordinary browser route.
{
 const pose=inbound.pos.clone(), pilot=P.pos.clone(), mark=prelude.markers()[0].pos;
 const at=(dx,alt)=>{const x=mark.x+dx,z=mark.z;inbound.pos.set(x,height(x,z)+alt,z);P.pos.copy(inbound.pos);};
 try {
  at(53,180);prelude.update(.016);assert.equal(landingAdvice,0,'no radio during high approach');
  at(15.9,3);prelude.update(.016);assert.equal(landingAdvice,0,'no radio inside circle');
  at(53,3);assert.equal(prelude.interaction(),null);
  G.hints=false;prelude.update(.016);assert.equal(landingAdvice,0,'respect optional hints off');G.hints=true;
  G.crossing=true;prelude.update(.016);assert.equal(landingAdvice,0,'no radio while crossing');G.crossing=false;
  P.alive=false;prelude.update(.016);assert.equal(landingAdvice,0,'no radio while dead');P.alive=true;
  G.mode='auto';prelude.update(.016);assert.equal(landingAdvice,0,'no radio during auto landing');G.mode='fly';
  G.veh=null;prelude.update(.016);assert.equal(landingAdvice,0,'no radio without current craft');G.veh=inbound;
  prelude.update(.016);assert.equal(landingAdvice,1,'low hover gives one contextual radio');
  for(let i=0;i<30;i++)prelude.update(.016);assert.equal(landingAdvice,1,'repeated low hover stays silent');
  assert.match(prelude.objective().sub,/53 m.*16 m/);
  assert.match(prelude.objective().sub,/move closer/i);
  at(16,3);assert.equal(prelude.interaction(),null,'exactly 16m remains outside original radius');
  assert.match(prelude.objective().sub,/move closer/i);
  at(15.9,3);assert.doesNotMatch(prelude.objective().sub,/move closer/i,'inside radius retains standard landing instruction');
  at(53,180);assert.doesNotMatch(prelude.objective().sub,/move closer/i,'high approach retains shallow-descent guidance');
  assert.equal(prelude.stage,'landing');
 }finally{inbound.pos.copy(pose);P.pos.copy(pilot);}
 console.log('ok    QA-12 low hover distance feedback at 53m/16m, unchanged boundary and high approach');
}
// Fly the actual registered high approach, through standard player controls.
function flyAndLand() {
  const craft=G.veh, landing=prelude.markers()[0].pos;
  until(()=>prelude.interaction()?.t==='Land', () => {
    const d=craft.pos.distanceTo(landing);
    follow(landing, Math.min(.5,Math.max(.045,d/230)));
  }, 75);
  set('KeyW',false); set('KeyS',false);
  assert.equal(prelude.stage,'landing');
  assert.equal(G.mode,'fly');
  const y=craft.pos.y;
  prelude.interaction().f();
  assert.equal(G.mode,'auto','player-requested physical landing path is used');
  assert.equal(craft.parked,false);
  assert.equal(prelude.stage,'landing','landing cannot advance before touchdown');
  assert.match(prelude.objective().text,/Wait for touchdown/,'autopilot landing does not ask for a second action');
  assert.equal(prelude.objective().hint,null);
  until(()=>prelude.stage==='walk', noop, 5);
  assert.equal(G.mode,'foot'); assert.equal(craft.parked,true); assert.equal(G.veh,null);
  assert.equal(P.weapon,3,'touchdown draws the borrowed stillblade with no input');
  assert.equal(memoryKit(G),true,'touchdown lends Push and Pull');
  frame(); assert.equal(P.weapon,3); assert.ok(P.bladeK>0,'the drawn ribbon ignites');
  assert.deepEqual(prelude.tip().keys.map(k=>k[0]),['Q','F','R'],'swap and Hush are explained on the ground');
  assert.ok(y > craft.pos.y);
  assert.ok(Math.abs(craft.pos.y-height(craft.pos.x,craft.pos.z)-craft.D.rest)<.1);
  assert.equal(prologueCheckpoint(disk.read(1)), 'walk');
  assert.equal(roots.kharuun.children.filter(o=>o!==craft.group).length, 2, 'relay plus operator');
  const guide = roots.kharuun.getObjectByName('ashwater-relay-operator');
  const mark = guide.position.clone();
  for (let i = 0; i < 36; i++) frame();
  assert.ok(guide.position.distanceTo(mark) > .65, 'Ashwater crew guides the approach after real touchdown');
  assert.equal(guide.position.y, height(guide.position.x, guide.position.z), 'guide follows terrain instead of a flat interpolation');
  assert.equal(prelude.stage, 'walk', 'crew movement neither moves the player nor advances the objective');
  return craft;
}
const descentSave=prologueCheckpoint(disk.read(1));
assert.equal(flyAndLand(),inbound);
prelude.start(descentSave); // test the new checkpoint independently
assert.equal(G.mode,'fly');
assert.equal(prelude.stage,'landing');
assert.ok(G.veh === G.vehicles.find(v=>v.zone==='kharuun'&&!v.parked));
{
 const craft=G.veh, pose=craft.pos.clone(), pilot=P.pos.clone(), mark=prelude.markers()[0].pos, before=landingAdvice;
 const x=mark.x+53,z=mark.z;craft.pos.set(x,height(x,z)+3,z);P.pos.copy(craft.pos);
 prelude.update(.016);assert.equal(landingAdvice,before+1,'new landing attempt permits one reminder');
 prelude.update(.016);assert.equal(landingAdvice,before+1);
 craft.pos.copy(pose);P.pos.copy(pilot);
}
flyAndLand();
prelude.start('walk'); // older saves still restore their grounded checkpoint
assert.equal(memoryKit(G),true);
assert.equal(P.focus,P.focusMax);
assert.equal(G.flags.hush,undefined); assert.equal(G.flags.blade,undefined);
assert.equal(P.weapon,3,'the stillblade is the default weapon out of the ship');
const tap = code => { set(code,true); frame(); set(code,false); frame(); };
tap('KeyQ'); assert.equal(P.weapon,0,'Swap goes from the stillblade to the gun');
tap('KeyQ'); assert.equal(P.weapon,3,'Swap goes straight back to the stillblade');
const emptyFocus=P.focus;
tap('KeyR'); assert.ok(P.pullCd>0&&P.focus===emptyFocus,'Pull answers with nobody there, at no cost');
const beforeMemoryCast=P.focus;
set('KeyF',true); frame(); set('KeyF',false); frame();
assert.ok(P.pushCd>0&&P.focus<beforeMemoryCast,'actual temporary Push spends focus');
assert.equal(P.sel,null,'no learned campaign cast becomes available');
set('Digit1',true); frame(); set('Digit1',false); frame();
set('KeyW', true);
until(() => prelude.stage === 'survey', noop, 12);
set('KeyW', false);
prelude.retry();
const lookAt = p => {
  const dx = p.x - P.pos.x, dz = p.z - P.pos.z;
  send('mousemove', {clientX:480,clientY:270,movementX:-Math.atan2(Math.sin(Math.atan2(-dx,-dz)-P.camYaw),Math.cos(Math.atan2(-dx,-dz)-P.camYaw))/.0022,movementY:0});
};
// Exercise the optional historical aid branch using normal movement and
// the same proximity-gated interaction calls as the original tally route.
const walkToLesson = () => { set('KeyW',true); until(()=>!!prelude.interaction(),()=>lookAt(prelude.markers()[0].pos),20); set('KeyW',false); };
walkToLesson(); prelude.interaction().f();
assert.match(dialog.opts[1].t,/Recover the medical supplies/);
dialog.opts[1].f(); dialog.onClose();
assert.equal(prelude.stage,'reliefCollect');
assert.equal(prelude.interaction(),null,'aid must be collected at the crate');
assert.equal(prologueCheckpoint(disk.read(1)),'reliefCollect');
prelude.retry(); walkToLesson();
assert.equal(prelude.interaction().t,'Recover medical supplies');
const staleAid=prelude.interaction(); staleAid.f();
assert.equal(prelude.stage,'reliefDeliver');
assert.equal(prologueCheckpoint(disk.read(1)),'reliefDeliver');
staleAid.f(); assert.equal(prelude.stage,'reliefDeliver','stale action cannot duplicate collection');
assert.equal(prelude.interaction(),null,'handover requires another physical approach');
prelude.start(prologueCheckpoint(disk.read(1)));
assert.equal(memoryKit(G),true); walkToLesson();
assert.equal(prelude.interaction().t,'Deliver medical supplies');
prelude.interaction().f(); assert.equal(prelude.stage,'defend');
assert.equal(disk.read(1).credits,250,'historical aid grants no campaign credits');
assert.equal(G.flags.hush,undefined); assert.equal(G.flags.blade,undefined);
// Optional defensive rehearsal is an actual native controller witness, not
// an input hint, synthetic checkpoint receipt, or hit-blocking claim.
prelude.start('survey');walkToLesson();prelude.interaction().f();
const footworkChoice=dialog.opts.find(o=>o.t==='Practise defensive footwork first');assert.ok(footworkChoice);
footworkChoice.f();dialog.onClose();assert.equal(prelude.stage,'reliefDodge');assert.equal(prologueCheckpoint(disk.read(1)),'reliefDodge');
assert.match(prelude.objective().text,/defensive dash/);assert.match(prelude.objective().sub,/Scene 7 of 12/);assert.equal(memoryKit(G),true);
assert.equal(liveTutorial().length,0,'practice does not add targets');
const clearSand=V3(22,height(22,110)+1.1,110);const walkBefore=P.pos.clone();set('KeyW',true);
for(let i=0;i<24;i++){lookAt(clearSand);frame();}set('KeyW',false);frame();
assert.ok(P.pos.distanceTo(walkBefore)>.5,'actual ordinary walking on sand');assert.equal(prelude.stage,'reliefDodge','walking alone cannot complete a dodge drill');
// A legitimate Retry/Continue checkpoint resets transient observation; the
// resumed drill must see actual fresh dash and displacement on the sand.
prelude.retry();assert.equal(prelude.stage,'reliefDodge');
for(let i=0;i<75;i++)frame();assert.equal(prelude.stage,'reliefDodge','idle not a receipt');
const dashBefore=P.pos.clone();lookAt(clearSand);frame();set('KeyW',true);set('KeyC',true);frame();set('KeyC',false);
assert.ok(P.dodge>0,'ordinary C actually starts dash controller');until(()=>prelude.stage==='reliefGuard',()=>lookAt(clearSand),2);set('KeyW',false);frame();
assert.ok(Math.hypot(P.pos.x-dashBefore.x,P.pos.z-dashBefore.z)>=1,'native dash crossed at least a metre');
assert.equal(prologueCheckpoint(disk.read(1)),'reliefGuard');assert.match(prelude.objective().text,/guard/);
const aim=G.aimKey||'KeyU';tap('KeyQ');assert.equal(P.weapon,0,'ordinary weapon swap to gun');
set(aim,true);for(let i=0;i<45;i++)frame();assert.ok(P.aim>.8,'real gun aim active');assert.equal(prelude.stage,'reliefGuard','gun aim does not complete blade guard');set(aim,false);frame();
tap('KeyQ');assert.equal(P.weapon,3,'actual swap back to borrowed ribbon');
set(aim,true);for(let i=0;i<4;i++)frame();assert.equal(P.blocking,true,'actual guard controller entered');set(aim,false);frame();
assert.equal(prelude.stage,'reliefGuard','brief tap does not meet sustained guard');
set(aim,true);for(let i=0;i<10;i++)frame();G.safe=true;for(let i=0;i<40;i++)frame();G.safe=false;set(aim,false);frame();assert.equal(prelude.stage,'reliefGuard','open menu cannot complete or accumulate guard rehearsal');
prelude.start(prologueCheckpoint(disk.read(1)));assert.equal(prelude.stage,'reliefGuard','Continue restores exact guard checkpoint');frame();
set(aim,true);until(()=>prelude.stage==='defend',noop,2);set(aim,false);frame();assert.equal(prelude.stage,'defend');
assert.equal(prologueCheckpoint(disk.read(1)),'defend');assert.deepEqual(liveTutorial().map(e=>e.type).sort(),['thug','wisp'],'mandatory original defense still activates');
assert.equal(disk.read(1).credits,250);assert.equal(G.flags.hush,undefined);assert.equal(G.flags.blade,undefined);
console.log('ok    actual optional historical dash displacement and sustained borrowed guard, gun aim and idle rejected, Retry/Continue restores, defense unchanged');
// Optional native Hush rehearsal uses the existing defense actors and
// measures completed physical motion, not input or generic cast signals.
{
prelude.start('survey');walkToLesson();prelude.interaction().f();
const hushChoice=dialog.opts.find(o=>o.t==='Practise the borrowed Hush first');assert.ok(hushChoice);hushChoice.f();dialog.onClose();
assert.equal(prelude.stage,'reliefPull');assert.equal(prologueCheckpoint(disk.read(1)),'reliefPull');
assert.match(prelude.objective().sub,/Scene 7 of 12/);assert.equal(memoryKit(G),true);
assert.deepEqual(liveTutorial().map(e=>e.type).sort(),['thug','wisp']);
prelude.retry();assert.equal(prelude.stage,'reliefPull');
const absent=V3(P.pos.x,P.pos.y,P.pos.z+50);lookAt(absent);frame();tap('KeyR');assert.equal(prelude.stage,'reliefPull','empty Pull not a receipt');
for(let i=0;i<45;i++)frame();
const wrongActor=liveTutorial().find(e=>e.type==='thug');for(let i=0;i<4;i++){lookAt(wrongActor.pos);frame();}
const wrongHull=wrongActor.hull;tap('KeyF');for(let i=0;i<10;i++)frame();assert.ok(wrongActor.hull<wrongHull,'real wrong-power cast still affects attacker');assert.equal(prelude.stage,'reliefPull','wrong power does not complete Pull');prelude.retry();
const first=liveTutorial().find(e=>e.type==='thug'), firstAt=first.pos.clone(), playerAt=P.pos.clone();
for(let i=0;i<4;i++){lookAt(first.pos);frame();}
const pullFocus=P.focus;tap('KeyR');assert.ok(P.pullCd>0&&P.focus<pullFocus,'actual Pull spends focus');
until(()=>prelude.stage==='reliefPush',noop,2);
assert.ok(first.pos.distanceTo(firstAt)>=.6&&first.pos.distanceTo(playerAt)<firstAt.distanceTo(playerAt),'real raider moves toward the pilot');
assert.equal(prologueCheckpoint(disk.read(1)),'reliefPush');assert.ok(liveTutorial().includes(first),'same original defense actor retained');
prelude.start(prologueCheckpoint(disk.read(1)));assert.equal(prelude.stage,'reliefPush');assert.equal(memoryKit(G),true);
const second=liveTutorial().find(e=>e.type==='thug');const originalTargets=liveTutorial();const secondAt=second.pos.clone(), pushPilot=P.pos.clone();
for(let i=0;i<4;i++){lookAt(second.pos);frame();}
const pushFocus=P.focus;tap('KeyF');assert.ok(P.pushCd>0&&P.focus<pushFocus,'actual Push spends focus');
until(()=>prelude.stage==='defend',noop,2);
assert.ok(second.pos.distanceTo(secondAt)>=.6&&second.pos.distanceTo(pushPilot)>secondAt.distanceTo(pushPilot),'real raider moves away');
assert.deepEqual(liveTutorial(),originalTargets,'the original defense is not respawned on rehearsal success');
assert.equal(prologueCheckpoint(disk.read(1)),'defend');assert.equal(disk.read(1).credits,250);assert.equal(G.flags.hush,undefined);assert.equal(G.flags.blade,undefined);
console.log('ok    native optional historical Pull and Push cause actual foe displacement, no-target rejected, original defense actors preserved, Retry/Continue and ordinary flags unchanged');
}
// Native borrowed relief runabout: actual vehicle controls and physical exit,
 // never a persistent ground owner or parked record.
{
prelude.start('survey');walkToLesson();prelude.interaction().f();const roverChoice=dialog.opts.find(o=>o.t==='Bring the relief runabout forward');assert.ok(roverChoice);
roverChoice.f();dialog.onClose();assert.equal(prelude.stage,TRANSPORT_STAGE);assert.equal(prologueCheckpoint(disk.read(1)),TRANSPORT_STAGE);assert.match(prelude.objective().sub,/Scene 7 of 12/);
const getRover=()=>G.vehicles.find(v=>v.ground&&v.prologue);const first=getRover();assert.ok(first,'borrowed native rover has a verified route');assert.equal(first.groundOwner,undefined);assert.equal(first.owned,false);
assert.equal(prelude.interaction(),null,'rover must be approached');
walkToLesson();assert.equal(prelude.interaction().t,'Board borrowed Dustrunner');prelude.interaction().f();assert.equal(G.mode,'drive');assert.equal(G.veh,first);assert.equal(P.rig.parent,first.group);
prelude.interaction().f();assert.equal(G.mode,'foot');assert.equal(prelude.stage,TRANSPORT_STAGE,'boarding and immediate exit not a driving receipt');
prelude.interaction()?.f();if(G.mode!=='drive'){walkToLesson();prelude.interaction().f();}
assert.equal(G.mode,'drive');prelude.retry();assert.equal(G.mode,'foot');assert.equal(prelude.stage,TRANSPORT_STAGE);assert.ok(!G.vehicles.includes(first)&&!first.group.parent,'retry retires first borrowed rover');assert.notEqual(P.rig.parent,first.group);
prelude.start(prologueCheckpoint(disk.read(1)));const v=getRover();assert.ok(v&&v!==first);walkToLesson();prelude.interaction().f();
const before=v.pos.clone(),goal=prelude.markers()[0].pos.clone();
set('KeyW',true);until(()=>Math.hypot(v.pos.x-goal.x,v.pos.z-goal.z)<5,noop,10);set('KeyW',false);
until(()=>v.vel.length()<=3,noop,3);assert.ok(Math.hypot(v.pos.x-before.x,v.pos.z-before.z)>=12,'ordinary ground controller drove to the marker');
assert.equal(prelude.interaction().t,'Get out');prelude.interaction().f();assert.equal(prelude.stage,'defend');assert.equal(G.mode,'foot');assert.equal(G.veh,null);assert.ok(!G.vehicles.includes(v)&&!v.group.parent&&P.rig.parent!==v.group,'completion removes historical rover and retains player');
assert.equal(disk.read(1).credits,250);assert.equal(G.flags.kharuun?.ground,undefined);assert.equal(disk.read(1).flags.kharuun?.ground,undefined);assert.equal(G.flags.hush,undefined);assert.equal(G.flags.blade,undefined);
assert.deepEqual(liveTutorial().map(e=>e.type).sort(),['thug','wisp']);
console.log('ok    borrowed native historical Dustrunner actual board/drive/stop/exit, immediate dismount rejected, Retry/Continue releases rover, original defense and ordinary state retained');
}
// Genuine guard controller and incoming hostile AI bolts, no synthetic
// projectile or pressed-key receipt.
{
prelude.start('survey');walkToLesson();prelude.interaction().f();
const option=dialog.opts.find(o=>o.t==='Practise stopping incoming fire');assert.ok(option);option.f();dialog.onClose();
assert.equal(prelude.stage,'reliefBlockShot');assert.equal(prologueCheckpoint(disk.read(1)),'reliefBlockShot');assert.equal(memoryKit(G),true);
const witnesses=[];const stop=onCombatEvent('memory-projectile-guard',({id,owner,bolt})=>witnesses.push({id,owner,on:bolt.on,reflected:bolt.own===P&&bolt.fac==='player'}));
const aim=G.aimKey||'KeyU',nearest=()=>liveTutorial().sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];
const follow=()=>{const e=nearest();if(e){lookAt(e.pos);set('KeyW',e.pos.distanceTo(P.pos)>5.5);}};
set(aim,true);for(let i=0;i<30;i++){follow();frame();}assert.ok(P.blocking);assert.equal(prelude.stage,'reliefBlockShot','stance before incoming fire is not a block receipt');
until(()=>prelude.stage==='reliefDeflectShot',follow,60);set(aim,false);set('KeyW',false);frame();
assert.equal(witnesses[0].id,'block');assert.equal(witnesses[0].on,false);assert.ok(liveTutorial().includes(witnesses[0].owner),'real original attacker fired the stopped projectile');
assert.equal(prologueCheckpoint(disk.read(1)),'reliefDeflectShot');
prelude.start(prologueCheckpoint(disk.read(1)));assert.equal(prelude.stage,'reliefDeflectShot');
const original=liveTutorial();let heldAt=-100,releasedAt=seconds;
const steerAndTime=()=>{const e=nearest();if(!e)return;lookAt(e.pos);set('KeyW',e.pos.distanceTo(P.pos)>5.5);
 if(seconds-heldAt>.22&&heldAt>releasedAt){set(aim,false);releasedAt=seconds;}
 if(seconds-releasedAt<.3||heldAt>releasedAt)return;
 const shot=bolts.find(b=>{if(!b.on||!original.includes(b.own))return false;const d=b.v.clone().normalize(),delta=P.pos.clone().sub(b.p),along=delta.dot(d);return along>0&&along/b.v.length()<.23&&delta.addScaledVector(d,-along).length()<1.1;});
 if(shot){lookAt(shot.own.pos);set(aim,true);heldAt=seconds;}
};
until(()=>prelude.stage==='defend',steerAndTime,90);set(aim,false);set('KeyW',false);frame();
assert.ok(witnesses.some(w=>w.id==='deflect'&&w.on&&w.reflected&&original.includes(w.owner)),'a genuine incoming AI projectile reflected by native stillblade');
assert.equal(prologueCheckpoint(disk.read(1)),'defend');assert.equal(disk.read(1).credits,250);assert.equal(G.flags.hush,undefined);assert.equal(G.flags.blade,undefined);stop();
console.log('ok    actual historical projectile block and timed reflection, stance alone rejected, original hostile fire and campaign isolation preserved');
}
// The direct option still preserves the original route for a player who
// chooses to leave the sealed supplies behind.
prelude.start('survey'); walkToLesson();
prelude.interaction().f(); assert.match(dialog.text.join(' '),/slate.*families reached safety/); assert.match(dialog.text.join(' '),/won’t pretend a family is safe/); dialog.opts[0].f(); dialog.onClose();
assert.equal(prelude.stage,'defend');
assert.equal(prelude.interaction(), null, 'relay cannot be used during combat');
assert.equal(prologueCheckpoint(disk.read(1)), 'defend');
prelude.start(prologueCheckpoint(disk.read(1)));
assert.equal(prelude.markers().length, 2);
assert.deepEqual(liveTutorial().map(e => e.type).sort(), ['thug', 'wisp']);
assert.ok(liveTutorial().every(e => e.tutorialEase && e.cd >= 5 && !e.alert));
const aimFoot = p => {
  const dx = p.x - P.pos.x, dz = p.z - P.pos.z;
  const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  send('mousemove', { clientX: 480, clientY: 270, movementX: -delta(P.camYaw, Math.atan2(-dx, -dz)) / .0022,
    movementY: -delta(P.camPitch, Math.atan2(p.y - P.pos.y, Math.hypot(dx, dz))) / .0022 });
};
// Genuine temporary Hush effect on an eligible tutorial actor, using only
// the engine's ordinary aim/key path. Retry restores the normal lesson.
const loanTarget=liveTutorial().find(e=>e.type==='thug');assert.ok(loanTarget);
const savedFocus=P.focus, savedHull=loanTarget.hull;
for(let i=0;i<6;i++){aimFoot(loanTarget.pos); frame();}
set('KeyR',true); frame(); set('KeyR',false); frame();
assert.ok(P.pullCd>0&&P.focus<savedFocus,'ground memory Pull affects actual raider and spends focus');
assert.ok(loanTarget.fl?.length()>0||loanTarget.stag>0,'actual foe responds to Pull');
for(let i=0;i<6;i++){aimFoot(loanTarget.pos); frame();}
set('KeyF',true); frame(); set('KeyF',false); frame();
assert.ok(P.pushCd>0&&loanTarget.hull<savedHull,'ground memory Push affects actual raider');
assert.equal(G.flags.hush,undefined); assert.equal(G.flags.blade,undefined);
prelude.retry();
assert.equal(P.focus,P.focusMax);
assert.equal(P.weapon,3,'a retry draws the stillblade again');
assert.equal(liveTutorial().length,2);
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
// Both sources can point to the very same actors; each identity is marked once.
// Check objective data uses the real entity, not a coordinate/name heuristic.
const seen = new Set();
const authored = prelude.markers();
assert.deepEqual(authored.map(m=>m.entity),liveTutorial());
assert.equal([...authored.map(m=>m.entity),...liveTutorial()].filter(e=>claimEntityMarker(seen,e,G.zone)).length,2);


set('KeyQ',true); frame(); set('KeyQ',false); frame();
assert.equal(P.weapon,0,'Swap to the gun for the ranged fight');
set('ControlLeft', true);
until(() => liveTutorial().length === 1, () => {
  const e = liveTutorial().sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];
  aimFoot(e.pos);
}, 15);
assert.equal(prelude.stage, 'defend', 'both grounded and airborne opponents must be cleared');
assert.equal(prelude.interaction(), null);
until(() => prelude.stage === 'confront', () => {
  const e = liveTutorial().sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];
  aimFoot(e.pos);
}, 20);
set('ControlLeft', false);
assert.equal(prologueCheckpoint(disk.read(1)), 'confront');
prelude.retry();
set('KeyW',true); until(()=>!!prelude.interaction(),()=>aimFoot(prelude.markers()[0].pos),10);set('KeyW',false);
prelude.interaction().f();assert.match(dialog.text.join(' '),/Malek/);assert.match(dialog.text.join(' '),/strangers running from the Dominion.*families deserve an answer/);dialog.opts[0].f();dialog.onClose();
assert.equal(prelude.stage,'duel');
assert.equal(prologueCheckpoint(disk.read(1)),'duel');
prelude.retry();const protectedMalek=prelude.markers()[0].entity;
P.hit(9999,protectedMalek);
assert.ok(P.alive&&P.hp>=P.maxHp*.34,'only historical Malek damage has the narrative floor');
prelude.retry();const malek=prelude.markers()[0].entity;assert.equal(malek.name,'Lord Malek');assert.equal(P.weapon,3,'retry redraws the blade for the duel');
tap('KeyQ');assert.equal(P.weapon,0,'ordinary Swap to the gun');
malek.hit(9999,P);assert.equal(malek.hull,malek.hullMax,'gun/nonblade cannot end duel');
tap('KeyQ');assert.equal(P.weapon,3,'ordinary Swap returns to the blade');
let turns=0;
until(()=>prelude.stage==='listen',()=>{
  aimFoot(malek.pos);set('KeyW',P.pos.distanceTo(malek.pos)>2.1);
  set('ControlLeft',Math.floor(turns++/24)%2===0);
},50);
set('KeyW',false);set('ControlLeft',false);
assert.equal(malek.removed,true,'Malek wins and withdraws alive');assert.ok(malek.hull>=malek.hullMax*.78,'historical Malek cannot be defeated');
assert.ok(P.alive&&P.hp<=P.maxHp*.42,'authored defeat wounds but never kills Ivo; no recovery screen');
assert.equal(P.weapon,0);assert.equal(P.focus,0);assert.equal(memoryKit(G),false,'disarmed, temporary kit lost after the duel');
assert.equal(prelude.markers().length,1);
prelude.retry();
assert.equal(prologueCheckpoint(disk.read(1)), 'listen');
assert.equal(memoryKit(G),false,'Continue after narrative defeat does not restore borrowed equipment');
assert.equal(P.weapon,0);
assert.equal(prelude.interaction(), null, 'must walk to the console');
const consolePos = prelude.markers()[0].pos;
assert.ok(solid(consolePos.x, consolePos.y + .5, consolePos.z - .72, .1).length, 'relay mesh shares physical collision');
set('KeyW', true);
until(() => !!prelude.interaction(), () => aimFoot(consolePos), 8);
set('KeyW', false);
const sayNote = audio.cue, receivedNotes = [];
let stoppedNotes = 0;
audio.cue = (name, options) => {
  receivedNotes.push({ name, ...options });
  return () => { stoppedNotes++; };
};
const indicator = roots.kharuun.getObjectByName('ashwater-listening-indicator');
const idleColor = indicator.material.color.getHex();
prelude.interaction().f();
assert.match(dialog.text.join(' '), /Hush/);
assert.match(dialog.text.join(' '),/refugees set out.*passenger is on the record, including those still waiting for confirmation/);
assert.equal(receivedNotes.length, 1, 'opening the actual relay interaction plays one Hush cue');
assert.equal(receivedNotes[0].name, 'sense');
assert.ok(receivedNotes[0].position.equals(indicator.position), 'the note is located at the relay casing');
assert.notEqual(indicator.material.color.getHex(), idleColor);
dialog.onClose();
assert.equal(stoppedNotes, 1, 'leaving the interaction cancels the sound');
assert.equal(indicator.material.color.getHex(), idleColor);
assert.equal(prologueCheckpoint(disk.read(1)), 'listen');
prelude.interaction().f();
assert.equal(receivedNotes.length, 2, 'restarting the interaction permits one fresh note');
dialog.opts[0].f();
assert.equal(stoppedNotes, 2, 'entering the stinger cancels the ground cue');
audio.cue = sayNote;
assert.equal(finish, 0, 'receipt does not bypass the cinematic stinger');
assert.equal(prelude.stage, 'debrief');
assert.equal(prologueCheckpoint(disk.read(1)), 'debrief');
assert.equal(film.skipLabel, 'Skip closing scene');
assert.equal(roots.kharuun.children.length, 0, 'film begins after unloading its last tutorial actor');
prelude.start(prologueCheckpoint(disk.read(1)));
assert.equal(film.script[0].shot, 'battle-open', 'Continue resumes the closing beat, not the fight');
assert.equal(film.script.at(-1).era,'present','same debrief checkpoint contains the optional present-day return page');
assert.equal(film.script.at(-1).action,'Continue to Halden Terrace');
film.onEnd();
assert.equal(finish, 1);
assert.equal(G.prologueActive, false);
assert.equal(hushAvailable(G),false); assert.equal(bladeAvailable(G),false);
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
// Ordinary open-world flight uses the same registry and landing path without
// a prologue controller, and the return trip stays aboard the same craft.
clean();
G.zone=destinationOrbit;
const traveller=makeVehicle('kestrel',destinationOrbit,destination.clone().add(V3(0,0,planet.entryRadius+180)),0,true);
G.flags.flown=1; P.pos.copy(traveller.pos); enter(traveller);
arrivedPlanet=null;
until(()=>arrivedPlanet===planet,()=>follow(destination,.65),10);
const arrivalRotation=new THREE.Euler().setFromQuaternion(traveller.q,'YXZ');
planet.arrive({v:traveller,e:arrivalRotation,changeZone:z=>{G.zone=z;},banner:noop});
traveller.zone=G.zone; traveller.q.setFromEuler(arrivalRotation); roots[G.zone].add(traveller.group); P.pos.copy(traveller.pos);
assert.equal(prelude.arrived(),false);
assert.equal(G.mode,'fly'); assert.equal(G.veh,traveller);
const flats=V3(22,height(22,112)+20,112);
until(()=>Math.hypot(traveller.pos.x-flats.x,traveller.pos.z-flats.z)<16&&interaction()?.t==='Land',()=>{
  follow(flats,Math.min(.5,Math.max(.045,traveller.pos.distanceTo(flats)/230)));
},75);
set('KeyW',false);set('KeyS',false);interaction().f();
until(()=>G.mode==='foot',noop,5);
assert.ok(traveller.parked);
assert.ok(Math.abs(traveller.pos.y-height(traveller.pos.x,traveller.pos.z)-traveller.D.rest)<.1);
const board=interaction(); assert.match(board?.t||'',/Board the Kestrel/); board.f();
assert.equal(G.veh,traveller); assert.equal(G.mode,'fly');
let departing=null; G.api.ascend=p=>{departing=p;};
const above=traveller.pos.clone().setY(planet.top+200);
until(()=>departing===planet,()=>follow(above,.85),35);
const departureRotation=new THREE.Euler().setFromQuaternion(traveller.q,'YXZ');
planet.depart({v:traveller,e:departureRotation,changeZone:z=>{G.zone=z;},banner:noop});
traveller.zone=G.zone; traveller.q.setFromEuler(departureRotation); roots[G.zone].add(traveller.group);
assert.equal(G.zone,destinationOrbit); assert.equal(G.veh,traveller); assert.equal(G.mode,'fly');
console.log('ok    ordinary Kharuun arrival, physical landing, reboarding and return-ascent trigger via shared flight controller (zone/fade fixture)');
clean();
removeBoxes(); kharuun.dispose();
console.log('ok    bounded format-2 commander film, stinger and skip, real flight and ground shooting, escort/defeat retry, orbit isolation, chart leash, relay interaction and cleanup; registered Kharuun skip and descent trigger; crossing/UI fixtures only');

const { verifyOpeningTimeline } = await import('./prologue-timeline.mjs');
await verifyOpeningTimeline({ THREE, V3, bridgeScript, makeBridgeFilm, library });
