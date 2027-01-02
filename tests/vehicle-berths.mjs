// Halden arrival-pad speeder service: timetable, clearances, instancing, the garage sale and disposal.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop = () => {}, ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop, set: (t, k, v) => (t[k] = v, true) });
Object.assign(globalThis, { document: { createElement: () => ({ getContext: () => ctx, style: {} }), getElementById: () => null, addEventListener: noop }, matchMedia: () => ({ matches: false }), addEventListener: noop });

const { YARD, TAXI_STOPS, TAXI_CURB, FREIGHT_CURB, VISITS, PASSENGERS, visitPose, passengerPose } = await import('../js/vehicle-berth-plan.js');

// Timetable: deterministic, periodic, and every visit really arrives, waits and leaves.
for (const visit of VISITS) {
  const states = new Set();
  let last = null;
  for (let t = 0; t < visit.period; t += .1) {
    const p = { ...visitPose(visit, t) };
    assert.deepEqual({ ...visitPose(visit, t + visit.period * 3) }.docked, p.docked);
    states.add(!p.visible ? 'away' : p.docked ? 'docked' : p.y > 3 ? 'airborne' : 'low');
    assert.ok(p.y >= -1e-9, `${visit.id} sinks below its berth`);
    if (p.docked) assert.deepEqual([p.x, p.z, p.y], [...visit.dock, 0]);
    // Off the pad and clear of the deck rail while anywhere near deck height.
    if (p.visible && p.y < 3) assert.ok(p.x > 122 && Math.abs(p.z) > 16, `${visit.id} intrudes at ${p.x},${p.z}`);
    // No teleporting while it can be seen.
    if (last?.visible && p.visible) assert.ok(Math.hypot(p.x - last.x, p.y - last.y, p.z - last.z) < 5, `${visit.id} jumps at ${t}`);
    last = p;
  }
  assert.deepEqual([...states].sort(), ['airborne', 'away', 'docked', 'low']);
}
// Passengers only use the door while the taxi is standing at the curb, and stay on the deck and pad.
const taxi = VISITS[0];
for (const person of PASSENGERS) {
  let seen = 0;
  for (let t = 0; t < taxi.period; t += .1) {
    const p = passengerPose(person, t);
    if (!p.visible) continue;
    seen++;
    assert.ok(p.x > 113 && p.x <= 131 && p.z >= -45 && p.z <= 45, `${person.id} leaves the walk`);
    if (p.z < -16) assert.ok(visitPose(taxi, t).docked || p.x < 120, `${person.id} boards an absent taxi`);
    // The deck rail runs along x 119.8 beside open air: cross it only at the pad, and keep feet on the deck.
    if (Math.abs(p.x - 119.8) < .2) assert.ok(Math.abs(p.z) < 16, `${person.id} walks through the rail at z ${p.z}`);
    if (p.x <= 120 || p.z >= -16) assert.equal(p.y, 0, `${person.id} floats above the deck at ${p.x},${p.z}`);
  }
  assert.ok(seen > 50, person.id);
}

const { G, V3, THREE } = await import('../js/core.js');
const { roots, solid } = await import('../js/world.js');
const { trafficGeos } = await import('../js/ships.js');
const { updateHaldenBerths, releaseHaldenBerths, haldenBerthState, HIDE_RANGE } = await import('../js/vehicle-berths.js');
const { updateCityTransport, releaseCityTransport } = await import('../js/transport-city.js');
const { garage, carBuyPrice } = await import('../js/garage.js');
const { ui } = await import('../js/ui.js');

const handles = []; G.handles = handles;
let menu = null, saves = 0;
G.api = { busy: () => false, interact(o) { const h = { ...o, remove() { handles.splice(handles.indexOf(h), 1); } }; handles.push(h); return h; }, placeAtPoint(x, y, z) { G.player.body.p.set(x, y, z); G.player.pos.set(x, y, z); }, save() { saves++; } };
ui.choose = o => { menu = o; }; ui.toast = noop; ui.close = noop; ui.banner = noop;
G.zone = 'city'; G.mode = 'foot'; G.flags = {}; G.credits = 0; G.heat = 0;
G.player = { alive: true, pos: V3(284, 1, 160), body: { p: V3(284, 0, 160) } }; G.frozen = false; G.crossing = false; G.prologueActive = false;
const place = { id: 'halden', x: 160, y: 0, z: 160 }, destination = { id: TAXI_STOPS[0].id, name: 'The Anchorage', zone: 'city', spots: { spawn: { x: 2400, y: 30, z: 896 } } }; G.places = [place, destination];
const near = V3(284, 1, 160);
const approach = h => { G.player.body.p.copy(h.pos); G.player.pos.copy(h.pos); };

