// Roost kit: towers that people live in, drawn floor by floor and walked floor by
// floor. One frame and stair for every world; the outside wall, the rooms and the
// links between towers are separate pieces, so a capital, a yard, a forest and a
// desert can share it. Everything for a level is placed at the tower's middle:
// a level is 16 m square and 4 m high, its floor 0.3 m above its foot.
import { GLOW, MATTE, METAL, above, below, front, right } from '../shapes.mjs';

const rect = (w, d, y, x = 0, z = 0) => [[x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x - w, y, z + d]];
const F = .3, TOP = 4, W = 1.8;  // floor, pitch, half the stairwell
// The stairwell runs z -2 to 2: up the left side, round the landing, up the right.
const TREADS = Array.from({ length: 10 }, (_, i) => i < 5 ? [-W, F + .4 * i, 1.5 - .5 * i, -.08, F + .4 * (i + 1), 2 - .5 * i] : [.08, F + .4 * i, -.5 + .5 * (i - 5), W, F + .4 * (i + 1), .5 * (i - 5)]);
const LANDING = [-W, 1.9, -2, W, 2.3, -.5];
const STAIR = [...TREADS, LANDING, [-.08, F, -.5, .08, TOP, 2]];
const SHAFT = [[-W - .1, F, -4.2, W + .1, TOP, -2], [-W - .1, F, -2, -W, TOP, 2], [W, F, -2, W + .1, TOP, 2]];
const SLAB = [[-8, 0, -8, 8, F, -2], [-8, 0, 2, 8, F, 8], [-8, 0, -2, -W, F, 2], [W, 0, -2, 8, F, 2]];
const POSTS = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, z]) => [x > 0 ? 3 : -3.35, F, z > 0 ? 3 : -3.35, x > 0 ? 3.35 : -3, TOP, z > 0 ? 3.35 : -3]);

function floors(k, c, t, hole = true) {
  const { d, n, tone } = t;
  if (hole) { k.box(-8, 8, 0, F, -8, -2, c.hullB); k.box(-8, 8, 0, F, 2, 8, c.hullB); k.box(-8, -W, 0, F, -2, 2, c.hullB, { open: ['-z', '+z'] }); k.box(W, 8, 0, F, -2, 2, c.hullB, { open: ['-z', '+z'] }); } else k.box(-8, 8, 0, F, -8, 8, c.hullB, { open: ['-y'] });
  const Y = F + .005, tiles = (x0, x1, z0, z1, a, b, col, step) => { const u = n(1, 1, step), nx = a * u, nz = b * u; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const w = (x1 - x0) / nx, e = (z1 - z0) / nz; k.face(above(x0 + i * w + .02, x0 + (i + 1) * w - .02, Y, z0 + j * e + .02, z0 + (j + 1) * e - .02), t.shade(col, (i + j) % 2 ? 1 : .88)); } };
  for (const s of [1, -1]) { for (const e of [1, -1]) tiles(s > 0 ? 3 : -7.6, s > 0 ? 7.6 : -3, e > 0 ? 3 : -7.6, e > 0 ? 7.6 : -3, 1, n(2, 4, 4), c.wood, 2); tiles(s > 0 ? W + .1 : -7.8, s > 0 ? 7.8 : -W - .1, -3, 3, 3, 3, c.deck, 1); }
  tiles(-3, 3, 3, 7.8, 3, 3, c.deck, 1); tiles(-3, 3, -7.8, -4.3, 3, 2, c.deck, 1); tiles(-W, W, 2.05, 3, 2, 1, c.deck, 1);
}
function stair(k, c, t) {
  const { d, n } = t;
  for (const [x0, y0, z0, x1, y1, z1] of TREADS) { k.box(x0, x1, y1 - .14, y1, z0 - .02, z1, c.hull, { cut: d > 1 ? .02 : 0 }); k.face(front(x0, x1, y0 - .02, y1 - .14, z0 > -.6 && x0 < 0 ? z0 + .04 : z0 + .44), c.hullB); k.face([...front(x0, x1, y0 - .02, y1 - .14, x0 < 0 ? z0 + .02 : z0 + .42)].reverse(), c.hullB); if (d) k.box(x0, x1, y1, y1 + .012, x0 < 0 ? z1 - .09 : z0 + .01, x0 < 0 ? z1 - .03 : z0 + .07, c.trim, { open: ['-y'] }); }
  k.box(-W, W, 2.12, 2.3, -2, -.5, c.hull, { open: ['-z'] }); k.box(-.06, .06, F, TOP, 1.85, 2, c.trim, { open: ['-y'] }); k.pipe([[0, 1.25, 1.9], [0, 3.25, -.5], [0, 3.9, .3]], .05, c.trim, { n: n(4, 5, 7), m: METAL }); for (let i = 0; i < n(2, 4, 8); i++) { const z = 1.7 - 2.2 * i / n(2, 4, 8); k.box(-.03, .03, F + (2 - z) * .8, F + .95 + (2 - z) * .8, z - .03, z + .03, c.trim, { open: ['-y'] }); }
}
function core(k, c, t) {
  const { d, n, all4, glyphs } = t;
  // Lift on the north side, stairs open to the south, and four posts that hold it all up.
  k.box(-W - .1, W + .1, F, TOP, -4.2, -2, c.hull, { open: ['-y'] }); for (const s of [1, -1]) k.box(s > 0 ? W : -W - .1, s > 0 ? W + .1 : -W, F, TOP, -2, 2, c.second, { open: ['-y', '-z'] });
  for (const [x0, y0, z0, x1, y1, z1] of POSTS) { k.box(x0, x1, y0, y1, z0, z1, c.hull, { cut: .05, open: ['-y'] }); if (d) k.box(x0 - .05, x1 + .05, F, F + .25, z0 - .05, z1 + .05, c.trim, { open: ['-y'] }); }
  k.box(-.95, .95, F, 2.75, -4.28, -4.2, c.trim, { open: ['-y', '+z'] }); for (const s of [0, 1]) k.box(s ? .02 : -.8, s ? .8 : -.02, F + .02, 2.6, -4.32, -4.28, c.steel, { m: METAL, open: ['-y', '+z'] }); k.face([...front(-.35, .35, 2.95, 3.2, -4.215)].reverse(), c.cool, { m: GLOW }); k.box(1.15, 1.35, 1.35, 1.65, -4.26, -4.2, c.dark, { open: ['+z'] }); k.face([...front(1.19, 1.31, 1.42, 1.58, -4.265)].reverse(), c.warm, { m: GLOW });
  // Lit band and a notice wall on the two long sides.
  for (const s of [1, -1]) { const X = s * (W + .1), q = (o, y0, y1, z0, z1) => s > 0 ? right(X + s * o, y0, y1, z0, z1) : [...right(X + s * o, y0, y1, z0, z1)].reverse(); k.box(Math.min(X, X + s * .1), Math.max(X, X + s * .1), 3.45, 3.6, -3.9, 1.8, c.warm, { m: GLOW, open: [s > 0 ? '-x' : '+x'] }); k.face(q(.006, F, 1.25, -4.2, 2), c.accent); k.face(q(.012, 1.5, 2.9, -2.6, .8), c.cloth); if (d) for (let i = 0; i < n(0, 5, 9); i++) { const z = -2.4 + i * 3 / n(1, 5, 9), y = 1.65 + (i * 7 % 4) * .22; k.face(q(.02, y, y + .42, z, z + .28), [c.pale, c.trim, c.accent, c.hull][i % 4]); } }
}
function level(k, c, t) { floors(k, c, t); stair(k, c, t); core(k, c, t); t.all4(() => { k.box(-7.9, 7.9, .04, .24, 7.99, 8.06, c.trim, { open: ['-z'] }); }); k.face(below(2.2, 2.4, -.0, -7, 7).map(p => [p[0], .0, p[2]]), c.hullB); }
function base(k, c, t) {
  const { d, n, all4, windows, strip } = t;
  // Street level: same frame on solid ground, arcades in, shop windows round the corners.
  floors(k, c, t, false); stair(k, c, t); core(k, c, t);
  all4(i => {
    for (const s of [1, -1]) { const a = s > 0 ? 2.2 : -7.6, b = s > 0 ? 7.6 : -2.2; k.box(a, b, F, 1, 7.6, 8, c.hull, { open: ['-y'] }); k.box(a, b, 3.1, TOP, 7.6, 8, c.hull); for (let j = 0; j <= n(2, 3, 4); j++) { const x = a + (b - a) * j / n(2, 3, 4); k.box(x - .09, x + .09, 1, 3.1, 7.68, 7.92, c.trim, { open: ['-y', '+y'] }); } k.box(a, b, 1, 1.1, 7.5, 8.15, c.wood, { cut: .02 }); k.box(a + .3, b - .3, 3.3, 3.75, 8, 8.1, [c.accent, c.second, c.trim, c.accent][i], { open: ['-z'] }); t.glyphs(front(a + .5, b - .5, 3.38, 3.66, 8.108), 1, c.pale); }
    k.box(7.6, 8.1, 0, TOP, 7.6, 8.1, c.hullB, { cut: .08, open: ['-y'] }); k.box(-8, 8, 0, .15, 8, 8.6, c.deck, { open: ['-y', '-z'] }); k.box(-2.3, 2.3, 3.1, TOP, 7.6, 8, c.trim); for (const s of [-2.2, 2.2]) k.box(s - .15, s + .15, F, 3.1, 7.6, 8.05, c.trim, { cut: .04, open: ['-y', '+y'] });
    // Canopy over the pavement, and the lamp under it.
    k.loft([[[-7.4, 3.02, 8], [7.4, 3.02, 8], [7.4, 3.16, 8], [-7.4, 3.16, 8]], [[-7.4, 2.9, 9.4], [7.4, 2.9, 9.4], [7.4, 2.98, 9.4], [-7.4, 2.98, 9.4]]], (r, q) => q === 2 ? c.second : c.trim, { crease: 15 }); strip(-1.6, 1.6, 2.86, 2.95, 8.5, 8.7); if (d) for (const x of [-7, -2.4, 2.4, 7]) k.pipe([[x, 3.9, 8], [x, 2.98, 9.3]], .03, c.trim, { n: 4 });
  });
}

