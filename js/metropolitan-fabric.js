// Draws and streams the metropolitan fabric (metropolitan-plan.js). The big masses are two instanced draws that share the
// city's own facade shader; Market Rise's street detail is one merged pair and one sign atlas, built only when near.
import { THREE, G, Kit, V3 } from './core.js';
import { roots, addProvider } from './world.js';
import { cityFacade, cityGlow } from './city.js';
import { buildCompactSignBatches } from './compact-signs.js';
import { acquireAsset } from './asset-library.js';
import { UNDER, RISE, BALANCE, fabricNear } from './metropolitan-plan.js';

const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), colour = new THREE.Color();
let clear = null, mass = null, rims = null, street = null, epoch = 0;
export function ensureFabric() { clear ||= addProvider('city', fabricNear); }
function instanced(list, material, boost = 1) {
  const mesh = new THREE.InstancedMesh(unit, material, list.length);
  list.forEach((b, i) => { mesh.setMatrixAt(i, m4.makeScale(b.w, b.y1 - b.y0, b.d).setPosition(b.x, b.y0, b.z)); mesh.setColorAt(i, colour.set(b.c).multiplyScalar(boost)); });
  mesh.computeBoundingSphere(); mesh.matrixAutoUpdate = false; roots.city.add(mesh); return mesh;
}
function buildMasses() {
  mass = instanced([...UNDER.flatMap(u => [...u.hull, ...u.shacks]), ...RISE.blocks], cityFacade); mass.name = 'Metropolitan fabric masses';
  rims = instanced([...UNDER.flatMap(u => u.glow), ...RISE.glow], cityGlow, 1.7); rims.name = 'Metropolitan fabric lights';
}
const dropMasses = () => { for (const m of [mass, rims]) if (m) { m.removeFromParent(); m.dispose(); } mass = rims = null; };
function buildStreet() {
  const k = new Kit(), { x, y, z, r } = BALANCE;
  for (const p of RISE.pieces) k.box(p.x, p.y, p.z, p.w, p.h, p.d, p.c, { flat: true, glow: p.glow, rx: p.rx, rz: p.rz });
  k.tor(x, y, z, r, .55, 0xb0863f, { flat: true, rs: 6, seg: 36 }); k.tor(x, y, z + .2, r - 1.1, .16, 0xffb45e, { glow: 1.5, rs: 4, seg: 36 });
  k.box(x, y + 1.5, z + .3, r * 1.5, .45, .4, 0xb0863f, { flat: true, rz: .12 }); k.box(x, y - .4, z + .2, .6, r * 1.3, .4, 0xb0863f, { flat: true });
  for (const s of [-1, 1]) { const px = x + s * r * .7, py = y + 1.5 + s * .75; k.box(px, py - 1.6, z + .3, .1, 3.2, .1, 0xe0c890, { flat: true }); k.cyl(px, py - 3.3, z + .5, 1.7, 1.1, .5, 0xd8b465, { flat: true, seg: 12 }); }
  const group = new THREE.Group(); group.name = 'Market Rise';
  group.add(k.build({ compact: true, cast: false, staticBuffers: true }));
  if (typeof document !== 'undefined') for (const s of buildCompactSignBatches(RISE.signs.map(s => ({ ...s, options: { ratio: 7, bg: '#14181d', frame: false } })))) { s.userData.owned = true; group.add(s); }
  roots.city.add(group); street = { group, lease: null, asked: false, epoch: ++epoch };
}
function dropStreet() {
  if (!street) return; epoch++; dropTrees();
  street.group.removeFromParent(); street.group.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); if (o.userData.owned) { o.material.map.dispose(); o.material.dispose(); } }); street = null;
}
// Library trees on the banks: instanced, leased only on this street at medium and above
function askTrees() {
  if (street.asked || typeof location === 'undefined') return; street.asked = true; const mine = street, at = ++epoch; mine.epoch = at;
  acquireAsset('street-tree').then(lease => {
    if (street !== mine || mine.epoch !== at) { lease.release(); return; }
    const trees = new THREE.Group(); lease.scene.updateMatrixWorld(true);
    lease.scene.traverse(o => { if (!o.isMesh) return; const inst = new THREE.InstancedMesh(o.geometry, o.material, RISE.trees.length); RISE.trees.forEach((t, i) => inst.setMatrixAt(i, m4.compose(V3(...t), q4.setFromAxisAngle(V3(0, 1, 0), i * 2.1), V3(1.15, 1 + i % 3 * .16, 1.15)).multiply(o.matrixWorld))); inst.computeBoundingSphere(); trees.add(inst); });
    mine.trees = trees; mine.lease = lease; mine.group.add(trees);
  }).catch(() => {});
}
function dropTrees() { if (!street) return; street.epoch = ++epoch; street.asked = false; street.trees?.removeFromParent(); street.trees?.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); street.lease?.release(); street.trees = street.lease = null; }
export function updateFabric(eye, quality = G.quality) {
  ensureFabric();
  const [x, y, z] = RISE.centre, d = Math.hypot(eye.x - x, eye.y - y, eye.z - z), core = Math.hypot(eye.x + 1500, eye.z + 1400);
  if (core < 3600) { if (!mass) buildMasses(); } else if (mass && core > 3900) dropMasses();
  const reach = quality === 0 ? 330 : 520;
  if (!street && d < reach) buildStreet(); else if (street && d > reach + 80) dropStreet();
  if (street && quality > 0 && d < 190) askTrees(); else if (street?.asked && (quality === 0 || d > 260)) dropTrees();
}
export function releaseFabric() { dropStreet(); dropMasses(); clear?.(); clear = null; }
const triangles = o => { let n = 0; o?.traverse(m => { if (m.isMesh) n += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); };
export const fabricStats = () => ({ masses: mass?.count || 0, lights: rims?.count || 0, massTriangles: triangles(mass) + triangles(rims), street: !!street, streetTriangles: triangles(street?.group), trees: !!street?.lease });
