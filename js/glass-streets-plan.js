// The Glass Market's streets: what stands on and over the carriageways between the lots. Pure data, read by the meshes
// (metropolitan-fabric.js), collision and tests/glass-streets.mjs. No building, stall, road, pad, walk node or saved place
// moves, and nothing here can be entered or bought from. Four rows, each with its own trade: the Prism Walk leads from Market
// Rise to the plaza, Dyers' Row runs beside it, Lens Row and Tea Row carry on north. Coordinates are local to the district
// (x east, z south, y above the deck); every solid stands on the pavement, clear of the crowd's lines and the carriageway.
import { rng } from './core.js';
import { ALL_COMPACT_PARCELS } from './connected-worlds-plan.js';

const [cx, cz] = ALL_COMPACT_PARCELS.glass.cell, X = (cx + .5) * 320, Y = ALL_COMPACT_PARCELS.glass.y, Z = (cz + .5) * 320;
export const GLASS_CENTRE = Object.freeze([X, Y, Z]);
export const CLEAR_HALF = 5;             // a vehicle keeps this much either side of a street's centre line
export const CLEAR_HEIGHT = 5;           // and nothing hangs lower than this over it
const pieces = [], signs = [], props = [], stand = [], trees = [], roofs = [], tubs = [], R = rng(5519), H = Math.PI / 2;
const TEAL = 0x6ff0e0, ROSE = 0xff7ab8, AMBER = 0xffc56a, PALE = 0xd8f6ee, LILAC = 0xb79cff, IRON = 0x26343c, BRASS = 0xb0863f, CREAM = 0xe4dcc8, SLATE = 0x3f5560, PLUM = 0x4a3558;
const STAIN = [TEAL, ROSE, PALE, AMBER, LILAC];
const pick = l => l[Math.floor(R() * l.length)];
const put = (x, y, z, w, h, d, c, o = {}) => pieces.push({ x: X + x, y: Y + y, z: Z + z, w, h, d, c, ...o });
const flat = (x, z, w, d, c, o = {}) => put(x, o.y ?? .085, z, w, 0, d, c, { ...o, shape: 'flat', y: Y + (o.y ?? .085) });
const round = (x, y, z, rt, rb, h, c, o = {}) => put(x, y, z, Math.max(rt, rb) * 2, h, Math.max(rt, rb) * 2, c, { shape: 'cyl', rt, rb, seg: 10, ...o });
const sign = (x, y, z, yaw, w, text, color) => signs.push({ x: X + x, y: Y + y, z: Z + z, yaw, w, text, color });
// A frame on a pavement: u along the street, v out of the pavement towards the carriageway. `side` is which side of the street it is on.
const pitch = (street, side, t, axis = 'z') => (u, y, v, a, h, b, c, o = {}) => o.wheel ? round(axis === 'z' ? street + side * (8.4 - v) : t + u, y, axis === 'z' ? t + u : street + side * (8.4 - v), o.wheel, o.wheel, b, c, { [axis === 'z' ? 'rz' : 'rx']: H, fine: o.fine, seg: 8 }) : axis === 'z'
  ? put(street + side * (8.4 - v), y, t + u, b, h, a, c, { ...o, rx: 0, rz: o.rx ? side * o.rx : 0 })
  : put(t + u, y, street + side * (8.4 - v), a, h, b, c, { ...o, rx: o.rx ? -side * o.rx : 0 });

