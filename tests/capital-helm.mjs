// Hands-on helm: the hull and its parked craft move together on the station plane, stay inside the
// mooring range and clear of other hulls, the berth rebuilds where it stopped, and Continue keeps it.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3, THREE } = await imp('core.js');
const { buildSpace, caps, CAPS } = await imp('space.js');
const { createCapitalFacility } = await imp('capital-facility.js'), { createCapitalHelm, capitalHandling } = await imp('capital-helm.js');
const S = await imp('capital-state.js'), { CAPITAL_HULLS } = await imp('capital-catalog.js');
const { registerOrbit } = await imp('universe.js'), { upgrade, stow } = await imp('saves.js'), { VEH } = await imp('ships.js');
const noop = () => {}, clone = v => JSON.parse(JSON.stringify(v));
registerOrbit({ zone: 'space', name: 'Veyra orbit', capitals: () => caps, dockPolicy: pl => ({ ok: pl.cap.faction === 'civil' }) });
buildSpace();
Object.assign(G, { zone: 'space', mode: 'foot', story: 3, places: [], handles: [], vehicles: [], cargo: {}, credits: 0,
  player: { alive: true }, api: { dockedAt: () => 'owned-capital-berth', removeEnts: noop, interact: o => ({ ...o, remove: noop }), save: noop, busy: () => false } });
const own = (...ids) => ({ owned: Object.fromEntries(ids.map(id => [id, { owned: true }])), active: ids[0] });

let took = 0, done = [];
for (const id of Object.keys(CAPITAL_HULLS)) {
  G.flags = { capitalFleet: own(id) }; G.zone = 'space';
  const facility = createCapitalFacility({ caps, definitions: CAPS, state: G, onHelm: () => took++ });
  assert.ok(facility.sync('space'), id);
  const planned = !!facility.berth.pl.spots.briefCapitalHelm, handle = G.handles.find(h => h.label === 'Take the helm');
  assert.equal(!!handle, planned, id + ' bridge helm prompt'); handle?.f();
  const input = { x: 0, y: 1, lx: 0, ly: 0 }; let act = false, settled = 0;
  const helm = createCapitalHelm({ facility, state: G, input, hit: () => act, settle: () => settled++, onDone: (...a) => done.push(a) });
  const home = facility.berth.cap.pos.clone(), pad = facility.berth.pl.pads[0];
  const craft = { parked: true, zone: 'space', D: { rest: 1 }, pos: V3(pad.x, pad.y + 1, pad.z), group: new THREE.Group() };
  const nearby = { ...craft, pos: craft.pos.clone().add(V3(0, 10, 0)), group: new THREE.Group() };
  nearby.group.position.copy(nearby.pos);
  assert.ok(nearby.pos.distanceTo(home) < facility.berth.cap.r, 'nearby craft would pass the old hull-radius gate');
  G.vehicles = [craft, nearby];
  const start = craft.pos.clone();
  assert.ok(helm.start()); assert.equal(helm.start(), false, 'one conn at a time');
  for (let i = 0; i < 600; i++) assert.ok(helm.step(1 / 30));
  const gone = facility.berth.cap.group.position.clone().sub(home);
  assert.ok(gone.z < -100 && Math.abs(gone.x) < 1 && gone.y === 0, id + ' moves ahead on the plane');
  assert.ok(gone.length() <= S.CAPITAL_MOOR_RANGE + 1, id + ' stays in range');
  assert.ok(Math.abs(craft.group.position.z - (start.z + gone.z)) < .01, 'craft rides with the hull');
  assert.ok(nearby.group.position.equals(nearby.pos), 'off-deck craft does not move with the hull');
  assert.ok(helm.speed <= capitalHandling(id, facility.berth.cap.length).max + 1e-6);
  const cam = new THREE.PerspectiveCamera(); assert.ok(helm.view(cam));
  facility.berth.cap.group.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(facility.berth.cap.group);
  assert.ok(bounds.distanceToPoint(cam.position) > facility.berth.cap.length * .3, 'camera stands off the hull');
  act = true; helm.step(1 / 30); act = false;
  assert.equal(helm.active, false); assert.deepEqual(done.at(-1), [true]);
  const [mx, mz] = G.flags.capitalFleet.mooring;
  assert.ok(Math.abs(mz - gone.z) < 3 && mx === 0);
  assert.ok(facility.berth.cap.pos.distanceTo(home.clone().add(V3(mx, 0, mz))) < .01, 'berth rebuilt where it stopped');
  assert.ok(Math.abs(facility.berth.pl.pads[0].z - (pad.z + mz)) < .01, 'pads follow');
  assert.ok(craft.pos.distanceTo(V3(start.x + mx, start.y, start.z + mz)) < .01 && settled === 1, 'craft stays on its pad');
  assert.equal(G.places.filter(p => p.id === S.CAPITAL_BERTH).length, 1);

  // Continue keeps the mooring; a passage drops it.
  const saved = upgrade(clone(stow({ v: 2, story: G.story, credits: 0, flags: G.flags, last: S.CAPITAL_BERTH, lastZone: 'space' })), VEH);
  assert.deepEqual(saved.flags.capitalFleet.mooring, [mx, mz]);
  assert.ok(S.relocateCapital({ flags: saved.flags }, 'kharuun-orbit'));
  assert.equal(saved.flags.capitalFleet.mooring, undefined);
  facility.clear(); assert.equal(G.places.length, 0);
}
assert.equal(took, 15, 'every hull has a helm station');

