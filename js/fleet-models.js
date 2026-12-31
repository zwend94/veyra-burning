// Hulls as the rest of the sky sees them. A ship you can walk about in carries its whole deck; one that only
// sails and fights beside you needs the outside. A shell is the same authored hull with everything inside
// its deck plan taken out, in two shared geometries (lit and glowing), painted for whoever flies it.
// One shell serves every ship of its class and colours and is freed with the last of them.
import { THREE, Kit, mats, scratchKits } from './core.js';
import { buildCapital } from './capitals.js';
import { builderName } from './capital-hulls.js';
import { CAPITAL_HULLS } from './capital-catalog.js';
import { CLASSES as ROYAL, royalHull } from './habes-fleet.js';
import { deckPlan } from './capital-minimap.js';
import { retireGpuResource } from './gpu.js';

// Whose colours a hull wears: how far its own paint is pulled towards two tones, and what its lamps burn.
export const LIVERIES = Object.freeze({
  own: null,
  dominion: { dark: 0x15131c, light: 0x5a5468, pull: .82, lamp: 0xa56bff, glow: .75 },
  pirate: { dark: 0x241a17, light: 0x7a4a34, pull: .7, lamp: 0xff5a30, glow: .8 },
  civil: { dark: 0x39434a, light: 0xc9c2b0, pull: .35, lamp: 0x9fe6d8, glow: .3 },
  kindling: { dark: 0x2c2620, light: 0xb4793e, pull: .55, lamp: 0xffb35c, glow: .6 },
});
// Classes that are not in the player's catalogue: the Dominion's own hulls and the Crown's.
const NATIVE = Object.freeze({ 'dominion-frigate': 'frigate', 'dominion-carrier': 'carrier', 'dominion-dreadnought': 'dreadnought' });
const made = new Map(), pick = new THREE.Color(), dark = new THREE.Color(), light = new THREE.Color();

