import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { copyManifest, BASE_WORLD_IDS, createExpansionLeases, createExpansionRegistry, migrateExpansionState, createExpansionStateStore, GALACTIC_PACK_STATE_KEY } from '../js/galactic-expansions.js';
import { BASE_GALACTIC_NODES, BASE_WORLD_ZONES, createGalacticGeography, REGIONAL_TARGETS } from '../js/galactic-geography.js';
import { createSkipDrive } from '../js/galactic-travel.js';
import { createNarrativeRegistry, GALACTIC_STATE_KEY } from '../js/galactic-narrative.js';
import { upgrade } from '../js/saves.js';
import { createGalacticEvents } from '../js/galactic-events.js';

const range = { min: '1.0.0', before: '2.0.0' };
const chronology = { era: 'passage', start: 10, end: 200 };
const req = id => ({ id, range });
const manifest = (id, patch = {}) => ({
  id, version: '1.2.0', status: 'released', release: { flag: `enable-${id}`, discoverable: true },
  engine: range, required: [], optional: [], systems: [req('world-api')], chronology,
  save: { version: 1, migrations: [], rollbackFloor: 1 },
  budgets: { assetBytes: 28000, residentWorlds: 1, eventsPerTick: 4 },
  tests: ['own-test'], hooks: [], assets: [], resources: [], planets: [], characters: [], campaigns: [], ...patch,
});
const policy = {
  enabled: true, engineVersion: '1.5.0', systems: { 'world-api': '1.4.0' },
  enabledFlags: ['enable-one', 'enable-two', 'enable-three', 'enable-four'],
  accessible: ['one', 'two', 'three', 'four'],
};
const packs = [
  manifest('one', { planets: ['world-one', 'world-spare'], characters: ['salma'], campaigns: ['first-file'] }),
  manifest('two', { planets: ['world-two'], characters: ['veli'], campaigns: ['second-file'] }),
  manifest('three', { required: [req('one')], campaigns: ['continuation'] }),
  manifest('four', { status: 'release-candidate', planets: ['world-four'] }),
];
const onlyOne = createExpansionRegistry(packs, { ...policy, accessible: ['one'] });
const both = createExpansionRegistry(packs, policy);
const dormant = createExpansionRegistry(packs);
assert.deepEqual(dormant.discoverable(), []);
const baseMap = createGalacticGeography(BASE_GALACTIC_NODES, dormant);
for (const [id, { surface, orbit }] of Object.entries(BASE_WORLD_ZONES)) {
  assert.equal(baseMap.get(id).zone, surface);
  assert.equal(baseMap.get(`${id}-anchor`).zone, orbit);
}
assert.ok(dormant.registered('one'));
assert.equal(onlyOne.accessible('one'), true);
assert.equal(onlyOne.accessible('two'), false);
assert.equal(onlyOne.accessible('three'), false);
assert.equal(both.accessible('three'), true);
assert.equal(both.accessible('four'), false);
assert.deepEqual(onlyOne.discoverable().map(p => p.id), ['one', 'two', 'three']);
assert.deepEqual(createExpansionRegistry(packs, { ...policy, enabledFlags: ['enable-two', 'enable-three'] })
  .discoverable().map(p => p.id), ['two']);

assert.equal(createExpansionRegistry(packs, { ...policy, accessible: ['three'] }).accessible('three'), false);
assert.deepEqual(BASE_WORLD_IDS, Object.keys(BASE_WORLD_ZONES));
assert.throws(() => createExpansionRegistry([manifest('one', { planets: ['veyra'] })], policy), /cannot claim base world/);
assert.throws(() => copyManifest({ injected: new Map() }), /JSON data/);
assert.throws(() => copyManifest({ invalid: [NaN] }), /JSON data/);
assert.throws(() => copyManifest({ invalid: Array(2) }), /dense JSON arrays/);
const cycle = {}; cycle.self = cycle;
assert.throws(() => copyManifest(cycle), /JSON data/);
const mutable = manifest('one', { planets: ['world-one'] });
const immutable = createExpansionRegistry([mutable], policy);
mutable.planets.push('world-spare');
assert.deepEqual(immutable.registered('one').planets, ['world-one']);
assert.throws(() => immutable.registered('one').planets.push('world-spare'), TypeError);

