// Dry sea-floor kit: clay walls, and roofs made from the boats that were left when
// the water went. Mail roads, company walls, dew instead of rain. For Ravenn
// Reach, Glass Expanse North, Ironmould and any frontier market town.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const rect = (w, d, y, x = 0, z = 0) => [[x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x - w, y, z + d]];
// An upturned hull along X: keel on top, gunwales down. `b` the half beam.
function upturned(k, c, t, { l, b, y, h, planks = null, inner = true }) {
  const { n, tone } = t, m = n(4, 6, 10), s = n(3, 4, 6);
  const rib = i => { const u = i / m * 2 - 1, w = (1 - Math.abs(u) ** 7) * .96 + .04; return Array.from({ length: s * 2 + 1 }, (_, j) => { const v = j / s - 1, q = Math.abs(v); return [u * l, y + h * (1 - q ** 1.9) * (.55 + .45 * w) + h * .16 * Math.abs(u) ** 3, v * b * w]; }); };
  const ribs = Array.from({ length: m + 1 }, (_, i) => rib(i));
  for (let i = 0; i < m; i++) for (let j = 0; j < s * 2; j++) { const q = [ribs[i][j], ribs[i + 1][j], ribs[i + 1][j + 1], ribs[i][j + 1]], col = planks ? planks(j, i) : tone(j % 2 ? c.wood : c.trim, .16); k.face([...q].reverse(), col, { crease: 26 }); if (inner) k.face(q.map(p => [p[0] * .985, p[1] - .09, p[2] * .97]), t.shade(c.wood, .62), { crease: 40 }); }
  // Gunwale strip, and the keel the roofers walk on.
  for (const j of [0, s * 2]) for (let i = 0; i < m; i++) { const [a, e] = [ribs[i][j], ribs[i + 1][j]], o = j ? 1 : -1, f = [[a[0], a[1] - .1, a[2] + .02 * o], [e[0], e[1] - .1, e[2] + .02 * o], [e[0], e[1] + .1, e[2] + .05 * o], [a[0], a[1] + .1, a[2] + .05 * o]]; k.face(o > 0 ? f : [...f].reverse(), c.accent); }
  for (let i = 0; i < m; i++) { const [a, e] = [ribs[i][s], ribs[i + 1][s]]; for (const o of [1, -1]) { const f = [[a[0], a[1] - .04, .09 * o], [e[0], e[1] - .04, .09 * o], [e[0], e[1] + .16, .07 * o], [a[0], a[1] + .16, .07 * o]]; k.face(o > 0 ? f : [...f].reverse(), c.accent); } k.face([[a[0], a[1] + .16, .07], [e[0], e[1] + .16, .07], [e[0], e[1] + .16, -.07], [a[0], a[1] + .16, -.07]], c.accent); }
}
const battered = (k, t, w, d, y0, y1, lean, colour, o = {}) => k.loft([rect(w, d, y0), rect(w - lean * .5, d - lean * .5, (y0 + y1) / 2), rect(w - lean, d - lean, y1)], r => t.tone(colour, .05), { flip: false, crease: 15, caps: [false, true], ...o });