// ---------------------------------------------------------------- what the traders have brought
// A barrow: a wheeled counter under a two-colour glass awning, goods on it and lamps along its edge.
const TRADES = {
  glass: { base: 0x2f5a66, awn: [TEAL, PALE], goods: [TEAL, ROSE, AMBER, PALE, LILAC], shine: .75 },
  lamps: { base: 0x5a3458, awn: [ROSE, PALE], goods: [AMBER, 0xffe2b0, ROSE], shine: 1.2 },
  spice: { base: 0x5a4636, awn: [AMBER, CREAM], goods: [0xc9763d, 0xd9a441, 0xb0463c, 0x7f9a4a], shine: 0 },
  lens: { base: 0x4a4f54, awn: [LILAC, PALE], goods: [PALE, 0x9fd0ff, BRASS], shine: .5 },
  thread: { base: 0x6a4a5a, awn: [LILAC, ROSE], goods: [0xb8465a, 0xd9607a, 0x7a3a6a, 0x2b6e73, 0xd9a441], shine: 0 },
};
function barrow(at, trade, name) {
  const t = TRADES[trade], n = 7;
  at(0, .62, 0, 3.1, .74, 1.05, t.base, { solid: true, top: 2.7 }); at(0, 1.03, 0, 3.3, .08, 1.3, 0x7a5a42); at(0, .62, .54, 2.8, .1, .04, t.awn[0], { glow: 1.1 });
  for (const e of [-1, 1]) { at(e * 1.05, .3, .52, .56, .56, .1, IRON, { wheel: .3 }); at(e * 1.05, .3, .57, .3, .3, .06, BRASS, { wheel: .14, fine: true }); at(e * 1.5, 1.7, -.5, .08, 2.3, .08, IRON); at(e * 1.5, 1.6, .55, .07, 2.1, .07, IRON); }
  for (let k = 0; k < 4; k++) at((k - 1.5) * .84, 2.74, .02, .8, .06, 1.5, t.awn[k & 1], { rx: .16, glow: .5 });
  at(0, 1.62, -.5, 2.9, .06, .34, 0x7a5a42); at(0, 1.3, -.62, 3, 1.2, .05, SLATE);
  for (let k = 0; k < n; k++) for (const [y, v] of [[1.07, .1], [1.65, -.48]]) {
    if (R() < .15) continue; const h = .2 + R() * .42, w = .16 + R() * .18, c = pick(t.goods), u = (k - (n - 1) / 2) * .42 + (R() - .5) * .1;
    const dv = v + (R() - .5) * .2, o = { glow: t.shine && R() < .7 ? t.shine : 0, fine: k % 3 !== 0 }; // the lowest setting keeps one in three
    if (trade === 'thread') { at(u, y + .12, dv, .3, .24, .5, c, o); at(u, y + .34, dv, .28, .18, .46, pick(t.goods), { ...o, fine: true }); continue; }
    at(u, y + h / 2, dv, w, h, w, c, { ...o, shape: 'cyl', rt: w * (trade === 'lamps' ? .3 : .55), rb: w * .6, seg: 6 }); if (h > .34) at(u, y + h + .07, dv, w * .4, .14, w * .4, t.shine ? c : 0x7a5a42, { shape: 'cyl', rt: w * .18, rb: w * .26, seg: 5, fine: true });
  }
  for (let k = 0; k < 3; k++) at((k - 1) * 1.1, 2.36, .6, .2, .3, .2, k & 1 ? t.awn[0] : 0xffe2b0, { glow: 1.5, fine: true });
  if (name) name(t);
}
const TRADE_SIGN = { glass: '#8ff5ea', lamps: '#ffc0dc', spice: '#ffd79a', lens: '#cfe4ff', thread: '#e2c8ff' };
const barrows = (street, side, list) => { for (const [t, trade, text] of list) barrow(pitch(street, side, t), trade, text && (() => sign(street + side * 7.5, 3.15, t, -side * H, 2.9, text, TRADE_SIGN[trade]))); };

