// Renderer-only controls. The gameplay/asset tier remains the selected preset.
// The WebGL backend maps these choices to buffers, lights and shader passes.
const PIXEL_RATIO = [1, 1.25, 1.75, 2];
const SHADOW_SIZE = [1024, 1024, 2048, 3072];

function bounded(value, min, max, fallback) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export function renderProfile(preset, overrides = {}) {
  const tier = Number.isInteger(preset) && preset >= 0 && preset <= 3 ? preset : 2;
  return {
    pixelRatio: bounded(overrides.pixelRatio, .5, 2, PIXEL_RATIO[tier]),
    shadowSize: Math.round(bounded(overrides.shadowSize, 0, 4096, SHADOW_SIZE[tier])),
    localLights: Math.round(bounded(overrides.localLights, 0, 3, 3)),
    // Low's one full-screen pass: haze, grade and edge smoothing shared with the higher tiers. Without it Low draws straight
    // to the canvas, as the frame budget does for a device that cannot afford the pass.
    finish: overrides.finish !== false,
    shaderTier: Math.round(bounded(overrides.shaderTier, 0, 3, tier)),
  };
}
