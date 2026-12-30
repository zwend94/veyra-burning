// Partitioned catalogues: an ID is found wherever it lives, and only what is
// asked for is downloaded. Synthetic worlds, the real library.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ASSET_LIMITS, CATALOGUE_FILE, CATALOGUE_INDEX, createAssetLibrary } from '../js/asset-library.js';
import { readManifests } from '../tools/asset-manifests.mjs';

const real = readManifests(), template = real.assets.find(a => a.id === 'cargo-crate');
const bytes = readFileSync(new URL('../' + template.path, import.meta.url));
const row = (id, extra = {}) => ({ ...template, id, path: `assets/props/${id}.glb`, ...extra });
const PLANETS = ['veyra', 'kharuun', 'elyndra', 'chandra', 'habes'], FAMILIES = ['props', 'buildings', 'furniture', 'vehicles'];

// 5 planets x 4 families x 2 scopes of 128: 5,120 assets beside a full base file.
const files = new Map(), catalogues = {}, shards = [];
const publish = (file, value) => {
  const data = Buffer.from(JSON.stringify(value));
  files.set('assets/' + file, data);
  return { file, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') };
};
for (const planet of PLANETS) for (const family of FAMILIES) for (const scope of ['surface', 'orbit']) {
  const file = `manifest-${planet}-${family}-${scope}.json`, ids = Array.from({ length: 128 }, (_, i) => `${planet}-${family}-${scope}-${i}`);
  assert.ok(CATALOGUE_FILE.test(file), file);
  shards.push(publish(file, { version: 1, assets: ids.map(id => row(id)) }));
  catalogues[file] = ids;
}
// A detail variant kept in another catalogue than the model it stands in for.
shards.push(publish('manifest-veyra-detail.json', { version: 1, assets: [row('base-0-high', { variantOf: 'base-0', qualityTier: 2 })] }));
catalogues['manifest-veyra-detail.json'] = ['base-0-high'];
const index = publish(CATALOGUE_INDEX, { version: 1, catalogues });
const baseRows = Array.from({ length: ASSET_LIMITS.registry }, (_, i) => row('base-' + i));
publish('manifest.json', { version: 1, shards, index, assets: baseRows });

let fail = null, asked = [];
const fetcher = async url => {
  const path = url.pathname.slice(1); asked.push(path);
  if (fail && path.includes(fail)) throw Error('offline');
  if (path.endsWith('.glb')) return new Response(bytes);
  return new Response(files.get(path));
};
const make = () => createAssetLibrary({ root: new URL('https://fixture.invalid/'), fetcher });
const metadata = () => asked.filter(p => p.endsWith('.json')).map(p => p.slice(7));
const use = async (lib, id) => (await lib.get(id)).release();

// Start-up and base assets cost what they did before, however much is catalogued.
let lib = make();
await use(lib, 'base-1');
assert.deepEqual(metadata(), ['manifest.json']);
assert.ok(files.get('assets/manifest.json').length < ASSET_LIMITS.manifestBytes);

// One partitioned asset costs the index and its own catalogue, once each.
asked = [];
await Promise.all([use(lib, 'kharuun-props-surface-7'), use(lib, 'kharuun-props-surface-8')]);
assert.deepEqual(metadata(), [CATALOGUE_INDEX, 'manifest-kharuun-props-surface.json']);
assert.equal((await lib.listing()).length, ASSET_LIMITS.registry + 128, 'only the visited catalogue is held');

// Travel: another world adds its own, nothing is read twice, leases all return.
asked = [];
for (const id of ['elyndra-vehicles-orbit-3', 'habes-furniture-surface-0', 'kharuun-props-surface-9']) await use(lib, id);
assert.deepEqual(metadata(), ['manifest-elyndra-vehicles-orbit.json', 'manifest-habes-furniture-surface.json']);
assert.deepEqual(lib.resources(), { gpuBytes: 0, resident: 0, leases: 0 });

// A base model and its variant resolve together across two catalogues.
const pair = await lib.listing(['base-0', 'base-0-high']);
assert.equal(pair.find(a => a.id === 'base-0-high').variantOf, pair.find(a => a.id === 'base-0').id);

// Unknown IDs are refused without pulling in any catalogue.
lib = make(); asked = [];
await assert.rejects(lib.get('no-such-thing'), /unknown/);
assert.deepEqual(metadata(), ['manifest.json', CATALOGUE_INDEX]);

// Offline: the caller is told, a listing falls back, and the next try works.
for (const lost of [CATALOGUE_INDEX, 'manifest-chandra-props-orbit.json']) {
  lib = make(); fail = lost;
  await assert.rejects(lib.get('chandra-props-orbit-1'), /offline/);
  assert.equal((await lib.listing(['chandra-props-orbit-1'])).length, ASSET_LIMITS.registry);
  fail = null;
  await use(lib, 'chandra-props-orbit-1');
  assert.deepEqual(lib.resources(), { gpuBytes: 0, resident: 0, leases: 0 });
}

// Rows handed in first are not added again; a clashing ID is refused.
lib = make();
await lib.addShard(catalogues['manifest-habes-props-orbit.json'].map(id => row(id)));
await lib.loadCatalogue('manifest-habes-props-orbit.json');
assert.equal((await lib.listing()).length, ASSET_LIMITS.registry + 128);
lib = make();
await lib.addShard([row('habes-props-surface-0')]);
await assert.rejects(lib.loadCatalogue('manifest-habes-props-surface.json'), /manifest asset id/);
await assert.rejects(lib.loadCatalogue('manifest-not-listed.json'), /unknown asset catalogue/);

// The whole library on request, for tools.
lib = make();
await lib.loadAll();
assert.equal((await lib.listing()).length, ASSET_LIMITS.registry + 5120 + 1);

// What the repository ships: every partitioned ID is indexed exactly once.
const listed = JSON.parse(readFileSync(new URL('../assets/' + CATALOGUE_INDEX, import.meta.url))).catalogues;
assert.deepEqual(Object.keys(listed), real.shards.map(s => s.file));
assert.equal(new Set(Object.values(listed).flat()).size, Object.values(listed).flat().length);
console.log(`ok asset catalogues: ${PLANETS.length * FAMILIES.length * 2 + 1} partitions, 5121 assets, loaded one at a time`);
