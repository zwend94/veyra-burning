// Orbit packages on the five real orbits and on a synthetic sixth: clear placement, a walkable dock,
// a working register, counter, survey site and traffic, clean unload, and no world activated.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3 } = await imp('core.js'), { ui } = await imp('ui.js');
const { buildSpace, caps } = await imp('space.js');
const { registerOrbit, orbitFor, allOrbits, allPlanets, destinationsFrom, extendOrbit } = await imp('universe.js');
registerOrbit({ zone: 'space', name: 'Veyra orbit', capitals: () => caps, dockPolicy: () => ({ ok: true }) });
for (const name of ['veyra', 'kharuun', 'elyndra', 'chandra', 'habes']) await import('../js/' + name + '.js');
buildSpace();
for (const orbit of allOrbits()) if (orbit.zone !== 'space') orbit.init?.({});
const { installOrbitPackage, validateOrbitPackage } = await imp('orbit-content.js'), { ORBIT_PACKAGES } = await imp('orbit-packages.js');
const { dockDecision, findOrbitalCapital } = await imp('orbit-facilities.js'), { solid } = await imp('world.js'), W = await imp('world.js');
const C = await imp('merchants.js'), R = await imp('rpg.js'), S = await imp('capital-state.js'), { createCapitalFacility } = await imp('capital-facility.js'), { CAPITAL_HULLS } = await imp('capital-catalog.js');
const { cleanOrbitalOps } = await imp('orbital-ledger.js');
const noop = () => {};
let asked, toasts = [], shops = [], spawned = [], saves = 0;
ui.choose = m => { asked = m; }; ui.toast = t => toasts.push(t);
let docked = null, playerAt = V3();
Object.assign(G, { zone: 'space', mode: 'foot', story: 3, prologueActive: false, places: G.places || [], handles: [], ents: [], credits: 0, cargo: {}, flags: {}, player: { alive: true, pos: V3() },
  api: { dockedAt: () => docked, playerPos: () => playerAt, removeEnts: es => { G.ents = G.ents.filter(e => !es.includes(e)); }, save: () => saves++, shop: id => shops.push(id),
    interact: o => { const h = { ...o, remove() { G.handles.splice(G.handles.indexOf(h), 1); } }; G.handles.push(h); return h; },
    spawnShips: (type, fac, n, from, o) => { const e = { type, fac, name: o.name, alive: true, pos: from.clone(), dest: o.dest }; G.ents.push(e); spawned.push(e); return [e]; } } });
R.rpgLoad(undefined);

assert.equal(ORBIT_PACKAGES.length, 5);
assert.equal(new Set(ORBIT_PACKAGES.map(p => p.zone)).size, 5);
assert.throws(() => validateOrbitPackage({ ...ORBIT_PACKAGES[0], traffic: [] }));
assert.throws(() => validateOrbitPackage({ ...ORBIT_PACKAGES[0], register: { ...ORBIT_PACKAGES[0].register, credits: 1e6 } }));
assert.throws(() => installOrbitPackage({ ...ORBIT_PACKAGES[0], zone: 'missing-orbit' }));

const before = new Map([...allOrbits()].map(o => [o.zone, Object.values(o.capitals()).map(c => ({ name: c.name, pos: c.pos.clone(), r: c.r }))]));
const planets = [...allPlanets()].length;
const fixture = { ...ORBIT_PACKAGES[0], id: 'fixture-pack', zone: 'fixture-orbit', world: 'veyra',
  station: { ...ORBIT_PACKAGES[0].station, id: 'fixture-dock', name: 'Fixture Dock' }, site: { ...ORBIT_PACKAGES[0].site, id: 'fixture-site' } };
const own = {}; let baseLoads = 0;
registerOrbit({ zone: 'fixture-orbit', name: 'Fixture orbit', capitals: () => own, load: () => baseLoads++, chart: () => ({ places: [{ id: 'base-row' }], geo: {} }) });

