// The forge generators (tools/forge): repeatable geometry that keeps each
// original asset's envelope, material slots and tier budget. Needs no packages;
// byte-for-byte output is `node tools/build-forge-assets.mjs --check`.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { GENERATORS } from '../tools/forge/index.mjs';
import { createMesh, cross, sub } from '../tools/forge/mesh.mjs';
import { PROFILES } from '../tools/forge/profiles.mjs';
import { buried, finish, flicker, newell } from '../tools/forge/inspect.mjs';
import { rows } from '../tools/registry/forge.mjs';
import { readManifests } from '../tools/asset-manifests.mjs';
import { ASSET_QUALITY, compatibleQualityAsset, qualityAssetId } from '../js/asset-quality.js';

const list = new Map(readManifests().assets.map(a => [a.id, a]));
const make = (id, tier, profile = GENERATORS[id].profile) => {
  const mesh = createMesh(tier > 1 ? {} : { minCut: GENERATORS[id].minCut ?? .05, coarse: true });
  GENERATORS[id].build(mesh, PROFILES[profile], tier); return mesh.faces;
};
const digest = (faces, what) => createHash('sha256').update(JSON.stringify(faces.map(what))).digest('hex');
const area = p => p.slice(2).reduce((n, q, i) => n + Math.hypot(...cross(sub(p[i + 1], p[0]), sub(q, p[0]))) / 2, 0);

for (const id of Object.keys(GENERATORS)) {
  const base = list.get(id), family = ASSET_QUALITY[id];
  assert.ok(base && family, id + ' extends a registered asset');
  for (const tier of [1, 2]) {
    const name = [, family.medium, family.high][tier], entry = list.get(name), faces = make(id, tier);
    assert.ok(rows[name] && compatibleQualityAsset(base, entry), name + ' may stand in for ' + id);
    assert.ok(faces.every(f => f.p.length > 2 && f.p.flat().every(Number.isFinite) && f.c.every(v => v >= 0 && v <= 1)), name + ' has finite points and colours');
    assert.equal(digest(faces, f => [f.p, f.c, f.m]), digest(make(id, tier), f => [f.p, f.c, f.m]), name + ' is repeatable');
    const drawn = faces.filter(f => area(f.p) > 1e-9);
    const bounds = [Math.min, Math.max].map((pick, i) => [0, 1, 2].map(k => +drawn.reduce((r, f) => f.p.reduce((s, p) => pick(s, Math.fround(p[k])), r), i ? -Infinity : Infinity).toFixed(3) + 0));
    assert.deepEqual(bounds, base.boundsM, name + ' keeps the original envelope');
    assert.equal(new Set(drawn.map(f => f.m)).size, base.draws, name + ' fills the original material slots');
    // What ships: nothing fights for a plane and nothing unseeable is stored.
    const built = make(id, tier), left = finish(built, { lift: Math.max(.0015, family.range / 10000) });
    assert.deepEqual(left, [], name + ' has no faces fighting for one plane');
    // The file on disk came from this source: same triangle count, slivers aside.
    const count = built.filter(f => !f.hidden && area(f.p) > 1e-9).reduce((n, f) => n + f.p.length - 2, 0);
    assert.ok(Math.abs(count - entry.triangles) <= count * .02, `${name}: source ${count}, file ${entry.triangles}`);
  }
  assert.ok(list.get(family.high).triangles > list.get(family.medium).triangles);
  // Phones keep the original file; detail is only asked for close by.
  assert.equal(qualityAssetId(id, 0, 0), id);
  assert.equal(qualityAssetId(id, 2, family.range + 1), id);
  assert.equal(qualityAssetId(id, 2, family.range - 1), family.high);
}
// A profile changes the look and nothing else a consumer relies on.
for (const id of ['cargo-tug', 'docking-arm', 'transit-stop']) {
  const looks = Object.keys(PROFILES).map(p => make(id, 1, p));
  assert.equal(new Set(looks.map(f => digest(f, q => q.p))).size, 1, id + ' has one shape in every profile');
  assert.equal(new Set(looks.map(f => digest(f, q => q.c))).size, looks.length, id + ' has a distinct palette in every profile');
}
// The checks themselves, on shapes with known answers.
{
  const two = (build) => { const m = createMesh(); build(m); return m.faces; };
  const sunk = two(m => { m.box(0, 2, 0, 1, 0, 2, 0xffffff); m.box(.5, 1.5, .5, .9, .5, 1.5, 0xff0000); });
  assert.equal(buried(sunk).size, 6, 'a box inside a box is never seen');
  const stacked = two(m => { m.box(0, 2, 0, 1, 0, 2, 0xffffff); m.box(.5, 1.5, 1, 1.5, .5, 1.5, 0xff0000); });
  assert.equal(buried(stacked).size, 1, 'only the face it stands on is hidden');
  assert.deepEqual(flicker(stacked), [], 'standing on a face is not fighting it');
  const flush = two(m => { m.box(0, 2, 0, 1, 0, 2, 0xffffff); m.box(.5, 1.5, .5, 1, .5, 1.5, 0xff0000); });
  assert.equal(flicker(flush).length, 1, 'a flush top of another colour fights');
  assert.deepEqual(finish(flush), []);
  assert.ok(Math.max(...flush.flatMap(f => f.p.map(p => p[1]))) <= 1, 'and is separated without growing the envelope');
  assert.ok(newell(flush[0].p).some(v => v));
}
const keys = Object.keys(PROFILES.veyra).sort();
for (const [name, p] of Object.entries(PROFILES)) assert.deepEqual(Object.keys(p).sort(), keys, name + ' profile is complete');
console.log(`ok   ${Object.keys(GENERATORS).length} forge generators: repeatable, in envelope, slots kept, phone tier untouched`);