function hullHouse(k, c, t) {
  const { d, n, pane, slab, steps, lamp, tone, rnd } = t;
  battered(k, t, 4.2, 2.9, 0, 3, .22, c.hull); k.box(-4.32, 4.32, 0, .35, -3.02, 3.02, c.hullB, { cut: .08, open: ['-y'] });
  upturned(k, c, t, { l: 5.3, b: 3.5, y: 2.95, h: 2.2 });
  for (const x of [-3.9, 3.9]) { const s = Math.sign(x), g = n(4, 6, 8), pts = Array.from({ length: g + 1 }, (_, i) => { const v = i / g * 2 - 1; return [x * .98, 2.95 + 1.6 * (1 - Math.abs(v) ** 1.9), v * 2.75]; }); k.face(s > 0 ? pts : [...pts].reverse(), tone(c.hullB, .05)); }
  slab(-.65, .65, .1, 2.35, 2.84, .14, c.wood, { cut: .04 }); k.face(front(-.5, .5, .2, 2.25, 2.99), c.second); if (d) { k.face(front(-.5, .5, 1.2, 1.28, 3), c.trim); k.box(.28, .36, 1.1, 1.3, 2.98, 3.06, c.accent); }
  steps(-.9, .9, 0, .35, 3, 3.6, 2, c.deck);
  for (const x of [-2.6, 2.4]) { pane(front(x - .6, x + .6, 1.1, 2.1, 2.84), { border: .1, deep: .08, frame: c.wood, lit: x > 0 ? t.shade(c.warm, .9) : null }); if (d) for (const q of [-.82, .82]) k.box(x + q - .2, x + q + .2, 1.05, 2.15, 2.85, 2.95, c.second, { cut: .02, open: ['-z'] }); k.box(x - .7, x + .7, .86, .98, 2.8, 3.15, c.wood, { cut: .02 }); if (d) for (let i = 0; i < n(0, 2, 4); i++) k.lathe('y', x - .5 + i * (d > 1 ? .33 : .8), 3.02, [[.98, .08], [1.14, .1], [1.3, .05]], rnd() > .5 ? c.accent : c.leaf, { n: 6 }); }
  // A water butt fed by a gutter: every roof drinks.
  k.lathe('y', 3.6, 3.35, [[0, .34], [.5, .42], [1, .34]], c.wood, { n: n(7, 10, 16), crease: 60 }); k.lathe('y', 3.6, 3.35, [[.96, .31], [.97, .02]], c.glass, { n: n(7, 10, 16), m: METAL, caps: [false, false] }); k.pipe([[3.6, 2.85, 3.3], [3.6, 1.15, 3.35]], .05, c.second, { n: 6 });
  lamp(-.1, .1, 2.5, 2.72, 2.9, 3.1, c.warm); k.pipe([[-3.2, 4.2, -1], [-3.2, 5.7, -1]], .12, c.iron, { n: 7 }); k.lathe('y', -3.2, -1, [[5.7, .24], [5.85, .05]], c.iron, { n: n(6, 8, 12) });
}

function dewMast(k, c, t) {
  const { d, n, limb, metal } = t;
  // Nets that comb water out of the night wind; a jar at the foot fills by dawn.
  battered(k, t, 1.5, 1.5, 0, .7, .2, c.hullB); k.pipe([[0, .6, 0], [0, 10.6, 0]], .16, c.wood, { n: 9, m: 0 }); k.lathe('y', 0, 0, [[10.6, .22], [10.9, .1], [11.4, .02]], c.accent, { n: n(6, 8, 12) });
  for (let i = 0; i < 3; i++) k.within(k.at(0, 0, 0, Math.PI * 2 * i / 3), () => {
    k.pipe([[.1, 9.9, 0], [3.1, 8.4, 0]], .07, c.wood, { n: 6, m: 0 }); k.pipe([[.15, 3.4, 0], [2.5, 2.5, 0]], .06, c.wood, { n: 6, m: 0 });
    const g = n(2, 4, 7), P = (u, v) => [.3 + (2.6 - .55 * v) * u, 9.6 - 1.25 * u - (6.2 - .9 * u + .4 * u) * v, Math.sin(u * Math.PI) * .35 * Math.sin(v * Math.PI)];
    for (let a = 0; a < g; a++) for (let b = 0; b < g; b++) { if (d && (a + b) % 2 && b > g * .6 && a > g * .6) continue; const q = [P(a / g, (b + 1) / g), P((a + 1) / g, (b + 1) / g), P((a + 1) / g, b / g), P(a / g, b / g)], col = (b % 3 === 1) ? c.trim : t.tone(c.cloth, .12); k.face(q, col, { crease: 60 }); k.face([...q].reverse(), t.shade(c.cloth, .82), { crease: 60 }); }
    k.pipe([[3.05, 8.4, 0], [3.6, .05, 0]], .025, c.cloth, { n: 4, m: 0 }); k.box(3.45, 3.75, 0, .2, -.15, .15, c.hullB, { cut: .04, open: ['-y'] });
    k.pipe([[2.2, 2.55, 0], [.7, 1.15, 0]], .05, c.second, { n: 6 });
  });
  k.lathe('y', .0, 0, [[.7, .5], [1.0, .74], [1.35, .74], [1.5, .6]], c.second, { n: n(8, 12, 20), crease: 50, caps: [false, false] }); k.lathe('y', 0, 0, [[1.42, .62], [1.44, .17]], c.glass, { n: n(8, 12, 20), m: METAL, caps: [false, false] });
}

