// Street stalls for merchants who have no counter of their own (merchants.js `stall`), and discovery of the others: a
// merchant is put on the map once the hero has stood near them. Each stall is placed beside a walk node from its own rng,
// so no other layout moves. Past NEAR metres it is not drawn at all. main.js calls initStorefronts and updateStorefronts.
import { THREE, G, V3, Kit, rng, mats, angDelta } from './core.js';
import { roots, addProvider, solid, groundAt, lineClear } from './world.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { reachable, finds } from './finds.js';
import { loose } from './loose.js';
import { postList } from './liberation.js';
import { merchants } from './merchants.js';
import * as C from './commerce.js';
import { audio } from './audio.js';
import {initHallShops, updateHallShops} from './shop-accessibility.js';
import { bindStreetStallShadows } from './crowd.js';
import { syncNamedCivilian, clearNamedCivilian } from './rig-batch.js';
import { syncRigShadow, clearRigShadow } from './rig-shadow.js';
import {initPortalPrototype} from './shop-portal.js';
import {initHaldenCargoKiosks,initHaldenCellCabinets,initHaldenFoodDispensers,initHaldenTransitCabinets} from './halden-public-services.js';

const NEAR = 85, SEEN = 30;
// by specialisation: awning colour, then the colours of what is on the shelves
const DRESS = {
  general: [0x8a5a2a, 0xc9a15a, 0x6a7a4a, 0x8a3a2a], outfitter: [0x3a4a5a, 0x5f6468, 0x7a5a3a, 0x2b2b35], medical: [0xd8d0c0, 0xe8e4dc, 0x5fb8b0, 0xc0392b], food: [0xa63f27, 0xd9a441, 0x8aa04a, 0xc4562a],
  workshop: [0x6a4432, 0x8f8f9c, 0xb59a78, 0x4a4e54], salvage: [0x55523c, 0x6f6a5c, 0x8a4a32, 0x3a3a42], boutique: [0x6a3a6a, 0xe85d9a, 0x7ad8c0, 0xd9a441], artifact: [0x2b4a50, 0xd9a441, 0x8a7ab0, 0x2f8f8a], default: [0x46688c, 0xc9a15a, 0x7a8a9a, 0x8a5a4a],
};
const stalls = [], a = V3(), b = V3(); let built = false, tick = 0;
const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: false };

