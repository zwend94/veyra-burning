// Odessa's bay, without a browser: the footprints it always had are unchanged, nothing
// stands on a post or the side door, and every counter can be walked to. node tests/odessa-bay.mjs
import assert from 'node:assert/strict';
import { ODESSA_BAY_SOLIDS as S, ODESSA_BAY_COUNTERS as COUNTERS, ODESSA_BAY_POSTS as POSTS } from '../js/odessa-bay-data.js';

const ORIGINAL = [
  [-6, -3, 3.4, 4.9, 0, 2.5], [8, -5, 3.4, 4.9, 0, 1.9], [0, -10.6, 14, 1.2, 0, 1], [4.5, 2.5, 1.6, .9, 0, 1],
  [-12.5, 6, .8, .8, 0, 1.2], [-12.5, 7.2, .8, .8, 0, 1.2], [-12.5, -8, .8, .8, 0, 1.2], [12.5, 5, .8, .8, 0, 1.2],
  [12, -.4, 1.3, 2.5, 0, 1.3], [12, -1, .8, .8, 1.3, 2.1]];
for (const box of ORIGINAL) assert(S.some(b => b.join() === box.join()), `original footprint ${box}`);

const R = .45; // the walker's half width, a little over the player's
const blocked = (x, z) => x < -13.4 + R || x > 13.4 - R || z < -11.4 + R || S.some(([cx, cz, w, d, y0]) => y0 < 1.8 && Math.abs(x - cx) < w / 2 + R && Math.abs(z - cz) < d / 2 + R);
for (const [x, z] of [POSTS.odessa, POSTS.garage, ...POSTS.nodes]) assert(!blocked(x, z), `post ${x},${z} is clear`);
const [dx, dz] = POSTS.door;
assert(S.every(([cx, cz, w, d]) => Math.hypot(Math.max(Math.abs(dx - cx) - w / 2, 0), Math.max(Math.abs(dz - cz) - d / 2, 0)) > 1.4), 'the side door has room in front of it');

// flood the floor from the open front
const step = .2, key = (i, j) => i + ',' + j, seen = new Set(), queue = [[0, Math.round(12 / step)]];
seen.add(key(...queue[0]));
while (queue.length) {
  const [i, j] = queue.pop();
  for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
    if (seen.has(key(a, b)) || b * step > 12.4 || blocked(a * step, b * step)) continue;
    seen.add(key(a, b)); queue.push([a, b]);
  }
}
const reached = ([x, z]) => seen.has(key(Math.round(x / step), Math.round(z / step)));
for (const [name, at] of Object.entries(COUNTERS)) assert(reached(at), `the ${name} counter can be walked to`);
assert(reached(POSTS.odessa), 'Odessa can be walked to');
for (const [name, at] of Object.entries(COUNTERS)) assert(Math.hypot(at[0] - POSTS.odessa[0], at[1] - POSTS.odessa[1]) > 5, `${name} does not crowd Odessa's own prompt`);
console.log(`ok    Odessa's bay: ${S.length} solids, ${Object.keys(COUNTERS).length} counters reachable, original footprints kept`);
