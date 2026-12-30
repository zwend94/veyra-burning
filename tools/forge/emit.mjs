// Turns a forge mesh into a GLB the game already accepts: bakes occlusion, edge
// wear and grime into vertex colour, welds, stores smooth normals, and packs
// with meshopt. Three materials with the library's names, so regional finishes
// in js/regional-asset-variants.js and the surface finish keep working.
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { GLOW, METAL, MATTE, add, cross, dot, lerp, mul, stream, sub, unit } from './mesh.mjs';

const require = createRequire(pathToFileURL(join(resolve(process.env.VEYRA_ASSET_TOOLS ?? '.'), 'package.json')));
const { MeshoptEncoder } = require('meshoptimizer');
const { validateBytes } = require('gltf-validator');
await MeshoptEncoder.ready;

const normalOf = p => {
  // Newell: right for quads that are not quite flat and for repeated corners.
  const n = [0, 0, 0];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); });
  return n;
};

// Any-hit rays against a bounding-volume tree over the model's own triangles.
function occluder(tris) {
  const boxes = tris.map(t => [0, 1, 2].map(k => [Math.min(t[0][k], t[1][k], t[2][k]), Math.max(t[0][k], t[1][k], t[2][k])]));
  function build(ids) {
    const b = [0, 1, 2].map(k => ids.reduce((r, i) => [Math.min(r[0], boxes[i][k][0]), Math.max(r[1], boxes[i][k][1])], [Infinity, -Infinity]));
    if (ids.length <= 4) return { b, ids };
    const k = [0, 1, 2].sort((i, j) => (b[j][1] - b[j][0]) - (b[i][1] - b[i][0]))[0];
    const order = [...ids].sort((i, j) => boxes[i][k][0] + boxes[i][k][1] - boxes[j][k][0] - boxes[j][k][1] || i - j), half = order.length >> 1;
    return { b, left: build(order.slice(0, half)), right: build(order.slice(half)) };
  }
  const root = build(tris.map((_, i) => i));
  const hits = (t, o, d, reach) => {
    const e = sub(t[1], t[0]), f = sub(t[2], t[0]), h = cross(d, f), a = dot(e, h);
    if (Math.abs(a) < 1e-9) return false;
    const s = sub(o, t[0]), u = dot(s, h) / a; if (u < 0 || u > 1) return false;
    const q = cross(s, e), v = dot(d, q) / a; if (v < 0 || u + v > 1) return false;
    const l = dot(f, q) / a; return l > 1e-4 && l < reach;
  };
  return (o, d, reach) => {
    const stack = [root];
    while (stack.length) {
      const n = stack.pop();
      let near = 0, far = reach;
      for (let k = 0; k < 3 && near <= far; k++) {
        const i = 1 / (d[k] || 1e-12), a = (n.b[k][0] - o[k]) * i, b = (n.b[k][1] - o[k]) * i;
        near = Math.max(near, Math.min(a, b)); far = Math.min(far, Math.max(a, b));
      }
      if (near > far) continue;
      if (n.ids) { for (const i of n.ids) if (hits(tris[i], o, d, reach)) return true; } else stack.push(n.left, n.right);
    }
    return false;
  };
}
const RAYS = Array.from({ length: 40 }, (_, i) => {
  const r = Math.sqrt((i + .5) / 40), a = i * 2.399963;
  return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)];
});

// Colour, normal and occlusion for every corner. `reach` is how far, in metres,
// a neighbouring part still darkens a surface.
// `shared` reuses one occlusion sample for corners at the same place facing the
// same way, which dense imported meshes are full of. Forge recipes leave it off.
export function bake(mesh, { reach = 1.6, grime = .22, floor = null, seed = 'forge', shared = false } = {}) {
  const faces = mesh.faces.map(f => {
    const raw = normalOf(f.p), size = Math.hypot(...raw);
    return size > 1e-9 ? { ...f, n: mul(raw, 1 / size), w: size * (f.soft ? 1e-4 : 1) } : null;
  }).filter(Boolean);
  const key = p => p.map(v => Math.round(v * 5e3)).join();
  const near = new Map();
  for (const f of faces) for (const p of f.p) { const k = f.g + ':' + key(p); if (!near.has(k)) near.set(k, []); near.get(k).push(f); }
  const blocked = occluder(faces.filter(f => f.m !== GLOW).flatMap(f => f.p.slice(2).map((_, i) => [f.p[0], f.p[i + 1], f.p[i + 2]])));
  const ys = faces.flatMap(f => f.p.map(p => p[1])), low = floor ?? Math.min(...ys), tall = Math.max(...ys) - low || 1;
  const rnd = stream(seed), panels = new Map(), sampled = new Map();
  for (const f of faces) {
    if (!panels.has(f.g)) panels.set(f.g, .955 + rnd() * .09);
    const mid = mul(f.p.reduce(add, [0, 0, 0]), 1 / f.p.length), limit = Math.cos(f.crease * Math.PI / 180) - 1e-6;
    // `cc` is a colour per corner, for imported models sampled from a texture.
    f.v = f.p.map((p, corner) => {
      const paint = f.cc?.[corner] ?? f.c;
      const beside = near.get(f.g + ':' + key(p)).filter(o => o === f || dot(o.n, f.n) >= limit);
      const n = unit(beside.reduce((s, o) => add(s, mul(o.n, o.w)), [0, 0, 0]));
      if (!f.ao) return { p, n, c: paint };
      const s = unit(cross(n, Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), t = cross(n, s);
      // Start a little inside the face, so a part standing on the corner
      // darkens it instead of blacking it out.
      const from = shared ? add(p, mul(n, .006)) : add(lerp(p, mid, .12), mul(f.n, .006));
      const spot = shared && key(p) + ':' + n.map(v => Math.round(v * 8)).join();
      let open = shared ? sampled.get(spot) : undefined;
      if (open === undefined) {
        open = 0;
        for (const [x, y, z] of RAYS) if (!blocked(from, add(add(mul(s, x), mul(t, y)), mul(n, z)), reach)) open++;
        if (shared) sampled.set(spot, open);
      }
      const light = .42 + .58 * (open / RAYS.length) ** .8;
      const dirt = 1 - grime * (1 - Math.min(1, (p[1] - low) / tall * 1.8)) * (n[1] < -.4 ? 1.2 : .8);
      const lift = 1 + .22 * f.wear;
      return { p, n, c: paint.map(v => Math.min(1, v * light * dirt * lift * panels.get(f.g) + .02 * f.wear)) };
    });
  }
  return faces;
}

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
