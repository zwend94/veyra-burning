// Dormant expansion kits: files, contracts, placement, walkable environments,
// package lifecycle and dormancy. No packages and no browser.
// `node tools/build-expansion-kits.mjs --check` compares every byte with the recipes.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { Box3, Vector3 } from '../js/vendor/three/build/three.module.min.js';
import { createExpansionRegistry } from '../js/galactic-expansions.js';
import { createExpansionWorldPackages } from '../js/galactic-world-packages.js';
import { isCatalogId } from '../js/asset-catalog.js';
import { CONTRACTS } from '../expansions/contracts.js';
import { createExpansionLibrary } from '../expansions/library.js';
import { assetsOf, layout, modelsOf, placeKit, worldBoxes, residents } from '../expansions/place.js';
import { CAMPAIGNS, KITS, REUSE, WORLDS } from '../expansions/roadmap.js';
import { FAMILIES, RECIPES } from '../tools/expansion/index.mjs';
import { peakBytes } from '../tools/expansion/budget.mjs';
import { wrongSide } from '../tools/expansion/skins.mjs';

const root = new URL('../', import.meta.url), at = path => new URL(path, root), EPS = .02;
const fetcher = async url => new Response(await readFile(new URL(url.pathname, url)));
const library = createExpansionLibrary({ fetcher, budget: { bytes: 64 << 20, triangles: 2e6, gpuBytes: 128 << 20 } });
const base = JSON.parse(readFileSync(at('expansions/assets/manifest.json')));
const rows = base.shards.flatMap(({ file, bytes, sha256 }) => {
  const text = readFileSync(at('expansions/assets/' + file));
  assert.equal(text.length, bytes); assert.equal(createHash('sha256').update(text).digest('hex'), sha256, file);
  return JSON.parse(text).assets;
});
const main = new Set(readdirSync(at('assets/')).filter(f => /^manifest.*\.json$/.test(f)).flatMap(f => JSON.parse(readFileSync(at('assets/' + f))).assets.map(a => a.id)));

// Every recipe has one contract and three files; every file has a row.
assert.deepEqual(Object.keys(CONTRACTS).sort(), Object.keys(RECIPES).sort());
assert.deepEqual(rows.map(r => r.id).sort(), Object.values(CONTRACTS).flatMap(c => c.tiers).sort());
const disk = Object.keys(FAMILIES).flatMap(family => readdirSync(at(`expansions/assets/${family}/`)).map(f => `assets/${family}/${f}`));
assert.deepEqual(disk.sort(), rows.map(r => r.path).sort(), 'no stray model files');
for (const row of rows) {
  assert.ok(isCatalogId(row.id) && !main.has(row.id), row.id + ' is free in the main registry');
  assert.ok(row.creator && row.license === 'Apache-2.0' && row.attribution && row.source && row.sourceUrl && row.use, row.id + ' provenance');
  readFileSync(at(row.source));
}

// One position and index list for a loaded model.
function flat(scene) {
  const points = [], index = [], v = new Vector3(); scene.updateMatrixWorld(true);
  scene.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position, from = points.length / 3; for (let i = 0; i < p.count; i++) points.push(...v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); for (const i of o.geometry.index.array) index.push(from + i); });
  return [points, index];
}

// Real loader, real files: bounds, draws and growth per tier, nothing left behind.
const byId = new Map(rows.map(r => [r.id, r]));
for (const [id, contract] of Object.entries(CONTRACTS)) {
  const leases = await Promise.all(contract.tiers.map(tier => library.get(tier)));
  leases.forEach((lease, tier) => {
    const row = byId.get(contract.tiers[tier]), box = new Box3().setFromObject(lease.scene);
    assert.equal(lease.draws, leases[0].draws, row.id + ' keeps its draws');
    assert.ok(box.min.distanceTo(new Vector3(...contract.bounds[0])) < EPS && box.max.distanceTo(new Vector3(...contract.bounds[1])) < EPS, row.id + ' keeps its envelope');
    if (tier) assert.ok(lease.triangles > leases[tier - 1].triangles, row.id + ' adds detail');
    lease.scene.traverse(o => { const q = o.geometry?.attributes.normal; if (q) for (let i = 0; i < q.count; i++) assert.ok(Math.abs(Math.hypot(q.getX(i), q.getY(i), q.getZ(i)) - 1) < .02, row.id + ' has a face with no direction'); });
    const seen = wrongSide(...flat(lease.scene));
    assert.ok(seen.share < .03, `${row.id} shows its wrong side over ${(seen.share * 100).toFixed(1)}% seen from ${seen.from}`);
  });
  assert.ok(Math.abs(contract.bounds[0][1]) < EPS, id + ' stands on its origin');
  leases.forEach(lease => lease.release());
}
assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 });