// Mounted through the existing city transport frame hook, not a new one in main.js.
updateCityTransport(near, .016);
const yard = haldenBerthState();
assert.ok(yard, 'city transport mounts the berths');
assert.equal(yard.group.parent, roots.city);
const shared = new Set(trafficGeos().flatMap(g => [g.lit, g.glow]));
let sharedDisposed = 0;
for (const g of shared) g.addEventListener('dispose', () => sharedDisposed++);
const hulls = [...yard.hulls.values()];
for (const h of hulls) assert.ok(h.lit.isInstancedMesh && shared.has(h.lit.geometry) && shared.has(h.glow.geometry), 'hulls are instanced traffic geometry');
assert.equal(hulls.reduce((n, h) => n + h.lit.count, 0), YARD.length + VISITS.length);
const matrices = () => JSON.stringify(hulls.map(h => [...h.lit.instanceMatrix.array]));
const before = matrices();
for (let i = 0; i < 100; i++) updateCityTransport(near, .05);
assert.notEqual(matrices(), before, 'visiting craft move');
// Culling is conservative for actual transforms, not a distance-based visual
// downgrade: every transformed source sphere is contained by its batch bound.
const allBatches = [...hulls.flatMap(h => [h.lit, h.glow]), yard.plumes, yard.washes];
for (const m of allBatches) {
  assert.ok(m.frustumCulled && m.boundingSphere, 'moving batch has an actual frustum bound');
  const local = new THREE.Matrix4();
  for (let i = 0; i < m.count; i++) {
    m.getMatrixAt(i, local); const part = m.geometry.boundingSphere.clone().applyMatrix4(local);
    assert.ok(part.center.distanceTo(m.boundingSphere.center) + part.radius <= m.boundingSphere.radius + 1e-4, 'no visible instance can fall outside its refreshed bound');
  }
}
const camera = new THREE.PerspectiveCamera(55, 844/390, .1, 500);
camera.position.set(place.x - 20, 5, place.z); camera.lookAt(place.x - 90, 5, place.z); camera.updateMatrixWorld();
yard.group.updateMatrixWorld(true); const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
assert.ok(allBatches.every(m => !fr.intersectsObject(m)), 'yard instances behind the actual view do not submit draws');


// Parked hulls are solid through a provider; the pad middle and the walk are not.
assert.ok(solid(160 + YARD[0].x, 1, 160 + YARD[0].z, .4).length > 0, 'parked speeder is solid');
assert.equal(solid(160 + 124, 1, 160, .4).length, 0);
assert.equal(solid(160 + 117, 1, 160 - 20, .4).length, 0);
for (const curb of [TAXI_CURB, FREIGHT_CURB]) assert.equal(solid(160 + curb[0], 1, 160 + curb[2], .35).length, 0, `passenger curb ${curb} remains clear`);

// The stand sells into the existing garage record, at the existing price.
const stand = handles.find(h => h.label === 'Browse the speeder yard');
approach(stand); stand.f();
assert.equal(menu.opts.filter(o => /^Buy /.test(o.t) && o.off).length, YARD.length, 'no credits, no sale');
G.credits = 2000; stand.f();
const staleSale = menu.opts[0]; G.player.body.p.x += 20; staleSale.f();
assert.equal(G.credits, 2000, 'an offer cannot be bought away from the yard');
approach(stand); stand.f(); menu.opts[0].f();
menu.opts[0].f(); // repeated callback cannot execute the same sale twice
assert.deepEqual(garage().cars, [{ m: YARD[0].model, c: YARD[0].colour }]);
assert.equal(G.credits, 2000 - carBuyPrice(YARD[0].model)); assert.equal(saves, 1);
assert.deepEqual(Object.keys(G.flags), ['garage'], 'no new save fields');

