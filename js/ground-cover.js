// Living ground around the visitor: grass, moss and low flowers that follow the camera over any natural ground.
// One batched mesh per world, one draw. Cells sit on a fixed lattice, so a tuft is always in the same place; only cells
// that come into range are measured, and density thins toward the edge instead of ending at a line.
// It has no collision and knows nothing about a world beyond the `ground` and `allow` functions it is given.
import { THREE } from './core.js';
import { HABITATS } from './natural-habitats.js';
import { makeNatural, triangles } from './natural-kit.js';

const CELL = 1.45, RANGE = [17, 23, 29, 36], UP = new THREE.Vector3(0, 1, 0);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const hash = (i, j, k) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// A lookup for "is a solid here", so a world with thousands of boxes is not scanned for every tuft.
export function boxLookup(boxes, size = 12) {
  const cells = new Map(); let n = -1;
  const index = () => { cells.clear(); n = boxes.length; for (const b of boxes) { if (b.x1 - b.x0 > 400 || b.z1 - b.z0 > 400) continue; for (let i = Math.floor(b.x0 / size); i <= Math.floor(b.x1 / size); i++) for (let j = Math.floor(b.z0 / size); j <= Math.floor(b.z1 / size); j++) { const k = i * 8192 + j, l = cells.get(k); if (l) l.push(b); else cells.set(k, [b]); } } };
  return (x, z, pad = .4) => {
    if (n !== boxes.length) index();
    // The footprint is indexed without padding. Query every cell that the
    // requested margin touches, including across negative lattice boundaries.
    const reach = Math.max(0, pad);
    for (let i = Math.floor((x - reach) / size); i <= Math.floor((x + reach) / size); i++)
      for (let j = Math.floor((z - reach) / size); j <= Math.floor((z + reach) / size); j++) {
        const l = cells.get(i * 8192 + j);
        if (l?.some(b => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad)) return true;
      }
    return false;
  };
}

// Where something flat already lies on the ground: roads, plazas, steps, beds. Read once from the built meshes, so paving
// stays bare without every world listing its paving. One bit per square metre.
export function pavedMask(meshes, ground, half, cx = 0, cz = 0) {
  const n = half * 2, bits = new Uint8Array(Math.ceil(n * n / 8)), v = [0, 1, 2].map(() => new THREE.Vector3());
  const put = (i, j) => { if (i >= 0 && j >= 0 && i < n && j < n) bits[(j * n + i) >> 3] |= 1 << ((j * n + i) & 7); };
  for (const mesh of meshes) {
    const p = mesh.geometry?.attributes?.position; if (!p || mesh.isInstancedMesh) continue; const ix = mesh.geometry.index, count = ix ? ix.count : p.count; mesh.updateWorldMatrix(true, false);
    for (let t = 0; t < count; t += 3) {
      for (let k = 0; k < 3; k++) { const i = ix ? ix.getX(t + k) : t + k; v[k].set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(mesh.matrixWorld); }
      const [a, b, c] = v, mx = (a.x + b.x + c.x) / 3, mz = (a.z + b.z + c.z) / 3, det = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);
      if (Math.abs(det) < .02 || Math.max(a.y, b.y, c.y) - Math.min(a.y, b.y, c.y) > .7 * Math.sqrt(Math.abs(det))) continue;
      const lift = (a.y + b.y + c.y) / 3 - ground(mx, mz); if (lift < -.3 || lift > 1.3) continue;
      const x0 = Math.floor(Math.min(a.x, b.x, c.x) - cx + half), x1 = Math.ceil(Math.max(a.x, b.x, c.x) - cx + half), z0 = Math.floor(Math.min(a.z, b.z, c.z) - cz + half), z1 = Math.ceil(Math.max(a.z, b.z, c.z) - cz + half);
      if (x1 - x0 > 500 || z1 - z0 > 500) continue;
      for (let j = z0; j < z1; j++) for (let i = x0; i < x1; i++) {
        const x = i + .5 - half + cx, z = j + .5 - half + cz, u = ((x - a.x) * (c.z - a.z) - (z - a.z) * (c.x - a.x)) / det, w = ((b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x)) / det, e = .75 / Math.sqrt(Math.abs(det));
        if (u > -e && w > -e && u + w < 1 + e) put(i, j);
      }
    }
  }
  return (x, z) => { const i = Math.floor(x - cx + half), j = Math.floor(z - cz + half); return i >= 0 && j >= 0 && i < n && j < n && !!(bits[(j * n + i) >> 3] & 1 << ((j * n + i) & 7)); };
}