function postHouse(k, c, t) {
  const { d, n, archWall, pane, slab, lamp, glyphs, tone, steps, windows } = t;
  // Post office, inn and law. Two floors, a mail hatch each side of the door, a signal arm.
  k.box(-6, 6, 0, 4, -3.6, 2.6, c.hull, { cut: .1, open: ['-y'] }); k.box(-4.4, 4.4, 4, 7.2, -3.4, 1.6, c.hullB, { cut: .1, open: ['-y'] }); k.box(-6.15, 6.15, 3.85, 4.15, -3.75, 2.75, c.wood, { cut: .05 }); k.box(-4.6, 4.6, 7.1, 7.45, -3.6, 1.8, c.wood, { cut: .05 });
  // Veranda under canvas.
  for (const x of [-5.8, -2, 2, 5.8]) k.pipe([[x, 0, 4.9], [x, 3.25, 4.9]], .1, c.wood, { n: 7, m: 0 }); k.box(-6, 6, 3.06, 3.24, 4.8, 5, c.wood, { cut: .03 });
  for (let i = 0; i < n(4, 8, 12); i++) { const w = 12 / n(4, 8, 12), a = -6 + i * w, f = [[a, 3.3, 5.2], [a + w, 3.3, 5.2], [a + w, 3.8, 2.6], [a, 3.8, 2.6]]; k.face(f, i % 2 ? c.cloth : c.trim); k.face(f.map(p => [p[0], p[1] - .05, p[2]]).reverse(), t.shade(c.cloth, .7)); k.face(front(a, a + w, 2.95, 3.3, 5.2), i % 2 ? c.cloth : c.trim); k.face([...front(a, a + w, 2.95, 3.3, 5.19)].reverse(), t.shade(c.cloth, .7)); }
  k.box(-6, 6, 0, .22, 2.6, 5.1, c.deck, { cut: .04, open: ['-y', '-z'] });
  slab(-.9, .9, .22, 2.9, 2.6, .16, c.wood); k.face(front(-.74, -.02, .3, 2.75, 2.77), c.second); k.face(front(.02, .74, .3, 2.75, 2.77), c.second); if (d) for (const x of [-.14, .14]) k.box(x - .03, x + .03, 1.4, 1.8, 2.76, 2.83, c.accent);
  for (const x of [-3.6, 3.6]) { k.box(x - 1.1, x + 1.1, 1.0, 1.16, 2.6, 3.1, c.wood, { cut: .03, open: ['-z'] }); pane(front(x - 1, x + 1, 1.2, 2.4, 2.6), { border: .1, deep: .1, frame: c.wood, lit: t.shade(c.warm, .9) }); if (d) for (let i = 0; i < n(0, 4, 8); i++) k.box(x - .95 + i * 1.9 / n(1, 4, 8), x - .9 + i * 1.9 / n(1, 4, 8) + .04, 1.25, 2.35, 2.66, 2.72, c.wood, { open: ['-z', '-y', '+y'] }); }
  windows(front(-4, 4, 4.6, 6.8, 1.6), n(3, 4, 5), 1, { lit: .6, frame: c.wood, deep: .08 }); k.within(p => [-p[0], p[1], -p[2]], () => windows(front(-4, 4, 4.6, 6.8, 3.4), n(2, 4, 5), 1, { lit: .4, frame: c.wood, deep: .08 }));
  // Board of departures, mail sacks, and the arm that says whether the road is open.
  slab(-1.7, 1.7, 4.3, 5, 2.7, .1, c.dark); glyphs(front(-1.55, 1.55, 4.4, 4.9, 2.81), n(1, 1, 2), c.warm);
  for (const [x, z, s] of [[-5, 4, .5], [-4.3, 4.3, .4], [4.9, 3.9, .46]]) k.lathe('y', x, z, [[.22, s * .8], [.22 + s * .7, s], [.22 + s * 1.5, s * .5], [.22 + s * 1.7, s * .2], [.22 + s * 1.95, s * .34]], tone(c.cloth, .16), { n: n(6, 8, 13), crease: 60 });
  k.pipe([[4.9, 4.1, -2.6], [4.9, 11.4, -2.6]], .12, c.wood, { n: 7, m: 0 }); k.box(4.9, 8, 10.3, 10.75, -2.66, -2.54, c.accent, { cut: .03 }); k.box(6.6, 7, 10.28, 10.77, -2.68, -2.52, c.cloth); lamp(4.74, 5.06, 11.4, 11.75, -2.76, -2.44, c.starboard);
}

