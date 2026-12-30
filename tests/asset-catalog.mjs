// Package-scoped catalogs and manifest shards over the real validated loader.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
globalThis.matchMedia = () => ({ matches: false });
const { createAssetCatalog, canonicalAssetId } = await import('../js/asset-catalog.js');
const { createAssetLibrary, mergeManifestShard, acquireRegional, ASSET_LIMITS } = await import('../js/asset-library.js');
const { KHARUUN_VARIANTS } = await import('../js/regional-asset-variants.js');

const root = new URL('../', import.meta.url);
const fetcher = async url => new Response(await readFile(new URL(url.pathname, url)));
const library = createAssetLibrary({ root, fetcher, budget: { bytes: 8 * 1024 * 1024, triangles: 150000 } });
const empty = () => assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 });
const io = { acquire: library.get, manifest: library.listing };

const packages = [
  { id: 'common', assets: ['table-set'] },
  { id: 'town', assets: ['kharuun-hab'], depends: ['common'] },
  { id: 'other', assets: ['cargo-crate'] },
];
assert.throws(() => createAssetCatalog([{ id: 'a', depends: ['b'] }]), /Missing package/);
assert.throws(() => createAssetCatalog([{ id: 'a', depends: ['b'] }, { id: 'b', depends: ['a'] }]), /Cyclic package/);
assert.throws(() => createAssetCatalog([{ id: 'a' }, { id: 'a' }]), /duplicate package/);
assert.throws(() => createAssetCatalog([{ id: 'a', assets: ['table-set'] }, { id: 'b', assets: ['table-set'] }]), /owned twice/);
const catalog = createAssetCatalog(packages, io);
assert.throws(() => catalog.open('nowhere'), /Unknown package/);
assert.equal(canonicalAssetId('table-set-high'), 'table-set');
assert.equal(canonicalAssetId(KHARUUN_VARIANTS['kharuun-hab']), 'kharuun-hab');

for (let cycle = 0; cycle < 10; cycle++) {
  const town = catalog.open('town');
  const a = await town.acquire('kharuun-hab'), b = await town.acquire('kharuun-hab');
  await town.acquire('table-set-high'); // a dependency's quality tier
  await assert.rejects(town.acquire('cargo-crate'), /outside package town/);
  await assert.rejects(town.acquire('not-a-model'), /outside package town/);
  assert.deepEqual(town.usage(), { leases: 3, bytes: town.usage().bytes, assets: ['kharuun-hab', 'table-set-high'] });
  assert.equal(town.usage().bytes, library.usage().bytes);
  a.release(); a.release();
  assert.equal(town.usage().leases, 2);
  assert.ok(b.scene);
  town.close(); town.close();
  assert.deepEqual(town.usage(), { leases: 0, bytes: 0, assets: [] });
  await assert.rejects(town.acquire('kharuun-hab'), /outside package/);
  empty();
}
// A regional finish composes with the scoped lease.
const town = catalog.open('town');
const regional = acquireRegional(KHARUUN_VARIANTS, town.acquire, { listing: library.listing });
assert.equal((await regional('kharuun-hab')).variant.id, KHARUUN_VARIANTS['kharuun-hab']);
town.close(); empty();

// A failed load leaves nothing behind.
const broken = createAssetCatalog(packages, { ...io, acquire: () => Promise.reject(Error('offline')) }).open('town');
await assert.rejects(broken.acquire('kharuun-hab'), /offline/);
assert.equal(broken.usage().leases, 0);
broken.close();

// Cancellation in mid-load: a pending request is aborted, and a loader that
// ignores the signal has its late lease released.
for (let cycle = 0; cycle < 10; cycle++) {
  const controller = new AbortController();
  const handle = catalog.open('town', { signal: controller.signal });
  const pending = handle.acquire('kharuun-hab');
  if (cycle % 2) controller.abort(); else handle.close();
  await assert.rejects(pending, { name: 'AbortError' });
  await new Promise(resolve => setTimeout(resolve, 0));
  empty();
}
let finish, entered;
const gate = new Promise(resolve => { finish = resolve; }), started = new Promise(resolve => { entered = resolve; });
const slow = createAssetCatalog(packages, { ...io, acquire: async id => { const lease = await library.get(id); entered(); await gate; return lease; } }).open('town');
const late = slow.acquire('kharuun-hab');
await started; slow.close(); finish();
await assert.rejects(late, { name: 'AbortError' });
empty();
const aborted = new AbortController(); aborted.abort();
await assert.rejects(catalog.open('town', { signal: aborted.signal }).acquire('kharuun-hab'), /outside package/);