// Contracts: boxes inside the model, ways through really clear, tiles that fit.
for (const [id, { bounds: [lo, hi], boxes, openings = [], tile = {} }] of Object.entries(CONTRACTS)) {
  assert.ok(boxes.length && boxes.every(b => b.length === 6 && [0, 1, 2].every(k => b[k] < b[k + 3] && b[k] >= lo[k] - .12 && b[k + 3] <= hi[k] + .12)), id + ' collision stays inside the model');
  for (const { along, height, ...span } of openings) {
    const side = along === 'z' ? 'x' : 'z', k = side === 'x' ? 0 : 2, [a, b] = span[side];
    assert.ok(b - a >= 1.2 && height >= 2.2, id + ' way through is wide and high enough');
    assert.ok(!boxes.some(q => q[k] < b - .01 && q[k + 3] > a + .01 && q[4] > .61 && q[1] < height - .3), id + ' way through is clear');
  }
  for (const [axis, pitch] of Object.entries(tile)) { const k = 'xyz'.indexOf(axis); assert.ok(pitch > 0 && hi[k] - lo[k] <= pitch + .75, `${id} repeats every ${pitch} m`); }
}
// Same quarter-turn rule as the game's own placement code.
{
  const source = readFileSync(at('js/asset-places.js'), 'utf8'), body = source.slice(source.indexOf('export function placedBoxes'), source.indexOf('// The lowest ground'));
  const placedBoxes = Function('QUARTER', body.replace('export function', 'return function'))(Math.PI / 2);
  for (const turn of [0, 1, 2, 3, -1, 5]) assert.deepEqual(worldBoxes([[-1, 0, -2, 3, 4, 5]], [7, 1, -3], turn), placedBoxes([[-1, 0, -2, 3, 4, 5]], [7, 1, -3], turn));
}

