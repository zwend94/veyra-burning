// The character rows live in their own manifest. Checks the generated files, how
// the shard joins the catalogue, retry, room for more, and real model leases.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ASSET_LIMITS, createAssetLibrary } from '../js/asset-library.js';
import { ASSET_QUALITY, compatibleQualityAsset, qualityAssetId } from '../js/asset-quality.js';
import { manifestFiles, readManifests, readShard } from '../tools/asset-manifests.mjs';
import { rows as characters } from '../tools/registry/characters.mjs';

const base = readShard('manifest.json').assets, shard = readShard('manifest-characters.json').assets, ids = Object.keys(characters);
assert.deepEqual(manifestFiles(), ['manifest.json', 'manifest-characters.json', 'manifest-forge-detail.json', 'manifest-kenney-nature.json', 'manifest-wall-fittings.json', 'manifest-workshop-props.json', 'manifest-ground-vehicles.json', 'manifest-settlement-craft.json']);
assert.deepEqual(shard.map(a => a.id), ids, 'every character row is in the shard, in order');
assert.ok(!base.some(a => ids.includes(a.id)), 'and none is in the base manifest');
const detail = readShard('manifest-forge-detail.json').assets;
const props = readShard('manifest-workshop-props.json').assets;
assert.equal(readManifests().assets.length, base.length + shard.length + detail.length + props.length + readShard('manifest-wall-fittings.json').assets.length + readShard('manifest-ground-vehicles.json').assets.length + readShard('manifest-settlement-craft.json').assets.length + readShard('manifest-kenney-nature.json').assets.length);
assert.ok(props.every(a => !a.variantOf || props.some(b => b.id === a.variantOf)), 'prop tiers stay in the prop catalogue');
assert.ok(detail.every(a => a.variantOf && base.some(b => b.id === a.variantOf)), 'every detail row stands in for a base model');
for (const rows of [base, shard]) assert.ok(rows.length <= ASSET_LIMITS.registry);
for (const a of shard.filter(a => a.variantOf)) {
 const originals = a.variantOf === 'market-vendor' ? base : shard;
 assert.ok(compatibleQualityAsset(originals.find(b => b.id === a.variantOf), a), a.id + ' pairs with its canonical base');
}
assert.deepEqual(shard.filter(a => a.variantOf && base.some(b => b.id === a.variantOf)).map(a => a.id),['market-vendor-medium','market-vendor-high'],'only the approved rigid vendor family crosses shards');

const root = new URL('https://fixture.invalid/'), json = assets => new Response(JSON.stringify({ version: 1, assets }));
const make = (rows = base) => createAssetLibrary({ root, budget: { bytes: 24 << 20, triangles: 400000 }, fetcher: async url => url.pathname === '/assets/manifest.json' ? json(rows)
  : new Response(await readFile(new URL('..' + url.pathname, import.meta.url))) });

