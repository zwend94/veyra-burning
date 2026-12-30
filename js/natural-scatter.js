// Draws natural-kit.js families as instanced meshes with distance LODs. One set per world location.
// A set owns its geometries, material and meshes: dispose() gives everything back. It never touches collision,
// terrain or the world's seeded layout: the caller places instances where its old geometry stood.
import { THREE } from './core.js';
import { HABITATS } from './natural-habitats.js';
import { makeNatural, LODS, triangles } from './natural-kit.js';

const UP = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const QD = [.7, .85, 1, 1.2], VARIANTS = [1, 2, 2, 3];
const h2 = (x, z) => { let h = (Math.imul(Math.round(x * 8), 374761393) + Math.imul(Math.round(z * 8), 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function createNaturalSet(habitatId, { quality = 2, seed = 1, shadow = false } = {}) {
  const hab = HABITATS[habitatId]; if (!hab) throw new Error('habitat ' + habitatId);
  const q = Math.max(0, Math.min(3, quality | 0)), reach = QD[q], nv = VARIANTS[q];
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, side: THREE.DoubleSide });
  const group = new THREE.Group(); group.name = 'natural-' + habitatId;
  const groups = new Map(), geos = new Map();   // key -> { family, name, variant, items[], meshes[LODS], assigned[] }
  let last = null, disposed = false, built = false;

  const geo = (g, lod) => { const k = g.key + ':' + lod; let v = geos.get(k); if (!v) geos.set(k, v = makeNatural(g.family, hab[g.family][g.name], seed * 131 + g.variant * 17 + g.salt, lod, q)); return v; };

  // Add one plant, rock or formation. `tone` (0..1) lightens or darkens its colour a little.
  function add(family, name, x, y, z, s = 1, yaw = 0, tone = .5) {
    if (!hab[family]?.[name]) throw new Error(`habitat ${habitatId} has no ${family} ${name}`);
    const variant = Math.floor(h2(x, z) * nv), key = family + ':' + name + ':' + variant;
    let g = groups.get(key); if (!g) groups.set(key, g = { key, family, name, variant, salt: name.length * 7 + family.length, items: [], meshes: new Array(LODS).fill(null), lod: [] });
    g.items.push(x, y, z, s, yaw, tone); built = false;
  }
  function mesh(g, lod) {
    if (g.meshes[lod]) return g.meshes[lod];
    const n = g.items.length / 6, m = new THREE.InstancedMesh(geo(g, lod), material, n);
    m.frustumCulled = false; m.castShadow = shadow && lod < 2; m.receiveShadow = true; m.count = 0; m.name = g.key + ':' + lod; group.add(m); return g.meshes[lod] = m;
  }
  // Reassign every instance to the LOD its distance asks for, or hide it beyond the last distance.
  function update(cam, force = false) {
    if (disposed || !cam) return;
    if (!force && last && Math.abs(cam.x - last.x) + Math.abs(cam.z - last.z) < 5) return;
    last = { x: cam.x, z: cam.z };
    for (const g of groups.values()) {
      const d = hab.lod[g.family], limit = d.map(v => v * reach), counts = new Array(LODS).fill(0), it = g.items, n = it.length / 6;
      if (!g.lod.length) g.lod = new Int8Array(n);
      for (let i = 0; i < n; i++) { const dx = it[i * 6] - cam.x, dz = it[i * 6 + 2] - cam.z, dd = dx * dx + dz * dz; let l = 0; while (l < LODS && dd > limit[l] * limit[l]) l++; g.lod[i] = l < LODS ? l : -1; }
      for (let i = 0; i < n; i++) { const l = g.lod[i]; if (l < 0) continue; const m = mesh(g, l), k = counts[l]++, o = i * 6; _q.setFromAxisAngle(UP, it[o + 4]); m.setMatrixAt(k, _m.compose(_p.set(it[o], it[o + 1], it[o + 2]), _q, _s.setScalar(it[o + 3]))); const t = .86 + it[o + 5] * .28; m.setColorAt(k, _c.setRGB(t, t, t)); }
      for (let l = 0; l < LODS; l++) { const m = g.meshes[l]; if (!m) continue; m.count = counts[l]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.visible = counts[l] > 0; }
    }
  }
  // What is on screen now, for tests and budgets.
  function stats() {
    let draws = 0, tris = 0, instances = 0, placed = 0;
    for (const g of groups.values()) { placed += g.items.length / 6; for (const m of g.meshes) if (m && m.count) { draws++; instances += m.count; tris += m.count * triangles(m.geometry); } }
    return { draws, tris, instances, placed, groups: groups.size, geometries: geos.size };
  }
  function dispose() {
    if (disposed) return; disposed = true;
    for (const g of groups.values()) for (const m of g.meshes) if (m) { m.dispose(); m.removeFromParent(); }
    for (const v of geos.values()) v.dispose(); geos.clear(); groups.clear(); material.dispose(); group.removeFromParent();
  }
  return { group, add, update, stats, dispose, habitat: hab, quality: q, get built() { return built; } };
}