// Environments: known models, no model inside another, every spot standable and
// reachable on foot from the arrival point by half-metre steps, as the player walks.
function walk({ rows, spots, bounds: [x0, z0, x1, z1], ground = true }, name) {
  const solid = layout(rows).flatMap(r => r.boxes), cell = .5, R = .4, TALL = 1.8, STEP = .5;
  const nx = Math.round((x1 - x0) / cell) + 1, nz = Math.round((z1 - z0) / cell) + 1, px = i => x0 + i * cell, pz = j => z0 + j * cell;
  const near = new Map(); solid.forEach(b => { for (let i = Math.floor((b.x0 - R - x0) / 4); i <= (b.x1 + R - x0) / 4; i++) for (let j = Math.floor((b.z0 - R - z0) / 4); j <= (b.z1 + R - z0) / 4; j++) { const k = i + ',' + j; if (!near.has(k)) near.set(k, []); near.get(k).push(b); } });
  // Highest floor within a step of `from` with room for a person, or null.
  const stand = (x, z, from) => {
    const here = (near.get(Math.floor((x - x0) / 4) + ',' + Math.floor((z - z0) / 4)) ?? []).filter(b => b.x0 - R < x && b.x1 + R > x && b.z0 - R < z && b.z1 + R > z);
    const floors = [...(ground ? [0] : []), ...here.filter(b => ground || (b.x0 <= x && b.x1 >= x && b.z0 <= z && b.z1 >= z)).map(b => b.y1)].filter(y => y <= from + STEP + 1e-6).sort((a, b) => b - a);
    for (const y of floors) if (!here.some(b => b.y0 < y + TALL && b.y1 > y + 1e-6)) return y;
    return null;
  };
  const [ax, ay, az] = spots.arrive, start = [Math.round((ax - x0) / cell), Math.round((az - z0) / cell)], first = stand(ax, az, ay);
  assert.ok(first != null, name + ' arrival is clear');
  const seen = new Map([[start.join(), [first]]]), queue = [[...start, first]];
  while (queue.length) {
    const [i, j, y] = queue.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= nz) continue;
      const h = stand(px(u), pz(v), y); if (h == null) continue;
      const k = u + ',' + v, had = seen.get(k) ?? []; if (had.some(q => Math.abs(q - h) < .01)) continue;
      seen.set(k, [...had, h]); queue.push([u, v, h]);
    }
  }
  for (const [spot, [x, y, z]] of Object.entries(spots)) {
    assert.ok(x >= x0 && x <= x1 && z >= z0 && z <= z1, `${name}: ${spot} is inside the bounds`);
    const levels = seen.get(Math.round((x - x0) / cell) + ',' + Math.round((z - z0) / cell));
    assert.ok(levels?.some(h => Math.abs(h - y) < .3), `${name}: ${spot} is reachable at ${y} (found ${levels})`);
  }
  return seen.size;
}
// A provider that counts the bytes of the models held right now, one charge per
// model however many leases, and refuses one that would pass the cap.
const newMeter = () => ({ held: new Map(), now: 0, peak: 0, refused: 0 });
const metered = (meter, cap) => async (id, options) => {
  const lease = await library.get(id, options), row = meter.held.get(id) ?? { refs: 0 };
  if (!row.refs && meter.now + lease.bytes > cap) { meter.refused++; lease.release(); throw Error('asset-byte budget: ' + id); }
  if (!row.refs++) { meter.held.set(id, row); meter.now += lease.bytes; meter.peak = Math.max(meter.peak, meter.now); }
  let open = true;
  return { ...lease, release() { if (!open) return; open = false; lease.release(); if (!--row.refs) { meter.held.delete(id); meter.now -= lease.bytes; } } };
};
const idle = async () => { for (let calm = 0; calm < 2;) { await new Promise(done => setTimeout(done, 2)); const { loading, queued } = library.usage(); calm = loading || queued ? 0 : calm + 1; } };

