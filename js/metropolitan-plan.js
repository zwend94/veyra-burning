// The metropolitan fabric: what stands under and between the compact core's districts, so they read as the upper
// floors of one city and not as trays in the air. Pure data: meshes (metropolitan-fabric.js), collision and
// tests/metropolitan-fabric.mjs all read these lists. Nothing here moves a district, road, pad, lane or saved place.
import { rng } from './core.js';
import { roadHeight } from './road.js';
import { ALL_COMPACT_PARCELS, compactBoulevardPlan } from './connected-worlds-plan.js';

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
const CLOTH = [0xb8465a, 0xd9a441, 0x3f8a8a, 0xd8cdb2, 0x7a4a7a, 0xc4562a];
const SALVAGE = [0x9a5f3c, 0x7a6a4c, 0x4f6f6a, 0xa8794a, 0x6b4a3c, 0x5f7a80];
function understory(d) {
  const r = rng(d.seed), hull = [], shacks = [], dressing = [], glow = [], pick = l => l[Math.floor(r() * l.length)];
  const mass = (x, y0, y1, z, w, dz, c) => hull.push({ x: d.x + x, y0, y1, z: d.z + z, w, d: dz, c });
  const rim = (x, y, z, w, dz, c, h = .7) => glow.push({ x: d.x + x, y0: y, y1: y + h, z: d.z + z, w, d: dz, c });
  // a ledge's edge light, in lengths with dark gaps where someone has let it go out
  const broken = (x, y, z, w, dz, c) => { for (const ax of [0, 1]) for (const e of [-1, 1]) { const L = ax ? dz : w; let u = -L / 2; while (u < L / 2 - 2) { const len = Math.min(L / 2 - u, 9 + r() * 26); if (r() < .72) glow.push({ x: d.x + x + (ax ? e * w / 2 : u + len / 2), y0: y, y1: y + .45, z: d.z + z + (ax ? u + len / 2 : e * dz / 2), w: ax ? .5 : len - .6, d: ax ? len - .6 : .5, c }); u += len; } } };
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
      mass(cx, y0 - 2.4, y0, cz, W, Z, d.hull[1]); broken(cx, y0 - 1.6, cz, W + .5, Z + .5, d.rim);
      y1 = y0 - 2.4; w = nw; dz = nd;
      if (t < tiers - 1) { // a second, lower ledge round the narrower tier carries the shanties
        const ly = y1 - 16 - r() * 10; mass(cx, ly - 1.6, ly, cz, W - 4, Z - 4, 0x4a4238); broken(cx, ly - 1, cz, W - 3.6, Z - 3.6, 0xffa040); const built = [];
        for (let k = 0; k < 22; k++) {
          const side = Math.floor(r() * 4), s = side < 2 ? 1 : -1, sw = 5 + r() * 6, sh = 4 + r() * 8, along = (r() - .5) * ((side % 2 ? Z : W) - sw - 8);
          const out = ((side % 2 ? W - w : Z - dz) / 2 - 2) / 2, x = side % 2 ? s * (w / 2 + out) : along, z = side % 2 ? along : s * (dz / 2 + out), dep = Math.max(3, out * 1.5);
          const bw = side % 2 ? dep : sw, bd = side % 2 ? sw : dep;
          if (built.some(b => Math.abs(b[0] - x) < (b[2] + bw) / 2 + .4 && Math.abs(b[1] - z) < (b[3] + bd) / 2 + .4)) continue; built.push([x, z, bw, bd]);
          const X = d.x + cx + x, Z0 = d.z + cz + z, far = r();
          if (far < .4) shacks.push({ x: X + (r() - .5) * 1.2, y0: ly + sh, y1: ly + sh + 2.6 + r() * 3, z: Z0 + (r() - .5) * 1.2, w: bw * .68, d: bd * .68, c: pick(SALVAGE) });   // built on top
          else if (far < .6) shacks.push({ x: X, y0: ly + sh, y1: ly + sh + 6 + r() * 7, z: Z0, w: .5, d: .5, c: 0x3a3e44 });                                                       // a mast
          else if (far < .8) { shacks.push({ x: X + 1, y0: ly + sh, y1: ly + sh + 1.7, z: Z0, w: 1.9, d: 1.9, c: 0x8a6a4a }); }                                                      // a cistern
          // awnings lean out over the ledge, washing and trade cloths hang below it
          const oX = side % 2 ? s : 0, oZ = side % 2 ? 0 : s; dressing.push({ x: X + oX * (dep / 2 + .8), y0: ly + 2.7, y1: ly + 2.9, z: Z0 + oZ * (dep / 2 + .8), w: oX ? 1.8 : bw * .9, d: oZ ? 1.8 : bd * .9, c: pick(CLOTH) });
          if (r() < .5) dressing.push({ x: d.x + cx + (side % 2 ? s * (W / 2 - 1.7) : x), y0: ly - 4 - r() * 9, y1: ly - 1.6, z: d.z + cz + (side % 2 ? z : s * (Z / 2 - 1.7)), w: oX ? .15 : 2.4, d: oZ ? .15 : 2.4, c: pick(CLOTH) });
          shacks.push({ x: d.x + cx + x, y0: ly, y1: ly + sh, z: d.z + cz + z, w: bw, d: bd, c: pick(SALVAGE) });
          if (r() < .55) glow.push({ x: d.x + cx + x, y0: ly + sh * .45, y1: ly + sh * .45 + 1.1, z: d.z + cz + z, w: bw + .3, d: bd + .3, c: r() < .75 ? 0xffb45e : 0x43e0d4 });
        }
      }
    }
    // a lantern under the hanging quarters, so the depth is readable at night
    for (let k = 0; k < 7; k++) { const L = 8 + r() * 34, u = (r() - .5) * 70, v = (r() < .5 ? -1 : 1) * (26 + r() * 14), foot = hull.at(-1).y0; dressing.push({ x: d.x + cx + (k & 1 ? u : v), y0: foot - L, y1: foot, z: d.z + cz + (k & 1 ? v : u), w: .45, d: .45, c: 0x2c3036 }); }
    if (i >= 2) { const last = hull.at(-1); rim(cx, last.y0 - 9, cz, 3, 3, d.rim, 9); }
  }
  // covered ways between the quarters
  for (const s of [-1, 1]) for (const ax of [0, 1]) { const y = roof - 26 - r() * 18; mass(ax ? s * 62 : 0, y, y + 6, ax ? 0 : s * 62, ax ? 11 : 50, ax ? 50 : 11, d.hull[2]); rim(ax ? s * 62 : 0, y + 2.2, ax ? 0 : s * 62, ax ? 11.3 : 50, ax ? 50 : 11.3, 0xffd79a, 1.3); }
  return { id: d.id, hull, shacks, dressing, glow };
}

