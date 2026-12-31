// Opt-in developer diagnostics. GPU storage is estimated from descriptors.
// Measurements are sampled outside the normal frame loop.
import * as T from 'three';

function pixelBytes(texture) {
  if (texture.type === T.UnsignedInt248Type) return 4;
  if ([T.UnsignedShort4444Type, T.UnsignedShort5551Type].includes(texture.type)) return 2;
  if (texture.type === T.UnsignedInt5999Type) return 4;
  const channels = new Map([
    [T.RedFormat, 1], [T.RedIntegerFormat, 1], [T.RGFormat, 2],
    [T.RGIntegerFormat, 2], [T.RGBFormat, 3], [T.RGBIntegerFormat, 3],
    [T.RGBAFormat, 4], [T.RGBAIntegerFormat, 4], [T.DepthFormat, 1],
  ]).get(texture.format);
  const size = new Map([
    [T.ByteType, 1], [T.UnsignedByteType, 1], [T.ShortType, 2],
    [T.UnsignedShortType, 2], [T.HalfFloatType, 2], [T.IntType, 4],
    [T.UnsignedIntType, 4], [T.FloatType, 4],
  ]).get(texture.type);
  return channels && size ? channels * size : null;
}

function textureBytes(texture) {
  if (texture.isCompressedTexture) {
    return texture.mipmaps.length && texture.mipmaps.every(m => m.data?.byteLength)
      ? texture.mipmaps.reduce((bytes, m) => bytes + m.data.byteLength, 0) : null;
  }
  const bpp = pixelBytes(texture);
  const images = Array.isArray(texture.image) ? texture.image : [texture.image];
  if (!bpp || !images.length) return null;
  let texels = 0;
  for (const source of images) {
    const image = source?.image ?? source;
    let w = image?.videoWidth || image?.width, h = image?.videoHeight || image?.height;
    let depth = image?.depth ?? 1;
    if (!(w > 0 && h > 0 && depth > 0)) return null;
    texels += w * h * depth;
    if (!texture.generateMipmaps || ![T.NearestMipmapNearestFilter, T.NearestMipmapLinearFilter,
      T.LinearMipmapNearestFilter, T.LinearMipmapLinearFilter].includes(texture.minFilter)) continue;
    while (w > 1 || h > 1 || (texture.isData3DTexture && depth > 1)) {
      w = Math.max(1, Math.floor(w / 2));
      h = Math.max(1, Math.floor(h / 2));
      if (texture.isData3DTexture) depth = Math.max(1, Math.floor(depth / 2));
      texels += w * h * depth;
    }
  }
  return texels * bpp;
}

export function graphicsResources(renderer, scene, composer) {
  const targets = new Map(), textures = new Set(), buffers = new Set();
  const passes = composer?.passes ?? [];
  function target(value, kind) {
    if (!value?.isWebGLRenderTarget || targets.has(value)) return;
    targets.set(value, kind);
    for (const tex of value.textures) textures.add(tex);
    if (value.depthTexture) textures.add(value.depthTexture);
  }
  scene.traverse(o => {
    target(o.shadow?.map, 'shadow');
    target(o.shadow?.mapPass, 'shadow');
  });
  if (!composer?.oneTarget) target(composer?.renderTarget1, 'post'); // never drawn to, so never allocated, at Low
  target(composer?.renderTarget2, 'post');
  for (const pass of passes) {
    target(pass.renderTargetBright, 'post');
    target(pass.aoTarget, 'post');
    for (const rt of pass.renderTargetsHorizontal ?? []) target(rt, 'post');
    for (const rt of pass.renderTargetsVertical ?? []) target(rt, 'post');
  }
  const estimates = { geometry: 0, texture: 0, shadow: 0, post: 0 };
  let unknownTextures = 0;
  for (const [rt, kind] of targets) {
    const pixels = rt.width * rt.height * (rt.depth ?? 1);
    let resolveColor = 0;
    for (const tex of rt.textures) {
      const bytes = textureBytes(tex);
      if (bytes === null) unknownTextures++;
      else resolveColor += bytes;
    }
    const samples = Math.min(rt.samples || 0, renderer.capabilities.maxSamples ?? 0);
    const depth = rt.depthBuffer ? (rt.depthTexture ? pixelBytes(rt.depthTexture) ?? 4 : 4) : 0;
    estimates[kind] += resolveColor + pixels * depth
      + samples * pixels * (rt.textures.reduce((sum, tex) => sum + (pixelBytes(tex) ?? 0), 0) + depth);
  }
  function texture(tex) {
    if (!tex?.isTexture || textures.has(tex)) return;
    textures.add(tex);
    const bytes = textureBytes(tex);
    if (bytes === null) unknownTextures++;
    else estimates.texture += bytes;
  }
  function attribute(attr) {
    const storage = attr?.isInterleavedBufferAttribute ? attr.data : attr;
    if (!storage?.array || buffers.has(storage)) return;
    buffers.add(storage);
    estimates.geometry += storage.array.byteLength;
  }
  texture(scene.environment);
  texture(scene.background);
  scene.traverseVisible(o => {
    const g = o.geometry;
    if (g) {
      attribute(g.index);
      for (const attr of Object.values(g.attributes)) attribute(attr);
      for (const morph of Object.values(g.morphAttributes)) for (const attr of morph) attribute(attr);
    }
    attribute(o.instanceMatrix);
    attribute(o.instanceColor);
    texture(o.skeleton?.boneTexture);
    for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!material) continue;
      for (const value of Object.values(material)) texture(value);
      for (const uniform of Object.values(material.uniforms ?? {})) texture(uniform.value);
    }
  });
  return {
    estimatedBytes: estimates,
    unknownTextures,
    rendererMemory: { ...renderer.info.memory },
    submissions: { ...renderer.info.render },
    jsHeapBytes: globalThis.performance?.memory?.usedJSHeapSize ?? null,
  };
}