// mix: [family, name, weight, scale]. allow(x, z) returns 0 (bare) to 1 (thick). ground(x, z) is the drawn height.
export function createMeadow(habitatId, { mix, ground, allow, quality = 2, seed = 5 }) {
  const hab = HABITATS[habitatId], material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, side: THREE.DoubleSide });
  const group = new THREE.Group(); group.name = 'meadow-' + habitatId; const total = mix.reduce((a, m) => a + m[2], 0);
  let q = quality, R = RANGE[q], batch = null, gids = null, live = new Map(), free = [], last = null, tris = [], dead = false, shown = 0;
  function drop() { if (batch) { batch.dispose(); batch.removeFromParent(); batch = null; } live = new Map(); free = []; last = null; shown = 0; }
  function build() {
    drop(); R = RANGE[q]; const geos = mix.flatMap(([family, name], i) => [0, 1].map(v => makeNatural(family, hab[family][name], seed + i * 7 + v * 31, 1, q))), cap = Math.ceil((2 * R / CELL + 2) ** 2);
    batch = new THREE.BatchedMesh(cap, geos.reduce((n, g) => n + g.attributes.position.count, 0), 0, material);
    batch.sortObjects = false; batch.frustumCulled = false; batch.castShadow = false; batch.receiveShadow = true; batch.name = group.name;
    tris = geos.map(triangles); gids = geos.map(g => { const id = batch.addGeometry(g); g.dispose(); return id; });
    for (let i = 0; i < cap; i++) { const id = batch.addInstance(gids[0]); batch.setVisibleAt(id, false); batch.setColorAt(id, _c.setRGB(1, 1, 1)); free.push(id); }
    group.add(batch);
  }
  function plant(i, j) {
    const a = hash(i, j, seed), x = (i + .15 + .7 * hash(i, j, seed + 1)) * CELL, z = (j + .15 + .7 * hash(i, j, seed + 2)) * CELL, thick = allow(x, z);
    if (!(thick > hash(i, j, seed + 3))) return null;
    let pick = a * total, k = 0; while (k < mix.length - 1 && (pick -= mix[k][2]) > 0) k++;
    const id = free.pop(); if (id === undefined) return null;
    const g = k * 2 + (hash(i, j, seed + 4) > .5 ? 1 : 0), size = (mix[k][3] ?? 1) * (.75 + .55 * hash(i, j, seed + 5)), tone = .84 + .3 * hash(i, j, seed + 6);
    _q.setFromAxisAngle(UP, a * 39.7); batch.setMatrixAt(id, _m.compose(_p.set(x, ground(x, z) - .03, z), _q, _s.setScalar(size)));
    batch.setGeometryIdAt(id, gids[g]); batch.setColorAt(id, _c.setRGB(tone, tone, tone * .97)); batch.setVisibleAt(id, true); shown++;
    return { id, g };
  }
  function update(at) {
    if (dead || !at) return; if (!batch) build();
    // Above the treetops nobody can see a blade of grass.
    const high = at.y !== undefined && at.y - ground(at.x, at.z) > 60; group.visible = !high; if (high) return;
    if (last && Math.abs(at.x - last.x) + Math.abs(at.z - last.z) < CELL) return; last = { x: at.x, z: at.z };
    const reach = (i, j) => Math.hypot((i + .5) * CELL - at.x, (j + .5) * CELL - at.z) / (.62 + .38 * hash(i, j, seed + 7));
    for (const [key, c] of live) if (reach(c.i, c.j) > R + 1.2) { if (c.id !== undefined) { batch.setVisibleAt(c.id, false); free.push(c.id); shown--; } live.delete(key); }
    for (let i = Math.floor((at.x - R) / CELL); i <= (at.x + R) / CELL; i++) for (let j = Math.floor((at.z - R) / CELL); j <= (at.z + R) / CELL; j++) {
      const key = i * 65536 + j; if (live.has(key) || reach(i, j) > R) continue; const p = plant(i, j); live.set(key, p ? { i, j, ...p } : { i, j });
    }
  }
  return {
    group, update,
    setQuality(n) { n = Math.max(0, Math.min(3, n | 0)); if (n !== q && !dead) { q = n; drop(); } },
    stats() { let t = 0; for (const c of live.values()) if (c.id !== undefined) t += tris[c.g]; return { draws: shown ? 1 : 0, shown, tris: t, cells: live.size }; },
    dispose() { if (dead) return; dead = true; drop(); material.dispose(); group.removeFromParent(); },
  };
}
