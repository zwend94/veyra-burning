// Builds library GLBs from the pinned CC0 sources in tools/intake: Blender
// simplifies each model and samples its colour, then the forge bakes the same
// occlusion, grime and materials our own models use.
// node tools/intake/fetch.mjs CACHE
// BLENDER=path/to/blender VEYRA_ASSET_TOOLS=DIR node tools/build-intake-assets.mjs CACHE [id ...] [--check]
// Then: node tools/update-asset-manifest.mjs
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blenderJson, writeTiers } from './blender/tiers.mjs';
import { SOURCES } from './intake/sources.mjs';

const args = process.argv.slice(2), check = args.includes('--check'), [cache, ...only] = args.filter(a => !a.startsWith('--'));
if (!cache) throw Error('usage: BLENDER=... node tools/build-intake-assets.mjs CACHE [id ...] [--check]');
const lock = JSON.parse(readFileSync(new URL('./intake/polyhaven-lock.json', import.meta.url)));
const script = fileURLToPath(new URL('./intake/blender.py', import.meta.url));
let differ = 0;
for (const [id, { source, high }] of Object.entries(SOURCES)) {
  if (only.length && !only.includes(id)) continue;
  differ += await writeTiers(id, 'props', blenderJson(script, [resolve(cache, source, lock[source].entry), ...(high ? [high] : [])]), { check });
}
if (differ) process.exitCode = 1;
