// Material recipes and library: reproducible bytes, seamless tiles, approved assignments on the real
// models, one shared atlas freed by the last disposal. No browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { register } from 'node:module';
// The vendored GLTFLoader imports bare "three"; the page maps it with an import map.
const three = new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:${JSON.stringify(three)},shortCircuit:true}:n(s,c)}`));
const { FAMILIES, bakeLayer, bakeAtlas } = await import('../js/material-recipes.js');
const M = await import('../js/material-library.js');
const { decodeLibraryGLB } = await import('../js/asset-library.js');
const { finishProfile, surfaceFinish } = await import('../js/surface-finish.js');

assert.deepEqual(FAMILIES, ['masonry', 'metal', 'glass', 'fabric', 'leather', 'pavement', 'industrial']);
assert.deepEqual(Object.keys(M.FAMILY_LOOK), [...FAMILIES]);
const size = 128, hashes = new Set();
for (const family of FAMILIES) {
  const a = bakeLayer(family, size), digest = d => createHash('sha256').update(d).digest('hex');
  assert.equal(digest(a), digest(bakeLayer(family, size)), family + ' reproducible');
  hashes.add(digest(a));
  // Seamless: the step across the wrapped edge is no larger than steps inside the tile.
  for (const axis of [4, size * 4]) {
    const other = axis === 4 ? size * 4 : 4;
    for (let c = 0; c < 3; c++) {
      let edge = 0, inner = 0;
      for (let line = 0; line < size; line++) {
        const at = i => a[line * other + i * axis + c];
        edge += Math.abs(at(0) - at(size - 1));
        let worst = 0; for (let i = 1; i < size; i++) worst = Math.max(worst, Math.abs(at(i) - at(i - 1)));
        inner += worst;
      }
      assert.ok(edge <= inner, `${family} channel ${c} seam`);
    }
  }
  let lo = 255, hi = 0; for (let i = 0; i < a.length; i += 4) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); }
  assert.ok(hi - lo > 12, family + ' has visible variation');
}
assert.equal(hashes.size, FAMILIES.length);
assert.equal(bakeAtlas(16).length, 16 * 16 * 4 * FAMILIES.length);
assert.throws(() => bakeLayer('marble', 8));
for (const [family, scan] of Object.entries(M.SCANS)) {
  const row = JSON.parse(readFileSync('assets/manifest.json')).assets.find(a => a.path === scan.path);
  assert.ok(FAMILIES.includes(family) && row && row.license === 'CC0-1.0', family + ' scan is registered CC0');
  assert.equal(readFileSync(scan.path).length, row.bytes); assert.ok(row.bytes <= 24 * 1024);
}
console.log('ok   seven original recipes: reproducible, distinct, seamless');

const rows = [];
for (const f of ['manifest.json', 'manifest-forge-detail.json', 'manifest-characters.json', 'manifest-settlement-craft.json', 'manifest-workshop-props.json', 'manifest-ground-vehicles.json'])
  rows.push(...JSON.parse(readFileSync('assets/' + f)).assets);
const read = a => { const b = readFileSync(a.path); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const fake = () => ({ uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>',
  fragmentShader: '#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>' });
M.setMaterialTier(2);
assert.deepEqual(M.atlasStats(), []);
const live = [], textures = new Set(), covered = new Set();
const masked = new Set(), boosted = new Set(), newWorlds = ['elyndra-tide-lab', 'chandra-reading-kiosk', 'habes-tea-pavilion', 'kharuun-wash-shelter'];
const counts = new Map(), basePbr = (scene) => {
  const values = new Map();
  scene.traverse(o => { if (o.isMesh) for (const m of [o.material].flat()) values.set(m.name, [m.roughness, m.metalness, m.color?.toArray(), m.emissive?.toArray()]); });
  return values;
};
let gone = 0;
const { inspectGltfAsset } = await import('../js/asset-gltf-profile.js');
const { decodeGltfAsset } = await import('../js/asset-gltf.js');
const decode = a => a.profile === 'gltf2'
  ? decodeGltfAsset(read(a), inspectGltfAsset(read(a), a.category, a.qualityTier), { finish: finishProfile(a) })
  : decodeLibraryGLB(read(a), finishProfile(a));
for (const a of rows.filter(a => M.MATERIAL_SETS[a.variantOf || a.id])) {
  const set = M.MATERIAL_SETS[a.variantOf || a.id];
  const plain = await decode(a), made = await decode(a);
  M.applyMaterialSet(made.scene, a, surfaceFinish.amount);
  assert.equal(made.draws, plain.draws); assert.equal(made.triangles, plain.triangles);
  assert.deepEqual(basePbr(made.scene), basePbr(plain.scene), a.id + ' authored PBR palette preserved');
  counts.set(a.variantOf || a.id, (counts.get(a.variantOf || a.id) || 0) + 1);
  let hits = 0;
  made.scene.traverse(o => {
    if (!o.isMesh) return;
    const family = o.material.userData.materialFamily;
    assert.equal(family, set.materials[o.material.name], a.id + ' ' + o.material.name);
    if (!family) return;
    hits++; covered.add(a.variantOf || a.id);
    const s = fake(); o.material.onBeforeCompile(s, null);
    assert.equal(s.uniforms.vMatShared, surfaceFinish.amount);
    assert.match(s.fragmentShader, /texture\(vMatAtlas/);
    assert.match(o.material.customProgramCacheKey(), /:mat1:/);
    // Broad wear is model-local, derived in the same fetch shader; originals
    // keep exactly the old look constants and key suffix. All new parameters
    // are in the key, avoiding shader reuse across differently weathered worlds.
    assert.equal((s.fragmentShader.match(/texture\(vMatAtlas/g) || []).length, 1);
    const boost = set.looks?.[family], cache = o.material.customProgramCacheKey();
    if (boost) {
      const key = ':worldfinish:' + [boost.tile, boost.contrast, boost.rough, boost.macro, boost.patch].map(v => Number(v).toFixed(5)).join(':');
      assert.ok(cache.endsWith(key), a.id + ' shader constants isolated in program key');
      assert.match(s.fragmentShader, /float vMatNoise\(vec2 p\)/);
      assert.match(s.fragmentShader, /vMatNoise\(u\//);
      assert.match(s.fragmentShader, /vWear; vMat\.g-=vWear\*\.30/);
      assert.match(s.fragmentShader, /vMatAmount\*vMatShared/);
      assert.ok(s.fragmentShader.includes((M.REGIONS[set.region].scale * boost.tile).toFixed(5)), 'tile scale');
      assert.ok(s.fragmentShader.includes((M.FAMILY_LOOK[family].albedo * M.REGIONS[set.region].wear * boost.contrast).toFixed(5)), 'contrast');
      boosted.add(a.variantOf || a.id);
    } else {
      assert.ok(!cache.includes(':worldfinish:'), a.id + ' unchanged original cache key');
      assert.doesNotMatch(s.fragmentShader, /vMatNoise/);
    }
    if (set.light?.includes(family)) {
      assert.match(s.fragmentShader, /smoothstep\(\.20,\.48,dot\(diffuseColor\.rgb/);
      assert.match(s.fragmentShader, /vMat\*=vCover/);
      assert.match(s.fragmentShader, /vMatAmount\*vMatShared\*vCover/);
      assert.match(o.material.customProgramCacheKey(), /:light(?::worldfinish:|$)/);
      masked.add(a.variantOf || a.id);
    } else assert.doesNotMatch(o.material.customProgramCacheKey(), /:light(?::worldfinish:|$)/);
    if (!textures.has(s.uniforms.vMatAtlas.value)) { textures.add(s.uniforms.vMatAtlas.value); s.uniforms.vMatAtlas.value.addEventListener('dispose', () => gone++); }
  });
  assert.ok(hits, a.id + ' receives a family');
  plain.dispose(); live.push(made);
}
assert.deepEqual([...covered].sort(), Object.keys(M.MATERIAL_SETS).sort(), 'every set reaches a real model');
assert.equal(textures.size, 1, 'one shared atlas');
assert.deepEqual([...masked].sort(), ['elyndra-tide-lab', 'kharuun-wash-shelter']);
assert.deepEqual([...boosted].sort(), [...newWorlds].sort(), 'only the four new models use broad patina');
for (const id of newWorlds) assert.equal(counts.get(id), 3, id + ' base/medium/high all receive native materials');
assert.equal(M.atlasStats()[0].size, 256);
assert.deepEqual(M.atlasStats()[0].baked.sort(), ['industrial', 'leather', 'masonry', 'metal'], 'only worn families bake');
{ const t = [...textures][0].image, at = FAMILIES.indexOf('masonry') * 256 * 256 * 4;
  assert.deepEqual(t.data.subarray(at, at + 256 * 256 * 4), bakeLayer('masonry', 256)); }
for (const d of live.slice(0, -1)) d.dispose();
assert.equal(gone, 0);
live.at(-1).dispose(); live.at(-1).dispose();
assert.equal(gone, 1); assert.deepEqual(M.atlasStats(), []);
M.setMaterialTier(0);
assert.equal(M.materialDetail.relief.value, 0); assert.equal(M.atlasSize(0), 128);
const lowLive = [], lowTextures = new Set();
for (const a of rows.filter(a => newWorlds.includes(a.id))) {
  const d = await decode(a); M.applyMaterialSet(d.scene, a, surfaceFinish.amount);
  d.scene.traverse(o => {
    if (!o.isMesh || !o.material.userData.materialFamily) return;
    const s = fake(); o.material.onBeforeCompile(s, null);
    assert.equal(s.uniforms.vMatRelief.value, 0);
    lowTextures.add(s.uniforms.vMatAtlas.value);
  });
  lowLive.push(d);
}
assert.equal(lowTextures.size, 1, 'all four new Low placements use one atlas');
assert.equal(M.atlasStats()[0].size, 128);
assert.equal([...lowTextures][0].image.data.byteLength, 128 * 128 * 4 * FAMILIES.length, 'no extra Low texture layer');
for (const d of lowLive) d.dispose();
assert.deepEqual(M.atlasStats(), []);
M.setMaterialTier(2);
console.log(`ok   ${live.length} approved models: same draws and triangles, one atlas, freed once by the last disposal`);
