// Original Blender models: every one is listed with two detail tiers that never
// move it, the files match their manifest, and each stands somewhere in the game.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { CRAFT } from '../tools/blender/sources.mjs';
import { readManifests } from '../tools/asset-manifests.mjs';
import { ASSET_QUALITY, compatibleQualityAsset } from '../js/asset-quality.js';

const listed = new Map(readManifests().assets.map(a => [a.id, a]));
const placements = ['khdressing.js', 'footings.js', 'craft-places.js'].map(f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8')).join('\n');
for (const [id, item] of Object.entries(CRAFT)) {
  const base = listed.get(id);
  assert.ok(base, id + ' is listed');
  assert.equal(ASSET_QUALITY[id].range, item.range, id + ' range');
  let triangles = base.triangles;
  for (const tier of ['medium', 'high']) {
    const v = listed.get(ASSET_QUALITY[id][tier]);
    assert.ok(compatibleQualityAsset(base, v), id + ' ' + tier + ' stands in for the base model');
    assert.ok(v.triangles > triangles, id + ' ' + tier + ' adds detail'); triangles = v.triangles;
  }
  for (const a of [base, listed.get(id + '-medium'), listed.get(id + '-high')]) {
    const bytes = readFileSync(new URL('../' + (a.path.startsWith('assets/') ? '' : 'assets/') + a.path, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), a.sha256, a.id + ' matches its manifest');
  }
  assert.ok(new RegExp("['\"]" + id + "['\"]").test(placements), id + ' stands somewhere in the game');
}
console.log('craft models: ' + Object.keys(CRAFT).length + ' originals, three tiers each, all placed');