// Outside walls. Each side has a way through in the middle for a bridge, a deck or a balcony.
const H = 3.7, sides = (t, k, c, build) => t.all4(i => { for (const s of [1, -1]) build(s > 0 ? 1.7 : -7.6, s > 0 ? 7.6 : -1.7, s, i); });
const SKIN = [0, 1, 2, 3].flatMap(i => [[1.6, 0, 7.55, 8, H, 8], [-8, 0, 7.55, -1.6, H, 8]].map(([a, y0, e, b, y1, f]) => { const r = ([x, z]) => i === 0 ? [x, z] : i === 1 ? [z, -x] : i === 2 ? [-x, -z] : [-z, x], [p, q] = [r([a, e]), r([b, f])]; return [Math.min(p[0], q[0]), y0, Math.min(p[1], q[1]), Math.max(p[0], q[0]), y1, Math.max(p[1], q[1])]; }));
function skinCity(k, c, t) {
  const { d, n, strip } = t;
  // Long windows between pale bands, blinds at every height people leave them.
  sides(t, k, c, (a, b, s, i) => {
    k.box(a, b, 0, .8, 7.62, 8, c.hull, { cut: .04 }); k.box(a, b, 3, H, 7.62, 8, c.hull, { cut: .04 }); k.box(a, b, .8, .9, 7.55, 8.1, c.trim, { cut: .02 }); const m = n(2, 4, 5); for (let j = 0; j <= m; j++) { const x = a + .06 + (b - a - .12) * j / m; k.box(x - .06, x + .06, .9, 3, 7.72, 7.92, c.trim, { open: ['-y', '+y'] }); }
    for (let j = 0; j < m; j++) { const w = (b - a - .12) / m, x = a + .06 + j * w, h = [.25, .9, 0, 1.5, .5, .2][(j * 2 + i * 3 + (s > 0 ? 1 : 0)) % 6]; if (h) k.box(x + .07, x + w - .07, 3 - h, 3, 7.8, 7.83, j % 2 ? c.cloth : c.pale, { open: ['+y'] }); }
    k.face(front(a + .2, b - .2, 3.2, 3.32, 8.012), i % 2 ? c.cool : c.warm, { m: GLOW }); if (d) k.box(a + .5, a + 1.5, .1, .65, 8, 8.32, c.hullB, { cut: .04, open: ['-z'] });
  });
  t.all4(() => { k.box(7.6, 8, 0, H, 7.6, 8, c.hull, { cut: .1 }); k.box(-1.7, 1.7, 2.95, H, 7.62, 8, c.second, { cut: .03 }); for (const x of [-1.66, 1.66]) k.box(x - .08, x + .08, 0, 2.95, 7.6, 8.02, c.trim, { open: ['-y', '+y'] }); });
}
function skinYard(k, c, t) {
  const { d, n } = t;
  // Plate off the slips: corrugated, patched, and piped on the outside where it can be fixed.
  sides(t, k, c, (a, b, s, i) => {
    const m = n(6, 12, 22), x = j => a + (b - a) * j / m, z = j => j % 2 ? 7.98 : 7.84; for (const [y0, y1] of [[0, 1.1], [2.5, H]]) { for (let j = 0; j < m; j++) { k.face([[x(j), y0, z(j)], [x(j + 1), y0, z(j + 1)], [x(j + 1), y1, z(j + 1)], [x(j), y1, z(j)]], (Math.floor(j * 4 / m) + i) % 3 === 1 ? c.second : c.hull, { crease: 10 }); } k.box(a, b, y0, y1, 7.62, 7.84, c.hullB, { open: ['+z'] }); k.box(a, b, y0 ? y0 : y1 - .1, y0 ? y0 + .1 : y1, 7.6, 8, c.trim); }
    for (let j = 0; j <= n(2, 3, 3); j++) { const X = a + .1 + (b - a - .2) * j / n(2, 3, 3); k.box(X - .1, X + .1, 1.1, 2.5, 7.66, 7.96, c.trim, { open: ['-y', '+y'] }); } if (i % 2) k.box(a + .3, a + 2, 1.1, 2.5, 7.74, 7.8, c.cloth, { open: ['-y', '+y'] });
    if (s > 0) { k.pipe([[a + 1.2, .1, 8.12], [a + 1.2, 3.6, 8.12]], .1, i % 2 ? c.accent : c.steel, { n: n(5, 7, 10), m: METAL }); if (d) for (const y of [.7, 2.9]) k.box(a + 1.04, a + 1.36, y, y + .12, 7.95, 8.24, c.trim); }
  });
  t.all4(i => { k.box(7.55, 8, 0, H, 7.55, 8, c.accent, { cut: .06 }); k.box(-1.7, 1.7, 2.95, H, 7.62, 8, c.dark, { cut: .03 }); k.box(-1.2, 1.2, 3.1, 3.3, 8, 8.07, c.warm, { m: GLOW, open: ['-z'] }); for (const x of [-1.66, 1.66]) k.box(x - .08, x + .08, 0, 2.95, 7.6, 8.02, c.accent, { open: ['-y', '+y'] }); });
}
function skinGrove(k, c, t) {
  const { d, n, limb, clump } = t;
  // Lattice and leaves. The wall is mostly shade, and some of it is still growing.
  sides(t, k, c, (a, b, s, i) => {
    k.box(a, b, 0, .7, 7.66, 7.96, c.hull, { cut: .05 }); k.box(a, b, 3.35, H, 7.6, 8, c.wood, { cut: .05 }); k.box(a, b, .7, .82, 7.55, 8.05, c.wood, { cut: .02 }); const m = n(3, 5, 6); for (let j = 0; j < m; j++) for (const e of [1, -1]) { const w = (b - a) / m, x0 = a + j * w, [p, q] = e > 0 ? [x0, x0 + w] : [x0 + w, x0]; k.pipe([[p + (e > 0 ? .05 : -.05), .8, 7.8 + e * .03], [q - (e > 0 ? .05 : -.05), 3.38, 7.8 + e * .03]], .045, e > 0 ? c.wood : c.trim, { n: 4, m: MATTE }); }
    for (let j = 0; j < n(1, 2, 3); j++) { const x = a + .8 + (b - a - 1.6) * j / Math.max(1, n(1, 2, 3) - 1); clump(x, .98 + (j % 2) * .1, 7.86, .36 + t.rnd() * .08, j % 2 ? c.leaf : c.leafB, { sides: [6, 6, 7], rows: [3, 3, 3] }); } if (i % 2) k.box(a + .6, a + 2.1, 1.1, 3.35, 7.7, 7.73, c.cloth, { open: ['+y'] });
  });
  t.all4(i => { limb([[7.8, 0, 7.8], [7.72, 1.9, 7.75], [7.8, H, 7.8]], [.3, .24, .32], c.bark ?? c.wood, { sides: [6, 7, 9] }); k.box(-1.7, 1.7, 3.1, H, 7.62, 7.98, c.wood, { cut: .05 }); k.lathe('y', i % 2 ? 1.1 : -1.1, 7.8, [[2.55, .05], [2.68, .17], [2.9, .17], [3.05, .05]], c.warm, { n: n(5, 7, 11), m: GLOW }); for (const x of [-1.66, 1.66]) k.box(x - .09, x + .09, 0, 3.1, 7.62, 7.98, c.wood, { open: ['-y', '+y'] }); });
}
function skinClay(k, c, t) {
  const { d, n } = t;
  // Thick wall, small windows, a cloth over each. Cool until about four o'clock.
  sides(t, k, c, (a, b, s, i) => {
    const w0 = a + .9, w1 = a + 2, w2 = b - 2, w3 = b - .9; k.box(a, b, 0, 1.2, 7.55, 8, c.hull); k.box(a, b, 2.5, H, 7.55, 8, c.hull); for (const [p, q] of [[a, w0], [w1, w2], [w3, b]]) k.box(p, q, 1.2, 2.5, 7.55, 8, c.hull, { open: ['-y', '+y'] }); for (const [p, q, col] of [[w0, w1, c.accent], [w2, w3, c.second]]) { k.box(p - .08, q + .08, 1.12, 1.2, 7.5, 8.12, c.wood); k.loft([[[p - .1, 2.62, 8], [q + .1, 2.62, 8], [q + .1, 2.68, 8], [p - .1, 2.68, 8]], [[p - .1, 2.28, 8.6], [q + .1, 2.28, 8.6], [q + .1, 2.33, 8.6], [p - .1, 2.33, 8.6]]], i % 2 ? col : c.cloth, { crease: 15 }); if (d) k.box((p + q) / 2 - .03, (p + q) / 2 + .03, 1.2, 2.5, 7.74, 7.8, c.wood, { open: ['-y', '+y'] }); }
    k.box(a, b, 3.1, 3.3, 7.98, 8.06, i % 2 ? c.trim : c.accent, { open: ['-z'] }); for (let j = 0; j < n(2, 5, 8); j++) { const x = a + .4 + (b - a - .8) * (j + .5) / n(2, 5, 8); k.pipe([[x, 2.95, 7.9], [x, 2.95, 8.35]], .07, c.wood, { n: n(4, 5, 7), m: MATTE }); }
  });
  t.all4(() => { k.box(7.5, 8.05, 0, H, 7.5, 8.05, c.hullB, { cut: .16 }); k.box(-1.7, 1.7, 2.9, H, 7.55, 8, c.hull); k.box(-1.5, 1.5, 2.78, 2.92, 7.5, 8.1, c.wood, { cut: .02 }); });
}

