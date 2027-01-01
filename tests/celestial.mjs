// The shared sky in Node: the real Veyra and Kharuun registrations, what each orbit sees, where markers point,
// that a new planet needs registration only, and that repeated travel makes nothing twice. Rendering is browser work.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
const any = () => new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true,
});
Object.assign(globalThis, { document: any(), window: globalThis, innerWidth: 960, innerHeight: 540, addEventListener: () => {},
  matchMedia: () => ({ matches: false, addEventListener: () => {} }) });
const { G, V3, THREE } = await import('../js/core.js');
const { registerPlanet, registerOrbit, surfaceFor, chartedPlanetsFrom, orbitJump } = await import('../js/universe.js');
const { STAR, celestialBodies, homeBody, sightings, apparentPoint, skipSwell, paintMap } = await import('../js/celestial.js');
const { createCelestialView, createLocalGlobe, mountOrbitGlobe, atmosphereRadius } = await import('../js/celestial-view.js');
const { zoneRoot } = await import('../js/world.js');
const { PC } = await import('../js/space.js');

registerOrbit({ zone: 'space', name: 'Veyra orbit' });
await import('../js/kharuun.js');   // registers Kharuun and its orbit as the game does
await import('../js/veyra.js');
const veyra = surfaceFor('city'), kharuun = surfaceFor('kharuun'), far = kharuun.orbit;
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;

assert.deepEqual(celestialBodies().map(p => p.id).sort(), ['kharuun', 'veyra']);
assert.equal(homeBody('space'), veyra); assert.equal(homeBody(far), kharuun); assert.equal(homeBody('city'), null);
const fromVeyra = sightings('space'), fromKharuun = sightings(far);
assert.deepEqual(fromVeyra.map(s => s.id), ['kharuun']);
assert.deepEqual(fromKharuun.map(s => s.id), ['veyra']);
assert.deepEqual(sightings('city'), []); assert.deepEqual(sightings('kharuun'), []);
assert.ok(Math.abs(dot(fromVeyra[0].dir, fromKharuun[0].dir) + 1) < 1e-9, 'each world lies exactly opposite the other');
assert.equal(fromVeyra[0].distance, fromKharuun[0].distance);
assert.ok(fromKharuun[0].angle > fromVeyra[0].angle * 1.4, 'the capital world looks larger than the frontier one');
for (const s of [...fromVeyra, ...fromKharuun]) assert.ok(s.angle > .05 && s.angle < .3 && s.lit > .15 && s.lit < .85, `${s.id} is big enough and partly lit`);
assert.ok(Math.abs(Math.hypot(STAR.dir.x, STAR.dir.y, STAR.dir.z) - 1) < 1e-9);
// the sky must not show a planet inside the ground of the one below: Kharuun sits above Veyra's limb
assert.ok(fromVeyra[0].dir.y > PC.y / Math.hypot(PC.y, veyra.entryRadius), 'above the horizon of the world below');

// markers: a remote planet's position is pointed at where it is drawn, from anywhere in the orbit
const out = V3();
for (const from of [V3(0, 0, 0), V3(-4000, 900, 6500), V3(9000, -2000, 3000)]) {
  const p = apparentPoint('space', kharuun.center, from, out).clone().sub(from).normalize();
  assert.ok(dot(p, fromVeyra[0].dir) > 1 - 1e-9, 'marker line meets the drawn planet');
  const local = V3(400, 300, -1400);
  assert.ok(apparentPoint('space', local, from, out).equals(local), 'local markers are untouched');
}
assert.ok(apparentPoint('city', kharuun.center, V3(), out).equals(kharuun.center));
assert.ok(chartedPlanetsFrom(far).includes(veyra) && orbitJump(far, veyra), 'the chart still offers the jump');

// the globe belongs to Kharuun orbit alone, so Veyra orbit holds no second copy of it
const globes = root => root.children.filter(o => o.geometry?.type === 'IcosahedronGeometry' && o.geometry.parameters.radius === kharuun.celestial.radius).length;
assert.equal(globes(zoneRoot('space')), 0);

