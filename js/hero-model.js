// Loader for the one skinned close-up character (assets/characters/valech-hero.glb,
// written by tools/build-valech-hero.mjs). Standard glTF 2.0, but only the subset
// that tool writes: one skin, vertex colour, no textures, extensions or external
// data. The general library loader (asset-library.js) stays unchanged.
import * as T from './vendor/three/build/three.module.min.js';

export const HERO_LIMITS = Object.freeze({ bytes: 640 * 1024, triangles: 28000, draws: 6, bones: 64, timeoutMs: 30000 });
export const HERO_PATH = 'assets/characters/valech-hero.glb';
const ROOT = new URL('../', import.meta.url);
const ok = (cond, what) => { if (!cond) throw new Error('Hero model: ' + what); };
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const WIDTH = { VEC3: 3, VEC4: 4, SCALAR: 1, MAT4: 16 };
const ARRAY = { 5126: Float32Array, 5123: Uint16Array, 5121: Uint8Array };

export function decodeHeroGLB(buffer) {
  ok(buffer instanceof ArrayBuffer && int(buffer.byteLength, 64, HERO_LIMITS.bytes), 'file size');
  const view = new DataView(buffer), at = n => view.getUint32(n, true);
  ok(at(0) === 0x46546c67 && at(4) === 2 && at(8) === buffer.byteLength, 'header');
  const jsonLength = at(12), binAt = 20 + jsonLength;
  ok(jsonLength % 4 === 0 && binAt + 8 <= buffer.byteLength && at(16) === 0x4e4f534a, 'JSON chunk');
  const binLength = at(binAt);
  ok(binLength % 4 === 0 && at(binAt + 4) === 0x004e4942 && binAt + 8 + binLength === buffer.byteLength, 'BIN chunk');
  const j = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(buffer, 20, jsonLength)));
  ok(j?.asset?.version === '2.0' && !j.extensionsUsed && !j.images && !j.textures, 'unsupported document');
  ok(j.buffers?.length === 1 && !j.buffers[0].uri && j.buffers[0].byteLength === binLength, 'external or invalid buffer');
  ok(j.meshes?.length === 1 && j.skins?.length === 1 && Array.isArray(j.nodes) && Array.isArray(j.accessors) && Array.isArray(j.bufferViews), 'document shape');
  const accessor = (i, type, componentType) => {
    const a = j.accessors[i]; ok(a && a.type === type && a.componentType === componentType && int(a.count, 1, 65535), 'accessor');
    const v = j.bufferViews[a.bufferView];
    const size = a.count * WIDTH[type] * ARRAY[componentType].BYTES_PER_ELEMENT;
    ok(v && v.buffer === 0 && int(v.byteOffset, 0, binLength) && v.byteOffset % 4 === 0 && v.byteLength === size && v.byteOffset + size <= binLength, 'buffer layout');
    return new ARRAY[componentType](buffer, binAt + 8 + v.byteOffset, a.count * WIDTH[type]);
  };
  const joints = j.skins[0].joints;
  ok(Array.isArray(joints) && int(joints.length, 1, HERO_LIMITS.bones) && joints.every((n, i) => n === i), 'joints');
  ok(j.nodes.length === joints.length + 1, 'nodes');

  const bones = joints.map(i => {
    const n = j.nodes[i], bone = new T.Bone();
    ok(typeof n.name === 'string' && n.translation?.length === 3 && n.translation.every(Number.isFinite), 'bone');
    bone.name = n.name; bone.position.fromArray(n.translation);
    if (n.extras?.curl) { ok(n.extras.curl.length === 3 && n.extras.curl.every(Number.isFinite), 'curl axis'); bone.userData.curl = new T.Vector3().fromArray(n.extras.curl); }
    return bone;
  });
  const parented = new Set();
  joints.forEach(i => (j.nodes[i].children ?? []).forEach(c => {
    ok(int(c, i + 1, joints.length - 1) && !parented.has(c), 'bone tree'); parented.add(c); bones[i].add(bones[c]);
  }));
  ok(parented.size === joints.length - 1, 'bone tree root');
  const inverse = accessor(j.skins[0].inverseBindMatrices, 'MAT4', 5126);
  ok(inverse.length === joints.length * 16 && inverse.every(Number.isFinite), 'bind matrices');

  const primitives = j.meshes[0].primitives;
  ok(Array.isArray(primitives) && int(primitives.length, 1, HERO_LIMITS.draws), 'draws');
  let triangles = 0;
  const parts = primitives.map(p => {
    const position = accessor(p.attributes?.POSITION, 'VEC3', 5126), colour = accessor(p.attributes.COLOR_0, 'VEC4', 5123);
    const skinIndex = accessor(p.attributes.JOINTS_0, 'VEC4', 5121), skinWeight = accessor(p.attributes.WEIGHTS_0, 'VEC4', 5121);
    const index = accessor(p.indices, 'SCALAR', 5123), count = position.length / 3;
    ok(colour.length === count * 4 && skinIndex.length === count * 4 && skinWeight.length === count * 4 && index.length % 3 === 0, 'attribute length');
    ok(position.every(Number.isFinite) && index.every(i => i < count) && skinIndex.every(i => i < joints.length), 'attribute range');
    triangles += index.length / 3;
    const material = j.materials?.[p.material]?.pbrMetallicRoughness; ok(material, 'material');
    const base=material.baseColorFactor??[1,1,1,1];
    ok(Array.isArray(base)&&base.length===4&&base.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&base[3]===1,'opaque base color factor');
    return { position, colour, skinIndex, skinWeight, index, material, base, name: j.materials[p.material].name };
  });
  ok(triangles <= HERO_LIMITS.triangles, 'triangle budget');

  const root = new T.Group(); root.name = 'valech-hero'; root.add(bones[0]);
  const skeleton = new T.Skeleton(bones, bones.map((_, i) => new T.Matrix4().fromArray(inverse, i * 16)));
  const made = [];
  for (const p of parts) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(p.position, 3));
    geometry.setAttribute('color', new T.BufferAttribute(p.colour, 4, true));
    geometry.setAttribute('skinIndex', new T.BufferAttribute(p.skinIndex, 4));
    geometry.setAttribute('skinWeight', new T.BufferAttribute(p.skinWeight, 4, true));
    geometry.setIndex(new T.BufferAttribute(p.index, 1));
    geometry.computeVertexNormals();
    const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: p.material.roughnessFactor, metalness: p.material.metallicFactor });
    material.color.setRGB(p.base[0],p.base[1],p.base[2]);
    const mesh = new T.SkinnedMesh(geometry, material);
    mesh.name = 'hero-' + p.name; mesh.frustumCulled = false;
    mesh.bind(skeleton, new T.Matrix4());
    root.add(mesh); made.push(mesh);
  }
  let disposed = false;
  return {
    scene: root, bones: Object.fromEntries(bones.map(b => [b.name, b])), meshes: made, triangles, draws: made.length,
    dispose() {
      if (disposed) return; disposed = true;
      for (const m of made) { m.geometry.dispose(); m.material.dispose(); }
      skeleton.dispose(); root.removeFromParent();
    },
  };
}

// One download shared by every showing of the scene; each caller gets its own
// skeleton and geometry and disposes it.
let bytes = null;
export async function loadHero({ fetcher = fetch, root = ROOT } = {}) {
  bytes ??= (async () => {
    const r = await fetcher(new URL(HERO_PATH, root), { signal: AbortSignal.timeout?.(HERO_LIMITS.timeoutMs) });
    ok(r.ok, 'unavailable');
    return r.arrayBuffer();
  })();
  try { return decodeHeroGLB((await bytes).slice(0)); } catch (e) { bytes = null; throw e; }
}
