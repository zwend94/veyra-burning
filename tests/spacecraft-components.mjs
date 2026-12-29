import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop = () => {};
const ctx = new Proxy({}, { get: (t,k) => k === 'measureText' ? () => ({width: 10}) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({addColorStop: noop}) : noop });
globalThis.document = { createElement: () => ({getContext: () => ctx, style: {}}) };
globalThis.matchMedia = () => ({matches: false});
globalThis.addEventListener = noop;
const { THREE } = await import('../js/core.js');
const { SPACECRAFT_COMPONENTS, SPACECRAFT_ASSEMBLIES, acquireSpacecraftAssembly } = await import('../js/spacecraft-components.js');
const manifest = JSON.parse(await readFile(new URL('../assets/manifest.json', import.meta.url)));
const assets = Array.isArray(manifest) ? manifest : manifest.assets;
for (const id of Object.values(SPACECRAFT_COMPONENTS)) assert.ok(assets.some(row => row.id === id), id);
let released = 0;
const geometry = new THREE.BoxGeometry();
const acquire = async () => ({ scene: new THREE.Mesh(geometry), release() { released++; } });
for (const id of Object.keys(SPACECRAFT_ASSEMBLIES)) {
  const lease = await acquireSpacecraftAssembly(id, { acquire });
  assert.equal(lease.group.children.length, SPACECRAFT_ASSEMBLIES[id].length);
  assert.ok(lease.group.children.every(child => child.geometry === geometry));
  const count = released;
  lease.release(); lease.release();
  assert.equal(released - count, SPACECRAFT_ASSEMBLIES[id].length);
}
let calls = 0;
const before = released;
await assert.rejects(acquireSpacecraftAssembly('civilian', { acquire: async () => {
  if (++calls === 2) throw new Error('load failure');
  return acquire();
} }));
assert.equal(released - before, 1);
await assert.rejects(acquireSpacecraftAssembly('missing', { acquire }));
console.log('Spacecraft component leases verified');
const { SPACECRAFT_DEMONSTRATIONS, acquireSpacecraftDemonstration } = await import('../js/spacecraft-demonstrations.js');
assert.equal(Object.keys(SPACECRAFT_COMPONENTS).length, 12);
assert.equal(Object.keys(SPACECRAFT_DEMONSTRATIONS).length, 6);
for (const id of Object.keys(SPACECRAFT_DEMONSTRATIONS)) {
  let disposed = 0;
  const result = await acquireSpacecraftDemonstration(id, {
    build: () => new THREE.Group(),
    acquire: async recipe => {
      assert.equal(recipe, id);
      return {group: new THREE.Group(), release() { disposed++; }};
    },
  });
  assert.equal(result.group.children.length, 1);
  result.release(); result.release();
  assert.equal(disposed, 1);
}
const { createAssetLibrary } = await import('../js/asset-library.js');
const root = new URL('../', import.meta.url);
const library = createAssetLibrary({ root, fetcher: async url => {
  const bytes = await readFile(url);
  return { ok: true, headers: { get: () => null }, text: async () => bytes.toString(),
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) };
} });
for (const id of Object.keys(SPACECRAFT_DEMONSTRATIONS)) {
  const result = await acquireSpacecraftDemonstration(id, { acquire: recipe => acquireSpacecraftAssembly(recipe, { acquire: id => library.get(id) }) });
  result.group.updateMatrixWorld(true);
  assert.ok(new THREE.Box3().setFromObject(result.group).getSize(new THREE.Vector3()).length() > 0);
  result.release();
}
assert.equal(library.usage().bytes, 0);
assert.equal(library.usage().triangles, 0);
