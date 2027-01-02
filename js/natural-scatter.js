// Draws natural-kit.js families as ONE batched mesh per world location, with distance LODs.
// Every family, recipe, variant and LOD is a geometry inside a single THREE.BatchedMesh, so a whole habitat is one
// draw call however many kinds it grows. A set owns its geometry, material and mesh: dispose() gives everything back.
// It never touches collision, terrain or the world's seeded layout: the caller places instances where its old
// geometry stood.
import { THREE } from './core.js';
import { HABITATS } from './natural-habitats.js';
import { makeNatural, LODS, triangles, stream } from './natural-kit.js';

const UP = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const QD = [.7, .85, 1, 1.2], VARIANTS = [1, 2, 2, 3];
const h2 = (x, z) => { let h = (Math.imul(Math.round(x * 8), 374761393) + Math.imul(Math.round(z * 8), 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function createNaturalSet(habitatId, { quality = 2, seed = 1, shadow = false, far = 0 } = {}) {
  const hab = HABITATS[habitatId]; if (!hab) throw new Error('habitat ' + habitatId);
  let q = Math.max(0, Math.min(3, quality | 0)), reach = QD[q], nv = VARIANTS[q];
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, side: THREE.DoubleSide });
  const group = new THREE.Group(); group.name = 'natural-' + habitatId;
  // `far` keeps trees standing out to that many metres at their coarsest, for woods that are part of a skyline.
  const limit = (family, l) => family === 'tree' && far && l === LODS - 1 ? far : hab.lod[family][l] * reach;
  const items = [];                 // { family, name, x, y, z, s, yaw, tone }
  let batch = null, ids = null, lod = null, tris = null, pick = null, last = null, dirty = false, disposed = false;

  // Add one plant, rock or formation. `tone` (0..1) lightens or darkens its colour a little.
  function add(family, name, x, y, z, s = 1, yaw = 0, tone = .5) {
    if (!hab[family]?.[name]) throw new Error(`habitat ${habitatId} has no ${family} ${name}`);
    items.push({ family, name, x, y, z, s, yaw, tone }); dirty = true;
  }
  function drop() {
    if (batch) { batch.dispose(); batch.removeFromParent(); batch = null; }
    ids = lod = tris = pick = last = null;
  }
  // One batched mesh holding every geometry the placed instances can need, each at every LOD.
  function build() {
    drop(); dirty = false; if (!items.length) return;
    const kinds = new Map(); pick = new Array(items.length);
    items.forEach((it, i) => { const v = Math.floor(h2(it.x, it.z) * nv), key = it.family + ':' + it.name + ':' + v; let k = kinds.get(key); if (!k) kinds.set(key, k = { ...it, variant: v, geos: [] }); pick[i] = k; });
    let verts = 0;
    for (const k of kinds.values()) for (let l = 0; l < LODS; l++) { const g = makeNatural(k.family, hab[k.family][k.name], seed * 131 + k.variant * 17 + (k.name.length * 7 + k.family.length), l, q); k.geos.push(g); verts += g.attributes.position.count; }
    batch = new THREE.BatchedMesh(items.length, verts, 0, material);
    batch.sortObjects = false; batch.perObjectFrustumCulled = true; batch.frustumCulled = false; batch.castShadow = shadow; batch.receiveShadow = true; batch.name = group.name + '-batch';
    tris = new Map();
    for (const k of kinds.values()) { k.gid = k.geos.map(g => { const id = batch.addGeometry(g); tris.set(id, triangles(g)); g.dispose(); return id; }); k.geos = null; }
    ids = new Int32Array(items.length); lod = new Int8Array(items.length).fill(-2);
    items.forEach((it, i) => {
      const id = batch.addInstance(pick[i].gid[0]); ids[i] = id;
      _q.setFromAxisAngle(UP, it.yaw); batch.setMatrixAt(id, _m.compose(_p.set(it.x, it.y, it.z), _q, _s.setScalar(it.s)));
      const t = .86 + it.tone * .28; batch.setColorAt(id, _c.setRGB(t, t, t)); batch.setVisibleAt(id, false);
    });
    group.add(batch);
  }
  // Reassign every instance to the LOD its distance asks for, or hide it beyond the last distance.
  function update(cam, force = false) {
    if (disposed || !cam) return;
    if (dirty) { build(); force = true; }
    if (!batch) return;
    if (!force && last && Math.abs(cam.x - last.x) + Math.abs(cam.z - last.z) < 5) return;
    last = { x: cam.x, z: cam.z };
    for (let i = 0; i < items.length; i++) {
      const it = items[i], dx = it.x - cam.x, dz = it.z - cam.z, dd = dx * dx + dz * dz;
      let l = 0; while (l < LODS && dd > (limit(it.family, l) * (it.s > 1 ? Math.min(3, it.s) : 1)) ** 2) l++; if (l >= LODS) l = -1;
      if (l === lod[i]) continue; lod[i] = l;
      if (l < 0) batch.setVisibleAt(ids[i], false); else { batch.setGeometryIdAt(ids[i], pick[i].gid[l]); batch.setVisibleAt(ids[i], true); }
    }
  }
  // A new quality regenerates the geometry on the next update; the placed instances stay.
  function setQuality(n) {
    n = Math.max(0, Math.min(3, n | 0)); if (n === q || disposed) return; q = n; reach = QD[q]; nv = VARIANTS[q]; drop(); dirty = true;
  }
  // What is placed and what is shown now, for tests and budgets (frustum culling is left to the renderer).
  function stats() {
    let shown = 0, t = 0; if (batch) for (let i = 0; i < items.length; i++) if (lod[i] >= 0) { shown++; t += tris.get(pick[i].gid[lod[i]]); }
    return { draws: shown ? 1 : 0, tris: t, instances: shown, placed: items.length, groups: pick ? new Set(pick).size : 0 };
  }
  function dispose() { if (disposed) return; disposed = true; drop(); items.length = 0; material.dispose(); group.removeFromParent(); }
  return { group, add, update, setQuality, stats, dispose, habitat: hab, get quality() { return q; } };
}

// Fill a patch with understory around what is already there. `plan` lists { family, name | names, n, s:[min,max], pad }:
// each placement needs `clear(x, z, pad)` to be true, and `ground(x, z)` gives its height. Returns what it placed.
// Draws only from its own seeded stream, so the world's layout is never disturbed.
export function fillPatch(set, { seed = 1, cx, cz, rx, rz = rx, ground, clear = () => true, plan }) {
  const r = stream(seed), placed = [];
  for (const { family, name, n, s = [.9, 1.1], pad = 1.2, drop = 0, names } of plan) {
    let got = 0;
    for (let tries = 0; got < n && tries < n * 12; tries++) {
      const a = r() * 6.2832, d = Math.sqrt(r()), x = cx + Math.cos(a) * d * rx, z = cz + Math.sin(a) * d * rz;
      if (!clear(x, z, pad) || placed.some(q => Math.hypot(q.x - x, q.z - z) < (q.pad + pad) * .5)) continue;
      const k = names ? names[Math.floor(r() * names.length)] : name;
      const sc = s[0] + (s[1] - s[0]) * r(), yaw = r() * 6.2832, y = ground(x, z) - drop;
      set.add(family, k, x, y, z, sc, yaw, r()); placed.push({ family, name: k, x, y, z, s: sc, pad }); got++;
    }
  }
  return placed;
}
