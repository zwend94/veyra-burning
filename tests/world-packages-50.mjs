// Fifty synthetic worlds on the shared lifetime contracts: registerZoneRuntime,
// mount scopes and the real collision providers. Node only, no real content.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
const { G, THREE } = await import('../js/core.js');
const { addProvider, solid } = await import('../js/world.js');
const { registerZoneRuntime, prepareZone } = await import('../js/universe.js');
const { createZoneSession } = await import('../js/zone-session.js');

const N = 50;
const geometries = new Set(), providers = new Set(), handles = new Set(), visits = new Map();
const made = { imports: 0, geometries: 0, providers: 0, handles: 0, disposals: 0 };
const usage = () => [geometries.size, providers.size, handles.size];
const worlds = [];

function makeGeometry(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  made.geometries++; geometries.add(g);
  g.addEventListener('dispose', () => { made.disposals++; assert.ok(geometries.delete(g), 'geometry disposed twice'); });
  return g;
}
for (let i = 0; i < N; i++) {
  const zone = 'synthetic-' + i;
  // Faults and gates a case can switch on for one world.
  const world = { zone, i, imports: 0, failImport: false, failLoad: false, gate: null, late: null, scope: null };
  const runtime = {
    load(scope) {
      world.scope = scope;
      // Distinct shape per world: i%3+1 geometries, one provider, i%4+1 handles.
      for (let k = 0; k <= i % 3; k++) scope.own(makeGeometry(1 + i, 1 + k, 1));
      const box = { x0: i * 10 - 1, x1: i * 10 + 1, y0: 0, y1: 2, z0: -1, z1: 1, zone };
      const remove = addProvider(zone, (x, z, r, out) => out.push(box));
      providers.add(zone); made.providers++;
      scope.own(() => { remove(); assert.ok(providers.delete(zone), 'provider released twice'); });
      if (world.failLoad) throw new Error('halfway ' + zone);
      for (let k = 0; k <= i % 4; k++) {
        const handle = { zone, remove() { assert.ok(handles.delete(handle), 'handle removed twice'); } };
        handles.add(handle); made.handles++; scope.own(handle);
      }
      if (world.gate) world.late = scope.adopt(world.gate.then(() => makeGeometry(2, 2, 2)));
      visits.set(zone, (visits.get(zone) ?? 0) + 1);
    },
    unload() { world.scope = null; },
  };
  world.lifecycle = registerZoneRuntime(zone, async () => {
    world.imports++; made.imports++;
    if (world.pendingImport) await world.pendingImport;
    if (world.failImport) throw new Error('import ' + zone);
    return runtime;
  });
  worlds.push(world);
}
assert.deepEqual(made, { imports: 0, geometries: 0, providers: 0, handles: 0, disposals: 0 }, 'registration builds nothing');
assert.deepEqual(usage(), [0, 0, 0]);

const mounted = () => worlds.filter(w => w.lifecycle.mounted).length;
const solids = world => { const zone = G.zone; G.zone = world.zone; try { return solid(world.i * 10, 1, 0, 1).length; } finally { G.zone = zone; } };
G.zone = 'home';
const reported = [], hooks = { depart() {}, mount() {}, settled() {} };
const session = createZoneSession({ state: G, hooks, prepare: prepareZone, onError: (zone, error) => reported.push(error.message),
  describe: zone => worlds.find(w => w.zone === zone)?.lifecycle });
let entries = 0;
function leave() {
  const last = worlds.find(w => w.zone === G.zone); if (!last) return;
  session.enter('home'); last.lifecycle.unload();
  assert.equal(mounted(), 0);
  assert.deepEqual(usage(), [0, 0, 0], 'exit returns to baseline: ' + last.zone);
  assert.equal(solids(last), 0);
}
// Travel by the game's own route. False when the request failed or went stale.
async function enter(world) {
  if (await session.request(world.zone) === false) return false;
  world.lifecycle.load(); entries++;
  assert.equal(G.zone, world.zone);
  assert.equal(mounted(), 1, 'at most one world mounted');
  assert.deepEqual(usage(), [world.i % 3 + 1, 1, world.i % 4 + 1], 'own resources only: ' + world.zone);
  assert.equal(solids(world), 1);
  return true;
}

