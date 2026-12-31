// Node check: the Karrow Belt's collision boxes follow the rocks that are drawn.
// node tests/rock-collision.mjs
// The one cube per rock it replaced read 22% mean gap, with 25% of rays sinking more than 30% in.
import { register } from 'node:module';
const root = new URL('../', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { return s === 'three' ? { url: ${JSON.stringify(new URL('js/vendor/three/build/three.module.min.js', root).href)}, shortCircuit: true } : next(s, c); }`));
const THREE = await import('three');
const { asteroidGeos } = await import(new URL('js/capitals.js', root));
const { rockBoxes, clearOfRocks } = await import(new URL('js/rock-collision.js', root));
const { rng, V3 } = await import(new URL('js/core.js', root));
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };

const ray = (o, d, boxes) => { let best = Infinity; for (const b of boxes) { let t0 = 0, t1 = best; for (const k of ['x', 'y', 'z']) { let a = (b[k + '0'] - o[k]) / (d[k] || 1e-9), c = (b[k + '1'] - o[k]) / (d[k] || 1e-9); if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); } if (t0 <= t1) best = Math.min(best, t0); } return best; };

const geos = asteroidGeos(), meshes = geos.map(g => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
const r = rng(7), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), caster = new THREE.Raycaster(), origin = V3();
let n = 0, err = 0, deep = 0, wide = 0, worst = 0;
for (let i = 0; i < 90; i++) {
  const s = 25 + r() * 105, sx = s * (.8 + r() * .5), mesh = meshes[i % 3], axes = geos[i % 3].userData.axes;
  q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6)); M.compose(origin, q, V3(sx, s, s));
  mesh.matrixAutoUpdate = false; mesh.matrix.copy(M); mesh.matrixWorld.copy(M);
  const boxes = rockBoxes(origin, [axes[0] * sx, axes[1] * s, axes[2] * s], new THREE.Matrix4().makeRotationFromQuaternion(q).elements);
  for (let j = 0; j < 60; j++) {
    const d = V3(r() - .5, r() - .5, r() - .5).normalize(), from = d.clone().multiplyScalar(s * 4), back = d.clone().negate();
    caster.set(from, back); const seen = caster.intersectObject(mesh, false)[0]; const hit = ray(from, back, boxes);
    if (!seen || !Number.isFinite(hit)) continue;
    const drawn = s * 4 - seen.distance, solid = s * 4 - hit, x = (solid - drawn) / drawn;
    n++; err += Math.abs(x); if (x < -.3) deep++; if (x > .3) wide++; worst = Math.min(worst, x);
  }
}
console.log(`     ${n} rays: mean gap ${(err / n * 100).toFixed(1)}%, sinks >30% ${(deep / n * 100).toFixed(1)}%, stops >30% short ${(wide / n * 100).toFixed(1)}%, deepest ${(worst * -100).toFixed(0)}%`);
ok(n > 4000, 'rays reach the drawn rock and its boxes');
ok(err / n < .16, 'collision surface is within 16% of the drawn surface on average');
ok(deep / n < .06, 'under 1 in 17 rays sinks more than 30% into a large rock');
ok(wide / n < .06, 'under 1 in 17 rays stops more than 30% short of it');
ok(rockBoxes(origin, [8, 8, 8], M.identity().elements).length === 1, 'a pebble stays one box');
const big = { p: V3(100, 0, 0), reach: 90, boxes: rockBoxes(V3(100, 0, 0), [100, 100, 100], M.identity().elements) };
const inside = p => big.boxes.some(b => p.x > b.x0 - 24 && p.x < b.x1 + 24 && p.y > b.y0 - 24 && p.y < b.y1 + 24 && p.z > b.z0 - 24 && p.z < b.z1 + 24);
for (const at of [[100, 0, 0], [130, 20, -10]]) { const p = clearOfRocks(V3(...at), [big]); ok(!inside(p) && p.distanceTo(big.p) < 220, `a mark at ${at} is moved just clear of the rock`); }
ok(clearOfRocks(V3(900, 0, 0), [big]).equals(V3(900, 0, 0)), 'a mark in open space is left where it is');
process.exit(bad ? 1 : 0);
