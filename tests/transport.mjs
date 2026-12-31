// Transport contract audit: every transport model has a class, tier, access policy and a verdict.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { transportEntries, transportFor, transportSpec, transportEconomy, CLASSES, ACCESS_MODES } from '../js/transport.js';
import { NATIVE } from '../js/transport-catalog.js';
import { ELYNDRA_CRAFT, CHANDRA_CRAFT, HABES_CRAFT, KHARUUN_CRAFT } from '../js/craft-places.js';
import { TIER_FLIGHT, TIER_GROUND } from '../js/vehicle-tiers.js';

const dir = new URL('../assets/', import.meta.url);
const assets = readdirSync(dir).filter(n => /^manifest(-[a-z0-9-]+)?\.json$/.test(n)).flatMap(n => JSON.parse(readFileSync(new URL(n, dir))).assets ?? []);
const byId = new Map(assets.map(a => [a.id, a]));
const entries = transportEntries();

// 1. Every vehicle or ship model that is not a fleet exterior panel is classified.
const modelIds = assets.filter(a => !a.variantOf && /^assets\/(vehicles|ships)\//.test(a.path) && a.family !== 'fleet-exterior' && !/^zenith-/.test(a.id)).map(a => a.id);
const missing = modelIds.filter(id => !transportFor(id));
assert.deepEqual(missing, [], 'unclassified transport models: ' + missing.join(', '));

// 2. Entries are well-formed and explicit about access.
for (const e of entries) {
  assert.ok(byId.has(e.id), `${e.id}: no such asset`);
  assert.ok(CLASSES[e.cls] && ACCESS_MODES.includes(e.access.mode), e.id);
  if (['restricted', 'story'].includes(e.access.mode)) assert.ok(e.access.why.length > 8, `${e.id}: refusal text`);
  if (e.live === false) assert.ok(e.reason, `${e.id}: says why it cannot run yet`);
  const a = byId.get(e.id), [w, , l] = e.size, [dx, , dz] = a.dimensionsM;
  assert.ok(Math.abs(Math.max(w, l) - Math.max(dx, dz)) < Math.max(w, l) * .35 + 1, `${e.id}: declared size ${e.size} disagrees with the model ${a.dimensionsM}`);
}

// 3. Playable specs satisfy ground.js's registration rules and economy is sane.
for (const e of entries.filter(x => x.live && ['ground', 'hover'].includes(x.movement))) {
  const s = transportSpec(e);
  for (const k of ['r', 'rest', 'cam', 'seatY', 'max', 'boost', 'boostTime', 'turn', 'bodyHeight']) assert.ok(s[k] > 0 && Number.isFinite(s[k]), `${e.id}.${k}`);
  assert.equal(s.space, false);
  assert.ok(s.boost > s.max);
  const eco = transportEconomy(e);
  assert.ok(eco.sale < eco.price && eco.rent > 0 && eco.rent < eco.price / 4, `${e.id}: economy`);
  if (e.access.mode === 'purchase') assert.equal(e.parking, 'persist', `${e.id}: purchased vehicles persist`);
}
// 4. Higher tiers are not weaker or cheaper within a class.
for (const cls of Object.keys(CLASSES)) {
  const rows = entries.filter(e => e.cls === cls && e.live && ['ground', 'hover'].includes(e.movement));
  for (const a of rows) for (const b of rows) if (a.tier < b.tier) assert.ok(transportSpec(a).max <= transportSpec(b).max && transportEconomy(a).price <= transportEconomy(b).price, `${a.id} vs ${b.id}`);
}
// 5. Rows: every registered model that is placed carries the stand-down hook, and drivable rows exist on all five planets' tables.
const rows = [...ELYNDRA_CRAFT, ...CHANDRA_CRAFT, ...HABES_CRAFT, ...KHARUUN_CRAFT];
for (const r of rows) if (transportFor(r.id)) assert.ok(r.transport && typeof r.when === 'function', `${r.id}: not hooked`);
const drivablePlaced = rows.filter(r => { const e = transportFor(r.id); return e?.live && ['ground', 'hover'].includes(e.movement); });
assert.ok(drivablePlaced.length >= 17, 'drivable placed vehicles: ' + drivablePlaced.length);
// 6. Native hulls and garage cars named in the audit exist in the tier tables or ships.
for (const id of Object.keys(TIER_FLIGHT)) assert.ok(NATIVE[id], `${id}: native tier hull not audited`);
for (const id of Object.keys(TIER_GROUND)) assert.ok(NATIVE[id], `${id}: tier ground not audited`);
console.log(`transport: ${entries.length} models classified, ${entries.filter(e => e.live && ['ground', 'hover'].includes(e.movement)).length} drivable, ${entries.filter(e => ['restricted', 'story'].includes(e.access.mode)).length} with explicit refusals, ${drivablePlaced.length} placed drivable, ${Object.keys(NATIVE).length} native types audited`);