assert.equal(createExpansionRegistry([manifest('one', { resources: ['candidate'] })], policy).accessible('one'), false);
assert.equal(createExpansionRegistry([manifest('one', { resources: ['candidate'] })], {
  ...policy, approvedResources: ['candidate'],
}).accessible('one'), true);
assert.throws(() => createExpansionRegistry([manifest('one', { required: [req('missing')] })]), /Missing expansion dependency/);
assert.throws(() => createExpansionRegistry([manifest('one', { required: [req('two')] }), manifest('two', { version: '2.0.0' })]), /Incompatible expansion dependency/);
assert.throws(() => createExpansionRegistry([manifest('one', { required: [req('two')] }), manifest('two', { required: [req('one')] })]), /Cyclic expansion dependency/);
assert.throws(() => createExpansionRegistry([manifest('one', { optional: [req('two')] }), manifest('two', { version: '2.0.0' })], policy), /Incompatible optional expansion/);

function node(id, kind, parent, extra = {}) {
  return { id, kind, name: id, parent, ...extra };
}
const geography = [
  node('galaxy', 'galaxy'), node('starter', 'region', 'galaxy'),
  node('sector', 'sector', 'starter'), node('system', 'system', 'sector'),
];
for (const [id, bindings] of Object.entries(BASE_WORLD_ZONES)) {
  geography.push(node(id, 'planet', 'system', { zone: bindings.surface }),
    node(`${id}-anchor`, 'orbit', id, { zone: bindings.orbit }));
}
for (const [id, pack] of [['world-one', 'one'], ['world-spare', 'one'], ['world-two', 'two'], ['world-four', 'four']]) {
  geography.push(node(id, 'planet', 'system', { pack, zone: id }),
    node(`${id}-orbit`, 'orbit', id, { pack, zone: `${id}-orbit` }));
}
geography.push(node('upper-valley', 'surface-region', 'world-one-orbit', { pack: 'one' }),
  node('sedge', 'settlement', 'upper-valley', { pack: 'one' }), node('well', 'location', 'sedge', { pack: 'one' }));
const activeMap = createGalacticGeography(geography, onlyOne);
assert.equal(activeMap.get('world-two-orbit'), undefined);
assert.equal(activeMap.get('world-four-orbit'), undefined);
assert.deepEqual(activeMap.ancestry('well').map(n => n.kind),
  ['galaxy', 'region', 'sector', 'system', 'planet', 'orbit', 'surface-region', 'settlement', 'location']);
assert.throws(() => createGalacticGeography([...geography, node('bad', 'system', 'well')], onlyOne), /Invalid geographic parent/);
assert.equal(createGalacticGeography(geography, dormant).children('system').length, 5);

const regions = [node('test-galaxy', 'galaxy')];
const fiftyPacks = [];
for (const [id, target] of Object.entries(REGIONAL_TARGETS)) {
  const pack = `test-${id}`;
  const worlds = Array.from({ length: target }, (_, i) => `${id}-world-${i + 1}`);
  fiftyPacks.push(manifest(pack, { planets: worlds }));
  regions.push(node(id, 'region', 'test-galaxy', { pack }),
    node(`${id}-sector`, 'sector', id, { pack }), node(`${id}-system`, 'system', `${id}-sector`, { pack }));
  for (const world of worlds) {
    regions.push(node(world, 'planet', `${id}-system`, { pack }), node(`${world}-orbit`, 'orbit', world, { pack }));
  }
}
const all = createExpansionRegistry(fiftyPacks, {
  ...policy, accessible: fiftyPacks.map(p => p.id), enabledFlags: fiftyPacks.map(p => p.release.flag),
});
const bigMap = createGalacticGeography(regions, all);
assert.equal(bigMap.children('test-galaxy').length, 10);
assert.equal(fiftyPacks.reduce((total, p) => total + p.planets.filter(id => bigMap.get(id)).length, 0), 50);

