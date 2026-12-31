// The moving deck: the walkable berth keeps its square collision while the hull travels and turns, and
// every crossing between the two frames keeps place, heading and speed.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3, THREE } = await imp('core.js'), { deck } = await imp('capital-frame.js');
const { addProvider } = await imp('world.js');
const near = (a, b, e = 1e-3) => assert.ok(a.distanceTo(b) < e, a.toArray() + ' is not ' + b.toArray());

const group = new THREE.Group(), pos = V3(1000, 1800, -5000); group.position.copy(pos);
const cap = { pos, group, r: 200, boxes: [{ x0: 990, x1: 1010, y0: 1795, y1: 1805, z0: -5100, z1: -4900 }] };
const pl = { id: 'owned-capital-berth', zone: 'space', pads: [{ x: 1000, y: 1800, z: -4950 }] };
const berth = { cap, pl };
Object.assign(G, { zone: 'space', mode: 'fly', vehicles: [], cam: new THREE.PerspectiveCamera(), sceneRoot: new THREE.Scene() });
const P = G.player = { pos: V3(1005, 1801, -4960), vel: V3(0, 0, 3), rig: null };
addProvider('space', (x, z, r, out) => out.push(...cap.boxes));

deck.attach(berth); assert.ok(deck.still); assert.equal(cap.boxes.length, 1); assert.equal(cap.at, deck.at);
const here = P.pos.clone(); let ran = 0; deck.world(() => { ran++; near(P.pos, here); }); assert.equal(ran, 1);

// Under way: a quarter turn and three kilometres on.
deck.pose(4000, 1800, -5000, Math.PI / 2); deck.vel.set(-40, 0, 0); deck.swing = .1;
assert.equal(deck.still, false); assert.equal(cap.boxes.length, 0, 'nothing square is left in space');
near(group.position, V3(4000, 1800, -5000));
near(deck.toWorld(V3(1000, 1800, -4950)), V3(4050, 1800, -5000)); near(deck.toDeck(deck.toWorld(V3(7, 8, 9))), V3(7, 8, 9));
near(deck.velocityAt(V3(4050, 1800, -5000), V3()), V3(-40, 0, -5));

// Somebody walking aboard: collision is open on the deck, closed for the orbit, and everything is put back.
deck.aboard = true; assert.equal(cap.boxes.length, 1);
G.cam.position.set(1005, 1803, -4955); G.cam.updateMatrixWorld();
const crowd = new THREE.Group(), person = new THREE.Group(); person.position.set(1000, 1800, -4950); crowd.add(person); deck.roots.add(crowd);
deck.world(() => {
  assert.equal(cap.boxes.length, 0); near(P.pos, V3(4040, 1801, -5005)); near(person.getWorldPosition(V3()), V3(4050, 1800, -5000));
  near(G.cam.position, V3(4045, 1803, -5005)); deck.world(() => near(P.pos, V3(4040, 1801, -5005)));
  assert.ok(P.vel.x < -30, 'the player carries the ship’s way');
});
near(P.pos, here); near(P.vel, V3(0, 0, 3)); near(person.getWorldPosition(V3()), V3(1000, 1800, -4950)); near(G.cam.position, V3(1005, 1803, -4955));
assert.throws(() => deck.world(() => { throw new Error('inside'); })); near(P.pos, here); assert.equal(deck.depth, 0, 'a fault inside leaves nothing displaced');
deck.free = true; deck.world(() => near(G.cam.position, V3(1005, 1803, -4955))); deck.free = false; deck.aboard = false;

// Launch and return: same place on the hull, same speed in space, both ways.
const craft = { zone: 'space', parked: false, D: { rest: 1 }, pos: V3(1000, 1801, -4950), q: new THREE.Quaternion(), vel: V3(0, 0, 60), group: new THREE.Group() };
deck.riding = true; deck.launch(craft); assert.equal(deck.riding, false);
near(craft.pos, V3(4050, 1801, -5000)); near(craft.vel, V3(20, 0, -5)); assert.ok(craft.q.angleTo(deck.q) < 1e-6);
deck.board(craft); assert.ok(deck.riding); near(craft.pos, V3(1000, 1801, -4950)); near(craft.vel, V3(0, 0, 60)); deck.riding = false;
craft.parked = true; G.vehicles = [craft]; assert.ok(deck.carries(craft)); deck.drawCraft(); near(craft.group.position, V3(4050, 1801, -5000)); near(craft.pos, V3(1000, 1801, -4950));

// A fighter that touches the moved hull is pushed clear of where the hull really is.
const nose = V3(4050, 1800, -4991), hit = deck.pushOut(nose, 4);
assert.ok(hit && hit.depth > 0 && nose.z > -4991 && hit.n.z > .9, 'pushed out along the turned wall'); assert.equal(cap.boxes.length, 0);
assert.equal(deck.pushOut(V3(1000, 1800, -4990), 4), null, 'the empty berth is empty space');
// A rolled, climbing deck carries local angular and translational velocity through docking.
const attitude = new THREE.Quaternion().setFromEuler(new THREE.Euler(.5, .8, -.7, 'YXZ'));
deck.pose(4200, 1900, -4900, .8, attitude);
deck.tiltRate.set(.15, 0, .27); deck.swing = -.16; deck.vel.set(4, 8, -16);
craft.parked = false;
const local = { pos: craft.pos.clone(), vel: craft.vel.clone(), q: craft.q.clone() };
deck.launch(craft);
const lever = craft.pos.clone().sub(deck.at);
near(deck.velocityAt(craft.pos, V3()), V3(.15, -.16, .27).cross(lever).add(deck.vel));
deck.board(craft);
near(craft.pos, local.pos); near(craft.vel, local.vel);
assert.ok(craft.q.angleTo(local.q) < 1e-6);
deck.detach(berth); assert.equal(deck.berth, null); assert.equal(cap.boxes.length, 1);
console.log('PASS capital frame: deck and hull stay in step under way, through launch, recovery, collision and faults');