const environments = [];
for (const file of readdirSync(at('expansions/environments/')).sort()) {
  const module = await import(at('expansions/environments/' + file)), { environment } = module;
  assert.equal(environment.id + '.js', file); environments.push(module);
  const placed = layout(environment.rows);
  for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) for (const a of placed[i].boxes) for (const b of placed[j].boxes) {
    const o = [Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0), Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0)];
    assert.ok(!o.every(v => v > .13), `${environment.id}: ${placed[i].id} at ${placed[i].at} runs into ${placed[j].id} at ${placed[j].at}`);
  }
  const reached = walk(environment, environment.id);

  // Everyone has a floor under them and nothing through them.
  const solid = placed.flatMap(p => p.boxes), people = residents(environment.rows);
  for (const { at: from, job, x, y, z } of people) {
    const here = solid.filter(b => b.x0 - .22 < x && b.x1 + .22 > x && b.z0 - .22 < z && b.z1 + .22 > z);
    assert.ok(Math.abs(y) < .02 || here.some(b => Math.abs(b.y1 - y) < .02), `${environment.id}: the ${job} in ${from} stands on a floor`);
    assert.ok(!here.some(b => b.y0 < y + 1.75 && b.y1 > y + .05), `${environment.id}: the ${job} in ${from} at ${[x, y, z]} stands clear`);
  }

  // Through the real expansion registry: refused while dormant, whole when released.
  const range = { min: '1.0.0', before: '2.0.0' }, pack = 'fixture-' + environment.id, world = pack + '-world', assets = assetsOf(environment.rows);
  const sizes = new Map(rows.map(r => [r.id, r.bytes])), lowBytes = [...new Set(environment.rows.map(r => r[0]))].reduce((n, id) => n + sizes.get(id), 0);
  const manifest = { id: pack, version: '1.0.0', status: 'released', release: { flag: 'fixture', discoverable: false }, engine: range, required: [], optional: [], systems: [], chronology: { era: 'test', start: 0, end: 0 },
    save: { version: 1, rollbackFloor: 1, migrations: [] }, budgets: { assetBytes: environment.assetBytes, residentWorlds: 1, eventsPerTick: 1 }, assets, planets: [world], campaigns: [], characters: [], resources: [], hooks: [], tests: ['expansion-kits'] };
  const importers = { [world]: async () => module }, io = { acquireAsset: library.get }, policy = { enabled: true, enabledFlags: ['fixture'], accessible: [pack], approvedAssets: assets, engineVersion: '1.0.0', systems: {} };
  assert.equal(createExpansionWorldPackages(createExpansionRegistry([{ ...manifest, status: 'planned' }]), importers, io)(world), null, 'a planned pack mounts nothing');
  const open = createExpansionWorldPackages(createExpansionRegistry([manifest], policy), importers, io);
  let usage;
  for (let lap = 0; lap < 2; lap++) {
    const lease = open(world), value = await lease.ready;
    usage = value.usage(); assert.ok(value.surface.children.length === 1 && value.boxes.length >= environment.rows.length);
    lease.release();
    assert.equal(value.surface.children.length, 0); assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 }, environment.id + ' releases everything');
  }
  assert.ok(usage.draws <= 60 && usage.triangles <= 120000, `${environment.id}: ${usage.draws} draws, ${usage.triangles} triangles at Low`);

  // The declared budget is the worked-out peak, rounded up to 10,000 bytes.
  const { low, peak } = peakBytes(environment, sizes), { assetBytes } = environment;
  assert.ok(low === lowBytes && peak <= assetBytes && assetBytes - peak < 10000, `${environment.id} declares ${assetBytes} bytes for a peak of ${peak}`);
  // Detail through the package's own scope, metered: up, down, interrupted, refused.
  const mounted = (cap, meter) => createExpansionWorldPackages(createExpansionRegistry([{ ...manifest, budgets: { ...manifest.budgets, assetBytes: cap } }], policy), importers, { acquireAsset: metered(meter, cap) })(world);
  const meter = newMeter(), lease = mounted(assetBytes, meter), value = await lease.ready, models = modelsOf(environment.rows), draws = () => value.surface.children[0].children.reduce((n, mesh) => n + (mesh.visible ? mesh.count : 0), 0), whole = draws();
  const near = ([x, y, z]) => models.filter(id => placed.some(p => p.id === id && Math.hypot(p.at[0] - x, p.at[1] - y, p.at[2] - z) < p.contract.range));
  let detailed = 0;
  for (const [x, y, z] of Object.values(environment.spots)) {
    const eye = { x, y: y + 1.6, z }, close = near([x, y + 1.6, z]);
    for (const tier of [0, 1, 2, 0]) {
      value.update(eye, tier); await idle();
      const expected = tier ? close.map(id => CONTRACTS[id].tiers[tier]) : []; detailed += expected.length;
      assert.deepEqual([...meter.held.keys()].sort(), [...models, ...expected].sort(), `${environment.id} holds Low and tier ${tier} at ${[x, y, z]}, nothing else`);
      assert.equal(draws(), whole, environment.id + ' draws each copy once');
    }
    for (const tier of [1, 2, 1, 2]) value.update(eye, tier);
    value.update(eye, 0); await idle(); assert.equal(meter.now, low, environment.id + ' drops detail that arrives late');
  }
  assert.ok(detailed && meter.peak > low && meter.peak <= assetBytes, `${environment.id} peaked at ${meter.peak} of ${assetBytes} bytes`);
  const [ax, ay, az] = environment.spots.arrive; value.update({ x: ax, y: ay + 1.6, z: az }, 2); lease.release(); await idle();
  assert.equal(meter.now, 0); assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 }, environment.id + ' can close while detail loads');
  // Room for Low only: detail is refused and the setting stays whole.
  const tight = newMeter(), small = mounted(low, tight), plain = await small.ready, spot = Object.values(environment.spots).find(([x, y, z]) => near([x, y + 1.6, z]).length);
  plain.update({ x: spot[0], y: spot[1] + 1.6, z: spot[2] }, 2); await idle();
  assert.ok(tight.refused && tight.now === low && plain.usage().models === models.length && plain.usage().triangles === usage.triangles, environment.id + ' stays whole at Low when detail is refused');
  small.release(); await idle(); assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 });
  console.log(`${environment.id}: ${environment.rows.length} placements, ${usage.models} models, ${usage.draws} draws, ${usage.triangles} triangles, ${(lowBytes / 1024).toFixed(0)} KiB at Low, seen ${(meter.peak / 1024).toFixed(0)} of ${(assetBytes / 1024).toFixed(0)} KiB with detail; ${reached} half-metre cells walkable`);
}

