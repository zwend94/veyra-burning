import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from './vendor/three/examples/jsm/utils/SkeletonUtils.js';
import { canFinish, applyRigidFinish } from './surface-finish.js';

const transcoderPath = new URL('./vendor/three/examples/jsm/libs/basis/', import.meta.url).href;
const basisPools = new WeakMap();

// Count in-use parses per renderer. Worker memory is released when the last
// parse finishes. Decoded textures belong to the asset lease, not the worker.
async function retainBasis(renderer) {
  if (!renderer) throw new Error('KTX2 requires an initialized renderer');
  let pool = basisPools.get(renderer);
  if (!pool) {
    pool = { count: 0, ready: import('./vendor/three/examples/jsm/loaders/KTX2Loader.js').then(({ KTX2Loader }) =>
      new KTX2Loader().setTranscoderPath(transcoderPath).setWorkerLimit(2).detectSupport(renderer)) };
    basisPools.set(renderer, pool);
  }
  pool.count++;
  function release(loader) {
    if (--pool.count) return;
    basisPools.delete(renderer);
    loader?.dispose();
  }
  try {
    const loader = await pool.ready;
    return { loader, release: () => release(loader) };
  } catch (error) {
    release();
    throw error;
  }
}

function destroyInstance(scene) {
  scene.traverse(object => {
    if (object.isInstancedMesh) object.dispose();
    if (object.isSkinnedMesh) object.skeleton.dispose();
  });
}

export async function decodeGltfAsset(buffer, inspected, { renderer, finish, textureLoader, signal } = {}) {
  const { json, metrics } = inspected;
  const loader = new GLTFLoader();
  if (json.extensionsUsed?.includes('EXT_meshopt_compression')) {
    const { MeshoptDecoder } = await import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js');
    loader.setMeshoptDecoder(MeshoptDecoder);
  }
  signal?.throwIfAborted();
  const basis = metrics.textureSize && !textureLoader ? await retainBasis(renderer) : null;
  const src = textureLoader ?? basis?.loader;
  const geometries = new Set(), materials = new Set(), textures = new Set();
  let model, disposed = false;
  // Track textures even if an unrelated mesh or clip rejects after decode.
  const pendingTextures = [];
  let completed = false;
  if (src) loader.setKTX2Loader({
    load(url, resolve, progress, reject) {
      const pending = new Promise(done => {
        src.load(url, texture => {
          if (completed && !model) texture.dispose();
          else textures.add(texture);
          resolve(texture);
          done();
        }, progress, error => {
          if (url.startsWith('blob:')) URL.revokeObjectURL(url);
          reject(error);
          done();
        });
      });
      pendingTextures.push(pending);
    },
  });
  function dispose() {
    if (disposed) return;
    disposed = true;
    if (model) destroyInstance(model.scene);
    for (const material of materials) material.dispose();
    for (const geometry of geometries) geometry.dispose();
    for (const texture of textures) texture.dispose();
  }
  try {
    model = await loader.parseAsync(buffer, '');
    model.scene.traverse(object => {
      if (!object.isMesh) return;
      geometries.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        if (materials.has(material)) continue;
        materials.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
        const source = json.materials?.find(row => row.name === material.name);
        if (source && material.isMeshStandardMaterial && canFinish(finish, source)) applyRigidFinish(material, finish);
      }
    });
    signal?.throwIfAborted();
    return {
      scene: model.scene, animations: model.animations, ...metrics,
      clone: () => clone(model.scene),
      disposeInstance: destroyInstance,
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  } finally {
    completed = true;
    await Promise.allSettled(pendingTextures);
    basis?.release();
  }
}