const corridors = [
  { id: 'to-kharuun', from: 'veyra-anchor', to: 'kharuun-anchor', distance: 8, toll: 1 },
  { id: 'from-kharuun', from: 'kharuun-anchor', to: 'world-one-orbit', distance: 5, toll: 2, chart: 'permit', pack: 'one', classes: ['civic'] },
  { id: 'direct', from: 'veyra-anchor', to: 'world-one-orbit', distance: 28, toll: 1, pack: 'one' },
  { id: 'inactive', from: 'veyra-anchor', to: 'world-two-orbit', distance: 5, toll: 1, pack: 'two' },
];
const hull = { id: 'courier', class: 'civic', range: 14, energyPerUnit: 3, unitsPerMinute: 4 };
const drive = createSkipDrive(activeMap, onlyOne, corridors, [hull, { ...hull, id: 'other', class: 'other' }]);
assert.equal(drive.leg('from-kharuun', 'other', ['permit']), null);
assert.equal(drive.plan('veyra-anchor', 'world-one-orbit', 'courier'), null);
assert.equal(drive.plan('veyra-anchor', 'world-two-orbit', 'courier'), null);
assert.equal(drive.leg('direct', 'courier'), null);
assert.throws(() => createSkipDrive(activeMap, onlyOne, [
  { id: 'bad', from: 'unknown', to: 'veyra-anchor', distance: 1, toll: 0 },
], [hull]), /Invalid skip corridor/);
const route = drive.plan('veyra-anchor', 'world-one-orbit', 'courier', ['permit']);
assert.deepEqual(route.legs.map(l => l.route), ['to-kharuun', 'from-kharuun']);
assert.deepEqual([route.minutes, route.credits, route.energy], [4, 3, 39]);
assert.equal(drive.begin('to-kharuun', 'veyra-anchor', 'courier', { credits: 1, energy: 23 }), null);
const trip = drive.begin('to-kharuun', 'veyra-anchor', 'courier', { credits: 1, energy: 24 });
assert.deepEqual(trip.debit, { energy: 24, credits: 1 });
const moved = drive.advance(trip.state, 1, 'veyra-anchor', 'courier');
const serialized = JSON.parse(JSON.stringify(moved.state));
assert.equal(drive.recover(serialized, 'veyra-anchor', 'courier').resume.remaining, 1);
assert.deepEqual(drive.advance(serialized, 2, 'veyra-anchor', 'courier'),
  { orbit: 'kharuun-anchor', state: null, arrived: true, elapsed: 1 });
const interrupted = drive.begin('from-kharuun', 'kharuun-anchor', 'courier', { credits: 2, energy: 20, charts: ['permit'] });
const offline = createSkipDrive(createGalacticGeography(geography, dormant), dormant, corridors, [hull]);
assert.deepEqual(offline.recover(interrupted.state, 'veyra-anchor', 'courier'), { orbit: 'kharuun-anchor', resume: null });

