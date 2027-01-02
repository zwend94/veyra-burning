// Z-fighting guard for planet ground scenes: no two visible, differently coloured faces may share a plane.
// node tests/surface-overlaps.mjs [world...]   (no browser)
// Flags walls or roofs that are exactly coplanar (< 2 mm) and walkable slabs closer than MIN_STEP to what lies under them.
// The on-foot camera (near .12, 24-bit depth) resolves about z*z/2e6 metres at z metres: 2.5 cm at 220 m.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3, THREE } = await imp('core.js');
const world = await imp('world.js'), uni = await imp('universe.js');
const MIN_STEP = .025, FLAT = .002, AREA = 1;
// Square metres of small leftovers (thin kerbs, rock facets) per world: a ceiling that stops growth, not a clean bill.
// On main before this check: kharuun 526, elyndra 19533, chandra 852, habes 2457.
const LIMIT = { kharuun: 5, elyndra: 800, chandra: 60, habes: 45 };
uni.registerOrbit({ zone: 'space', name: 'Veyra orbit' });
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['kharuun', 'elyndra', 'chandra', 'habes'];
for (const n of ['veyra', 'kharuun', 'elyndra', 'chandra', 'habes']) await imp(n + '.js');
const { ui } = await imp('ui.js'); ui.banner = ui.toast = () => {};
const handles = [];
Object.assign(G, { mode: 'foot', flags: {}, credits: 1000, player: { alive: true, pos: V3(), hp: 10, maxHp: 100 }, places: [], handles, vehicles: [], ents: [], npcs: {} });
G.api = { save() {}, radio() {}, shop() {}, dockedAt: () => null, interact(d) { const h = { ...d, remove() { handles.splice(handles.indexOf(h), 1); } }; handles.push(h); return h; }, removeEnts() {} };

function overlap(P, Q) { // triangle P clipped by triangle Q: area and centre
  const ccw = T => (T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[1][1] - T[0][1]) * (T[2][0] - T[0][0]) > 0 ? T : [T[0], T[2], T[1]];
  let poly = ccw(P); const C = ccw(Q);
  for (let e = 0; e < 3 && poly.length; e++) {
    const [x1, y1] = C[e], [x2, y2] = C[(e + 1) % 3], side = p => (x2 - x1) * (p[1] - y1) - (y2 - y1) * (p[0] - x1), out = [];
    for (let i = 0; i < poly.length; i++) { const p = poly[i], r = poly[(i + 1) % poly.length], sp = side(p), sr = side(r); if (sp >= 0) out.push(p); if (sp * sr < 0) { const k = sp / (sp - sr); out.push([p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k]); } }
    poly = out;
  }
  let s = 0, x = 0, y = 0;
  for (let i = 0; i < poly.length; i++) { const p = poly[i], r = poly[(i + 1) % poly.length]; s += p[0] * r[1] - r[0] * p[1]; x += p[0]; y += p[1]; }
  return { area: Math.abs(s) / 2, x: x / (poly.length || 1), y: y / (poly.length || 1) };
}
export function overlaps(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3();
  root.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh) return;
    for (let p = m; p && p !== root; p = p.parent) if (!p.visible) return;
    const mat = Array.isArray(m.material) ? m.material[0] : m.material;
    if (!mat || mat.depthWrite === false || mat.transparent || mat.visible === false) return;
    const g = m.geometry, pos = g.attributes.position, col = g.attributes.color, idx = g.index;
    const scan = (start, count, matrix, tint = null) => {
    for (let i = start; i < start + count; i += 3) {
      const [ia, ib, ic] = idx ? [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)] : [i, i + 1, i + 2];
      a.fromBufferAttribute(pos, ia).applyMatrix4(matrix); b.fromBufferAttribute(pos, ib).applyMatrix4(matrix); c.fromBufferAttribute(pos, ic).applyMatrix4(matrix);
      n.subVectors(b, a).cross(t.subVectors(c, a)); if (n.length() / 2 < AREA) continue; n.normalize();
      if (n.y < -.5) continue; // undersides are only seen from below
      const colour = col && mat.vertexColors ? [col.getX(ia), col.getY(ia), col.getZ(ia)].map((v,k) => Math.round(v * (tint ? tint[k] : 1) * 40)).join() : (tint && mat.color ? mat.color.clone().multiply(new THREE.Color(...tint)).getHexString() : mat.color?.getHexString() ?? mat.type);
      const key = [Math.round(n.x * 100), Math.round(n.y * 100), Math.round(n.z * 100)].join();
      (buckets.get(key) || buckets.set(key, []).get(key)).push({ p: [a.clone(), b.clone(), c.clone()], n: n.clone(), d: n.dot(a), colour });
    }
    };
    // A BatchedMesh stores pooled local faces, not their actual drawn locations.
    // Audit every visible placement using its actual geometry range and world transform.
    if (m.isBatchedMesh) {
      const matrix = new THREE.Matrix4(), local = new THREE.Matrix4(), color = new THREE.Color();
      for (let j = 0; j < m.maxInstanceCount; j++) {
        if (!m.getVisibleAt(j)) continue;
        const range = m.getGeometryRangeAt(m.getGeometryIdAt(j));
        m.getMatrixAt(j, local); matrix.multiplyMatrices(m.matrixWorld, local);
        // Three r170 allocates the instance-color texture lazily on the first setColorAt.
        const tint = m._colorsTexture ? (m.getColorAt(j, color), [color.r, color.g, color.b]) : null;
        scan(range.start, range.count, matrix, tint);
      }
    } else scan(0, idx ? idx.count : pos.count, m.matrixWorld);
  });
  const found = [];
  for (const list of buckets.values()) {
    // Faces in a bucket are only nearly parallel. Sort by depth along one shared normal, then measure the real gap where they overlap.
    const n0 = list[0].n.clone();
    for (const q of list) q.depth = (n0.dot(q.p[0]) + n0.dot(q.p[1]) + n0.dot(q.p[2])) / 3;
    list.sort((x, y) => x.depth - y.depth);
    const u = (Math.abs(n0.y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).cross(n0).normalize(), v = n0.clone().cross(u);
    for (const q of list) { q.q = q.p.map(p => [p.dot(u), p.dot(v)]); const xs = q.q.map(p => p[0]), ys = q.q.map(p => p[1]); q.bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
    const reach = n0.y > .5 ? MIN_STEP : FLAT;
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].depth - list[i].depth < .6; j++) {
      const A = list[i], B = list[j];
      if (A.colour === B.colour || A.bb[2] <= B.bb[0] || B.bb[2] <= A.bb[0] || A.bb[3] <= B.bb[1] || B.bb[3] <= A.bb[1]) continue;
      const o = overlap(A.q, B.q); if (o.area < AREA) continue;
      const at = u.clone().multiplyScalar(o.x).addScaledVector(v, o.y);
      at.addScaledVector(n0, (A.d - A.n.dot(at)) / A.n.dot(n0)); // the overlap's centre, on A's plane
      const rise = B.d - B.n.dot(at), gap = Math.abs(rise); // how far B lies from A there
      if (gap >= reach) continue;
      if (rise > 0) at.addScaledVector(A.n, gap);
      found.push({ area: o.area, gap, n: A.n.clone(), at, colours: [A.colour, B.colour] });
    }
  }
  // Only what can be seen: nothing solid within 4 m in front of the face.
  const ray = new THREE.Raycaster(); ray.far = 4;
  return found.filter(h => { ray.set(h.at.clone().addScaledVector(h.n, .03), h.n); return !ray.intersectObject(root, true).some(x => x.object.visible && x.object.material?.transparent !== true); });
}

