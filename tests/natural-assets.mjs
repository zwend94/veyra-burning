// Node check for the natural-environment generators: deterministic, bounded, LOD-ordered, disposable.
// node tests/natural-assets.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: ${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)}, shortCircuit: true } : next(s,c);
}`));
globalThis.matchMedia ??= () => ({ matches: false });
globalThis.addEventListener ??= () => {};
const { makeNatural, triangles, FAMILIES, LODS } = await import('../js/natural-kit.js');
const { HABITATS } = await import('../js/natural-habitats.js');
const { createNaturalSet } = await import('../js/natural-scatter.js');
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const sum = g => { let h = 0; for (const n of ['position', 'color']) for (const v of g.attributes[n].array) h = (Math.imul(h, 31) + Math.round(v * 1e4)) | 0; return h; };
const HI = { tree: 2600, shrub: 1500, plant: 900, rock: 1700, formation: 1700, cover: 600 };   // triangles at LOD 0, quality 2
for (const id of Object.keys(HABITATS)) {
  const hab = HABITATS[id]; let all = true, det = true, mono = true, budget = true, finite = true, size = true;
  for (const fam of FAMILIES) {
    ok(Object.keys(hab[fam] || {}).length >= 2, `${id} grows two or more ${fam} kinds`);
    for (const [name, rec] of Object.entries(hab[fam])) for (const seed of [1, 7]) {
      let prev = Infinity;
      for (let lod = 0; lod < LODS; lod++) {
        const g = makeNatural(fam, rec, seed, lod, 2), t = triangles(g);
        det = det && sum(g) === sum(makeNatural(fam, rec, seed, lod, 2));
        mono = mono && t <= prev && t > 0; prev = t;
        finite = finite && g.attributes.position.array.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite);
        if (lod === 0) { budget = budget && t <= HI[fam]; const b = g.boundingBox, h = b.max.y - b.min.y; size = size && h > .05 && h < 40 && Math.max(b.max.x - b.min.x, b.max.z - b.min.z) < 30 && b.min.y > -3; }
        g.dispose();
      }
      if (seed === 1) { const a = sum(makeNatural(fam, rec, 1, 0, 2)), b = sum(makeNatural(fam, rec, 2, 0, 2)); all = all && (a !== b || fam === 'cover'); }
    }
  }
  ok(det, `${id}: same recipe and seed give identical geometry`); ok(mono, `${id}: triangles fall with every LOD and never reach zero`);
  ok(finite, `${id}: positions and normals are finite`); ok(budget, `${id}: LOD 0 stays inside the family triangle budget`); ok(size, `${id}: sizes are plausible and stand on the ground`);
  ok(all, `${id}: different seeds give different shapes`);
  // quality scales cost
  const rec = hab.tree[Object.keys(hab.tree)[0]], t = q => { const g = makeNatural('tree', rec, 3, 0, q), n = triangles(g); g.dispose(); return n; };
  ok(t(0) < t(2) && t(2) < t(3), `${id}: quality 0 < 2 < 3 in triangles (${t(0)}, ${t(2)}, ${t(3)})`);
}
// the batched set: every kind and LOD in one mesh, LOD by distance, cull beyond the last, all of it freed
const set = createNaturalSet('chandra', { quality: 2, seed: 4 });
for (let i = 0; i < 60; i++) set.add('tree', i % 2 ? 'inkspire' : 'shadecrown', (i % 10) * 12, 0, Math.floor(i / 10) * 12, 1, i, i / 60);
for (let i = 0; i < 20; i++) set.add('rock', 'slate', i * 9, 0, 80, 1, i, .5);
set.update({ x: 0, y: 0, z: 0 }, true); const near = set.stats();
ok(near.placed === 80 && near.instances > 0 && near.draws === 1, `set shows ${near.instances} of ${near.placed} instances in ${near.draws} draw call`);
ok(set.group.children.length === 1 && set.group.children[0].isBatchedMesh, 'the whole set is a single batched mesh');
const farTris = near.tris; set.update({ x: 0, y: 0, z: 0 }, true);
set.update({ x: 9000, y: 0, z: 9000 }, true); ok(set.stats().instances === 0 && set.stats().draws === 0, 'everything beyond the last distance is culled');
set.update({ x: 0, y: 0, z: 0 }, true); ok(set.stats().tris === farTris, 'returning gives the same triangles');
set.setQuality(0); set.update({ x: 0, y: 0, z: 0 }, true); ok(set.stats().tris < farTris && set.stats().placed === 80, `quality 0 keeps every instance and lowers triangles (${set.stats().tris} < ${farTris})`);
const mesh = set.group.children[0]; let freed = 0; mesh.geometry.addEventListener('dispose', () => freed++);
set.dispose(); ok(freed === 1 && set.group.children.length === 0 && set.stats().placed === 0, 'dispose frees the batch and empties the set');
let threw = false; try { createNaturalSet('chandra').add('tree', 'nothing', 0, 0, 0); } catch { threw = true; } ok(threw, 'an unknown kind is refused');
process.exit(bad ? 1 : 0);