// Manifest shards: bounded, collision-free, and leasable once added.
const rows = await library.listing();
const source = rows.find(row => row.id === 'cargo-crate');
const shard = [{ ...source, id: 'fixture-crate' }];
assert.equal(mergeManifestShard(rows, shard).length, rows.length + 1);
assert.throws(() => mergeManifestShard(rows, [source]), /manifest asset id/);
assert.throws(() => mergeManifestShard([], [shard[0], shard[0]]), /manifest asset id/);
assert.throws(() => mergeManifestShard([], Array.from({ length: ASSET_LIMITS.registry + 1 }, (_, i) => ({ id: 'row-' + i }))), /shard limit/);
await assert.rejects(library.addShard([source]), /manifest asset id/);
await library.addShard(shard);
await assert.rejects(library.addShard(shard), /manifest asset id/);
assert.equal((await library.listing()).length, rows.length + 1);
const pack = createAssetCatalog([{ id: 'fixture', assets: ['fixture-crate'] }], io).open('fixture');
assert.ok((await pack.acquire('fixture-crate')).scene);
pack.close(); empty();
// The registry cap is per shard, not the combined metadata catalogue. Keep
// actual model loads lazy and the scope/lease budgets unchanged across packs.
const before = await library.listing();
const makeShard = name => Array.from({ length: 130 }, (_, i) => ({ ...source, id: `${name}-${i}` }));
const aRows = makeShard('pack-a'), bRows = makeShard('pack-b'), cRows = makeShard('pack-c');
await Promise.all([library.addShard(aRows), library.addShard(bRows)]);
assert.equal((await library.listing()).length, before.length + 260);
await library.addShard(cRows);
const combined = await library.listing();
assert.equal(combined.length, before.length + 390);
assert.equal(new Set(combined.map(row => row.id)).size, combined.length);
assert.deepEqual(combined.slice(0, before.length), before);
assert.equal(library.usage().bytes, 0);
empty();
// The published rows are snapshots, not references to caller-owned metadata.
aRows[0].id = 'mutated-input';
assert.ok(combined.some(row => row.id === 'pack-a-0'));
assert.ok(!(await library.listing()).some(row => row.id === 'mutated-input'));
const combinedCatalog = createAssetCatalog([
  { id: 'pack-a', assets: ['pack-a-0'] },
  { id: 'pack-b', assets: ['pack-b-0'] },
  { id: 'pack-c', assets: ['pack-c-0'] },
], io);
const packA = combinedCatalog.open('pack-a'), packB = combinedCatalog.open('pack-b'), packC = combinedCatalog.open('pack-c');
const modelA = await packA.acquire('pack-a-0');
await packB.acquire('pack-b-0');
await assert.rejects(packA.acquire('pack-c-0'), /outside package pack-a/);
const resident = library.resources(), usage = library.usage();
// Failed submissions are transactional, even when a duplicate is late in a
// shard or in another simultaneously registered shard and a model is leased.
await assert.rejects(library.addShard([{ ...source, id: 'not-published' }, { ...source, id: 'pack-b-0' }]), /manifest asset id/);
await assert.rejects(library.addShard([{ ...source, id: source.id }]), /manifest asset id/);
await assert.rejects(library.addShard([{ ...source, id: 'same-shard' }, { ...source, id: 'same-shard' }]), /manifest asset id/);
await assert.rejects(library.addShard(Array.from({ length: ASSET_LIMITS.registry + 1 }, (_, i) => ({ id: 'oversize-' + i }))), /manifest shard limit/);
await assert.rejects(library.addShard([{ id: 'oversize-bytes', metadata: 'é'.repeat(ASSET_LIMITS.manifestBytes / 2) }]), /manifest shard limit/);
assert.deepEqual(await library.listing(), combined);
assert.deepEqual(library.resources(), resident);
assert.deepEqual(library.usage(), usage);
assert.ok(modelA.scene);
const contested = [{ ...source, id: 'contested' }];
const results = await Promise.allSettled([library.addShard(contested), library.addShard(contested)]);
assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
assert.match(results.find(result => result.status === 'rejected').reason.message, /manifest asset id/);
assert.equal((await library.listing()).length, combined.length + 1);
const modelC = await packC.acquire('pack-c-0');
assert.ok(modelC.scene);
assert.equal(library.resources().resident, 3);
packB.close();
assert.equal(library.resources().resident, 2);
assert.equal(library.resources().leases, 2);
assert.equal(library.resources().gpuBytes, resident.gpuBytes);
assert.equal(library.usage().bytes, usage.bytes);
assert.ok(modelA.scene && modelC.scene);
packA.close(); packC.close();
assert.deepEqual(library.usage(), { bytes: 0, triangles: 0, loading: 0, queued: 0 });
empty();
console.log('asset catalogs: scoped declarations, dependencies, ten open/close cycles, cancellation, late release and manifest shards (390+ unique added rows, transactional rejection and lease isolation)');