function shape(spec, r) {
  const k = new Kit(), [top, ...goods] = DRESS[spec] || DRESS.default, wood = 0x4a3428, iron = 0x2b2b35;
  k.box(0, .5, .55, 2.8, 1, .55, wood).box(0, 1.03, .55, 3, .08, .72, 0x6a5040);
  for (const x of [-1.6, 1.6]) for (const z of [-.95, .9]) k.box(x, 1.35, z, .09, 2.7, .09, iron);
  k.box(0, 2.78, 0, 3.6, .1, 2.3, top, { rx: .09 }).box(0, 2.62, 1.14, 3.6, .22, .05, top);
  k.box(0, 1.1, -.95, 3.1, 2.2, .12, 0x2f2620);
  for (let row = 0; row < 3; row++) {
    const y = .75 + row * .55; k.box(0, y, -.82, 3, .06, .3, wood);
    for (let x = -1.3; x < 1.35; x += .34) { const h = .14 + r() * .26, c = goods[Math.floor(r() * goods.length)]; if (r() < .12) continue; if (r() < .35) k.cyl(x, y + .03 + h / 2, -.8, .09, .09, h, c, { seg: 7 }); else k.box(x, y + .03 + h / 2, -.8, .18 + r() * .1, h, .2, c); }
  }
  for (let i = 0; i < 4; i++) { const c = goods[i % goods.length]; k.box(-1.05 + i * .68 + r() * .12, 1.16, .55, .26 + r() * .14, .16 + r() * .1, .26, c); }
  for (const [x, z, s] of [[-1.95, .3, .62], [-1.95, -.45, .5], [1.98, -.2, .7]]) k.box(x, s / 2, z, s, s, s, 0x5a4a34).box(x, s + .02, z, s + .04, .05, s + .04, 0x3a2f22);
  k.sph(1.25, 2.45, .85, .22, .28, .22, 0xffc070, { glow: 2.2 }).box(1.25, 2.66, .85, .04, .16, .04, iron);
  return k.build({ cast: false });
}
// one canvas holds every sign, so the stalls add a single texture between them
function signs(names) {
  const cv = document.createElement('canvas'), H = 64; cv.width = 512; cv.height = H * names.length;
  const x = cv.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 36px Saira Condensed, sans-serif';
  names.forEach((n, i) => { x.fillStyle = '#171018'; x.fillRect(0, i * H, 512, H); x.strokeStyle = '#ffb347'; x.lineWidth = 4; x.strokeRect(5, i * H + 5, 502, H - 10); x.fillStyle = '#ffe9cf'; x.fillText(n, 256, i * H + H / 2 + 2, 480); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: t });
  return i => {
    const g = new THREE.PlaneGeometry(2.6, .33), uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (i + 1 - uv.getY(k)) / names.length);
    return new THREE.Mesh(g, mat);
  };
}
function clearOfLinks(pl, x, z, y, r) {
  for (let i = 0; i < pl.nodes.length; i++) for (const j of pl.links[i]) {
    if (j < i) continue; const p = pl.nodes[i], q = pl.nodes[j]; if (Math.min(p[1], q[1]) > y + 4 || Math.max(p[1], q[1]) < y - 4) continue;
    const dx = q[0] - p[0], dz = q[2] - p[2], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[2]) * dz) / L));
    if (Math.hypot(p[0] + dx * t - x, p[2] + dz * t - z) < r) return false;
  }
  return true;
}
const HX = 2.3, HZ = 1.2;
// somewhere flat and empty beside the walk, facing it, within sight of the node it serves
function site(pl, seed) {
  const r = rng(seed), s = pl.spots.spawn, keep = [...Object.values(pl.spots), ...(pl.npcs || []), ...stalls.filter(q => q.pl === pl).map(q => q.pos)], posts = postList().filter(p => p.town === pl.id), small = [...loose(), ...finds()]; // crates and finds already lying about
  const nodes = [...reachable(pl)].filter(n => Math.abs(n[1] - s.y) < 6).sort((p, q) => Math.hypot(p[0] - s.x, p[2] - s.z) - Math.hypot(q[0] - s.x, q[2] - s.z));
  if (!nodes.length) return null;
  for (let t = 0; t < 2400; t++) {
    const reach = t < 800 ? .35 : t < 1600 ? .7 : 1, n = nodes[Math.floor(r() * Math.max(1, nodes.length * reach))], dir = Math.floor(r() * 4), turn = dir % 2 === 1, hx = turn ? HZ : HX, hz = turn ? HX : HZ;
    const d = 2.6 + r() * 4, x = n[0] + [0, 1, 0, -1][dir] * d, z = n[2] + [1, 0, -1, 0][dir] * d, y = n[1];
    if (small.some(q => Math.abs(q.y - y) < 3 && Math.hypot(q.x - x, q.z - z) < 3.5) || keep.some(q => Math.hypot(q.x - x, q.z - z) < (t < 1600 ? 7 : 5)) || posts.some(p => Math.hypot(p.x - x, p.z - z) < 9) || pl.pads?.some(p => Math.hypot(p.x - x, p.z - z) < 14)) continue;
    let flat = true; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (Math.abs(groundAt(x + i * hx, y + .4, z + j * hz, .1) - y) > .15) flat = false;
    if (!flat || solid(x, y + 1.7, z, Math.max(hx, hz), 1.5).length || !clearOfLinks(pl, x, z, y, Math.min(hx, hz) + .8) || !lineClear(a.set(n[0], y + 1, n[2]), b.set(x, y + 1, z))) continue;
    const yaw = [Math.PI, -Math.PI / 2, 0, Math.PI / 2][dir]; // the counter looks back at the node
    return { pos: V3(x, y, z), yaw, hx, hz };
  }
  return null;
}

// open: called with a merchant id when the hero uses a counter
export function initStorefronts(open) {
  if (built) return; built = true;
  initHallShops(open);
  initPortalPrototype(open);
  initHaldenCargoKiosks();
  initHaldenCellCabinets();
  initHaldenFoodDispensers();
  initHaldenTransitCabinets();
  bindStreetStallShadows(prepareStreetStallShadows);
  const list = merchants().filter(m => m.stall&&!m.spot), sign = signs(list.map(m => m.name));
  list.forEach((m, i) => {
    const pl = G.places.find(p => p.id === m.place); if (!pl) return;
    const at = site(pl, 8800 + i * 211); if (!at) return;
    const g = new THREE.Group(), r = rng(311 + i * 17), sin = Math.sin(at.yaw), cos = Math.cos(at.yaw), out = d => V3(at.pos.x + sin * d, at.pos.y, at.pos.z + cos * d);
    g.position.copy(at.pos); g.rotation.y = at.yaw; g.add(shape(m.spec, r));
    const board = sign(i); board.position.set(0, 2.4, 1.19); g.add(board);
    const keeper = makePerson(LOOKS[['marsh', 'cobb', 'brisk', 'wenna', 'pim'][i % 5]]); keeper.position.set(0, 0, -.25); g.add(keeper);
    g.visible = false; roots[pl.zone].add(g);
    const front = out(1.9);
    stalls.push({ m, pl, pos: at.pos, front, g, keeper, reach: 0, near: false, box: { x0: at.pos.x - at.hx, x1: at.pos.x + at.hx, y0: at.pos.y, y1: at.pos.y + 2.8, z0: at.pos.z - at.hz, z1: at.pos.z + at.hz } });
    G.handles.push({ get zone() { return G.mode === 'foot' ? pl.zone : ''; }, pos: front, r: 3, label: `Browse ${m.name}`, f: () => open(m.id), remove() { } });
  });
  addProvider('city', (x, z, r, out) => { for (const s of stalls) { const k = s.box; if (s.pl.zone === 'city' && k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) out.push(k); } });
}

