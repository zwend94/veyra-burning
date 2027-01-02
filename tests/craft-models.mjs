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
// No two of these placements may share space. A row with its own height (`y`)
// stands on something and is left out. tools/forge/find-spots.cjs cannot see a
// neighbour that has not streamed in yet, so this is what catches it.
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const { placedBoxes, footprint } = await import('../js/asset-places.js');
for (const rows of Object.values(await import('../js/craft-places.js'))) {
  const taken = [];
  for (const row of rows.filter(q => q.y == null)) {
    const boxes = placedBoxes(row.boxes || footprint(listed.get(row.id)), [row.at[0], 0, row.at[1]], row.turn);
    for (const [other, list] of taken) assert.ok(!boxes.some(a => list.some(b => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0)), row.id + ' shares space with ' + other);
    taken.push([row.id, boxes]);
  }
}
// A planet package leases only the IDs it declares: an undeclared row never draws.
const craft = await import('../js/craft-places.js');
for (const world of ['elyndra', 'chandra', 'habes']) {
  const declared = new Set((await import(`../js/${world}-asset-catalog.js`))[world.toUpperCase() + '_SURFACE_ASSET_IDS']);
  assert.deepEqual(craft[world.toUpperCase() + '_CRAFT'].map(r => r.id).filter(id => !declared.has(id)), [], world + ' declares every placed row');
}
console.log('craft models: ' + Object.keys(CRAFT).length + ' originals, three tiers each, all placed');
