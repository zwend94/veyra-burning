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
  roots.city.add(group); street = { group, plain, leases: [], loaded: new Set(), asked: false, tier: 0, epoch: ++epoch };
}
function dropStreet() {
  if (!street) return; epoch++; dropModels();
  street.group.removeFromParent(); street.group.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); if (o.userData.owned) { o.material.map.dispose(); o.material.dispose(); } }); street = null;
}
// Library models on this street: trees on the banks, the arcade's shop bays, vehicles at the scales. One instanced set per
// model, leased only when near at medium and above. Each stands alone: if one fails, its plain version simply stays.
const turn = a => m4.compose(V3(...a.at), q4.setFromAxisAngle(V3(0, 1, 0), a.ry), a.size || V3(1, 1, 1));
const MODELS = [['street-tree', RISE.trees.map((t, i) => ({ at: t, ry: i * 2.1, size: V3(1.15, 1 + i % 3 * .16, 1.15) }))], ...[...new Set(RISE.props.map(p => p.id))].map(id => [id, RISE.props.filter(p => p.id === id)])];
const detailOf = (id, quality) => quality > 1 && ASSET_QUALITY[id]?.medium || id;
function askModels(quality) {
  if (street.asked || typeof location === 'undefined') return; street.asked = true; const mine = street, at = ++epoch; mine.epoch = at; mine.leases = []; mine.models = new THREE.Group(); mine.group.add(mine.models);
  const live = () => street === mine && mine.epoch === at;
  for (const [id, places] of MODELS) {
    let held = null; const want = detailOf(id, quality);
    acquireAsset(want).catch(e => { if (want === id || !live()) throw e; return acquireAsset(id); }).then(lease => {
      held = lease; if (!live()) { held = null; lease.release(); return; }
      lease.scene.updateMatrixWorld(true); const set = [];
      lease.scene.traverse(o => { if (!o.isMesh) return; const inst = new THREE.InstancedMesh(o.geometry, o.material, places.length); places.forEach((p, i) => inst.setMatrixAt(i, turn(p).multiply(o.matrixWorld))); inst.computeBoundingSphere(); set.push(inst); });
      mine.models.add(...set); mine.leases.push(lease); held = null; mine.loaded.add(id);
      if (mine.plain) mine.plain.visible = !RISE.props.every(p => mine.loaded.has(p.id));
    }).catch(() => held?.release());
  }
}
function dropModels() {
  if (!street) return; street.epoch = ++epoch; street.asked = false; street.models?.removeFromParent(); street.models?.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
  for (const l of street.leases || []) l.release(); street.models = null; street.leases = []; street.loaded.clear(); if (street.plain) street.plain.visible = true;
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
  if (cloth) cloth.visible = quality > 0;
  joinCrowds(); if (street) paceCrowds();
  const reach = quality === 0 ? 330 : 520;
  if (!street && d < reach) buildStreet(); else if (street && d > reach + 80) dropStreet();
  if (street?.asked && (quality === 0 || d > 300 || street.tier !== quality)) dropModels();
  if (street && !street.asked && quality > 0 && d < 230) { street.tier = quality; askModels(quality); }
}
export function releaseFabric() { dropStreet(); dropMasses(); clear?.(); clear = null; }
const triangles = o => { let n = 0; o?.traverse(m => { if (m.isMesh) n += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); };
export const fabricStats = () => ({ masses: mass?.count || 0, lights: rims?.count || 0, massTriangles: triangles(mass) + triangles(rims) + triangles(cloth), street: !!street, streetTriangles: triangles(street?.group), models: street?.loaded.size || 0 });
