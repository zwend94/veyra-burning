// Hands-on helm: the hull and its parked craft move together on the station plane, stay inside the
// mooring range and clear of other hulls, leaving the wheel changes nothing but whose hands are free, and
// Continue mounts the berth again where the ship stopped with her heading kept.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3, THREE } = await imp('core.js');
const { buildSpace, caps, CAPS } = await imp('space.js');
const { createCapitalFacility } = await imp('capital-facility.js'), { createCapitalHelm, capitalHandling } = await imp('capital-helm.js');
const S = await imp('capital-state.js'), { CAPITAL_HULLS } = await imp('capital-catalog.js');
const { ATTACK_CAPITAL_DEFS } = await imp('attack-capital-definitions.js');
const { ATTACK_CORVETTE_DEFS } = await imp('attack-corvette-definitions.js'), { capitalProfile } = await imp('capital-command.js');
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
  const input = { x: 0, y: 1, lx: 0, ly: 0 }; let act = false;
  const helm = createCapitalHelm({ facility, state: G, input, hit: () => act, onDone: (...a) => done.push(a) });
  const home = facility.berth.cap.pos.clone(), pad = facility.berth.pl.pads[0];
  const craft = { parked: true, zone: 'space', D: { rest: 1 }, q: new THREE.Quaternion(), pos: V3(pad.x, pad.y + 1, pad.z), group: new THREE.Group() };
  const nearby = { ...craft, pos: craft.pos.clone().add(V3(0, 10, 0)), group: new THREE.Group() };
  nearby.group.position.copy(nearby.pos);
  assert.ok(nearby.pos.distanceTo(home) < facility.berth.cap.r, 'nearby craft would pass the old hull-radius gate');
  G.vehicles = [craft, nearby];
  const start = craft.pos.clone();
  assert.ok(helm.start()); assert.equal(helm.start(), false, 'one conn at a time');
  helm.setView('chase');
  for (let i = 0; i < 600; i++) assert.ok(helm.step(1 / 30));
  const gone = facility.berth.cap.group.position.clone().sub(home);
  assert.ok(gone.z < -100 && Math.abs(gone.x) < 1 && gone.y === 0, id + ' moves ahead on the plane');
  assert.ok(gone.length() <= S.CAPITAL_MOOR_RANGE + 1, id + ' stays in range');
  assert.ok(Math.abs(craft.group.position.z - (start.z + gone.z)) < .01, 'craft rides with the hull');
  assert.ok(nearby.group.position.equals(nearby.pos), 'off-deck craft does not move with the hull');
  // The immutable authored role changes stock drive speed, not the global cap.
  // Legacy hulls retain exactly their previous limit (multiplier 1).
  const roleSpeed = ATTACK_CORVETTE_DEFS[id]?.combat.speed ?? ATTACK_CAPITAL_DEFS[id]?.combat.speed ?? 1;
  const maxSpeed = capitalHandling(id, facility.berth.cap.length).max * roleSpeed;
  assert.equal(capitalProfile(id, [], facility.berth.cap.length).speed, roleSpeed, id + ' stock handling follows its authored role');
  assert.ok(helm.speed <= maxSpeed + 1e-6, id + ' stays within authored maximum ' + maxSpeed);
  const cam = new THREE.PerspectiveCamera(); assert.ok(helm.view(cam));
  facility.berth.cap.group.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(facility.berth.cap.group);
  assert.ok(bounds.distanceToPoint(cam.position) > facility.berth.cap.length * .3, 'camera stands off the hull');
  act = true; helm.step(1 / 30); act = false;
  assert.equal(helm.active, false); assert.deepEqual(done.at(-1), [true]);
  const [mx, mz] = G.flags.capitalFleet.mooring;
  assert.ok(Math.abs(mz - gone.z) < 3 && mx === 0);
  // The same berth and the same moving hull: nothing was rebuilt, stopped or turned by letting go.
  const berth = facility.berth, z = berth.cap.group.position.z, speed = helm.speed;
  assert.ok(berth.cap.pos.equals(home) && berth.pl.pads[0] === pad && craft.pos.equals(start), 'the deck stays where the deck frame has it');
  assert.ok(speed > 0 || helm.readout().blocked || gone.length() >= S.CAPITAL_MOOR_RANGE - 5, id + ' still has way on');
  input.y = 0; input.x = 1; for (let i = 0; i < 60; i++) assert.equal(helm.step(1 / 30), false, 'no hand on the wheel'); input.x = 0;
  assert.equal(berth.cap.group.rotation.y, 0, 'the watch ignores your stick');
  if (speed > 5 && !helm.readout().blocked && gone.length() < S.CAPITAL_MOOR_RANGE - 400) assert.ok(berth.cap.group.position.z < z - speed, id + ' keeps going');
  assert.ok(helm.start()); assert.equal(facility.berth, berth); helm.finish();
  assert.equal(G.places.filter(p => p.id === S.CAPITAL_BERTH).length, 1);

  // Continue keeps the mooring; a passage drops it.
  const saved = upgrade(clone(stow({ v: 2, story: G.story, credits: 0, flags: G.flags, last: S.CAPITAL_BERTH, lastZone: 'space' })), VEH);
  assert.deepEqual(saved.flags.capitalFleet.mooring, G.flags.capitalFleet.mooring); assert.equal(saved.flags.capitalCommand.helm.hull, id);
  assert.ok(S.relocateCapital({ flags: saved.flags }, 'kharuun-orbit'));
  assert.equal(saved.flags.capitalFleet.mooring, undefined);
  facility.clear(); assert.equal(G.places.length, 0);
}
assert.equal(took, 66, 'every hull has a helm station');

