// Writes a baked recipe as the library's `gltf2` GLB: one node, one draw per
// material, quantised attributes (positions in 16 bits across the model's box,
// 20 bytes a vertex). Plain KHR_mesh_quantization, so neither the builder nor the
// game needs a compression package. Material names are the library's own.
import { GLOW, MATTE, METAL, sub } from '../forge/mesh.mjs';

const MATERIALS = {
  [MATTE]: { name: 'Workshop matte', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: .04, roughnessFactor: .72 } },
  [GLOW]: { name: 'Screen and strip glow', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: .85 }, extensions: { KHR_materials_unlit: {} } },
  [METAL]: { name: 'Brushed metal', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: .72, roughnessFactor: .36 } },
};
const pad = (b, fill = 0) => Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4, fill)]);
const STRIDE = 20;

export function write(id, faces, slots, [lo, hi]) {
  // One scale on all axes keeps normals true under the node transform.
  const mid = lo.map((v, k) => (v + hi[k]) / 2), scale = Math.max(...lo.map((v, k) => hi[k] - v)) / 2 / 32767;
  const json = { asset: { version: '2.0', generator: 'Veyra expansion kits' }, scene: 0, scenes: [{ nodes: [0] }],
    nodes: [{ name: 'assetNode_0', mesh: 0, translation: mid, scale: [scale, scale, scale] }], meshes: [{ name: id, primitives: [] }], materials: [],
    accessors: [], bufferViews: [], buffers: [], extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'] };
  if (slots.includes(GLOW)) json.extensionsUsed.push('KHR_materials_unlit');
  const parts = []; let offset = 0, triangles = 0;
  const view = (bytes, rest) => { json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, ...rest }); const p = pad(bytes); parts.push(p); offset += p.length; return json.bufferViews.length - 1; };
  for (const m of slots) {
    const seen = new Map(), vertices = [], indices = [];
    const vertex = v => {
      const q = [...v.p.map((x, k) => Math.round((x - mid[k]) / scale)), ...v.n.map(x => Math.round(x * 127)), ...v.c.map(x => Math.round(x * 65535))], key = q.join();
      if (!seen.has(key)) { seen.set(key, vertices.length); vertices.push(q); }
      return seen.get(key);
    };
    for (const f of faces) if (f.m === m && !f.hidden) {
      const ids = f.v.map(vertex);
      const swap = ids.length === 4 && Math.hypot(...sub(f.p[1], f.p[3])) < Math.hypot(...sub(f.p[0], f.p[2])) - 1e-6;
      const order = swap ? [ids[1], ids[2], ids[3], ids[0]] : ids;
      for (let i = 1; i + 1 < order.length; i++) if (new Set([order[0], order[i], order[i + 1]]).size === 3) indices.push(order[0], order[i], order[i + 1]);
    }
    if (!indices.length || vertices.length > 65535) throw Error(`${id}: material slot ${m} is empty or too large`);
    const data = Buffer.alloc(vertices.length * STRIDE);
    vertices.forEach((v, i) => { const o = i * STRIDE; for (let k = 0; k < 3; k++) { data.writeInt16LE(v[k], o + k * 2); data.writeInt8(v[3 + k], o + 8 + k); data.writeUInt16LE(v[6 + k], o + 12 + k * 2); } data.writeUInt16LE(65535, o + 18); });
    const vb = view(data, { byteStride: STRIDE, target: 34962 }), ib = view(Buffer.from(Uint16Array.from(indices).buffer), { target: 34963 });
    const range = pick => [0, 1, 2].map(k => vertices.reduce((r, v) => pick(r, v[k]), vertices[0][k])), accessor = o => json.accessors.push(o) - 1;
    json.meshes[0].primitives.push({ attributes: {
      POSITION: accessor({ bufferView: vb, componentType: 5122, type: 'VEC3', count: vertices.length, min: range(Math.min), max: range(Math.max) }),
      NORMAL: accessor({ bufferView: vb, byteOffset: 8, componentType: 5120, normalized: true, type: 'VEC3', count: vertices.length }),
      COLOR_0: accessor({ bufferView: vb, byteOffset: 12, componentType: 5123, normalized: true, type: 'VEC4', count: vertices.length }),
    }, indices: accessor({ bufferView: ib, componentType: 5123, type: 'SCALAR', count: indices.length }), material: json.materials.push(MATERIALS[m]) - 1 });
    triangles += indices.length / 3;
  }
  const bin = Buffer.concat(parts); json.buffers.push({ byteLength: bin.length });
  const meta = pad(Buffer.from(JSON.stringify(json)), 32), head = Buffer.alloc(20), tail = Buffer.alloc(8);
  head.write('glTF'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + meta.length + bin.length, 8); head.writeUInt32LE(meta.length, 12); head.write('JSON', 16);
  tail.writeUInt32LE(bin.length); tail.write('BIN\0', 4);
  return { bytes: Buffer.concat([head, meta, tail, bin]), triangles };
}
