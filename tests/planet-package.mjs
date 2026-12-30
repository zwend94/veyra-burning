// The contract every world surface is built on, checked with a made-up world,
// then the shipped worlds: mounting one must never add a save-facing record.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
const context = new Proxy({}, {
  get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(String(k)) ? () => ({ addColorStop() {} })
    : k === 'getImageData' || k === 'createImageData' ? (a, b, w, h) => ({ data: new Uint8ClampedArray(4 * ((w || a) * (h || b))) }) : () => {},
  set: (t, k, v) => { t[k] = v; return true; },
});
globalThis.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => context, addEventListener() {} }), getElementById: () => null, querySelector: () => null, addEventListener() {}, body: {} };
globalThis.localStorage = { getItem: () => null, setItem() {} };
// The library reads the real manifest and models from disk.
globalThis.fetch = async url => new Response(readFileSync(new URL(url)));

const { registerPlanetRuntime, createModuleSet } = await import('../js/planet-package.js');
const { prepareZone } = await import('../js/universe.js');
const { roots } = await import('../js/world.js');
const { G, V3 } = await import('../js/core.js');

// One refused file is retried under a new address; the ones that arrived stay.
{
  const asked = [], fail = { runtime: 0, scene: 2 };
  const file = (name, value) => async suffix => { asked.push(name + suffix); if (fail[name]-- > 0) throw new Error('refused ' + name); return value; };
  const load = createModuleSet({ runtime: file('runtime', { mount() {} }), scene: file('scene', { build: 1 }) });
  await assert.rejects(load(), /refused scene/);
  await assert.rejects(load(), /refused scene/);
  const parts = await load();
  assert.equal(parts.scene.build, 1);
  assert.deepEqual(asked, ['runtime', 'scene', 'scene?vb-retry=1', 'scene?vb-retry=2']);
}

// A world is mounted with its own scope, root, parts and declared models only.
{
  const log = [], owned = new Set(), zone = 'synthetic-package';
  let refuse = false, context = null;
  const own = (scope, id) => { owned.add(id); scope.own(() => { assert.ok(owned.delete(id)); log.push('-' + id); }); };
  const world = registerPlanetRuntime(zone, {
    modules: {
      runtime: async () => ({ mount(given) {
        context = given; own(given.scope, 'scene'); own(given.scope, 'story');
        if (refuse) throw new Error('halfway');
        return { update: dt => log.push('update ' + dt), objective: () => 'go', marker: () => given.parts.scene.at, relight: env => env * 2 };
      } }),
      scene: async () => ({ at: 7 }),
    },
    assets: ['civic-monument'],
  });
  assert.ok(roots[zone], 'the scene root exists from boot');
  assert.equal(world.mounted, false);
  assert.equal(world.campaign.objective(), undefined); assert.equal(world.relight(1), undefined); world.campaign.update(1);
  assert.throws(() => world.load(), /not prepared/);
  await prepareZone(zone);
  assert.equal(prepareZone(zone), null);
  for (let i = 0; i < 3; i++) {
    log.length = 0; world.load(); world.load();
    assert.equal(world.mounted, true); assert.equal(context.root, roots[zone]);
    assert.equal(world.campaign.objective(), 'go'); assert.equal(world.campaign.marker(), 7); assert.equal(world.relight(2), 4);
    world.campaign.update(.5);
    await assert.rejects(context.acquire('kharuun-hab'), /outside package synthetic-package-surface/i);
    world.unload(); world.unload();
    assert.deepEqual(log, ['update 0.5', '-story', '-scene'], 'released once, newest first');
    await assert.rejects(context.acquire('civic-monument'), 'a departed world cannot lease');
    assert.deepEqual(world.usage(), { leases: 0, bytes: 0, assets: [] });
  }
  refuse = true; assert.throws(() => world.load(), /halfway/);
  assert.equal(world.mounted, false); assert.equal(owned.size, 0, 'a failed mount leaves nothing');
  refuse = false; world.load(); assert.equal(world.mounted, true); world.unload(); assert.equal(owned.size, 0);
  assert.throws(() => registerPlanetRuntime(zone, { modules: { runtime: async () => ({}) } }), /already registered/);
  assert.throws(() => registerPlanetRuntime('no-runtime', { modules: {} }), /no runtime module/);
  registerPlanetRuntime('bad-runtime', { modules: { runtime: async () => ({}) } });
  await assert.rejects(prepareZone('bad-runtime'), /Invalid world runtime/);
}
console.log('ok    package contract: retries, scope order, declared models, rollback');

