// Builds the dormant expansion kits: GLBs, one manifest per family, the
// catalogue index and the placement contracts. Needs no packages.
// node tools/build-expansion-kits.mjs [family|id ...] [--check]
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { inspectGltfAsset } from '../js/asset-gltf-profile.js';
import { assetBudget } from '../js/asset-budget.js';
import { bake } from './forge/bake.mjs';
import { build, envelope, FAMILIES, RECIPES, tierId } from './expansion/index.mjs';
import { write } from './expansion/write.mjs';

// One recipe to three packed tiers. Runs on worker threads; the bake is the slow part.
function pack(id) {
  const row = RECIPES[id], made = [0, 1, 2].map(tier => build(id, tier)), notes = [];
  const slots = [...new Set(made[0].faces.filter(f => !f.hidden).map(f => f.m))].sort();
  const files = made.map(({ faces, left }, tier) => {
    if (left) notes.push(`${tierId(id, tier)}: ${left} pairs of faces fight for a plane`);
    if (faces.some(f => !f.hidden && !slots.includes(f.m))) notes.push(tierId(id, tier) + ': uses a material the low tier does not');
    return write(tierId(id, tier), bake({ faces }, { reach: row.reach, grime: row.grime, floor: 0, seed: id }), slots, envelope(id)).bytes;
  });
  return { id, files, notes, box: envelope(id) };
}
if (!isMainThread) parentPort.on('message', id => parentPort.postMessage(pack(id)));
else await main();
function packAll(ids) {
  const waiting = [...ids], done = new Map();
  return Promise.all(Array.from({ length: Math.min(ids.length, availableParallelism()) }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url)), next = () => { const id = waiting.shift(); if (id) worker.postMessage(id); else { worker.terminate(); resolve(); } };
    worker.on('error', reject); worker.on('message', made => { done.set(made.id, made); next(); }); next();
  }))).then(() => done);
}
async function main() {
const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), check = args.includes('--check');
const root = 'expansions/assets/', hash = b => createHash('sha256').update(b).digest('hex'), label = ['low', 'medium', 'high'];
const source = family => `tools/expansion/recipes/${family}.mjs`;
let failed = 0;
const fail = text => { failed++; console.error(text); };
function save(file, data) {
  const bytes = Buffer.from(data);
  if (!check) { mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true }); writeFileSync(file, bytes); return bytes; }
  let held = null; try { held = readFileSync(file); } catch { /* reported below */ }
  if (!held?.equals(bytes)) fail(file + ': not what the builder makes');
  return bytes;
}
const round = list => list.map(v => +v.toFixed(3) + 0);

const wanted = Object.entries(RECIPES).filter(([id, row]) => !only.length || only.includes(row.family) || only.includes(id)).map(([id]) => id), packed = await packAll(wanted);
const contracts = {}, catalogues = {}, shards = [];
for (const family of Object.keys(FAMILIES)) {
  const rows = [], file = `manifest-${family}.json`;
  for (const [id, row] of Object.entries(RECIPES)) {
    if (row.family !== family) continue;
    const made = packed.get(id), box = made?.box ?? envelope(id), bounds = box.map(round), path = tier => `assets/${family}/${tierId(id, tier)}.glb`;
    made?.notes.forEach(fail);
    const collision = { type: 'box', min: bounds[0], max: bounds[1], boxes: row.boxes };
    for (const tier of [0, 1, 2]) {
      const name = tierId(id, tier), disk = 'expansions/' + path(tier);
      const bytes = made ? save(disk, made.files[tier]) : readFileSync(disk);
      let metrics;
      try { metrics = inspectGltfAsset(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), row.category, tier).metrics; }
      catch (error) { fail(`${name}: ${error.message} (${bytes.length} bytes, allowed ${assetBudget(row.category, tier).bytes})`); continue; }
      if (made) console.log(JSON.stringify({ id: name, triangles: metrics.triangles, draws: metrics.draws, KiB: +(metrics.bytes / 1024).toFixed(1) }));
      rows.push({ id: name, path: path(tier), format: 'glb', title: row.title + (tier ? ` — ${label[tier]} detail` : ''), family: 'expansion-' + family, facing: row.facing ?? '+Z', use: row.use,
        creator: 'Veyra Burning contributors', license: 'Apache-2.0', attribution: 'Project LICENSE applies; no separate third-party credit.',
        source: source(family), sourceUrl: 'https://github.com/zwend94/veyra-burning/blob/main/' + source(family),
        sha256: hash(bytes), ...metrics, dimensionsM: round(box[1].map((v, k) => v - box[0][k])), boundsM: bounds, animations: [], profile: 'gltf2', category: row.category, collision,
        ...(tier ? { variantOf: id } : {}), qualityTier: tier, lod: tier ? `Near-field quality ${tier} variant; ${id} remains canonical` : 'Canonical model for phones and distance',
        optimization: 'One recipe, three tiers in one envelope; baked occlusion and wear in vertex colour; quantised attributes; no textures.',
        status: 'dormant: not registered with the game, not placed in any world' });
    }
    contracts[id] = { family, category: row.category, title: row.title, use: row.use, facing: row.facing ?? '+Z', bounds, boxes: row.boxes, range: row.range,
      ...(row.tile ? { tile: row.tile } : {}), ...(row.openings ? { openings: row.openings } : {}), ...(row.sockets ? { sockets: row.sockets } : {}), ...(row.posts ? { posts: row.posts } : {}),
      tiers: [0, 1, 2].map(tier => tierId(id, tier)) };
  }
  rows.sort((a, b) => a.qualityTier - b.qualityTier);
  const text = JSON.stringify({ version: 1, unit: 'metre', up: '+Y', assets: rows }, null, 1) + '\n';
  save(root + file, text); shards.push({ file, bytes: Buffer.byteLength(text), sha256: hash(text) }); catalogues[file] = rows.map(r => r.id);
}
const index = JSON.stringify({ version: 1, catalogues }) + '\n';
save(root + 'catalogue-index.json', index);
save(root + 'manifest.json', JSON.stringify({ version: 1, unit: 'metre', up: '+Y', shards, index: { file: 'catalogue-index.json', bytes: Buffer.byteLength(index), sha256: hash(index) }, assets: [] }, null, 1) + '\n');
save('expansions/contracts.js', `// Generated by tools/build-expansion-kits.mjs. Placement contracts for the dormant\n// kits: metres, +Y up, origin on the floor. \`boxes\` are [x0,y0,z0,x1,y1,z1].\nexport const CONTRACTS = Object.freeze(${JSON.stringify(contracts, null, 1)});\n`);
if (failed) process.exitCode = 1;
}