const era = { id: 'passage', start: 10, end: 200, canon: 'provisional' };
const person = (id, pack, patch = {}) => ({
  id, pack, birth: 5, death: 100, beliefs: ['public-service'], ties: [], memberships: [],
  availability: [], succession: [], ...patch,
});
const characterList = [
  person('salma', 'one', { ties: [{ kind: 'mentor', to: 'veli', year: 20 }] }),
  person('veli', 'two', { memberships: [{ institution: 'witnesses', role: 'clerk', start: 21, end: 75 }] }),
];
const branch = (id, to, when = {}, set = {}) => ({ id, to, when, set });
const quest = (id, pack, start, cast, patch = {}) => ({
  id, pack, start, end: start + 1, era: 'passage', replay: 'never', cast, requires: [], imports: [], regions: ['starter'],
  defaults: { public: false }, entry: 'choice',
  nodes: [
    { id: 'choice', terminal: false, choices: [branch('publish', 'published', { public: false }, { public: true }), branch('hold', 'held')] },
    { id: 'published', terminal: true, choices: [] }, { id: 'held', terminal: true, choices: [] },
  ], ...patch,
});
const source = {
  eras: [era], characters: characterList, campaigns: [
    quest('first-file', 'one', 30, ['salma']),
    quest('second-file', 'two', 55, ['veli'], { imports: [{ campaign: 'first-file', key: 'public', as: 'public' }] }),
    quest('continuation', 'three', 70, [], { requires: ['first-file'] }),
  ],
};
// Omitting a declared owner cannot convert pack content into base content.
assert.throws(() => createNarrativeRegistry({ ...source,
  characters: [person('salma', null), characterList[1]],
}, dormant, baseMap), /Invalid character manifest/);
assert.throws(() => createNarrativeRegistry({ ...source,
  campaigns: [quest('first-file', null, 30, [])],
}, dormant, baseMap), /Invalid campaign manifest/);
// Region references must be registered and covered by mandatory, transitive
// dependencies even when all packs are disabled. A valid ID is not enough.
const regionalNodes = [node('galaxy', 'galaxy'), node('starter', 'region', 'galaxy'),
  node('sector', 'sector', 'starter'), node('regional-galaxy', 'galaxy', null, { pack: 'one' }),
  node('shared-region', 'region', 'regional-galaxy', { pack: 'two' }),
  node('local-region', 'region', 'galaxy', { pack: 'three' }),
];
const regionalManifests = [
  manifest('one'),
  manifest('two', { required: [req('one')] }),
  manifest('three', { required: [req('two')], campaigns: ['continuation'] }),
];
const regionStory = { eras: [era], characters: [], campaigns: [
  quest('continuation', 'three', 70, [], { regions: ['starter', 'local-region', 'shared-region'] }),
]};
const regionalEnabled = createExpansionRegistry(regionalManifests, policy);
const regionalDisabled = createExpansionRegistry(regionalManifests, { ...policy, accessible: ['two', 'three'] });
const regionalMap = createGalacticGeography(regionalNodes, regionalEnabled);
const disabledMap = createGalacticGeography(regionalNodes, regionalDisabled);
assert.deepEqual(regionalMap.registeredRegionPacks('starter'), []);
assert.deepEqual(disabledMap.registeredRegionPacks('shared-region'), ['two', 'one']);
assert.equal(disabledMap.get('shared-region'), undefined);
assert.equal(regionalMap.registeredRegionPacks('sector'), undefined);
assert.equal(regionalMap.registeredRegionPacks('missing'), undefined);
const validRegional = createNarrativeRegistry(regionStory, regionalEnabled, regionalMap);
assert.ok(validRegional.campaign('continuation'));
const validDisabled = createNarrativeRegistry(regionStory, regionalDisabled, disabledMap);
assert.equal(validDisabled.campaign('continuation'), undefined);
assert.equal(validDisabled.start({}, 'continuation'), null);
const regionalProgress = validRegional.start({}, 'continuation');
assert.ok(regionalProgress);
assert.equal(validDisabled.progress(regionalProgress, 'continuation'), null);
assert.equal(validRegional.progress(regionalProgress, 'continuation').node, 'choice');
for (const missing of ['missing-region', 'sector']) {
  assert.throws(() => createNarrativeRegistry({ ...regionStory, campaigns: [
    quest('continuation', 'three', 70, [], { regions: [missing] }),
  ]}, regionalEnabled, regionalMap), /Unknown campaign region/);
}
const foreignRegionNodes = [node('galaxy', 'galaxy'), node('starter', 'region', 'galaxy'),
  node('foreign-region', 'region', 'galaxy', { pack: 'one' })];
for (const dependencies of [{}, { optional: [req('one')] }]) {
  const foreignRegistry = createExpansionRegistry([manifest('one'), manifest('three', {
    campaigns: ['continuation'], ...dependencies,
  })], policy);
  const foreignMap = createGalacticGeography(foreignRegionNodes, foreignRegistry);
  assert.throws(() => createNarrativeRegistry({ ...regionStory, campaigns: [
    quest('continuation', 'three', 70, [], { regions: ['foreign-region'] }),
  ]}, foreignRegistry, foreignMap), /Campaign region requires pack one/);
}
assert.throws(() => createNarrativeRegistry({ ...regionStory, campaigns: [
  quest('base-mission', null, 70, [], { regions: ['shared-region'] }),
]}, regionalEnabled, regionalMap), /Campaign region requires pack two/);

