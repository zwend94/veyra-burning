// Camera-near streamed registered GLB dressing for Halden Terrace on Ultra (quality 3).
// Merged by material name into <= 3 draw calls, released on leaving range, zone, or switching below Ultra.
// Preserves all authoritative roads, landing pads, collision, and RNG streams.
import { THREE, V3 } from './core.js';
import { acquireAsset } from './asset-library.js';
import { ASSET_QUALITY } from './asset-quality.js';

export const HALDEN_GLB_PLACEMENTS = Object.freeze([
  { id: 'transit-stop', at: [-18, 0, 112], ry: 0 },
  { id: 'transit-stop', at: [18, 0, -112], ry: Math.PI },
  { id: 'metro-sidewalk-service', at: [-18, 0, 14], ry: 0 },
  { id: 'metro-sidewalk-service', at: [18, 0, -14], ry: Math.PI },
  { id: 'pump-skid', at: [20, 0, 114], ry: 0 },
  { id: 'pump-skid', at: [-20, 0, -114], ry: Math.PI },
  { id: 'cargo-crate', at: [22.2, 0, 114], ry: 0.3 },
  { id: 'cargo-crate', at: [-22.2, 0, -114], ry: -0.4 },
  { id: 'deck-lamp', at: [114, 0, 20], ry: -Math.PI / 2 },
  { id: 'deck-lamp', at: [-114, 0, -20], ry: Math.PI / 2 },
  { id: 'table-set', at: [15.5, 0, 15.5], ry: -Math.PI / 4 },
  { id: 'table-set', at: [-15.5, 0, -15.5], ry: 3 * Math.PI / 4 },
]);

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), n3 = new THREE.Vector3(), nm = new THREE.Matrix3(), ONE = V3(1, 1, 1), UP = V3(0, 1, 0);

function mergeParts(parts) {
  let nv = 0, ni = 0;
  for (const { geo } of parts) { nv += geo.attributes.position.count; ni += geo.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Uint16Array(nv * 4), idx = new Uint32Array(ni);
  let v = 0, k = 0;
  for (const { geo, matrix } of parts) {
    const { position: p, normal: n, color: c } = geo.attributes, ix = geo.index.array;
    nm.getNormalMatrix(matrix);
    for (let i = 0; i < p.count; i++) {
      v3.fromBufferAttribute(p, i).applyMatrix4(matrix).toArray(pos, (v + i) * 3);
      if (n) n3.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(nor, (v + i) * 3);
      else nor[(v + i) * 3 + 1] = 1;
    }
    col.set(c.array, v * 4);
    for (let i = 0; i < ix.length; i++) idx[k++] = ix[i] + v;
    v += p.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}

let state = null, epoch = 0;

export function releaseHaldenVisuals() {
  epoch++;
  if (!state) return;
  state.controller.abort();
  if (state.group) {
    state.group.removeFromParent();
    state.group.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
  }
  for (const l of state.leases) l.release();
  state = null;
}

export async function updateHaldenVisuals(pl, dist, quality, reach, eye) {
  const x = eye && pl ? eye.x - pl.x : 0, z = eye && pl ? eye.z - pl.z : 0;
  const nearby = quality > 2 && eye ? HALDEN_GLB_PLACEMENTS.filter(p => Math.hypot(p.at[0] - x, p.at[2] - z) <= (state?.places?.includes(p) ? 56 : 48)) : [];
  const key = nearby.map((p) => `${p.id}:${p.at[0]}:${p.at[2]}`).sort().join('|');
  if (quality < 3 || dist > reach + 50 || !pl?.group || !key) {
    if (state) releaseHaldenVisuals();
    return;
  }
  if (state && (state.quality !== quality || state.key !== key || state.parent !== pl.group)) releaseHaldenVisuals();
  if (state || dist >= reach || typeof location === 'undefined') return;

  const at = ++epoch;
  const controller = new AbortController();
  state = { quality, key, places: nearby, parent: pl.group, controller, group: null, leases: [] };
  const models = [...new Set(nearby.map(p => p.id))].map(id => [id, nearby.filter(p => p.id === id)]);
  const got = await Promise.all(models.map(async ([id, places]) => {
    const want = quality > 1 && ASSET_QUALITY[id]?.medium || id;
    try {
      const lease = await acquireAsset(want,{signal:controller.signal}).catch(e => {
        if (want === id || epoch !== at) throw e;
        return acquireAsset(id,{signal:controller.signal});
      });
      return { id, places, lease };
    } catch { return null; }
  }));
  const ready = got.filter(Boolean);
  if (epoch !== at || !state) {
    for (const { lease } of ready) lease.release();
    return;
  }
  const sets = new Map(), held = new Set(), group = new THREE.Group();
  try {
    for (const { places, lease } of ready) {
      lease.scene.updateMatrixWorld(true);
      lease.scene.traverse(o => {
        if (!o.isMesh || !o.geometry.index || !o.geometry.attributes.color) return;
        const key = o.material.name || 'default';
        if (!sets.has(key)) { sets.set(key, { material: o.material, parts: [] }); held.add(lease); }
        for (const p of places) {
          sets.get(key).parts.push({
            geo: o.geometry,
            matrix: m4.clone().compose(V3(...p.at), q4.setFromAxisAngle(UP, p.ry), ONE).multiply(o.matrixWorld),
          });
        }
      });
    }
    group.name = 'Halden registered props';
    for (const { material, parts } of sets.values()) {
      const m = new THREE.Mesh(mergeParts(parts), material);
      m.matrixAutoUpdate = false;
      group.add(m);
    }
    pl.group.add(group);
    state.group = group;
    state.leases = [...held];
  } catch {
    group.removeFromParent();group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
    held.clear();
  } finally {
    for (const { lease } of ready) if (!state?.leases.includes(lease)) lease.release();
  }
}