// ---------------------------------------------------------------- 1. the Prism Walk: a stained-glass arcade from the head of Market Rise to the plaza
export const PRISM = Object.freeze({ x: 24, spans: [[83, 110], [35.6, 62.6]], eave: 5.7, crown: 9.7, half: 7.55 });
{
  const { x, spans, half } = PRISM, line = [[-half, 5.7], [-5.5, 8.2], [-2.3, 9.7], [2.3, 9.7], [5.5, 8.2], [half, 5.7]];
  const facet = (i, z, d, th, c, o) => { const [a, b] = [line[i], line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); put(x + (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, L + (o.over ?? 0), th, d, c, { ...o, rz: Math.atan2(b[1] - a[1], b[0] - a[0]) }); };
  for (const [z0, z1] of spans) {
    for (let z = z0; z <= z1; z += 9) {
      for (let i = 0; i < 5; i++) facet(i, z, .3, .26, IRON, { over: .16 });
      for (const s of [-1, 1]) { put(x + s * half, 2.9, z, .3, 5.8, .3, IRON, { solid: true }); put(x + s * half, .35, z, .6, .7, .6, BRASS); put(x + s * half, 5.5, z, .62, .22, .62, BRASS); put(x + s * (half - .3), 4.3, z, .26, .5, .26, 0xffe2b0, { glow: 1.6 }); put(x + s * (half - .85), 5.35, z, 1.7, .12, .12, IRON, { rz: s * -.75 }); }
      // coloured floats on short chains from the crown, well over a passing roof
      for (const u of [-1.9, 0, 1.9]) { const drop = .7 + R() * .9; put(x + u, 9.6 - drop / 2, z, .04, drop, .04, IRON, { fine: true }); round(x + u, 9.5 - drop, z, .12, .3, .42, STAIN[Math.floor(R() * 5)], { glow: 1.25, seg: 6 }); }
    }
    for (let z = z0; z < z1; z += 9) for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) {
      const c = STAIN[(i * 2 + k + (z / 9 | 0)) % 5], open = (i + k * 2 + (z / 9 | 0)) % 7 === 0;   // some panes are out, and the sky comes through
      facet(i, z + 1.5 + k * 3, .09, .12, IRON, { over: 0 }); if (!open) facet(i, z + 1.5 + k * 3, 2.72, .05, c, { over: -.22, glow: i === 2 ? .62 : .46 });
    }
    for (const [u, y] of line) put(x + u, y, (z0 + z1) / 2, .2, .2, z1 - z0 + .3, u === half || u === -half ? BRASS : IRON);
    for (const [a, b, y0, y1] of [[-half - .1, -5.5, 5.7, 8.3], [-5.5, 5.5, 8.2, 9.85], [5.5, half + .1, 5.7, 8.3]]) roofs.push({ x0: X + x + a, x1: X + x + b, y0: Y + y0, y1: Y + y1, z0: Z + z0 - .15, z1: Z + z1 + .15 });
  }
  // the floor: worn slabs with a line of coloured glass set down the middle, all the way to the prism
  for (let z = 34.5; z < 118; z += 3) { if (Math.abs(z + 1.5 - 72) < 11.4) continue; const n = (z + 1.5) / 3 | 0; for (let k = -1; k <= 1; k++) flat(x + k * 3.1, z + 1.5, 3, 2.9, [0x8a7f8c, 0x7b7684, 0x968a90, 0x837a86][(n * 3 + k * 5 + 9) % 4]); flat(x, z + 1.5, .95, .95, STAIN[n % 5], { y: .1, ry: Math.PI / 4, glow: .95 }); }
  for (const e of [-1, 1]) for (const [a, b] of [[34.5, 61.5], [82.5, 118.5]]) flat(x + e * 4.85, (a + b) / 2, .16, b - a, BRASS, { y: .095 });
  // a portal at each end carries its name
  for (const [z, a, b] of [[112.2, 'THE PRISM WALK', 'MARKET RISE  -  THE PORT'], [36.8, "THE PRISM WALK", "THE PRISM WALK"]]) {
    for (const s of [-1, 1]) { put(x + s * 7.9, 4, z, .9, 8, .9, 0x2f4f5a, { solid: true }); put(x + s * 7.9, .5, z, 1.3, 1, 1.3, BRASS); for (let k = 0; k < 5; k++) put(x + s * 7.9, 2 + k * 1.15, z, .96, .8, .96, STAIN[k], { glow: .8 }); round(x + s * 7.9, 8.7, z, .05, .6, 1.5, PALE, { glow: 1.3, seg: 6 }); }
    put(x, 7.1, z, 15.2, 1.6, .7, 0x22303a); put(x, 7.98, z, 16.2, .2, 1.2, BRASS); put(x, 6.22, z, 14.6, .12, .3, ROSE, { glow: 1.4 });
    roofs.push({ x0: X + x - 8, x1: X + x + 8, y0: Y + 6.2, y1: Y + 8.1, z0: Z + z - .5, z1: Z + z + .5 }); sign(x, 7.1, z + .4, 0, 9, a, '#d8f6ee'); sign(x, 7.1, z - .4, Math.PI, 9, b, '#ffc0dc');
  }
  barrows(x, -1, [[79, 'spice'], [87, 'glass', 'COLOUR BY THE POUND'], [95, 'lamps'], [103, 'thread', 'THREAD & RIBBON']]);
  barrows(x, 1, [[43, 'glass'], [51, 'lamps', 'NIGHT LAMPS'], [83, 'spice'], [91, 'lamps', 'WICKS AND SHADES'], [99, 'glass']]);
}

