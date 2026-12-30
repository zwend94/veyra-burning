// Building contract over the real loader: identity, collision, tiers, ranges,
// fallbacks, cancellation and release, on the Habes and Kharuun definitions.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true, construct: () => any() });
Object.assign(globalThis, { document: any(), addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop } });
const { THREE } = await import('../js/core.js');
const { createAssetLibrary, acquireRegional } = await import('../js/asset-library.js');
const { KHARUUN_VARIANTS } = await import('../js/regional-asset-variants.js');
const { placedBoxes, restHeight, footprint, collisionOf } = await import('../js/asset-places.js');
const { defineBuilding, mountBuilding } = await import('../js/building.js');
const { createMountScope } = await import('../js/world-lifecycle.js');
const { ASHWATER_HAB, COPPER_LEDGER_INTERIOR, KHARUUN_OPEN_PLACES, buildingSite } = await import('../js/kharuun-buildings.js');
const { KHARUUN_PLACES, COPPER_INTERIOR_PLACES } = await import('../js/khdressing.js');
const { height } = await import('../js/khland.js');

const root = new URL('../', import.meta.url);
const fetcher = async url => new Response(await readFile(new URL(url.pathname, root.href)));
const library = createAssetLibrary({ fetcher: async url => new Response(await readFile(new URL(url.pathname, url))), root, budget: { bytes: 8 * 1024 * 1024, triangles: 150000 } });
const manifest = await library.listing();
const regional = acquireRegional(KHARUUN_VARIANTS, library.get, { listing: library.listing });
const providers = new Set();
const provide = (zone, fn) => { providers.add(fn); return () => providers.delete(fn); };
const solid = (x, z) => { const out = []; for (const fn of providers) fn(x, z, 8, out); return out; };
const released = () => { assert.equal(providers.size, 0); assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 }); };

// Validation and frozen identity.
const row = { id: 'cargo-crate', at: [0, 0] };
assert.throws(() => defineBuilding({ id: 'Bad Id', zone: 'z', at: [0, 0], exterior: [row] }), /id/);
assert.throws(() => defineBuilding({ id: 'a', zone: 'z', at: [0, 0] }), /rows/);
assert.throws(() => defineBuilding({ id: 'a', zone: 'z', at: [0, 0], interior: [row] }), /interior range/);
assert.throws(() => defineBuilding({ id: 'a', zone: 'z', at: [0, 0], exterior: [row], collision: [[0, 0, 0, 0, 1, 1]] }), /collision/);
assert.ok(Object.isFrozen(ASHWATER_HAB) && Object.isFrozen(ASHWATER_HAB.exterior[0]) && Object.isFrozen(ASHWATER_HAB.collision[0]));

// Declared collision equals what the library models had at the same placement.
assert.equal(KHARUUN_OPEN_PLACES.length, KHARUUN_PLACES.length - 1);
assert.deepEqual(COPPER_LEDGER_INTERIOR.interior.map(r => ({ ...r })), COPPER_INTERIOR_PLACES.map(r => ({ ...r })));
for (const [definition, ground] of [[ASHWATER_HAB, height], [COPPER_LEDGER_INTERIOR, () => 0]]) {
  [...definition.exterior, ...definition.interior].forEach((r, i) => {
    const entry = manifest.find(a => a.id === r.id), [x, z] = r.at;
    const y = r.y ?? restHeight(ground, x, z, placedBoxes(footprint(entry), [x, 0, z], r.turn)[0]);
    const [b] = placedBoxes(collisionOf(entry), [x, y, z], r.turn);
    assert.deepEqual(definition.collision[i], [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1], r.id);
  });
}

// Ten load and unload cycles, at every quality tier.
for (let cycle = 0; cycle < 10; cycle++) {
  const quality = cycle % 4;
  for (const definition of [ASHWATER_HAB, COPPER_LEDGER_INTERIOR]) {
    const parent = new THREE.Group(), rows = [...definition.exterior, ...definition.interior];
    const site = buildingSite(definition, { parent: () => parent, ground: height, acquire: regional, manifest: library.listing, provide, quality: () => quality });
    site.load(); site.load();
    const [x, z] = definition.at, shell = parent.children[0], stands = [...shell.children];
    assert.equal(stands.length, rows.length);
    const before = solid(x, z);
    assert.ok(before.length, 'solid before any model');
    site.update(0, { x, y: definition.y, z: z + 500 });
    assert.equal(await site.mounted.ready, 0);
    assert.equal(shell.visible, false, 'a stand-in is not a distant shell');
    site.update(0, { x, y: definition.y + 1.7, z: z + 3 });
    assert.ok(shell.visible && stands.every(o => o.visible), 'stand-ins cover the wait');
    assert.equal(await site.mounted.ready, rows.length);
    assert.ok(stands.every(o => !o.visible));
    const models = parent.children.filter(o => o.isGroup && o !== shell).flatMap(o => o.children);
    assert.deepEqual(models.map(o => o.userData.placementId).sort(), rows.map(r => r.id).sort());
    for (const r of rows) {
      const m = models.find(o => o.userData.placementId === r.id);
      assert.deepEqual([m.position.x, m.position.z, m.rotation.y], [r.at[0], r.at[1], r.turn * Math.PI / 2]);
    }
    assert.deepEqual(solid(x, z), before, 'the models add and change no collision');
    site.update(0, { x, y: definition.y, z: z + 500 });
    assert.equal(site.mounted.mounted, 0);
    assert.ok(stands.every(o => o.visible), 'stand-ins return after release');
    assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 });
    site.unload(); site.unload();
    assert.equal(parent.children.length, 0);
    released();
  }
}

// Interior rows wait for the interior range; exterior rows keep their own.
const split = defineBuilding({ id: 'split', zone: 'z', at: [0, 0], exterior: [{ id: 'cargo-crate', at: [0, 0], range: 200 }],
  interior: [{ id: 'pump-skid', at: [2, 0] }], interiorRange: 20 });
const streamed = mountBuilding(split, { parent: new THREE.Group(), acquire: library.get, manifest: library.listing, provide });
streamed.update(0, { x: 100, y: 0, z: 0 });
assert.equal(await streamed.ready, 1);
streamed.update(0, { x: 5, y: 0, z: 0 });
assert.equal(await streamed.ready, 2);
streamed.update(0, { x: 100, y: 0, z: 0 });
assert.equal(streamed.mounted, 1);
streamed.dispose(); released();

// Cancellation in mid-load, by a parent scope; the fallback never hides.
for (let cycle = 0; cycle < 10; cycle++) {
  let finish, entered;
  const gate = new Promise(resolve => { finish = resolve; }), started = new Promise(resolve => { entered = resolve; });
  const scope = createMountScope('zone'), parent = new THREE.Group(), stand = new THREE.Group();
  const building = mountBuilding(split, { parent, scope, provide, manifest: library.listing, fallbacks: new Map([['cargo-crate', stand]]),
    acquire: async id => { const lease = await library.get(id); entered(); await gate; return lease; } });
  building.update(0, { x: 100, y: 0, z: 0 });
  const pending = building.ready;
  await started; scope.dispose(); finish(); await pending;
  assert.ok(stand.visible);
  assert.equal(parent.children.length, 0);
  released();
}
const closed = createMountScope('gone'); closed.dispose();
assert.equal(mountBuilding(split, { parent: new THREE.Group(), scope: closed, provide }).mounted, 0);
released();
console.log('buildings: validated identity, unchanged placement and collision, four tiers, interior range, stand-ins, cancellation and release');