// One frame per call. Timer queries measure submitted GPU commands, while
// CPU times cover JS submission only. Shadow can be isolated in a separate
// sample because WebGL forbids nested elapsed-time queries.
export async function sampleGraphicsFrame(renderer, composer, draw, { shadowsOnly = false } = {}) {
  const gl = renderer.getContext();
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const timer = ext && !gl.getQuery(ext.TIME_ELAPSED_EXT, gl.CURRENT_QUERY) ? ext : null;
  const active = new Set(), rows = [], restore = [];

  function time(name, call) {
    const query = timer && gl.createQuery();
    if (query) {
      active.add(query);
      gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
    }
    const start = performance.now(), before = { ...renderer.info.render };
    try { return call(); }
    finally {
      if (query) gl.endQuery(timer.TIME_ELAPSED_EXT);
      const after = renderer.info.render;
      const counter = key => after[key] < before[key] ? after[key] : after[key] - before[key];
      rows.push({ name, query, gpuMs: null, submitMs: performance.now() - start,
        draws: counter('calls'), triangles: counter('triangles') });
    }
  }

  function wrap(object, key, name) {
    const original = object[key];
    const hadOwn = Object.hasOwn(object, key);
    object[key] = function (...args) { return time(name, () => original.apply(this, args)); };
    restore.push(() => { if (hadOwn) object[key] = original; else delete object[key]; });
  }

  try {
    try {
      if (shadowsOnly) wrap(renderer.shadowMap, 'render', 'shadow');
      else {
        // Start each sample after draw() clears renderer.info counters.
        const passes = composer?.passes.filter(pass => pass.enabled) ?? [];
        for (const pass of passes) wrap(pass, 'render', pass.constructor.name);
        if (!passes.length) wrap(renderer, 'render', 'scene (including shadow)');
      }
      draw();
    } finally {
      for (const fn of restore) fn();
    }
    if (active.size) {
      gl.flush();
      const deadline = performance.now() + 1500;
      while (active.size && !gl.isContextLost() && performance.now() < deadline) {
        if (gl.getParameter(timer.GPU_DISJOINT_EXT)) {
          for (const row of rows) row.gpuMs = null;
          break;
        }
        for (const row of rows) {
          if (!active.has(row.query) || !gl.getQueryParameter(row.query, gl.QUERY_RESULT_AVAILABLE)) continue;
          row.gpuMs = gl.getQueryParameter(row.query, gl.QUERY_RESULT) / 1e6;
          gl.deleteQuery(row.query);
          active.delete(row.query);
        }
        if (active.size) await new Promise(resolve => setTimeout(resolve, 16));
      }
    }
    return { timerAvailable: !!timer, rows: rows.map(({ query, ...row }) => row) };
  } finally {
    for (const query of active) gl.deleteQuery(query);
  }
}