// ---------------------------------------------------------------- 2. Dyers' Row: vats on the pavement, wet cloth on lines overhead
{
  const x = -24, runs = [[0xb0463c, 0xc9563d, 0xd9803a], [0xd9607a, 0xc9467a, 0xe08aa4], [0x7a3a8a, 0x9a5ab8, 0x5f3a7a], [0x2b6e93, 0x3f8ab8, 0x2b8a8a], [0xd9a441, 0xe0c060, 0xc98a2f]];
  for (const [i, z] of [34, 41, 48, 55, 62, 81.5, 86.5, 95, 103, 110].entries()) {
    const run = runs[i % 5]; for (const s of [-1, 1]) { put(x + s * 7.55, 4.4, z, .18, 8.8, .18, 0x4a3a32, { solid: true }); put(x + s * 7.55, 8.6, z, .3, .3, 1.5, BRASS); }
    for (const dz of [-.6, .6]) { put(x, 8.62, z + dz, 15, .05, .05, IRON); for (let k = 0; k < 6; k++) { if (R() < .16) continue; const L = 1.3 + R() * 2, w = 1.5 + R() * .7, u = -5.9 + k * 2.36; put(x + u, 8.6 - L / 2, z + dz, w, L, .05, pick(run), { rz: (R() - .5) * .05 }); put(x + u, 8.6 - L + .12, z + dz, w, .16, .06, 0xf0e8d8, { fine: true }); } }
  }
  const vats = (side, t) => { const at = pitch(x, side, t), c = pick(runs); at(0, .12, 0, 3.3, .24, 1.5, 0x59636a, { solid: true, top: 1.25 });
    for (const e of [-1, 1]) { const px = x + side * 8.4, pz = t + e * .82; round(px, .68, pz, .7, .6, 1.1, 0x7a5a42, { seg: 12 }); round(px, 1.0, pz, .74, .74, .1, BRASS, { seg: 12 }); round(px, 1.24, pz, .6, .6, .02, c[e > 0 ? 1 : 0], { glow: .8, seg: 12 }); }
    at(0, 1.5, -.55, .08, 2.6, .08, 0x4a3a32); at(0, 2.7, -.55, 2.9, .08, .08, 0x4a3a32); for (const u of [-1, 0, 1]) at(u, 2.1, -.55, .7, 1.1, .06, pick(c)); };
  for (const t of [34, 46, 58, 91]) vats(-1, t); for (const t of [79, 87, 95, 103]) vats(1, t);
  barrows(x, -1, [[52, 'thread', 'SILK BY THE ARM'], [99, 'thread']]); barrows(x, 1, [[65, 'thread', 'MADDER & INDIGO']]);
  // the runnel that carries the rinse water away shows what was dyed this morning
  for (const e of [-1, 1]) for (let z = 32; z < 112; z += 4) if (Math.abs(z + 2 - 72) > 6) { flat(x + e * 5.9, z + 2, .62, 3.9, 0x2c2f38); flat(x + e * 5.9, z + 2, .4, 3.8, runs[(z / 8 | 0) % 5][e > 0 ? 0 : 1], { y: .1, glow: .5 }); }
}

