// Draws and streams the metropolitan fabric (metropolitan-plan.js). The big masses are two instanced draws that share the
// city's own facade shader; Market Rise's street detail is one merged pair and one sign atlas, built only when near.
import { THREE, G, Kit, V3, mats } from './core.js';
import { roots, addProvider } from './world.js';
import { cityFacade, cityGlow } from './city.js';
import { routinePlan } from './civilian-routines.js';
import { buildCompactSignBatches } from './compact-signs.js';
import { acquireAsset } from './asset-library.js';
import { ASSET_QUALITY } from './asset-quality.js';
import { UNDER, RISE, RISE_WALKS, BALANCE, fabricNear } from './metropolitan-plan.js';

const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), colour = new THREE.Color();
let clear = null, mass = null, rims = null, cloth = null, street = null, epoch = 0;
export function ensureFabric() { clear ||= addProvider('city', fabricNear); }
function instanced(list, material, boost = 1) {
  const mesh = new THREE.InstancedMesh(unit, material, list.length);
  list.forEach((b, i) => { mesh.setMatrixAt(i, m4.makeScale(b.w, b.y1 - b.y0, b.d).setPosition(b.x, b.y0, b.z)); mesh.setColorAt(i, colour.set(b.c).multiplyScalar(boost)); });
  mesh.computeBoundingSphere(); mesh.matrixAutoUpdate = false; roots.city.add(mesh); return mesh;
}
function buildMasses() {
  mass = instanced([...RISE.blocks, ...UNDER.flatMap(u => u.hull), ...UNDER.flatMap(u => u.shacks)], cityFacade); mass.name = 'Metropolitan fabric masses';
  rims = instanced([...RISE.glow, ...UNDER.flatMap(u => u.glow)], cityGlow, 1.7); rims.name = 'Metropolitan fabric lights';
  cloth = instanced(UNDER.flatMap(u => u.dressing), mats.lit); cloth.name = 'Metropolitan fabric awnings';
}
const dropMasses = () => { for (const m of [mass, rims, cloth]) if (m) { m.removeFromParent(); m.dispose(); } mass = rims = cloth = null; };
function buildStreet() {
  const k = new Kit(), { x, y, z, r } = BALANCE;
  for (const p of RISE.pieces) k.box(p.x, p.y, p.z, p.w, p.h, p.d, p.c, { flat: true, glow: p.glow, rx: p.rx, rz: p.rz });
  k.tor(x, y, z, r, .55, 0xb0863f, { flat: true, rs: 6, seg: 36 }); k.tor(x, y, z + .2, r - 1.1, .16, 0xffb45e, { glow: 1.5, rs: 4, seg: 36 });
  k.box(x, y + 1.5, z + .3, r * 1.5, .45, .4, 0xb0863f, { flat: true, rz: .12 }); k.box(x, y - .4, z + .2, .6, r * 1.3, .4, 0xb0863f, { flat: true });
  for (const s of [-1, 1]) { const px = x + s * r * .7, py = y + 1.5 + s * .75; k.box(px, py - 1.6, z + .3, .1, 3.2, .1, 0xe0c890, { flat: true }); k.cyl(px, py - 3.3, z + .5, 1.7, 1.1, .5, 0xd8b465, { flat: true, seg: 12 }); }
  const group = new THREE.Group(); group.name = 'Market Rise';
  group.add(k.build({ compact: true, cast: false, staticBuffers: true }));
  if (typeof document !== 'undefined') for (const s of buildCompactSignBatches(RISE.signs.map(s => ({ ...s, options: { ratio: 7, bg: '#14181d', frame: false } })))) { s.userData.owned = true; group.add(s); }
  const p = new Kit(); for (const b of RISE.stand) p.box(b.x, b.y, b.z, b.w, b.h, b.d, b.c, { flat: true, glow: b.glow, rx: b.rx });
  const plain = p.build({ compact: true, cast: false, staticBuffers: true }); plain.name = 'Market Rise plain fronts'; group.add(plain);
  roots.city.add(group); street = { group, plain, leases: [], loaded: 0, asked: false, tier: 0, epoch: ++epoch };
}
function dropStreet() {
  if (!street) return; epoch++; dropModels();
  street.group.removeFromParent(); street.group.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); if (o.userData.owned) { o.material.map.dispose(); o.material.dispose(); } }); street = null;
}
// Library models on this street: trees on the banks, the arcade's shop bays, vehicles at the scales. Loaded only when near at
// medium and above, then merged by material, so seven models cost three draws. The first lease with each material is held
// for as long as it is drawn; the others go straight back. A model that fails to load leaves the plain fronts standing.
const MODELS = [['street-tree', RISE.trees.map((t, i) => ({ at: t, ry: i * 2.1, size: V3(1.15, 1 + i % 3 * .16, 1.15) }))], ...[...new Set(RISE.props.map(p => p.id))].map(id => [id, RISE.props.filter(p => p.id === id)])];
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
async function askModels(quality) {
  if (typeof location === 'undefined') return; street.asked = true; const mine = street, at = ++epoch; mine.epoch = at;
  const live = () => street === mine && mine.epoch === at;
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
    const models = new THREE.Group(); models.name = 'Market Rise models';
    for (const { material, parts } of sets.values()) { const m = new THREE.Mesh(mergeParts(parts), material); m.matrixAutoUpdate = false; models.add(m); }
    mine.group.add(models); mine.models = models; mine.leases = [...held]; mine.loaded = ready.length; mine.plain.visible = ready.length < MODELS.length;
  } catch { held.clear(); } finally { for (const { lease } of ready) if (!mine.leases.includes(lease)) lease.release(); }
}
function dropModels() {
  if (!street) return; street.epoch = ++epoch; street.asked = false; street.models?.removeFromParent(); street.models?.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
  for (const l of street.leases) l.release(); street.models = null; street.leases = []; street.loaded = 0; street.plain.visible = true;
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
// people the rise stops taking newcomers until some have walked on.
const busy = new Map(), CROWD = 26; let counted = 0;
function paceCrowds() {
  if (Math.abs(G.time - counted) < .5) return; counted = G.time;
  for (const [pl, own] of busy) { let n = 0; for (const a of pl.people || []) if (!a.in && (own.has(a.n) || own.has(a.to))) n++; pl.full = n >= CROWD ? own : null; }
}
export function updateFabric(eye, quality = G.quality) {
  ensureFabric();
  const [x, y, z] = RISE.centre, d = Math.hypot(eye.x - x, eye.y - y, eye.z - z), core = Math.hypot(eye.x + 1500, eye.z + 1400);
  if (core < 3600) { if (!mass) buildMasses(); } else if (mass && core > 3900) dropMasses();
  if (cloth) cloth.visible = quality > 0 && core < 1300; // awnings and washing are too small to read from further off
  joinCrowds(); if (street) paceCrowds();
  const reach = quality === 0 ? 330 : 520;
  if (!street && d < reach) buildStreet(); else if (street && d > reach + 80) dropStreet();
  if (street?.asked && (quality === 0 || d > 300 || street.tier !== quality)) dropModels();
  if (street && !street.asked && quality > 0 && d < 230) { street.tier = quality; askModels(quality); }
}
export function releaseFabric() { dropStreet(); dropMasses(); clear?.(); clear = null; }
const triangles = o => { let n = 0; o?.traverse(m => { if (m.isMesh) n += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); };
export const fabricStats = () => ({ masses: mass?.count || 0, lights: rims?.count || 0, massTriangles: triangles(mass) + triangles(rims) + triangles(cloth), street: !!street, streetTriangles: triangles(street?.group), models: street?.loaded || 0, modelDraws: street?.models?.children.length || 0 });