function cistern(k, c, t) {
  const { d, n, tone, dome, lamp, courses } = t, m = n(12, 18, 30);
  // Stepped public cistern, sunk as far as a 1 m rim allows; you drink, then you pay.
  k.lathe('y', 0, 0, [[0, 5.2], [.9, 5], [1, 5], [1, 4.3]], i => i === 0 ? tone(c.hull, .05) : c.hullB, { n: m, caps: [false, false], crease: 20 }); k.lathe('y', 0, 0, [[.62, 4.3], [1, 4.3]], c.hullB, { n: m, caps: [false, false], bore: true }); k.lathe('y', 0, 0, [[.62, 4.3], [.62, 3.7], [.3, 3.7], [.3, .02]].reverse(), (r) => r === 0 ? c.glass : r === 1 ? c.hullB : c.deck, { n: m, caps: [false, false], crease: 20, m: 0, bore: true });
  // Four posts and a shade dome of ribs and cloth.
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + Math.PI / 2 * i, x = Math.cos(a) * 4.65, z = Math.sin(a) * 4.65; k.loft([rect(.34, .34, 1, x, z), rect(.24, .24, 4.3, x, z)], c.hull, { flip: false, caps: [false, true], crease: 15 }); k.box(x - .38, x + .38, 4.2, 4.5, z - .38, z + .38, c.wood, { cut: .05 }); }
  for (const s of [1, -1]) { k.box(-3.7, 3.7, 4.5, 4.75, s * 3.29 - .14, s * 3.29 + .14, c.wood, { cut: .03 }); k.box(s * 3.29 - .14, s * 3.29 + .14, 4.5, 4.75, -3.7, 3.7, c.wood, { cut: .03 }); }
  const shade = (y, h, r, bore) => k.lathe('y', 0, 0, Array.from({ length: n(3, 4, 6) + 1 }, (_, i) => { const a = Math.PI / 2 * i / n(3, 4, 6); return [y + Math.sin(a) * h, Math.max(.25, Math.cos(a) * r)]; }), (row, i) => bore ? t.shade(c.cloth, .8) : i % 3 === 0 ? c.trim : c.cloth, { n: n(12, 18, 24), turn: 0, caps: [false, false], crease: 70, bore }); shade(4.75, 2.2, 4.4, false); shade(4.72, 2.1, 4.3, true); k.lathe('y', 0, 0, [[6.8, .3], [7.1, .34], [7.7, .04]], c.accent, { n: n(6, 8, 12) });
  // Bucket, chain and the coin bowl.
  k.pipe([[0, 6.6, 0], [0, 1.5, 0]], .03, c.iron, { n: 5 }); k.lathe('y', 0, 0, [[1.05, .2], [1.5, .28]], c.second, { n: n(6, 9, 14), m: METAL, caps: [true, false] }); k.lathe('y', 0, 0, [[1.1, .18], [1.5, .27]], c.dark, { n: n(6, 9, 14), caps: [true, false], bore: true });
  k.box(4.75, 5.35, 0, 1.15, -.4, .4, c.hullB, { cut: .06, open: ['-y'] }); k.lathe('y', 5.05, 0, [[1.15, .1], [1.3, .28]], c.accent, { n: n(7, 10, 16), m: METAL, caps: [true, false] }); k.lathe('y', 5.05, 0, [[1.17, .08], [1.3, .27]], c.second, { n: n(7, 10, 16), caps: [true, false], bore: true });
}

