// Draws and streams the metropolitan fabric (metropolitan-plan.js). The big masses and their lights join the city's own
// instanced towers, so they cost no draw of their own; each street's detail (Market Rise, the Glass Market's rows) is merged
// into two halves and one sign atlas, built only when near.
import { THREE, G, Kit, V3, mats } from './core.js';
import { roots, addProvider } from './world.js';
import { standing } from './city.js';
import { routinePlan } from './civilian-routines.js';
import { buildCompactSignBatches } from './compact-signs.js';
import { acquireAsset } from './asset-library.js';
import { ASSET_QUALITY } from './asset-quality.js';
import { UNDER, RISE, RISE_WALKS, BALANCE, fabricNear } from './metropolitan-plan.js';
import { GLASS_STREETS } from './glass-streets-plan.js';

const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), colour = new THREE.Color();
let clear = null, cloth = null, epoch = 0;
const row = (kind, b) => [kind, b.x, b.y0, b.z, b.w, b.y1 - b.y0, b.d, b.c];
const masses = [...RISE.blocks, ...UNDER.flatMap(u => u.hull), ...UNDER.flatMap(u => u.shacks)], lights = [...RISE.glow, ...UNDER.flatMap(u => u.glow)], hangings = UNDER.flatMap(u => u.dressing);
standing.push(...masses.map(b => row('box', b)), ...lights.map(b => row('glow', b)));
export function ensureFabric() { clear ||= addProvider('city', fabricNear); }
function buildCloth() {
  cloth = new THREE.InstancedMesh(unit, mats.lit, hangings.length); cloth.name = 'Metropolitan fabric awnings';
  hangings.forEach((b, i) => { cloth.setMatrixAt(i, m4.makeScale(b.w, b.y1 - b.y0, b.d).setPosition(b.x, b.y0, b.z)); cloth.setColorAt(i, colour.set(b.c)); });
  cloth.computeBoundingSphere(); cloth.matrixAutoUpdate = false; roots.city.add(cloth);
}
const dropCloth = () => { cloth?.removeFromParent(); cloth?.dispose(); cloth = null; };
// Painted and lit surfaces in one call: a vertex with no alpha is a lamp or a lit window, and shines instead of taking light.
const paint = mats.lit.clone(); paint.name = 'Market Rise paint';
paint.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float lamp = 1. - vColor.a; vec3 lampColour = diffuseColor.rgb * lamp; diffuseColor.rgb *= vColor.a;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += lampColour;'); };
paint.customProgramCacheKey = () => 'market-rise-paint';
function painted(kit) {
  const parts = [[kit.l, 1], [kit.g, 0]].filter(([l]) => l.length).map(([l, a]) => [Kit.merge(l, false), a]), n = parts.reduce((t, [g]) => t + g.attributes.position.count, 0);
  const pos = new Float32Array(n * 3), nor = new Int8Array(n * 3), col = new Uint16Array(n * 4), half = THREE.DataUtils.toHalfFloat; let v = 0;
  for (const [g, a] of parts) { const p = g.attributes.position, c = g.attributes.color.array, q = g.attributes.normal.array; pos.set(p.array, v * 3); for (let i = 0; i < p.count; i++) { for (let k = 0; k < 3; k++) { nor[(v + i) * 3 + k] = Math.round(q[i * 3 + k] * 127); col[(v + i) * 4 + k] = half(c[i * 3 + k]); } col[(v + i) * 4 + 3] = half(a); } v += p.count; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); geo.setAttribute('color', new THREE.Float16BufferAttribute(col, 4));
  const mesh = new THREE.Mesh(geo, paint); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; return mesh;
}
const flatGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).toNonIndexed();
function draw(k, p, low = false) { // round things have fewer sides on the lowest setting
  const o = { flat: true, glow: p.glow, rx: p.rx, ry: p.ry, rz: p.rz };
  if (p.shape === 'flat') k.add(flatGeo, p.c, p.x, p.y, p.z, p.w, 1, p.d, o); else if (p.shape === 'cyl') k.cyl(p.x, p.y, p.z, p.rt, p.rb, p.h, p.c, { ...o, seg: low ? Math.min(p.seg, 8) : p.seg });
  else if (p.shape === 'tor') k.tor(p.x, p.y, p.z, p.r, p.tube, p.c, { ...o, rs: low ? 3 : 5, seg: low ? 12 : 24 }); else k.box(p.x, p.y, p.z, p.w, p.h, p.d, p.c, o);
}
function riseDial(k) {
  const { x, y, z, r } = BALANCE;
  k.tor(x, y, z, r, .55, 0xb0863f, { flat: true, rs: 6, seg: 36 }); k.tor(x, y, z + .2, r - 1.1, .16, 0xffb45e, { glow: 1.5, rs: 4, seg: 36 });
  k.box(x, y + 1.5, z + .3, r * 1.5, .45, .4, 0xb0863f, { flat: true, rz: .12 }); k.box(x, y - .4, z + .2, .6, r * 1.3, .4, 0xb0863f, { flat: true });
  for (const s of [-1, 1]) { const px = x + s * r * .7, py = y + 1.5 + s * .75; k.box(px, py - 1.6, z + .3, .1, 3.2, .1, 0xe0c890, { flat: true }); k.cyl(px, py - 3.3, z + .5, 1.7, 1.1, .5, 0xd8b465, { flat: true, seg: 12 }); }
}
// One entry a street: its data, how it is halved (so a view of one end does not draw the other) and anything that is not a plain piece.
// Library models come after: shop fronts first, because the first model to bring a material sets its finish.
const modelsOf = d => [...[...new Set(d.props.map(p => p.id))].map(id => [id, d.props.filter(p => p.id === id)]), ['street-tree', d.trees.map((t, i) => ({ at: t, ry: i * 2.1, size: V3(1.15, 1 + i % 3 * .16, 1.15) }))]];
const STREETS = [
  { name: 'Market Rise', data: RISE, far: p => p.z < -1282 || p.x > -1003, extra: riseDial, models: modelsOf(RISE), now: null },
  { name: 'Glass Market streets', data: GLASS_STREETS, far: p => p.z < GLASS_STREETS.centre[2], models: modelsOf(GLASS_STREETS), sheds: true, now: null },
];
// The plain version of every model that is not there: all of them at first and on low, only the missing ones after a load.
function standIn(def, on, loaded) {
  if (on.plain) { on.plain.removeFromParent(); on.plain.geometry.dispose(); on.plain = null; }
  const k = new Kit(); let n = 0; for (const b of def.data.stand) if (!loaded.has(b.id)) { draw(k, b); n++; }
  if (n) { on.plain = painted(k); on.plain.name = def.name + ' plain fronts'; on.group.add(on.plain); }
}
function buildStreet(def, quality) {
  const near = new Kit(), far = new Kit(), { pieces, signs } = def.data;
  for (const p of pieces) if (quality > 0 || !p.fine) draw(def.far(p) ? far : near, p, quality === 0); // small goods are left out on the lowest setting
  def.extra?.(near);
  const group = new THREE.Group(); group.name = def.name; group.add(painted(near), painted(far));
  if (typeof document !== 'undefined') for (const s of buildCompactSignBatches(signs.map(s => ({ ...s, options: { ratio: 7, bg: '#14181d', frame: false } })))) { s.userData.owned = true; group.add(s); }
  roots.city.add(group); def.now = { group, plain: null, leases: [], loaded: 0, asked: false, tier: 0, tries: 0, again: 0, low: quality === 0, epoch: ++epoch }; standIn(def, def.now, new Set());
}
function dropStreet(def) {
  const street = def.now; if (!street) return; epoch++; if (street.asked) dropModels(def);
  street.group.removeFromParent(); street.group.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); if (o.userData.owned) { o.material.map.dispose(); o.material.dispose(); } }); def.now = null;
}
// Library models on a street, such as Market Rise's trees, shop bays and the vehicles at the scales. Loaded only when near at
// medium and above, then merged by material, so seven models cost three draws. The first lease with each material is held
// for as long as it is drawn; the others go straight back. A model that fails to load leaves its own plain version standing.
const v3 = new THREE.Vector3(), ONE = V3(1, 1, 1);
function mergeParts(parts) {
  let nv = 0, ni = 0; for (const { geo } of parts) { nv += geo.attributes.position.count; ni += geo.index.count; }
  const pos = new Float32Array(nv * 3), col = new Uint16Array(nv * 4), idx = new Uint32Array(ni); let v = 0, k = 0;
  for (const { geo, matrix } of parts) {
    const { position: p, color: c } = geo.attributes, ix = geo.index.array;
    for (let i = 0; i < p.count; i++) v3.fromBufferAttribute(p, i).applyMatrix4(matrix).toArray(pos, (v + i) * 3);
    col.set(c.array, v * 4); for (let i = 0; i < ix.length; i++) idx[k++] = ix[i] + v; v += p.count;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); out.setIndex(new THREE.BufferAttribute(idx, 1)); out.computeBoundingSphere(); return out;
}
async function askModels(def, quality) {
  if (typeof location === 'undefined') return; const mine = def.now, at = ++epoch, MODELS = def.models; mine.asked = true; mine.epoch = at;
  const live = () => def.now === mine && mine.epoch === at;
  const got = await Promise.all(MODELS.map(async ([id, places]) => { // the medium file on high, the base file otherwise or if that one fails
    const want = quality > 1 && ASSET_QUALITY[id]?.medium || id;
    try { return { id, places, lease: await acquireAsset(want).catch(e => { if (want === id || !live()) throw e; return acquireAsset(id); }) }; } catch { return null; }
  }));
  const ready = got.filter(Boolean), sets = new Map(), held = new Set();
  try {
    if (!live()) return;
    for (const { places, lease } of ready) {
      lease.scene.updateMatrixWorld(true);
      lease.scene.traverse(o => { if (!o.isMesh) return; const key = o.material.name; if (!sets.has(key)) { sets.set(key, { material: o.material, parts: [] }); held.add(lease); } for (const p of places) sets.get(key).parts.push({ geo: o.geometry, matrix: m4.clone().compose(V3(...p.at), q4.setFromAxisAngle(V3(0, 1, 0), p.ry), p.size || ONE).multiply(o.matrixWorld) }); });
    }
    const models = new THREE.Group(); models.name = def.name + ' models';
    for (const { material, parts } of sets.values()) { const m = new THREE.Mesh(mergeParts(parts), material); m.matrixAutoUpdate = false; models.add(m); }
    mine.group.add(models); mine.models = models; mine.leases = [...held]; mine.loaded = ready.length; standIn(def, mine, new Set(ready.map(g => g.id))); if (ready.length < MODELS.length && mine.tries++ < 3) mine.again = performance.now() + 20000;
  } catch { held.clear(); } finally { for (const { lease } of ready) if (!mine.leases.includes(lease)) lease.release(); }
}
function dropModels(def) {
  const street = def.now; if (!street) return; street.epoch = ++epoch; street.asked = false; street.models?.removeFromParent(); street.models?.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
  for (const l of street.leases) l.release(); street.models = null; street.leases = []; street.loaded = 0; street.again = 0; standIn(def, street, new Set());
}
// Lets the districts' own crowds walk the rise. Their people, seeds and head count are untouched: nodes are only added, once.
const joined = new WeakSet();
function joinCrowds() {
  for (const [id, walk] of Object.entries(RISE_WALKS)) {
    const pl = G.places?.find(p => p.id === id && p.zone === 'city'); if (!pl?.nodes || !pl.links || joined.has(pl)) continue; joined.add(pl);
    const near = pl.nodes.reduce((b, n, i) => { const d = Math.hypot(n[0] - walk.join[0], (n[1] - walk.join[1]) * 4, n[2] - walk.join[2]); return pl.links[i].length && d < b[0] ? [d, i] : b; }, [26, -1])[1];
    const plan = routinePlan(pl), own = new Set(); // a routine map made before this keeps its own rounds, but must know the new nodes exist
    let last = near; for (const n of walk.nodes) { const i = pl.nodes.push(n) - 1; pl.links.push([]); plan?.links.push([]); own.add(i); if (last >= 0) { pl.links[last].push(i); pl.links[i].push(last); } last = i; }
    busy.set(pl, own);
  }
}
// The crowd is moved to wherever the player looks, which would pour a whole district into one street: past this many
// people the rise takes nobody new out of sight until some have walked on. Those already nearby may still walk in.
const busy = new Map(), CROWD = 26; let counted = 0;
function paceCrowds() {
  if (Math.abs(G.time - counted) < .5) return; counted = G.time;
  for (const [pl, own] of busy) { let n = 0; for (const a of pl.people || []) if (!a.in && (own.has(a.n) || own.has(a.to))) n++; pl.full = n >= CROWD ? own : null; }
}
export function updateFabric(eye, quality = G.quality) {
  ensureFabric();
  const core = Math.hypot(eye.x + 1500, eye.z + 1400);
  if (quality > 0 && core < 1000) { if (!cloth) buildCloth(); } else if (cloth && (quality === 0 || core > 1150)) dropCloth(); // awnings and washing are too small to read from further off
  joinCrowds(); if (STREETS[0].now) paceCrowds();
  const reach = quality === 0 ? 330 : 520; let built = false;
  for (const def of STREETS) {
    const [x, y, z] = def.data.centre, d = Math.hypot(eye.x - x, eye.y - y, eye.z - z);
    if (def.now && (d > reach + 80 || def.sheds && def.now.low !== (quality === 0))) dropStreet(def);
    if (!def.now && d < reach && !built) { buildStreet(def, quality); built = true; } // one street a call, so arriving does not build two at once
    const street = def.now; if (!street) continue;
    if (street.asked && (quality === 0 || d > 380 || street.tier !== quality || street.again && performance.now() > street.again)) dropModels(def); // a model that failed is asked for again, three times at most
    if (!street.asked && quality > 0 && d < 310) { street.tier = quality; askModels(def, quality); }
  }
}
export function releaseFabric() { STREETS.forEach(dropStreet); dropCloth(); clear?.(); clear = null; }
const triangles = o => { let n = 0; o?.traverse(m => { if (m.isMesh) n += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); };
const statsOf = ({ now }) => ({ street: !!now, streetTriangles: triangles(now?.group), models: now?.loaded || 0, plain: (now?.plain?.geometry.attributes.position.count || 0) / 36, modelDraws: now?.models?.children.length || 0 });
export const fabricStats = () => ({ masses: masses.length, lights: lights.length, massTriangles: (masses.length + lights.length) * 12 + triangles(cloth), cloth: cloth?.count || 0, ...statsOf(STREETS[0]) });
export const glassStreetStats = () => statsOf(STREETS[1]);