// ---------------------------------------------------------------- 2. Market Rise: the walk and drive from the port up to the Glass Market
// Heights of the existing boulevard's three legs (COMPACT_BOULEVARD). Its line and grades stay as surveyed; the plan there adds
// the pavement in front of the houses.
export const riseLower = x => 30 + (x + 1145) * 15 / 137;                   // the lower street, z -1252
export const riseEast = z => 45 + (-1252 - z) * 7 / 56;                     // the turn, x -1008
export const riseUpper = x => 52 + (-1008 - x) * 8 / 87;                    // the upper street, z -1308
// The mitred bends tilt the edges a little against the centre line, so the pavements are measured on the deck itself.
const DECK = compactBoulevardPlan(), clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
export const paveUpper = x => roadHeight(DECK, clampTo(x, -1084, -1019.5), -1300.6);   // south side of the upper street
export const paveEast = z => roadHeight(DECK, -1000.6, clampTo(z, -1311, -1249));    // outside of the turn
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
  box(m, -.05, -.12, w, 1.9, .5, look.base);                                  // stall riser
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

const walls = [ // the shop windows are set back into the wall, so the fronts collide as one line
  { x0: -1088, x1: -1015.5, y0: 30, y1: 66, z0: -1299, z1: -1297 }, { x0: -999, x1: -996, y0: 30, y1: 60, z0: -1321, z1: -1244 }, { x0: -1015.5, x1: -1014.4, y0: 30, y1: 56, z0: -1299, z1: -1284 },
];
const R = rng(2207);
// The upper street's south side: four houses back to back with the frontage below
for (const [i, [x0, x1, h, c]] of [[-1087, -1071, 21, 0x8f7f9c], [-1070, -1054, 27, 0x9c8a72], [-1053, -1037, 18, 0x5f8a88], [-1036, -1018, 24, 0xa8755f]].entries()) {
  const m = (x0 + x1) / 2, y = paveUpper(x1), top = Math.min(LANE_TOP - 4, y + h);
  block(x0, x1, -1299, -1281.5, y + 4.6, top, c); block(x0, x1, -1297, -1281.5, 8, y + 4.6, 0x4a5058);
  block(x0 + 3, x1 - 3, -1296, -1285, top, top + 3.4, 0x5c646a); glowRim.push({ x: m, z: -1290.25, w: x1 - x0 + .3, d: 17.8, y0: top - .5, y1: top - .05, c: i & 1 ? PINK : TEAL });
  house(frame(m, paveUpper(m) + .1, -1299, 'N'), x1 - x0, LOOKS[[1, 3, 0, 2][i]], R, IRON, [TEAL, PINK, AMBER, TEAL][i], ['RISE GLASSWORKS', 'NINE BOLTS CLOTH', 'STEPS GROCER', 'HINGE & LAMP'][i]);
}
// The turn: a taller terrace on the outside of the bend
for (const [i, [z0, z1, h, c]] of [[-1321, -1302, 30, 0x4f6f86], [-1301, -1283, 38, 0x9a8468], [-1282, -1264, 33, 0x7b6a86], [-1263, -1244, 26, 0x6f8580]].entries()) {
  const m = (z0 + z1) / 2, y = paveEast(m), top = Math.min(LANE_TOP - 4, y + h);
  block(-999, -984, z0, z1, y + 4.6, top, c); block(-997, -984, z0, z1, LANE_BOTTOM + 4, y + 4.6, 0x4a5058);
  block(-996, -987, z0 + 4, z1 - 4, top, Math.min(LANE_TOP, top + 4), 0x5c646a); glowRim.push({ x: -991.5, z: m, w: 15.3, d: z1 - z0 + .3, y0: top - .5, y1: top - .05, c: i & 1 ? AMBER : TEAL });
  house(frame(-999, y + .15, m, 'W'), z1 - z0, LOOKS[[2, 0, 1, 3][i]], R, IRON, [AMBER, TEAL, PINK, AMBER][i], ['BEND CHANDLERY', 'LONG TABLE STORES', 'PORTHOLE OPTICS', 'TARE & TWINE'][i]);
}
// The Tariff House: the port's own landmark, west of the gate. Weighed cargo is what pays for the market above it.
{
  const x0 = -1240, x1 = -1158, z0 = -1317, z1 = -1246;
  block(x0, x1, z0, z1, -40, 47, 0x8c8472); block(x0 + 5, x1 - 5, z0 + 5, z1 - 4, 47, 67, 0xa29a84);
  block(x0 + 14, x1 - 14, z0 + 12, z1 - 10, 67, 82, 0x8f8a7c); block(x0 + 24, x1 - 24, z0 + 20, z1 - 18, 82, 93, 0xa29a84);
  for (const [a, y, w, d] of [[0, 47, 82.6, 71.6], [0, 67, 72.6, 62.6], [0, 82, 54.6, 49.6], [0, 93, 34.6, 33.6]]) glowRim.push({ x: -1199 + a, z: (y === 47 ? -1281.5 : y === 67 ? -1281 : -1280.5), w, d, y0: y - .7, y1: y - .1, c: AMBER });
  const at = frame(-1199, 30, z1, 'S');
  // colonnade towards the pads: ten brass-footed piers, a deep lit hall behind them, scales and crates in the windows
  for (let k = 0; k <= 10; k++) { const u = -39 + k * 7.8; at(u, 7, .9, 1.5, 14, 1.8, 0xb7ab90, { solid: true }); at(u, .7, .9, 2, 1.4, 2.3, BRASS); at(u, 14.3, .9, 2.2, .7, 2.5, 0x8c8472); at(u, 11.6, 1.95, .35, 1.6, .2, 0xffe2b0, { glow: 1.6 }); }
  at(0, 15.4, .9, 82, 1.6, 2.6, 0x9c927c, { solid: true }); at(0, 14.75, 2.25, 80, .14, .1, AMBER, { glow: 1.5 });
  for (let k = 0; k < 10; k++) { const u = -35.1 + k * 7.8; at(u, 6.2, .08, 5.6, 9.6, .1, 0x2a3034); at(u, 5.6, .16, 5, 8, .06, k % 3 ? 0xffcf90 : 0x9fd8d0, { glow: k % 3 ? .6 : .45 }); for (let j = 0; j < 4; j++) at(u - 1.9 + j * 1.27, 5.6, .24, .12, 8.2, .1, IRON); at(u, 5.2, .24, 5.2, .14, .1, IRON); at(u, 1.1, .3, 5.4, 1.2, .5, 0x6f6654); at(u - 1.2, 2.3, .26, 1.5, 1.2, .08, [0x8a4a32, 0x2b6e73, BRASS][k % 3]); at(u + 1.1, 2.1, .26, 1.1, .8, .08, 0x6b5a44); }
  signs.push({ at, u: 0, y: 44.5, v: -9.7, w: 27, text: 'TARIFF HOUSE', color: '#ffd9a0' }, { at, u: 0, y: 15.4, v: 2.3, w: 10, text: 'WEIGHED IN THE OPEN', color: '#6ff0e0' }, { at, u: 12, y: 13.2, v: 2.3, w: 7, text: 'FREIGHT DESK', color: '#ffd9a0' });
  // the dial's own stone: a sunk panel in a stepped surround
  at(0, 28.6, -3.7, 17.6, 17.2, .5, 0xc4b796); at(0, 28.6, -3.42, 15.6, 15.2, .1, 0x3a3630); at(0, 37.6, -3.3, 19, .9, 1.4, 0xb7ab90); at(0, 19.6, -3.3, 19, .9, 1.4, 0xb7ab90);
  // the forecourt closes the drop between the port's edge and the colonnade
  put(-1199, 26.4, -1243, 82, 7.2, 6.2, 0x9c927c, { solid: true });
  put(-1155.4, 26.4, -1243, 5.3, 7.2, 6.2, 0x9c927c, { solid: true }); put(-1136.55, 27, -1243, 1.4, 8.2, 6.2, 0x8c8472, { solid: true }); // and the slots either side of the gate
  for (const x of [-1232, -1215, -1183, -1166]) { put(x, 30.45, -1242.4, 5, .9, 1.6, 0x6d7470, { solid: true }); put(x, 31.05, -1242.4, 4.6, .6, 1.2, 0x5f7d4a); }
}
export const BALANCE = Object.freeze({ x: -1199, y: 58.6, z: -1249.6, r: 7 }); // a dial on the Tariff House's south face, not on the roof: the lanes are overhead
// The first settlement dispatch outside Halden. It uses the same on-demand
// interior and courier authority as native district shutters; no permanent
// room, merchant, asset lease or save field is added to the forecourt.
export const METROPOLITAN_PORTALS = Object.freeze([Object.freeze({
  id: 'dispatch_tariff_house', label: 'TARIFF FREIGHT', place: 'anchorage',
  name: 'Tariff House Freight Desk', keeper: 'Talin Rusk', look: 'cobb',
  front: Object.freeze({ x: -1187, y: 30, z: -1238.5 }), outer: Object.freeze({ x: -1187, y: 30, z: -1234.5 }), yaw: 0
})]);
// The Underrise arcade: below the lower street, facing the port, the retaining wall is a row of open trades. The bays come
// from the street-front kit; `stand` is the plain version drawn until they load and on the lowest setting.
const props = [], stand = [];
const show = (x, y, z, w, h, d, c, o = {}) => stand.push({ x, y, z, w, h, d, c, id: props.at(-1).id, ...o }); // each plain piece stands in for the model just placed
export const ARCADE = Object.freeze({ x0: -1086, x1: -1036, bays: 15, pitch: 3.2, z: -1241.35, front: -1240.5 });
{
  const kinds = ['frontage-repair', 'frontage-grocer', 'frontage-teahouse', 'frontage-grocer', 'frontage-repair', 'frontage-teahouse', 'frontage-clothier'], tint = [0x4a4f54, 0x5a4636, 0x3f5a5a, 0x5a4636, 0x4a4f54, 0x3f5a5a, 0x6a4a5a];
  for (let k = 0; k < ARCADE.bays; k++) {
    const x = ARCADE.x0 + 1 + (k + .5) * ARCADE.pitch, c = tint[k % 7], z = ARCADE.z; props.push({ id: kinds[k % 7], at: [x, 30, z], ry: 0 });
    show(x, 33.3, z - .4, 3.2, 6.6, .2, c); show(x, 31.7, z - .25, 2.5, 2.4, .1, 0xffcf90, { glow: .6 }); show(x, 30.45, z + .3, 2.5, .9, .5, 0x6a5a48); for (const u of [-.75, 0, .75]) show(x + u, 31.9 + (k + u * 4) % 2 * .3, z - .12, .5, .5, .16, [0xc9763d, 0x3f8a8a, 0xb0463c, 0x7fae5a][(k * 3 + u * 4 + 3) % 4]); show(x, 33.2, z + .3, 3, .12, 1, [0xb8465a, 0xd9a441, 0x3f8a8a][k % 3], { rx: .2 }); show(x, 35, z - .25, 1.6, 1.4, .1, 0xffd9a0, { glow: .5 });
  }
  // what stands on the Tariff House forecourt: two haulers waiting for the scales and the crew bus
  for (const [id, x, w, h, l, c] of [['freight-hauler', -1223.5, 3, 2.55, 6.16, 0xa8794a], ['crew-bus', -1199, 3.2, 3.3, 7.13, 0x5f8a88], ['freight-hauler', -1174.5, 3, 2.55, 6.16, 0x8a5f4a]]) {
    props.push({ id, at: [x, 30, -1242.1], ry: Math.PI / 2 }); walls.push({ x0: x - l / 2 - .1, x1: x + l / 2 + .1, y0: 30, y1: 30 + h, z0: -1242.1 - w / 2, z1: -1242.1 + w / 2 });
    show(x, 30.8, -1242.1, l, .8, w * .92, c); show(x - l * .3, 30 + h * .62, -1242.1, l * .34, h * .6, w * .8, 0x3a4a52); show(x + l * .16, 30 + h * .55, -1242.1, l * .5, h * .4, w * .8, c);
  }
}
const trees = [];
// ---------------------------------------------------------------- 3. the Arrivals Walk: a roofed way from the landing pads to the foot of the rise
// It runs between the two columns of pads, beside the marked service lane, and opens at each line where people already cross.
export const ARRIVALS = Object.freeze({ x: -1114.5, half: 4, bays: [[-1188, -1168], [-1160, -1124], [-1116, -1068], [-1060, -1024]] });
{
  const y = 30, { x, half, bays } = ARRIVALS, sails = [0xd8cdb2, 0x2f8f8a, 0xd8cdb2, 0xc4562a], bench = (px, pz, ry) => {
    props.push({ id: 'metro-sidewalk-service', at: [px, y, pz], ry }); walls.push({ x0: px - .8, x1: px + .8, y0: y, y1: y + 1.2, z0: pz - 2.2, z1: pz + 2.2 }); show(px, y + .45, pz, .7, .12, 3.6, 0x8a6a4a); show(px, y + .2, pz, .5, .4, 3, 0x59636a);
  };
  const planter = (px, pz, w, d) => { put(px, y + .4, pz, w, .8, d, 0x8c8472, { solid: true }); put(px, y + .85, pz, w - .3, .3, d - .3, 0x5f7d4a); put(px, y + .08, pz, w + .16, .16, d + .16, BRASS); trees.push([px, y + .85, pz]); };
  for (const [z0, z1] of bays) {
    const n = Math.round((z1 - z0) / 4), step = (z1 - z0) / n;
    for (const s of [-1, 1]) { put(x + s * half, y + 3.75, (z0 + z1) / 2, .26, .34, z1 - z0 + .6, 0x2f6f70); put(x + s * (half - .22), y + 3.55, (z0 + z1) / 2, .08, .08, z1 - z0 - .4, 0xffe2b0, { glow: 1.5 }); put(x + s * (half + .4), y + .02, (z0 + z1) / 2, .18, .03, z1 - z0 + 7, BRASS); }
    for (let k = 0; k <= n; k++) {
      const z = z0 + k * step, crossing = z + step / 2 > -1184 && z + step / 2 < -1168; // the port's people cut across the first bay here
      put(x, y + 3.98, z, half * 2 + 1, .2, .26, IRON);
      if (k % 2 === 0 || k === n) for (const s of [-1, 1]) { put(x + s * half, y + 1.8, z, .26, 3.6, .26, IRON, { solid: true }); put(x + s * half, y + .3, z, .5, .6, .5, BRASS); }
      if (k < n && k % 4 !== 3) put(x, y + 4.1 + (k & 1) * .12, z + step / 2, half * 2 + .7, .08, step - .35, sails[k % 4], { solid: true, rx: k & 1 ? .05 : -.05 });   // one bay in four is open to the sky
      if (k < n && k % 4 === 1 && !crossing) bench(x + half - 1.1, z + step / 2, -Math.PI / 2);
      if (k < n && k % 4 === 3 && !crossing) planter(x + half - 1.2, z + step / 2, 1.6, 2.6);
    }
  }
  for (const [z, a, b] of [[-1024, 'GLASS MARKET  -  FOLLOW THE LAMPS', 'LANDING BERTHS  -  EITHER SIDE'], [-1068, 'SCALES AND TARIFF  -  AHEAD', 'LANDING BERTHS  -  EITHER SIDE'], [-1124, 'MARKET RISE  -  AHEAD', 'LANDING BERTHS  -  EITHER SIDE'], [-1168, 'MARKET RISE  -  LEFT AT THE TOWER', 'THE ANCHORAGE  -  ALL BERTHS']])
    signs.push({ x, y: y + 3.1, z: z + .2, yaw: 0, w: 6, text: a, color: '#ffd9a0' }, { x, y: y + 3.1, z: z - .2, yaw: Math.PI, w: 6, text: b, color: '#6ff0e0' });
  // lamps set in the deck lead on from the last bay, past the tower, to the gate
  for (const [a, b, n] of [[[-1114.5, -1191], [-1137, -1203], 9], [[-1137, -1203], [-1145, -1236], 11]]) for (let k = 0; k < n; k++) { const t = (k + .5) / n; put(a[0] + (b[0] - a[0]) * t, y + .03, a[1] + (b[1] - a[1]) * t, .7, .04, .7, k % 3 ? 0xffdfa6 : TEAL, { glow: 1.4 }); }
  // the square before the gate: seats and trees either side of the way through, and the crew bus stop
  for (const [px, pz] of [[-1153.5, -1234], [-1153.5, -1212], [-1134.5, -1232]]) planter(px, pz, 2.6, 2.6);
  for (const pz of [-1232, -1214]) { // the cab rank
    props.push({ id: 'civic-skycab', at: [-1161, y, pz], ry: 0 }); walls.push({ x0: -1162.4, x1: -1159.6, y0: y, y1: y + 2.8, z0: pz - 2.5, z1: pz + 2.5 }); show(-1161, y + .8, pz, 2.4, .9, 4.6, 0xd9a441); show(-1161, y + 1.8, pz, 2, 1.1, 2.6, 0x3a4a52);
  }
  props.push({ id: 'transit-stop', at: [-1154, y, -1223], ry: Math.PI / 2 }); walls.push({ x0: -1155.3, x1: -1154.4, y0: y, y1: y + 2.9, z0: -1226.2, z1: -1219.8 }); show(-1155.1, y + 1.3, -1223, .12, 2.6, 6.2, 0x7fb0ac); show(-1154, y + 2.8, -1223, 2.4, .14, 6.4, 0x2f6f70);
}
// Planted banks in the three-metre slots between the boulevard and the district decks
const inArcade = x => x >= ARCADE.x0 && x < ARCADE.x1;
for (let x = -1136; x < -1014; x += 10) {
  const y = riseLower(x + 10);
  if (!inArcade(x)) put(x + 5, (y + 15.1) / 2, -1243, 9.8, y - 12.9, 4.8, 0x6d7470, { solid: true });
  else { put(x + 5, (y + 15.1) / 2, -1243.7, 10, y - 12.9, 3.4, 0x6d7470); put(x + 5, (y + 37.9) / 2, -1241.3, 10, y - 35.6, 1.4, 0x8c8472); walls.push({ x0: x, x1: x + 10, y0: 15, y1: y + 1.1, z0: -1245.4, z1: ARCADE.front }); }
  put(x + 5, y + 1.3, -1243, 9.4, .7, 4.2, (x / 10 | 0) & 1 ? 0x55713f : 0x6a7f46); if ((x / 10 | 0) & 1) trees.push([x + 5, y + 1, -1243]); else { put(x + 5, y + 2.9, -1243, .16, 3.4, .16, IRON); put(x + 5, y + 4.7, -1243, .7, .3, 3.2, 0xffe2b0, { glow: 1.5 }); }
}
for (let x = -1084; x < -1012; x += 10) { const y = paveUpper(x); put(x + 5, y - 8, -1316.9, 9.8, 18, 4.9, 0x5a5f6a, { solid: true }); put(x + 5, y + 1.3, -1316.9, 9.4, .7, 4.2, (x / 10 | 0) & 1 ? 0x6a7f46 : 0x55713f); if ((x / 10 | 0) & 1) trees.push([x + 5, y + 1.5, -1316.9]); }

