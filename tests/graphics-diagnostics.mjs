import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { THREE: T } = await imp('core.js');
const { graphicsResources, sampleGraphicsFrame } = await imp('graphics-diagnostics.js');
const { placeSunShadow } = await imp('shadow-anchor.js');
const { renderProfile } = await imp('render-profile.js');
assert.deepEqual([0, 1, 2, 3].map(tier => renderProfile(tier).pixelRatio), [1, 1.25, 1.75, 2]);
assert.deepEqual(renderProfile(3, { shadowSize: 0, localLights: 1, shaderTier: 2 }),
  { pixelRatio: 2, shadowSize: 0, localLights: 1, finish: true, shaderTier: 2 });
assert.equal(renderProfile(0).finish, true); assert.equal(renderProfile(0, { finish: false }).finish, false);
assert.deepEqual(renderProfile('invalid', { pixelRatio: NaN, localLights: 99 }), renderProfile(2));

const scene = new T.Scene(), geometry = new T.BufferGeometry();
const backing = new T.InterleavedBuffer(new Float32Array(18), 6);
geometry.setAttribute('position', new T.InterleavedBufferAttribute(backing, 3, 0));
geometry.setAttribute('normal', new T.InterleavedBufferAttribute(backing, 3, 3));
const texture = new T.DataTexture(new Uint8Array(64), 4, 4);
const material = new T.MeshBasicMaterial({ map: texture });
scene.add(new T.Mesh(geometry, material), new T.Mesh(geometry, material));
const hidden = new T.Mesh(new T.BoxGeometry(), material);
hidden.visible = false;
scene.add(hidden);

const sun = new T.DirectionalLight(), width = 8, height = 4;
sun.shadow.map = new T.WebGLRenderTarget(width, height);
scene.add(sun);
const color = new T.WebGLRenderTarget(width, height, { type: T.HalfFloatType, depthBuffer: false });
const lit = new T.WebGLRenderTarget(width, height, {
  type: T.HalfFloatType, samples: 4,
  depthTexture: new T.DepthTexture(width, height, T.UnsignedIntType),
});
const renderer = {
  capabilities: { maxSamples: 2 },
  info: { memory: { geometries: 2, textures: 1 }, render: { calls: 2, triangles: 2 } },
  getContext: () => ({ getExtension: () => null }),
};
const composer = { renderTarget1: color, renderTarget2: lit, passes: [] };
const { estimatedBytes, unknownTextures, rendererMemory } = graphicsResources(renderer, scene, composer);
assert.deepEqual(estimatedBytes, { geometry: 72, texture: 64, shadow: 256, post: 1408 });
assert.equal(unknownTextures, 0);
assert.deepEqual(rendererMemory, { geometries: 2, textures: 1 });
const scenePass = { enabled: true, render() { renderer.info.render.calls += 10; renderer.info.render.triangles += 100; } };
const original = scenePass.render;
composer.passes.push(scenePass);
const sample = await sampleGraphicsFrame(renderer, composer, () => scenePass.render());
assert.deepEqual(sample.rows.map(({ name, gpuMs, draws, triangles }) => ({ name, gpuMs, draws, triangles })),
  [{ name: 'Object', gpuMs: null, draws: 10, triangles: 100 }]);
assert.equal(scenePass.render, original);

const dir = new T.Vector3(.365, .72, -.52).normalize();
const view = sun.shadow.camera;
Object.assign(view, { left: -75, right: 75, bottom: -75, top: 75 });
const basis = new T.Matrix4().lookAt(dir, new T.Vector3(), view.up);
const right = new T.Vector3().setFromMatrixColumn(basis, 0);
const up = new T.Vector3().setFromMatrixColumn(basis, 1);
for (const size of [1024, 2048, 3072]) {
  sun.shadow.mapSize.set(size, size);
  const anchor = new T.Vector3(319.49, 51.1, 201.25);
  placeSunShadow(sun, anchor, dir, 210);
  const first = sun.target.position.clone();
  anchor.x += .02;
  placeSunShadow(sun, anchor, dir, 210);
  const motion = sun.target.position.clone().sub(first);
  for (const axis of [right, up]) {
    const texels = motion.dot(axis) * size / 150;
    assert.ok(Math.abs(texels - Math.round(texels)) < 1e-9, 'no fractional shadow grid motion');
  }
  assert.ok(Math.abs(sun.target.position.clone().sub(anchor).dot(dir)) < 1e-9);
  assert.ok(sun.position.clone().sub(sun.target.position).normalize().distanceTo(dir) < 1e-9);
}
console.log('Graphics estimates, pass counters and shadow texel phase passed.');
