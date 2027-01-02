// District facades: every tower and hall dressed within its triangle limit, nothing in a walker's way, the same every
// time, built only near and freed on leaving. node tests/district-facades.mjs [--print]
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { imp } from './node-dom.mjs';
const { G, V3 } = await imp('core.js'), { DISTRICTS, buildDistrict } = await imp('districts.js'), F = await imp('district-facades.js'), W = await imp('wall-fittings.js');
const { createAssetLibrary } = await imp('asset-library.js'), root = new URL('../', import.meta.url), library = createAssetLibrary({ root, fetcher: async url => new Response(await readFile(new URL(url.pathname, root))) });
const print = process.argv.includes('--print'), all = (id, masses, q) => { const job = F.buildFacades(id, masses, q); let r, n = 0; do { r = job.next(); n++; } while (!r.done); return { ...r.value, steps: n - 1 }; };
// the free parts: a failed load leaves the buildings standing, a later one is tried again, and nothing stays leased
assert.equal(await W.loadFittings(id => id === 'wall-pipe' ? Promise.reject(Error('offline')) : library.get(id)), null, 'half a kit is no kit'); assert.equal(library.resources().leases, 0, 'a failed load keeps no lease');
const plain = new Map(DISTRICTS.filter(d => W.hasFittings(d.id)).map(d => [d.id, all(d.id, buildDistrict(d, { surfaceRoads: true }).masses, 2)])); assert.equal(plain.size, 7);
for (const [id, t] of plain) assert.ok(t.bare && !t.parts && t.tris, id + ' stands without the parts');
// a district dressed while the parts are still on their way stays up bare, and is rebuilt with them once they arrive
const loading = W.loadFittings(library.get);
{ const def = DISTRICTS.find(d => d.id === 'glass'), built = buildDistrict(def, { surfaceRoads: true }), pl = { id: def.id, zone: 'city', x: (def.cx + .5) * 320, y: def.y, z: (def.cz + .5) * 320, ...built }, eye = V3(pl.x, pl.y + 5, pl.z);
  G.zone = 'city'; G.quality = 2; G.places = [pl]; const before = pl.group.children.length;
  F.updateFacades(eye, true); assert.equal(F.facadeStats()[0].parts, 0, 'built before the parts arrive');
  const bare = pl.group.children.at(-1); let freed = 0; bare.children.forEach(o => o.geometry.addEventListener('dispose', () => freed++));
  await loading; F.updateFacades(eye, true);
  assert.ok(F.facadeStats()[0].parts > 0, 'rebuilt with the parts'); assert.equal(freed, bare.children.length, 'the bare meshes are freed'); assert.equal(pl.group.children.length, before + 1, 'one set of facades, not two');
  F.releaseFacades(); assert.equal(pl.group.children.length, before); }
