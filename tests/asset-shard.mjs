// The character rows live in their own manifest. Checks the generated files, how
// the shard joins the catalogue, retry, room for more, and real model leases.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ASSET_LIMITS, createAssetLibrary } from '../js/asset-library.js';
import { compatibleQualityAsset } from '../js/asset-quality.js';
import { manifestFiles, readManifests, readShard } from '../tools/asset-manifests.mjs';
import { rows as characters } from '../tools/registry/characters.mjs';

const base = readShard('manifest.json').assets, shard = readShard('manifest-characters.json').assets, ids = Object.keys(characters);
assert.deepEqual(manifestFiles(), ['manifest.json', 'manifest-characters.json']);
assert.deepEqual(shard.map(a => a.id), ids, 'every character row is in the shard, in order');
assert.ok(!base.some(a => ids.includes(a.id)), 'and none is in the base manifest');
assert.equal(readManifests().assets.length, base.length + shard.length);
for (const rows of [base, shard]) assert.ok(rows.length <= ASSET_LIMITS.registry);
for (const a of shard.filter(a => a.variantOf)) assert.ok(compatibleQualityAsset(shard.find(b => b.id === a.variantOf), a), a.id + ' pairs with its base in the same shard');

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