// one surface function per planet: both have visible features, Veyra's cities outshine the frontier
const color = new THREE.Color(), write = (c, d, k) => { d[k] = c.r * 255; d[k + 1] = c.g * 255; d[k + 2] = c.b * 255; };
const look = p => {
  const m = paintMap(p.celestial, 128, color, write); assert.equal(m.data.length, 128 * 64 * 4);
  let lo = 255, hi = 0, light = 0;
  for (let i = 0; i < m.data.length; i += 4) { const v = m.data[i] + m.data[i + 1] + m.data[i + 2]; lo = Math.min(lo, v / 3); hi = Math.max(hi, v / 3); light += m.data[i + 3]; }
  return { contrast: hi - lo, light: light / (128 * 64) };
};
const v = look(veyra), k = look(kharuun);
assert.ok(v.contrast > 40 && k.contrast > 40, 'surface features');
assert.ok(v.light > k.light * 4 && k.light > 0, `night light: ${v.light} and ${k.light}`);

// the drawn planets: made once, shown only where they belong, across many crossings
const parent = new THREE.Group(), view = createCelestialView(parent);
const shown = () => view.group.children.filter(m => m.visible).map(m => m.name);
view.update('city', null); assert.equal(view.group.children.length, 0, 'nothing is built outside orbit');
view.update('space', null); assert.deepEqual(shown(), ['celestial:kharuun']);
view.update(far, null); assert.deepEqual(shown(), ['celestial:veyra']);
const kept = view.group.children.map(m => [m, m.geometry, m.material.uniforms.uMap.value]);
for (let i = 0; i < 200; i++) for (const zone of ['space', far, 'city', 'kharuun']) view.update(zone, null);
assert.deepEqual(shown(), []);
assert.equal(parent.children.length, 1); assert.equal(view.group.children.length, 2);
view.group.children.forEach((m, i) => assert.deepEqual([m, m.geometry, m.material.uniforms.uMap.value], kept[i]));
assert.equal(new Set(view.group.children.map(m => m.geometry)).size, 1, 'one shared quad');

// skip drive: the destination swells while spooling, and the world left behind shrinks back to its own size
const skip = (t, done) => ({ t, done, from: 'space', transferPlanet: kharuun });
assert.equal(skipSwell(null, 'space', 'kharuun'), 1);
assert.equal(skipSwell(skip(1, false), 'space', 'kharuun'), 1);
assert.ok(skipSwell(skip(3.6, false), 'space', 'kharuun') > 2);
assert.ok(skipSwell(skip(3.6, true), far, 'veyra') > 2);
assert.equal(skipSwell(skip(4.4, true), far, 'veyra'), 1);
assert.equal(skipSwell({ t: 3, from: 'space' }, 'space', 'kharuun'), 1, 'a jump within an orbit changes nothing');

// a third world needs its registration and nothing else
registerOrbit({ zone: 'test-orbit', name: 'Test orbit' });
const third = { id: 'testworld', name: 'Testworld', zone: 'testworld', orbit: 'test-orbit', center: V3(-20000, 4000, -30000), entryRadius: 2000,
  celestial: { position: V3(-20000, 4000, -30000), radius: 3000, air: [.3, .8, .6], dusk: [.8, .4, .5], glow: [1, 1, 1], paint: (x, y, z, c) => { c.setRGB(.1, .4, .2 + .1 * y); return 0; } } };
registerPlanet(third);
registerPlanet({ id: 'plain', zone: 'plain', orbit: 'test-orbit' });   // no celestial data: simply not drawn
assert.deepEqual(sightings('space').map(s => s.id).sort(), ['kharuun', 'testworld']);
assert.deepEqual(sightings(far).map(s => s.id).sort(), ['testworld', 'veyra']);
assert.deepEqual(sightings('test-orbit').map(s => s.id).sort(), ['kharuun', 'veyra']);
view.update('test-orbit', null); assert.deepEqual(shown().sort(), ['celestial:kharuun', 'celestial:veyra']);
view.update('space', null); assert.deepEqual(shown().sort(), ['celestial:kharuun', 'celestial:testworld']);
assert.equal(view.group.children.length, 3);
assert.ok(view.group.children.every(m=>m.material.fragmentShader.includes('float haloDensity(')), 'distant disc uses shared thin atmospheric profile');
const order = name => view.group.children.find(m => m.name === 'celestial:' + name).renderOrder;
assert.ok(order('testworld') < order('kharuun'), 'the farther world is drawn first');
for (const m of view.group.children) assert.ok(m.renderOrder > -100 && m.renderOrder < -90);
// a moon sharing its parent's orbit is part of that orbit's own scene, not of its distant sky
registerPlanet({ id: 'testmoon', zone: 'testmoon', orbit: 'test-orbit', celestial: { ...third.celestial, position: V3(-19000, 4000, -30000), radius: 300 } });
assert.ok(!sightings('test-orbit').some(s => s.id === 'testmoon'));
assert.ok(sightings('space').some(s => s.id === 'testmoon'));

