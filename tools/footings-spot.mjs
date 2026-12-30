// Where a model can stand in the Footings: the nearest spot to a wished point
// that clears every solid, seat and prop by 8 cm and cuts no walking link.
// Coordinates are district-relative, as in FOOTINGS_PROPS (js/footings.js).
// node tools/footings-spot.mjs ASSET_ID X Z [quarterTurns]
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true, construct: () => any() });
Object.assign(globalThis, { document: any(), addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop } });
const [id, wantX, wantZ, turns = '0'] = process.argv.slice(2);
if (!id || wantZ === undefined) throw Error('usage: node tools/footings-spot.mjs ASSET_ID X Z [quarterTurns]');
const { readManifests } = await import('./asset-manifests.mjs');
const { buildFootings, FOOTINGS_PROPS, FOOTINGS_SEATING } = await import('../js/footings.js');
const { placedBoxes, footprint } = await import('../js/asset-places.js');
const { linkNodes } = await import('../js/crowd.js');

const listed = new Map(readManifests().assets.map(a => [a.id, a])), asset = listed.get(id);
if (!asset) throw Error('no listed asset ' + id);
const turn = Number(turns), place = buildFootings(), boxes = place.boxes;
const taken = FOOTINGS_SEATING.flatMap(q => placedBoxes(q.boxes, [place.x + q.at[0], place.y, place.z + q.at[1]], q.turn));
for (const q of FOOTINGS_PROPS) if (q.id !== id) taken.push(...placedBoxes(footprint(listed.get(q.id)), [place.x + q.at[0], place.y + q.up, place.z + q.at[1]], q.turn));
const links = linkNodes(place.nodes, boxes).flatMap((l, i) => l.filter(j => j > i).map(j => [place.nodes[i], place.nodes[j]]));
const hit = (a, b) => b.x1 > a.x0 && b.x0 < a.x1 && b.z1 > a.z0 && b.z0 < a.z1 && b.y1 > a.y0 + .05 && b.y0 < a.y1;
const cuts = b => links.some(([u, v]) => {
  let t0 = 0, t1 = 1;
  for (const [k, lo, hi] of [[0, b.x0 - .45, b.x1 + .45], [2, b.z0 - .45, b.z1 + .45]]) {
    const d = v[k] - u[k];
    if (Math.abs(d) < 1e-9) { if (u[k] < lo || u[k] > hi) return false; continue; }
    const [a, c] = [(lo - u[k]) / d, (hi - u[k]) / d].sort((p, q) => p - q);
    t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return false;
  }
  return u[1] + .8 >= b.y0 && u[1] + .8 <= b.y1 + .8;
});
const steps = [];
for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30; j++) steps.push([i * .2, j * .2]);
steps.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
const found = steps.map(([dx, dz]) => [+(Number(wantX) + dx).toFixed(1), +(Number(wantZ) + dz).toFixed(1)]).find(at => {
  const [b] = placedBoxes(footprint(asset), [place.x + at[0], place.y, place.z + at[1]], turn), near = { ...b, x0: b.x0 - .08, x1: b.x1 + .08, z0: b.z0 - .08, z1: b.z1 + .08 };
  return !boxes.some(k => hit(near, k)) && !taken.some(k => hit(near, k)) && !cuts(b);
});
if (found) process.stdout.write(`['${id}',${found[0]},${found[1]},${turn}]\n`); else { process.exitCode = 1; process.stderr.write('no clear spot within 6 m\n'); }
