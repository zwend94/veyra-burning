// Glass Expanse: the entrance studs add no collision and the visitor aisle stays open at every height.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
const noop = () => {};
const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : noop, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) };

const { buildFrontier } = await import('../js/khfrontier-geometry.js');
const { FRONTIER } = await import('../js/khfrontier-data.js');
const glass = FRONTIER.find(r => r.id === 'glass');
const solids = buildFrontier().boxes;
const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0 && a.y0 < b.y1 && a.y1 > b.y0;

// Studs: 1.5 m square footprints centred on local (32|52, 26) — no solid may stand on them.
const studs = [32, 52].map(x => ({ x0: glass.x + x - .75, x1: glass.x + x + .75, z0: glass.z + 26 - .75, z1: glass.z + 26 + .75, y0: 0, y1: .1 }));
for (const s of studs) assert.ok(!solids.some(b => overlap(b, s)), 'stud footprint stays walkable');

// The visitor aisle (local x 38.5..45.5, from the entrance at z 26 to the shelter at z 30) has no solids at any height below the roof.
const aisle = { x0: glass.x + 38.5, x1: glass.x + 45.5, z0: glass.z + 26, z1: glass.z + 30, y0: 0, y1: 2 };
assert.equal(solids.filter(b => overlap(b, aisle)).length, 0, 'visitor aisle is clear');

console.log(JSON.stringify({ solids: solids.length, studs: studs.length }));