function gather(root, bins) {
  root.updateMatrixWorld(true);
  const at = new Array(9), nn = new Array(9), cc = new Array(9);
  root.traverse(m => {
    if (!m.isMesh || !m.geometry?.attributes.position) return;
    const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, ix = g.index, glow = !!m.material.isMeshBasicMaterial;
    if (m.material.transparent) return;
    const flat = m.material.color || new THREE.Color(1, 1, 1), normal = new THREE.Matrix3().getNormalMatrix(m.matrixWorld), v = new THREE.Vector3(), bin = bins[glow ? 1 : 0], count = ix ? ix.count : p.count;
    for (let t = 0; t + 2 < count; t += 3) {
      for (let k = 0; k < 3; k++) {
        const i = ix ? ix.getX(t + k) : t + k, j = k * 3;
        v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
        at[j] = v.x; at[j + 1] = v.y; at[j + 2] = v.z;
        if (n) v.fromBufferAttribute(n, i).applyMatrix3(normal).normalize(); else v.set(0, 1, 0);
        nn[j] = v.x; nn[j + 1] = v.y; nn[j + 2] = v.z;
        cc[j] = c ? c.getX(i) : flat.r;
        cc[j + 1] = c ? c.getY(i) : flat.g;
        cc[j + 2] = c ? c.getZ(i) : flat.b;
      }
      bin(at, nn, cc);
    }
  });
}
const inside = (rooms, fy, at) => rooms.some(r => {
  for (let k = 0; k < 9; k += 3) if (at[k] < r.x0 - .4 || at[k] > r.x1 + .4 || at[k + 1] < fy - .7 || at[k + 1] > fy + r.h + .5 || at[k + 2] < r.z0 - .4 || at[k + 2] > r.z1 + .4) return false;
  return true;
});
// Feed triangles directly into the indexed shell instead of retaining
// transformed arrays for every source face until the entire hull is carved.
function indexedShell() {
  const seen = new Map(), P = [], N = [], C = [], I = [];
  return {
    face(at, nn, cc) {
      for (let k = 0; k < 9; k += 3) {
        const key = `${at[k].toFixed(2)},${at[k + 1].toFixed(2)},${at[k + 2].toFixed(2)},${nn[k].toFixed(1)},${nn[k + 1].toFixed(1)},${nn[k + 2].toFixed(1)},${cc[k].toFixed(2)},${cc[k + 1].toFixed(2)},${cc[k + 2].toFixed(2)}`;
        let i = seen.get(key);
        if (i === undefined) {
          i = P.length / 3;
          seen.set(key, i);
          P.push(at[k], at[k + 1], at[k + 2]);
          N.push(nn[k], nn[k + 1], nn[k + 2]);
          C.push(cc[k], cc[k + 1], cc[k + 2]);
        }
        I.push(i);
      }
    },
    geometry() {
      seen.clear();
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(N, x => Math.round(x * 127)), 3, true));
      g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      g.setIndex(P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1));
      g.computeBoundingSphere(); g.computeBoundingBox();
      return g;
    },
  };
}
function repaint(cc, livery, glow) {
  dark.set(livery.dark); light.set(livery.light);
  for (let k = 0; k < 9; k += 3) {
    const l = cc[k] * .3 + cc[k + 1] * .59 + cc[k + 2] * .11;
    const pull = glow ? livery.glow : livery.pull;
    if (glow) pick.set(livery.lamp).multiplyScalar(Math.max(.5, l * 1.4));
    else pick.copy(dark).lerp(light, Math.min(1, l * 2.2));
    cc[k] += (pick.r - cc[k]) * pull;
    cc[k + 1] += (pick.g - cc[k + 1]) * pull;
    cc[k + 2] += (pick.b - cc[k + 2]) * pull;
  }
}
function carve(model, paint) {
  if (ROYAL[model]) {
    const K = new Kit(); ROYAL[model].build(K);
    const lit = K.litGeo(), glow = K.glowGeo(); lit.computeBoundingBox();
    return { lit, glow, material: royalHull(), mouth: null, box: lit.boundingBox.clone() };
  }
  const type = NATIVE[model] || (CAPITAL_HULLS[model] ? builderName(model) : null);
  if (!type) throw new Error('No fleet model ' + model);
  const b = scratchKits(() => buildCapital(type)), lit = indexedShell(), glow = indexedShell(), livery = LIVERIES[paint], dock = b.dock;
  const rooms = dock ? deckPlan({ id: model, cap: { name: '', dock, pos: new THREE.Vector3() }, pl: { spots: {} } }).rooms : [], group = new THREE.Group();
  for (const part of [b.fore, b.aft, b.spin]) if (part) group.add(part);
  const keep = (shell, glowing) => (at, nn, cc) => {
    if (rooms.length && inside(rooms, dock.floorY, at)) return;
    if (livery) repaint(cc, livery, glowing);
    shell.face(at, nn, cc);
  };
  gather(group, [keep(lit, false), keep(glow, true)]);
  if (dock) { // a lit field across the open bay, so the emptied hull never shows its other side
    const [x, , z] = dock.mouth, y = dock.floorY, w = 45, h = 26, c = livery ? new THREE.Color(livery.lamp).multiplyScalar(.35) : new THREE.Color(0x2f8f96).multiplyScalar(.5), cc = Array(3).fill([c.r, c.g, c.b]).flat(), nn = [0, 0, 1, 0, 0, 1, 0, 0, 1];
    glow.face([x - w, y, z - 1, x + w, y, z - 1, x + w, y + h, z - 1], nn, cc);
    glow.face([x - w, y, z - 1, x + w, y + h, z - 1, x - w, y + h, z - 1], nn, cc);
  }
  group.traverse(m => m.geometry?.dispose());
  const L = lit.geometry(), W = glow.geometry();
  return { lit: L, glow: W, material: null, mouth: dock?.mouth ?? null, box: L.boundingBox.clone() };
}

// A lease on one class in one set of colours. bow is always towards -z.
export function fleetModel(model, paint = 'own') {
  const key = model + ':' + paint;
  let m = made.get(key);
  if (!m) { m = { ...carve(model, paint), users: 0 }; made.set(key, m); }
  m.users++;
  const group = new THREE.Group(); group.name = 'fleet:' + key;
  const lit = new THREE.Mesh(m.lit, m.material || mats.hull), glow = new THREE.Mesh(m.glow, mats.glow);
  for (const mesh of [lit, glow]) { mesh.castShadow = mesh.receiveShadow = false; group.add(mesh); }
  let live = true;
  return { group, box: m.box, mouth: m.mouth, triangles: (m.lit.index?.count ?? m.lit.attributes.position.count) / 3 + (m.glow.index?.count ?? m.glow.attributes.position.count) / 3,
    release() {
      if (!live) return; live = false; group.removeFromParent();
      if (--m.users) return;
      made.delete(key); retireGpuResource(m.lit); retireGpuResource(m.glow); m.material?.dispose();
    } };
}
export const fleetModelsHeld = () => made.size;
export const canModel = model => !!(ROYAL[model] || NATIVE[model] || CAPITAL_HULLS[model]);