// ---------------------------------------------------------------- 3. Lens Row: ground glass on show, from spectacles to lighthouse lenses
{
  const x = 24;
  const lens = (px, y, pz, r, c, axis) => { pieces.push({ shape: 'tor', x: X + px, y: Y + y, z: Z + pz, w: axis ? .2 : r * 2, h: r * 2, d: axis ? r * 2 : .2, r, tube: r * .09, c: BRASS, ry: axis ? H : 0 }); round(px, y, pz, r * .93, r * .93, .08, c, { seg: 20, rx: axis ? 0 : H, rz: axis ? H : 0, glow: .55, w: axis ? .1 : r * 2, h: .08 }); };
  for (const [i, z] of [-36, -58, -84, -98, -110].entries()) { // gantries: a truss over the street with three lenses in it
    for (const s of [-1, 1]) { put(x + s * 7.55, 4.3, z, .34, 8.6, .34, 0x3a4650, { solid: true }); put(x + s * 7.55, .4, z, .7, .8, .7, BRASS); }
    for (const y of [8.5, 9.4]) put(x, y, z, 15.6, .16, .2, 0x3a4650); for (let k = 0; k < 8; k++) put(x - 6.8 + k * 1.95, 8.95, z, .08, 1.15, .08, 0x3a4650, { rz: k & 1 ? .8 : -.8 });
    for (const [u, r] of [[-4.2, .85], [0, 1.25], [4.2, .85]]) lens(x + u, 8.35 - r, z, r, STAIN[(i + (u > 0) + (u >= 0)) % 5]);
    roofs.push({ x0: X + x - 7.8, x1: X + x + 7.8, y0: Y + 8.4, y1: Y + 9.5, z0: Z + z - .2, z1: Z + z + .2 });
  }
  const show = (side, t, r, c) => { const at = pitch(x, side, t); at(0, .45, 0, 2.6, .9, 1.2, 0x4a4f54, { solid: true, top: 1.2 + r * 2 }); at(0, .95, 0, 2.8, .1, 1.4, BRASS); at(0, .5, .62, 2.2, .1, .04, TEAL, { glow: 1.2 }); for (const e of [-1, 1]) at(e * (r + .12), 1 + r / 2, 0, .14, r, .2, IRON); lens(x + side * 8.4, 1.12 + r, t, r, c, true); };
  show(1, -34, .95, PALE); show(1, -60, 1.2, 0x9fd0ff); show(1, -93, 1.05, AMBER); show(1, -104, 1.3, TEAL); show(-1, -41, 1.2, LILAC); show(-1, -65, 1.0, ROSE); show(-1, -87, 1.3, 0x9fd0ff);
  barrows(x, 1, [[-42, 'lens', 'FINE LENSES'], [-84, 'glass']]); barrows(x, -1, [[-45, 'lens'], [-57, 'lens', 'SPECTACLES, ALL EYES'], [-79, 'glass', 'BLOWN THIS MORNING'], [-95, 'lens'], [-103, 'lamps']]);
  for (let z = -114; z < -34; z += 6) if (Math.abs(z + 3 + 72) > 11) { for (const e of [-1, 1]) flat(x + e * 5.3, z + 3, .7, .7, PALE, { y: .1, glow: .7, ry: Math.PI / 4 }); }
}

// ---------------------------------------------------------------- 4. Tea Row: tables under glass parasols beside the kettles
{
  const x = -24;
  const table = (side, t, c) => { const px = x + side * 8.4; put(px, .5, t, 1.1, 1, 1.1, 0x7a5a42, { shape: 'cyl', rt: .62, rb: .3, seg: 10, solid: true, top: 1.05 }); round(px, 1.02, t, .72, .72, .07, 0x9a7650); round(px, 1.9, t, .05, .05, 2, IRON, { seg: 5 });
    round(px, 3.0, t, .08, 1.75, .6, c, { glow: .5, seg: 8 }); round(px, 2.68, t, 1.78, 1.78, .06, BRASS, { seg: 8 }); round(px, 1.2, t + .25, .1, .16, .28, BRASS, { fine: true }); for (const [a, b] of [[-.3, .1], [.25, -.3]]) round(px + a, 1.12, t + b, .08, .06, .12, PALE, { fine: true, seg: 6 });
    for (const e of [-1, 1]) { round(px, .26, t + e * 1.15, .32, .26, .5, 0x5a3458); round(px, .53, t + e * 1.15, .34, .34, .07, c); } };
  const hue = [ROSE, TEAL, AMBER, LILAC, PALE];
  for (const [i, t] of [-111, -106, -91, -83, -65, -57, -41].entries()) table(1, t, hue[i % 5]); for (const [i, t] of [-101, -93, -65].entries()) table(-1, t, hue[(i + 2) % 5]);
  barrows(x, 1, [[-99, 'spice', 'SEVEN KETTLES CART'], [-87, 'lamps'], [-61, 'spice'], [-53, 'glass'], [-37, 'spice', 'LEAF AND PEEL']]); barrows(x, -1, [[-84, 'spice']]);
  // paper-and-glass lanterns zigzag down the row
  for (let z = -108; z < -30; z += 13) { if (Math.abs(z + 72) < 7) continue; for (const s of [-1, 1]) put(x + s * 7.55, 3.6, z, .16, 7.2, .16, 0x3a3236, { solid: true }); for (let k = 0; k <= 10; k++) { const u = k / 10, y = 7.1 - 1.1 * (1 - (u * 2 - 1) ** 2); if (k) put(x - 7.55 + (u - .05) * 15.1, y + .06, z, 1.55, .04, .04, IRON); if (k && k < 10) round(x - 7.55 + u * 15.1, y - .3, z, .2, .3, .5, hue[(k + z & 7) % 5], { glow: 1.3, seg: 6 }); } }
}

