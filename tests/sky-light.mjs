// Shared sky light, planet skies and joint widths, without a GPU: the values and shader text every material depends on.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { imp } from './node-dom.mjs';
const { THREE } = await imp('core.js');
const { installSkyLight, setSkyLight, skyLight, skyLightSwitch, studioLight } = await imp('sky-light.js');
const { createPlanetSky, skyHour, CHANDRA_SKY } = await imp('planet-sky.js');

installSkyLight(); installSkyLight();
const chunk = THREE.ShaderChunk.envmap_physical_pars_fragment;
assert.equal(chunk.split('uniform vec3 uSkyZenith').length, 2, 'installed once');
assert(!/textureCubeUV\(/.test(chunk), 'no material samples the old studio map');
// Every standard material must read the same objects, or a change of hour would reach none of them.
for (const name of ['uSkyZenith', 'uSkyHorizon', 'uSkyGround', 'uSkyGlow', 'uSkySun']) {
  const [a, b] = [0, 1].map(() => THREE.UniformsUtils.clone(THREE.ShaderLib.physical.uniforms)[name].value);
  assert.equal(a, b, name + ' is shared, not copied');
}
const white = new THREE.Color(1, 1, 1), sun = new THREE.Vector3(0, .6, .8);
setSkyLight({ zenith: white, horizon: white, ground: white, sun, glow: white, glowPower: .5, gain: 2 });
assert.deepEqual({ ...skyLight.zenith }, { x: 2, y: 2, z: 2 }); assert.equal(skyLight.glow.x, .5); assert.equal(skyLight.sun.z, .8);
studioLight(); assert.equal(skyLight.glow.x, 0, 'the neutral light has no sun of its own'); assert.equal(skyLight.sun.y, 1);
const flag = skyLightSwitch(); assert.equal(flag.mapping, THREE.CubeUVReflectionMapping); assert(flag.image.data.byteLength <= 1024); flag.dispose();

// The hour: shares never exceed one, never jump, and midnight is night.
let last = null;
for (let y = -1; y <= 1; y += .005) {
  const h = skyHour(y); assert(h.day >= 0 && h.dusk >= 0 && h.day + h.dusk <= 1 + 1e-9);
  if (last) assert(Math.abs(h.day - last.day) + Math.abs(h.dusk - last.dusk) < .08, 'the sky never pops at ' + y); last = h;
}
assert.deepEqual(skyHour(1), { day: 1, dusk: 0 }); assert.deepEqual(skyHour(-1), { day: 0, dusk: 0 });
const lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
for (const world of ['elyndra', 'habes']) {
  const source = readFileSync(new URL(`../js/${world}-scene.js`, import.meta.url), 'utf8'), at = source.indexOf('createPlanetSky({');
  assert(at > 0, world + ' uses the shared sky');
  const look = Function('return ' + source.slice(at + 16, source.indexOf('})', at) + 1))(), sky = createPlanetSky(look);
  assert.equal(sky.set({ ...skyHour(1), sun }), 0); const noon = lum(sky.colors.hor);
  assert.equal(sky.set({ ...skyHour(-1), sun }), 1); assert(lum(sky.colors.hor) < noon / 8, world + ' has a real night');
  assert(skyLight.horizon.x > sky.colors.hor.r, 'night fill is lifted enough to read by'); assert.equal(skyLight.glow.x, 0, 'no sun glow at midnight');
  const { mesh } = sky, root = new THREE.Group(); root.add(mesh);
  assert(mesh.renderOrder > 0 && mesh.material.depthTest && !mesh.material.depthWrite && !mesh.frustumCulled);
  for (const include of ['tonemapping_fragment', 'colorspace_fragment']) assert(mesh.material.fragmentShader.includes(include), 'right without a finishing pass too');
  let freed = 0; mesh.geometry.addEventListener('dispose', () => freed++); mesh.material.addEventListener('dispose', () => freed++);
  sky.dispose(); assert.equal(freed, 2); assert.equal(root.children.length, 0);
}
createPlanetSky(CHANDRA_SKY).dispose();

// A joint's width must come from the coordinate before its rows are staggered. After it, the derivative jumps at every
// row edge and the joint breaks into dashes.
const late = /(\w+)\.x\s*\+=[^;]*(?:floor|mod)\([^;]*;(?:(?!\bvec2 \1\b)[\s\S]){0,220}?fwidth\(\1\)/;
assert(late.test('vec2 g=u/s; g.x+=mod(floor(g.y),2.)*.5; vec2 f=fract(g),w=fwidth(g);'), 'the check finds the fault');
for (const file of readdirSync(new URL('../js/', import.meta.url)).filter(f => f.endsWith('.js'))) {
  const hit = late.exec(readFileSync(new URL('../js/' + file, import.meta.url), 'utf8'));
  assert(!hit, `${file}: joint width taken after the stagger: ${hit?.[0].slice(0, 120)}`);
}
// A roofed room gets warm lamp light at its centre, half of it in the doorway, none in the open or above the roof.
{
  const { roomLight } = await import('../js/sky-light.js'), room = { x: 0, z: 0, w: 10, d: 10, top: 5 }, blue = new THREE.Color(0x4f8f8f);
  const at = (x, y) => { setSkyLight({ zenith: blue, horizon: blue, ground: blue }); const lights = { hemi: new THREE.HemisphereLight(0x4f8f8f, 0x326859, 1.1) }, k = roomLight([room], { x, y, z: 0 }, lights); return { k, warm: skyLight.ground.x > skyLight.ground.z, hemi: lights.hemi.intensity }; };
  assert.deepEqual([at(0, 1).k, at(0, 1).warm], [1, true], 'a room is lit warm');
  assert.ok(Math.abs(at(6.25, 1).k - .5) < 1e-9, 'the doorway eases');
  for (const out of [at(9, 1), at(0, 6)]) assert.deepEqual([out.k, out.warm, out.hemi], [0, false, 1.1], 'the open air keeps the sky');
}
console.log('ok    shared sky light, planet skies by the hour, disposal and joint widths');
process.exit(0);