// The corner where the turn meets the upper street, and party walls between the houses
put(-1016.4, 48, -1291.5, 3.2, 24, 15, 0x6a5f58, { solid: true }); put(-1016.4, 60.2, -1291.5, 3.8, .5, 15.6, BRASS);
for (const x of [-1070.5, -1053.5, -1036.5]) put(x, paveUpper(x) + 2.4, -1297.6, 1.2, 9, 2.4, 0x4a4640);
for (const z of [-1301.5, -1282.5, -1263.5]) put(-997.6, paveEast(z) + 2.4, z, 2.4, 9, 1.2, 0x4a4640);
// What the shops have put out on the new pavement: stock, boards and seats, always against the wall
const stock = (x, y, z, turn, r) => { const c = SALVAGE[Math.floor(r() * SALVAGE.length)], [a, b] = turn ? [.8, 1.7] : [1.7, .8]; put(x, y + .4, z, a, .9, b, c, { solid: true }); put(x, y + .9, z, a * .9, .12, b * .9, CREAM); for (let k = 0; k < 4; k++) { const o = (k - 1.5) * .38; put(x + (turn ? 0 : o), y + 1.06, z + (turn ? o : 0), .3, .24, .3, [0xc9763d, 0x7fae5a, 0xd9c15e, 0xb0463c][k]); } };
for (const x of [-1082, -1064.5, -1047, -1030]) stock(x, paveUpper(x) - .1, -1299.5, false, R);
for (const z of [-1312 + 2, -1296, -1277, -1256]) stock(-999.5, paveEast(z) - .1, z, true, R);
// Lantern lines across the upper street, tied from the house fronts to poles in the planted bank
for (const [i, x] of [-1079, -1062, -1045, -1028].entries()) {
  const y = paveUpper(x), hue = [AMBER, TEAL, PINK, AMBER][i]; put(x, y + 4, -1316.4, .16, 7, .16, IRON); put(x, y + 7.4, -1316.4, .5, .2, .5, BRASS);
  for (let k = 0; k <= 12; k++) { const t = k / 12, z = -1299.4 - 17 * t, h = y + 7.3 - 1.7 * (1 - (t * 2 - 1) ** 2); if (k) put(x, h + .25, z + .7, .05, .05, 1.45, IRON); put(x, h - .05, z, .3, .4, .3, k % 3 === 1 ? hue : 0xffdfa6, { glow: 1.6 }); }
}
// The lower street's older fronts get real windows, a flagged pavement and crossings to match
const LOW = Math.atan(15 / 137);
for (const [i, x] of [-1119, -1063, -1044].entries()) {
  const f = frame(x, riseLower(x) - .1, -1269.95, 'S'), look = LOOKS[[2, 1, 0][i]], neon = [AMBER, TEAL, PINK][i];
  for (const e of [-1, 0, 1]) shopfront(f, e * 4.5 - 2.1, e * 4.5 + 2.1, .95, R, e === 1 && i === 0 ? LOOKS[4] : look);
  for (let k = 0; k <= 3; k++) f(-6.75 + k * 4.5, 1.9, -.4, .4, 4, 1, IRON);
  f(0, 4.05, -.4, 14, .5, 1.3, IRON); f(0, 3.86, .3, 13.4, .1, .12, neon, { glow: 1.5 });
  for (let k = 0; k < 11; k++) f(-6 + k * 1.2, 3.55, .75, 1.2, .1, 1.4, k & 1 ? CREAM : look.goods[i], { rx: .22 });
  walls.push({ x0: x - 7, x1: x + 7, y0: riseLower(x - 7) - 1, y1: riseLower(x) + 4.3, z0: -1271.5, z1: -1269.7 });
  signs.push({ at: f, u: 0, y: 4.9, v: .1, w: 7.5, text: ['WINCH & CO. SPARES', 'BRIGHTWORK GLASS', 'CORNER GREENS'][i], color: '#' + neon.toString(16) });
}
for (let x = -1132; x < -1026; x += 3) put(x, riseLower(x) + .035, -1264.4, .07, .02, 10.8, 0x6f6f66);
for (const z of [-1268.2, -1261.4, -1259.2]) put(-1079, riseLower(-1079) + .035, z, 104 / Math.cos(LOW), .02, z === -1259.2 ? .35 : .07, z === -1259.2 ? 0xc8b888 : 0x6f6f66, { rz: LOW });
for (const x0 of [-1096, -1034]) for (let k = 0; k < 6; k++) put(x0 + k * 1.1, riseLower(x0 + k * 1.1) + .035, -1252, .55, .02, 11, 0xd8d2bf, { rz: LOW });
for (let k = 0; k < 6; k++) { const x = -1090 + k * 1.05; put(x + .5, riseUpper(x + .5) + .035, -1308, .55, .02, 11.2, 0xd8d2bf, { rz: -Math.atan(8 / 87) }); }
// Planted corners close the slots where a pavement tapers back to the carriageway: a walker who strays meets a wall, not the drop
const corner = (x0, x1, z0, z1, y) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0; put(x, y - 5.8, z, w, 14, d, 0x6d7470, { solid: true }); put(x, y + 1.35, z, w - .16, .5, Math.max(.3, d - .3), 0x5f7d4a); };
corner(-1018.4, -1016.7, -1300, -1299, 52.3); corner(-1016.7, -1014.4, -1301.7, -1299, 52.3);
for (let k = 0; k < 7; k++) { // both ends of the market pavement
  const edge = -1258 - 22 * (k + .15) / 7;
  corner(-1134 + k, -1133 + k, -1280, edge, riseLower(-1133 + k)); corner(-1025 - k, -1024 - k, -1280, edge, riseLower(-1024 - k));
}
for (const [x, y, z0, z1] of [[-1145, 30, -1243.6, -1239.7], [-1095, 60, -1320.3, -1316.6]]) for (const s of [-1, 1]) put(x + s * 6.95, y - .1, (z0 + z1) / 2, 1.7, 1.8, z1 - z0, 0x8c8472, { solid: true });
// Posts and lamps on the parapets, a kerb and flags on the new pavement, drains and patches in the road
for (const [k, r] of DECK.rows.entries()) {
  if (k % 4 || k < 6 || k > DECK.rows.length - 6) continue;
  for (const side of ['left', 'right']) {
    const e = r[side], [cx, , cz] = r.center, ox = e[0] - cx, oz = e[2] - cz, wide = Math.hypot(ox, oz); if (wide > 8.7) continue;   // open fronts carry no rail; bends are left clean
    if (Math.abs(ox) > .01 && Math.abs(oz) > .01 && wide > 6.9) continue;
    put(e[0], e[1] + .72, e[2], .42, 1.5, .42, 0x39474c); put(e[0], e[1] + 1.5, e[2], .56, .12, .56, BRASS); if (k % 8 === 0) put(e[0], e[1] + 1.7, e[2], .26, .3, .26, 0xffdfa6, { glow: 1.6 });
  }
}
const UP = Math.atan((paveUpper(-1080) - paveUpper(-1022)) / 58), TURN = Math.atan((paveEast(-1306) - paveEast(-1254)) / 52), midU = roadHeight(DECK, -1051, -1302), midT = roadHeight(DECK, -1002, -1280);
put(-1051, midU + .05, -1302, 60 / Math.cos(UP), .1, .34, 0xc4bda8, { rz: -UP }); put(-1002, midT + .05, -1280, .34, .1, 54 / Math.cos(TURN), 0xc4bda8, { rx: TURN });
for (let x = -1080; x < -1021; x += 2.5) put(x, roadHeight(DECK, x, -1300.5) + .025, -1300.5, .07, .02, 2.9, 0x6f6f66);
for (let z = -1306; z < -1253; z += 2.5) put(-1000.5, roadHeight(DECK, -1000.5, z) + .025, z, 2.9, .02, .07, 0x6f6f66);
for (const [x, z, w, d, rz, rx] of [[-1118, -1249, 5, 2.6, LOW, 0], [-1060, -1255, 7, 2.2, LOW, 0], [-1040, -1249.5, 3, 3, LOW, 0], [-1030, -1310.5, 6, 2.4, -UP, 0], [-1066, -1305, 4, 2.6, -UP, 0], [-1010.5, -1270, 2.4, 6, 0, TURN], [-1005.5, -1290, 2.6, 4, 0, TURN]]) put(x, roadHeight(DECK, x, z) + .02, z, w, .02, d, 0x3f4d54, { rz, rx });
for (const [x, z] of [[-1100, -1257.4], [-1050, -1257.4], [-1070, -1302.6], [-1040, -1302.6]]) { const y = roadHeight(DECK, x, z); for (let k = 0; k < 5; k++) put(x - .6 + k * .3, y + .04, z, .12, .05, .7, 0x20262a); }
// The market's first houses get cornices, sills and balconies, so old and new read as one street
for (const [x, h, c, plain] of [[-1119, 15, 0x7d7362, 0], [-1101, 21, 0x4d6460, 1], [-1082, 11, 0x5f5975, 1], [-1063, 24, 0x7d7565, 0], [-1044, 18, 0x566a6d, 1]]) {
  const y = x === -1082 ? riseLower(x) : riseLower(x + 7), f = frame(x, y, -1271, 'S'); f(0, h - .5, .35, 14.6, .9, .8, c); f(0, h - 1.3, .2, 14.4, .25, .5, c);
  if (!plain) continue;
  for (let level = 6; level < h - 1.5; level += 4) { f(0, level - 1.35, .18, 14.2, .22, .4, c); for (const off of [-6, -2, 2, 6]) { f(off, level - 1, .22, 3, .16, .5, CREAM); f(off, level + .95, .16, 3, .2, .34, c); if ((off + level + x) % 3 === 0) { f(off, level - 1, .8, 3.2, .14, 1.4, IRON); f(off, level - .5, 1.45, 3.2, .85, .07, 0x3f4a50); f(off - .6, level - .7, 1.1, 1.2, .5, .4, 0x5f7d4a); } } }
}
// The retaining wall under the lower street, as the port sees it: buttresses, lamplit store niches, a painted service band
for (let x = -1134; x < -1014; x += 10) {
  const top = riseLower(x) + .6, h = top - 30; if (h < 1.4 || inArcade(x + 2)) continue;
  if (h > 3.5) { put(x, 30 + h / 2, -1240.4, 1, h, .6, 0x868c84); put(x, 30 + h, -1240.4, 1.5, .4, .9, 0xb7ab90); } if (h > 4) { const w = 6.4, n = Math.min(h - 1.6, 5); put(x + 5, 30.5 + n / 2, -1240.5, w, n, .12, 0x3a2f28, {}); put(x + 5, 30.5 + n - .3, -1240.35, w - .6, .14, .2, 0xffd59a, { glow: 1.5 }); put(x + 5, 30.7 + n, -1240.3, w + .5, .35, .5, 0x8c8472); for (let k = 0; k < 4; k++) { const ch = .8 + (k * 7 + x * 3 & 3) * .35; put(x + 2.8 + k * 1.45, 30.5 + ch / 2, -1240.25, 1.2, ch, .4, SALVAGE[(k + (x & 7)) % 6]); } }
  put(x + 5, 30.35, -1240.4, 9, .3, .3, k5(x));
}
function k5(x) { return (x / 10 | 0) & 1 ? BRASS : 0x25272e; }
signs.push({ x: -1062, y: 38.3, z: -1240.1, yaw: 0, w: 11, text: 'MARKET RISE  -  FOLLOW THE LAMPS', color: '#ffb45e' });
// Two gates name the climb at its foot and its head
for (const [x, y, z, span, c, a, b] of [[-1145, 30, -1242.6, 7.2, AMBER, 'MARKET RISE', 'THE ANCHORAGE'], [-1095, 60, -1318.2, 7.2, TEAL, 'GLASS MARKET', 'MARKET RISE']]) {
  for (const s of [-1, 1]) { put(x + s * span, y + 4.7, z, 1, 9.4, 1.6, 0x4a5058, { solid: true }); put(x + s * span, y + .7, z, 1.5, 1.4, 2.1, BRASS); put(x + s * (span - .55), y + 4.6, z, .1, 7, .5, c, { glow: 1.4 }); }
  put(x, y + 9.7, z, span * 2 + 2.4, 1.5, 1.9, 0x3a4148, { solid: true }); put(x, y + 10.6, z, span * 2 + 3, .3, 2.5, BRASS); put(x, y + 8.85, z, span * 2 - 1.4, .12, .4, c, { glow: 1.6 });
  signs.push({ x, y: y + 9.7, z: z + 1, yaw: 0, w: 9.5, text: a, color: '#fff0cf' }, { x, y: y + 9.7, z: z - 1, yaw: Math.PI, w: 9.5, text: b, color: '#fff0cf' });
}
// The rise stands on piers of its own, placed outside the lanes that run under the seam
for (const [x, z] of [[-1225, -1312], [-1172, -1312], [-1225, -1250], [-1172, -1250], [-990, -1313], [-990, -1250]]) block(x - 5, x + 5, z - 4, z + 4, FLOOR, z < -1300 || x < -1100 ? -40 : LANE_BOTTOM + 4, 0x5c646a);