// Near-field detail: quality 0 asks for nothing, detail swaps whole copies, leaving drops it.
{
  const asked = [], acquire = (id, options) => { asked.push(id); return library.get(id, options); };
  const kit = await placeKit({ acquire, rows: [['seat-brazier', 0, 0], ['seat-brazier', 200, 0], ['seat-chair', 0, 10]] }), settle = () => new Promise(done => setTimeout(done, 60));
  kit.update({ x: 0, y: 1, z: 0 }, 0); await settle(); assert.deepEqual(asked, ['seat-brazier', 'seat-chair']);
  const count = () => kit.group.children.reduce((n, mesh) => n + (mesh.visible ? mesh.count : 0), 0), whole = count();
  kit.update({ x: 0, y: 1, z: 0 }, 2); await settle(); assert.ok(asked.includes('seat-brazier-high') && asked.includes('seat-chair-high')); assert.equal(count(), whole, 'each copy is drawn once');
  kit.update({ x: 0, y: 1, z: 0 }, 1); await settle(); assert.ok(asked.includes('seat-chair-medium')); assert.equal(count(), whole);
  assert.equal(library.resources().resident, 4, 'one detail tier at a time');
  kit.update({ x: 900, y: 1, z: 0 }, 2); assert.equal(library.resources().resident, 2); assert.equal(count(), whole);
  kit.update({ x: 0, y: 1, z: 0 }, 2); kit.dispose(); kit.dispose(); await settle();
  assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 }, 'a late detail is released');
  const stop = new AbortController(), pending = placeKit({ rows: [['seat-gate', 0, 0]], acquire: library.get, signal: stop.signal }); stop.abort();
  await assert.rejects(pending); await settle(); assert.equal(library.resources().leases, 0, 'a cancelled arrival holds nothing');
}

// Roadmap: every planned world has a kit, every kit a world, and what is named exists.
{
  const plan = JSON.parse(readFileSync(at('docs/data/galactic-campaign-catalogue.json'))), campaigns = new Set(plan.campaigns.map(c => c.id)), settings = new Set(environments.map(e => e.environment.id));
  assert.deepEqual(Object.keys(WORLDS).sort(), plan.planetaryRequirements.map(w => w.id.replace('proposal-', '')).sort());
  for (const [id, w] of Object.entries(WORLDS)) assert.ok(w.kits.length && w.kits.every(k => KITS[k]) && w.reuse.every(k => REUSE[k]) && w.note, id);
  for (const id of Object.values(REUSE).flat()) assert.ok(main.has(id), id + ' is a registered model');
  for (const c of CAMPAIGNS) assert.ok(campaigns.has(c.id) && c.kits.every(k => KITS[k]) && (!c.setting || settings.has(c.setting)), c.id);
  for (const id of plan.flagshipCampaignIds) assert.ok(CAMPAIGNS.some(c => c.id === id), id + ' has its kits named');
  for (const k of Object.keys(KITS)) assert.ok(Object.values(WORLDS).some(w => w.kits.includes(k)), k + ' has a world');
  for (const k of Object.keys(FAMILIES)) assert.ok(KITS[k], k + ' is on the plan');
}