function balcony(k, c, t) {
  const { d, n, clump } = t;
  // For a way out that nothing is bolted to yet.
  k.box(-1.7, 1.7, 0, F, 8, 9.6, c.hull, { cut: .04 }); k.face(above(-1.55, 1.55, F + .005, 8, 9.45), c.wood); const rail = (x0, x1, z0, z1) => k.box(x0, x1, 1.3, 1.38, z0, z1, c.wood, { cut: .015 }); rail(-1.7, 1.7, 9.48, 9.6); k.both(() => { rail(1.58, 1.7, 8, 9.48); k.box(1.58, 1.7, F, 1.3, 8, 8.1, c.trim, { open: ['-y', '+y'] }); });
  for (let i = 0; i <= n(4, 8, 14); i++) { const x = -1.64 + 3.28 * i / n(4, 8, 14); k.box(x - .025, x + .025, F, 1.3, 9.51, 9.57, c.trim, { open: ['-y', '+y'] }); } k.both(() => { for (let i = 0; i < n(2, 4, 6); i++) { const z = 8.3 + 1.1 * i / n(2, 4, 6); k.box(1.61, 1.67, F, 1.3, z - .025, z + .025, c.trim, { open: ['-y', '+y'] }); } });
  k.box(-1.5, -.5, F, .75, 9.1, 9.44, c.accent, { cut: .03, open: ['-y'] }); clump(-1, 1, 9.26, .36, c.leaf, { sides: [6, 7, 9], rows: [3, 4, 5] }); k.pipe([[-1.64, 2.6, 8.05], [0, 2.3, 8.6], [1.64, 2.6, 8.05]], .012, c.dark, { n: 3, m: MATTE }); k.both(s => k.pipe([[1.2, .02, 8], [1.2, .02, 9.4]], .02, c.trim, { n: 4, m: MATTE }));
  k.face(front(-.5, .5, .08, .2, 9.606), c.warm, { m: GLOW });
}

function bridge(k, c, t) {
  const { d, n, clump } = t, L = 6;
  // Street in the air, 12 m. Shallow bow below, benches, and a roof somebody added later.
  const arch = z => .5 * (Math.abs(z) / L) ** 2 * 0; for (const x of [-1.5, 1.5]) k.loft([-L, 0, L].map(z => [[x + .12, z ? .32 : 0, z], [x + .12, .6, z], [x - .12, .6, z], [x - .12, z ? .32 : 0, z]]), c.trim, { crease: 15 }); k.box(-1.8, 1.8, .6, .9, -L, L, c.hull, { cut: .03 }); for (let i = 0; i < n(3, 6, 8); i++) { const e = 2 * L / n(3, 6, 8); k.face(above(-1.55, 1.55, .905, -L + i * e + .03, -L + (i + 1) * e - .03), t.shade(c.deck, i % 2 ? 1 : .86)); }
  k.both(s => { k.box(1.68, 1.8, .9, 1.35, -L, L, c.second, { open: ['-y'] }); k.box(1.64, 1.84, 1.95, 2.03, -L, L, c.wood, { cut: .015 }); for (let i = 0; i <= n(4, 8, 12); i++) { const z = -L + .06 + (2 * L - .12) * i / n(4, 8, 12); k.box(1.71, 1.77, 1.35, 1.95, z - .03, z + .03, c.trim, { open: ['-y', '+y'] }); } for (const z of [-5.9, -2, 2, 5.9]) k.loft([rect(.07, .07, .9, 1.74, z), rect(.07, .07, 3.2, 1.74, z), rect(.07, .07, 3.75, 1.2, z)], c.trim, { flip: false }); k.loft([-L, L].map(z => [[1.95, 3.28, z], [1, 3.9, z], [1, 3.82, z], [1.95, 3.2, z]]), s > 0 ? c.cloth : c.second, { crease: 15 }); k.box(1.2, 1.64, 1.25, 1.33, s > 0 ? -1.5 : .2, s > 0 ? .2 : 1.9, c.wood, { cut: .02 }); k.box(1.25, 1.6, .9, 1.25, s > 0 ? -1.3 : .4, s > 0 ? 0 : 1.7, c.hullB, { open: ['-y'] }); });
  for (const z of [-5.9, -2, 2, 5.9]) k.box(-1.25, 1.25, 3.72, 3.84, z - .06, z + .06, c.trim); k.box(-.08, .08, 3.62, 3.72, -5.6, 5.6, c.warm, { m: GLOW }); for (const [x, z] of [[1.42, 3.8], [-1.42, -3.9]]) { k.box(x - .22, x + .22, .9, 1.4, z - .8, z + .8, c.accent, { cut: .04, open: ['-y'] }); for (const q of n([0], [-.4, .4], [-.5, 0, .5])) clump(x, 1.62, z + q, .34, q > 0 ? c.leafB : c.leaf, { sides: [6, 7, 9], rows: [3, 4, 5] }); }
}

function square(k, c, t) {
  const { d, n, clump, limb, tone } = t;
  // Hanging square, 12 m each way: a tree, somewhere to sit, and lights somebody strings every night.
  for (const z of [-4.5, 0, 4.5]) { k.pipe([[-6, .5, z], [-3, .08, z], [3, .08, z], [6, .5, z]], .08, c.steel, { n: n(4, 6, 9), m: METAL }); for (const x of n([-3, 3], [-4.5, -1.5, 1.5, 4.5], [-5, -3, -1, 1, 3, 5])) k.pipe([[x, .12, z], [x + .9 * Math.sign(-x), .8, z]], .05, c.trim, { n: 4 }); } k.box(-6, 6, .8, 1.1, -6, 6, c.hull, { cut: .03 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q = n(1, 2, 2); for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) { const w = 2.9 / q, x = -5.8 + i * 2.9 + a * w, z = -5.8 + j * 2.9 + b * w; k.face(above(x + .03, x + w - .03, 1.105, z + .03, z + w - .03), tone((i + j + a + b) % 2 ? c.deck : c.hullB, .08)); } }
  for (const s of [1, -1]) { const z = s * 5.9; k.box(-6, 6, 1.1, 1.4, z - .1, z + .1, c.second, { open: ['-y'] }); k.box(-6, 6, 2.1, 2.18, z - .11, z + .11, c.wood, { cut: .015 }); for (let i = 0; i <= n(6, 14, 22); i++) { const x = -5.94 + 11.88 * i / n(6, 14, 22); k.box(x - .03, x + .03, 1.4, 2.1, z - .03, z + .03, c.trim, { open: ['-y', '+y'] }); } for (const x of [-5.7, 5.7]) k.pipe([[x, 1.1, z], [x, 4.9, z]], .07, c.trim, { n: n(4, 6, 9), m: MATTE }); }
  // Tree in a round bench.
  k.lathe('y', 0, 0, [[1.1, 1.7], [1.5, 1.7], [1.55, 1.75], [1.58, 1.3]], i => i > 1 ? c.wood : c.hullB, { n: n(8, 12, 20), crease: 30 }); k.lathe('y', 0, 0, [[1.55, 1.3], [1.75, 1.2]], c.leafB, { n: n(8, 12, 20) }); limb([[0, 1.6, 0], [.15, 2.8, .1], [-.1, 4, 0]], [.26, .2, .14], c.wood, { sides: [5, 7, 11] }); for (const [x, y, z, r] of [[0, 4.5, 0, 1.5], [1, 4.1, .6, .9], [-.9, 4.2, -.6, 1]]) clump(x, y, z, r, x ? c.leafB : c.leaf);
  for (const [x, z] of [[-4, -3.6], [4, 3.6]]) { k.box(x - 1.1, x + 1.1, 1.5, 1.6, z - .22, z + .22, c.wood, { cut: .02 }); k.box(x - .9, x + .9, 1.1, 1.5, z - .15, z + .15, c.hullB, { open: ['-y'] }); } for (const [x, z] of [[-4, 3.6], [4, -3.6]]) { k.lathe('y', x, z, [[1.1, .3], [1.15, .07], [1.8, .07], [1.84, .55], [1.9, .55]], c.trim, { n: n(7, 10, 16) }); for (const q of [0, 2.1, 4.2]) k.lathe('y', x + Math.cos(q) * .95, z + Math.sin(q) * .95, [[1.1, .2], [1.5, .22], [1.55, .2]], c.accent, { n: n(6, 8, 12) }); }
  for (const s of [1, -1]) { const pts = Array.from({ length: n(4, 7, 9) + 1 }, (_, i) => { const u = i / n(4, 7, 9); return [-5.7 + 11.4 * u, 4.85 - 1.0 * Math.sin(Math.PI * u), s * (5.9 - 11.8 * u)]; }); k.pipe(pts, .012, c.dark, { n: 3, m: MATTE }); pts.slice(1, -1).forEach(p => k.lathe('y', p[0], p[2], [[p[1] - .2, .03], [p[1] - .12, .1], [p[1] - .02, .05]], c.warm, { n: n(4, 6, 8), m: GLOW })); }
}