const stationEquipmentShapes = new Set();
for (const pkg of [...ORBIT_PACKAGES, fixture]) {
  const { zone, station, site } = pkg, at = V3(...station.at), survey = V3(...site.at);
  for (const c of before.get(zone) ?? []) {
    assert.ok(at.distanceTo(c.pos) > 2600, `${station.name} is clear of ${c.name}`);
    assert.ok(survey.distanceTo(c.pos) > 1500, `${site.name} is clear of ${c.name}`);
  }
  for (const p of destinationsFrom(zone)) for (const v of [at, survey]) assert.ok(v.distanceTo(p.center) > p.entryRadius + 1500, station.name + ' is above the atmosphere');
  const { place, desk, counter } = installOrbitPackage(pkg), orbit = orbitFor(zone);
  assert.equal(findOrbitalCapital(station.id, zone).asset.name, station.name);
  assert.ok(G.places.includes(place)); assert.equal(dockDecision(place, { ...G, zone }).ok, true, station.name + ' accepts a ship');
  assert.ok(C.merchant(pkg.id + '-store'), 'counter is a registered merchant');
  G.zone = zone; G.mode = 'foot';
  // a real floor under the register and counter, and nothing solid where the player stands
  for (const p of [desk, counter]) {
    assert.ok(W.groundAt(p.x, p.y + 1.5, p.z) > p.y - .6, station.name + ' floor');
    assert.equal(solid(p.x, p.y + 1, p.z, .35, 1).length, 0, station.name + ' clear standing room');
  }
  G.handles.length = 0;
  orbit.load(); orbit.load();
  const mineOnly = () => G.handles.filter(h => h.label.includes(station.name) || h.label.includes(pkg.store.name) || h.label.includes(site.name));
  assert.equal(mineOnly().length, 3, station.name + ' prompts, added once');
  const chart = orbit.chart().places.map(p => p.id);
  assert.ok(chart.includes(station.id) && chart.includes(site.id)); assert.equal(chart.filter(id => id === station.id).length, 1);
  orbit.update(.1, at.clone()); const cap = place.cap;
  assert.ok(cap.fore.children.length, 'hull streams in nearby');
  for (let z = 4; z < 240; z += 8)
    assert.ok(!solid(place.mouth.x, place.mouth.y, place.mouth.z + z, 6, 6).some(box => !box.foot), station.name + ' clear aft approach');
  const equipment = [];
  cap.group.traverse(mesh => {
    const positions = mesh.geometry?.attributes.position;
    if (!positions) return;
    for (let i = 0; i < positions.count; i++) {
      if (positions.getY(i) >= 59) equipment.push([positions.getX(i), positions.getY(i), positions.getZ(i)]);
    }
  });
  assert.ok(equipment.length > 0, station.name + ' working equipment is visible above the dock core');
  if (pkg !== fixture) stationEquipmentShapes.add(JSON.stringify(equipment));
  orbit.update(.1, at.clone().add(V3(20000, 0, 0)));
  assert.equal(cap.fore.children.length, 0, 'and out again');

  const handle = text => mineOnly().find(h => h.label.startsWith(text));
  const credits = G.credits;
  docked = station.id; playerAt = desk.clone(); handle('Read the').f(); asked.opts[0].f();
  assert.equal(G.credits, credits + pkg.register.credits);
  handle('Read the').f(); assert.equal(asked.opts[0].off, true); asked.opts[0].f(); assert.equal(G.credits, credits + pkg.register.credits);
  playerAt = counter.clone(); handle('Browse').f(); assert.equal(shops.at(-1), pkg.id + '-store');
  playerAt = counter.clone().add(V3(30, 0, 0)); shops.length = 0; handle('Browse').f(); assert.equal(shops.length, 0, 'no remote counter');

  G.mode = 'fly'; G.veh = { zone, D: { space: true }, pos: survey.clone().add(V3(0, 0, 200)), vel: V3() };
  orbit.update(.1, survey.clone()); const probe = handle('Survey');
  assert.equal(probe.zone, zone); probe.f(); assert.match(toasts.at(-1), /Slow to 48/);
  G.veh.pos.copy(survey); probe.f();
  assert.equal(G.credits, credits + pkg.register.credits + site.credits); probe.f(); orbit.update(.1, survey.clone()); assert.equal(probe.zone, '');
  assert.equal(cleanOrbitalOps(G.flags.orbitalOps)[zone][site.id], 4, 'survives save cleaning');

  spawned = []; orbit.ambient(at.clone(), []); orbit.ambient(at.clone(), []);
  const mine = spawned.filter(e => pkg.traffic.some(l => l.name === e.name));
  assert.equal(mine.length, 1, 'one passing craft'); assert.equal(mine[0].mission, false);
  orbit.unload();
  assert.equal(mineOnly().length, 0); assert.ok(!G.ents.includes(mine[0])); assert.equal(cap.fore.children.length, 0);
  G.veh = null;
}
assert.equal(baseLoads, 2, 'the orbit\'s own hooks still run');
assert.ok(orbitFor('fixture-orbit').chart().places.some(p => p.id === 'base-row'));
assert.equal([...allPlanets()].length, planets, 'no world is activated');

// the private capital berth still mounts in every orbit, at home and at the helm's full reach
for (const zone of S.CAPITAL_ZONES) {
  G.zone = zone; G.mode = 'foot'; G.handles.length = 0;
  G.flags = { capitalFleet: { owned: { eternity: { owned: true, ...(zone !== 'space' && { zone }) } }, active: 'eternity', ...(zone !== 'space' && { zone }) } };
  const facility = createCapitalFacility({ caps, definitions: {}, state: G });
  assert.ok(facility.sync(zone), 'berth mounts beside the new content in ' + zone);
  facility.clear();
}
console.log('PASS orbit packages: five orbits and a synthetic sixth with a dock, register, counter, survey site and traffic; no world activated');

assert.equal(stationEquipmentShapes.size, ORBIT_PACKAGES.length, 'each station has a distinct exterior profile');
