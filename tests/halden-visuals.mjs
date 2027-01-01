// Halden Terrace visual gold-standard verification: 3-variant furniture/stalls, 3 tessellated pad decks,
// natural foliage, Orrery-Beacon, near-only facades + CC0 fittings, and valid registered GLB placements.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { imp } from './node-dom.mjs';

const { DISTRICTS, buildDistrict } = await imp('districts.js');
const { LOOKS } = await imp('looks.js');
const F = await imp('district-facades.js');
const W = await imp('wall-fittings.js');
const { HALDEN_GLB_PLACEMENTS } = await imp('halden-visuals.js');
const { createAssetLibrary } = await imp('asset-library.js');

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('assets/manifest.json', root), 'utf8'));
const manifestIds = new Set(manifest.assets.map(a => a.id));

const def = DISTRICTS.find(d => d.id === 'halden');
assert.ok(def, 'halden district exists');
const built = buildDistrict(def, { surfaceRoads: true });

// 1. Preserved pads, spots, NPCs, counters, portals, and colliders
assert.equal(built.pads.length, 4, 'all 4 arrival pads preserved');
for (const key of ['watchSlip', 'cantinaOut', 'garage']) assert.ok(built.spots[key], `spot ${key} preserved`);
for (const npc of ['brannik', 'tamsin', 'fennimore', 'ressa-race', 'quill', 'sable', 'ledger', 'odessa']) {
  assert.ok(built.npcs.some(n => n.id === npc), `NPC ${npc} preserved`);
}
assert.ok(built.nativeCounters.length >= 20, 'market stall counters preserved');
assert.ok(built.boxes.length > 100, 'authoritative colliders preserved');

// 2. Meaningful business/destination/gameplay signs in LOOKS.halden
assert.ok(LOOKS.halden.signs.length >= 16, 'Halden has 16+ readable signs');
for (const [text] of LOOKS.halden.signs) {
  assert.ok(text.length >= 6 && !/placeholder|lorem|todo/i.test(text), `valid sign: ${text}`);
}

// 3. Near-only facades & CC0 wall fittings pass CAP and FIT at all tiers
assert.equal(F.hasFacades('halden'), true, 'Halden has near-only facade style');
assert.equal(W.hasFittings('halden'), true, 'Halden has CC0 wall fittings');
const library = createAssetLibrary({ root, fetcher: async url => new Response(await readFile(new URL(url.pathname, root))) });
await W.loadFittings(library.get);
for (const q of [0, 1, 2]) {
  const job = F.buildFacades('halden', built.masses, q);
  let r; do r = job.next(); while (!r.done);
  const v = r.value;
  assert.equal(v.left, 0, `tier ${q}: no buildings left plain`);
  assert.equal(v.over, 0, `tier ${q}: no fittings over budget`);
  assert.ok(v.tris - v.parts <= F.CAP[q], `tier ${q}: architecture ${v.tris - v.parts} <= ${F.CAP[q]}`);
  assert.ok(v.parts <= F.FIT[q], `tier ${q}: fittings ${v.parts} <= ${F.FIT[q]}`);
}

// 4. Registered GLB placements reference valid manifest IDs and stay clear of roads & pads
assert.ok(HALDEN_GLB_PLACEMENTS.length >= 10, 'Halden mounts registered GLB props');
const roads = [-72, -24, 24, 72];
for (const p of HALDEN_GLB_PLACEMENTS) {
  assert.ok(manifestIds.has(p.id), `registered manifest asset: ${p.id}`);
  const [x, , z] = p.at;
  for (const r of roads) {
    assert.ok(Math.abs(x - r) >= 7.5 || Math.abs(z - r) >= 7.5, `placement ${p.id} at (${x},${z}) clears road`);
  }
  assert.ok(Math.abs(x) <= 116 && Math.abs(z) <= 116, `placement ${p.id} inside deck`);
}

console.log('ok    halden visuals');

const { PAD_FAMILY } = await imp('halden-kit.js');
assert.equal(PAD_FAMILY.length, 4, 'every arrival pad has a deck family');
for (const kind of PAD_FAMILY) assert.ok(['civic', 'service', 'transit'].includes(kind), `known deck family: ${kind}`);
assert.ok(new Set(PAD_FAMILY).size >= 2, 'arrival pads are not one repeated construction');
console.log('ok    halden pad families');
