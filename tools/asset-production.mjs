// Compile and validate installed assets via the existing manifest tool. The
// renderer-independent texture probe preserves bindings and bounds in Node.
import { Box3, DataTexture, Vector3 } from '../js/vendor/three/build/three.module.min.js';
import { inspectGltfAsset } from '../js/asset-gltf-profile.js';
import { decodeGltfAsset } from '../js/asset-gltf.js';

const probe = { load(_url, onLoad) {
  onLoad(new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1));
} };
export const arrayBuffer = bytes => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

export async function describeProductionAsset(bytes, { category, qualityTier }) {
  const buffer = arrayBuffer(bytes);
  const inspected = inspectGltfAsset(buffer, category, qualityTier);
  // GLTFLoader's embedded-image path uses the web-standard URL/Blob API.
  const oldSelf = Object.getOwnPropertyDescriptor(globalThis, 'self');
  if (!oldSelf) globalThis.self = globalThis;
  let model;
  try {
    model = await decodeGltfAsset(buffer, inspected, { textureLoader: probe });
    const bounds = new Box3().setFromObject(model.scene);
    const round = v => v.toArray().map(n => +n.toFixed(3));
    const values = {
      ...inspected.metrics, boundsM: [round(bounds.min), round(bounds.max)],
      dimensionsM: round(bounds.getSize(new Vector3())), animations: model.animations.map(c => c.name),
    };
    if (Object.values(values.boundsM).flat().some(n => !Number.isFinite(n))) throw new Error('Invalid asset bounds');
    return values;
  } finally {
    model?.dispose();
    if (!oldSelf) delete globalThis.self;
  }
}
