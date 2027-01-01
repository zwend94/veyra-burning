// Node check for the ground that grows around the visitor: fixed lattice, kept off solids and paving, bounded, disposable.
// node tests/ground-cover.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: ${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)}, shortCircuit: true } : next(s,c);
}`));
globalThis.matchMedia ??= () => ({ matches: false });
globalThis.addEventListener ??= () => {};
const THREE = await import('three');
const { boxLookup, pavedMask, createMeadow } = await import('../js/ground-cover.js');
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const spots = mw => { const b = mw.group.children[0], m = new THREE.Matrix4(), p = new THREE.Vector3(), out = []; for (let i = 0; i < b.maxInstanceCount; i++) { if (!b.getVisibleAt(i)) continue; b.getMatrixAt(i, m); p.setFromMatrixPosition(m); out.push([p.x, p.y, p.z]); } return out; };
const key = l => l.map(p => p.map(v => v.toFixed(3)).join(',')).sort().join(';');
const hill = (x, z) => Math.sin(x * .1) * 2 + z * .05, mix = [['cover', 'lawn', 6, 1], ['cover', 'clover', 1, 1], ['plant', 'skyflax', .4, .8]];

const boxes = [{ x0: -3, x1: 3, y0: 0, y1: 4, z0: -3, z1: 3 }], solid = boxLookup(boxes);
ok(solid(0, 0) && solid(3.2, 0) && !solid(6, 0), 'a solid blocks its footprint and a small margin');
boxes.push({ x0: 20, x1: 24, y0: 0, y1: 4, z0: 20, z1: 24 }); ok(solid(22, 22), 'solids added later are seen');

// A footprint entirely within its original spatial cell still blocks nearby
// cover across a grid edge (positive, negative and corner), with exact padding.
const edgeBoxes = [
  { x0: 10, x1: 11.9, z0: 10, z1: 11.9 },
  { x0: -11.9, x1: -10, z0: -11.9, z1: -10 },
];
const edges = boxLookup(edgeBoxes);
ok(edges(12.1, 11) && edges(11, 12.1) && edges(12.1, 12.1), 'positive edge and corner retain the solid margin in neighboring cells');
ok(edges(-12.1, -11) && edges(-11, -12.1) && edges(-12.1, -12.1), 'negative edge and corner retain the solid margin in neighboring cells');
ok(!edges(12.5, 11) && !edges(-12.5, -11) && !edges(12.1, 12.1, 0), 'points outside the exact margin remain available');
ok(edges(25, 11, 14) && !edges(26, 11, 14), 'custom padding spans more than one cell without blocking beyond its exact margin');
edgeBoxes.push({ x0: 35, x1: 35.9, z0: -25, z1: -24.1 });
ok(edges(36.1, -23.9), 'late-added footprints also retain their cross-cell margin');

const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 40).rotateX(-Math.PI / 2)); road.position.set(10, .1, 0);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 8)); wall.position.set(-20, 4, 0);
const roof = new THREE.Mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2)); roof.position.set(-20, 9, 20);
const paved = pavedMask([road, wall, roof], () => 0, 64);
ok(paved(10, 0) && paved(12, 18) && !paved(16, 0), 'a road on the ground is paving, the grass beside it is not');
ok(!paved(-20, 5) && !paved(-20, 20), 'walls and roofs are not paving');
ok(!paved(500, 0), 'outside the mapped square nothing is paved');

const allow = (x, z) => solid(x, z) || paved(x, z) ? 0 : 1, make = (q = 2) => createMeadow('habes', { mix, ground: hill, allow, quality: q, seed: 9 });
const a = make(); a.update({ x: 0, z: 0 }); const first = key(spots(a)), s = a.stats();
ok(s.shown > 300 && s.draws === 1 && s.tris < 90000, `one draw of ${s.shown} plants, ${s.tris} triangles at quality 2`);
ok(spots(a).every(([x, y, z]) => allow(x, z) && Math.abs(y - hill(x, z) + .03) < 1e-3), 'every plant stands on the drawn ground, clear of solids and paving');
a.update({ x: 70, z: 15 }); ok(key(spots(a)) !== first, 'the ground cover follows the visitor');
a.update({ x: 0, z: 0 }); ok(key(spots(a)) === first, 'walking back finds the same plants in the same places');
const near = a.stats().cells; for (let i = 0; i < 40; i++) a.update({ x: i * 9, z: -i * 4 }); ok(a.stats().cells < near * 1.3, 'a long walk does not grow the lattice');
a.update({ x: 0, y: 200, z: 0 }); ok(!a.group.visible, 'hidden from high above'); a.update({ x: 0, y: 1.7, z: 0 }); ok(a.group.visible, 'back on landing');
const low = make(0); low.update({ x: 0, z: 0 }); ok(low.stats().tris < s.tris / 2, `quality 0 draws less than half (${low.stats().tris})`);
a.setQuality(0); a.update({ x: 0, z: 0 }); ok(key(spots(a)) === key(spots(low)), 'changing quality in play matches starting there');
a.dispose(); low.dispose(); ok(a.group.children.length === 0 && a.stats().shown === 0, 'dispose empties the meadow'); a.update({ x: 5, z: 5 }); ok(a.stats().shown === 0, 'nothing grows after dispose');
process.exit(bad ? 1 : 0);