function awning(k, c, t) {
  const { d, n, goods, lamp, tone, rnd } = t;
  // Market pitch: a sail on spars over a counter of boxes, rope coils and dried fish.
  const P = (u, v) => [-3 + 6 * u, 3.3 - .55 * Math.sin(Math.PI * u) * .9 - .5 * v + .12 * Math.sin(v * 5), -1.9 + 4.2 * v], g = n(4, 7, 12), h = n(2, 4, 6);
  for (let a = 0; a < g; a++) for (let b = 0; b < h; b++) { const q = [P(a / g, (b + 1) / h), P((a + 1) / g, (b + 1) / h), P((a + 1) / g, b / h), P(a / g, b / h)], col = a % 2 ? c.cloth : c.accent; k.face(q, col, { crease: 60 }); k.face(q.map(p => [p[0], p[1] - .03, p[2]]).reverse(), t.shade(col, .72), { crease: 60 }); }
  for (const [x, z, y] of [[-3, -1.9, 3.5], [3, -1.9, 3.5], [-3, 2.3, 2.95], [3, 2.3, 2.95]]) { k.pipe([[x, 0, z], [x, y, z]], .07, c.wood, { n: 6, m: 0 }); k.box(x - .2, x + .2, 0, .16, z - .2, z + .2, c.hullB, { cut: .04, open: ['-y'] }); }
  k.box(-2.5, 2.5, 0, .85, .5, 1.3, c.wood, { cut: .04, open: ['-y'] }); k.box(-2.65, 2.65, .85, .95, .4, 1.45, c.trim, { cut: .03 }); if (d) for (const x of [-1.6, 0, 1.6]) k.face(front(x - .7, x + .7, .12, .76, 1.303), tone(c.second, .14));
  for (let i = 0; i < n(3, 5, 5); i++) { const x = -2.3 + i * 4.7 / n(3, 5, 5); k.box(x, x + .72, .95, 1.1, .55, 1.25, c.wood, { cut: .02, open: ['-y'] }); for (let j = 0; j < n(1, 4, 9); j++) { const w = n(.66, .2, .13), X = x + .04 + (j % 3) * .22, Z = .62 + Math.floor(j / 3) * .2, col = tone([c.leaf, c.accent, c.hull, c.second, c.cloth][i], .2); if (d) k.lathe('y', X + .08, Z + .08, [[1.1, .08], [1.19, .1], [1.27, .04]], col, { n: n(4, 5, 6) }); else k.box(x + .05, x + .67, 1.1, 1.25, .6, 1.2, col, { open: ['-y'] }); } }
  for (const [x, z] of [[-2.2, -1.2], [-1.2, -1.4], [1.9, -1.3]]) k.box(x - .45, x + .45, 0, .6 + rnd() * .3, z - .4, z + .4, tone(c.hullB, .2), { cut: .05, open: ['-y'] });
  if (d) for (let i = 0; i < n(0, 3, 6); i++) { const x = -2.4 + i * 4.8 / n(1, 3, 6); k.pipe([[x, 2.8, 2.05], [x, 2.35, 2.05]], .012, c.dark, { n: 4, m: 0 }); k.box(x - .07, x + .07, 1.95, 2.35, 2.03, 2.07, tone(c.trim, .2), { cut: .02 }); } lamp(-.12, .12, 2.2, 2.45, .2, .44, c.warm); k.pipe([[0, 2.9, .32], [0, 2.45, .32]], .015, c.dark, { n: 4, m: 0 });
}