// A docked taxi presents approved district arrivals, charges through commerce,
// moves the player through the normal placement API and saves the arrival.
ui.fade = () => Promise.resolve(true);
const fare = TAXI_STOPS[0].fare, beforeFare = G.credits, taxiHandle = handles.find(h => h.label === 'Board the Halden air taxi');
approach(taxiHandle); taxiHandle.f(); const ride = menu.opts.find(o => o.t.includes(destination.name)); assert.ok(ride && !ride.off);
ui.fade = async on => { if (on) G.heat = 1; return true; };
assert.equal(await ride.f(), false);
assert.equal(G.credits, beforeFare, 'pursuit acquired during fade cannot spend fare');
G.heat = 0;
ui.fade = async on => { if (on) destination.spots.spawn.x += 1; return true; };
assert.equal(await ride.f(), false);
assert.equal(G.credits, beforeFare, 'changed destination cannot spend fare');
destination.spots.spawn.x -= 1;
ui.fade = async () => true;
const placeAtPoint = G.api.placeAtPoint;
G.api.placeAtPoint = () => false;
assert.equal(await ride.f(), false);
assert.equal(G.credits, beforeFare, 'refused placement refunds fare');
G.api.placeAtPoint = placeAtPoint;
assert.equal(await ride.f(), true);
assert.equal(G.credits, beforeFare - fare);
assert.equal(G.last, destination.id); assert.equal(G.lastZone, destination.zone);
assert.deepEqual(G.player.body.p.toArray(), [destination.spots.spawn.x, destination.spots.spawn.y, destination.spots.spawn.z]);
assert.equal(saves, 2); assert.deepEqual(Object.keys(G.flags), ['garage'], 'transport adds no save fields');
const freight = handles.find(h => h.label === 'Check the freight manifest'); approach(freight); freight.f();
assert.match(menu.text, /machine stock|freight/i, 'freight has a bounded delivery manifest');

// Distance aware, then fully released with the zone, leaving shared traffic buffers alone.
const passengerRoot = yard.figureRoot, passengerMeshes = [...passengerRoot.children], disposed = new Set();
for (const m of passengerMeshes) {
  m.addEventListener('dispose', () => disposed.add(m));
  m.geometry.addEventListener('dispose', () => disposed.add(m.geometry));
  m.material.addEventListener('dispose', () => disposed.add(m.material));
  m.customDepthMaterial.addEventListener('dispose', () => disposed.add(m.customDepthMaterial));
}
approach(taxiHandle); taxiHandle.f();
const oldRide = menu.opts.find(o => o.t.includes(destination.name));
updateHaldenBerths(V3(284 + HIDE_RANGE + 50, 0, 160), .05);
assert.equal(yard.group.visible, false);
releaseCityTransport();
assert.equal(haldenBerthState(), null);
assert.equal(yard.group.parent, null);
assert.equal(passengerRoot.parent, null);
assert.equal(passengerRoot.children.length, 0, 'offworld passenger root does not retain four figure shells');
assert.equal(disposed.size, 10, 'four owned meshes, four shells and two private materials disposed immediately');
assert.equal(handles.filter(h => h.label === 'Browse the speeder yard').length, 0);
assert.equal(solid(160 + YARD[0].x, 1, 160 + YARD[0].z, .4).length, 0);
assert.equal(sharedDisposed, 0);
updateHaldenBerths(near, .05);
assert.notEqual(haldenBerthState().figureRoot, passengerRoot);
assert.equal(haldenBerthState().figureRoot.children.length, 4, 'fresh instance group on reentry');
haldenBerthState().clock = 7; updateHaldenBerths(near, .016);
approach(haldenBerthState().taxiHandle);
assert.equal(await oldRide.f(), false, 'detached provider cannot charge even with replacement taxi docked and reachable');
assert.equal(handles.filter(h => h.label === 'Browse the speeder yard').length, 1);
releaseHaldenBerths(); // remounts cleanly
assert.equal(haldenBerthState(), null);
console.log('ok halden speeder berths');
process.exit(0);