const narrative = createNarrativeRegistry(source, both, createGalacticGeography(geography, both));
const narrativeOne = createNarrativeRegistry(source, onlyOne, activeMap);
assert.equal(narrativeOne.campaign('second-file'), undefined);
assert.deepEqual(narrativeOne.character('salma', 25).ties, []);
assert.equal(narrative.character('salma', 25).ties[0].to, 'veli');
assert.equal(narrative.character('veli', 20).memberships.length, 0);
assert.equal(narrative.character('veli', 21).memberships[0].role, 'clerk');
assert.equal(narrative.character('salma', 101), undefined);
assert.throws(() => createNarrativeRegistry({ ...source,
  campaigns: [quest('first-file', 'one', 110, ['salma'])],
}, both, activeMap), /Character unavailable/);
const baseFlags = { convergence: { done: ['cv_call'] }, unrelated: { value: 1 } };
assert.equal(narrative.start(baseFlags, 'continuation'), null);
const noImport = narrative.start(baseFlags, 'second-file');
assert.equal(narrative.progress(noImport, 'second-file').variables.public, false);
const running = narrative.start(baseFlags, 'first-file');
assert.equal(narrative.choose(running, 'first-file', 'unknown'), null);
const ending = narrative.choose(running, 'first-file', 'publish');
assert.equal(narrative.progress(ending, 'first-file').completed, true);
assert.equal(narrative.progress(narrative.start(ending, 'continuation'), 'continuation').variables.public, false);
const continued = narrative.start(ending, 'second-file');
assert.equal(narrative.progress(continued, 'second-file').variables.public, true);
assert.equal(narrative.choose(continued, 'second-file', 'publish'), null);
const oldSave = upgrade({ v: 2, story: 0, flags: { unrelated: true } }, {});
assert.equal(oldSave.flags[GALACTIC_STATE_KEY], undefined);
const saved = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 0, flags: continued })), {});
assert.deepEqual(saved.flags[GALACTIC_STATE_KEY], continued[GALACTIC_STATE_KEY]);
assert.deepEqual(saved.flags.unrelated, baseFlags.unrelated);
assert.equal(narrativeOne.progress(saved.flags, 'second-file'), null);
assert.equal(narrative.progress(saved.flags, 'second-file').variables.public, true);
assert.equal(narrative.start({ [GALACTIC_STATE_KEY]: { version: 2, campaigns: {} } }, 'first-file'), null);
const unknownCampaign = { ...baseFlags, [GALACTIC_STATE_KEY]: {
  version: 1, campaigns: { 'first-file': { node: 'future-node', variables: {} } },
} };
assert.equal(narrative.progress(unknownCampaign, 'first-file'), null);
assert.equal(narrative.start(unknownCampaign, 'first-file'), null);
assert.equal(unknownCampaign[GALACTIC_STATE_KEY].campaigns['first-file'].node, 'future-node');


const events = [];
let finish;
const acquire = createExpansionLeases(onlyOne, async (id, { signal }) => {
  events.push(`load:${id}`);
  if (events.length === 1) await new Promise(resolve => { finish = resolve; });
  if (signal.aborted) events.push('cancelled');
  return { value: id, assetBytes: 14000, dispose: () => events.push(`dispose:${id}`) };
});
assert.equal(acquire('world-two'), null);
const failedLoad = createExpansionLeases(onlyOne, async () => { throw new Error('asset failure'); });
const failure = failedLoad('world-one');
const abandoned = failedLoad('world-one');
abandoned.release();
await assert.rejects(failure.ready, /asset failure/);
assert.equal(await abandoned.ready, null);
failure.release();
assert.equal(acquire('world-four'), null);
assert.deepEqual(events, []);
const a = acquire('world-one');
const b = acquire('world-one');
assert.equal(acquire('world-spare'), null);
await Promise.resolve();
a.release();
b.release();
b.release();
assert.equal(acquire('world-one'), null);
finish();
assert.deepEqual(await Promise.all([a.ready, b.ready]), [null, null]);
assert.deepEqual(events, ['load:world-one', 'cancelled', 'dispose:world-one']);
const c = acquire('world-spare');
const d = acquire('world-spare');
assert.deepEqual(await Promise.all([c.ready, d.ready]), ['world-spare', 'world-spare']);
c.release();
assert.equal(events.filter(e => e === 'dispose:world-spare').length, 0);
d.release();
assert.equal(events.filter(e => e === 'dispose:world-spare').length, 1);
// Pack byte capacity is aggregate, shared acquisitions charge only once,
// and an independently enabled pack cannot consume another pack's budget.
const byteRegistry = createExpansionRegistry([
  manifest('one', { planets: ['world-one', 'world-spare'], budgets: { assetBytes: 100, residentWorlds: 2, eventsPerTick: 1 } }),
  manifest('two', { planets: ['world-two'], budgets: { assetBytes: 100, residentWorlds: 1, eventsPerTick: 1 } }),
], policy);
const disposed = [];
const byteAcquire = createExpansionLeases(byteRegistry, id => ({
  value: id, assetBytes: 60, dispose: () => disposed.push(id),
}));
const byteA = byteAcquire('world-one'), byteShared = byteAcquire('world-one');
assert.deepEqual(await Promise.all([byteA.ready, byteShared.ready]), ['world-one', 'world-one']);
const over = byteAcquire('world-spare');
await assert.rejects(over.ready, /asset-byte budget/);
assert.deepEqual(disposed, ['world-spare']);
over.release();
const otherPack = byteAcquire('world-two');
assert.equal(await otherPack.ready, 'world-two');
byteA.release();
assert.deepEqual(disposed, ['world-spare']);
byteShared.release();
const retry = byteAcquire('world-spare');
assert.equal(await retry.ready, 'world-spare');
retry.release();
otherPack.release();
assert.deepEqual(disposed, ['world-spare', 'world-one', 'world-spare', 'world-two']);
let unmeasuredDisposals = 0;
const unmeasuredAcquire = createExpansionLeases(byteRegistry, () => ({
  value: {}, dispose: () => unmeasuredDisposals++,
}));
await assert.rejects(unmeasuredAcquire('world-one').ready, /unmeasured/);
assert.equal(unmeasuredDisposals, 1);
const invalidByteAcquire = createExpansionLeases(byteRegistry, () => ({
  value: {}, assetBytes: 1n, dispose: () => unmeasuredDisposals++,
}));
await assert.rejects(invalidByteAcquire('world-one').ready, /unmeasured/);
assert.equal(unmeasuredDisposals, 2);


