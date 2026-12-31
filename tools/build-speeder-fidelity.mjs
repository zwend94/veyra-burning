// Adapt the already approved Kenney Space Kit source; use the same Blender +
// Forge packing/collision pipeline as all authored craft. The lock remains the
// provenance authority. Only these three families receive detail geometry.
// BLENDER=blender VEYRA_ASSET_TOOLS=DIR node tools/build-speeder-fidelity.mjs CACHE [--check]
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { blenderJson, writeTiers } from './blender/tiers.mjs';
const lock = JSON.parse(readFileSync(new URL('./intake/kenney-lock.json', import.meta.url)));
const script = fileURLToPath(new URL('./blender/speeder-fidelity.py', import.meta.url));
export const SPEEDER_IDS = ['speeder-runabout','speeder-dart','speeder-cargo'];
export async function buildSpeeder(id, file, check = false) {
  const source = lock[id];
  const original = readFileSync(file), pin = source.files.find(f => f.path === source.entry);
  if (!pin || original.length !== pin.bytes || createHash('sha256').update(original).digest('hex') !== pin.sha256) throw Error(id + ': source differs from pin');
  const tiers = blenderJson(script, [id, file]);
  const upper = {low:700,medium:1300,high:2400};
  for (const [tier,faces] of Object.entries(tiers)) if (faces.length > upper[tier]) throw Error(id + ': ' + tier + ' exceeds ' + upper[tier] + ' triangles');
  return writeTiers(id,'vehicles',tiers,{ check, grime:.13, slack:0 });
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [cache, ...args] = process.argv.slice(2);
  if (!cache) throw Error('usage: node tools/build-speeder-fidelity.mjs CACHE [--check]');
  let failed = 0;
  for (const id of SPEEDER_IDS) failed += await buildSpeeder(id, resolve(cache,id,lock[id].entry), args.includes('--check'));
  if (failed) process.exitCode = 1;
}
