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

// Dynamic details use the same pack budget after ready. Exact fake lease bytes
// make coordination/abort races deterministic; the existing real-GLB fixtures
// above still exercise actual library mount, GPU estimate and final disposal.
{
  const owner='detail-pack', other='other-detail-pack', first='detail-world-a', second='detail-world-b', third='detail-world-c';
  const common=['detail-base','detail-large','detail-a','detail-b','detail-late'];
  const rows=[{...manifest,id:owner,assets:common,planets:[first,second], release:{flag:'detail-release',discoverable:false},budgets:{assetBytes:10,residentWorlds:2,eventsPerTick:1}},
    {...manifest,id:other,assets:['detail-base','detail-a','detail-foreign'],planets:[third],release:{flag:'other-detail-release',discoverable:false},budgets:{assetBytes:4,residentWorlds:1,eventsPerTick:1}}];
  const enabled={...policy,enabledFlags:rows.map(r=>r.release.flag),accessible:rows.map(r=>r.id),approvedAssets:[...new Set(rows.flatMap(r=>r.assets))]};
  const size={'detail-base':4,'detail-large':20,'detail-a':6,'detail-b':6,'detail-late':6,'detail-foreign':1};
  const active=new Set(), requests=[], deferred=[];let mounts=0, failMount=false;
  const acquireAsset=async(id,options)=>{
    requests.push({id,options});if(id==='detail-late')await new Promise(resolve=>deferred.push(resolve));
    const token={id};active.add(token);return {bytes:size[id],release(){assert.ok(active.delete(token),'the exact provider lease releases only once');}};
  };
  const importer=async()=>({loadWorld:async({acquire})=>{
    mounts++;const base=await acquire('detail-base');if(failMount)throw Error('fixture mount failed');
    return {value:{detail:acquire},dispose(){base.release();}};
  }});
  const imports=Object.fromEntries([first,second,third].map(id=>[id,importer]));
  const dormant= createExpansionWorldPackages(createExpansionRegistry(rows),imports,{acquireAsset});
  assert.equal(dormant(first),null);assert.equal(mounts,0);
  const open=createExpansionWorldPackages(createExpansionRegistry(rows,enabled),imports,{acquireAsset});
  failMount=true;const failing=open(first);await assert.rejects(failing.ready,/fixture mount failed/);failing.release();assert.equal(active.size,0);
  failMount=false;const a=open(first), aShare=open(first), b=open(second), c=open(third);
  const [A,AS,B,C]=await Promise.all([a.ready,aShare.ready,b.ready,c.ready]);assert.equal(A,AS);assert.equal(active.size,3);
  await assert.rejects(A.detail('detail-large'),/asset-byte budget/);assert.equal(active.size,3,'20 extra bytes cannot cross 10-byte budget');
  const stopped=new AbortController();stopped.abort();const prior=requests.length;
  await assert.rejects(A.detail('detail-late',{signal:stopped.signal}),{name:'AbortError'});assert.equal(requests.length,prior,'already aborted request never reaches provider');
  await assert.rejects(A.detail('detail-foreign'),/outside world package/);assert.equal(requests.length,prior,'foreign pack cannot supply unapproved assets');
  // Same owner, two concurrent worlds with a shared baseline and simultaneous
  // distinct six-byte details. The second settled unique reservation must fail.
  const race=await Promise.allSettled([A.detail('detail-a',{quality:'fixture'}),B.detail('detail-b')]);
  assert.equal(race.filter(r=>r.status==='fulfilled').length,1);assert.equal(race.filter(r=>r.status==='rejected').length,1);
  assert.match(race.find(r=>r.status==='rejected').reason.message,/asset-byte budget/);
  assert.equal(requests.find(r=>r.id==='detail-a').options.quality,'fixture','caller options are preserved');
  const winner=race[0].status==='fulfilled'?'detail-a':'detail-b', loser=winner==='detail-a'?'detail-b':'detail-a';
  const same=await B.detail(winner), duplicate=await A.detail(winner);
  assert.equal(active.size,6,'same asset ID shares one owner capacity reservation, not provider leases');
  size[winner]=5;await assert.rejects(B.detail(winner),/asset-byte budget/);size[winner]=6;
  assert.equal(active.size,6,'a conflicting byte measurement for a live ID cannot leverage its prior reservation');
  await assert.rejects(C.detail('detail-a'),/asset-byte budget/,'another owner has its own budget even for a shared ID');
  race.find(r=>r.status==='fulfilled').value.release();duplicate.release();
  await assert.rejects(A.detail(loser),/asset-byte budget/,'one remaining same-ID lease retains the owner reservation');
  same.release();const swapped=await A.detail(loser);swapped.release();
  // Cancellation after the provider has begun, with a late provider completion.
  const cancel=new AbortController(), pending=A.detail('detail-late',{signal:cancel.signal});
  await Promise.resolve();assert.equal(deferred.length,1);
  cancel.abort();assert.equal(requests.at(-1).options.signal.aborted,true);deferred.shift()();
  await assert.rejects(pending,{name:'AbortError'});assert.equal(active.size,3);
  // A pending detail that outlives its world loses its request and exact lease.
  const late=B.detail('detail-late');await Promise.resolve();assert.equal(deferred.length,1);
  b.release();assert.equal(requests.at(-1).options.signal.aborted,true);deferred.shift()();
  await assert.rejects(late,{name:'AbortError'});assert.equal(active.size,2);
  a.release();assert.equal(active.size,2,'a shared world remains in use until its final client exits');
  aShare.release();c.release();assert.equal(active.size,0);
  const again=open(first);const reopened=await again.ready;const detail=await reopened.detail('detail-a');detail.release();again.release();assert.equal(active.size,0);
  // Preserve mount preflight over ALL distinct acquired assets even where
  // they were released sequentially before the world returns ready.
  const sequential=async()=>({loadWorld:async({acquire})=>{
    const a=await acquire('detail-a');a.release();const b=await acquire('detail-b');b.release();return {value:{},dispose(){}};
  }});
  const preflight=createExpansionWorldPackages(createExpansionRegistry(rows,enabled),{[first]:sequential},{acquireAsset})(first);
  await assert.rejects(preflight.ready,/asset-byte budget/);preflight.release();assert.equal(active.size,0);
  // Exact originally reported witness: a full ten-byte base and twenty-byte
  // post-ready detail; the prior world wrapper accepted the extra lease.
  size['detail-base']=10;const full=open(first), fullValue=await full.ready;
  await assert.rejects(fullValue.detail('detail-large'),/asset-byte budget/);assert.equal(active.size,1);
  full.release();assert.equal(active.size,0);
  console.log('PASS scoped streaming budget: atomic concurrent owner/world reservations, shared unique identity, no cross-owner leverage, options/abort propagation, late/failed release, conservative mount preflight and retry');
}