// Other hulls in the orbit and worlds keep their distance; bad saved moorings are dropped.
G.flags = { capitalFleet: own('sentinel') };
const facility = createCapitalFacility({ caps, definitions: CAPS, state: G }); assert.ok(facility.sync('space'));
const here = facility.berth.cap.pos.clone();
caps['helm-fixture'] = { pos: here.clone().add(V3(0, 0, -1500)), r: 300 };
assert.equal(facility.canMoor(0, -100), true); assert.equal(facility.canMoor(0, -900), false, 'clear of another hull');
assert.equal(G.flags.capitalFleet.mooring, undefined);
delete caps['helm-fixture'];
assert.equal(facility.canMoor(S.CAPITAL_MOOR_RANGE + 1, 0), false);
for (const bad of [[1e9, 0], [NaN, 1], [1], 'x', [0, 0]])
  assert.equal(S.cleanCapitalFleet({ ...own('sentinel'), mooring: bad }).mooring, undefined);
assert.equal(S.cleanCapitalFleet({ ...own('sentinel'), zone: 'unknown-orbit', mooring: [10, 10] }).mooring, undefined);

// Losing the berth or the pilot ends the conn with the ship where it was.
const helm = createCapitalHelm({ facility, state: G, input: { x: 1, y: 0, lx: 0, ly: 0 }, hit: () => false, onDone: (...a) => done.push(a) });
helm.start(); for (let i = 0; i < 60; i++) helm.step(1 / 30); G.player.alive = false;
const adrift = facility.berth.cap.group.rotation.y; assert.ok(adrift < 0);
assert.equal(helm.step(1 / 30), false); assert.deepEqual(done.at(-1), [false, true]); assert.equal(helm.active, false);
assert.equal(facility.berth.cap.group.rotation.y, adrift, 'the ship is not put back');
facility.clear();
// Turning swings the hull about its own middle, the lever holds its setting and All stop brings it to rest.
const press = new Set();
const conn = (id, extra = {}) => {
  G.flags = { capitalFleet: own(id) }; G.player.alive = true; G.vehicles = [];
  const f = createCapitalFacility({ caps, definitions: CAPS, state: G }); assert.ok(f.sync('space'));
  const input = { x: 0, y: 0, lx: 0, ly: 0 }, h = createCapitalHelm({ facility: f, state: G, input, hit: a => press.delete(a), ...extra });
  assert.ok(h.start()); return { f, h, input, run: n => { for (let i = 0; i < n; i++) h.step(1 / 30); } };
};
const conn2 = f => { assert.ok(f.sync('space')); const h = createCapitalHelm({ facility: f, state: G, input: { x: 0, y: 0, lx: 0, ly: 0 }, hit: () => false }); h.step(1 / 30); return { h }; };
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
  // Continue: the berth mounts square at the saved mooring, then the hull takes up its saved heading.
  assert.ok(h.keep()); const kept = g.rotation.y, at = f.berth.cap.at.clone(); f.clear();
  const again = conn2(f);
  assert.ok(Math.abs(again.h.heading - kept) < 1e-3 && f.berth.cap.at.distanceTo(at) < 1.5, 'the same place and heading');
  assert.equal(f.berth.cap.boxes.length, 0, 'the turned hull leaves no square boxes in space');
  again.h.cancel(); assert.equal(f.berth.cap.group.rotation.y, 0); assert.ok(f.berth.cap.boxes.length > 10);
  // Every view: the bridge rides in the deck frame, the others stand off the live hull.
  assert.ok(again.h.start()); const cam = new THREE.PerspectiveCamera(), spot = f.berth.pl.spots.briefCapitalHelm;
  again.h.setView('bridge'); again.h.view(cam); assert.ok(cam.position.distanceTo(spot) < 40 && cam.position.z <= spot.z, 'at the forward glass');
  again.h.setView('chase'); again.h.view(cam); assert.ok(cam.position.distanceTo(f.berth.cap.at) > 100);
  again.h.setView('tactical'); again.h.view(cam); assert.ok(cam.position.y - f.berth.cap.at.y > 1500);
  again.h.cancel(); f.clear();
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
  const at = f.berth.cap.pos.clone().add(V3(h.offset[0], 0, h.offset[1])), gap = Math.hypot(at.x - caps.cinder.pos.x, at.z - caps.cinder.pos.z);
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
console.log('PASS capital helm: eighteen hulls move with their parked craft, keep their way when the wheel is left and are kept through Continue; steering, lever, autopilot and clearances hold');

