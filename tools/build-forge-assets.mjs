// Builds the near-field detail variants made by the forge generators.
// npm install --prefix DIR meshoptimizer@0.23.0 gltf-validator@2.0.0-dev.3.10
// VEYRA_ASSET_TOOLS=DIR node tools/build-forge-assets.mjs [id ...] [--check]
// Then: node tools/update-asset-manifest.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { rows } from './registry/forge.mjs';
import { GENERATORS } from './forge/index.mjs';
import { createMesh, GLOW, MATTE, METAL } from './forge/mesh.mjs';
import { bake, encode } from './forge/emit.mjs';
import { finish } from './forge/inspect.mjs';
import { ASSET_QUALITY } from '../js/asset-quality.js';
import { PROFILES } from './forge/profiles.mjs';
import { describeProductionAsset } from './asset-production.mjs';

const only = process.argv.slice(2).filter(a => !a.startsWith('--')), check = process.argv.includes('--check');
const listed = JSON.parse(readFileSync('assets/manifest.json', 'utf8')).assets;
const slots = { 'Workshop matte': MATTE, 'Screen and strip glow': GLOW, 'Brushed metal': METAL };
let failed = 0;
for (const [id, row] of Object.entries(rows).reverse()) {
  if (only.length && !only.includes(row.variantOf)) continue;
  const started = performance.now(), { build, profile, reach, grime, minCut = .05 } = GENERATORS[row.variantOf];
  const base = listed.find(a => a.id === row.variantOf), original = readFileSync(base.path);
  const materials = JSON.parse(original.toString('utf8', 20, 20 + original.readUInt32LE(12))).materials;
  const mesh = createMesh(row.qualityTier > 1 ? {} : { minCut, coarse: true }); build(mesh, PROFILES[profile], row.qualityTier);
  // Separation has to survive the depth buffer at the furthest the variant is drawn.
  const left = finish(mesh.faces, { lift: Math.max(.0015, ASSET_QUALITY[row.variantOf].range / 10000) });
  if (left.length) { failed++; console.error(`${id}: ${left.length} faces still fight for a plane`); }
  const { bytes, triangles, warnings } = await encode(id, bake(mesh, { reach, grime, floor: base.boundsM[0][1], seed: row.variantOf }), materials.map(m => slots[m.name]));
  const made = await describeProductionAsset(bytes, row), fits = JSON.stringify(made.boundsM) === JSON.stringify(base.boundsM);
  console.log(JSON.stringify({ id, was: base.triangles, triangles, bytes: bytes.length, geometryBytes: made.geometryBytes, draws: made.draws, warnings, ms: Math.round(performance.now() - started) }));
  if (!fits) { failed++; console.error(`${id}: bounds ${JSON.stringify(made.boundsM)} differ from ${JSON.stringify(base.boundsM)}`); }
  const file = 'assets/' + row.path + '.glb';
  if (check) { if (!readFileSync(file).equals(bytes)) { failed++; console.error(id + ': committed file is not what the generator makes'); } } else writeFileSync(file, bytes);
}
if (failed) process.exitCode = 1;
