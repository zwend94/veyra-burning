// Turns a forge mesh into a GLB the game already accepts: bakes occlusion, edge
// wear and grime into vertex colour, welds, stores smooth normals, and packs
// with meshopt. Three materials with the library's names, so regional finishes
// in js/regional-asset-variants.js and the surface finish keep working.
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { GLOW, METAL, MATTE, sub } from './mesh.mjs';
export { bake } from './bake.mjs';

const require = createRequire(pathToFileURL(join(resolve(process.env.VEYRA_ASSET_TOOLS ?? '.'), 'package.json')));
const { MeshoptEncoder } = require('meshoptimizer');
const { validateBytes } = require('gltf-validator');
await MeshoptEncoder.ready;

const MATERIALS = {
  [MATTE]: { name: 'Workshop matte', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: .12, roughnessFactor: .58 } },
  [GLOW]: { name: 'Screen and strip glow', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: .85 }, extensions: { KHR_materials_unlit: {} } },
  [METAL]: { name: 'Brushed metal', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: .72, roughnessFactor: .34 } },
};
const pad = (b, fill = 0) => Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4, fill)]);

// buckets: the material slots of the original model, which a variant must match.
export async function encode(id, faces, buckets) {
  const json = { asset: { version: '2.0', generator: 'Veyra forge' }, scene: 0, scenes: [{ nodes: [0] }],
    nodes: [{ name: 'assetNode_0', mesh: 0, extras: { part: id } }], meshes: [{ name: id, primitives: [] }], materials: [],
    accessors: [], bufferViews: [], buffers: [], extensionsUsed: ['EXT_meshopt_compression', 'KHR_mesh_quantization'],
    extensionsRequired: ['EXT_meshopt_compression', 'KHR_mesh_quantization'] };
  if (buckets.includes(GLOW)) json.extensionsUsed.push('KHR_materials_unlit');
  const parts = []; let packed = 0, plain = 0, triangles = 0;
  function view(bytes, count, stride, mode) {
    const coded = Buffer.from(MeshoptEncoder.encodeGltfBuffer(bytes, count, stride, mode)), data = pad(coded);
    const size = count * stride, i = json.bufferViews.push({ buffer: 1, byteOffset: plain, byteLength: size,
      ...(mode === 'ATTRIBUTES' ? { byteStride: stride, target: 34962 } : { target: 34963 }),
      extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: packed, byteLength: coded.length, byteStride: stride, count, mode } } }) - 1;
    parts.push(data); packed += data.length; plain += size + (4 - size % 4) % 4; return i;
  }
  for (const m of buckets) {
    const index = new Map(), vertices = [], indices = [];
    const vertex = v => {
      const q = [...v.p.map(Math.fround), ...v.n.map(x => Math.round(x * 127)), ...v.c.map(x => Math.round(x * 65535))], k = q.join();
      if (!index.has(k)) { index.set(k, vertices.length); vertices.push(q); }
      return index.get(k);
    };
    for (const f of faces) if (f.m === m && !f.hidden) {
      const ids = f.v.map(vertex);
      // Split along the shorter diagonal: baked shading then follows the form.
      const swap = ids.length === 4 && Math.hypot(...sub(f.p[1], f.p[3])) < Math.hypot(...sub(f.p[0], f.p[2])) - 1e-6;
      const order = swap ? [ids[1], ids[2], ids[3], ids[0]] : ids;
      for (let i = 1; i + 1 < order.length; i++) if (new Set([order[0], order[i], order[i + 1]]).size === 3) indices.push(order[0], order[i], order[i + 1]);
    }
    if (!indices.length || vertices.length > 65535) throw Error(id + ': material slot ' + m + ' is empty or too large');
    // Reorders for the vertex cache and renumbers `ordered` in place.
    const ordered = new Uint32Array(indices), [remap, unique] = MeshoptEncoder.reorderMesh(ordered, true, true);
    const sorted = Array(unique); remap.forEach((to, from) => { if (to < unique) sorted[to] = vertices[from]; });
    const n = sorted.length;
    const P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint16Array(n * 4);
    sorted.forEach((v, i) => { P.set(v.slice(0, 3), i * 3); N.set(v.slice(3, 6), i * 4); C.set([...v.slice(6, 9), 65535], i * 4); });
    const range = f => [0, 1, 2].map(k => sorted.reduce((r, v) => f(r, v[k]), sorted[0][k]));
    const accessor = o => json.accessors.push(o) - 1, bytes = a => new Uint8Array(a.buffer);
    json.meshes[0].primitives.push({ attributes: {
      POSITION: accessor({ bufferView: view(bytes(P), n, 12, 'ATTRIBUTES'), componentType: 5126, type: 'VEC3', count: n, min: range(Math.min), max: range(Math.max) }),
      NORMAL: accessor({ bufferView: view(bytes(N), n, 4, 'ATTRIBUTES'), componentType: 5120, normalized: true, type: 'VEC3', count: n }),
      COLOR_0: accessor({ bufferView: view(bytes(C), n, 8, 'ATTRIBUTES'), componentType: 5123, normalized: true, type: 'VEC4', count: n }),
    }, indices: accessor({ bufferView: view(bytes(Uint16Array.from(ordered)), ordered.length, 2, 'TRIANGLES'), componentType: 5123, type: 'SCALAR', count: ordered.length }),
    material: json.materials.push(MATERIALS[m]) - 1 });
    triangles += ordered.length / 3;
  }
  json.buffers.push({ byteLength: packed }, { byteLength: plain, extensions: { EXT_meshopt_compression: { fallback: true } } });
  const meta = pad(Buffer.from(JSON.stringify(json)), 32), bin = Buffer.concat(parts), head = Buffer.alloc(20), tail = Buffer.alloc(8);
  head.write('glTF'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + meta.length + bin.length, 8); head.writeUInt32LE(meta.length, 12); head.write('JSON', 16);
  tail.writeUInt32LE(bin.length); tail.write('BIN\0', 4);
  const bytes = Buffer.concat([head, meta, tail, bin]), { issues } = await validateBytes(new Uint8Array(bytes), { uri: id + '.glb', maxIssues: 50 });
  if (issues.numErrors) throw Error(id + ': ' + JSON.stringify(issues.messages.filter(x => x.severity === 0)));
  return { bytes, triangles, warnings: issues.numWarnings };
}
