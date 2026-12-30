// The metropolitan fabric: what stands under and between the compact core's districts, so they read as the upper
// floors of one city and not as trays in the air. Pure data: meshes (metropolitan-fabric.js), collision and
// tests/metropolitan-fabric.mjs all read these lists. Nothing here moves a district, road, pad, lane or saved place.
import { rng } from './core.js';
import { ALL_COMPACT_PARCELS } from './connected-worlds-plan.js';

const CELL = 320, FLOOR = -900;
const cell = (cx, cz, y) => ({ x: (cx + .5) * CELL, z: (cz + .5) * CELL, y });
// ---------------------------------------------------------------- 1. the understory
// Every core district is the roof of an inhabited block. Hue says who lives above; the shacks on the ledges are the same
// warm salvage everywhere, because the lower city is one place whoever owns the ceiling.
const DOMINION = { hull: [0x4a4658, 0x3e3b4c, 0x565066], rim: 0xa06bff };
export const UNDERSTORY = Object.freeze([
  { id: 'anchorage', ...cell(...ALL_COMPACT_PARCELS.anchorage.cell, 30), hull: [0x8d9490, 0x76827f, 0x9c9a8c], rim: 0xff9a3a, seed: 811 },
  { id: 'glass', ...cell(...ALL_COMPACT_PARCELS.glass.cell, 60), hull: [0x3f6a72, 0x6b4a6e, 0x4d5a78], rim: 0x6ff0e0, seed: 823 },
  { id: 'collegium', ...cell(...ALL_COMPACT_PARCELS.collegium.cell, 120), hull: [0xa58c68, 0x8f7a5e, 0xb59d78], rim: 0xffd98a, seed: 829 },
  { id: 'court', ...cell(-6, -5, 180), ...DOMINION, seed: 839 },
  { id: 'concord', ...cell(-5, -5, 180), ...DOMINION, seed: 853 },
  { id: 'tacet', ...cell(-6, -4, 180), ...DOMINION, seed: 857 },
  { id: 'legation', ...cell(-5, -4, 180), ...DOMINION, seed: 859 },
]);
export const UNDER_HALF = 112;           // the understory keeps this far from the cell centre, well clear of the air lanes on the cell edges
const SALVAGE = [0x9a5f3c, 0x7a6a4c, 0x4f6f6a, 0xa8794a, 0x6b4a3c, 0x5f7a80];
function understory(d) {
  const r = rng(d.seed), hull = [], shacks = [], glow = [], pick = l => l[Math.floor(r() * l.length)];
  const mass = (x, y0, y1, z, w, dz, c) => hull.push({ x: d.x + x, y0, y1, z: d.z + z, w, d: dz, c });
  const rim = (x, y, z, w, dz, c, h = .7) => glow.push({ x: d.x + x, y0: y, y1: y + h, z: d.z + z, w, d: dz, c });
  const roof = d.y - (d.y === 180 ? 17 : 10.2); // the quarter has a service street at 166 with its own slab beneath
  // a broad core down to the old city, with a collar where each layer was added
  mass(0, FLOOR, roof, 0, 62, 62, d.hull[0]);
  for (let y = roof - 150; y > FLOOR + 80; y -= 130 + r() * 60) { mass(0, y, y + 7, 0, 76, 76, d.hull[1]); rim(0, y + 7, 0, 76.4, 76.4, pick([d.rim, 0xffa040, 0xffd79a])); }
  // four quarters of city hung from the deck; two of them stand on towers of their own
  for (const [i, [sx, sz]] of [[-1, -1], [1, 1], [-1, 1], [1, -1]].entries()) {
    let w = 78 + r() * 14, dz = 78 + r() * 14, y1 = roof; const cx = sx * 62, cz = sz * 62, tiers = i < 2 ? 3 : 2;
    for (let t = 0; t < tiers; t++) {
      const y0 = i < 2 && t === tiers - 1 ? FLOOR : y1 - (34 + r() * 46) * (1 + t * .5), c = pick(d.hull);
      mass(cx, y0, y1, cz, w, dz, c);
      if (y0 === FLOOR) break;
      // the ledge: a broad plate, its lit edge, and what people have built on it
      const W = Math.min(98, w + 8), Z = Math.min(98, dz + 8), nw = w * (.62 + r() * .14), nd = dz * (.62 + r() * .14);
      mass(cx, y0 - 2.4, y0, cz, W, Z, d.hull[1]); rim(cx, y0 - 1.7, cz, W + .5, Z + .5, d.rim);
      y1 = y0 - 2.4; w = nw; dz = nd;
      if (t < tiers - 1) { // a second, lower ledge round the narrower tier carries the shanties
        const ly = y1 - 16 - r() * 10; mass(cx, ly - 1.6, ly, cz, W - 4, Z - 4, 0x4a4238); rim(cx, ly - 1, cz, W - 3.6, Z - 3.6, 0xffa040, .4);
        for (let k = 0; k < 22; k++) {
          const side = Math.floor(r() * 4), s = side < 2 ? 1 : -1, sw = 5 + r() * 6, sh = 4 + r() * 8, along = (r() - .5) * ((side % 2 ? Z : W) - sw - 8);
          const out = ((side % 2 ? W - w : Z - dz) / 2 - 2) / 2, x = side % 2 ? s * (w / 2 + out) : along, z = side % 2 ? along : s * (dz / 2 + out), dep = Math.max(3, out * 1.5);
          const bw = side % 2 ? dep : sw, bd = side % 2 ? sw : dep; shacks.push({ x: d.x + cx + x, y0: ly, y1: ly + sh, z: d.z + cz + z, w: bw, d: bd, c: pick(SALVAGE) });
          if (r() < .55) glow.push({ x: d.x + cx + x, y0: ly + sh * .45, y1: ly + sh * .45 + 1.1, z: d.z + cz + z, w: bw + .3, d: bd + .3, c: r() < .75 ? 0xffb45e : 0x43e0d4 });
        }
      }
    }
    // a lantern under the hanging quarters, so the depth is readable at night
    if (i >= 2) { const last = hull.at(-1); rim(cx, last.y0 - 9, cz, 3, 3, d.rim, 9); }
  }
  // covered ways between the quarters
  for (const s of [-1, 1]) for (const ax of [0, 1]) { const y = roof - 26 - r() * 18; mass(ax ? s * 62 : 0, y, y + 6, ax ? 0 : s * 62, ax ? 11 : 50, ax ? 50 : 11, d.hull[2]); rim(ax ? s * 62 : 0, y + 2.2, ax ? 0 : s * 62, ax ? 11.3 : 50, ax ? 50 : 11.3, 0xffd79a, 1.3); }
  return { id: d.id, hull, shacks, glow };
}