// Dormant: the running game, its offline cache and its deployment know nothing of it.
// Keep the broad raw-source guard everywhere. The declarative content validator
// has precisely two nonloading references to the directory: a binding comment
// and an error message. Match those entire lines, not arbitrary comments/strings
// or an allowlisted file; any other occurrence still fails the original guard.
const kitPath = /expansions\/|expansion-kits/;
const bindingMetadataOnly = new Set([
  '// A binding names a repository file for tools to read: plain relative segments only, inside js/, expansions/ or assets/.',
  '        (rec.binding.key == null || isText(rec.binding.key, 160)))) errors.push(`${path}: binding needs a plain relative source path under js/, expansions/ or assets/`);',
]);
function checkDormantSource(file, source) {
  if (file === 'js/content-contracts.js') {
    const lines = source.split('\n');
    for (const line of bindingMetadataOnly)
      assert.equal(lines.filter(value => value === line).length, 1, 'explicit binding metadata only');
    // Validator imports are deliberate base-game/pure helpers, not content
    // packs. Fail closed on a changed module graph or a newly executed loader,
    // including calls that assemble paths instead of spelling the directory.
    assert.deepEqual(source.match(/^\s*import\b[^\n]*$/gm)?.map(line => line.trim()), [
      "import { EXPANSION_STATES, copyManifest, isGalacticId, isRecord, validateDependencies } from './galactic-expansions.js';",
      "import { facilityAccess } from './access.js';",
      "import { validateCharacter } from './content-character.js';",
    ], file + ' uses only pure existing contracts');
    assert.doesNotMatch(source, /\b(?:import|require|fetch|importScripts|readFile(?:Sync)?)\s*\(|\bnew\s+(?:URL|XMLHttpRequest|Worker|SharedWorker)\b/, file + ' has no dynamic content loader');
    source = lines.filter(line => !bindingMetadataOnly.has(line)).join('\n');
  }
  assert.ok(!kitPath.test(source), file + ' does not load the kits');
}
for (const file of ['index.html', 'sw.js', 'asset-showroom.html', ...readdirSync(at('js/')).filter(f => f.endsWith('.js')).map(f => 'js/' + f)])
  checkDormantSource(file, readFileSync(at(file), 'utf8'));
// Negative controls prove that the metadata exception never permits an actual
// expansion import, assembled dynamic load, fetch, or service-worker cache path.
{
  const file = 'js/content-contracts.js', validator = readFileSync(at(file), 'utf8');
  for (const injected of ["import '../expansions/library.js';", "import('../' + 'expansions' + '/library.js');", "fetch('../' + 'expansions' + '/assets/manifest.json');", "const cachePath = '../expansions/assets/manifest.json';"])
    assert.throws(() => checkDormantSource(file, validator + '\n' + injected), assert.AssertionError, injected);
  assert.throws(() => checkDormantSource('sw.js', "const cachePath = 'expansions/assets/manifest.json';"), assert.AssertionError);
}
// The public site is the repository folder itself, so the kits, their pictures
// and the tools that draw them are left out by name.
const left = readFileSync(at('.vercelignore'), 'utf8').split('\n');
for (const path of ['expansions', 'tools/expansion', 'tools/build-expansion-kits.mjs']) assert.ok(left.includes(path) && existsSync(at(path)), path + ' stays off the public site');
assert.ok(left.includes('docs/asset-fidelity'), 'so do the pictures');
console.log(`${Object.keys(CONTRACTS).length} kit models in ${Object.keys(FAMILIES).length} families, ${rows.length} files, ${(rows.reduce((n, r) => n + r.bytes, 0) / 1048576).toFixed(1)} MiB; ${environments.length} dormant environments`);
