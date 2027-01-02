// Bounded intake for digest-pinned, self-contained glTF 2.0 GLBs. Full Khronos
// validation runs at compile time. This guard runs before parsers/transcoders.
import { assetBudget, checkAssetBudget } from './asset-budget.js';

const MESHOPT = 'EXT_meshopt_compression', BASIS = 'KHR_texture_basisu', INSTANCING = 'EXT_mesh_gpu_instancing';
const supported = new Set([MESHOPT, BASIS, INSTANCING, 'KHR_mesh_quantization', 'KHR_texture_transform', 'KHR_materials_unlit']);
const widths = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const sizes = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const whole = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
function check(condition, field) {
  if (!condition) throw new Error(`glTF asset: invalid ${field}`);
}
function table(list, max, label) {
  check(Array.isArray(list) && list.length <= max, label);
  return list;
}
function row(list, index, label) {
  check(whole(index, 0, list.length - 1), label);
  return list[index];
}

export function glbChunks(buffer) {
  check(buffer instanceof ArrayBuffer && buffer.byteLength >= 32, 'GLB size');
  const header = new DataView(buffer);
  const at = offset => header.getUint32(offset, true);
  check(at(0) === 0x46546c67 && at(4) === 2 && at(8) === buffer.byteLength, 'GLB header');
  const length = at(12), binHeader = 20 + length;
  check(length % 4 === 0 && binHeader + 8 <= buffer.byteLength && at(16) === 0x4e4f534a, 'JSON chunk');
  const binLength = at(binHeader);
  check(binLength % 4 === 0 && at(binHeader + 4) === 0x004e4942 && binHeader + 8 + binLength === buffer.byteLength, 'BIN chunk');
  const json = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(buffer, 20, length)));
  check(json.asset?.version === '2.0', 'glTF version');
  return { json, bin: new Uint8Array(buffer, binHeader + 8, binLength) };
}

function textureAllocation(bytes, maxSize) {
  const signature = [0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb, 0x0d, 0x0a, 0x1a, 0x0a];
  check(bytes.byteLength >= 104 && signature.every((n, i) => n === bytes[i]), 'KTX2 header');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const at = offset => view.getUint32(offset, true);
  const u64 = offset => Number(view.getBigUint64(offset, true));
  const width = at(20), height = at(24), levels = at(40);
  const powerOfTwo = n => whole(n, 4, maxSize) && (n & (n - 1)) === 0;
  check(at(12) === 0 && at(16) === 1 && powerOfTwo(width) && powerOfTwo(height) &&
    at(28) === 0 && at(32) === 0 && at(36) === 1 && [0, 1, 2].includes(at(44)), '2D Basis texture profile');
  check(levels === 1 || levels === 1 + Math.log2(Math.max(width, height)), 'KTX2 mip chain');
  check(80 + levels * 24 <= bytes.byteLength, 'KTX2 level table');
  for (const [offset, length] of [[at(48), at(52)], [at(56), at(60)], [u64(64), u64(72)]]) {
    check(whole(offset, 0, bytes.byteLength) && whole(length, 0, bytes.byteLength - offset), 'KTX2 metadata range');
  }
  let allocation = 0;
  for (let i = 0; i < levels; i++) {
    const entry = 80 + 24 * i, offset = u64(entry), length = u64(entry + 8);
    const pixels = Math.max(1, width >> i) * Math.max(1, height >> i);
    check(whole(offset, 80 + levels * 24, bytes.byteLength) && whole(length, 1, bytes.byteLength - offset) &&
      whole(u64(entry + 16), 0, Math.max(16, pixels * 4)), 'KTX2 mip range');
    allocation += Math.max(16, pixels * 4); // includes the RGBA fallback and small block-compressed mips
  }
  return { allocation, size: Math.max(width, height) };
}