function roof(k, c, t) {
  const { d, n, all4, clump, steps } = t;
  // Where the washing, the water and the beans are.
  k.box(-8, 8, 0, F, -8, -2, c.hullB); k.box(-8, 8, 0, F, 2, 8, c.hullB); for (const s of [1, -1]) k.box(s > 0 ? W : -8, s > 0 ? 8 : -W, 0, F, -2, 2, c.hullB, { open: ['-z', '+z'] }); const Y = F + .005; for (const [x0, x1, z0, z1] of [[-7.5, 7.5, 2.1, 7.5], [W + .2, 7.5, -7.5, 2], [-7.5, -W - .2, -7.5, 2]]) { const nx = n(2, 4, 5), nz = n(2, 4, 5); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.face(above(x0 + (x1 - x0) * i / nx + .03, x0 + (x1 - x0) * (i + 1) / nx - .03, Y, z0 + (z1 - z0) * j / nz + .03, z0 + (z1 - z0) * (j + 1) / nz - .03), t.shade(c.deck, (i + j) % 2 ? 1 : .9)); }
  all4(() => { k.box(-8, 7.6, F, 1.25, 7.6, 8, c.hull, { open: ['-y'] }); k.box(-8.05, 7.55, 1.25, 1.36, 7.55, 8.05, c.trim, { cut: .02 }); });
  for (const s of [1, -1]) k.box(s > 0 ? W : -W - .1, s > 0 ? W + .1 : -W, F, 2.9, -2, 2, c.hull, { open: ['-y'] }); k.box(-W - .1, W + .1, F, 3.6, -4.2, -2, c.hull, { open: ['-y'] }); k.box(-W - .3, W + .3, 2.9, 3.05, -2, 2.5, c.trim, { cut: .03, open: ['-z'] }); k.box(-W, -.06, F, 1.3, 1.9, 2, c.second, { open: ['-y'] }); k.box(-W, -.06, 1.3, 1.38, 1.86, 2.04, c.wood, { open: ['-x'] }); k.box(-.9, .9, 2.62, 2.78, 2.5, 2.56, c.warm, { m: GLOW, open: ['-z'] });
  k.lathe('y', 0, -3.1, [[3.6, 1.1], [3.7, 1.25], [5.4, 1.25], [5.9, .3]], i => i === 2 ? c.second : c.trim, { n: n(8, 12, 20), crease: 40 }); for (const y of [4.1, 5]) k.lathe('y', 0, -3.1, [[y, 1.29], [y + .08, 1.29]], c.trim, { n: n(8, 12, 20), m: METAL }); k.pipe([[1.2, 4, -3.1], [2.2, 4, -3.1], [2.2, .3, -3.1]], .07, c.steel, { n: n(4, 6, 9), m: METAL });
  // Beds of beans, one table, washing, an aerial.
  for (const [x, z] of [[5.4, -6.2], [5.4, -4.2], [-5.4, -6.2]]) { k.box(x - 1.6, x + 1.6, F, .75, z - .5, z + .5, c.wood, { cut: .03, open: ['-y'] }); k.face(above(x - 1.5, x + 1.5, .76, z - .42, z + .42), t.shade(c.wood, .45)); for (let i = 0; i < n(2, 4, 5); i++) clump(x - 1.25 + 2.5 * i / (n(2, 4, 5) - 1), 1, z, .36, i % 2 ? c.leaf : c.leafB, { sides: [6, 6, 8], rows: [3, 3, 4] }); }
  for (const x of [-6.8, -2.8]) k.pipe([[x, F, 4.5], [x, 2.5, 4.5]], .05, c.trim, { n: 5, m: MATTE }); k.pipe([[-6.8, 2.45, 4.5], [-4.8, 2.3, 4.5], [-2.8, 2.45, 4.5]], .015, c.dark, { n: 3, m: MATTE }); [[c.cloth, 1.1], [c.accent, .8], [c.pale, 1.3], [c.second, .9]].forEach(([col, h], i) => k.box(-6.4 + i * .9, -5.7 + i * .9, 2.34 - h, 2.34, 4.48, 4.5, col));
  k.lathe('y', 5, 4.8, [[F, .5], [.36, .08], [1.02, .08], [1.05, .8], [1.12, .8]], c.wood, { n: n(7, 12, 18) }); for (let i = 0; i < 4; i++) { const a = Math.PI / 2 * i + .5; k.lathe('y', 5 + Math.cos(a) * 1.25, 4.8 + Math.sin(a) * 1.25, [[F, .2], [.72, .22], [.77, .2]], c.accent, { n: n(5, 8, 12) }); } k.pipe([[5, 1.1, 4.8], [5, 2.7, 4.8]], .04, c.trim, { n: 5, m: MATTE }); k.lathe('y', 5, 4.8, [[2.45, 1.7], [2.95, .05]], (r, i) => i % 2 ? c.cloth : c.accent, { n: 8, caps: [true, false] });
  k.pipe([[-6.9, F, -3], [-6.9, 7.5, -3]], .06, c.trim, { n: 5, m: MATTE }); for (const y of [5.6, 6.4, 7.1]) k.pipe([[-7.5 + (y - 5.6) * .2, y, -3], [-6.3 - (y - 5.6) * .2, y, -3]], .03, c.trim, { n: 4, m: MATTE }); k.lathe('y', -6.9, -3, [[7.4, .05], [7.6, .12], [7.75, .04]], c.port, { n: 6, m: GLOW });
}

function far(k, c, t) {
  const { d, n, windows, all4 } = t;
  // The rest of the city, for the horizon: five towers that hold on to each other.
  const T = [[0, 0, 7, 64], [-17, 4, 6, 46], [16, -6, 6.5, 52], [6, 17, 5, 34], [-10, -15, 5.5, 40]]; T.forEach(([x, z, w, h], i) => { k.box(x - w, x + w, 0, h, z - w, z + w, i % 2 ? c.hullB : c.hull, { open: ['-y'] }); k.box(x - w - .5, x + w + .5, h - 1.2, h, z - w - .5, z + w + .5, c.trim); k.box(x - w * .5, x + w * .5, h, h + 5, z - w * .5, z + w * .5, c.second, { open: ['-y'] }); k.within(p => [p[0] + x, p[1], p[2] + z], () => all4(() => { const nx = n(4, 5, 6), ny = Math.round(h / n(7, 5.5, 4.5)); for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { const u = (2 * w - 1.2) / nx, v = (h - 5) / ny, lit = t.rnd() < .6; k.face(front(-w + .6 + a * u + .15, -w + .6 + (a + 1) * u - .15, 3 + b * v + v * .25, 3 + (b + 1) * v - v * .2, w + .12), lit ? t.shade(c.warm, .6 + t.rnd() * .5) : c.glass, { m: lit ? GLOW : METAL }); } })); });
  for (const [x0, x1, y, z] of [[-11, -7, 30, 2], [7, 9.5, 38, -3], [7, 9.5, 20, -3]]) { k.box(x0, x1, y, y + 3, z - 1.6, z + 1.6, c.trim, { open: ['-x', '+x'] }); k.face(front(x0, x1, y + 1, y + 2.1, z + 1.61), c.warm, { m: GLOW }); } k.box(3, 9, 24, 27, 7, 12, c.trim, { open: ['-z', '+z'] }); k.box(-9, -6, 18, 21, -9.5, -7, c.trim, { open: ['-z', '+z'] }); k.pipe([[0, 69, 0], [0, 76, 0]], .3, c.trim, { n: 5 }); k.lathe('y', 0, 0, [[75.6, .2], [76.4, .5], [77, .1]], c.port, { n: 6, m: GLOW });
}