const versioned = createExpansionRegistry([
  manifest('one', { save: { version: 2, rollbackFloor: 1, migrations: ['new-receipt'] } }),
], policy);
const oldState = { version: 1, data: { receipt: false } };
assert.equal(migrateExpansionState(versioned, 'one', oldState), null);
const newState = migrateExpansionState(versioned, 'one', oldState, {
  'new-receipt': data => { data.receipt = { public: data.receipt }; return data; },
});
assert.deepEqual(newState, { version: 2, data: { receipt: { public: false } } });
assert.equal(oldState.data.receipt, false);
assert.equal(migrateExpansionState(onlyOne, 'one', newState), null);
assert.equal(migrateExpansionState(versioned, 'one', oldState, {
  'new-receipt': data => { data.receipt = true; throw new Error('failed migration'); },
}), null);
assert.equal(oldState.data.receipt, false);
assert.equal(migrateExpansionState(versioned, 'one', oldState, {
  'new-receipt': () => ({ nonserializable: new Map() }),
}), null);
assert.deepEqual(migrateExpansionState(versioned, 'one', newState), newState);


// Dormant pack-state fixture: two packs share a normal Format-2 save envelope
// but are independently installed, updated, migrated, and rolled back.
const packStateRegistry = createExpansionRegistry([
  manifest('one', { save: { version: 2, rollbackFloor: 1, migrations: ['new-receipt'] } }),
  manifest('two'),
], policy);
const store = createExpansionStateStore(packStateRegistry);
const offlineStore = createExpansionStateStore(dormant);
const oneStore = createExpansionStateStore(createExpansionRegistry([manifest('one', {
  save: { version: 2, rollbackFloor: 1, migrations: ['new-receipt'] },
})], policy));
const futurePack = { version: 99, data: { opaque: ['future'] }, metadata: 'preserve' };
const frozenFlags = copyManifest({
  ...baseFlags,
  [GALACTIC_PACK_STATE_KEY]: {
    version: 1, envelopeMetadata: 'keep',
    packs: { one: oldState, two: futurePack, 'unknown-pack': futurePack },
  },
});
assert.equal(store.read(frozenFlags, 'one').status, 'unsupported');
assert.equal(store.read(frozenFlags, 'two').status, 'unsupported');
assert.equal(offlineStore.read(frozenFlags, 'one').status, 'unavailable');
assert.equal(oneStore.read(frozenFlags, 'two').status, 'unavailable');
let callbackCount = 0;
const update = value => { callbackCount++; value.receipt.public = true; return value; };
assert.equal(offlineStore.transact(frozenFlags, 'one', update, { initial: {} }), null);
assert.equal(store.transact(frozenFlags, 'two', update, { initial: {} }), null);
assert.equal(store.transact(frozenFlags, 'one', update, { initial: {} }), null);
assert.equal(callbackCount, 0);
const adapters = { 'new-receipt': data => ({ receipt: { public: data.receipt } }) };
const dryRun = store.read(frozenFlags, 'one', adapters);
assert.deepEqual(dryRun, { status: 'ready', version: 2, data: { receipt: { public: false } } });
dryRun.data.receipt.public = true;
assert.equal(store.read(frozenFlags, 'one', adapters).data.receipt.public, false);
assert.equal(store.transact(frozenFlags, 'one', () => ({ cyclic: new Map() }), { adapters }), null);
assert.equal(store.transact(frozenFlags, 'one', data => { data.receipt.public = true; throw Error('abandon'); }, { adapters }), null);
const updated = store.transact(frozenFlags, 'one', update, { adapters });
assert.equal(callbackCount, 1);
assert.deepEqual(updated[GALACTIC_PACK_STATE_KEY].packs.one, { version: 2, data: { receipt: { public: true } } });
assert.deepEqual(updated[GALACTIC_PACK_STATE_KEY].packs.two, futurePack);
assert.deepEqual(updated[GALACTIC_PACK_STATE_KEY].packs['unknown-pack'], futurePack);
assert.equal(updated[GALACTIC_PACK_STATE_KEY].envelopeMetadata, 'keep');
assert.deepEqual(updated.convergence, baseFlags.convergence);
assert.deepEqual(frozenFlags[GALACTIC_PACK_STATE_KEY].packs.one, oldState);
const packRoundtrip = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 0, flags: updated })), {});
assert.deepEqual(packRoundtrip.flags[GALACTIC_PACK_STATE_KEY], updated[GALACTIC_PACK_STATE_KEY]);
assert.equal(offlineStore.read(packRoundtrip.flags, 'one').status, 'unavailable');
assert.equal(oneStore.read(packRoundtrip.flags, 'one').data.receipt.public, true);
// An older pack cannot overwrite newer progress, even with an explicit seed.
assert.equal(createExpansionStateStore(both).transact(packRoundtrip.flags, 'one', update, { initial: {} }), null);
assert.deepEqual(store.read(baseFlags, 'one'), { status: 'missing' });
assert.equal(store.transact(baseFlags, 'one', update), null);
const freshPack = store.transact(baseFlags, 'two', data => ({ count: data.count + 1 }), { initial: { count: 0 } });
assert.deepEqual(freshPack[GALACTIC_PACK_STATE_KEY].packs.two, { version: 1, data: { count: 1 } });
assert.equal(baseFlags[GALACTIC_PACK_STATE_KEY], undefined);
const futureEnvelope = { ...baseFlags, [GALACTIC_PACK_STATE_KEY]: { version: 99, packs: {} } };
assert.equal(store.transact(futureEnvelope, 'one', update, { initial: {} }), null);
assert.equal(futureEnvelope[GALACTIC_PACK_STATE_KEY].version, 99);