// Boot code must not reach what a world defers.
const DEFERRED = {
  kharuun: ['kharuun-runtime', 'khscene', 'khgreen-geometry', 'khfrontier-geometry', 'khreach-geometry', 'khwells', 'khstory', 'khact2', 'khact3', 'khact45',
    'khgreen-campaign', 'khgreen-state', 'kh-shared-carry', 'kh-cast-render', 'kh-green-traffic'],
  habes: ['habes-runtime', 'habes-scene', 'habes-story', 'habes-court', 'habes-leisure', 'habes-kit', 'habes-palace', 'habes-regions', 'habes-terrain', 'habes-look', 'habes-waterfall',
    'corrowmere', 'corrowmere-scene', 'corrowmere-kit', 'corrowmere-ground', 'corrowmere-look'],
  chandra: ['chandra-runtime', 'chandra-scene', 'chandra-seven', 'chandra-campaign', 'chandra-fold', 'chandra-narrative', 'chandra-northern-activities'],
  elyndra: ['elyndra-runtime', 'elyndra-scene', 'elyndra-archipelago-scene', 'elyndra-reef-village-scene', 'elyndra-look', 'elyndra-architecture', 'elyndra-studies', 'elyndra-compact', 'elyndra-shift', 'elyndra-cinder-practice', 'elyndra-archipelago-activity', 'elyndra-air-traffic'],
};
{
  const dir = new URL('../js/', import.meta.url), names = new Set(readdirSync(dir)), seen = new Set(), queue = ['main.js'];
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file) || !names.has(file)) continue;
    seen.add(file);
    const source = readFileSync(new URL(file, dir), 'utf8');
    for (const [, target] of source.matchAll(/(?:^|[;\n])\s*(?:import|export)\s*(?:[\w*${}\s,]+?\s*from\s*)?['"]\.\/([^'"]+)['"]/g)) queue.push(target);
  }
  assert.ok(seen.size > 200, 'the walk found the game');
  for (const [world, files] of Object.entries(DEFERRED)) for (const file of files) {
    assert.ok(names.has(file + '.js'), file);
    assert.ok(!seen.has(file + '.js'), `${world}: ${file}.js is loaded at boot`);
  }
}
console.log('ok    deferred world code stays out of the boot graph');

// Every merchant, market, contact, residence and Codex record a save can name
// exists before any world is mounted, and mounting adds none.
for (const world of ['veyra', 'kharuun', 'elyndra', 'chandra', 'habes']) await import(`../js/${world}.js`);
const { merchants } = await import('../js/merchants.js'), { MARKETS } = await import('../js/economy.js');
const { CODEX } = await import('../js/journal.js'), { knownContacts } = await import('../js/relations.js');
const { residenceIds } = await import('../js/safehouse.js'), { surfaceFor } = await import('../js/universe.js');
const everyone = new Proxy({}, { get: () => ({ v: 5, seen: {} }), has: () => true, getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
const records = () => JSON.stringify([merchants().map(m => m.id), MARKETS.map(m => m.who), Object.keys(CODEX), knownContacts({ rel: everyone }).map(c => c.id), residenceIds()]);
G.places = []; G.handles = []; G.flags = {}; G.ships = []; G.ents = []; G.vehicles = []; G.owned = ['kestrel']; G.mods = []; G.cargo = {}; G.player = { alive: true, pos: V3() }; G.quality = 1;
G.api = { interact(o) { const h = { ...o, remove() { const i = G.handles.indexOf(h); if (i >= 0) G.handles.splice(i, 1); } }; G.handles.push(h); return h; }, removeEnts() {}, save() {}, radio() {}, dockedAt() {}, playerPos: () => V3() };
const atBoot = records();
assert.ok(JSON.parse(atBoot).every(list => list.length > 3));
for (const world of Object.keys(DEFERRED)) {
  const planet = surfaceFor(world);
  await prepareZone(world);
  assert.equal(records(), atBoot, `${world}: fetching its code added a save-facing record`);
  const before = [roots[world].children.length, G.handles.length, G.vehicles.length];
  for (let i = 0; i < 3; i++) {
    planet.load(); planet.campaign.update(1 / 60, V3(0, 2, 0));
    assert.ok(roots[world].children.length > before[0]);
    planet.unload();
    assert.deepEqual([roots[world].children.length, G.handles.length, G.vehicles.length], before, `${world}: visit ${i} left something behind`);
  }
  assert.equal(records(), atBoot, `${world}: a visit added a save-facing record`);
}
console.log('ok    shipped worlds: save-facing records complete at boot, visits leave nothing');
process.exit(0);