const wallLength = (k, c, t, x0, x1) => { const { n, tone } = t, s = (w0, w1, y) => [[x1, y, w0], [x1, y, -w0], [x0, y, -w0], [x0, y, w0]]; k.loft([s(1.15, 0, 0), s(1, 0, 2.4), s(.8, 0, 4.4)], r => tone(r ? c.hull : c.hullB, .05), { flip: false, crease: 15, caps: [false, true] }); };
function townWall(k, c, t) {
  const { d, n, tone, rnd } = t;
  wallLength(k, c, t, -5, 5);
  // Coping of old planks, ribs of driftwood, a walk behind the parapet.
  k.box(-5, 5, 4.4, 5.3, .45, .82, c.hull, { open: ['-y'] }); k.box(-5, 5, 5.25, 5.42, .36, .92, c.wood, { cut: .04 }); for (let i = 0; i < n(3, 5, 9); i++) { const x = -4.6 + 9.2 * i / (n(3, 5, 9) - 1); k.loft([rect(.16, .2, 0, x, 1.1), rect(.11, .14, 4.8, x, .82)], tone(c.wood, .14), { flip: false, crease: 15, caps: [false, true] }); }
  if (d) for (const [x, y, w, h] of [[-3.3, 1.2, 1.3, .8], [1.1, 2.6, 1.7, .9], [3.4, .6, 1.1, 1]].slice(0, n(0, 2, 3))) k.face([[x - w / 2, y, 1.16 - y * .07], [x + w / 2, y, 1.16 - y * .07], [x + w / 2 - .2, y + h, 1.16 - (y + h) * .07], [x - w / 2 + .1, y + h, 1.16 - (y + h) * .07]], tone(c.cloth, .1));
  k.face(above(-5, 5, 4.41, -.78, .45), c.deck);
}
function townGate(k, c, t) {
  const { d, n, archWall, slab, glyphs, lamp, tone } = t;
  // Company gate: a bow cut from a ship stands over the way through.
  archWall(-5, 5, 0, 7.1, -1.2, 1.2, 4.6, 2.6, 4.9, c.hull, { band: c.wood, seg: [6, 9, 14] });
  for (const x of [-4, 4]) k.loft([rect(1.25, 1.55, 0, x), rect(1.1, 1.4, 3.6, x), rect(.95, 1.25, 7.2, x)], r => tone(c.hullB, .05), { flip: false, crease: 15, caps: [false, true] }); k.box(-5.1, 5.1, 7.1, 7.4, -1.45, 1.45, c.wood, { cut: .05 });
  // The bow: two flared sides meeting at a stem, planked.
  const m = n(3, 5, 8); for (let j = 0; j < m; j++) { const y0 = 6 + 2.9 * j / m, y1 = 6 + 2.9 * (j + 1) / m, w = y => .5 + (y - 6) * .9, z = y => 1.5 + (y - 6) * .68, col = tone(j % 2 ? c.trim : c.wood, .14); k.face([[-w(y0), y0, 1.21], [0, y0, z(y0)], [0, y1, z(y1)], [-w(y1), y1, 1.21]], col); k.face([[0, y0, z(y0)], [w(y0), y0, 1.21], [w(y1), y1, 1.21], [0, y1, z(y1)]], col); }
  k.face([[-3.11, 8.9, 1.21], [0, 8.9, 3.3], [3.11, 8.9, 1.21]], c.deck); k.face([...[[-.5, 6, 1.21], [.5, 6, 1.21], [3.11, 8.9, 1.21], [-3.11, 8.9, 1.21]]].reverse(), c.wood); k.face([[-.5, 6, 1.21], [0, 6, 1.5], [.5, 6, 1.21]].reverse(), c.wood); k.pipe([[0, 5.9, 1.52], [0, 9.3, 3.4]], .09, c.accent, { n: 7, m: 0 });
  for (const s of [-1, 1]) { k.box(s * 2.55 - .22, s * 2.55 + .22, 0, 3.6, -1.1, -.9, c.wood, { cut: .03, open: ['-y'] }); lamp(s * 3.9 - .16, s * 3.9 + .16, 4.1, 4.5, 1.5, 1.75, c.warm); }
  slab(-4.9, -3.1, 2, 3.1, 1.42, .12, c.cloth); glyphs(front(-4.75, -3.25, 2.15, 2.95, 1.55), n(1, 2, 3), c.dark === 0 ? c.warm : c.hazard);
}