const processEvents = createGalacticEvents([
  { id: 'first-market', at: 1, pack: 'one', region: 'starter', kind: 'commerce' },
  { id: 'survey-window', at: 2, pack: 'one', region: 'starter', kind: 'science' },
  { id: 'other-window', at: 0, pack: 'two', region: 'starter', kind: 'science' },
], onlyOne, activeMap, 1);
assert.deepEqual(processEvents(baseFlags, [], 9), { flags: baseFlags, events: [] });
const firstTick = processEvents(baseFlags, ['starter'], 9);
assert.deepEqual(firstTick.events.map(e => e.id), ['first-market']);
const secondTick = processEvents(firstTick.flags, ['starter', 'starter'], 9);
assert.deepEqual(secondTick.events.map(e => e.id), ['survey-window']);
assert.deepEqual(processEvents(secondTick.flags, ['starter'], 9).events, []);
// No production module may pull the dormant code into the normal module
// graph before an authorized integration changes this contract. The content
// contracts (docs/MODULAR_CONTENT_ARCHITECTURE.md) are dormant in the same way.
const js = new URL('../js/', import.meta.url);
for (const file of await readdir(js)) {
  if (!file.endsWith('.js') || /^(?:galactic-(?:events|expansions|geography|narrative|travel|world-packages)|content-(?:contracts|character))\.js$/.test(file)) continue;
  const code = await readFile(new URL(file, js), 'utf8');
  assert.doesNotMatch(code, /['"][^'"]*(?:galactic-(?:events|expansions|geography|narrative|travel|world-packages)|content-(?:contracts|character))\.js['"]/, file);
}
console.log('50 synthetic worlds, 10 regions, independent release gates, branching and Format-2 save continuity, skip recovery, and lazy lease disposal passed.');