// Rooms. Each fills one corner of a level, 4.5 m square, x and z 3 to 7.5; turn it
// about the tower's middle for the other three. `posts` are where its people stand.
function walls(k, c, t, style, col = c.hull) {
  const { d, n } = t; k.face(above(3.4, 7.45, .006, 3.4, 7.45), t.shade(style === 'counter' ? c.deck : c.wood, 1.12));
  // Aisle sides are x = 3 and z = 3. The door is on the x = 3 side.
  if (style === 'counter') return;
  const side = (a, b, y0, y1, o = {}) => k.box(3, 3.12, y0, y1, a, b, col, o), back = (a, b, y0, y1, o = {}) => k.box(a, b, y0, y1, 3, 3.12, col, o);
  side(3.35, 4.4, 0, 3.5, { open: ['-y'] }); side(6, 7.5, 0, 3.5, { open: ['-y'] }); side(4.4, 6, 2.5, 3.5); for (const z of [4.4, 6]) k.box(2.97, 3.15, 0, 2.5, z - .05, z + .05, c.trim, { open: ['-y'] });
  if (style === 'glass') { back(3.35, 7.5, 0, .8, { open: ['-y'] }); back(3.35, 7.5, 2.6, 3.5); for (let i = 0; i <= n(2, 4, 5); i++) { const x = 3.4 + 4.05 * i / n(2, 4, 5); k.box(x - .04, x + .04, .8, 2.6, 3.02, 3.1, c.trim, { open: ['-y', '+y'] }); } } else { back(3.35, 7.5, 0, 3.5, { open: ['-y'] }); k.box(4.4, 6.4, 1.3, 2.4, 2.96, 3, c.trim, { open: ['+z'] }); k.face([...front(4.5, 6.3, 1.4, 2.3, 2.955)].reverse(), t.shade(c.warm, .8), { m: GLOW }); }
}
const WALLS = [[3, 0, 3.35, 3.12, 3.5, 4.4], [3, 0, 6, 3.12, 3.5, 7.5], [3, 2.5, 4.4, 3.12, 3.5, 6], [3.35, 0, 3, 7.5, 3.5, 3.12]];
const shade = (k, c, t, x, z, y = 2.6) => { k.pipe([[x, 3.48, z], [x, y + .2, z]], .015, c.dark, { n: 3, m: MATTE }); k.lathe('y', x, z, [[y, .3], [y + .24, .07]], c.trim, { n: t.n(6, 9, 14), caps: [false, true] }); k.lathe('y', x, z, [[y + .02, .2], [y + .1, .12]], c.warm, { n: t.n(5, 8, 12), m: GLOW }); };
const table = (k, c, t, x, z, w, e, h = .76, col = c.wood) => { k.box(x - w, x + w, h - .07, h, z - e, z + e, col, { cut: .015 }); for (const sx of [1, -1]) for (const sz of [1, -1]) { const X = x + sx * (w - .08), Z = z + sz * (e - .08); k.box(X - .035, X + .035, 0, h - .07, Z - .035, Z + .035, c.trim, { open: ['-y', '+y'] }); } };
const stool = (k, c, t, x, z, col = c.accent, h = .46) => k.lathe('y', x, z, [[0, .17], [h - .06, .15], [h - .05, .2], [h, .2]], col, { n: t.n(5, 8, 12) });
// Shelf of things against the far x wall (x1) or far z wall.
const shelf = (k, c, t, x0, x1, z0, z1, h, rows, tones, glow = false) => { k.box(x0, x1, 0, h, z1 - .04, z1, c.hullB, { open: ['-y'] }); for (const x of [x0, x1]) k.box(x - .03, x + .03, 0, h, z0, z1, c.wood, { open: ['-y'] }); for (let j = 0; j <= rows; j++) { const y = .1 + (h - .14) * j / rows; k.box(x0, x1, y, y + .04, z0, z1, c.wood, { open: ['+z', '-x', '+x'] }); if (j === rows) continue; const m = t.n(3, 6, 9), w = (x1 - x0 - .1) / m; for (let i = 0; i < m; i++) { const q = t.rnd(), g = Math.min(.9, .45 + q * .5) * (h - .2) / rows; if (q > .12) k.box(x0 + .05 + i * w + .02, x0 + .05 + (i + .55 + q * .4) * w, y + .04, y + .04 + g, z0 + .08, z1 - .1, t.tone(tones[(i + j * 2) % tones.length], .12), { open: ['-y', '+z'] }); } } };