function landSled(k, c, t) {
  const { d, n, limb, metal, goods } = t;
  // Mail sled: a skiff on runners with a lugsail, bow toward -Z. Scenery only.
  const sec = (z, w, y0, y1) => [[w, y1, z], [-w, y1, z], [-w * .82, (y0 + y1) / 2, z], [-w * .3, y0, z], [w * .3, y0, z], [w * .82, (y0 + y1) / 2, z]];
  k.loft([sec(-4, .12, 1.35, 1.75), sec(-3.1, .7, .95, 1.6), sec(-1, 1.15, .75, 1.45), sec(1.8, 1.1, .78, 1.5), sec(2.9, .9, .95, 1.7)], (r, s) => s === 0 ? c.deck : s === 2 || s === 4 ? c.wood : s === 3 ? c.dark : c.trim, { crease: 30 });
  k.both(() => { limb([[1.15, .1, 3.1], [1.25, .09, 0], [1.2, .1, -2.8], [1.05, .75, -4.1]], [.09, .09, .09, .06], c.iron, { sides: [4, 6, 8], m: METAL }); for (const z of [-2, 0, 2]) k.pipe([[.8, 1, z], [1.22, .15, z]], .05, c.iron, { n: 5 }); k.pipe([[1.0, 1.55, -2.6], [1.15, 1.62, 0], [1.02, 1.8, 2.8]], .04, c.accent, { n: 5, m: 0 }); });
  k.pipe([[0, 1.3, -.9], [.05, 7.2, -.7]], .1, c.wood, { n: 8, m: 0 }); k.pipe([[0, 6.9, -2], [0, 5.6, 2.6]], .06, c.wood, { n: 6, m: 0 }); k.pipe([[0, 2.1, -1], [0, 2.15, 3]], .06, c.wood, { n: 6, m: 0 });
  const g = n(3, 5, 9), P = (u, v) => [.55 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * Math.sin(Math.PI * v), 2.15 + (4.75 - 1.3 * u) * v, -1 + (3.95 - .2 * v) * u - .95 * v * (1 - u)]; for (let a = 0; a < g; a++) for (let b = 0; b < g; b++) { const q = [P(a / g, b / g), P((a + 1) / g, b / g), P((a + 1) / g, (b + 1) / g), P(a / g, (b + 1) / g)], col = b % 3 === 2 ? c.accent : t.tone(c.cloth, .08); k.face(q.map(p => [p[0] + .012, p[1], p[2]]).reverse(), col, { crease: 70 }); k.face(q.map(p => [p[0] - .012, p[1], p[2]]), col, { crease: 70 }); }
  for (const [x, z, s] of [[-.45, 1.1, .34], [.4, .6, .3], [-.3, 2, .3]]) k.lathe('y', x, z, [[1.44, s], [1.44 + s, s * 1.1], [1.44 + s * 1.9, s * .3]], t.tone(c.cloth, .2), { n: n(6, 8, 12), crease: 60 }); k.box(-.5, .5, 1.45, 1.85, -2.5, -1.9, c.second, { cut: .04, open: ['-y'] });
}

