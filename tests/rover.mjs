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
const { P, initPlayer, makeRover, enterRover, exitRover, removeVehicle } = await import('../js/player.js');
const { roots, addProvider, setFloor, solid } = await import('../js/world.js');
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
removeVehicle(rover);
console.log('ok    Dustrunner dismount beside a wall, blocked on all sides, and after clearing the exit');
