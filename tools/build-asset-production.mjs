// Original authored slice. Uses pinned, optional offline compiler dependencies
// and emits the same standard GLBs accepted from DCC export.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { glbChunks } from '../js/asset-gltf-profile.js';
import { workshop } from './asset-shapes.mjs';
import { dockhandUltra } from './build-cast-assets.mjs';
import { tableSet } from './build-interior-assets.mjs';
import { kharuunHab } from './build-kit-assets.mjs';
import { shuttle } from './build-orbital-assets.mjs';
import { rows } from './registry/production-tiers.mjs';
import { arrayBuffer, describeProductionAsset } from './asset-production.mjs';

const prefix = resolve(process.env.VEYRA_ASSET_TOOLS ?? '.');
const require = createRequire(pathToFileURL(join(prefix, 'package.json')));
const { MeshoptEncoder } = require('meshoptimizer');
const { validateBytes } = require('gltf-validator');
await MeshoptEncoder.ready;

const pad = (bytes, fill = 0) => Buffer.concat([bytes, Buffer.alloc((4 - bytes.length % 4) % 4, fill)]);
function encode(json, bin) {
  const metadata = pad(Buffer.from(JSON.stringify(json)), 32);
  const binary = pad(bin);
  const head = Buffer.alloc(20), tail = Buffer.alloc(8);
  head.write('glTF'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + metadata.length + binary.length, 8);
  head.writeUInt32LE(metadata.length, 12); head.write('JSON', 16);
  tail.writeUInt32LE(binary.length); tail.write('BIN\0', 4);
  return Buffer.concat([head, metadata, tail, binary]);
}

function texture(temp) {
  // Deterministic sRGB paint grain and staggered anodized panels. Vertex
  // colours still supply the shuttle's original cream, teal and copper tones.
  const size = 256, tga = Buffer.alloc(18 + size * size * 3);
  tga[2] = 2; tga.writeUInt16LE(size, 12); tga.writeUInt16LE(size, 14); tga[16] = 24; tga[17] = 32;
  let seed = 387475;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const row = y >> 5, u = (x + (row % 2) * 32) % 64, v = y % 32;
    const dark = u < 2 || v < 2 ? 38 : u > 61 || v > 29 ? 12 : 0;
    const tone = 232 - dark + (seed >>> 29) + (row % 3) * 4 + Math.round(5 * Math.sin(y * 1.2));
    tga.fill(tone, 18 + (y * size + x) * 3, 21 + (y * size + x) * 3);
  }
  const input = join(temp, 'shuttle-plating.tga'), output = join(temp, 'shuttle-plating.ktx2');
  writeFileSync(input, tga);
  const binary = process.env.VEYRA_BASISU ?? join(prefix, 'node_modules/basis_universal/bin/basisu');
  execFileSync(binary, ['-file', input, '-output_file', output, '-ktx2', '-mipmap', '-no_multithreading', '-q', '185']);
  return readFileSync(output);
}