// Three-dimensional helm movement preserves the physical launch frame and Format-2 pose.
{
  const { f, h, input, run } = conn('sentinel');
  h.setAxes();
  input.x = .6; input.y = 1; run(90);
  const group = f.berth.cap.group;
  const forward = V3(0, 0, -1).applyQuaternion(group.quaternion);
  const up = V3(0, 1, 0).applyQuaternion(group.quaternion);
  assert.ok(forward.y > .4 && Math.abs(up.x) > .2, 'the hull can pitch and roll together');
  const beforeTranslation = group.position.clone(), inverse = group.quaternion.clone().invert();
  h.setAxes();
  input.x = 1; input.y = 1; run(120);
  const displacement = group.position.clone().sub(beforeTranslation).applyQuaternion(inverse);
  assert.ok(displacement.x > 10 && displacement.y > 10 && Math.abs(displacement.z) < 1, 'independent vertical and lateral thrusters');
  input.x = 0; input.y = 0; run(60);
  h.setAxes();
  input.y = -1; run(100);
  assert.ok(h.readout().astern && h.readout().throttle < 0);
  input.y = 0; h.allStop(); run(300);
  const cam = new THREE.PerspectiveCamera();
  h.setView('chase'); h.view(cam);
  const target = f.berth.centre.clone().applyQuaternion(group.quaternion).add(group.position);
  assert.ok(cam.getWorldDirection(V3()).dot(target.sub(cam.position).normalize()) > .999, 'chase camera follows the rotated deck');
  const position = group.position.clone(), attitude = group.quaternion.clone();
  assert.ok(h.finish());
  const save = upgrade(clone(stow({ v: 2, story: 3, flags: G.flags, last: S.CAPITAL_BERTH, lastZone: 'space' })), VEH);
  assert.ok(save.flags.capitalCommand.helm.y && save.flags.capitalCommand.helm.q);
  f.clear();
  G.flags = save.flags;
  const continued = conn2(f);
  assert.ok(f.berth.cap.group.position.distanceTo(position) < 1.5);
  assert.ok(f.berth.cap.group.quaternion.angleTo(attitude) < .001);
  continued.h.cancel(); f.clear();
}
console.log('PASS 3D capital helm: pitch, roll, translation, reverse thrust, chase tracking and Format-2 pose');

// A vertically blocked Home descent must settle instead of retaining an indefinite autopilot course.
{
  let arrived = null;
  const {f,h,input,run}=conn('sentinel',{onArrive:n=>arrived=n});
  h.setAxes(); h.setAxes(); input.y=1; run(300); input.y=0; h.allStop(); run(180);
  const level=h.readout().altitude; assert.ok(level>20,'elevated approach');
  const block=f.moorBlock; f.moorBlock=(x,z,y=0)=>y<level-.5?'fixture blocked descent':block(x,z,y);
  assert.ok(h.setCourse('home')); run(660);
  assert.equal(h.readout().course,null,'blocked vertical course settles instead of hanging');
  assert.ok(arrived&&h.readout().altitude>level-2,'holding at a safe reachable altitude');
  h.cancel();f.clear();
}
console.log('PASS 3D blocked course settles safely');