// ---------------------------------------------------------------- 2. Market Rise: the walk and drive from the port up to the Glass Market
// Heights of the existing boulevard's three legs (COMPACT_BOULEVARD). It is not changed, only built up on both sides.
export const riseLower = x => 30 + (x + 1145) * 15 / 137;                   // the lower street, z -1252
export const riseEast = z => 45 + (-1252 - z) * 7 / 56;                     // the turn, x -1008
export const riseUpper = x => 52 + (-1008 - x) * 8 / 87;                    // the upper street, z -1308
export const LANE_TOP = 98, LANE_BOTTOM = -44;                              // air lanes cross the seam at 105 and 127 above, -53 and -75 below
const blocks = [];                                                          // solid masses with lit storeys
const pieces = [];                                                          // street-level detail; solid ones collide
const signs = [];
const block = (x0, x1, z0, z1, y0, y1, c) => blocks.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, y0, y1, c });
const put = (x, y, z, w, h, d, c, o = {}) => pieces.push({ x, y, z, w, h, d, c, ...o });
const glowRim = [];
const TEAL = 0x43e0d4, AMBER = 0xffb45e, PINK = 0xe85d9a, IRON = 0x33393f, CREAM = 0xd8cdb2, BRASS = 0xb0863f;

// A shopfront bay in local coordinates: u runs along the street, v points out of the wall at the street.
// The window is a lit box with goods in it, set into the ground floor. No doors are drawn: these rooms cannot be entered.
function shopfront(at, u0, u1, depth, r, look) {
  const w = u1 - u0, m = (u0 + u1) / 2, box = (u, y, v, a, h, b, c, o) => at(u, y, v, a, h, b, c, o);
  box(m, .45, -.12, w, .9, .5, look.base);                                  // stall riser
  box(m, 2.3, -depth, w, 2.8, .1, look.room, { glow: .55 });                // back wall, lamplit
  box(m, 3.62, -depth / 2, w, .12, depth, look.ceil); box(m, .9, -depth / 2, w, .08, depth, look.floor);
  box(m, 3.5, -depth * .45, w * .7, .07, .2, 0xfff0cf, { glow: 1.7 });
  for (let k = 0; k <= 3; k++) box(u0 + w * k / 3, 2.25, 0, .13, 2.8, .16, look.frame);
  box(m, 3.7, .05, w + .1, .22, .28, look.frame);
  if (look.kind === 'shutter') { for (let k = 0; k < 9; k++) box(m, 1.05 + k * .3, -.2, w - .1, .2, .08, k & 1 ? 0x59636a : 0x6b757c); return; }
  for (let s = 0; s < 2; s++) box(m, 1.5 + s * .95, -depth + .4, w * .92, .07, .6, look.frame);
  const n = Math.floor(w / .75);
  for (let k = 0; k < n; k++) for (let s = 0; s < 3; s++) {
    if (r() < .22) continue; const h = .28 + r() * .42, u = u0 + (k + .5) * w / n, c = look.goods[Math.floor(r() * look.goods.length)];
    box(u, (s < 2 ? 1.54 + s * .95 : .94) + h / 2, s < 2 ? -depth + .4 : -.75 - r() * .5, .3 + r() * .25, h, .34, c);
  }
}
const LOOKS = [
  { name: 'produce', base: 0x5a4636, room: 0xffd9a0, ceil: 0x3a322c, floor: 0x6a5a48, frame: 0x2f2a28, goods: [0xc9763d, 0x7fae5a, 0xd9c15e, 0x8a5fae, 0xb0463c] },
  { name: 'glassware', base: 0x2f5a60, room: 0xbfe9e4, ceil: 0x25383c, floor: 0x51666a, frame: 0x20343a, goods: [0x8fe0d8, 0xe8f2ea, 0xe85d9a, 0xffd27a, 0x6fa8d8] },
  { name: 'fittings', base: 0x4a4f54, room: 0xffc987, ceil: 0x2c2f33, floor: 0x555a5e, frame: 0x2b2f33, goods: [0x8a4a32, 0x7d8590, 0xb0863f, 0x2b6e73, 0xc8c0b0] },
  { name: 'cloth', base: 0x6a4a5a, room: 0xffe2bc, ceil: 0x3a2c34, floor: 0x6e5a5e, frame: 0x33262e, goods: [0xb8465a, 0xd9a441, 0x3f7478, 0xe8dcc0, 0x5a3b6a] },
  { name: 'store', kind: 'shutter', base: 0x4a4f54, room: 0x5a4a3a, ceil: 0x2c2f33, floor: 0x555a5e, frame: 0x2b2f33, goods: [] },
];
// One house on a street. at() maps local (along, up from the pavement, outward) to the world.
function house(at, w, look, r, trim, neon, name) {
  const half = w / 2, bays = Math.max(2, Math.round(w / 6)), bw = (w - .8) / bays;
  for (let b = 0; b <= bays; b++) at(-half + .4 + b * bw, 2, .1, .7, 4, .5, trim);
  for (let b = 0; b < bays; b++) shopfront(at, -half + .75 + b * bw, -half + .05 + (b + 1) * bw, 1.7, r, b === bays - 1 && r() < .45 ? LOOKS[4] : look);
  at(0, 4.25, .12, w, .55, .6, trim); at(0, 4.02, .46, w - .6, .1, .12, neon, { glow: 1.4 });   // fascia and its light
  for (let b = 0; b < bays; b++) if (r() < .75) { const c = look.goods[b % Math.max(1, look.goods.length)] || trim; for (let k = 0; k < 4; k++) at(-half + .4 + (b + .5) * bw + (k - 1.5) * (bw - .5) / 4, 3.62, .8, (bw - .5) / 4, .1, 1.35, k & 1 ? CREAM : c, { rx: .22 }); }
  // balconies, conduits and air plant up the wall
  for (let b = 0; b < bays; b++) for (let f = 0; f < 2; f++) if (r() < .55) { const u = -half + .4 + (b + .5) * bw, y = 8 + f * 4; at(u, y, .75, bw * .7, .16, 1.5, trim); at(u, y + .55, 1.45, bw * .7, .9, .08, 0x454d54); if (r() < .6) at(u - bw * .2, y + .4, 1.1, bw * .22, .55, .5, 0x5f7d4a); if (r() < .5) at(u + bw * .15, y + 1.2, 1.2, bw * .3, .75, .05, look.goods[1] || CREAM); }
  const c = half - .55; at(c, 10, .22, .34, 11, .34, 0x6a5a4c); at(c - .55, 12.5, .2, .2, 6, .2, 0x2b6e73); at(c - 1.6, 14.6, .4, 1.5, 1.1, .8, 0x8a8f94);
  if (name) signs.push({ at, u: -.4, y: 5.35, v: .32, w: Math.min(w * .62, 9), text: name, color: '#' + neon.toString(16).padStart(6, '0') });
}
// Street frames: which way "out" points for each side of the rise. Turning a box a quarter swaps its width and depth.
const frame = (x, y, z, face) => (u, h, v, a, b, c, col, o = {}) => face === 'N' ? put(x - u, y + h, z - v, a, b, c, col, { ...o, rx: o.rx ? -o.rx : 0 }) : face === 'S' ? put(x + u, y + h, z + v, a, b, c, col, o) : put(x - v, y + h, z + u, c, b, a, col, { ...o, rx: 0, rz: o.rx ? o.rx : 0 });

