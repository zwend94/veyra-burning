// Per-station orbital interiors: the solid fittings stay out of every walkway and hull part, each
// station reads differently, one set of meshes is resident at a time and it is released.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
const noop = () => {};
const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : noop, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) };

const { V3, THREE } = await import('../js/core.js');
const { HULL_PLANS } = await import('../js/hull-plans.js');
const { SERVICE_ROOM_SPECS, serviceRoomRow, serviceRoomBoxes } = await import('../js/orbital-service-rooms.js');
const { ORBIT_FIT, ORBIT_THEMES, orbitInteriorLayout, orbitSigns, buildOrbitInterior, furnishOrbitPlaces,
  createOrbitInteriorDressing, enclosedOrbitRoomView } = await import('../js/orbit-interiors.js');

const ids = Object.keys(ORBIT_FIT);
assert.ok(ids.length >= 17);
const overlap = (a, b) => a.x0 < b.x1 - .01 && a.x1 > b.x0 + .01 && a.y0 < b.y1 - .01 && a.y1 > b.y0 + .01 && a.z0 < b.z1 - .01 && a.z1 > b.z0 + .01;

// Hull boxes in the painter's coordinates: deck at y 0, dock mouth at z +35.
const hullBoxes = type => {
  const { mouth, floorY } = HULL_PLANS[type].dock;
  return HULL_PLANS[type].boxes.map(b => ({ x0: b[0] - mouth[0], x1: b[3] - mouth[0], y0: b[1] - floorY, y1: b[4] - floorY, z0: b[2] - mouth[2] + 35, z1: b[5] - mouth[2] + 35 }));
};

let fitted = 0;
for (const id of ids) {
  const spec = ORBIT_FIT[id], boxes = orbitInteriorLayout(id);
  assert.ok(Object.hasOwn(ORBIT_THEMES, spec.theme), id + ' theme');
  for (const b of boxes) {
    fitted++;
    // the two side bays only: clear of the lane the crowd and the counters use (|x| <= 10)
    assert.ok(Math.min(Math.abs(b.x0), Math.abs(b.x1)) >= 10.8 && Math.max(Math.abs(b.x0), Math.abs(b.x1)) <= 21.21, `${id} x ${b.x0} ${b.x1}`);
    assert.ok(b.x0 * b.x1 > 0 && b.z0 >= -98.9 && b.z1 <= -89.1 && b.y0 >= 0 && b.y1 <= 6.5, `${id} ${JSON.stringify(b)}`);
    for (const type of ['tender', 'lighter']) for (const h of hullBoxes(type)) assert.ok(!overlap(b, h), `${id} fitting inside the ${type} hull`);
  }
  assert.equal(boxes.some(b => b.x1 < 0), !!spec.left, id + ' left bay');
  assert.equal(boxes.some(b => b.x0 > 0), !!spec.right, id + ' right bay');
}
// A bay another module already furnishes is left alone.
for (const id of Object.keys(SERVICE_ROOM_SPECS)) {
  const spec = SERVICE_ROOM_SPECS[id], side = spec.x < 0 ? 'left' : 'right';
  assert.equal(ORBIT_FIT[id][side], null, `${id} ${side} bay holds a service room`);
  const room = serviceRoomBoxes(serviceRoomRow(id, [0, 0, 0]));
  // service rooms are placed from the station position; the tender deck is 49 below and its bay centre at +30
  for (const b of orbitInteriorLayout(id)) for (const r of room)
    assert.ok(!overlap(b, { x0: r.x0, x1: r.x1, y0: r.y0 + 49, y1: r.y1 + 49, z0: r.z0 - 30, z1: r.z1 - 30 }), id + ' overlaps its service room');
}

// Every station builds within a small budget and none is a copy of another.
const signatures = new Set();
let worst = 0;
for (const id of ids) {
  const group = buildOrbitInterior(id);
  let draws = 0, triangles = 0, hash = 0;
  group.traverse(o => {
    if (!o.isMesh) return;
    draws++; assert.equal(o.castShadow, false); assert.equal(o.userData.noShadow, true);
    const g = o.geometry, pos = g.attributes.position;
    triangles += (g.index?.count ?? pos.count) / 3;
    for (let i = 0; i < pos.count; i += 7) hash = (hash * 31 + Math.round(pos.getX(i) * 4) + Math.round(pos.getY(i) * 4) * 7) | 0;
  });
  assert.ok(draws <= 3 && triangles <= 9000, `${id} draws ${draws} triangles ${triangles}`);
  worst = Math.max(worst, triangles); signatures.add(hash);
  const signs = orbitSigns(id);
  assert.ok(signs.some(s => s.text === ORBIT_FIT[id].title) && signs.some(s => s.text.startsWith(ORBIT_FIT[id].purpose)), id + ' signs');
}
assert.equal(signatures.size, ids.length, 'two stations build the same interior');
assert.equal(new Set(ids.map(id => ORBIT_FIT[id].title)).size, ids.length);

