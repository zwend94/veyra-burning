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
  chandra: ['chandra-runtime', 'chandra-scene', 'chandra-seven', 'chandra-campaign', 'chandra-fold', 'chandra-narrative', 'chandra-northern-activities'],
  elyndra: ['elyndra-runtime', 'elyndra-scene', 'elyndra-archipelago-scene', 'elyndra-reef-village-scene', 'elyndra-look', 'elyndra-architecture', 'elyndra-studies', 'elyndra-compact', 'elyndra-shift', 'elyndra-cinder-practice', 'elyndra-archipelago-activity', 'elyndra-air-traffic'],