function home(k, c, t) {
  const { d, n } = t; walls(k, c, t, 'wall', c.hull);
  // One family, one room, and a bunk that used to be for guests.
  k.box(5.4, 7.45, .25, .5, 6.3, 7.45, c.wood, { cut: .02 }); k.box(5.45, 7.4, .5, .68, 6.35, 7.4, c.pale, { cut: .05, open: ['-y'] }); k.box(5.45, 6.8, .66, .74, 6.3, 7.4, c.accent, { cut: .03, open: ['-y'] }); k.box(6.9, 7.35, .68, .82, 6.5, 7.25, c.pale, { cut: .05, open: ['-y'] }); k.box(5.4, 7.45, 1.75, 1.95, 6.3, 7.45, c.wood, { cut: .02 }); k.box(5.45, 7.4, 1.95, 2.1, 6.35, 7.4, c.second, { cut: .05, open: ['-y'] }); for (const z of [6.34, 7.4]) k.box(5.4, 5.5, 0, 2.5, z - .05, z + .05, c.wood, { open: ['-y'] }); k.box(7.36, 7.45, 0, 2.5, 6.3, 6.4, c.wood, { open: ['-y'] }); for (let i = 0; i < 4; i++) k.box(5.36, 5.42, .5 + i * .38, .56 + i * .38, 6.4, 6.9, c.trim);
  // Kitchen along x = 7.5.
  k.box(6.9, 7.45, 0, .88, 3.3, 5.6, c.second, { open: ['-y'] }); k.box(6.84, 7.47, .88, .94, 3.25, 5.65, c.wood, { cut: .012 }); k.lathe('y', 7.15, 3.8, [[.94, .16], [1.12, .18], [1.13, .14]], c.steel, { n: n(6, 9, 14), m: METAL }); k.box(6.95, 7.4, .945, .96, 3.55, 4.05, c.dark, { open: ['-y'] }); k.box(7.1, 7.45, 1.7, 1.75, 3.4, 5.5, c.wood); for (let i = 0; i < n(3, 5, 8); i++) { const z = 3.55 + 1.8 * i / n(3, 5, 8); k.lathe('y', 7.28, z, [[1.75, .07], [1.9 + (i % 3) * .06, .08], [1.96 + (i % 3) * .06, .04]], [c.accent, c.pale, c.cloth, c.leaf][i % 4], { n: n(5, 7, 10) }); } k.face([...right(6.89, .15, .75, 3.5, 4.2)].reverse(), c.trim); k.face([...right(6.89, .15, .75, 4.4, 5.4)].reverse(), c.hullB);
  table(k, c, t, 5, 4.5, .55, .4); for (const [x, z] of [[4.2, 4.5], [5.8, 4.5]]) stool(k, c, t, x, z); k.face(above(3.9, 6.1, .012, 3.7, 5.4), c.cloth); k.face(above(4.1, 5.9, .017, 3.9, 5.2), c.accent); shade(k, c, t, 5, 4.5, 2.1); k.lathe('y', 4.85, 4.4, [[.76, .05], [.84, .06]], c.pale, { n: n(5, 7, 10) }); if (d) k.lathe('y', 5.2, 4.6, [[.76, .05], [.84, .06]], c.accent, { n: 7 }); shelf(k, c, t, 3.3, 4.7, 7.15, 7.45, 1.9, 3, [c.accent, c.cloth, c.second, c.pale]);
}
function market(k, c, t) {
  const { d, n, goods } = t; walls(k, c, t, 'counter');
  // Counter on both aisles. Prices are on the cards and then there is the real price.
  for (const [x0, x1, z0, z1] of [[3.05, 3.7, 3.4, 6], [3.4, 7.4, 3.05, 3.7]]) { k.box(x0, x1, 0, .9, z0, z1, c.second, { open: ['-y'] }); k.box(x0 - .05, x1 + .05, .9, .96, z0 - .05, z1 + .05, c.wood, { cut: .012 }); } for (let i = 0; i < 6; i++) { const q = i < 2, x = q ? 3.38 : 4.1 + (i - 2) * .9, z = q ? 4.2 + i * 1.1 : 3.38, w = q ? .25 : .36, e = q ? .42 : .25; k.box(x - w, x + w, .96, 1.1, z - e, z + e, c.wood, { open: ['-y', '+y'] }); k.face(above(x - w, x + w, 1.03, z - e, z + e), c.dark); const m = n(2, 3, 4); for (let a = 0; a < m; a++) for (let b = 0; b < 2; b++) k.lathe('y', x + (q ? (b - .5) * .2 : (a - (m - 1) / 2) * .66 / m), z + (q ? (a - (m - 1) / 2) * .78 / m : (b - .5) * .2), [[1.03, .05], [1.11, .09], [1.19, .03]], t.tone([c.accent, c.leaf, c.trim, c.cloth, c.leafB, c.second][i], .2), { n: n(4, 5, 7) }); }
  shelf(k, c, t, 3.6, 7.3, 7.05, 7.45, 2.2, 3, [c.accent, c.second, c.trim, c.cloth, c.leafB]); k.box(6.7, 7.4, 0, .6, 4.4, 5.1, c.wood, { cut: .03, open: ['-y'] }); k.box(6.75, 7.35, .6, 1.1, 4.5, 5.05, c.cloth, { cut: .12, open: ['-y'] }); k.box(6.6, 7.4, 0, .55, 5.4, 6.2, c.hullB, { cut: .03, open: ['-y'] });
  for (const [x, z] of [[3.1, 6], [7.4, 3.1]]) k.pipe([[x, .96, z], [x, 2.7, z]], .035, c.trim, { n: 5, m: MATTE }); const m = n(5, 9, 14); for (let i = 0; i < m; i++) { const a = 3.05 + 4.4 * i / m, b = 3.05 + 4.4 * (i + 1) / m; k.face([[a, 2.5, 2.75], [b, 2.5, 2.75], [b, 2.8, 3.9], [a, 2.8, 3.9]].reverse(), i % 2 ? c.cloth : c.accent); k.face([[a, 2.48, 2.75], [b, 2.48, 2.75], [b, 2.78, 3.9], [a, 2.78, 3.9]], i % 2 ? c.cloth : c.accent); } shade(k, c, t, 5.2, 5.2); t.strip(4, 7, 2.3, 2.36, 7, 7.04);
}
function canteen(k, c, t) {
  const { d, n } = t; walls(k, c, t, 'counter');
  // Eight stools, one cook, no menu after nine.
  for (const [x0, x1, z0, z1] of [[3.5, 4.05, 3.5, 6.2], [4.05, 7.4, 3.5, 4.05]]) { k.box(x0, x1, 0, 1, z0, z1, c.accent, { open: ['-y'] }); k.box(x0 - .12, x1 + .05, 1, 1.07, z0 - .12, z1 + .05, c.wood, { cut: .012 }); } for (let i = 0; i < 3; i++) stool(k, c, t, 3.16, 4.2 + i * .75, c.second, .7); for (let i = 0; i < 4; i++) stool(k, c, t, 4.4 + i * .8, 3.14, c.second, .7);
  for (let i = 0; i < n(3, 5, 7); i++) { const q = i % 2, x = q ? 3.72 : 4.6 + i * .42, z = q ? 4.3 + i * .25 : 3.75; k.lathe('y', x, z, [[1.07, .06], [1.14, .13], [1.15, .11]], i % 3 ? c.pale : c.cloth, { n: n(6, 8, 12) }); }
  // Range and hood along the back.
  k.box(4.2, 7.2, 0, .9, 6.75, 7.45, c.steel, { m: METAL, open: ['-y'] }); k.box(4.15, 7.25, .9, .95, 6.7, 7.47, c.dark, { cut: .01 }); for (const [x, r, h] of [[4.8, .26, .34], [5.6, .2, .5], [6.5, .3, .22]]) { k.lathe('y', x, 7.08, [[.95, r], [.95 + h, r], [.96 + h, r * .85]], x > 6 ? c.dark : c.trim, { n: n(7, 10, 16), m: METAL }); k.face([...front(x - .3, x + .3, .3, .45, 6.745)].reverse(), c.accent, { m: GLOW }); } k.loft([rect(1.6, .45, 2.2, 5.7, 7), rect(.5, .25, 2.9, 5.7, 7.15), rect(.5, .25, 3.48, 5.7, 7.15)], c.steel, { flip: false, m: METAL }); k.box(6.9, 7.42, 0, 1.95, 4.5, 5.9, c.hullB, { cut: .03, open: ['-y'] }); k.face([...right(6.89, .2, 1.8, 4.6, 5.15)].reverse(), c.hull); k.face([...right(6.89, .2, 1.8, 5.25, 5.8)].reverse(), c.hull);
  k.box(4.2, 7.3, 2.55, 3.1, 3.5, 3.58, c.dark, { cut: .02 }); t.glyphs([...front(4.4, 7.1, 2.66, 3, 3.494)].reverse(), n(1, 2, 2), c.pale); for (const x of [4.6, 6.9]) k.box(x - .02, x + .02, 3.1, 3.5, 3.52, 3.56, c.trim, { open: ['-y'] }); shade(k, c, t, 3.78, 4.9, 2.2); shade(k, c, t, 5.7, 3.78, 2); for (let i = 0; i < n(2, 4, 6); i++) k.pipe([[6.9 - i * .12, 2.15, 6.6], [6.9 - i * .12, 1.8, 6.6]], .03, [c.accent, c.leaf, c.trim][i % 3], { n: 4, m: MATTE });
}
function workshop(k, c, t) {
  const { d, n } = t; walls(k, c, t, 'glass', c.second);
  // Anything that stops working in the building ends up here, including people.
  table(k, c, t, 5.6, 7.05, 1.8, .38, .9); k.box(4, 7.3, 1.35, 2.5, 7.4, 7.46, c.hullB); for (let i = 0; i < n(4, 8, 13); i++) { const x = 4.2 + 2.9 * i / n(4, 8, 13), h = .2 + (i * 5 % 4) * .1; k.box(x, x + .06, 2.3 - h, 2.3, 7.35, 7.4, i % 3 ? c.steel : c.accent, { m: METAL }); k.box(x - .02, x + .08, 2.2 - h, 2.32 - h, 7.34, 7.4, c.wood, { open: ['+z'] }); } k.box(4.3, 4.7, .9, 1.1, 6.85, 7.2, c.steel, { m: METAL, cut: .03 }); k.box(5.2, 6.1, .9, 1.25, 6.85, 7.25, c.accent, { cut: .05 }); k.face([...front(5.3, 5.7, 1, 1.15, 6.845)].reverse(), c.cool, { m: GLOW });
  // Engine on a stand, half of it honest.
  k.box(5.1, 6.5, .1, .2, 4.3, 5.5, c.trim); for (const [x, z] of [[5.2, 4.4], [6.4, 4.4], [5.2, 5.4], [6.4, 5.4]]) k.box(x - .05, x + .05, 0, .7, z - .05, z + .05, c.trim, { open: ['-y'] }); k.lathe('x', 1.05, 4.9, [[5, .3], [5.15, .45], [5.9, .45], [6.1, .55], [6.6, .5], [6.6, .38]], i => i === 1 ? c.hull : i === 3 ? c.dark : c.steel, { n: n(8, 12, 18), m: METAL }); k.lathe('x', 1.05, 4.9, [[6.55, .36], [6.58, .3]], c.warm, { n: n(8, 10, 14), m: GLOW }); for (const a of n([0, 2], [0, 1.5, 3, 4.5], [0, 1, 2, 3, 4, 5])) k.pipe([[5.2, 1.05 + Math.sin(a) * .46, 4.9 + Math.cos(a) * .46], [5.95, 1.05 + Math.sin(a) * .5, 4.9 + Math.cos(a) * .5]], .045, a % 2 ? c.accent : c.trim, { n: n(4, 5, 7), m: METAL });
  k.within(p => [p[2], p[1], p[0]], () => shelf(k, c, t, 3.4, 6.4, 7.08, 7.45, 2, 3, [c.trim, c.accent, c.steel, c.hullB])); k.box(3.3, 4, 0, .8, 6.9, 7.4, c.accent, { cut: .03, open: ['-y'] }); if (d) for (const y of [.15, .4, .62]) k.box(3.4, 3.9, y, y + .03, 6.86, 6.9, c.trim, { open: ['+z'] }); shade(k, c, t, 5.7, 5.8, 2.5); shade(k, c, t, 4.4, 6.5, 2.3); k.face(above(4.7, 6.9, .012, 4, 5.8), t.shade(c.dark, 1.3));
}
function clinic(k, c, t) {
  const { d, n } = t; walls(k, c, t, 'glass', c.pale);
  // Two cots and a curtain. The kettle is for the relatives.
  for (const x of [4.6, 6.6]) { k.box(x - .45, x + .45, .4, .5, 5.5, 7.35, c.trim, { cut: .02 }); for (const a of [-.4, .4]) for (const z of [5.6, 7.25]) k.box(x + a - .03, x + a + .03, 0, .4, z - .03, z + .03, c.trim, { open: ['-y', '+y'] }); k.box(x - .43, x + .43, .5, .64, 5.52, 7.33, c.pale, { cut: .05, open: ['-y'] }); k.box(x - .45, x + .45, .62, .7, 5.5, 6.7, c.cool, { cut: .03, open: ['-y'] }); k.box(x - .3, x + .3, .64, .78, 6.85, 7.25, c.pale, { cut: .06, open: ['-y'] }); k.box(x - .45, x + .45, .5, 1.05, 7.35, 7.42, c.second, { cut: .02 }); k.box(x - .4, x + .4, 1.5, 1.95, 7.4, 7.46, c.dark, { cut: .02 }); k.face([...front(x - .34, x + .34, 1.56, 1.89, 7.394)].reverse(), x > 5 ? c.cool : c.starboard, { m: GLOW }); }
  k.pipe([[5.6, 2.35, 5.3], [5.6, 2.35, 7.4]], .02, c.steel, { n: 4, m: METAL }); const m = n(5, 9, 15); for (let i = 0; i < m; i++) { const a = 5.4 + 1.9 * i / m, b = 5.4 + 1.9 * (i + 1) / m, x = 5.6 + (i % 2 ? .05 : -.05), y = 5.6 + (i % 2 ? -.05 : .05), f = [[x, .4, b], [y, .4, a], [y, 2.33, a], [x, 2.33, b]]; k.face(f, c.cloth, { crease: 60 }); k.face(f.map(p => [p[0] - .02, p[1], p[2]]).reverse(), c.cloth, { crease: 60 }); }
  k.box(6.9, 7.45, 0, .9, 3.3, 5, c.hull, { open: ['-y'] }); k.box(6.85, 7.47, .9, .95, 3.25, 5.05, c.steel, { m: METAL }); k.box(7.15, 7.45, 1.45, 2.3, 3.4, 4.9, c.hull, { cut: .02 }); k.face([...right(7.145, 1.52, 2.23, 3.5, 4.1)].reverse(), c.glass, { m: METAL }); k.face([...right(7.145, 1.52, 2.23, 4.2, 4.8)].reverse(), c.glass, { m: METAL }); k.lathe('y', 7.15, 4.5, [[.95, .1], [1.15, .11], [1.2, .05]], c.accent, { n: n(6, 9, 14) }); table(k, c, t, 5, 4, .55, .32); k.box(4.8, 5.1, .76, .79, 3.85, 4.1, c.pale, { open: ['-y'] }); stool(k, c, t, 5, 4.7, c.second); shade(k, c, t, 5.2, 4.4, 2.5); t.strip(3.6, 7.2, 3.4, 3.46, 6.3, 6.45, c.pale); k.box(3.2, 3.26, 2, 2.5, 6.5, 7, c.accent); 
}
function classroom(k, c, t) {
  const { d, n } = t; walls(k, c, t, 'glass', c.hull);
  // Six desks. Ages five to sixty-eight.
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const x = 4.3 + j * 1.15, z = 5.3 + i * 1.15; table(k, c, t, x, z, .42, .26, .66); stool(k, c, t, x, z + .5, j % 2 ? c.second : c.accent, .4); if (d || (i + j) % 2) k.box(x - .15, x + .1, .66, .69, z - .12, z + .1, [c.pale, c.cloth, c.cool][(i + j) % 3], { open: ['-y'] }); }
  k.box(4.1, 6.9, 1, 2.3, 3.14, 3.2, c.wood); k.face(front(4.2, 6.8, 1.1, 2.2, 3.205), t.shade(c.leaf, .55)); t.glyphs(front(4.4, 5.6, 1.5, 2.1, 3.212), n(2, 3, 4), c.pale); k.lathe('z', 6.2, 1.65, [[3.206, .35], [3.214, .34]], c.cool, { n: n(8, 12, 20), caps: [false, true] });
  k.within(p => [p[2], p[1], p[0]], () => shelf(k, c, t, 3.3, 5, 7.1, 7.45, 1.1, 2, [c.accent, c.second, c.leafB, c.cloth])); k.lathe('y', 7.28, 4.2, [[1.1, .1], [1.14, .03], [1.2, .03]], c.trim, { n: 6 }); k.lathe('y', 7.28, 4.2, [[1.2, .03], [1.28, .14], [1.38, .17], [1.48, .14], [1.55, .03]], i => i % 2 ? c.cool : c.leaf, { n: n(6, 10, 16) }); for (const [x, z] of [[4.4, 5.6], [6.5, 5.6]]) shade(k, c, t, x, z, 2.5);
  for (let i = 0; i < n(3, 5, 8); i++) { const x = 3.7 + 3.4 * i / n(3, 5, 8); k.box(x, x + .34, 1.5 + (i % 2) * .15, 1.95 + (i % 2) * .15, 7.44, 7.46, [c.accent, c.pale, c.cloth, c.leafB][i % 4]); } k.pipe([[3.5, 2.05, 7.45], [7.3, 2.05, 7.45]], .012, c.dark, { n: 3, m: MATTE });
}
function farm(k, c, t) {
  const { d, n, clump } = t; walls(k, c, t, 'glass', c.hullB);
  // Three racks. Feeds the floor above and, by arrangement, the floor below.
  for (const z of [4.05, 5.55, 7.05]) { for (const x of [4.5, 7.3]) k.box(x - .04, x + .04, 0, 2.5, z - .34, z + .34, c.trim, { open: ['-y'] }); for (const y of [.35, 1.05, 1.75]) { k.box(4.5, 7.3, y, y + .12, z - .34, z + .34, c.pale, { open: ['-x', '+x'] }); const m = n(3, 5, 6); for (let i = 0; i < m; i++) clump(4.8 + 2.25 * i / (m - 1), y + .24, z, .2 + t.rnd() * .06, t.rnd() > .5 ? c.leaf : c.leafB, { sides: [4, 5, 6], rows: [2, 2, 3], flat: .8 }); k.box(4.6, 7.2, y + .58, y + .62, z - .05, z + .05, c.pale, { m: GLOW }); } k.box(4.5, 7.3, 2.44, 2.5, z - .34, z + .34, c.trim); }
  k.lathe('y', 3.75, 7, [[0, .36], [1.3, .36], [1.5, .2]], c.second, { n: n(6, 11, 16), crease: 30 }); k.pipe([[3.75, 1.5, 7], [3.75, 2.7, 7], [4.4, 2.7, 7]], .04, c.steel, { n: n(3, 6, 8), m: METAL }); k.pipe([[4.4, 2.7, 7.1], [4.4, 2.7, 4]], .04, c.steel, { n: n(3, 6, 8), m: METAL }); k.box(3.3, 3.8, 0, .4, 3.4, 4.1, c.wood, { cut: .02, open: ['-y', '+y'] }); clump(3.55, .45, 3.75, .24, c.accent, { sides: [5, 7, 9], rows: [2, 3, 4] });
}
function office(k, c, t) {
  const { d, n } = t; walls(k, c, t, 'wall', c.second);
  // Where the building decides things, usually standing up.
  for (const [x, z] of [[5.1, 4.5], [5.1, 6.1]]) { table(k, c, t, x, z, .8, .38); k.within(p => [p[0] + x + .3, p[1] + .76, p[2] + z + .1], () => { k.box(-.28, .28, .1, .48, -.02, .02, c.dark, { cut: .01 }); k.face([...front(-.24, .24, .14, .44, -.024)].reverse(), c.cool, { m: GLOW }); k.box(-.05, .05, 0, .12, -.02, .02, c.dark); }); k.box(x - .6, x - .25, .76, .78 + (z > 5 ? .1 : .03), z - .2, z + .1, c.pale, { open: ['-y'] }); stool(k, c, t, x, z - .75, c.accent); }
  k.within(p => [p[2], p[1], p[0]], () => shelf(k, c, t, 3.3, 7, 7.05, 7.45, 2.1, 4, [c.cloth, c.trim, c.accent, c.hull])); k.box(3.7, 6.6, 1.1, 2.6, 7.4, 7.46, c.wood); k.face([...front(3.8, 6.5, 1.2, 2.5, 7.394)].reverse(), c.cloth); for (let i = 0; i < n(3, 6, 10); i++) { const x = 4 + (i * 7 % 10) * .24, y = 1.35 + (i * 3 % 5) * .22; k.box(x, x + .16, y, y + .12, 7.37, 7.39, [c.accent, c.second, c.trim][i % 3]); } k.pipe([[4.2, 1.5, 7.38], [5, 2, 7.38], [6.1, 1.7, 7.38]], .012, c.accent, { n: 3, m: MATTE });
  k.lathe('y', 3.5, 7.1, [[0, .2], [.4, .24], [.42, .2]], c.accent, { n: n(6, 9, 14) }); t.clump(3.5, .85, 7.1, .34, c.leaf, { sides: [6, 7, 9], rows: [3, 4, 5] }); shade(k, c, t, 5.1, 4.5, 2.3); shade(k, c, t, 5.1, 6.1, 2.3); k.face(above(3.9, 6.5, .012, 3.5, 6.8), c.cloth);
}

