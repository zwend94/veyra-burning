import { DepthStencilFormat, DepthTexture, HalfFloatType, UnsignedInt248Type, Vector2, WebGLRenderTarget } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CinePass } from './post.js';

// The pinned three.js r170 UnrealBloomPass owns a luminance high-pass
// material but its dispose() omits it. Release that material with the pass,
// not by clearing renderer caches or touching the vendored implementation.
class GameBloomPass extends UnrealBloomPass {
  dispose() {
    this.materialHighPassFilter.dispose();
    super.dispose();
  }
}

export function createGameComposer(renderer, scene, camera, shaderTier) {
  // RenderPass writes the initial read target. CinePass writes and swaps
  // the color-only target, then bloom and output read that color.
  const colorTarget = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false });
  const composer = new EffectComposer(renderer, colorTarget);
  const sceneTarget = composer.renderTarget2;
  sceneTarget.depthBuffer = true;
  sceneTarget.samples = 4; // every tier: tile-based phone GPUs resolve this on chip, and thin edges crawl without it
  // Packed depth and stencil take the same four bytes; the bridge windows (capital-viewport.js) need the stencil.
  sceneTarget.stencilBuffer = true;
  sceneTarget.depthTexture = new DepthTexture(4, 4, UnsignedInt248Type);
  sceneTarget.depthTexture.format = DepthStencilFormat;
  composer.addPass(new RenderPass(scene, camera));
  const cine = new CinePass(shaderTier);
  composer.addPass(cine);
  // Low ends here: the same pass also tone maps and encodes, so there is one full-screen draw and no bloom chain.
  if (shaderTier === 0) { composer.oneTarget = true; return { composer, cine }; }
  const bloom = new GameBloomPass(new Vector2(256, 256), .4, .5, 1);
  for (const target of [bloom.renderTargetBright, ...bloom.renderTargetsHorizontal, ...bloom.renderTargetsVertical]) {
    target.depthBuffer = false;
  }
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  return { composer, cine };
}

export function drawGameComposer(composer) {
  composer.readBuffer = composer.renderTarget2;
  composer.writeBuffer = composer.renderTarget1;
  composer.render();
}