// Real existing GLBs: measure actual bytes, reject detail beyond base-only cap,
// then allow the measured combined budget, discard detail and unload everything.
{
  const ids=['relief-shuttle-high','kharuun-hab'];const measured=await Promise.all(ids.map(id=>library.get(id)));
  const bytes=measured.map(q=>q.bytes);for(const lease of measured)lease.release();
  const stream=base=>({ ...manifest, assets:ids, budgets:{...manifest.budgets,assetBytes:base}});
  const streamPolicy={...policy,approvedAssets:ids};
  const importer=async()=>({loadWorld:async({acquire})=>{
    const base=await acquire(ids[0]);return {value:{detail:()=>acquire(ids[1])},dispose(){base.release();}};
  }});
  const mount=cap=>createExpansionWorldPackages(createExpansionRegistry([stream(cap)],streamPolicy),{[world]:importer},io)(world);
  const limited=mount(bytes[0]), l=await limited.ready;await assert.rejects(l.detail(),/asset-byte budget/);assert.equal(library.resources().leases,1);limited.release();
  assert.deepEqual(library.resources(),{gpuBytes:0,resident:0,leases:0});
  const enough=mount(bytes[0]+bytes[1]), e=await enough.ready, detail=await e.detail();assert.equal(library.resources().leases,2);detail.release();assert.equal(library.resources().leases,1);
  enough.release();assert.deepEqual(library.resources(),{gpuBytes:0,resident:0,leases:0});assert.deepEqual(library.usage(),{bytes:0,triangles:0,loading:0,queued:0});
  console.log('PASS real GLB detail budget and eviction:',bytes.join(' + '),'bytes');
}
