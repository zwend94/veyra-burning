// Builds the original models in tools/blender into three-tier library GLBs.
// BLENDER=path/to/blender VEYRA_ASSET_TOOLS=DIR node tools/build-craft-assets.mjs [id ...] [--check]
// Then: node tools/update-asset-manifest.mjs
import { fileURLToPath } from 'node:url';
import { blenderJson, writeTiers } from './blender/tiers.mjs';
import { CRAFT } from './blender/sources.mjs';

const args = process.argv.slice(2), check = args.includes('--check'), only = args.filter(a => !a.startsWith('--'));
const script = fileURLToPath(new URL('./blender/craft.py', import.meta.url));
let differ = 0;
for (const [id, { folder }] of Object.entries(CRAFT)) {
  if (only.length && !only.includes(id)) continue;
  differ += await writeTiers(id, folder, blenderJson(script, [id]), { check, grime: .14, slack: .04 });
}
if (differ) process.exitCode = 1;
