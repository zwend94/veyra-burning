// Builds assets/buildings/wall-*.glb from the pinned CC0 parts in tools/fittings: one small textureless model each.
// node tools/intake/fetch.mjs CACHE --fittings
// BLENDER=path/to/blender VEYRA_ASSET_TOOLS=DIR node tools/build-wall-fittings.mjs CACHE [id ...] [--check]
// Then: node tools/update-asset-manifest.mjs
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blenderJson, writeTiers } from './blender/tiers.mjs';
import { FITTINGS } from './fittings/sources.mjs';

const args = process.argv.slice(2), check = args.includes('--check'), [cache, ...only] = args.filter(a => !a.startsWith('--'));
if (!cache) throw Error('usage: BLENDER=... node tools/build-wall-fittings.mjs CACHE [id ...] [--check]');
const lock = JSON.parse(readFileSync(new URL('./fittings/polyhaven-lock.json', import.meta.url)));
const script = fileURLToPath(new URL('./fittings/blender.py', import.meta.url));
let differ = 0;
for (const [id, { source, parts, detail, small, every }] of Object.entries(FITTINGS)) {
  if (only.length && !only.includes(id)) continue;
  differ += await writeTiers(id, 'buildings', blenderJson(script, [resolve(cache, source, lock[source].entry), ...[detail, small, every, parts].map(String)]), { check });
}
if (differ) process.exitCode = 1;
