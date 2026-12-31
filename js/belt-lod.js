// The Karrow Belt from far off. Its seven hundred rocks cost 900,000 triangles wherever the camera is; from more
// than three kilometres outside the belt the same rocks, in the same places, are drawn from a quarter of them.
import { THREE, V3 } from './core.js';

// A coarser copy of a rock: each corner of an even ball takes the place, colour and mapping of the rock's
// own corner that lies nearest in that direction.
export function farRock(geo, detail = 3) {
  const out = new THREE.IcosahedronGeometry(1, detail), dirs = out.attributes.position, src = geo.attributes, n = src.position.count, a = V3(), b = V3(), pick = [], seen = new Map();
  for (let i = 0; i < dirs.count; i++) {
    a.fromBufferAttribute(dirs, i).normalize(); const key = [a.x, a.y, a.z].map(v => v.toFixed(4)).join();
    if (!seen.has(key)) { let best = 0, top = -2; for (let j = 0; j < n; j++) { b.fromBufferAttribute(src.position, j).normalize(); const d = b.dot(a); if (d > top) { top = d; best = j; } } seen.set(key, best); }
    pick.push(seen.get(key));
  }
  for (const [name, from] of Object.entries(src)) {
    const to = new from.array.constructor(pick.length * from.itemSize);
    pick.forEach((j, i) => { for (let k = 0; k < from.itemSize; k++) to[i * from.itemSize + k] = from.array[j * from.itemSize + k]; });
    out.setAttribute(name, new THREE.BufferAttribute(to, from.itemSize, from.normalized));
  }
  for (const name of Object.keys(out.attributes)) if (!src[name]) out.deleteAttribute(name);
  out.computeVertexNormals(); return out;
}
export function createBeltLod({ center, radius, far = 3000 }) {
  let rocks = null, away = false;
  return {
    get away() { return away; },
    watch(meshes) { rocks = meshes.map(mesh => ({ mesh, near: mesh.geometry, far: null })); away = false; },
    update(eye) {
      if (!rocks) return; const d = eye.distanceTo(center) - radius, now = d > far + (away ? -200 : 200); if (now === away) return; away = now;
      for (const r of rocks) r.mesh.geometry = away ? r.far ||= farRock(r.near) : r.near;
    },
  };
}
