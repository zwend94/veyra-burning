// Renderer ownership without a GPU: a stub backend stands in for WebGL.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  const root = ${JSON.stringify(new URL('../js/vendor/three/', import.meta.url).href)};
  if (s === 'three') return { url: root + 'build/three.module.min.js', shortCircuit: true };
  if (s.startsWith('three/addons/')) return next(root + 'examples/jsm/' + s.slice(13), c);
  return next(s,c);
}`));
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
const THREE = await import('three');
const { createRenderService } = await import('../js/render-service.js');
const { renderProfile } = await import('../js/render-profile.js');

const calls = { size: [], render: 0, draw: 0, made: 0, disposed: 0, passes: 0 };
const backend = { kind: 'stub',
  renderer: { capabilities: { maxTextureSize: 4096 }, setDrawingBufferSize: (...a) => calls.size.push(a), render: () => calls.render++ },
  pipeline(scene, camera, tier) { calls.made++; return { tier, cine: {}, draw: () => calls.draw++, composer: {
    passes: [{ dispose: () => calls.passes++ }, { dispose: () => calls.passes++ }], dispose: () => calls.disposed++, setPixelRatio() {}, setSize() {} } }; } };
const sun = new THREE.DirectionalLight(), lamps = [0, 1, 2].map(() => new THREE.PointLight()), camera = new THREE.PerspectiveCamera();
let level = 2, shadowMaps = 0, resized = 0;
const view = createRenderService({ backend, scene: new THREE.Scene(), camera, sun, lamps, quality: () => level, viewport: () => ({ width: 800, height: 400, ratio: 3 }), onResize: () => resized++ });
for (level = 0; level < 4; level++) {
  sun.shadow.map = { dispose: () => shadowMaps++ };
  view.reset();
  const want = renderProfile(level);
  assert.deepEqual(view.profile, want, `quality ${level} keeps its profile`);
  assert(view.composer && view.cine, 'every quality, Low included, has the shared finishing pass');
  assert.equal(sun.castShadow, want.shadowSize > 0); assert.equal(sun.shadow.mapSize.x, Math.min(want.shadowSize || 1, 4096));
  assert.equal(lamps.filter(l => l.visible).length, Math.min(3, want.localLights));
  assert.deepEqual(calls.size.at(-1), [800, 400, Math.min(3, want.pixelRatio)]); assert.equal(camera.aspect, 2);
}
assert.equal(calls.made - calls.disposed, 1, 'only the live pipeline is kept'); assert.equal(calls.passes, calls.disposed * 2);
view.draw(); assert.equal(calls.draw, 1);
// Without the finishing pass Low draws straight to the canvas and keeps no target.
level = 0; view.configure({ finish: false }); assert.equal(view.composer, null); assert.equal(view.cine, null);
view.draw(); assert.equal(calls.render, 1); assert.equal(calls.made, calls.disposed); view.configure();
assert.equal(view.configure({ shaderTier: 1 }).shaderTier, 1); assert(view.composer);
view.setScale(.5); assert.equal(calls.size.at(-1)[2], Math.min(3, view.profile.pixelRatio) * .5); assert.equal(view.scale, .5);
view.configure(); assert.equal(view.scale, 1); assert.equal(view.profile.shaderTier, renderProfile(0).shaderTier);
// Sustained pressure lowers resolution first, then shader detail; a new choice restores both.
level = 2; view.reset(); let lowered = false, lowest = 1;
for (let i = 0; i < 4000 && !lowered; i++) { lowered = view.observe(.08, { eligible: true, playing: true }); lowest = Math.min(lowest, view.scale); }
assert(lowered, 'the budget lowers shader detail'); assert(lowest < 1, 'resolution goes first'); assert(view.profile.shaderTier < renderProfile(2).shaderTier);
view.reset(); assert.equal(view.profile.shaderTier, renderProfile(2).shaderTier); assert.equal(view.scale, 1);
// Low sheds the finishing pass before any resolution, keeps shedding resolution after it, and a new choice brings the pass back.
level = 0; view.reset(); assert(view.composer); lowered = false;
for (let i = 0; i < 400 && !lowered; i++) lowered = view.observe(1 / 30, { eligible: true, playing: true });
assert(lowered); assert.equal(view.composer, null, 'a slow phone loses the pass'); assert.equal(view.scale, 1, 'and keeps its resolution');
for (let i = 0; i < 400 && view.scale === 1; i++) view.observe(1 / 30, { eligible: true, playing: true });
assert(view.scale < 1); assert.equal(view.composer, null); view.reset(); assert(view.composer); assert.equal(view.scale, 1);
view.dispose(); assert.equal(calls.made, calls.disposed); assert(resized > 0); assert.equal(view.backend, 'stub');

// Use the actual pinned add-on to check resources that the stub cannot know.
// Every recreated bloom pass owns a high-pass material even though r170's
// upstream dispose() omits it. A material's dispose event releases its program.
const { createGameComposer } = await import('../js/game-composer.js');
let highPassCreated = 0, highPassReleased = 0;
for (const tier of [0, 3, 1, 0, 2, 3, 2]) {
  const { composer } = createGameComposer({ getPixelRatio: () => 1 }, new THREE.Scene(), new THREE.PerspectiveCamera(), tier);
  const bloom = composer.passes.find(p => p.materialHighPassFilter);
  let released = 0;
  if (tier > 0) {
    assert.ok(bloom, 'the real higher-tier pipeline retains bloom');
    highPassCreated++;
    bloom.materialHighPassFilter.addEventListener('dispose', () => { released++; highPassReleased++; });
  } else assert.equal(bloom, undefined, 'Low keeps the existing single finishing pass');
  for (const pass of composer.passes) pass.dispose();
  composer.dispose();
  assert.equal(released, tier > 0 ? 1 : 0, 'each real bloom high-pass material releases exactly once');
}
assert.equal(highPassReleased, highPassCreated);
console.log('render service: real bloom high-pass disposal across quality cycles ok');

console.log('render service: tiers, targets, budget and disposal ok');
process.exit(0);
