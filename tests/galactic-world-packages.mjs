import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createExpansionRegistry, createExpansionStateStore } from '../js/galactic-expansions.js';
import { createExpansionWorldPackages } from '../js/galactic-world-packages.js';
import { createAssetLibrary } from '../js/asset-library.js';
import { prepareZone, registerPlanet, registerZoneRuntime, surfaceFor } from '../js/universe.js';

const root = new URL('../', import.meta.url);
const library = createAssetLibrary({ root, fetcher: async url => new Response(await readFile(new URL(url.pathname, url))) });
// A world registration is usable for charts before any of its code is loaded.
let imports = 0, mounts = 0, retires = 0, fail = true;
const lifecycle = registerZoneRuntime('native-test-zone', async () => {
  imports++;
  if (fail) throw Error('fixture fetch failure');
  return { load() { mounts++; }, unload() { retires++; } };
});
registerPlanet({ zone: 'native-test-zone', name: 'Native fixture', ...lifecycle });
assert.equal(surfaceFor('native-test-zone').name, 'Native fixture');
assert.equal(imports, 0);
assert.throws(lifecycle.load, /not prepared/);
const first = prepareZone('native-test-zone');
assert.equal(prepareZone('native-test-zone'), first);
await assert.rejects(first, /fetch failure/);
assert.equal(mounts, 0);
fail = false;
await prepareZone('native-test-zone');
assert.equal(imports, 2);
for (let cycle = 0; cycle < 10; cycle++) {
  assert.equal(prepareZone('native-test-zone'), null);
  lifecycle.load();
  lifecycle.load();
  lifecycle.unload();
  lifecycle.unload();
}
assert.equal(mounts, 10);
assert.equal(retires, 10);

const world = 'fixture-landing', pack = 'fixture-pack';
const range = { min: '1.0.0', before: '2.0.0' };
const manifest = {
  id: pack, version: '1.0.0', status: 'released', release: { flag: 'test-world', discoverable: false },
  engine: range, required: [], optional: [], systems: [{ id: 'world-api', range }],
  chronology: { era: 'test', start: 0, end: 0 }, save: { version: 1, rollbackFloor: 1, migrations: [] },
  budgets: { assetBytes: 28000, residentWorlds: 1, eventsPerTick: 1 },
  assets: ['relief-shuttle-high'], planets: [world], campaigns: [], characters: [], resources: [], hooks: [], tests: ['world-lifecycle'],
};
const policy = { enabled: true, enabledFlags: ['test-world'], accessible: [pack], approvedAssets: ['relief-shuttle-high'], engineVersion: '1.0.0', systems: { 'world-api': '1.0.0' } };
const io = { acquireAsset: library.get };
async function loadModule() {
  imports++;
  return import('./fixtures/galactic-world.mjs');
}
const dormant = createExpansionRegistry([manifest]);
assert.equal(createExpansionWorldPackages(dormant, { [world]: loadModule }, io)(world), null);
assert.equal(imports, 2);
const registry = createExpansionRegistry([manifest], policy);
const acquire = createExpansionWorldPackages(registry, { [world]: loadModule }, io);
const state = createExpansionStateStore(registry);
const flags = state.transact({ story: 3 }, pack, s => ({ visits: s.visits + 1 }), { initial: { visits: 0 } });
assert.equal(state.read(flags, pack).data.visits, 1);
assert.equal(createExpansionStateStore(dormant).read(flags, pack).status, 'unavailable');
assert.equal(flags.story, 3);
for (let cycle = 0; cycle < 12; cycle++) {
  const a = acquire(world), b = acquire(world);
  assert.equal(await a.ready, await b.ready);
  const { orbit } = await b.ready;
  assert.equal(orbit.children.length, 1);
  a.release();
  assert.ok(library.usage().bytes > 0);
  b.release();
  assert.equal(orbit.children.length, 0);
  assert.deepEqual(library.usage(), { bytes: 0, triangles: 0, loading: 0, queued: 0 });
  assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 });
}
const refused = createExpansionRegistry([{ ...manifest, budgets: { ...manifest.budgets, assetBytes: 24 } }], policy);
const oversized = createExpansionWorldPackages(refused, { [world]: loadModule }, io)(world);
await assert.rejects(oversized.ready, /asset-byte budget/);
oversized.release();
assert.equal(library.usage().bytes, 0);

let unblock, entered;
const started = new Promise(resolve => { entered = resolve; });
const abandoned = createExpansionWorldPackages(registry, { [world]: async () => {
  entered();
  await new Promise(resolve => { unblock = resolve; });
  return { loadWorld() { assert.fail('abandoned world ran its mount code'); } };
}}, io)(world);
await started;
abandoned.release();
unblock();
assert.equal(await abandoned.ready, null);
assert.equal(library.resources().resident, 0);
console.log('world packages: metadata-only registration, retry, 10 native mounts, dormant expansion, 12 shared expansion leases, Format-2 isolation, budget refusal and late import cancellation');

// Scale the adapter contract, not the fictional universe: fifty independent
// manifests and importer functions all use the same real native GLB fixture.
// Registration must not import any of them. Each enabled fixture owns its
// actual lease and save record, and no previous world survives its exit.
{
  const manifests = Array.from({length:50}, (_,i) => ({
    ...manifest, id:'package-fixture-'+i, planets:['world-fixture-'+i],
    release:{...manifest.release,flag:'fixture-release-'+i},
  }));
  const importCount = new Map();
  const importers = Object.fromEntries(manifests.map(row => [row.planets[0], async () => {
    const id = row.planets[0];
    importCount.set(id,(importCount.get(id)??0)+1);
    return import('./fixtures/galactic-world.mjs');
  }]));
  const blocked = createExpansionWorldPackages(createExpansionRegistry(manifests), importers, io);
  for (const row of manifests) assert.equal(blocked(row.planets[0]), null);
  assert.equal(importCount.size,0,'dormant catalogue registrations import no packages');
  const enabled = createExpansionRegistry(manifests,{...policy,accessible:manifests.map(row=>row.id),enabledFlags:manifests.map(row=>row.release.flag)});
  const mounts = createExpansionWorldPackages(enabled,importers,io);
  const save = createExpansionStateStore(enabled);
  let scoped = {story:3};
  for (const row of manifests) {
    const name = row.planets[0], lease = mounts(name);
    const {orbit,surface} = await lease.ready;
    assert.equal(orbit.name,name+':orbit');
    assert.equal(surface.name,name+':surface');
    assert.equal(orbit.children.length,1);
    assert.equal(library.resources().resident,1);
    scoped = save.transact(scoped,row.id,s=>({visits:s.visits+1}),{initial:{visits:0}});
    lease.release();
    assert.equal(orbit.children.length,0);
    assert.deepEqual(library.usage(),{bytes:0,triangles:0,loading:0,queued:0});
    assert.deepEqual(library.resources(),{gpuBytes:0,resident:0,leases:0});
  }
  assert.equal(importCount.size,50);
  assert.ok([...importCount.values()].every(count=>count===1));
  assert.equal(scoped.story,3);
  for (const row of manifests) assert.equal(save.read(scoped,row.id).data.visits,1);
  console.log('50 independently scoped synthetic package mounts: zero dormant imports, one real GLB lease per visit, isolated saves, complete eviction');
}