// Collision is registered once, in world space, with at most two bay lights.
const station = (id, x) => {
  const pos = V3(x, 100, 200), group = new THREE.Group(); group.position.copy(pos);
  return { id, zone: 'space', cap: { alive: true, type: "tender", r: 180, pos, group }, mouth: V3(x, 63, 265), y: 51, boxes: [], lamps: [] };
};
const places = [station('tallow-transfer', 0), station('orchard-moorings', 5000), station('cinder', 9000)];
const count = furnishOrbitPlaces(places);
assert.equal(count, orbitInteriorLayout('tallow-transfer').length + orbitInteriorLayout('orchard-moorings').length);
assert.equal(places[0].lamps.length, 2); assert.equal(places[2].boxes.length, 0);
assert.ok(places[1].boxes.every(b => b.x0 > 4970 && b.x1 < 5030 && b.y0 >= 51 && b.z0 > 110 && b.z1 < 145), 'world boxes');
assert.equal(furnishOrbitPlaces(places), 0, 'second pass adds nothing');

// One resident: mounted near, swapped on arrival elsewhere, released far away.
const dressing = createOrbitInteriorDressing();
let released = 0;
const watch = place => place.cap.group.traverse(o => {
  if (!o.isMesh) return;
  o.geometry.addEventListener('dispose', () => released++);
  o.material.map?.addEventListener('dispose', () => released++);
});
dressing.update(places, 'space', V3(2000, 60, 260)); assert.equal(dressing.stats().id, null);
dressing.update(places, 'space', V3(0, 60, 400)); assert.equal(dressing.stats().id, 'tallow-transfer');
assert.equal(places[0].cap.group.children.length, 1); watch(places[0]);
dressing.update(places, 'space', V3(0, 60, 640)); assert.equal(dressing.stats().id, 'tallow-transfer', 'held until well clear');
dressing.update(places, 'space', V3(5000, 60, 270)); assert.equal(dressing.stats().id, 'orchard-moorings');
assert.equal(places[0].cap.group.children.length, 0); assert.ok(released >= 3, 'geometry and sign texture released');
dressing.update(places, 'city', V3(5000, 60, 270)); assert.equal(dressing.stats().id, null);
assert.equal(places[1].cap.group.children.length, 0);
dressing.clear();

// The sole doorway is never dropped from an ordinary view. Prove that
// distant station render visibility is scoped to a closed-room render call,
// and that an exception, flight, or another zone cannot leave hulls hidden.
const testRoom = places[0], camera = new THREE.PerspectiveCamera(62, 960 / 540, .3, 130000);
camera.position.set(3, 55, 137); camera.lookAt(-3, 53, 130); camera.updateMatrixWorld();
assert.equal(enclosedOrbitRoomView(testRoom, camera), true);
dressing.update(places, 'space', camera.position);
const remote = places[1].cap.group, alreadyHidden = places[2].cap.group;
alreadyHidden.visible = false;
dressing.render(places, 'space', 'foot', camera, () => {
  assert.equal(remote.visible, false); assert.equal(testRoom.cap.group.visible, true);
  assert.equal(alreadyHidden.visible, false);
});
assert.equal(remote.visible, true); assert.equal(alreadyHidden.visible, false);
assert.throws(() => dressing.render(places, 'space', 'foot', camera, () => { throw Error('render interrupted'); }), /render interrupted/);
assert.equal(remote.visible, true);
for (const [zone,mode] of [['space','fly'],['city','foot']]) dressing.render(places, zone, mode, camera, () => assert.equal(remote.visible, true));
// Door is at local +z. Looking back through it, the outside is visible.
camera.lookAt(0, 54, 200); camera.updateMatrixWorld();
assert.equal(enclosedOrbitRoomView(testRoom, camera), false);
dressing.render(places, 'space', 'foot', camera, () => assert.equal(remote.visible, true));
camera.position.set(0, 55, 190); camera.lookAt(0, 54, 130);
assert.equal(enclosedOrbitRoomView(testRoom, camera), false, 'corridor or exterior');
dressing.clear();

console.log(JSON.stringify({ stations: ids.length, colliders: fitted, worstTriangles: worst }));
