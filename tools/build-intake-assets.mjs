// Builds library GLBs from the pinned CC0 sources in tools/intake: Blender
// simplifies each model and samples its colour, then the forge bakes the same
// occlusion, grime and three materials our own models use.
// node tools/intake/fetch.mjs CACHE
// BLENDER=path/to/blender VEYRA_ASSET_TOOLS=DIR node tools/build-intake-assets.mjs CACHE [id ...] [--check]
// Then: node tools/update-asset-manifest.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bake, encode } from './forge/emit.mjs';
import { MATTE, METAL } from './forge/mesh.mjs';
import { SOURCES } from './intake/sources.mjs';

const args = process.argv.slice(2), check = args.includes('--check'), [cache, ...only] = args.filter(a => !a.startsWith('--'));
const blender = process.env.BLENDER;
if (!cache || !blender) throw Error('usage: BLENDER=... node tools/build-intake-assets.mjs CACHE [id ...] [--check]');
const lock = JSON.parse(readFileSync(new URL('./intake/polyhaven-lock.json', import.meta.url)));
const script = fileURLToPath(new URL('./intake/blender.py', import.meta.url)), work = mkdtempSync(join(tmpdir(), 'intake-'));
const triple = (list, i) => [0, 1, 2].map(k => list.slice(i + 0, i + 9).slice(k * 3, k * 3 + 3));
let failed = 0;
for (const [id, { source }] of Object.entries(SOURCES)) {
  if (only.length && !only.includes(id)) continue;
  const json = join(work, id + '.json');
  execFileSync(blender, ['-b', '--factory-startup', '-P', script, '--', resolve(cache, source, lock[source].entry), json], { stdio: 'pipe', timeout: 240000 });
  const tiers = JSON.parse(readFileSync(json));
  const bounds = faces => [0, 1, 2].map(k => faces.reduce((r, [p]) => [Math.min(r[0], p[k], p[k + 3], p[k + 6]), Math.max(r[1], p[k], p[k + 3], p[k + 6])], [Infinity, -Infinity]));
  // Every tier gets the finest tier's box, centred and standing on the floor,
  // so a quality switch never moves, grows or lifts the model.
  const full = bounds(tiers.high), size = full.map(([a, b]) => b - a);
  const box = [[-size[0] / 2, size[0] / 2], [0, size[1]], [-size[2] / 2, size[2] / 2]];
  // Material slots must be the same at every tier.
  const metal = Object.values(tiers).every(f => f.some(t => t[2] === 1)), matte = Object.values(tiers).every(f => f.some(t => t[2] === 0));
  const buckets = [...(matte || !metal ? [MATTE] : []), ...(metal ? [METAL] : [])];
  for (const [tier, faces] of Object.entries(tiers)) {
    const name = tier === 'low' ? id : id + '-' + tier, own = bounds(faces);
    const fit = (v, k) => own[k][1] - own[k][0] < 1e-6 ? box[k][0] : v === own[k][1] ? box[k][1] : box[k][0] + (v - own[k][0]) / (own[k][1] - own[k][0]) * (box[k][1] - box[k][0]);
    const mesh = { faces: faces.map(([p, c, slot]) => ({
      p: triple(p, 0).map(q => q.map(fit)), c: c.slice(0, 3), cc: triple(c, 0),
      m: slot && metal ? METAL : matte || !metal ? MATTE : METAL, g: 0, crease: 50, soft: false, wear: 0, ao: true })) };
    const { bytes, triangles, warnings } = await encode(name, bake(mesh, { reach: Math.max(...size) * .45, grime: .12, floor: 0, seed: id, shared: true }), buckets);
    const file = 'assets/props/' + name + '.glb';
    if (check) { if (!readFileSync(file).equals(bytes)) { failed++; console.error(name + ': committed file is not what the builder makes'); } } else writeFileSync(file, bytes);
    console.log(JSON.stringify({ id: name, triangles, bytes: bytes.length, warnings, sizeM: size.map(v => +v.toFixed(2)) }));
  }
}
rmSync(work, { recursive: true, force: true });
if (failed) process.exitCode = 1;
