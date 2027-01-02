// Dustrunner dismount uses the real vehicle controller and collision providers.
// A flat test site isolates dismounting beside a wall and in a bay blocked on all sides.
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s, c);
}`));
const noop = () => {};
const any = () => new Proxy(function () {}, {
  get: (target, key) => key === Symbol.toPrimitive ? () => '' : any(),
  apply: () => any(),
  set: () => true,
});
Object.assign(globalThis, {
  document: any(), addEventListener: noop,
  matchMedia: () => ({ matches: false, addEventListener: noop }),
});
const { G, THREE, V3, mats } = await import('../js/core.js');
await import('../js/khrover.js'); // Kharuun content registration, normally loaded by kharuun.js
const { P, initPlayer, makeRover, enter, enterRover, exitRover, removeVehicle, hardFoot, resetAircraftForSpawn, groundThrottle } = await import('../js/player.js');
const { roots, addProvider, setFloor, solid } = await import('../js/world.js');
const { driveGround, registerGround, groundFor, groundTypes, makeGround } = await import('../js/ground.js');
const { ui } = await import('../js/ui.js');

G.zone = 'kharuun';
G.mode = 'foot';
G.sceneAdd = o => roots.kharuun.add(o);
G.api = { placeAt: () => null };
ui.toast = noop;
initPlayer(new THREE.PerspectiveCamera(), roots.kharuun);
setFloor(G.zone, () => 0);
let walls = [];
addProvider(G.zone, (x, z, r, out) => out.push(...walls));

assert.equal(groundThrottle({touch:true,thr:.8,ty:.7,y:-.7}),-.7,'touch stick can reverse over forward slider');
assert.equal(groundThrottle({touch:true,thr:.8,ty:0,y:0}),.8);
assert.equal(groundThrottle({touch:false,thr:.8,y:-1}),-1);
const rover = makeRover(V3(0, .74, 0), 0);
// The generic boarding path must never turn a registered ground vehicle into an aircraft.
enter(rover);
assert.equal(G.mode, 'drive', 'generic boarding must use the ground controller');
exitRover();
const west = { x0: -4, x1: -2.5, y0: 0, y1: 4, z0: -5, z1: 5 };
walls = [west];
enterRover(rover);
exitRover();
const { p, w, h } = P.body;
assert.equal(G.mode, 'foot');
assert.equal(solid(p.x, p.y + h / 2, p.z, w, h / 2).length, 0, 'dismount selects clear ground instead of placing the player inside the wall');
assert.ok(p.x > 0, 'the far side of the rover is open');

walls = [
  west,
  { ...west, x0: 2.5, x1: 4 },
  { ...west, x0: -5, x1: 5, z0: -4, z1: -2.9 },
  { ...west, x0: -5, x1: 5, z0: 2.9, z1: 4 },
];
enterRover(rover);
exitRover();
assert.equal(G.mode, 'drive', 'a blocked exit leaves the player driving');
assert.equal(G.veh, rover);
assert.equal(rover.parked, false);
walls = [];
exitRover();
assert.equal(G.mode, 'foot', 'the player can exit once the space is clear');
assert.equal(rover.parked, true);
enter(rover);
const startZ = rover.pos.z, startWheel = rover.wheels[0].rotation.x;
for (let i = 0; i < 20; i++) driveGround(rover, .05, { throttle: 1, boost: true });
assert.equal(G.mode, 'drive');
assert.ok(rover.pos.z < startZ && rover.wheels[0].rotation.x !== startWheel && rover.boost < 1);
assert.ok(Math.abs(rover.pos.y - rover.D.rest) < 1e-6);
exitRover();
assert.equal(G.mode, 'foot');
const ownGeo=new Set(), sharedDisposed=[];
rover.group.traverse(o=>{if(o.geometry) ownGeo.add(o.geometry);});
const disposed=new Map([...ownGeo].map(g=>[g,0]));
for(const g of ownGeo)g.addEventListener('dispose',()=>disposed.set(g,disposed.get(g)+1));
const tyreMat=rover.wheels[0].children[0].material;let tyreDisposals=0;
assert.equal(rover.wheels.length,6);
for(const wheel of rover.wheels){
  assert.equal(wheel.userData.lit,undefined,'wheel clone must not serialize full tyre geometry');
  assert.equal(wheel.userData.glow,undefined);
  assert.equal(wheel.children[0].geometry,rover.wheels[0].children[0].geometry);
  assert.equal(wheel.children[0].material,tyreMat);
}
tyreMat.addEventListener('dispose',()=>tyreDisposals++);
const sharedListener=()=>sharedDisposed.push(true);mats.hull.addEventListener('dispose',sharedListener);
removeVehicle(rover);removeVehicle(rover);
assert.ok([...disposed.values()].every(n=>n===1),'each owned geometry disposed once, including shared tyres');
assert.equal(tyreDisposals,1);assert.deepEqual(sharedDisposed,[]);
mats.hull.removeEventListener('dispose',sharedListener);
console.log('ok    Dustrunner factory drives, boosts and animates its wheels on flat terrain');
console.log('ok    Dustrunner dismount beside a wall, blocked on all sides, and after clearing the exit');

// A second registered surface needs no new controller branch or model import.
// This fixture has a supported ramp ending at z=-6, and an otherwise unused
// floor query below it; the footprint, not only the centre, must stop at the edge.
const { zoneRoot } = await import('../js/world.js');
const zone = 'ground-fixture';
const spec = { name: 'Fixture sled', r: 1.4, half: [.6, 1], rest: .4, cam: 5, seatY: 1,
  max: 8, boost: 12, boostTime: 2, turn: 2, bodyHeight: 1.5, space: false };
const ramp = (x, z) => Math.max(0, -z * .1);
const model = { spec, build: () => ({ group: new THREE.Group() }), support: (x, z) => z >= -6 ? ramp(x, z) : null,
  maxRise: .5, maxDrop: .5 };
registerGround(zone, 'sled', model);
registerGround('other-ground-fixture', 'sled', { ...model });
assert.throws(() => registerGround(zone, 'sled', model));
assert.throws(() => registerGround(zone, 'aircraft', { ...model, spec: { ...spec, space: true } }));
assert.throws(() => registerGround(zone, 'no-limits', { ...model, maxDrop: undefined }));
assert.equal(groundFor(zone, 'sled'), model);
assert.deepEqual(groundTypes(zone), ['sled']);
assert.throws(() => makeGround('sled', 'unregistered-surface', V3(), 0));
G.zone = zone; G.sceneAdd = o => zoneRoot(zone).add(o);
setFloor(zone, ramp);
const sled = makeGround('sled', zone, V3(0, .4, 0), 0);
assert.equal(sled.group.parent, zoneRoot(zone));
enter(sled); assert.equal(G.mode, 'drive');
for (let i = 0; i < 180; i++) driveGround(sled, .05, { throttle: 1, boost: true });
assert.equal(G.mode, 'drive');
assert.ok(sled.pos.z < -4 && sled.pos.z >= -5, 'footprint stops before unsupported edge');
assert.ok(Math.abs(sled.pos.y - (ramp(sled.pos.x, sled.pos.z) + spec.rest)) < 1e-6);
assert.equal(sled.thr, 0);
console.log('ok    registered second-surface model drives a supported ramp and stops at the edge');


const stopped = sled.pos.clone();
for (let i = 0; i < 30; i++) driveGround(sled, .05, { throttle: -1 });
assert.ok(sled.pos.z > stopped.z + 1, 'can reverse from a blocked edge');
const staleBox = { ...sled.box };
sled.pos.set(20, .4, 0); // simulate a recovery relocation immediately before hardFoot
hardFoot();
assert.equal(G.mode, 'foot'); assert.equal(sled.parked, true); assert.equal(sled.vel.length(), 0);
assert.ok(sled.box.x0 > staleBox.x1 && solid(20, .6, 0, .2).includes(sled.box));
assert.equal(sled.group.position.x, 20);
G.zone = 'other-ground-fixture';
assert.ok(!solid(20, .6, 0, .2).includes(sled.box), 'parked collider belongs only to its surface');
enter(sled); assert.equal(G.mode, 'foot', 'cannot board from a different surface');
G.zone = zone;
removeVehicle(sled);
assert.ok(!solid(20, .6, 0, .2).includes(sled.box));
console.log('ok    forced parking refreshes collider; cross-surface boarding/collision and cleanup are isolated');

// The optional full-height clearance catches contact at the bumper/roof even
// when the centre sphere could travel farther. Real parked vehicles use the
// same collision provider; nothing new is added to the world's geometry.
const wall = addProvider(zone, (x, z, r, out) => out.push({ x0: -3, x1: 3, y0: .8, y1: 3, z0: -2.1, z1: -1.9 }));
const driver = makeGround('sled', zone, V3(0, .4, 0), 0);
enter(driver);
for (let i = 0; i < 100; i++) driveGround(driver, .05, { throttle: 1 });
assert.ok(driver.pos.z >= -.9 - 1e-6, 'full-height hull stays outside overhead wall');
wall();
const parked = makeGround('sled', zone, V3(0, ramp(0, -3) + spec.rest, -3), 0);
for (let i = 0; i < 100; i++) driveGround(driver, .05, { throttle: 1 });
assert.ok(driver.box.z0 >= parked.box.z1 - 1e-6, 'moving vehicle cannot overlap the parked footprint');
hardFoot(); removeVehicle(driver); removeVehicle(parked);
console.log('ok    full-height clearance stops at a wall and a parked ground vehicle');

// Use the shared ownership record with the real controller and collision providers.
const { makeOwnedGround, recallOwnedGround } = await import('../js/ground.js');
const { claimGround, groundRecord, parkGround } = await import('../js/vehicle-state.js');
const owner = { planet: 'fixture', id: 'personal-sled' }, home = { pos: [0, .4, 0], yaw: 0 };
assert.ok(claimGround(G.flags, owner.planet, owner.id, 'sled'));
let personal = makeOwnedGround('sled', zone, owner, home);
assert.equal(makeOwnedGround('sled', zone, owner, home), personal, 'one owned vehicle instance');
let saves = 0; G.api.save = () => { saves++; };
enter(personal);
for (let i = 0; i < 15; i++) driveGround(personal, .05, { throttle: .4 });
exitRover();
assert.equal(G.mode, 'foot');
const pose = personal.pos.toArray();
assert.deepEqual(groundRecord(G.flags, owner.planet, owner.id).park.pos, pose);
assert.equal(saves, 1, 'voluntary parking saves even outside settlements');
removeVehicle(personal);
G.flags = JSON.parse(JSON.stringify(G.flags)); // serialized save/reload fixture
personal = makeOwnedGround('sled', zone, owner, home);
assert.deepEqual(personal.pos.toArray(), pose, 'valid parking restores at the saved coordinates');
assert.ok(recallOwnedGround(personal, home));
assert.deepEqual(groundRecord(G.flags, owner.planet, owner.id).park.pos, home.pos);
removeVehicle(personal);
parkGround(G.flags, owner.planet, owner.id, { pos: [0, .4, -500], yaw: 0 });
personal = makeOwnedGround('sled', zone, owner, home);
assert.deepEqual(personal.pos.toArray(), home.pos, 'an unsupported imported parking location falls back to the existing recovery bay');
assert.equal(groundRecord(G.flags, owner.planet, owner.id).type, 'sled');
assert.equal(groundRecord(G.flags, owner.planet, owner.id).park, undefined);
removeVehicle(personal);
console.log('ok    owned ground vehicle parking, serialized restoration, recall and invalid-pose recovery');

// Validate the real Ashwater recovery position against the shipped scene boxes,
// not just the stand-in floor above. No renderer or geometry change is involved.
const { buildScene } = await import('../js/khscene.js');
const { validGroundParking } = await import('../js/ground.js');
const { height } = await import('../js/khland.js');
G.zone = 'kharuun';
const ashwaterScene = buildScene();
const dropBoxes = addProvider('kharuun', (x, z, r, out) => {
  for (const b of ashwaterScene.boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
});
const dropFloor = setFloor('kharuun', height);
const { ROVER_HOME } = await import('../js/khrover.js');
assert.equal(validGroundParking(groundFor('kharuun', 'rover'), 'kharuun',
  { pos: [16, 0, -27], yaw: -1.6 }), false, 'old recovery position overlaps shipped yard boxes');
assert.ok(validGroundParking(groundFor('kharuun', 'rover'), 'kharuun', ROVER_HOME),
  'corrected Ashwater recovery position has support and full clearance');
dropBoxes(); dropFloor(); ashwaterScene.dispose();
console.log('ok    Ashwater recovery bay validated against actual scene collision boxes');

// Actual local world lifecycle: legacy ownership migrates, parked marker follows
// the record, and leave/re-enter does not duplicate the vehicle or board handle.
await import('../js/kharuun.js');
const { surfaceFor, prepareZone } = await import('../js/universe.js');
await prepareZone('kharuun');
const surface = surfaceFor('kharuun');
const { recordGroundParking, syncGround, setGroundBox } = await import('../js/ground.js');
const { removeEnts } = await import('../js/combat.js');
G.flags = { kharuun: { step: 5, rover: true } }; G.handles = []; G.zone = 'kharuun'; G.mode = 'foot'; G.ents = [];
G.api = {
  interact(o) { const h = { ...o, pos: V3().copy(o.pos), remove() { G.handles = G.handles.filter(x => x !== h); } }; G.handles.push(h); return h; },
  removeEnts, save: () => { saves++; },
};
surface.load(); surface.load();
const liveRover = () => G.vehicles.filter(v => v.groundOwner?.id === 'dustrunner');
assert.equal(liveRover().length, 1);
const restored=liveRover()[0], transient={group:new THREE.Group(),owned:true};
roots.kharuun.add(transient.group);G.vehicles.push(transient);
resetAircraftForSpawn();
assert.ok(!G.vehicles.includes(transient));
assert.equal(liveRover()[0],restored,'ship recovery does not discard the restored ground vehicle');
assert.equal(restored.group.parent,roots.kharuun);
assert.equal(G.handles.filter(h => h.label === 'Board the Dustrunner').length, 1);
assert.equal(groundRecord(G.flags, 'kharuun', 'dustrunner').type, 'rover');
const parkedAt = [20, 0, -34], rv = liveRover()[0];
rv.pos.set(...parkedAt); syncGround(rv); setGroundBox(rv);
assert.ok(recordGroundParking(rv), 'clear yard parking is accepted');
assert.deepEqual(surfaceFor('kharuun').chart().places.find(p => p.id === 'ground:dustrunner').p.toArray(), parkedAt);
surface.unload();
assert.equal(liveRover().length, 0);
assert.equal(G.handles.length, 0);
G.flags = JSON.parse(JSON.stringify(G.flags));
surface.load();
assert.equal(liveRover().length, 1);
assert.deepEqual(liveRover()[0].pos.toArray(), parkedAt);
const recall = G.handles.find(h => h.label === 'Recall your ground vehicle');
assert.ok(recall && recall.pos.x < 100, 'recall is present while rover is away');
recall.f();
assert.deepEqual(liveRover()[0].pos.toArray(), ROVER_HOME.pos);
assert.deepEqual(groundRecord(G.flags, 'kharuun', 'dustrunner').park.pos, ROVER_HOME.pos);
surface.unload(); assert.equal(G.handles.length, 0);
console.log('ok    actual Kharuun lifecycle restores one rover, map location and recall, then releases it');

// Hold targets equal so this proves actual registered pickup ratings, not
// merely different maximum speeds. Braking, reversing and un-rated legacy
// models must retain exactly their former exponential response.
const { TIER_GROUND } = await import('../js/vehicle-tiers.js');
const pickupZone = 'ground-pickup-fixture';
const stopPickupFloor = setFloor(pickupZone, () => 0);
G.zone = pickupZone;
const pickupSpecs = [
  ['legacy', { ...spec, accel: groundFor('kharuun', 'rover').spec.accel }],
  ['missing', { ...spec }],
  ['nomad', { ...spec, accel: TIER_GROUND.nomad.accel }],
  ['titan', { ...spec, accel: TIER_GROUND.titan.accel }],
];
const pickups = pickupSpecs.map(([id, spec], i) => {
  registerGround(pickupZone, id, { ...model, spec, support: () => 0, continuous: true });
  return makeGround(id, pickupZone, V3(i * 30, spec.rest, 0), 0);
});
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
const oldStep = (a, b, t) => a + (b - a) * (1 - Math.exp(-3.2 * t));
const dt = .05;
const measured = [];
for (const v of pickups) {
  enter(v);
  assert.equal(G.mode, 'drive');
  driveGround(v, dt, { throttle: 1 });
  measured.push(v.thr);
  v.thr = 4;
  driveGround(v, dt, { throttle: 0 });
  near(v.thr, oldStep(4, 0, dt));
  v.thr = 4;
  driveGround(v, dt, { throttle: -1 });
  near(v.thr, oldStep(4, -spec.max, dt));
  hardFoot();
}
const [legacy, missing, nominal, heavy] = measured;
near(legacy, oldStep(0, spec.max, dt));
near(missing, legacy);
assert.ok(nominal > legacy && heavy < legacy,
  'actual Nomad/Titan ratings differentiate equal-target pickup');
console.log('pickup at 50ms:', measured.map(n => n.toFixed(4)).join(' / '));
for (const v of pickups) removeVehicle(v);
stopPickupFloor();
console.log('ok    registered pickup rates differentiate acceleration, with legacy release/reversal unchanged');