// where each merchant stands, for the map: a stall, the keeper of an existing counter, or their district
export function merchantSpot(m, { exact = false } = {}) {
  if(m.spot)return V3(...m.spot);
  const s = stalls.find(q => q.m.id === m.id); if (s) return s.front;
  return (m.who && G.npcs[m.who]?.pos) || (!exact && G.places.find(p => p.id === m.place)?.pos) || null;
}

// A keeper turns to the shelves to restock and faces the counter to serve whoever
// walks up. Only close stalls are posed; far ones keep their last stance.
const KEEPER_NEAR = 30, SERVE = 5;
let shift = 0;
function tend(s, i, dt) {
  const { keeper } = s, p = G.mode === 'foot' ? G.player?.pos : null, serving = !!p && s.front.distanceTo(p) < SERVE;
  const beat = (shift + i * 2.7) % 11, stocking = !serving && beat < 5.5, turn = stocking ? Math.PI : 0;
  keeper.rotation.y += angDelta(keeper.rotation.y, turn) * Math.min(1, dt * 5);
  animatePerson(keeper, { speed: 0, talk: serving }, dt);
  s.reach += ((stocking && beat > .8 ? 1 : 0) - s.reach) * Math.min(1, dt * 6);
  if (s.reach < .01) return;
  // one item at a time: lift it to a shelf, lower, take the next
  const j = keeper.userData.j, up = .5 + .5 * Math.sin(shift * 3.4 + i), w = s.reach;
  for (const [arm, fore, k] of [[j.armL, j.foreL, 1], [j.armR, j.foreR, .85]]) {
    arm.rotation.x += (-.7 - .9 * up * k - arm.rotation.x) * w;
    fore.rotation.x += (-1.1 + .6 * up - fore.rotation.x) * w;
  }
  j.torso.rotation.x += .16 * (1 - up) * w;
}

const clearStallBatch = s => { clearRigShadow(s.keeper); clearNamedCivilian(s.keeper); };
// The central Halden and adjoining Port–Market/Quarter counters use the
// same guarded rigid construction; distant or hidden stalls never batch.
const batchStall = s => s.pl.zone === 'city' && ['halden','anchorage','glass','legation','concord','tacet'].includes(s.pl.id);
// Exactly the existing articulated bodies, gear, materials and posed shadows.
// The street-stall animation keeps its own joints; eligible visible
// stall keepers reuse the verified rigid color/shadow draw reduction.
export function prepareStreetStallShadows() {
  for (const s of stalls) if (batchStall(s)) {
    if (G.zone === 'city' && s.g.visible) { syncNamedCivilian(s.keeper); syncRigShadow(s.keeper); }
    else clearStallBatch(s);
  }
}
export function updateStorefronts(eye, dt) {
  updateHallShops(eye, dt);
  shift += dt;
  stalls.forEach((s, i) => {
    s.g.visible = s.pl.zone === G.zone && s.pos.distanceTo(eye) < NEAR;
    if (!s.g.visible && batchStall(s)) clearStallBatch(s);
    if (dt > 0 && s.g.visible && s.pos.distanceTo(eye) < KEEPER_NEAR && !still.matches) tend(s, i, dt);
  });
  if ((tick -= dt) > 0 || G.mode !== 'foot') return; tick = .5;
  const p = G.player.pos;
  for (const s of stalls) { const near = s.pl.zone === G.zone && s.front.distanceTo(p) < 5; if (near && !s.near) audio.sfx('pickup', { vol: .18, pitch: .7 }); s.near = near; }
  for (const m of merchants()) {
    if (!m.hidden || C.discovered(m.id)) continue; // only the quiet ones have to be found
    const s = stalls.find(q => q.m.id === m.id), at = s ? s.front : G.npcs[m.who]?.pos, zone = s ? s.pl.zone : G.npcs[m.who]?.zone;
    if (at && zone === G.zone && at.distanceTo(p) < SEEN) C.discover(m.id);
  }
}
export const stallList = () => stalls.map(s => ({ id: s.m.id, place: s.pl.id, x: s.front.x, y: s.front.y, z: s.front.z }));
