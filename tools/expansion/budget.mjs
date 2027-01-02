// The most file bytes a kit setting can hold at once, worked out from its rows:
// every Low model, plus both detail tiers of each model that can be in detail
// range together (a tier change keeps the old one up until the new one arrives).
// Looks from every metre of the setting, at heights from the ground to `top`.
//   node tools/expansion/budget.mjs      prints each setting beside what it declares
import { readdirSync, readFileSync } from 'node:fs';
import { CONTRACTS } from '../../expansions/contracts.js';
import { EXIT, layout, modelsOf } from '../../expansions/place.js';

const root = new URL('../../', import.meta.url), top = 8;
export function kitSizes() {
  const rows = readdirSync(new URL('expansions/assets/', root)).filter(f => /^manifest-.*\.json$/.test(f)).flatMap(f => JSON.parse(readFileSync(new URL('expansions/assets/' + f, root))).assets);
  return new Map(rows.map(r => [r.id, r.bytes]));
}
export function peakBytes({ rows, bounds: [x0, z0, x1, z1], top: roof }, sizes) {
  const low = modelsOf(rows).reduce((n, id) => n + sizes.get(id), 0), extra = new Map(modelsOf(rows).map(id => [id, sizes.get(CONTRACTS[id].tiers[1]) + sizes.get(CONTRACTS[id].tiers[2])]));
  // A setting with floors above `top` names its own, and is looked at from every two metres up.
  if (roof > top) {
    const models = layout(rows).map(({ id, at: [x, y, z], contract }) => ({ id, x, y, z, reach: (contract.range * EXIT) ** 2 })); let peak = 0;
    for (let y = 0; y <= roof + 2; y += 2) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const near = new Set(); let sum = 0;
      for (const p of models) if (!near.has(p.id) && (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2 < p.reach) { near.add(p.id); sum += extra.get(p.id); }
      peak = Math.max(peak, sum);
    }
    return { low, peak: low + peak };
  }
  const placed = layout(rows).map(({ id, at: [x, y, z], contract }) => { const dy = Math.max(0, y - top), reach = (contract.range * EXIT) ** 2 - dy * dy; return { id, x, z, reach }; });
  let peak = 0;
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const near = new Set(); let sum = 0;
    for (const p of placed) if (!near.has(p.id) && (p.x - x) ** 2 + (p.z - z) ** 2 < p.reach) { near.add(p.id); sum += extra.get(p.id); }
    peak = Math.max(peak, sum);
  }
  return { low, peak: low + peak };
}
if (process.argv[1] && import.meta.url.endsWith('/budget.mjs') && process.argv[1].endsWith('budget.mjs')) {
  const sizes = kitSizes();
  for (const file of readdirSync(new URL('expansions/environments/', root))) {
    const { environment: e } = await import(new URL('expansions/environments/' + file, root)), { low, peak } = peakBytes(e, sizes);
    console.log(`${e.id}: low ${low}, peak ${peak}, declares ${e.assetBytes ?? 'nothing'}`);
  }
}