export const RISE = Object.freeze({ blocks, pieces, signs: signs.map(s => { if (!s.at) return s; let q; const keep = pieces.length; s.at(s.u, s.y, s.v, 1, 1, .01, 0); q = pieces.pop(); if (pieces.length !== keep) throw Error('sign placement'); return { x: q.x, y: q.y, z: q.z, yaw: q.w === .01 ? -Math.PI / 2 : q.z < -1290 ? Math.PI : 0, w: s.w, text: s.text, color: s.color }; }), glow: glowRim, trees, props, stand, centre: [-1112, 45, -1280] });
// Walk nodes the ordinary district crowds may use once the rise is there: Anchorage's people take the lower street,
// the Glass Market's the upper street and the turn. `join` is where each chain meets the district's own floor.
const chain = (list, join) => ({ nodes: list, join });
export const RISE_WALKS = Object.freeze({
  anchorage: chain([[-1142, 30, -1206], [-1144, 30, -1222], [-1145, 30, -1238], [-1145, 30, -1247], [-1140, riseLower(-1140), -1256], ...Array.from({ length: 17 }, (_, i) => -1131 + i * 6).map(x => [x, riseLower(x), x > -1094 ? -1268.9 : -1262.6])], [-1140, 30, -1194]),
  glass: chain([[-1095, 60, -1318], [-1095, 60, -1310], [-1088.6, roadHeight(DECK, -1088.6, -1303.4), -1303.4], ...Array.from({ length: 11 }, (_, i) => [-1083 + i * 6, paveUpper(-1083 + i * 6), -1300.9]), [-1016, roadHeight(DECK, -1016, -1303.5), -1303.5], [-1006, roadHeight(DECK, -1006, -1307), -1307], ...Array.from({ length: 9 }, (_, i) => [-1000.9, paveEast(-1304 + i * 6), -1304 + i * 6])], [-1095, 60, -1323.5]),
});
export const UNDER = UNDERSTORY.map(understory);

