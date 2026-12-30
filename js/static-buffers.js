// Exact indexing for large immutable triangle batches. Only identical complete
// vertex attributes share an index; flat normals, tint and surface tags stay
// byte-for-byte unchanged, and the index preserves original triangle order.
import * as THREE from 'three';

export function indexStaticBatch(geometry) {
  const n = geometry.attributes.position?.count || 0;
  if (geometry.index || n < 1000 || n % 3 !== 0 || geometry.groups.length) return geometry;
  const attrs = Object.entries(geometry.attributes).map(([name, a]) => {
    const array = a.array;
    if (!array || a.isInterleavedBufferAttribute || a.count !== n ||
        ![1, 2, 4].includes(array.BYTES_PER_ELEMENT)) return null;
    const words = array.BYTES_PER_ELEMENT === 4
      ? new Uint32Array(array.buffer, array.byteOffset, array.length) : array;
    return { name, a, array, words, size: a.itemSize };
  });
  if (attrs.some(a => !a)) return geometry;
  let cap = 1;
  while (cap < n * 1.5) cap *= 2;
  const slots = new Uint32Array(cap), rows = new Uint32Array(n), index = new Uint32Array(n);
  let count = 0;
  function hash(i) {
    let h = 2166136261;
    for (let q = 0; q < attrs.length; q++) {
      const words = attrs[q].words, size = attrs[q].size;
      for (let j = 0; j < size; j++) h = Math.imul(h ^ words[i * size + j], 16777619);
    }
    return h & (cap - 1); // the slot, a small integer: the whole hash would be boxed per vertex
  }
  function equal(i, k) {
    for (let q = 0; q < attrs.length; q++) {
      const words = attrs[q].words, size = attrs[q].size;
      for (let j = 0; j < size; j++)
        if (words[i * size + j] !== words[k * size + j]) return false;
    }
    return true;
  }
  for (let i = 0; i < n; i++) {
    let s = hash(i);
    while (slots[s] && !equal(i, rows[slots[s] - 1])) s = (s + 1) & (cap - 1);
    if (!slots[s]) { rows[count] = i; slots[s] = ++count; }
    index[i] = slots[s] - 1;
  }
  const stride = attrs.reduce((sum, { array, size }) => sum + array.BYTES_PER_ELEMENT * size, 0);
  const short = count <= 65536;
  // Avoid a larger buffer or a negligible saving. Scratch arrays are temporary.
  if (stride * count + n * (short ? 2 : 4) >= stride * n * .98) return geometry;
  for (const { name, a, array, words, size } of attrs) {
    const compact = new array.constructor(count * size);
    const out = array.BYTES_PER_ELEMENT === 4 ? new Uint32Array(compact.buffer) : compact;
    for (let i = 0; i < count; i++)
      for (let j = 0; j < size; j++) out[i * size + j] = words[rows[i] * size + j];
    const replacement = new a.constructor(compact, size, a.normalized); // keeps half floats half floats
    replacement.name = a.name; replacement.setUsage(a.usage);
    geometry.setAttribute(name, replacement);
  }
  geometry.setIndex(new THREE.BufferAttribute(short ? new Uint16Array(index) : index, 1));
  return geometry;
}
