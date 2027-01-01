// Moving set dressing: one draw per site, motion carried by vertex attributes, range-dropped, clear of walls and
// walking room, no random draws, and released with its zone.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true, construct: () => any() });
Object.assign(globalThis, { document: any(), addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop } });

const { THREE } = await import('../js/core.js');
const { mountAmbient, AMBIENT_PIECES } = await import('../js/ambient-motion.js');
const { HALDEN_AMBIENT, ASHWATER_AMBIENT } = await import('../js/ambient-sites.js');
const { buildScene } = await import('../js/khscene.js');
const { KHARUUN_PLACES } = await import('../js/khdressing.js');
const { SITES, height } = await import('../js/khland.js');
const source = name => readFile(new URL('../js/' + name, import.meta.url), 'utf8');

const parent = new THREE.Group(), random = Math.random;
let draws = 0; Math.random = () => { draws++; return random(); };
const sites = [HALDEN_AMBIENT, ...ASHWATER_AMBIENT];
const mounted = sites.map(site => mountAmbient(site, { parent }));
Math.random = random;
// three.js gives every object a uuid from Math.random; the module itself must not draw layout numbers.
assert.ok(!/\brng\b|Math\.random/.test(await source('ambient-motion.js') + await source('ambient-sites.js')), 'no random stream in ambient dressing');

let triangles = 0;
for (const [i, m] of mounted.entries()) {
  const g = m.mesh.geometry, n = g.attributes.position.count, id = sites[i].id;
  for (const name of ['normal', 'color', 'aPivot', 'aAxis', 'aMove', 'aGlow']) assert.equal(g.attributes[name].count, n, `${id} ${name}`);
  assert.ok([...g.attributes.position.array, ...g.attributes.aPivot.array, ...g.attributes.aMove.array].every(Number.isFinite), id + ' finite');
  const modes = new Set(); for (let v = 0; v < n; v++) modes.add(g.attributes.aMove.getX(v));
  assert.ok(modes.has(0) && (modes.has(1) || modes.has(2)), id + ' has still and moving parts');
  assert.equal(m.group.children.filter(c => c.isMesh).length, 1, id + ' is one draw');
  assert.equal(m.mesh.castShadow, false, id + ' adds no shadow pass');
  assert.equal(m.mesh.material, mounted[0].mesh.material, id + ' shares one material');
  assert.deepEqual(m.group.levels.map(l => l.distance), [0, sites[i].range], id + ' is dropped beyond range');
  assert.equal(m.group.levels[1].object.children.length, 0);
  triangles += n / 3;
}
assert.ok(triangles < 7000, 'triangle cost stays small: ' + triangles);

// Distance: the renderer's own LOD update hides the mesh far away and restores it.
const camera = new THREE.PerspectiveCamera(), site = mounted[1];
for (const [x, seen] of [[1000, false], [10, true]]) {
  camera.position.set(ASHWATER_AMBIENT[0].at[0] + x, 2, ASHWATER_AMBIENT[0].at[2]); camera.updateMatrixWorld(); parent.updateMatrixWorld(true);
  site.group.update(camera); assert.equal(site.mesh.visible, seen, `visible at ${x} m`);
}