// Local paint is lazy and each active orbit owns one disposable globe.
const localParent = new THREE.Group();
let builds = 0, releases = 0, airReleases = 0;
const local = mountOrbitGlobe(localParent, () => {
  builds++;
  const globe = createLocalGlobe(30, V3(), kharuun.celestial);
  const shell=globe.getObjectByName('local-atmosphere-shell');
  assert.ok(shell, 'the native home globe has a single atmosphere shell');
  for (const resource of [shell.geometry, shell.material]) resource.addEventListener('dispose', () => airReleases++);
  for (const resource of [globe.geometry, globe.material, globe.material.uniforms.uMap.value]) {
    resource.addEventListener('dispose', () => releases++);
  }
  return globe;
});
assert.equal(builds, 0);
for (let i = 1; i <= 3; i++) {
  assert.equal(local.load(), true);
  assert.equal(local.load(), false);
  assert.equal(localParent.children.length, 1);
  const { geometry } = localParent.children[0];
  assert.equal(geometry.index.count / 3, 12500, 'the original globe triangles are retained');
  assert.deepEqual(Object.keys(geometry.attributes), ['position']);
  local.unload();
  local.unload();
  assert.equal(localParent.children.length, 0);
  assert.equal(builds, i);
  assert.equal(releases, i * 3);
  assert.equal(airReleases, i * 2, 'atmosphere shell and material disposed once with their owning globe');
}

// A live quality change replaces only active orbital resources.
const varying = mountOrbitGlobe(localParent, quality => createLocalGlobe(30, V3(), kharuun.celestial, quality));
const widths = [], triangles = [], airTriangles = [];
G.quality = 0;
varying.load();
for (const quality of [0, 1, 2, 3]) {
  G.quality = quality;
  varying.updateQuality();
  assert.equal(localParent.children.length, 1);
  const [mesh] = localParent.children;
  widths.push(mesh.material.uniforms.uMap.value.image.width);
  triangles.push(mesh.geometry.index.count / 3);
  const shell=mesh.getObjectByName('local-atmosphere-shell');
  airTriangles.push(shell.geometry.index.count / 3);
  assert.ok(shell.material.transparent && shell.material.depthTest && !shell.material.depthWrite && shell.material.side===THREE.BackSide, 'limb is transparent behind real foreground depth');
  assert.equal(shell.castShadow, false);
  assert.equal(shell.geometry.parameters.radius, 30 * atmosphereRadius(mesh.material.uniforms.uAtmos.value.y));
  assert.equal(shell.material.uniforms.uOuter.value, atmosphereRadius(mesh.material.uniforms.uAtmos.value.y));
  for(const u of ['uAtmos','uAir','uDusk','uSun']) assert.equal(shell.material.uniforms[u],mesh.material.uniforms[u], 'same authored geography palette and sun');
  assert.ok(Object.values(shell.material.uniforms).every(q=>!q.value?.isTexture),'no additional texture');
  assert.deepEqual(Object.keys(shell.geometry.attributes),['position']);
}
assert.deepEqual(widths, [256, 384, 512, 768], 'Kharuun local maps meet or exceed remote tier widths');
assert.deepEqual(triangles, [3380, 6480, 12500, 19220]);
assert.deepEqual(airTriangles,[1620,3380,5780,8820]);
varying.unload();
// Remote disc maps change actual pixel backing in each preset and dispose
// the prior map exactly once; the cached geometry, visibility and body
// identity remain stable through quality changes.
const {GRAPHICS_LABELS,graphicsLevel}=await import('../js/graphics-quality.js');
assert.deepEqual(GRAPHICS_LABELS,['Low','Medium','High','Ultra']);
for(const bad of [-1,4,NaN,'3',2.5,undefined])assert.equal(graphicsLevel(bad),2);
const remote=view.group.children.find(m=>m.name==='celestial:kharuun'),remoteGeometry=remote.geometry;
const remoteWidths=[];
for(const q of [0,1,2,3,0]){
 const prior=remote.material.uniforms.uMap.value;let released=0;prior.addEventListener('dispose',()=>released++);
 G.quality=q;view.update('space',null);
 const current=remote.material.uniforms.uMap.value;remoteWidths.push(current.image.width);
 assert.equal(remote.geometry,remoteGeometry);assert.equal(released,prior===current?0:1);
 assert.equal(current.image.data.byteLength,current.image.width*current.image.height*4);
}
assert.deepEqual(remoteWidths,[192,256,512,640,192]);
G.quality = 2;

