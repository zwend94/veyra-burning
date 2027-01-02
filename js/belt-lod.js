// The Karrow Belt by distance. Its seven hundred rocks cost 900,000 triangles wherever the camera is. Only the rocks a
// pilot is close to, for their size, are drawn whole; the rest, in the same places, are drawn from a quarter of them.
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
export function createBeltLod({ step = 40 } = {}) {
  let sets = null, last = null; const M = new THREE.Matrix4(), p = V3();
  const fill = (mesh, list, all) => { mesh.count = list.length; mesh.visible = list.length > 0; list.forEach((n, i) => { M.fromArray(all, n * 16); mesh.setMatrixAt(i, M); }); mesh.instanceMatrix.needsUpdate = true; };
  return {
    // How many rocks are drawn whole, and how many from the coarse copy.
    get shown() { return sets ? sets.reduce((a, s) => [a[0] + s.mesh.count, a[1] + (s.far?.count ?? 0)], [0, 0]) : [0, 0]; },
    watch(meshes) {
      last = null;
      sets = meshes.map(mesh => ({ mesh, far: null, all: mesh.instanceMatrix.array.slice(0, mesh.count * 16), n: mesh.count, near: null, size: Array.from({ length: mesh.count }, (_, i) => { mesh.getMatrixAt(i, M); return M.getMaxScaleOnAxis(); }) }));
    },
    update(eye) {
      if (!sets || last && last.distanceTo(eye) < step) return; last = (last || V3()).copy(eye);
      for (const s of sets) {
        const close = [], off = [];
        for (let i = 0; i < s.n; i++) { const e = i * 16 + 12, d = p.set(s.all[e], s.all[e + 1], s.all[e + 2]).distanceTo(eye); (d < 220 + s.size[i] * (s.near?.has(i) ? 6.6 : 6) ? close : off).push(i); }
        if (s.near && s.near.size === close.length && close.every(i => s.near.has(i))) continue;
        if (!s.far) { const m = s.mesh; s.far = new THREE.InstancedMesh(farRock(m.geometry), m.material, s.n); s.far.frustumCulled = false; s.far.castShadow = m.castShadow; s.far.receiveShadow = m.receiveShadow; s.far.userData = m.userData; m.parent?.add(s.far); }
        s.near = new Set(close); fill(s.mesh, close, s.all); fill(s.far, off, s.all);
      }
    },
  };
}