const R = rng(2207);
// The upper street's south side: four houses back to back with the frontage below
for (const [i, [x0, x1, h, c]] of [[-1087, -1071, 21, 0x8f7f9c], [-1070, -1054, 27, 0x9c8a72], [-1053, -1037, 18, 0x5f8a88], [-1036, -1018, 24, 0xa8755f]].entries()) {
  const m = (x0 + x1) / 2, y = riseUpper(x1), top = Math.min(LANE_TOP - 4, y + h);
  block(x0, x1, -1299, -1281.5, y + 4.6, top, c); block(x0, x1, -1297, -1281.5, 8, y + 4.6, 0x4a5058);
  put(m, y + .2, -1298.6, x1 - x0, .5 + (riseUpper(x0) - y), 2.2, 0x7b7f7a);
  block(x0 + 3, x1 - 3, -1296, -1285, top, top + 3.4, 0x5c646a); glowRim.push({ x: m, z: -1290.25, w: x1 - x0 + .3, d: 17.8, y0: top - .5, y1: top - .05, c: i & 1 ? PINK : TEAL });
  house(frame(m, riseUpper(m) + .1, -1299, 'N'), x1 - x0, LOOKS[[1, 3, 0, 2][i]], R, IRON, [TEAL, PINK, AMBER, TEAL][i], ['RISE GLASSWORKS', 'NINE BOLTS CLOTH', 'STEPS GROCER', 'HINGE & LAMP'][i]);
}
// The turn: a taller terrace on the outside of the bend
for (const [i, [z0, z1, h, c]] of [[-1321, -1302, 30, 0x4f6f86], [-1301, -1283, 38, 0x9a8468], [-1282, -1264, 33, 0x7b6a86], [-1263, -1244, 26, 0x6f8580]].entries()) {
  const m = (z0 + z1) / 2, y = riseEast(Math.max(-1308, Math.min(-1252, m))), top = Math.min(LANE_TOP - 4, y + h);
  block(-999, -984, z0, z1, y + 4.6, top, c); block(-997, -984, z0, z1, LANE_BOTTOM + 4, y + 4.6, 0x4a5058);
  put(-998.4, y - .3, m, 2.6, 1, z1 - z0, 0x7b7f7a);
  block(-996, -987, z0 + 4, z1 - 4, top, Math.min(LANE_TOP, top + 4), 0x5c646a); glowRim.push({ x: -991.5, z: m, w: 15.3, d: z1 - z0 + .3, y0: top - .5, y1: top - .05, c: i & 1 ? AMBER : TEAL });
  house(frame(-999, y + .15, m, 'W'), z1 - z0, LOOKS[[2, 0, 1, 3][i]], R, IRON, [AMBER, TEAL, PINK, AMBER][i], ['BEND CHANDLERY', 'LONG TABLE STORES', 'PORTHOLE OPTICS', 'TARE & TWINE'][i]);
}
// The Tariff House: the port's own landmark, west of the gate. Weighed cargo is what pays for the market above it.
{
  const x0 = -1240, x1 = -1158, z0 = -1317, z1 = -1246;
  block(x0, x1, z0, z1, -40, 40, 0x8c8472); block(x0 + 5, x1 - 5, z0 + 5, z1 - 4, 40, 62, 0xa29a84);
  block(x0 + 14, x1 - 14, z0 + 12, z1 - 10, 62, 80, 0x8f8a7c); block(x0 + 24, x1 - 24, z0 + 20, z1 - 18, 80, 93, 0xa29a84);
  for (const [a, y, w, d] of [[0, 40, 82.6, 71.6], [0, 62, 72.6, 62.6], [0, 80, 54.6, 49.6], [0, 93, 34.6, 33.6]]) glowRim.push({ x: -1199 + a, z: (y === 40 ? -1281.5 : y === 62 ? -1281 : y === 80 ? -1280.5 : -1280.5), w, d, y0: y - .7, y1: y - .1, c: AMBER });
  const at = frame(-1199, 30, z1, 'S');
  // colonnade towards the pads: ten brass-footed piers, a deep lit hall behind them, scales and crates in the windows
  for (let k = 0; k <= 10; k++) { const u = -39 + k * 7.8; at(u, 7, .9, 1.5, 14, 1.8, 0xb7ab90); at(u, .7, .9, 2, 1.4, 2.3, BRASS); at(u, 14.3, .9, 2.2, .7, 2.5, 0x8c8472); at(u, 11.6, 1.95, .35, 1.6, .2, 0xffe2b0, { glow: 1.6 }); }
  at(0, 15.4, .9, 82, 1.6, 2.6, 0x9c927c); at(0, 14.75, 2.25, 80, .14, .1, AMBER, { glow: 1.5 });
  for (let k = 0; k < 10; k++) { const u = -35.1 + k * 7.8; at(u, 6.2, .08, 5.6, 9.6, .1, 0x2a3034); at(u, 5.6, .16, 5, 8, .06, k % 3 ? 0xffcf90 : 0x9fd8d0, { glow: k % 3 ? .6 : .45 }); for (let j = 0; j < 4; j++) at(u - 1.9 + j * 1.27, 5.6, .24, .12, 8.2, .1, IRON); at(u, 5.2, .24, 5.2, .14, .1, IRON); at(u, 1.1, .3, 5.4, 1.2, .5, 0x6f6654); at(u - 1.2, 2.3, .26, 1.5, 1.2, .08, [0x8a4a32, 0x2b6e73, BRASS][k % 3]); at(u + 1.1, 2.1, .26, 1.1, .8, .08, 0x6b5a44); }
  signs.push({ at, u: 0, y: 18.4, v: .4, w: 34, text: 'TARIFF HOUSE', color: '#ffd9a0' }, { at, u: 0, y: 25.5, v: -3.6, w: 20, text: 'WEIGHED IN THE OPEN', color: '#6ff0e0' });
  // the great balance on the roof, readable from any pad and from the Dominion's rail above
  put(-1199, 95.4, -1280.5, 7, 4.8, 7, 0x6f6654, { solid: true }); 
}
export const BALANCE = Object.freeze({ x: -1199, y: 50, z: -1249.6, r: 8.5 }); // a dial on the Tariff House's south face, not on the roof: the lanes are overhead
// Planted banks in the three-metre slots between the boulevard and the district decks
const trees = [];
for (let x = -1136; x < -1014; x += 10) { const y = riseLower(x + 10); put(x + 5, (y + 15.1) / 2, -1243, 9.8, y - 12.9, 4.8, 0x6d7470, { solid: true }); put(x + 5, y + 1.3, -1243, 9.4, .7, 4.2, (x / 10 | 0) & 1 ? 0x55713f : 0x6a7f46); if ((x / 10 | 0) & 1) trees.push([x + 5, y + 1, -1243]); else { put(x + 5, y + 2.9, -1243, .16, 3.4, .16, IRON); put(x + 5, y + 4.7, -1243, .7, .3, 3.2, 0xffe2b0, { glow: 1.5 }); } }
for (let x = -1084; x < -1012; x += 10) { const y = riseUpper(x); put(x + 5, y - 8, -1316.9, 9.8, 18, 4.9, 0x5a5f6a, { solid: true }); put(x + 5, y + 1.3, -1316.9, 9.4, .7, 4.2, (x / 10 | 0) & 1 ? 0x6a7f46 : 0x55713f); if ((x / 10 | 0) & 1) trees.push([x + 5, y + 1.5, -1316.9]); }
// Two gates name the climb at its foot and its head
for (const [x, y, z, span, c, a, b] of [[-1145, 30, -1242.6, 7.2, AMBER, 'MARKET RISE', 'THE ANCHORAGE'], [-1095, 60, -1318.2, 7.2, TEAL, 'GLASS MARKET', 'MARKET RISE']]) {
  for (const s of [-1, 1]) { put(x + s * span, y + 4.7, z, 1, 9.4, 1.6, 0x4a5058, { solid: true }); put(x + s * span, y + .7, z, 1.5, 1.4, 2.1, BRASS); put(x + s * (span - .55), y + 4.6, z, .1, 7, .5, c, { glow: 1.4 }); }
  put(x, y + 9.7, z, span * 2 + 2.4, 1.5, 1.9, 0x3a4148, { solid: true }); put(x, y + 10.6, z, span * 2 + 3, .3, 2.5, BRASS); put(x, y + 8.85, z, span * 2 - 1.4, .12, .4, c, { glow: 1.6 });
  signs.push({ x, y: y + 9.7, z: z + 1, yaw: 0, w: 9.5, text: a, color: '#fff0cf' }, { x, y: y + 9.7, z: z - 1, yaw: Math.PI, w: 9.5, text: b, color: '#fff0cf' });
}
// The rise stands on piers of its own, placed outside the lanes that run under the seam
for (const [x, z] of [[-1225, -1312], [-1172, -1312], [-1225, -1250], [-1172, -1250], [-990, -1313], [-990, -1250]]) block(x - 5, x + 5, z - 4, z + 4, FLOOR, z < -1300 || x < -1100 ? -40 : LANE_BOTTOM + 4, 0x5c646a);