// Detector regression: two translated, differently coloured batched slabs
// overlap only in world space. Hiding/moving either placement must clear it.
{
  const group = new THREE.Group(), geometry = new THREE.PlaneGeometry(4,4).rotateX(-Math.PI / 2).toNonIndexed();
  const batch = new THREE.BatchedMesh(3,geometry.attributes.position.count,0,new THREE.MeshBasicMaterial());
  const gid = batch.addGeometry(geometry), a = batch.addInstance(gid), b = batch.addInstance(gid), hidden = batch.addInstance(gid);
  const matrix = new THREE.Matrix4();
  group.position.set(70,3,-40); group.add(batch);
  batch.setMatrixAt(a,matrix.makeTranslation(8,0,12));
  batch.setMatrixAt(b,matrix.makeTranslation(8,.01,12));
  batch.setColorAt(a,new THREE.Color(0x993322)); batch.setColorAt(b,new THREE.Color(0x22aa55));
  batch.setMatrixAt(hidden,matrix.makeTranslation(8,.012,12)); batch.setVisibleAt(hidden,false);
  const hit = overlaps(group);
  assert.ok(hit.length > 0 && hit.every(h=>Math.abs(h.at.x-78)<3&&Math.abs(h.at.z+28)<3),'the detector observes transformed visible batched faces at their real position');
  batch.setVisibleAt(b,false); assert.equal(overlaps(group).length,0,'hidden batch members do not count');
  batch.setVisibleAt(b,true); batch.setMatrixAt(b,matrix.makeTranslation(24,.01,12)); assert.equal(overlaps(group).length,0,'separated batch members are not compared at a fictitious pooled origin');
  batch.dispose(); batch.material.dispose(); geometry.dispose();
  console.log('ok    visible batched world transforms and hidden members checked');
}

let bad = 0;
for (const name of names) {
  const planet = [...uni.allPlanets()].find(p => p.id === name);
  await uni.prepareZone(planet.zone);
  G.zone = planet.zone; if (planet.regions) G.places.push(...planet.regions()); planet.load();
  const hits = overlaps(world.zoneRoot(planet.zone)), area = hits.reduce((s, h) => s + h.area, 0);
  const over = area > (LIMIT[name] ?? 0); if (over) bad++;
  console.log(`${over ? 'FAIL ' : 'ok   '} ${name}: ${hits.length} overlapping face pairs, ${Math.round(area)} m2 (limit ${LIMIT[name] ?? 0})`);
  for (const h of hits.sort((x, y) => y.area - x.area).slice(0, +(process.env.TOP || (over ? 8 : 0))))
    console.log(`        ${Math.round(h.area)} m2 gap ${h.gap.toFixed(3)} at ${h.at.toArray().map(v => v.toFixed(2)).join(',')} normal ${h.n.toArray().map(Math.round).join(',')} colours ${h.colours.join(' | ')}`);
  planet.unload?.();
}
assert.equal(bad, 0, 'planet scenes have more overlapping faces than their limit: they flicker');
