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
console.log('asset catalogs: scoped declarations, dependencies, ten open/close cycles, cancellation, late release and manifest shards');