export const RISE = Object.freeze({ blocks, pieces, signs: signs.map(s => { if (!s.at) return s; let q; const keep = pieces.length; s.at(s.u, s.y, s.v, 1, 1, .01, 0); q = pieces.pop(); if (pieces.length !== keep) throw Error('sign placement'); return { x: q.x, y: q.y, z: q.z, yaw: q.w === .01 ? -Math.PI / 2 : q.z < -1290 ? Math.PI : 0, w: s.w, text: s.text, color: s.color }; }), glow: glowRim, trees, centre: [-1112, 45, -1280] });
export const UNDER = UNDERSTORY.map(understory);

// ---------------------------------------------------------------- solids
const solidOf = b => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y0, y1: b.y1, z0: b.z - b.d / 2, z1: b.z + b.d / 2 });
export const fabricBoxes = [...UNDER.flatMap(u => [...u.hull, ...u.shacks]).map(solidOf), ...blocks.map(solidOf), ...pieces.filter(p => p.solid).map(p => solidOf({ ...p, y0: p.y - p.h / 2, y1: p.y + p.h / 2 }))];
const SIZE = 40, grid = new Map();
for (const b of fabricBoxes) for (let i = Math.floor(b.x0 / SIZE); i <= Math.floor(b.x1 / SIZE); i++) for (let j = Math.floor(b.z0 / SIZE); j <= Math.floor(b.z1 / SIZE); j++) { const k = i * 4096 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(b); }
export function fabricNear(x, z, r, out) {
  const i0 = Math.floor((x - r) / SIZE), i1 = Math.floor((x + r) / SIZE), j0 = Math.floor((z - r) / SIZE), j1 = Math.floor((z + r) / SIZE);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const list = grid.get(i * 4096 + j); if (list) for (const b of list)
    if (Math.max(i0, Math.floor(b.x0 / SIZE)) === i && Math.max(j0, Math.floor(b.z0 / SIZE)) === j && b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) out.push(b); }
}