// Before the shard arrives a character is unknown; afterwards both lists resolve.
const lib = make();
await assert.rejects(lib.get('odessa'), /unknown/);
await lib.addShard(shard);
assert.equal((await lib.listing()).length, base.length + shard.length);
await assert.rejects(lib.addShard(shard), /asset id/, 'a repeat is refused');
assert.equal((await lib.listing()).length, base.length + shard.length, 'and changes nothing');
const prop = await lib.get('witness-terminal'); prop.release();
// The exact archive binaries remain unchanged. Witness terminals remain held;
// only the rigid vendor has an approved bounded native quality relationship.
const held=[
 ['witness-terminal-medium','witness-terminal','18b82ecb103fbbff91cab00d4fb807519b119ac779ff00133f95e0e341ec0020',252,2],
 ['witness-terminal-high','witness-terminal','d5abdd3566e0ea88cff58042c522e251bf419a5a77d46e44130c524403636d56',540,2],
 ['market-vendor-medium','market-vendor','f59b3af1ac29ed4984c13e0c2415a379b99ad75ccaa65afe2817e26e7b2f7be4',4404,9],
 ['market-vendor-high','market-vendor','431f4fae7ac8ff9efaf385856e0f832774c399beebff568471395caebaaec58a',5348,9],
];
for(const [id,canonical,sha256,triangles,draws] of held){
 const rows=await lib.listing(),row=rows.find(a=>a.id===id),original=rows.find(a=>a.id===canonical);
 assert.equal(row.sha256,sha256);assert.equal(row.license,'Apache-2.0');
 assert.equal(row.triangles,triangles);assert.equal(row.draws,draws);
 for(const key of ['boundsM','dimensionsM','collision','animations'])assert.deepEqual(row[key],original[key],id+' '+key);
 if(canonical==='market-vendor'){
   assert.equal(row.variantOf,canonical);assert.ok(compatibleQualityAsset(original,row));
   assert.equal(qualityAssetId(canonical,0,0),canonical);
   assert.equal(qualityAssetId(canonical,row.qualityTier,0),id);
   assert.equal(qualityAssetId(canonical,3,0),'market-vendor-high');
 }else{
   assert.equal(row.variantOf,undefined,'not an active variant relationship');
   assert.equal(ASSET_QUALITY[canonical],undefined);
   for(let q=0;q<4;q++)assert.equal(qualityAssetId(canonical,q,0),canonical);
 }
 const candidate=await lib.get(id);assert.equal(candidate.triangles,triangles);assert.equal(candidate.draws,draws);candidate.release();
}

assert.deepEqual(lib.resources(), { gpuBytes: 0, resident: 0, leases: 0 });

// A base manifest filled to its limit still takes the characters, and more after them.
const filler = (n, tag) => Array.from({ length: n }, (_, i) => ({ ...base[0], id: `${tag}-${i}`, path: `assets/props/${tag}-${i}.glb` }));
const full = make([...base, ...filler(ASSET_LIMITS.registry - base.length, 'fill')]);
await Promise.all([full.addShard(shard), full.addShard(filler(200, 'pack'))]);
assert.equal((await full.listing()).length, ASSET_LIMITS.registry + shard.length + 200);
await assert.rejects(full.addShard(filler(ASSET_LIMITS.registry + 1, 'big')), /shard limit/, 'the per-file limit still holds');

// Everyone waits on one download; a failure is not remembered.
const { characterManifest } = await import('../js/character-shard.js');
const descriptor = readShard('manifest.json').shards[0];
const raw = await readFile(new URL('../assets/manifest-characters.json', import.meta.url));
const stale = Buffer.from(raw);
stale[stale.length - 1] = 32; // Same size and same parsed rows, but different bytes.
const oversized = Buffer.concat([raw, Buffer.alloc(ASSET_LIMITS.manifestBytes, 32)]);
let mode = 'offline';
const requests = [], live = make();
const io = {
  describe: async () => descriptor,
  add: rows => live.addShard(rows),
  fetcher: async (url, options) => {
    assert.ok(url.pathname.endsWith('/assets/manifest-characters.json'));
    assert.equal(url.searchParams.get('sha256'), descriptor.sha256);
    requests.push(options.cache);
    if (mode === 'offline') throw Error('offline');
    if (mode === 'large') return new Response(oversized);
    return new Response(options.cache === 'reload' ? raw : stale);
  },
};
await assert.rejects(characterManifest(io), /offline/);
mode = 'large';
await assert.rejects(characterManifest(io), /manifest size mismatch/);
assert.ok(!(await live.listing()).some(a => a.id === 'odessa'));
mode = 'stale';
await Promise.all([characterManifest(io), characterManifest(io), characterManifest(io)]);
assert.deepEqual(requests, ['default', 'default', 'reload', 'default', 'reload']);
assert.ok((await live.listing()).some(a => a.id === 'odessa-ultra'));
console.log(`ok asset shard: ${base.length} base and ${shard.length} character rows, limit ${ASSET_LIMITS.registry} each`);