// ---------------------------------------------------------------- solids
const solidOf = b => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y0, y1: b.y1, z0: b.z - b.d / 2, z1: b.z + b.d / 2 });
// Nobody parks or arrives on a ledge: a district's own deck is the only floor that counts as being there.
export const fabricBoxes = [...UNDER.flatMap(u => [...u.hull, ...u.shacks]).map(b => ({ ...solidOf(b), noland: true })), ...blocks.map(solidOf), ...walls, ...pieces.filter(p => p.solid).map(p => solidOf({ ...p, y0: p.y - p.h / 2, y1: p.y + p.h / 2 }))];
const SIZE = 40, grid = new Map();
for (const b of fabricBoxes) for (let i = Math.floor(b.x0 / SIZE); i <= Math.floor(b.x1 / SIZE); i++) for (let j = Math.floor(b.z0 / SIZE); j <= Math.floor(b.z1 / SIZE); j++) { const k = i * 4096 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(b); }
export function fabricNear(x, z, r, out) {
  const i0 = Math.floor((x - r) / SIZE), i1 = Math.floor((x + r) / SIZE), j0 = Math.floor((z - r) / SIZE), j1 = Math.floor((z + r) / SIZE);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const list = grid.get(i * 4096 + j); if (list) for (const b of list)
    if (Math.max(i0, Math.floor(b.x0 / SIZE)) === i && Math.max(j0, Math.floor(b.z0 / SIZE)) === j && b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) out.push(b); }
}
