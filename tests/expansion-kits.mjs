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
import { assetsOf, layout, placeKit, worldBoxes } from '../expansions/place.js';
import { CAMPAIGNS, KITS, REUSE, WORLDS } from '../expansions/roadmap.js';
import { FAMILIES, RECIPES } from '../tools/expansion/index.mjs';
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
function walk({ rows, spots, bounds: [x0, z0, x1, z1] }, name) {
  const solid = layout(rows).flatMap(r => r.boxes), cell = .5, R = .4, TALL = 1.8, STEP = .5;
  const nx = Math.round((x1 - x0) / cell) + 1, nz = Math.round((z1 - z0) / cell) + 1, px = i => x0 + i * cell, pz = j => z0 + j * cell;
  const near = new Map(); solid.forEach(b => { for (let i = Math.floor((b.x0 - R - x0) / 4); i <= (b.x1 + R - x0) / 4; i++) for (let j = Math.floor((b.z0 - R - z0) / 4); j <= (b.z1 + R - z0) / 4; j++) { const k = i + ',' + j; if (!near.has(k)) near.set(k, []); near.get(k).push(b); } });
  // Highest floor within a step of `from` with room for a person, or null.
  const stand = (x, z, from) => {
    const here = (near.get(Math.floor((x - x0) / 4) + ',' + Math.floor((z - z0) / 4)) ?? []).filter(b => b.x0 - R < x && b.x1 + R > x && b.z0 - R < z && b.z1 + R > z);
    const floors = [0, ...here.map(b => b.y1)].filter(y => y <= from + STEP + 1e-6).sort((a, b) => b - a);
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

  // Through the real expansion registry: refused while dormant, whole when released.
  const range = { min: '1.0.0', before: '2.0.0' }, pack = 'fixture-' + environment.id, world = pack + '-world', assets = assetsOf(environment.rows);
  const sizes = new Map(rows.map(r => [r.id, r.bytes])), lowBytes = [...new Set(environment.rows.map(r => r[0]))].reduce((n, id) => n + sizes.get(id), 0);
  const manifest = { id: pack, version: '1.0.0', status: 'released', release: { flag: 'fixture', discoverable: false }, engine: range, required: [], optional: [], systems: [], chronology: { era: 'test', start: 0, end: 0 },
    save: { version: 1, rollbackFloor: 1, migrations: [] }, budgets: { assetBytes: lowBytes, residentWorlds: 1, eventsPerTick: 1 }, assets, planets: [world], campaigns: [], characters: [], resources: [], hooks: [], tests: ['expansion-kits'] };
  const importers = { [world]: async () => module }, io = { acquireAsset: library.get };
  assert.equal(createExpansionWorldPackages(createExpansionRegistry([{ ...manifest, status: 'planned' }]), importers, io)(world), null, 'a planned pack mounts nothing');
  const open = createExpansionWorldPackages(createExpansionRegistry([manifest], { enabled: true, enabledFlags: ['fixture'], accessible: [pack], approvedAssets: assets, engineVersion: '1.0.0', systems: {} }), importers, io);
  let usage;
  for (let lap = 0; lap < 2; lap++) {
    const lease = open(world), value = await lease.ready;
    usage = value.usage(); assert.ok(value.surface.children.length === 1 && value.boxes.length >= environment.rows.length);
    lease.release();
    assert.equal(value.surface.children.length, 0); assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 }, environment.id + ' releases everything');
  }
  assert.ok(usage.draws <= 60 && usage.triangles <= 120000, `${environment.id}: ${usage.draws} draws, ${usage.triangles} triangles at Low`);
  console.log(`${environment.id}: ${environment.rows.length} placements, ${usage.models} models, ${usage.draws} draws, ${usage.triangles} triangles, ${(lowBytes / 1024).toFixed(0)} KiB at Low; ${reached} half-metre cells walkable`);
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
for (const file of ['index.html', 'sw.js', 'asset-showroom.html', ...readdirSync(at('js/')).filter(f => f.endsWith('.js')).map(f => 'js/' + f)])
  assert.ok(!/expansions\/|expansion-kits/.test(readFileSync(at(file), 'utf8')), file + ' does not load the kits');
// The public site is the repository folder itself, so the kits, their pictures
// and the tools that draw them are left out by name.
const left = readFileSync(at('.vercelignore'), 'utf8').split('\n');
for (const path of ['expansions', 'tools/expansion', 'tools/build-expansion-kits.mjs']) assert.ok(left.includes(path) && existsSync(at(path)), path + ' stays off the public site');
assert.ok(left.includes('docs/asset-fidelity'), 'so do the pictures');
console.log(`${Object.keys(CONTRACTS).length} kit models in ${Object.keys(FAMILIES).length} families, ${rows.length} files, ${(rows.reduce((n, r) => n + r.bytes, 0) / 1048576).toFixed(1)} MiB; ${environments.length} dormant environments`);
