// District facades: every tower and hall dressed within its triangle limit, nothing in a walker's way, the same every
// time, built only near and freed on leaving. node tests/district-facades.mjs [--print]
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3 } = await imp('core.js'), { DISTRICTS, buildDistrict } = await imp('districts.js'), F = await imp('district-facades.js');
const print = process.argv.includes('--print'), all = (id, masses, q) => { const job = F.buildFacades(id, masses, q); let r, n = 0; do { r = job.next(); n++; } while (!r.done); return { ...r.value, steps: n - 1 }; };
const styled = DISTRICTS.filter(d => F.hasFacades(d.id)), built = new Map(DISTRICTS.map(d => [d.id, buildDistrict(d, { surfaceRoads: true })]));
assert.ok(styled.length >= 5, 'the five tower districts have a style');
for (const d of styled) {
  const { masses } = built.get(d.id), tiers = [0, 1, 2].map(q => all(d.id, masses, q));
  assert.ok(masses.length, d.id + ' reports its buildings');
  tiers.forEach((t, q) => {
    if (print) console.log(d.id.padEnd(10), 'quality', q, 'buildings', masses.length, 'triangles', t.tris, 'of', F.CAP[q], 'left plain', t.left);
    assert.ok(t.tris <= F.CAP[q], `${d.id} at ${q}: ${t.tris} triangles`);
    assert.equal(t.left, 0, `${d.id} at ${q}: ${t.left} buildings did not fit`);
    assert.equal(t.steps, masses.reduce((n, m) => n + (m.kind === 'tower' ? 9 : 1), 0), 'one wall a step');
  });
  assert.ok(tiers[0].tris < tiers[1].tris && tiers[1].tris <= tiers[2].tris, d.id + ' costs less at lower quality');
  const again = all(d.id, masses, 2); assert.deepEqual([...again.lit.attributes.position.array], [...tiers[2].lit.attributes.position.array], d.id + ' is the same every time');
  // no collider covers a facade, so what a walker can reach has to stay against the wall
  for (const geo of [tiers[2].lit, tiers[2].glow]) if (geo) {
    const p = geo.attributes.position.array; let worst = 0;
    for (let i = 0; i < p.length; i += 3) {
      assert.ok(Number.isFinite(p[i] + p[i + 1] + p[i + 2]), d.id + ' has only real corners'); if (p[i + 1] > 3) continue;
      const out = Math.min(...masses.map(m => { const c = Math.cos(m.yaw), s = Math.sin(m.yaw), x = p[i] - m.x, z = p[i + 2] - m.z; return Math.max(Math.abs(x * c - z * s) - m.w / 2, Math.abs(x * s + z * c) - m.d / 2); }));
      worst = Math.max(worst, out);
    }
    assert.ok(worst <= .301, `${d.id}: ${worst.toFixed(2)} m out from a wall below head height`);
  }
}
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