// Every world in order, then a seeded shuffle with revisits.
for (const world of worlds) await enter(world);
leave();
assert.equal(made.imports, 50);
assert.equal(entries, 50);
let seed = 1976;
const roll = n => (seed = (seed * 48271) % 2147483647) % n;
const route = [...worlds];
for (let i = route.length - 1; i > 0; i--) { const j = roll(i + 1); [route[i], route[j]] = [route[j], route[i]]; }
for (let i = 0; i < 100; i++) route.push(worlds[roll(N)]);
for (const world of route) await enter(world);
leave();
// Asking for the world you are in refreshes it and mounts nothing.
const mounts = 200 - route.filter((world, i) => world === route[i - 1]).length;
assert.equal(entries, 200);
assert.equal(made.imports, 50, 'revisits import nothing again');
assert.ok(worlds.every(w => w.imports === 1 && visits.get(w.zone) >= 2));
assert.equal([...visits.values()].reduce((a, b) => a + b, 0), mounts);
assert.equal(made.providers, mounts);
assert.equal(made.disposals, made.geometries);

// Faults need a cold slot, so each uses a world registered for it.
function fresh(label) {
  const i = worlds.length, zone = 'synthetic-' + label;
  const world = { zone, i, imports: 0 };
  world.lifecycle = registerZoneRuntime(zone, async () => {
    world.imports++;
    if (world.pendingImport) await world.pendingImport;
    if (world.failImport) { world.failImport = false; throw new Error('import ' + zone); }
    return world.runtime;
  });
  world.runtime = {
    load(scope) {
      world.scope = scope;
      for (let k = 0; k <= i % 3; k++) scope.own(makeGeometry(1, 1 + k, 1));
      const remove = addProvider(zone, (x, z, r, out) => out.push({ x0: i * 10 - 1, x1: i * 10 + 1, y0: 0, y1: 2, z0: -1, z1: 1 }));
      providers.add(zone); scope.own(() => { remove(); providers.delete(zone); });
      if (world.failLoad) { world.failLoad = false; throw new Error('halfway ' + zone); }
      for (let k = 0; k <= i % 4; k++) { const h = { remove() { handles.delete(h); } }; handles.add(h); scope.own(h); }
      if (world.gate) world.late = scope.adopt(world.gate.then(() => makeGeometry(2, 2, 2)));
    },
    unload() {},
  };
  worlds.push(world);
  return world;
}
// Import failure: nothing built, the traveller stays put, retry enters.
const badImport = fresh('bad-import'); badImport.failImport = true;
await enter(worlds[0]);
assert.equal(await enter(badImport), false); assert.deepEqual(reported.splice(0), ['import synthetic-bad-import']);
assert.equal(G.zone, worlds[0].zone); assert.equal(mounted(), 1); assert.equal(solids(worlds[0]), 1);
assert.throws(() => badImport.lifecycle.load(), /not prepared/);
assert.equal(await enter(badImport), true); assert.equal(badImport.imports, 2); leave();
// Load failing halfway: geometry and provider already made are rolled back.
const badLoad = fresh('bad-load'); badLoad.failLoad = true;
const before = [made.geometries, made.disposals];
await assert.rejects(enter(badLoad), /halfway synthetic-bad-load/);
assert.equal(made.geometries - before[0], badLoad.i % 3 + 1);
assert.equal(made.disposals - before[1], badLoad.i % 3 + 1);
assert.equal(mounted(), 0); assert.deepEqual(usage(), [0, 0, 0]); assert.equal(solids(badLoad), 0);
assert.equal(badLoad.scope.open, false);
assert.equal(await enter(badLoad), true); assert.equal(badLoad.imports, 1); leave();
// Cancelled while the import is pending: the abandoned world never mounts.
const slow = fresh('slow-import'); let arrive;
slow.pendingImport = new Promise(r => { arrive = r; });
const abandoned = enter(slow);
assert.equal(await enter(worlds[1]), true);
arrive();
assert.equal(await abandoned, false);
assert.equal(mounted(), 1); assert.equal(solids(slow), 0);
assert.equal(await enter(slow), true); assert.equal(slow.imports, 1); leave();
// Cancelled while work inside the mount is pending: the late result is freed.
const lateWorld = fresh('late-work'); let finish;
lateWorld.gate = new Promise(r => { finish = r; });
await enter(lateWorld);
const scope = lateWorld.scope, disposed = made.disposals;
leave();
assert.equal(scope.signal.aborted, true);
finish();
assert.equal(await lateWorld.late, null);
assert.equal(made.disposals - disposed, lateWorld.i % 3 + 2);
assert.deepEqual(usage(), [0, 0, 0]);
lateWorld.gate = null;
assert.equal(await enter(lateWorld), true); leave();

assert.deepEqual(usage(), [0, 0, 0]);
assert.equal(made.disposals, made.geometries);
console.log(`50 worlds: 0 imports and 0 geometry at registration; 200 in-order and shuffled visits, ${entries} entries in all, ${made.geometries} geometries made and ${made.disposals} disposed; import failure, half load, two cancellations recovered; baseline ${usage()}`);
