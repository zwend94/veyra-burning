// Placed models: every spot is clear of the built town, prompts and roads, the
// real loader mounts them, collision arrives with them and leaving releases all.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true, construct: () => any() });
Object.assign(globalThis, { document: any(), addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop } });
const { createAssetLibrary } = await import('../js/asset-library.js');
const { placeAssets, placedBoxes, restHeight, footprint } = await import('../js/asset-places.js');
const { KHARUUN_PLACES, REACH_PLACES } = await import('../js/khdressing.js');
const { buildScene } = await import('../js/khscene.js');
const { buildReach } = await import('../js/khreach-geometry.js');
const { height, roadDist, SITES } = await import('../js/khland.js');
const { REACH_SITES, REACH_TRAIL } = await import('../js/khreach-data.js');
const { ROVER_HOME } = await import('../js/khrover.js');
const { THREE } = await import('../js/core.js');

const root = new URL('../', import.meta.url);
const read = async url => {
  const f = await readFile(new URL(url.pathname.slice(1), root));
  return { ok: true, json: async () => JSON.parse(f.toString()), arrayBuffer: async () => f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength) };
};
const library = createAssetLibrary({ fetcher: read, root: new URL('https://fixture.invalid/'), budget: { bytes: 8 * 1024 * 1024, triangles: 150000 } });
const manifest = await library.listing();

const built = [...buildScene().boxes, ...buildReach().boxes];
const prompts = [[12.2, -1.6, 3.3], [19, -24.4, 3.3], [4, 19.3, 3.3], [22, -24, 3.3], [SITES.spawn.x, SITES.spawn.z, 4],
  [ROVER_HOME.pos[0], ROVER_HOME.pos[2], 4], [SITES.pad.x, SITES.pad.z, 11], ...Object.values(REACH_SITES).map(q => [q.x, q.z, 3.5])];
const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
const taken = [];
for (const row of KHARUUN_PLACES) {
  const entry = manifest.find(a => a.id === row.id);
  assert.ok(entry, 'registered model: ' + row.id);
  const whole = footprint(entry), [x, z] = row.at;
  const y = restHeight(height, x, z, placedBoxes(whole, [x, 0, z], row.turn)[0]);
  const boxes = placedBoxes(row.boxes || whole, [x, y, z], row.turn);
  for (const box of boxes) {
    const at = `${row.id} at ${row.at}`;
    assert.ok(!built.some(o => o.y1 > y + .35 && o.y0 < box.y1 && overlap(box, o)), at + ' meets a wall');
    assert.ok(!taken.some(o => overlap(box, o)), at + ' meets another model');
    for (const [px, pz, r] of prompts) assert.ok(!overlap(box, { x0: px - r, x1: px + r, z0: pz - r, z1: pz + r }), `${at} crowds ${px},${pz}`);
    for (const [px, pz] of [[box.x0, box.z0], [box.x1, box.z0], [box.x0, box.z1], [box.x1, box.z1]]) assert.ok(row.boxes || roadDist(px, pz) > 5, at + ' is on a road');
    assert.ok(!(box.x1 > -42 && box.x0 < 68 && box.z1 > -7 && box.z0 < 7), at + ' blocks the main street');
    taken.push(box);
  }
}
// The trail into the Reach passes through the frame.
const arch = REACH_PLACES[0], legs = placedBoxes(arch.boxes, [arch.at[0], 0, arch.at[1]], arch.turn);
for (let i = 1; i < REACH_TRAIL.length; i++) for (let t = 0; t <= 1; t += .02) {
  const x = REACH_TRAIL[i - 1][0] + (REACH_TRAIL[i][0] - REACH_TRAIL[i - 1][0]) * t, z = REACH_TRAIL[i - 1][1] + (REACH_TRAIL[i][1] - REACH_TRAIL[i - 1][1]) * t;
  assert.ok(!legs.some(b => x > b.x0 - .6 && x < b.x1 + .6 && z > b.z0 - .6 && z < b.z1 + .6), 'the trail stays open');
}

const parent = new THREE.Group(), providers = new Set();
const provide = (zone, fn) => { assert.equal(zone, 'kharuun'); providers.add(fn); return () => providers.delete(fn); };
const walls = (x, z) => { const out = []; for (const fn of providers) fn(x, z, 3, out); return out.length; };
const placed = placeAssets({ provide, parent, zone: 'kharuun', rows: KHARUUN_PLACES, ground: height, acquire: library.get, manifest: library.listing });
assert.equal(walls(-46, -18), 0, 'no wall before the model is there');
assert.equal(await placed.ready, KHARUUN_PLACES.length);
assert.equal(placed.mounted, KHARUUN_PLACES.length);
assert.equal(walls(-46, -18), 1);
placed.update(.1, { x: -40, z: -10 });
const shown = () => placed.group.children.filter(o => o.visible);
const near = shown().length;
assert.ok(near > 8 && near < KHARUUN_PLACES.length, 'only what is near is drawn: ' + near);
let draws = 0; for (const o of shown()) o.traverse(m => { if (m.isMesh) draws++; });
assert.ok(draws <= 80, 'town dressing stays within 80 extra draws: ' + draws);
assert.ok(library.usage().bytes > 0);
placed.dispose(); placed.dispose();
assert.equal(walls(-46, -18), 0);
assert.equal(providers.size, 0);
assert.equal(parent.children.length, 0);
assert.equal(library.usage().bytes, 0, 'every lease returned');
const late = placeAssets({ provide, parent, zone: 'kharuun', rows: KHARUUN_PLACES.slice(0, 4), acquire: library.get, manifest: library.listing });
late.dispose(); await late.ready;
assert.equal(library.usage().bytes, 0, 'late arrivals are released');
const broken = placeAssets({ provide, parent, zone: 'kharuun', rows: KHARUUN_PLACES.slice(0, 3), acquire: () => Promise.reject(Error('offline')), manifest: library.listing });
assert.equal(await broken.ready, 0); broken.dispose();
console.log('ok   placed models: clear spots, lazy mount, near-only drawing, collision, release and failure');
