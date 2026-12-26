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
const { G, THREE, V3 } = await import('../js/core.js');
await import('../js/khrover.js'); // Kharuun content registration, normally loaded by kharuun.js
const { P, initPlayer, makeRover, enter, enterRover, exitRover, removeVehicle, hardFoot } = await import('../js/player.js');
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
removeVehicle(rover);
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
