// Exact indexing for large immutable triangle batches. Only identical complete
// vertex attributes share an index; flat normals, tint and surface tags stay
// byte-for-byte unchanged, and the index preserves original triangle order.
import * as THREE from 'three';

// Building geometry throws away several times what it keeps. Left to the
// collector, that sits in memory for minutes: hand it back at once instead.
// Only for a buffer nothing will read again. Older browsers simply collect it.
export const freeBuffer = buffer => { if (buffer.byteLength > 4096) buffer.transfer?.(0); };
// change() compacts a geometry only the caller holds; the arrays it replaced are freed.
export function freeReplaced(geometry, change) {
  const before = Object.values(geometry.attributes).map(a => a.array.buffer);
  change(geometry);
  const kept = new Set([...Object.values(geometry.attributes), geometry.index].map(a => a?.array.buffer));
  for (const b of before) if (!kept.has(b)) freeBuffer(b);
  return geometry;
}

// Hulls of one type share arrays. Each geometry that holds them is counted, and
// the last to be dropped frees them; a geometry never held is left alone.
const users = new WeakMap(), held = new WeakMap();
export function holdArrays(geometry) {
  if (held.has(geometry)) return;
  const list = [...new Set([...Object.values(geometry.attributes), geometry.index].filter(Boolean).map(a => a.array.buffer))];
  held.set(geometry, list); for (const b of list) users.set(b, (users.get(b) || 0) + 1);
}
export function dropArrays(geometry) {
  for (const b of held.get(geometry) ?? []) { const n = users.get(b) - 1; users.set(b, n); if (!n) freeBuffer(b); }
  held.delete(geometry);
}
// A held geometry's float normals become 8-bit ones, enough for lighting. Copies under one key share a single array.
const packed = new Map();
export function packHeldNormals(geometry, key) {
  const from = geometry.attributes.normal?.array, list = held.get(geometry); if (!list || !(from instanceof Float32Array)) return;
  let a = new Int8Array(from.length); for (let i = 0; i < a.length; i++) a[i] = Math.round(from[i] * 127);
  const prior = packed.get(key)?.deref();
  if (prior?.length === a.length && a.every((v, i) => v === prior[i])) { freeBuffer(a.buffer); a = prior; } else if (typeof WeakRef === 'function') packed.set(key, new WeakRef(a));
  geometry.setAttribute('normal', new THREE.BufferAttribute(a, 3, true));
  const old = from.buffer, n = users.get(old) - 1; users.set(old, n); if (!n) freeBuffer(old);
  list[list.indexOf(old)] = a.buffer; users.set(a.buffer, (users.get(a.buffer) || 0) + 1);
}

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
  freeBuffer(slots.buffer);
  const stride = attrs.reduce((sum, { array, size }) => sum + array.BYTES_PER_ELEMENT * size, 0);
  const short = count <= 65536;
  // Avoid a larger buffer or a negligible saving. Scratch arrays are temporary.
  if (stride * count + n * (short ? 2 : 4) >= stride * n * .98) { freeBuffer(rows.buffer); freeBuffer(index.buffer); return geometry; }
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
  freeBuffer(rows.buffer); if (short) freeBuffer(index.buffer);
  return geometry;
}
