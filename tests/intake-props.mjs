// Third-party CC0 props: pinned provenance, detail tiers that never move the
// model, every source standing somewhere, and Footings placements that stand
// clear and leave the walks open.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true, construct: () => any() });
Object.assign(globalThis, { document: any(), addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop } });
const { SOURCES, KENNEY, KENNEY_COMMIT } = await import('../tools/intake/sources.mjs');
const { readManifests } = await import('../tools/asset-manifests.mjs');
const { ASSET_QUALITY, compatibleQualityAsset, qualityAssetId } = await import('../js/asset-quality.js');
const { G } = await import('../js/core.js');
const { buildFootings, FOOTINGS_PROPS, FOOTINGS_SEATING } = await import('../js/footings.js');
const { placedBoxes, footprint } = await import('../js/asset-places.js');
const { linkNodes } = await import('../js/crowd.js');

const lock = JSON.parse(readFileSync(new URL('../tools/intake/polyhaven-lock.json', import.meta.url)));
const listed = new Map(readManifests().assets.map(a => [a.id, a]));
const worlds = Object.values(await import('../js/craft-places.js')).flat().filter(q => Object.hasOwn(SOURCES, q.id));
const placed = new Set([...FOOTINGS_PROPS, ...worlds].map(q => q.id));
assert.ok(Object.keys(SOURCES).every(id => placed.has(id)), 'every imported prop stands somewhere in the game');
assert.ok([...placed].every(id => listed.has(id)), 'and every placement names a listed model');
for (const [id, item] of Object.entries(SOURCES)) {
  const base = listed.get(id), source = lock[item.source];
  assert.ok(base && source, id + ' is listed and pinned');
  assert.equal(base.license, 'CC0-1.0', id);
  assert.equal(base.sourceSha256, source.files.find(f => f.path === source.entry).sha256, id + ' names the pinned source');
  assert.equal(ASSET_QUALITY[id].range, item.range, id + ' range');
  let triangles = base.triangles;
  for (const tier of ['medium', 'high']) {
    const v = listed.get(ASSET_QUALITY[id][tier]);
    assert.ok(compatibleQualityAsset(base, v), id + ' ' + tier + ' stands in for the base model');
    assert.ok(v.triangles > triangles, id + ' ' + tier + ' adds detail'); triangles = v.triangles;
  }
  for (const a of [base, listed.get(id + '-medium'), listed.get(id + '-high')]) {
    const bytes = readFileSync(new URL('../assets/' + a.path.replace(/^assets\//, ''), import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), a.sha256, a.id + ' matches its manifest');
  }
}

// Kenney vehicles: pinned to the mirror commit, CC0, files match the manifest, tiers where cut, and each one stands in a world.
const klock = JSON.parse(readFileSync(new URL('../tools/intake/kenney-lock.json', import.meta.url)));
const everyRow = Object.values(await import('../js/craft-places.js')).flat();
for (const [id, item] of Object.entries(KENNEY)) {
  const base = listed.get(id), source = klock[id];
  assert.ok(base && source, id + ' is listed and pinned');
  assert.equal(base.license, 'CC0-1.0', id);
  assert.ok(source.files.every(f => f.url.startsWith('https://raw.githubusercontent.com/shorepine/kenney/' + KENNEY_COMMIT + '/3d/')), id + ' comes from the pinned mirror commit');
  assert.equal(base.sourceSha256, source.files.find(f => f.path === source.entry).sha256, id + ' names the pinned source');
  assert.equal(base.facing, item.facing, id + ' facing');
  assert.ok(everyRow.some(r => r.id === id), id + ' stands in a world');
  const tiers = item.tiers ? [base, listed.get(id + '-medium'), listed.get(id + '-high')] : [base];
  if (item.tiers) { assert.equal(ASSET_QUALITY[id].range, item.range, id + ' range'); let n = 0; for (const a of tiers.slice(1)) { assert.ok(compatibleQualityAsset(base, a), id + ' ' + a.id + ' stands in'); assert.ok(a.triangles > (n || base.triangles)); n = a.triangles; } }
  else assert.ok(!ASSET_QUALITY[id] && !listed.has(id + '-medium'), id + ' is a single tier');
  for (const a of tiers) assert.equal(createHash('sha256').update(readFileSync(new URL('../assets/' + a.path.replace(/^assets\//, ''), import.meta.url))).digest('hex'), a.sha256, a.id + ' matches its manifest');
}

// Three sculpted speeders retain the exact pre-upgrade envelope, CC0 source,
// two material draws and stable player-facing identity at every quality.
for (const [id, expected, oldTris, budget] of [
  ['speeder-runabout',[[-1.6,0,-1.68],[1.6,1.28,1.68]],271,[700,1300,2400]],
  ['speeder-dart',[[-.96,0,-1.621],[.96,1.2,1.621]],267,[700,1300,2400]],
  ['speeder-cargo',[[-1.28,0,-1.96],[1.28,1.28,1.96]],260,[700,1300,2400]],
]) {
  const variants=[id,id+'-medium',id+'-high'];
  let previous = oldTris;
  for (let tier=0;tier<3;tier++) {
    const asset=listed.get(variants[tier]);
    assert.deepEqual(asset.boundsM,expected,id+' original bounds');
    assert.deepEqual(asset.collision,{type:'box',min:expected[0],max:expected[1]},id+' collision');
    assert.equal(asset.draws,2,id+' two material draws');
    assert.equal(asset.facing,'-Z',id+' same forward direction');
    assert.ok(asset.triangles>previous&&asset.triangles<=budget[tier],id+' progressive bounded geometry');
    previous=asset.triangles;
    assert.equal(qualityAssetId(id,tier,3),variants[tier],id+' near-field tier');
    assert.equal(qualityAssetId(id,tier,100),id,id+' far-field canonical');
  }
}
const place = buildFootings(), boxes = place.boxes, taken = FOOTINGS_SEATING.flatMap(q => placedBoxes(q.boxes, [place.x + q.at[0], place.y, place.z + q.at[1]], q.turn));
const hit = (a, b) => b.x1 > a.x0 && b.x0 < a.x1 && b.z1 > a.z0 && b.z0 < a.z1 && b.y1 > a.y0 + .05 && b.y0 < a.y1;
const solid = [];
for (const q of FOOTINGS_PROPS) {
  const [b] = placedBoxes(footprint(listed.get(q.id)), [place.x + q.at[0], place.y + q.up, place.z + q.at[1]], q.turn);
  assert.ok(![...boxes, ...taken, ...solid].some(k => hit(b, k)), q.id + ' at ' + q.at + ' stands clear');
  solid.push(b);
}
const before = linkNodes(place.nodes, boxes), after = linkNodes(place.nodes, [...boxes, ...solid]);
const lost = before.flatMap((l, i) => l.filter(j => !after[i].includes(j)));
assert.equal(lost.length, 0, 'no walking link runs through a prop');
console.log('intake props: ' + Object.keys(KENNEY).length + ' Kenney vehicles, ' + Object.keys(SOURCES).length + ' sources, ' + FOOTINGS_PROPS.length + ' Footings and ' + worlds.length + ' world placements, ' + before.reduce((n, l) => n + l.length, 0) / 2 + ' walking links kept');