export const drybed = { title: 'Sea-floor towns', assets: {
  'drybed-hull-house': { title: 'Hull-roofed house', category: 'building', use: 'Clay house under an upturned boat; door on +Z.', reach: 1.2, minCut: .05, range: 40,
    boxes: [[-4.3, 0, -3, 4.3, 3.2, 3], [-4, 3, -2.6, 4, 5.1, 2.6], [3.15, 0, 2.9, 4.05, 1, 3.8]], sockets: { door: [0, 0, 4.2] }, build: hullHouse },
  'drybed-dew-mast': { title: 'Dew mast', category: 'building', use: 'Three net sails round a mast; landmark and water supply.', reach: 1.2, minCut: .05, range: 50, slack: .06,
    boxes: [[-1.5, 0, -1.5, 1.5, 1.5, 1.5], [-.2, 1.5, -.2, .2, 11.4, .2]], sockets: { jar: [0, 0, 2.2] }, build: dewMast },
  'drybed-post-house': { title: 'Post house', category: 'building', use: 'Mail office, inn and road signal; veranda on +Z.', reach: 1.4, minCut: .05, range: 50,
    boxes: [[-6.1, 0, -3.7, 6.1, 4.1, 2.7], [-4.6, 4, -3.6, 4.6, 7.4, 1.8], [-6, 0, 2.6, 6, .22, 5.1], ...[-5.8, -2, 2, 5.8].map(x => [x - .12, 0, 4.78, x + .12, 3.3, 5.02]), [-5.5, 0, 3.5, -3.9, 1.2, 4.75], [4.45, 0, 3.45, 5.35, 1.1, 4.35]], sockets: { door: [0, .22, 3.6], hatch: [3.6, .22, 3.7] }, build: postHouse },
  'drybed-cistern': { title: 'Public cistern', category: 'building', use: 'Round water court under a shade dome; centre of a market.', reach: 1.1, minCut: .05, range: 40,
    boxes: [[-5, 0, -2.2, 5, 1, 2.2], [-2.2, 0, -5, 2.2, 1, 5], [-3.7, 0, -3.7, 3.7, 1, 3.7], ...[-1, 1].flatMap(x => [-1, 1].map(z => [x * 3.29 - .36, 1, z * 3.29 - .36, x * 3.29 + .36, 4.5, z * 3.29 + .36])), [4.75, 0, -.4, 5.35, 1.3, .4]], sockets: { drink: [0, 0, 5.8], pay: [6, 0, 0] }, build: cistern },
  'drybed-awning': { title: 'Market pitch', category: 'interior', use: 'Sail over a counter; the seller stands at the back, buyers at +Z.', reach: .7, minCut: .03, range: 22, tile: { x: 6.6 },
    boxes: [[-2.65, 0, .4, 2.65, 1.1, 1.45], ...[[-3, -1.9], [3, -1.9], [-3, 2.3], [3, 2.3]].map(([x, z]) => [x - .2, 0, z - .2, x + .2, 2.9, z + .2])], sockets: { buyer: [0, 0, 2], seller: [0, 0, -.3] }, build: awning },
  'drybed-town-wall': { title: 'Company wall', category: 'building', use: 'Battered clay wall with a parapet on +Z; chain along X every 10 m.', reach: 1, minCut: .06, range: 40, tile: { x: 10 },
    boxes: [[-5, 0, -1.15, 5, 4.4, 1.15], [-5, 4.4, .4, 5, 5.42, .9]], build: townWall },
  'drybed-town-gate': { title: 'Ship-bow gate', category: 'building', use: 'Gate in the company wall, 4.6 m clear; the same 10 m as a wall length.', reach: 1.3, minCut: .06, range: 50, tile: { x: 10 },
    boxes: [[-5.1, 0, -1.5, -2.3, 7.4, 1.5], [2.3, 0, -1.5, 5.1, 7.4, 1.5], [-2.3, 4.6, -1.2, 2.3, 7.4, 1.2]], openings: [{ along: 'z', x: [-2.3, 2.3], height: 4.2 }], build: townGate },
  'drybed-land-sled': { title: 'Mail sled', category: 'building', facing: '-Z', use: 'Sailing skiff on runners. Scenery, no driving data.', reach: .8, minCut: .04, range: 35,
    boxes: [[-1.3, 0, -3.6, 1.3, 1.9, 3.1], [-.2, 1.9, -1.1, .2, 7.2, -.5]], build: landSled },
} };