// The shader edits must still find their anchors in the vendored standard material.
{
  const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  mounted[0].mesh.material.onBeforeCompile(shader);
  assert.ok(shader.uniforms.uAmbientTime && /ambientTurn\(transformed - aPivot/.test(shader.vertexShader) && /objectNormal = ambientTurn/.test(shader.vertexShader) && /vGlow = aGlow/.test(shader.vertexShader));
  assert.ok(/totalEmissiveRadiance \+= diffuseColor\.rgb \* vGlow/.test(shader.fragmentShader));
}

// The pump's rod and pitman arms stay in step with the beam: same speed everywhere.
{
  const a = mounted[sites.findIndex(s => s.id === 'ashwater-pump')].mesh.geometry.attributes.aMove, speeds = new Set();
  for (let v = 0; v < a.count; v++) if (a.getX(v) > 2.5) speeds.add(a.getY(v).toFixed(3));
  assert.deepEqual([...speeds], ['1.350']);
}

// Halden hangs from the gate: nothing below head height, so it needs no collision.
{
  const p = mounted[0].mesh.geometry.attributes.position;
  for (let v = 0; v < p.count; v++) assert.ok(p.getY(v) + HALDEN_AMBIENT.at[1] > 2.4, 'Halden vertex in walking space');
  assert.equal(mounted[0].boxes.length, 0);
}

// Kharuun: every solid footing is clear of the town, the library models, the pad, spawn and main street.
{
  const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
  const built = buildScene().boxes, boxes = mounted.slice(1).flatMap(m => m.boxes);
  assert.equal(boxes.length, 5);
  for (const b of boxes) {
    const at = `footing at ${b.x0.toFixed(1)},${b.z0.toFixed(1)}`;
    assert.ok(Math.abs(b.y0 - height((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2)) < .05, at + ' stands on the ground');
    assert.ok(!built.some(o => o.y1 > b.y0 + .35 && o.y0 < b.y1 && overlap(b, o)), at + ' meets a wall');
    for (const row of KHARUUN_PLACES) assert.ok(!(row.at[0] > b.x0 - 1.5 && row.at[0] < b.x1 + 1.5 && row.at[1] > b.z0 - 1.5 && row.at[1] < b.z1 + 1.5), `${at} meets ${row.id}`);
    for (const [x, z, r] of [[SITES.pad.x, SITES.pad.z, 9], [SITES.spawn.x, SITES.spawn.z, 4]]) assert.ok(!overlap(b, { x0: x - r, x1: x + r, z0: z - r, z1: z + r }), at + ' crowds an arrival');
    assert.ok(!(b.x1 > -42 && b.x0 < 68 && b.z1 > -7 && b.z0 < 7), at + ' blocks the main street');
  }
}

// Disposal: geometry per site, the shared material with the last one.
{
  let geometries = 0, materials = 0;
  mounted[0].mesh.material.addEventListener('dispose', () => materials++);
  for (const m of mounted) m.mesh.geometry.addEventListener('dispose', () => geometries++);
  for (const m of mounted) { assert.equal(materials, 0); m.dispose(); m.dispose(); }
  assert.deepEqual([geometries, materials, parent.children.length], [mounted.length, 1, 0]);
  const again = mountAmbient(HALDEN_AMBIENT, { parent }); assert.notEqual(again.mesh.material, mounted[0].mesh.material); again.dispose();
}
assert.throws(() => mountAmbient({ id: 'x', at: [0, 0, 0], range: 1, pieces: [{ type: 'nope', at: [0, 0, 0] }] }, { parent }), /Unknown ambient piece/);
assert.equal(Object.keys(AMBIENT_PIECES).length, 6);

// A lazy site holds no geometry until a camera comes within range, then behaves like any other.
{
  const m = mountAmbient(HALDEN_AMBIENT, { parent, lazy: true }), [x, y, z] = HALDEN_AMBIENT.at;
  for (const [away, built] of [[1000, false], [10, true], [1000, true]]) {
    camera.position.set(x + away, y, z); camera.updateMatrixWorld(); parent.updateMatrixWorld(true);
    m.group.update(camera); assert.equal(!!m.mesh, built, `lazy site at ${away} m`);
    if (built) assert.equal(m.mesh.visible, away < HALDEN_AMBIENT.range);
  }
  let freed = 0; m.mesh.geometry.addEventListener('dispose', () => freed++);
  m.dispose(); assert.deepEqual([freed, parent.children.length], [1, 0]);
  const unseen = mountAmbient(HALDEN_AMBIENT, { parent, lazy: true }); unseen.dispose(); assert.equal(unseen.mesh, null);
  assert.throws(() => mountAmbient(ASHWATER_AMBIENT[0], { parent, lazy: true }), /cannot have collision/);
}

// Wired into the Halden gate, and into Kharuun, which releases it with the surface.
assert.match(await source('districts.js'), /mountAmbient\(HALDEN_AMBIENT, \{ parent: group, lazy: true \}\)/);
assert.match(await source('kharuun-runtime.js'), /scope\.own\(mountAmbient\(site, \{ parent: root \}\)\)/);
console.log(`ok    ambient motion: ${mounted.length} sites, ${triangles} triangles, one draw each`);