// Setts over the other carriageways, laid in worn pairs: the streets read as walked on, and the paint shows between
const setts = (v, ax, from, to, hues) => { for (let t = from; t < to; t += 2.4) { const mid = t + 1.2; if ([-72, -24, 24, 72].some(k => Math.abs(mid - k) < 11.2)) continue; for (let k = 0; k < 3; k++) { if (R() < .06) continue; const off = (k - 1) * 3.0, c = hues[Math.floor(R() * hues.length)], j = (R() - .5) * .16; ax ? flat(mid + j, v + off, 2.28, 2.85, c) : flat(v + off, mid + j, 2.85, 2.28, c); } } };
const DUSK = [0x5f5468, 0x685c70, 0x574d62, 0x70637a], WET = [0x4d5a68, 0x566572, 0x485362, 0x5f6d78], CLAY = [0x72585e, 0x7c6266, 0x695058, 0x80696c];
setts(-24, 0, 32, 118, DUSK); setts(24, 0, -118, -32, WET); setts(-24, 0, -118, -32, CLAY); setts(24, 1, -118, 118, DUSK); setts(-24, 1, -118, 118, WET); setts(24, 0, -12, 12, DUSK); setts(-24, 0, -12, 12, CLAY);

// ---------------------------------------------------------------- 5. the cross streets, the avenue round them, and the plaza
{
  // crossings painted where the rows meet the cross streets
  for (const a of [-72, -24, 24, 72]) for (const b of [-72, -24, 24, 72]) for (const [ax, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) for (let k = 0; k < 6; k++) { const u = -4.75 + k * 1.9, v = s * 8.6; ax ? flat(a + v, b + u, 2.4, .85, 0xb9adb8) : flat(a + u, b + v, .85, 2.4, 0xb9adb8); }
  // cooling rills beside the avenue: still water over lit glass, bridged at every kerb crossing
  for (const v of [-72, 72]) for (const ax of [0, 1]) for (const s of [-1, 1]) for (const u of [-96, -48, 0, 48, 96]) for (const h of [-1, 1]) { const w = ax ? 13 : .7, d = ax ? .7 : 13, a = u + h * 8.2, b = v + s * 5.9; flat(ax ? a : b, ax ? b : a, w + (ax ? 0 : .3), d + (ax ? .3 : 0), 0x3a4650); flat(ax ? a : b, ax ? b : a, w - (ax ? .3 : 0), d - (ax ? 0 : .3), 0x2f9aa8, { y: .1, glow: .75 }); }
  // trees in glazed tubs, and seats
  const tub = (px, pz, i) => { trees.push([X + px, Y, Z + pz]); tubs.push({ x0: X + px - .7, x1: X + px + .7, y0: Y, y1: Y + 1.1, z0: Z + pz - .7, z1: Z + pz + .7 });
    for (const [y, w, h, c, o] of [[.35, 1.4, .7, [0x2f6a74, 0x6a3a5e, 0x4a5a7a][i % 3]], [1.7, .22, 2.2, 0x6a4a34], [3.3, 1.9, 1.5, 0x4aa07a], [4.2, 1.2, .8, 0x5fb48a]]) stand.push({ id: 'street-tree', x: X + px, y: Y + y, z: Z + pz, w, h, d: w, c, ry: i, ...o }); };
  [[-80.4, -103], [-80.4, -91], [-80.4, 4], [-80.4, 12], [-80.4, 51], [-80.4, 92], [-80.4, 104], [-63.6, -17], [-63.6, 7], [-63.6, 47], [-63.6, 63], [80.4, -107], [80.4, -95], [80.4, -61], [80.4, 48], [80.4, 60], [80.4, 87], [80.4, 103], [63.6, -56], [63.6, -40], [63.6, -5], [63.6, 11], [63.6, 60], [-95, -80.4], [-79, -80.4], [-13, -80.4], [11, -80.4], [90, -80.4], [-61, -63.6], [-45, -63.6], [7, -63.6], [58, -63.6], [-61, 63.6], [-37, 63.6], [-5, 63.6], [11, 63.6], [87, 63.6], [-95, 80.4], [-9, 80.4], [7, 80.4], [87, 80.4], [103, 80.4]].forEach(([a, b], i) => tub(a, b, i));
  // Ribbon Street and Kettle Street, either side of the plaza
  for (const [street, side, list] of [[24, 1, [[-61, 'thread', 'BUTTONS'], [-40, 'spice'], [90, 'glass'], [102, 'lamps']]], [24, -1, [[-99, 'spice'], [-87, 'glass'], [-65, 'thread'], [33, 'lamps', 'ONE MORE LAMP'], [63, 'glass']]], [-24, 1, [[-98, 'thread'], [-86, 'lens'], [-33, 'spice', 'PEPPER, ALL HEATS'], [33, 'glass'], [63, 'lamps']]], [-24, -1, [[-65, 'spice'], [38, 'lens'], [58, 'glass', 'MIRRORS CUT'], [-109, 'glass']]]])
    for (const [t, trade, text] of list) barrow(pitch(street, side, t, 'x'), trade, text && (() => sign(t, 3.15, street + side * 7.5, side > 0 ? Math.PI : 0, 2.9, text, TRADE_SIGN[trade])));
  // the prism throws its colours across the plaza: glass set in the floor, brightest near the basin
  for (let k = 0; k < 20; k++) { const a = (k + .5) * Math.PI / 10, c = STAIN[k % 5], u = Math.sin(a), v = Math.cos(a); for (const [r, L, w, g] of [[12.6, 4.2, .85, 1], [17.2, 4.4, .6, .8], [21.2, 3, .36, .6]]) flat(u * r, v * r, w, L, c, { y: .105, ry: a, glow: g }); }
  for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16; flat(Math.sin(a) * 23.4, Math.cos(a) * 23.4, 4.5, .4, k & 1 ? BRASS : 0x8a7f8c, { y: .1, ry: a }); }
  // street names where the rows leave the plaza and the avenue
  const post = (px, pz, list) => { put(px, 2.1, pz, .16, 4.2, .16, IRON, { solid: true }); put(px, 4.25, pz, .4, .16, .4, BRASS); list.forEach(([text, yaw, c], i) => { const y = 3.85 - i * .5; put(px + Math.cos(yaw) * .1, y, pz, yaw % Math.PI ? .08 : 2.9, .44, yaw % Math.PI ? 2.9 : .08, 0x1a2226); sign(px + Math.sin(yaw) * .07, y, pz + Math.cos(yaw) * .07, yaw, 2.8, text, c); }); };
  for (const [px, pz, text, c] of [[-31.6, 31.6, "DYERS' ROW", '#ffb0c8'], [31.6, -31.6, 'LENS ROW', '#cfe4ff'], [-31.6, -31.6, 'TEA ROW', '#ffd79a'], [31.6, 30, 'THE PRISM WALK', '#d8f6ee']]) post(px, pz, [[text, pz > 0 ? Math.PI : 0, c], [text, px > 0 ? -H : H, c]]);
}

const solid = pieces.filter(p => p.solid).map(p => ({ x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y - p.h / 2, y1: p.top ? Y + p.top : p.y + p.h / 2, z0: p.z - p.d / 2, z1: p.z + p.d / 2 }));
export const glassStreetBoxes = [...solid, ...tubs, ...roofs.map(b => ({ ...b, noland: true }))];
export const GLASS_STREETS = Object.freeze({ pieces, signs, props, stand, trees, roofs, centre: [X, Y + 8, Z] });