const skin = (title, use, build, profile) => ({ title, use: use + ' Ring of four walls for one level, set 0.3 m up; a 3 m way through on every side.', category: 'building', profile, build, boxes: SKIN, reach: 1, minCut: .03, range: 15, openings: [{ along: 'z', x: [-1.5, 1.5], height: 2.85 }, { along: 'x', z: [-1.5, 1.5], height: 2.85 }] });
const room = (title, use, build, posts, boxes, style = 'wall') => ({ title, use: use + ' One corner of a level, set 0.3 m up; quarter turns give the other three.', category: 'interior', build, posts, boxes: [...(style === 'counter' ? [] : WALLS), ...boxes], reach: .6, minCut: .015, range: 11 });
export const roost = { title: 'Lived-in towers', assets: {
  'roost-base': { title: 'Street level', category: 'building', use: 'Ground floor with arcades, lift and stair; levels stack on it every 4 m.', build: base, reach: 1.2, minCut: .03, range: 15, tile: { y: 4 },
    boxes: [[-8, 0, -8, 8, F, 8], ...STAIR, ...SHAFT, ...POSTS, ...SKIN.map(b => [b[0], F, b[2], b[3], TOP, b[5]].map((v, i) => i % 3 === 1 ? v : Math.abs(v) === 1.6 ? Math.sign(v) * 2 : v)), ...[[-8, 7.6], [-8, -8]].map(([x, z]) => [x, 3.1, z, 8, TOP, z + .4]), ...[-8, 7.6].map(x => [x, 3.1, -8, x + .4, TOP, 8])],
    sockets: { lift: [0, F, -5], stair: [-1, F, 2.6] } },
  'roost-level': { title: 'Tower level', category: 'building', use: 'Floor, posts, lift and a stair up to the next; stacks every 4 m.', build: level, reach: 1.2, minCut: .03, range: 13, tile: { y: 4 }, boxes: [...SLAB, ...STAIR, ...SHAFT, ...POSTS], sockets: { lift: [0, F, -5], stair: [-1, F, 2.6] } },
  'roost-skin-city': skin('City wall', 'Long windows, blinds and a light strip.', skinCity, 'stair'), 'roost-skin-yard': skin('Yard wall', 'Patched plate and outside pipes.', skinYard, 'yard'),
  'roost-skin-grove': skin('Grove wall', 'Lattice, lanterns and growing things.', skinGrove, 'rootfold'), 'roost-skin-clay': skin('Clay wall', 'Thick wall with small shaded windows.', skinClay, 'drybed'),
  'roost-balcony': { title: 'Balcony', category: 'building', use: 'Closes a way through that nothing is joined to; faces +Z from the tower’s middle.', build: balcony, reach: .8, minCut: .02, range: 14, boxes: [[-1.7, 0, 8, 1.7, F, 9.6], [-1.7, F, 9.45, 1.7, 1.38, 9.6], [-1.7, F, 8, -1.58, 1.38, 9.5], [1.58, F, 8, 1.7, 1.38, 9.5], [-1.5, F, 9.1, -.5, 1.2, 9.5]] },
  'roost-bridge': { title: 'Tower bridge', category: 'building', use: 'Twelve metres between two towers, along Z; its floor is 0.9 m above its foot.', build: bridge, reach: 1, minCut: .02, range: 13, tile: { z: 12 },
    boxes: [[-1.8, 0, -6, 1.8, .9, 6], [-1.84, .9, -6, -1.64, 2.03, 6], [1.64, .9, -6, 1.84, 2.03, 6], [1.2, .9, -1.5, 1.64, 1.33, .2], [-1.64, .9, .2, -1.2, 1.33, 1.9], [1.2, .9, 3, 1.64, 1.7, 4.6], [-1.64, .9, -4.7, -1.2, 1.7, -3.1], [-1.9, 3.2, -6, 1.9, 3.9, 6]], },
  'roost-square': { title: 'Hanging square', category: 'building', use: 'Twelve-metre deck between two towers, along X; its floor is 1.1 m above its foot.', build: square, reach: 1, minCut: .02, range: 14, tile: { x: 12 },
    boxes: [[-6, .1, -6, 6, 1.1, 6], ...[-6, 5.8].map(z => [-6, 1.1, z, 6, 2.18, z + .2]), [-1.3, 1.1, -1.7, 1.3, 1.6, 1.7], [-1.7, 1.1, -1.3, 1.7, 1.6, 1.3], [-.3, 1.6, -.3, .3, 3.4, .3], [-5.1, 1.1, -3.82, -2.9, 1.6, -3.38], [2.9, 1.1, 3.38, 5.1, 1.6, 3.82], [-4.5, 1.1, 3.1, -3.5, 1.9, 4.1], [3.5, 1.1, -4.1, 4.5, 1.9, -3.1]], sockets: { tree: [0, 1.1, 2.4] }, posts: [[-4, 1.1, -3, 3.14, 'neighbour'], [2.4, 1.1, .6, -1.8, 'gardener'], [3.2, 1.1, -2.8, .8, 'courier'], [-1.4, 1.1, 2.6, 2.6, 'tea seller']] },
  'roost-roof': { title: 'Roof garden', category: 'building', use: 'Top of any tower: stair head, water tank, beds and a table.', build: roof, reach: 1.2, minCut: .03, range: 14,
    boxes: [...SLAB, ...[-8, 7.6].flatMap(v => [[-8, F, v, 8, 1.36, v + .4], [v, F, -8, v + .4, 1.36, 8]]), [-1.9, F, -4.2, 1.9, 3.6, -2], [-1.9, F, -2, -1.8, 2.9, 2], [1.8, F, -2, 1.9, 2.9, 2], [-2.1, 2.9, -2, 2.1, 3.05, 2.5], [-1.8, F, 1.86, 0, 1.38, 2.04], ...[[5.4, -6.2], [5.4, -4.2], [-5.4, -6.2]].map(([x, z]) => [x - 1.6, F, z - .5, x + 1.6, 1.1, z + .5]), [-6.9, F, 4.4, -2.7, 2.5, 4.6], [4.2, F, 4, 5.8, 1.12, 5.6]], posts: [[3.2, F, -5.2, 1.6, 'gardener'], [5, F, 6.6, 3.14, 'neighbour'], [-4.6, F, 5.6, 3.14, 'neighbour']] },
  'roost-far': { title: 'Far towers', category: 'building', use: 'Five joined towers for the horizon; not walkable.', profile: 'stair', build: far, reach: 3, minCut: .12, range: 45, boxes: [[-7, 0, -7, 7, 69, 7], [-23, 0, -2, -11, 51, 10], [9.5, 0, -12.5, 22.5, 57, .5], [1, 0, 12, 11, 39, 22], [-15.5, 0, -20.5, -4.5, 45, -9.5]] },
  'roost-home': room('Home', 'Bunk, kitchen and a table for two.', home, [[6.35, 0, 4.9, 1.57, 'cook']], [[5.36, 0, 6.3, 7.45, 2.5, 7.45], [6.84, 0, 3.25, 7.47, .94, 5.65], [4.45, 0, 4.1, 5.55, .76, 4.9], [3.3, 0, 7.15, 4.7, 1.9, 7.45]]),
  'roost-market': room('Market corner', 'Counter on two aisles, shelves behind.', market, [[4.6, 0, 4.5, 3.14, 'market vendor'], [4.4, 0, 5.6, -1.57, 'fruit seller']], [[3, 0, 3.35, 3.75, .96, 6.05], [3.35, 0, 3, 7.45, .96, 3.75], [3.6, 0, 7.05, 7.3, 2.2, 7.45], [6.6, 0, 4.4, 7.4, 1.1, 6.2]], 'counter'),
  'roost-canteen': room('Canteen', 'Counter with stools, range and hood.', canteen, [[5.2, 0, 5.4, 3.14, 'noodle cook']], [[3.38, 0, 3.38, 4.1, 1.07, 6.25], [4.05, 0, 3.38, 7.45, 1.07, 4.1], [4.15, 0, 6.7, 7.25, 1.3, 7.47], [4.1, 2.2, 6.55, 7.3, 2.9, 7.45], [6.9, 0, 4.5, 7.42, 1.95, 5.9]], 'counter'),
  'roost-workshop': room('Workshop', 'Bench, tools and an engine on a stand.', workshop, [[4.5, 0, 5.1, 1.57, 'mechanic']], [[3.8, 0, 6.67, 7.4, 1.25, 7.43], [5, 0, 4.3, 6.6, 1.6, 5.5], [7.08, 0, 3.4, 7.45, 2, 6.4], [3.3, 0, 6.9, 4, .8, 7.4]]),
  'roost-clinic': room('Clinic', 'Two cots, a curtain and a dispensary.', clinic, [[6.2, 0, 4.4, 1.57, 'medic']], [[4.15, 0, 5.5, 5.05, 1.05, 7.42], [6.15, 0, 5.5, 7.05, 1.05, 7.42], [6.85, 0, 3.25, 7.47, .95, 5.05], [4.45, 0, 3.68, 5.55, .76, 4.32], [5.55, .4, 5.4, 5.65, 2.35, 7.3]]),
  'roost-classroom': room('Classroom', 'Six desks and a board.', classroom, [[5.2, 0, 4.1, 0, 'instructor'], [6.45, 0, 7.2, 3.14, 'map maker']], [...[0, 1].flatMap(i => [0, 1, 2].map(j => [3.88 + j * 1.15, 0, 5.04 + i * 1.15, 4.72 + j * 1.15, .69, 5.56 + i * 1.15])), [7.1, 0, 3.3, 7.45, 1.1, 5]]),
  'roost-farm': room('Growing room', 'Three racks under lights and a tank.', farm, [[4, 0, 4.8, 1.57, 'gardener']], [...[4.05, 5.55, 7.05].map(z => [4.46, 0, z - .34, 7.34, 2.5, z + .34]), [3.39, 0, 6.64, 4.11, 1.5, 7.36], [3.3, 0, 3.4, 3.8, .6, 4.1]]),
  'roost-office': room('House office', 'Two desks, a wall map and the files.', office, [[5.1, 0, 3.75, 0, 'clerk'], [6.4, 0, 6.6, -2.4, 'broker']], [[4.3, 0, 4.12, 5.9, .9, 4.88], [4.3, 0, 5.72, 5.9, .9, 6.48], [7.05, 0, 3.3, 7.45, 2.1, 7], [3.26, 0, 6.86, 3.74, 1.1, 7.34]]),
} };