export function inspectGltfAsset(buffer, category, tier) {
  const limits = assetBudget(category, tier);
  check(buffer?.byteLength <= limits.bytes, 'file size budget');
  const { json: j, bin } = glbChunks(buffer);
  const extensions = table(j.extensionsUsed ?? [], supported.size, 'extensions');
  check(extensions.every(ext => supported.has(ext)) &&
    table(j.extensionsRequired ?? [], supported.size, 'required extensions').every(ext => extensions.includes(ext)), 'extensions');

  const buffers = table(j.buffers, 2, 'buffers');
  check(buffers.length > 0 && buffers.every(b => b && !Object.hasOwn(b, 'uri')) &&
    whole(buffers[0].byteLength, bin.byteLength - 3, bin.byteLength), 'external or invalid buffers');
  if (buffers.length === 2) {
    check(j.extensionsRequired?.includes(MESHOPT) && buffers[1].extensions?.[MESHOPT]?.fallback === true &&
      whole(buffers[1].byteLength, 1, limits.geometryBytes), 'meshopt fallback buffer');
  }

  const views = table(j.bufferViews, 2048, 'buffer views');
  for (const v of views) {
    const offset = v.byteOffset ?? 0, compressed = v.extensions?.[MESHOPT];
    const source = row(buffers, v.buffer, 'view buffer');
    check(whole(offset, 0, source.byteLength) && whole(v.byteLength, 1, source.byteLength - offset) &&
      (v.byteStride == null || whole(v.byteStride, 4, 252) && v.byteStride % 4 === 0), 'buffer view range');
    check(v.buffer === 0 || compressed, 'missing compressed view');
    if (!compressed) continue;
    const { byteOffset = 0, byteLength, byteStride, count, mode, filter = 'NONE' } = compressed;
    const strideValid = mode === 'ATTRIBUTES' ? whole(byteStride, 4, 252) && byteStride % 4 === 0 : [2, 4].includes(byteStride);
    check(extensions.includes(MESHOPT) && compressed.buffer === 0 &&
      whole(byteOffset, 0, bin.byteLength) && whole(byteLength, 1, bin.byteLength - byteOffset) &&
      strideValid && whole(count, 1, limits.geometryBytes) && count * byteStride === v.byteLength &&
      (!v.byteStride || v.byteStride === byteStride) && ['ATTRIBUTES', 'TRIANGLES', 'INDICES'].includes(mode) &&
      ['NONE', 'OCTAHEDRAL', 'QUATERNION', 'EXPONENTIAL'].includes(filter), 'meshopt view');
  }
  const accessors = table(j.accessors, 3072, 'accessors');
  for (const a of accessors) {
    const v = row(views, a.bufferView, 'accessor view');
    const size = sizes[a.componentType] * widths[a.type], stride = v.byteStride ?? size, offset = a.byteOffset ?? 0;
    check(size && !a.sparse && stride >= size && offset % sizes[a.componentType] === 0 &&
      whole(offset, 0, v.byteLength) && whole(a.count, 1, limits.geometryBytes) &&
      (a.count - 1) * stride + size + offset <= v.byteLength, 'accessor range');
  }

  let textureBytes = 0, textureSize = 0;
  const images = table(j.images ?? [], 16, 'images');
  const textures = table(j.textures ?? [], 16, 'textures');
  const imageViews = new Set();
  const allocations = images.map(image => {
    check(image.mimeType === 'image/ktx2' && !Object.hasOwn(image, 'uri'), 'external or unsupported image');
    const view = row(views, image.bufferView, 'image buffer view');
    check(view.buffer === 0 && !view.extensions?.[MESHOPT], 'compressed image buffer view');
    imageViews.add(image.bufferView);
    const from = view.byteOffset ?? 0;
    const info = textureAllocation(bin.subarray(from, from + view.byteLength), limits.textureSize);
    textureSize = Math.max(textureSize, info.size);
    return info.allocation;
  });
  for (const texture of textures) {
    check(j.extensionsRequired?.includes(BASIS) && texture.source == null, 'Basis texture binding');
    textureBytes += row(allocations, texture.extensions?.[BASIS]?.source, 'texture source');
  }
  check(images.length === new Set(textures.map(t => t.extensions[BASIS].source)).size, 'unreferenced image');
  // A texture used with two colour spaces or UV transforms can be uploaded
  // twice. Charge each authored binding as well as each declared texture.
  let textureBindings = 0;
  for (const material of table(j.materials ?? [], 64, 'materials')) {
    for (const binding of [material.normalTexture, material.occlusionTexture, material.emissiveTexture,
      material.pbrMetallicRoughness?.baseColorTexture, material.pbrMetallicRoughness?.metallicRoughnessTexture]) {
      if (!binding) continue;
      const texture = row(textures, binding.index, 'material texture');
      textureBindings += allocations[texture.extensions[BASIS].source];
    }
  }
  textureBytes = Math.max(textureBytes, textureBindings);

  let geometryBytes = views.reduce((sum, v, i) => sum + (imageViews.has(i) ? 0 : v.byteLength), 0);
  let triangles = 0, draws = 0;
  const meshes = table(j.meshes, 144, 'meshes'), nodes = table(j.nodes, 256, 'nodes');
  const seen = new Set(), seenMeshes = new Set();
  function visit(index, depth = 0) {
    const node = row(nodes, index, 'node index');
    check(depth <= 24 && !seen.has(index) && node.camera == null, 'node tree');
    seen.add(index);
    const instancing = node.extensions?.[INSTANCING];
    if (node.mesh != null) {
      const mesh = row(meshes, node.mesh, 'mesh reference');
      seenMeshes.add(node.mesh);
      let instances = 1;
      if (instancing) {
        const attributes = Object.values(instancing.attributes ?? {});
        check(extensions.includes(INSTANCING) && attributes.length > 0, 'instance attributes');
        instances = row(accessors, attributes[0], 'instance accessor').count;
        check(attributes.every(id => row(accessors, id, 'instance accessor').count === instances), 'instance count');
      }
      for (const primitive of table(mesh.primitives, 32, 'primitives')) {
        check(primitive.mode == null || primitive.mode === 4, 'triangle primitive mode');
        const position = row(accessors, primitive.attributes?.POSITION, 'position accessor');
        check(position.type === 'VEC3', 'positions');
        const count = primitive.indices == null ? position.count : row(accessors, primitive.indices, 'index accessor').count;
        check(count % 3 === 0, 'triangle count');
        draws++;
        triangles += count / 3 * instances;
        geometryBytes += instancing ? instances * 64 : 0;
      }
    }
    for (const child of table(node.children ?? [], 256, 'children')) visit(child, depth + 1);
  }
  check(j.scenes?.length === 1 && (j.scene ?? 0) === 0, 'default scene');
  for (const index of table(j.scenes[0].nodes, 256, 'scene roots')) visit(index);
  check(seen.size === nodes.length && seenMeshes.size === meshes.length, 'unreachable payload');
  check(triangles > 0, 'empty mesh');
  table(j.animations ?? [], 24, 'animations');
  table(j.skins ?? [], 8, 'skins');
  const metrics = { bytes: buffer.byteLength, triangles, draws, geometryBytes, textureBytes, textureSize };
  checkAssetBudget(metrics, category, tier);
  return { json: j, metrics };
}
