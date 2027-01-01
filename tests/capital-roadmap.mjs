// The fleet against the expansion roadmap: every hull has a skip-drive profile and regions, every
// planning region is served, and a future orbit can take a berth. Synthetic orbit; no world is activated.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { imp } from './node-dom.mjs';
const { CAPITAL_HULLS, STRATEGIC_CARRIER_ID, STRATEGIC_CARRIER_SPEC } = await imp('capital-catalog.js'), R = await imp('capital-roadmap.js'), S = await imp('capital-state.js');
const { createSkipDrive } = await imp('galactic-travel.js'), { BASE_GALACTIC_NODES } = await imp('galactic-geography.js');
const catalogue = JSON.parse(readFileSync(new URL('../docs/data/galactic-campaign-catalogue.json', import.meta.url)));

const regions = [...new Set(catalogue.planetaryRequirements.map(w => w.region))];
assert.deepEqual([...R.FLEET_REGIONS].sort(), [...regions].sort(), 'planning regions match the world catalogue');
assert.equal(catalogue.planetaryRequirements.length, 50);
assert.deepEqual(Object.keys(R.CAPITAL_REGIONS), Object.keys(CAPITAL_HULLS));
for (const [id, list] of Object.entries(R.CAPITAL_REGIONS)) assert.ok(list.length && list.every(r => regions.includes(r)), id + ' regions');
for (const region of regions) assert.ok(Object.values(R.CAPITAL_REGIONS).filter(l => l.includes(region)).length >= 2, region + ' has at least two hulls');

// the profiles are accepted by the existing skip drive, over the five shipped orbits
const orbits = BASE_GALACTIC_NODES.filter(n => n.kind === 'orbit');
const geography = { isRegisteredOrbit: id => orbits.some(n => n.id === id), get: id => orbits.find(n => n.id === id) };
const registry = { registered: () => null, accessible: () => false };
const drive = createSkipDrive(geography, registry, [
  { id: 'short-leg', from: 'veyra-anchor', to: 'kharuun-anchor', distance: 14, toll: 0 },
  { id: 'long-leg', from: 'kharuun-anchor', to: 'elyndra-anchor', distance: 50, toll: 0 },
  { id: 'heavy-lane', from: 'veyra-anchor', to: 'chandra-anchor', distance: 10, toll: 0, classes: ['carrier', 'dreadnought'] },
], R.capitalSkipHulls());
for (const id of Object.keys(CAPITAL_HULLS)) assert.ok(drive.leg('short-leg', id), id + ' makes a short leg');
assert.equal(drive.leg('long-leg', 'sentinel'), null); assert.ok(drive.leg('long-leg', 'dominion'));
assert.equal(drive.leg('heavy-lane', 'horizon'), null); assert.ok(drive.leg('heavy-lane', 'ark'));

// a future orbit can take a berth without editing the fleet
assert.deepEqual(S.CAPITAL_ZONES, ['space', 'kharuun-orbit', 'elyndra-orbit', 'chandra-orbit', 'habes-orbit']);
const saved = { owned: { sentinel: { owned: true, zone: 'fixture-orbit' } }, active: 'sentinel', zone: 'fixture-orbit' };
assert.deepEqual(S.cleanCapitalFleet(saved), { owned: { sentinel: { owned: true } }, active: 'sentinel' }, 'unregistered orbit returns home');
assert.throws(() => S.registerCapitalOrbit('space', { name: 'x', anchor: [0, 0, 0] }));
assert.throws(() => S.registerCapitalOrbit('fixture-orbit', { name: 'x', anchor: [0, NaN, 0] }));
S.registerCapitalOrbit('fixture-orbit', { name: 'Fixture', anchor: [100, 200, 300], yards: ['fixture-yard'] });
assert.equal(S.capitalOrbitName('fixture-orbit'), 'Fixture');
assert.deepEqual(S.capitalOrbitAnchor('fixture-orbit'), [100, 200, 300]);
assert.ok(S.capitalYard({ id: 'fixture-yard', zone: 'fixture-orbit' }));
assert.deepEqual(S.cleanCapitalFleet(saved), saved);
console.log('PASS capital roadmap: twenty-six skip-drive hull profiles, ten regions served, registrable future berth orbit');

assert.equal(STRATEGIC_CARRIER_SPEC.tier,'supercarrier');
assert.equal(STRATEGIC_CARRIER_SPEC.length,2760);
assert.ok(STRATEGIC_CARRIER_SPEC.price>CAPITAL_HULLS.eternity.price);
assert.equal(S.CAPITAL_REQUIRES.supercarrier,'dreadnought');
assert.equal(R.capitalSkipHulls().some(h=>h.id===STRATEGIC_CARRIER_ID),true);
assert.equal(S.CAPITAL_AVAILABLE.includes(STRATEGIC_CARRIER_ID),true);
assert.equal(S.capitalLockerCapacity(STRATEGIC_CARRIER_ID),256);
assert.equal(S.capitalWarehouseRoom({},STRATEGIC_CARRIER_ID),480);
assert.equal(S.capitalOffer({flags:{},credits:1e8},STRATEGIC_CARRIER_ID,{zone:'space',id:'cinder'}).ok,false,'dreadnought progression still required');
assert.ok(S.capitalOffer({flags:{capitalFleet:{owned:{colossus:{owned:true}},active:'colossus'}},credits:1e8},STRATEGIC_CARRIER_ID,{zone:'space',id:'cinder'}).ok);
console.log('PASS actual sixth strategic carrier profile and required dreadnought progression');
