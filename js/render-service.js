// Owns the renderer, its targets and the resolution budget. The game supplies
// the scene, camera and policies; nothing here knows about worlds or missions.
// A backend is { kind, renderer, pipeline(scene, camera, tier) }, where
// pipeline returns { composer, cine, draw() }. WebGL is the only one shipped.
import * as THREE from 'three';
import { createGameComposer, drawGameComposer } from './game-composer.js';
import { newFrameBudget, observeFrameBudget, clearFramePressure, seedMeasuredGpuFrame } from './frame-budget.js';
import { renderProfile } from './render-profile.js';

export function createWebGLBackend(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.info.autoReset = false;
  return {
    kind: 'webgl', renderer,
    pipeline(scene, camera, tier) {
      const { composer, cine } = createGameComposer(renderer, scene, camera, tier);
      return { composer, cine, draw: () => drawGameComposer(composer) };
    },
  };
}
const browserViewport = () => ({ width: innerWidth, height: innerHeight, ratio: devicePixelRatio || 1 });

export function createRenderService({ backend, scene, camera, sun, lamps, quality, viewport = browserViewport, onProfile = () => {}, onResize = () => {} }) {
  const { renderer } = backend;
  let pipeline = null, scale = 1, budget = newFrameBudget(), overrides = {}, adaptiveTier, plain = false, profile = renderProfile(quality());

  function releasePipeline() {
    if (!pipeline) return;
    for (const pass of pipeline.composer.passes) pass.dispose();
    pipeline.composer.dispose();
    pipeline = null;
  }
  function resize() {
    const { width, height, ratio } = viewport(), pixels = Math.min(ratio, profile.pixelRatio) * scale;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(width, height, pixels);
    if (pipeline) { pipeline.composer.setPixelRatio(pixels); pipeline.composer.setSize(width, height); }
    onResize(height * pixels);
  }
  function rebuild() {
    profile = renderProfile(quality(), { ...overrides, shaderTier: adaptiveTier ?? overrides.shaderTier, finish: plain ? false : overrides.finish });
    const { shaderTier, shadowSize, localLights, finish } = profile;
    releasePipeline();
    if (shaderTier > 0 || finish) pipeline = backend.pipeline(scene, camera, shaderTier);
    const { shadow } = sun, extent = Math.min(shadowSize || 1, renderer.capabilities.maxTextureSize);
    sun.castShadow = shadowSize > 0;
    if (!sun.castShadow || shadow.mapSize.x !== extent) {
      shadow.map?.dispose();
      shadow.map = null;
    }
    shadow.mapSize.setScalar(extent);
    lamps.forEach((lamp, i) => { lamp.visible = i < localLights; });
    onProfile(profile);
    resize();
  }
  // A new quality choice discards what the frame budget had lowered.
  function reset() {
    adaptiveTier = undefined;
    plain = false;
    scale = 1;
    budget = newFrameBudget();
    rebuild();
  }
  return {
    renderer, backend: backend.kind, rebuild, resize, reset,
    get composer() { return pipeline?.composer ?? null; },
    get cine() { return pipeline?.cine ?? null; },
    get profile() { return profile; },
    get scale() { return scale; },
    setScale(value) { scale = value; resize(); },
    configure(options = {}) { overrides = { ...options }; reset(); return { ...profile }; },
    draw() { if (pipeline) pipeline.draw(); else renderer.render(scene, camera); },
    // Feed one frame to the budget. True when it had to lower shader detail.
    observe(elapsed, state) {
      const next = observeFrameBudget(budget, elapsed, { ...state, quality: profile.shaderTier, finish: !!pipeline, scale });
      if (!next) return false;
      scale = next.scale;
      if (next.finish === false) { plain = true; rebuild(); return true; }
      if (next.quality == null) { resize(); return false; }
      adaptiveTier = next.quality;
      rebuild();
      return true;
    },
    relax() { clearFramePressure(budget); },
    seed(measured) { seedMeasuredGpuFrame(budget, measured); },
    dispose() { releasePipeline(); },
  };
}