// The walking view owns a separate bounded preview. Existing remote maps and
// program materials must actually retire, not only become invisible. Shared
// quad identity and live update rules stay intact through repeated suspension.
const oldMounts=[...view.group.children],oldQuad=oldMounts[0].geometry;
let retiredMaps=0,retiredMaterials=0,retiredQuad=0;
oldQuad.addEventListener('dispose',()=>retiredQuad++);
for(const m of oldMounts){m.material.addEventListener('dispose',()=>retiredMaterials++);m.material.uniforms.uMap.value.addEventListener('dispose',()=>retiredMaps++);}
view.suspend();view.suspend();assert.equal(view.group.children.length,0);assert.deepEqual(view.materials(),[]);
assert.equal(retiredMaps,oldMounts.length);assert.equal(retiredMaterials,oldMounts.length);assert.equal(retiredQuad,0);assert.equal(parent.children.length,1);
view.update('city',null);assert.equal(view.group.children.length,0,'non-orbit live updates acquire no remote maps');
const liveExpected=sightings(far).map(s=>'celestial:'+s.id).sort();
for(let i=0;i<4;i++){
 G.quality=i;view.update(far,null);assert.deepEqual(shown().sort(),liveExpected);
 assert.equal(view.group.children.length,liveExpected.length,'only current live sightings reacquire');
 const current=[...view.group.children];let maps=0,materials=0;for(const m of current){assert.equal(m.geometry,oldQuad);assert.equal(m.material.uniforms.uMap.value.image.width,[192,256,512,640][i]);m.material.addEventListener('dispose',()=>materials++);m.material.uniforms.uMap.value.addEventListener('dispose',()=>maps++);}
 view.suspend();view.suspend();assert.equal(maps,liveExpected.length);assert.equal(materials,liveExpected.length);assert.equal(retiredQuad,0);assert.equal(view.group.children.length,0);
}
G.quality=2;
// Presentation may be disabled *before* load. The zone still returns its
// first-load receipt, so callers using that result initialize facilities once.
const hiddenParent=new THREE.Group(),builtTiers=[];let releasedHidden=0;
const hiddenMount=mountOrbitGlobe(hiddenParent,q=>{builtTiers.push(q);const m=createLocalGlobe(30,V3(),kharuun.celestial,q);m.material.uniforms.uMap.value.addEventListener('dispose',()=>releasedHidden++);return m;});
assert.equal(hiddenMount.setPresentation(false),true);assert.equal(hiddenMount.setPresentation(false),false);assert.equal(hiddenMount.load(),true,'first zone load receipt with no live globe');assert.equal(hiddenMount.load(),false);assert.equal(hiddenParent.children.length,0);assert.deepEqual(builtTiers,[]);
G.quality=1;hiddenMount.updateQuality();assert.deepEqual(builtTiers,[]);assert.equal(hiddenMount.setPresentation(true),true);assert.deepEqual(builtTiers,[1]);assert.equal(hiddenMount.setPresentation(true),false);assert.equal(hiddenParent.children.length,1);
assert.equal(hiddenMount.setPresentation(false),true);assert.equal(releasedHidden,1);assert.equal(hiddenMount.setPresentation(false),false);G.quality=3;hiddenMount.updateQuality();assert.deepEqual(builtTiers,[1]);
assert.equal(hiddenMount.setPresentation(true),true);assert.deepEqual(builtTiers,[1,3]);hiddenMount.setPresentation(false);assert.equal(releasedHidden,2);hiddenMount.unload();hiddenMount.unload();assert.equal(releasedHidden,2);assert.equal(hiddenParent.children.length,0);
assert.equal(hiddenMount.load(),true,'fresh public orbit entry defaults to live presentation');assert.deepEqual(builtTiers,[1,3,3]);hiddenMount.unload();assert.equal(releasedHidden,3);
G.quality=2;
console.log('celestial: ok (walking suspension retires maps/materials; live sightings and shared quad return)');