const kit = await loading, used = new Set(); assert.deepEqual([...kit.keys()], W.FITTINGS); assert.deepEqual(library.resources(), { gpuBytes: 0, resident: 0, leases: 0 }, 'the parts are read and let go');
for (const [name, part] of kit) Object.defineProperty(part, 'count', { get: (count => () => { used.add(name); return count; })(part.count) });
const styled = DISTRICTS.filter(d => F.hasFacades(d.id)), built = new Map(DISTRICTS.map(d => [d.id, buildDistrict(d, { surfaceRoads: true })]));
assert.ok(styled.length >= 10, 'ten districts have a style');
for (const d of styled) {
  const { masses } = built.get(d.id), tiers = [0, 1, 2].map(q => all(d.id, masses, q));
  assert.ok(masses.length, d.id + ' reports its buildings');
  tiers.forEach((t, q) => {
    if (print) console.log(d.id.padEnd(10), 'quality', q, 'buildings', masses.length, 'triangles', t.tris, 'of', F.CAP[q], 'left plain', t.left, 'parts', t.parts);
    assert.ok(t.tris - t.parts <= F.CAP[q] && t.parts <= F.FIT[q], `${d.id} at ${q}: ${t.tris} triangles, ${t.parts} in parts`); assert.equal(t.over, 0, `${d.id} at ${q}: ${t.over} buildings got no parts`);
    assert.equal(t.parts > 0, W.hasFittings(d.id), d.id + ' has the free parts it should');
    assert.equal(t.left, 0, `${d.id} at ${q}: ${t.left} buildings did not fit`);
    assert.ok(t.steps >= masses.length, 'at least a step a building');
  });
  assert.ok(tiers[0].tris <= tiers[1].tris && tiers[1].tris <= tiers[2].tris, d.id + ' costs less at lower quality');
  const again = all(d.id, masses, 2); assert.deepEqual([...again.lit.attributes.position.array], [...tiers[2].lit.attributes.position.array], d.id + ' is the same every time');
  // no collider covers a facade, so what a walker can reach has to stay against the wall. A shanty on the wreck's back
  // counts from the deck it stands on (`floor`). Each building is built alone, in its own place in the list, to keep its dice.
  masses.forEach((m, n) => {
    const { lit, glow } = all(d.id, [...Array(n).fill({ kind: 'none' }), m], 2), floor = m.floor || 0, near = masses.filter(q => (q.floor || 0) === floor); let worst = 0;
    for (const geo of [lit, glow]) if (geo) {
      const p = geo.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) {
        assert.ok(Number.isFinite(p[i] + p[i + 1] + p[i + 2]), d.id + ' has only real corners'); if (p[i + 1] > floor + 3 || p[i + 1] < floor - .1) continue;
        worst = Math.max(worst, Math.min(...near.map(q => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw), x = p[i] - q.x, z = p[i + 2] - q.z; return Math.max(Math.abs(x * c - z * s) - (q.foot || q.w) / 2, Math.abs(x * s + z * c) - (q.foot || q.d) / 2); })));
      }
    }
    assert.ok(worst <= .301, `${d.id} ${m.kind} ${n}: ${worst.toFixed(2)} m out from a wall below head height`);
  });
}
for (const [id, t] of plain) { const full = all(id, built.get(id).masses, 2); assert.equal(full.tris - full.parts, t.tris, id + ' has the same buildings with and without the parts'); }
// a higher tier only adds parts: none moves or changes colour. The mill's duct runs cover the same length in more pieces
for (const id of plain.keys()) {
  const stands = q => { const list = [], job = F.buildFacades(id, built.get(id).masses, q, (name, at, _, how) => { if (how.lay !== 'along') list.push([name, ...at.map(v => v.toFixed(2)), how.col].join()); }); while (!job.next().done); return list; };
  const high = new Set(stands(2)), moved = stands(0).filter(p => !high.has(p));
  assert.deepEqual(moved, [], id + ': every part seen on Low stands in the same place above it');
}
assert.deepEqual([...used].sort(), [...W.FITTINGS].sort(), 'every part stands somewhere');
// streaming: one wall a frame, one district's meshes, all of it freed
G.zone = 'city'; G.quality = 2; G.places = DISTRICTS.map(d => ({ id: d.id, zone: 'city', x: (d.cx + .5) * 320, y: d.y, z: (d.cz + .5) * 320, ...built.get(d.id) }));
const pl = G.places.find(p => p.id === styled[0].id), before = pl.group.children.length, eye = V3(pl.x, pl.y + 5, pl.z);
F.updateFacades(eye); assert.equal(pl.group.children.length, before, 'not all in one frame');
for (let i = 0; i < 400; i++) F.updateFacades(eye);
assert.equal(pl.group.children.length, before + 1); assert.ok(pl.group.children.at(-1).children.length <= 2, 'two draws at most');
let freed = 0; for (const m of pl.group.children.at(-1).children) m.geometry.addEventListener('dispose', () => freed++); const meshes = pl.group.children.at(-1).children.length;
F.updateFacades(V3(pl.x, pl.y + 5000, pl.z)); assert.equal(pl.group.children.length, before); assert.equal(freed, meshes, 'geometry is freed on leaving'); assert.equal(F.facadeStats().length, 0);
F.updateFacades(eye, true); G.quality = 0; F.updateFacades(eye, true); F.updateFacades(eye, true); assert.equal(F.facadeStats().find(s => s.id === pl.id).quality, 0, 'a new quality rebuilds');
F.releaseFacades(); assert.equal(pl.group.children.length, before);
console.log('ok    district facades');
