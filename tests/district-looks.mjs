// Every surface district has its own art direction, and neighbours in the list cannot drift into one look.
// node tests/district-looks.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = f => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const { LOOKS } = await import('data:text/javascript,' + encodeURIComponent(read('looks.js')));
const src = read('districts.js');
const ids = [...src.matchAll(/\{ id: '(\w+)', name:/g)].map(m => m[1]).filter(id => id !== 'hollow'); // the Hollow is its own cave
const deck = Object.fromEntries([...src.matchAll(/\n  (\w+): \{ deck: (0x[0-9a-f]+)/g)].map(m => [m[1], +m[2]]));
const rgb = h => [16, 8, 0].map(k => (h >> k) & 255), far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
assert.equal(ids.length, 11);
for (const id of ids) {
  const l = LOOKS[id];
  assert.ok(l, id + ' has a look');
  for (const k of ['surface', 'air', 'pool', 'cloth', 'metal', 'stock', 'leaf', 'signs', 'posters']) assert.ok(l[k], `${id}.${k}`);
  for (const k of ['fogDay', 'fogNight', 'tint', 'density', 'sunDay', 'hemiDay', 'hemiNight', 'exposure', 'reflect']) assert.ok(Number.isFinite(l.air[k]), `${id}.air.${k}`);
  assert.ok(l.cloth.length && l.leaf.length && l.posters.length, id + ' palettes are not empty');
}
assert.equal(new Set(ids.map(id => LOOKS[id].seed)).size, ids.length, 'art seeds are distinct');
// floor or haze must differ clearly between any two districts, by day and by night
for (const [i, a] of ids.entries()) for (const b of ids.slice(i + 1)) {
  const A = LOOKS[a].air, B = LOOKS[b].air;
  assert.ok(far(deck[a], deck[b]) + far(A.fogDay, B.fogDay) > 60, `${a} and ${b} look alike by day`);
  assert.ok(far(deck[a], deck[b]) + far(A.fogNight, B.fogNight) > 40, `${a} and ${b} look alike by night`);
}
console.log('ok    district looks');