function compile(raw, { map, meshopt }) {
  const { json, bin } = glbChunks(arrayBuffer(raw));
  const chunks = [Buffer.from(bin)];
  let bytes = bin.byteLength;
  const append = input => {
    const offset = bytes, segment = pad(Buffer.from(input));
    chunks.push(segment); bytes += segment.length;
    return { buffer: 0, byteOffset: offset, byteLength: input.byteLength };
  };
  json.asset.generator = 'Veyra production asset compiler';
  json.nodes.forEach((node, i) => {
    node.extras = { part: node.name };
    node.name = 'assetNode_' + i;
  });
  const extensions = new Set(json.extensionsUsed);
  const required = new Set(json.extensionsRequired);
  if (map) {
    extensions.add('KHR_texture_basisu'); required.add('KHR_texture_basisu');
    json.images = [{ bufferView: json.bufferViews.push(append(map)) - 1, mimeType: 'image/ktx2' }];
    json.textures = [{ extensions: { KHR_texture_basisu: { source: 0 } } }];
    const material = 0;
    json.materials[material].pbrMetallicRoughness.baseColorTexture = { index: 0 };
    for (const mesh of json.meshes) for (const primitive of mesh.primitives) {
      if (primitive.material !== material) continue;
      const a = json.accessors[primitive.attributes.POSITION], v = json.bufferViews[a.bufferView];
      const source = new DataView(bin.buffer, bin.byteOffset + v.byteOffset, v.byteLength);
      const coords = Buffer.alloc(a.count * 8);
      for (let i = 0; i < a.count; i++) {
        const x = source.getFloat32(i * 12, true), y = source.getFloat32(i * 12 + 4, true), z = source.getFloat32(i * 12 + 8, true);
        coords.writeFloatLE(.29*x + .095*z, i*8);
        coords.writeFloatLE(.33*y + .195*z, i*8 + 4);
      }
      const bufferView = json.bufferViews.push({ ...append(coords), target: 34962 }) - 1;
      primitive.attributes.TEXCOORD_0 = json.accessors.push({ bufferView, componentType: 5126, type: 'VEC2', count: a.count }) - 1;
    }
  }
  const binary = Buffer.concat(chunks);
  if (!meshopt) {
    json.buffers[0].byteLength = bytes;
    json.extensionsUsed = [...extensions];
    if (required.size) json.extensionsRequired = [...required];
    return encode(json, binary);
  }

  // Compress only accessors whose saved bytes justify the buffer-view metadata
  // and decode. No encode-side reorder changes indices, topology or animation.
  const packed = [];
  let written = 0, unpacked = 0;
  const access = new Map(json.accessors.map(a => [a.bufferView, a]));
  for (const [i, view] of json.bufferViews.entries()) {
    const a = access.get(i);
    const mode = view.target === 34963 ? 'TRIANGLES' : 'ATTRIBUTES';
    const stride = a ? view.byteLength / a.count : 0;
    const original = binary.subarray(view.byteOffset, view.byteOffset + view.byteLength);
    const encoded = view.target && a && stride ? MeshoptEncoder.encodeGltfBuffer(original, a.count, stride, mode) : null;
    const start = written;
    const profitable = encoded && encoded.byteLength + 220 < original.byteLength;
    const output = pad(profitable ? encoded : original);
    packed.push(output); written += output.byteLength;
    if (!profitable) { view.byteOffset = start; continue; }
    extensions.add('EXT_meshopt_compression'); required.add('EXT_meshopt_compression');
    view.extensions = { EXT_meshopt_compression: { buffer: 0, byteOffset: start, byteLength: encoded.byteLength,
      byteStride: stride, count: a.count, mode } };
    view.buffer = 1; view.byteOffset = unpacked;
    unpacked += pad(original).byteLength;
  }
  json.extensionsUsed = [...extensions]; if (required.size) json.extensionsRequired = [...required];
  json.buffers = [{ byteLength: written }];
  if (unpacked) json.buffers.push({ byteLength: unpacked, extensions: { EXT_meshopt_compression: { fallback: true } } });
  return encode(json, Buffer.concat(packed));
}

const workdir = mkdtempSync(join(process.cwd(), '.asset-compile-'));
try {
  const hab = workshop('kharuun-hab', 'Kharuun settlement dwelling', { shared: true });
  kharuunHab(hab.pen(), 3);
  const geometry = {
    'relief-shuttle-medium': shuttle(1).encode(), 'relief-shuttle-high': shuttle(2).encode(),
    'relief-shuttle-ultra': shuttle(3).encode(), 'kharuun-hab-ultra': hab.encode(),
    'table-set-ultra': tableSet(3).encode(), 'dockhand-ultra': dockhandUltra(),
  };
  const map = texture(workdir);
  const outputs = [];
  for (const [id, row] of Object.entries(rows)) {
    const bytes = compile(geometry[id], { meshopt: row.qualityTier >= 2, map: id === 'relief-shuttle-ultra' ? map : null });
    const { issues } = await validateBytes(bytes, { uri: id + '.glb', maxIssues: 100 });
    if (issues.numErrors) throw new Error(`${id}: ${JSON.stringify(issues.messages.filter(m => m.severity === 0))}`);
    const metrics = await describeProductionAsset(bytes, row);
    console.log(JSON.stringify({ id, ...metrics, validationWarnings: issues.numWarnings }));
    outputs.push([row.path, bytes]);
  }
  for (const [path, bytes] of outputs) writeFileSync('assets/' + path + '.glb', bytes);
} finally {
  rmSync(workdir, { recursive: true, force: true });
}