// Other hulls in the orbit and worlds keep their distance; bad saved moorings are dropped.
G.flags = { capitalFleet: own('sentinel') };
const facility = createCapitalFacility({ caps, definitions: CAPS, state: G }); assert.ok(facility.sync('space'));
const here = facility.berth.cap.pos.clone();
caps['helm-fixture'] = { pos: here.clone().add(V3(0, 0, -1500)), r: 300 };
assert.equal(facility.canMoor(0, -100), true); assert.equal(facility.canMoor(0, -900), false, 'clear of another hull');
assert.equal(facility.moor(0, -900), false); assert.equal(G.flags.capitalFleet.mooring, undefined);
delete caps['helm-fixture'];
assert.equal(facility.canMoor(S.CAPITAL_MOOR_RANGE + 1, 0), false);
for (const bad of [[1e9, 0], [NaN, 1], [1], 'x', [0, 0]])
  assert.equal(S.cleanCapitalFleet({ ...own('sentinel'), mooring: bad }).mooring, undefined);
assert.equal(S.cleanCapitalFleet({ ...own('sentinel'), zone: 'unknown-orbit', mooring: [10, 10] }).mooring, undefined);

// Losing the berth or the pilot ends the conn without moving the ledger.
const helm = createCapitalHelm({ facility, state: G, input: { x: 1, y: 0, lx: 0, ly: 0 }, hit: () => false, onDone: (...a) => done.push(a) });
helm.start(); for (let i = 0; i < 60; i++) helm.step(1 / 30); G.player.alive = false;
assert.equal(helm.step(1 / 30), false); assert.deepEqual(done.at(-1), [false, true]);
assert.ok(facility.berth.cap.group.position.distanceTo(here) < .01); assert.equal(G.flags.capitalFleet.mooring, undefined);
facility.clear();
// Turning swings the hull about its own middle, the lever holds its setting and All stop brings it to rest.
const press = new Set();
const conn = (id, extra = {}) => {
  G.flags = { capitalFleet: own(id) }; G.player.alive = true; G.vehicles = [];
  const f = createCapitalFacility({ caps, definitions: CAPS, state: G }); assert.ok(f.sync('space'));
  const input = { x: 0, y: 0, lx: 0, ly: 0 }, h = createCapitalHelm({ facility: f, state: G, input, hit: a => press.delete(a), ...extra });
  assert.ok(h.start()); return { f, h, input, run: n => { for (let i = 0; i < n; i++) h.step(1 / 30); } };
};
{
  const { f, h, input, run } = conn('sentinel'), g = f.berth.cap.group;
  const middle = () => { g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(g).getCenter(V3()); };
  const before = middle();
  input.x = 1; run(90); input.x = 0;
  assert.ok(g.rotation.y < -.2 && h.readout().heading > 10 && h.readout().heading < 180, 'starboard turn');
  assert.ok(middle().distanceTo(before) < 8, 'turns about its middle');
  input.y = 1; run(90); input.y = 0;
  const lever = h.readout().throttle; run(90);
  assert.ok(lever === 1 && h.readout().throttle === 1 && h.speed > 20, 'the lever stays where it was put');
  assert.ok(h.offset[0] > 10 && h.offset[1] < -10, 'way is made along the heading');
  press.add('jump'); run(600);
  assert.ok(h.readout().throttle === 0 && h.speed < 1, 'All stop');
  h.cancel(); assert.equal(g.rotation.y, 0); assert.equal(G.flags.capitalFleet.mooring, undefined);
  f.clear();
}
// A set course flies the ship to a holding point clear of the facility, for the quickest and slowest hulls.
for (const id of ['sentinel', 'eternity']) {
  let arrived = null;
  const { f, h, run } = conn(id, { onArrive: n => arrived = n });
  assert.deepEqual(h.destinations().map(c => c.id).filter(c => ['home', 'cinder', 'zenith', 'vigil'].includes(c)), ['home', 'cinder', 'zenith'], 'open facilities only');
  assert.ok(h.setCourse('cinder'));
  for (let i = 0; i < 300 && !arrived; i++) run(30);
  assert.equal(arrived, caps.cinder.name, id);
  // The ship keeps its flight level, so station-keeping is measured across that level.
  const r = f.berth.cap.r;
  assert.ok(h.finish());
  const at = f.berth.cap.pos, gap = Math.hypot(at.x - caps.cinder.pos.x, at.z - caps.cinder.pos.z);
  assert.ok(gap < caps.cinder.r + r + 420, id + ' holds off the station ' + gap);
  assert.ok(at.distanceTo(caps.cinder.pos) >= caps.cinder.r + r + 296, id + ' keeps its clearance');
  assert.equal(S.cleanCapitalFleet(G.flags.capitalFleet).mooring?.length, 2, 'a distant mooring survives validation');
  assert.ok(h.start() && h.setCourse('home')); arrived = null;
  for (let i = 0; i < 300 && !arrived; i++) run(30);
  assert.ok(Math.hypot(...h.offset) < 40, id + ' returns home ' + JSON.stringify([arrived, h.offset.map(Math.round), h.readout()])); h.finish(); f.clear();
}
{
  // A blocked heading names what is in the way, and a hand on the controls drops the course.
  const { f, h, input, run } = conn('sentinel');
  caps['helm-fixture'] = { name: 'Fixture hulk', pos: f.berth.cap.pos.clone().add(V3(0, 0, -900)), r: 300 };
  input.y = 1; let named = null;
  for (let i = 0; i < 900 && !named; i++) { run(1); named = h.readout().blocked; }
  assert.equal(named, 'Fixture hulk'); input.y = 0;
  delete caps['helm-fixture'];
  assert.ok(h.setCourse('cinder')); input.x = .8; run(1); assert.equal(h.readout().course, null);
  h.cancel(); f.clear();
}
console.log('PASS capital helm: fifteen hulls move with their parked craft, rebuild at the new mooring and keep it through Continue; steering, lever, autopilot and clearances hold');
