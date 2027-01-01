// Canal palace kit: cream plaster, rose brick, green copper and water at every
// door. Ground floors are built to flood. For Ilmere, Farren Sound, Pale Orchard,
// Candlemark's river front and any court that arrives by boat.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const rect = (w, d, y, x = 0, z = 0) => [[x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x - w, y, z + d]];
const balusters = (k, c, t, x0, x1, y, z, count) => { const { n } = t; k.box(x0, x1, y, y + .12, z - .16, z + .16, c.hull, { open: ['-y'] }); for (let i = 0; i < count; i++) { const x = x0 + (x1 - x0) * (i + .5) / count; k.lathe('y', x, z, [[y + .12, .07], [y + .34, .13], [y + .78, .06]], c.hull, { n: n(4, 5, 8), caps: [false, false] }); } k.box(x0, x1, y + .78, y + .94, z - .2, z + .2, c.hull, { cut: .03 }); };

function front10(k, c, t) {
  const { d, n, archWall, windows, tone, lamp, pane, column, courses, rnd } = t;
  // 10 m of palace front: an arcade that the water may enter, a great floor, an attic.
  k.box(-5, 5, 0, 12, -4, 3.2, c.hullB, { open: ['-y', '+y'] });
  for (const x of [-3.33, 0, 3.33]) k.within(p => [p[0] + x, p[1], p[2]], () => archWall(-1.667, 1.667, 0, 4.4, 3.4, 4, 2.4, 2.3, 3.7, c.hull, { band: c.hullB, sole: false, point: true, seg: [4, 8, 12] }));
  for (const x of [-3.33, 0, 3.33]) { k.face(front(x - 1.2, x + 1.2, .2, 3.5, 3.22), x ? t.shade(c.second, .7) : c.warm, { m: x ? 0 : GLOW }); if (d) for (const q of [-.4, .4]) k.box(x + q - .03, x + q + .03, .2, 3.5, 3.2, 3.28, c.trim, { open: ['-y', '-z'] }); }
  // Tide marks: two dark courses that say how high it came, and when.
  k.face(front(-5, 5, .0, .32, 4.03), t.shade(c.trim, .6)); if (d) for (const x of [-5, -1.667, 1.667]) k.face(front(x + .04, x + .36, .32, .9, 4.032), tone(c.hullB, .2));
  k.box(-5, 5, 4.4, 4.75, 3, 4.2, c.hull, { cut: .06 });
  // The great floor: tall pointed windows with a balcony in front of three of them.
  for (let i = 0; i < 5; i++) { const x = -4 + i * 2, w = .62, pts = t.archLine(w * 2, 7, 8, n(4, 6, 10), true).map(([a, y]) => [x + a, y, 3.28]); const shape = q => [[x - w * q, 5.2, 0], [x + w * q, 5.2, 0], ...[...pts].reverse().map(([a, y]) => [x + (a - x) * q, 5.2 + (y - 5.2) * (1 + (q - 1) * .4), 0])]; k.face(shape(1.28).map(p => [p[0], p[1], 3.215]), c.hull); k.face(shape(1).map(p => [p[0], p[1], 3.23]), i % 2 === 0 ? c.warm : c.glass, { m: i % 2 === 0 ? GLOW : METAL }); if (d) { k.box(x - .03, x + .03, 5.2, 7.8, 3.22, 3.28, c.trim, { open: ['-z'] }); k.box(x - w, x + w, 6.9, 6.96, 3.22, 3.28, c.trim, { open: ['-z'] }); } }
  k.box(-3.2, 3.2, 4.75, 5, 3.2, 4.5, c.hull, { cut: .05, open: ['-z'] }); balusters(k, c, t, -3.2, 3.2, 5, 4.32, n(5, 9, 14)); for (const x of [-2.6, 0, 2.6]) k.loft([rect(.2, .1, 3.9, x, 4.05), rect(.2, .36, 4.75, x, 4.1)], c.trim, { flip: false, crease: 15, caps: [true, false] });
  for (const x of [-4.95, 5]) k.box(x - (x > 0 ? .3 : 0) , x + (x > 0 ? 0 : .3), 4.75, 11.4, 3.2, 3.45, c.hull, { cut: .05, open: ['-z'] });
  k.box(-5, 5, 8.7, 8.95, 3.2, 3.5, c.hull, { cut: .04, open: ['-z'] }); windows(front(-4.7, 4.7, 9.1, 11, 3.2), 5, 1, { lit: .5, frame: c.hull, deep: .08, mx: .24, my: .1 });
  k.within(p => [-p[0], p[1], -p[2]], () => windows(front(-4.7, 4.7, 5, 11, 4), n(3, 5, 5), 2, { lit: .4, frame: c.hull, deep: .06, mx: .26, my: .2 }));
  // Eaves and a low green roof.
  k.box(-5, 5, 11.4, 12, -4.3, 3.9, c.hull, { cut: .08 }); if (d) for (let i = 0; i < n(0, 10, 20); i++) { const x = -5 + 10 * (i + .5) / n(1, 10, 20); k.box(x - .1, x + .1, 11.1, 11.4, 3.2, 3.8, c.hullB, { open: ['-z', '+y'] }); }
  k.loft([-5, 5].map(x => [[x, 12, -4.2], [x, 12, 3.8], [x, 13.7, 1.2], [x, 13.7, -1.6]]), c.trim, { crease: 15, flip: true }); if (d) for (let i = 0; i <= n(1, 5, 10); i++) { const x = -5 + 10 * i / n(1, 5, 10); k.box(x - (i ? .05 : 0), x + (i < n(1, 5, 10) ? .05 : 0), 13.7, 13.76, -1.6, 1.2, t.shade(c.trim, .8), { open: ['-y'] }); }
}

function pavilion(k, c, t) {
  const { d, n, column, dome, lamp, tone } = t, m = 8, R = 3.6, s = n(8, 16, 24);
  // Eight columns and a copper dome: somewhere for two people to be seen talking.
  k.lathe('y', 0, 0, [[0, 5.2], [.2, 5.2], [.2, 4.8], [.4, 4.8], [.4, 4.4], [.6, 4.4]], i => i % 2 ? c.hull : c.hullB, { n: s, caps: [false, true], crease: 20 }); k.lathe('y', 0, 0, [[.605, 3], [.606, 3]], c.deck, { n: s }); if (d) k.lathe('y', 0, 0, [[.61, 1.5], [.611, 1.5]], c.trim, { n: 8 });
  for (let i = 0; i < m; i++) { const a = Math.PI * 2 * (i + .5) / m; column(Math.cos(a) * R, Math.sin(a) * R, .6, 4.5, .24, c.hull, { cap: c.hullB, flute: true, sides: [5, 7, 8] }); }
  k.lathe('y', 0, 0, [[4.5, 4.05], [4.8, 4.05], [5, 4.3], [5.2, 4.3]], c.hull, { n: s, caps: [false, false], crease: 20 }); k.lathe('y', 0, 0, [[4.5, 3.15], [5.2, 3.15]], c.hullB, { n: s, caps: [false, false], bore: true });
  for (let i = 0; i < s; i++) { const p = (r, j, y) => { const a = Math.PI * 2 * (j + .5) / s; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; k.face([p(3.15, i, 4.5), p(4.05, i, 4.5), p(4.05, i + 1, 4.5), p(3.15, i + 1, 4.5)], c.hullB); k.face([p(3.9, i, 5.2), p(3.9, i + 1, 5.2), p(4.3, i + 1, 5.2), p(4.3, i, 5.2)], c.hullB); }
  dome(0, 5.2, 0, 3.95, 3, c.trim, { rib: c.accent, sides: [8, 16, 24] }); dome(0, 5.2, 0, 3.2, 2.5, c.pale, { bore: true, sides: [8, 16, 24] }); k.lathe('y', 0, 0, [[8.1, .5], [8.5, .55], [9, .3], [9.2, .34], [10.4, .03]], c.accent, { n: n(6, 8, 14), m: METAL });
  k.pipe([[0, 7.6, 0], [0, 4.6, 0]], .03, c.accent, { n: 5 }); k.lathe('y', 0, 0, [[4, .1], [4.2, .32], [4.5, .32], [4.65, .1]], c.warm, { n: n(6, 8, 12), m: GLOW });
  k.both(() => { k.box(1.9, 2.5, .6, 1.05, -1.5, 1.5, c.hull, { cut: .06, open: ['-y'] }); });
}

function waterStair(k, c, t) {
  const { d, n, steps, tone, lamp, limb, rnd } = t;
  // Landing stair down to the canal, four steps of it under water on a good day.
  steps(-4, 4, 0, 2.4, -2, 4, 8, c.hull, { nose: c.hullB }); k.box(-4, 4, 0, 2.4, -4, -2, c.hull, { open: ['-y', '+z'] }); for (let i = 0; i < 3; i++) k.face(front(-4, 4, i * .3, (i + 1) * .3, 4 - i * .75 + .004), t.shade(c.trim, .75 + i * .1));
  k.both(s => { k.box(4, 5, 0, 2.9, -4, 1.6, c.hullB, { cut: .07, open: ['-y'] }); k.box(4, 5, 0, 1.5, 1.6, 4.2, c.hullB, { cut: .07, open: ['-y'] }); k.box(3.9, 5.1, 2.85, 3.05, -4.05, 1.7, c.hull, { cut: .04 }); k.box(3.9, 5.1, 1.45, 1.65, 1.55, 4.3, c.hull, { cut: .04 });
    // A seal-like animal nobody has named, in stone, looking unimpressed.
    limb([[4.5, 1.65, 3.6], [4.5, 1.9, 3.0], [4.5, 2.2, 2.6], [4.5, 2.75, 2.75], [4.5, 2.95, 3.1]], [.14, .36, .34, .24, .12], c.hull, { sides: [6, 8, 13] }); if (d) for (const o of [-1, 1]) k.face([[4.5 + o * .3, 1.66, 3], [4.5 + o * .62, 1.66, 3.3], [4.5 + o * .28, 1.9, 2.7]].sort(() => 0), c.hull);
    k.lathe('y', 4.5, -3.3, [[3.05, .3], [3.2, .3], [3.3, .09], [5.1, .07], [5.2, .2]], c.trim, { n: n(6, 8, 12) }); k.lathe('y', 4.5, -3.3, [[5.2, .2], [5.55, .32], [5.8, .1]], c.warm, { n: n(6, 8, 14), m: GLOW }); });
  for (const x of [-2.6, 2.6]) { k.pipe([[x, 0, 4.9], [x, 3.4, 4.9]], .13, c.cloth, { n: 7, m: 0 }); if (d) for (let i = 0; i < n(0, 3, 6); i++) k.lathe('y', x, 4.9, [[.5 + i * 3 / n(1, 3, 6), .14], [.7 + i * 3 / n(1, 3, 6), .14]], c.hull, { n: n(4, 7, 9), caps: [false, false] }); k.lathe('y', x, 4.9, [[3.4, .18], [3.55, .2], [3.75, .03]], c.accent, { n: n(6, 8, 12), m: METAL }); }
}

function bridge(k, c, t) {
  const { d, n, tone, lamp } = t, m = n(6, 10, 16), L = 7;
  // Humped footbridge along Z, 14 m, for a canal 9 m wide. Arched under, stepped over.
  const top = z => 2.2 * (1 - (z / L) ** 2) + .12, under = z => Math.max(0, 1.75 * Math.sqrt(Math.max(0, 1 - (z / 4.6) ** 2)));
  for (let i = 0; i < m; i++) { const a = -L + 2 * L * i / m, b = -L + 2 * L * (i + 1) / m, ya = top(a), yb = top(b);
    k.face([[-1.7, ya, a], [-1.7, yb, b], [1.7, yb, b], [1.7, ya, a]], tone(c.deck, .14), { crease: 5 }); if (d) { const y = Math.max(ya, yb), z = ya > yb ? a : b; k.box(-1.65, 1.65, y - .02, y + .03, z - .06, z + .06, c.hullB, { open: ['-y'] }); }
    k.both(() => { const P = (x, f, z) => [x, f(z), z]; k.face([P(2, under, b), P(2, under, a), [2, ya + .9, a], [2, yb + .9, b]], tone(c.hull, .08)); k.face([[1.7, ya, a], [1.7, yb, b], [1.7, yb + .9, b], [1.7, ya + .9, a]], c.hull); k.face([[1.62, ya + .9, b > a ? a : b], [1.62, yb + .9, b], [2.08, yb + .9, b], [2.08, ya + .9, a]], c.hullB, { crease: 60 }); k.face([[2.08, ya + .9, a], [2.08, yb + .9, b], [2.08, yb + .76, b], [2.08, ya + .76, a]], c.hullB); k.face([[1.62, ya + .9, a], [1.62, yb + .9, b], [1.62, yb + .78, b], [1.62, ya + .78, a]].reverse(), c.hullB); });
    if (under(a) + under(b) > 0) k.face([[-2, under(a), a], [2, under(a), a], [2, under(b), b], [-2, under(b), b]], t.shade(c.hullB, .8), { crease: 60 }); }
  for (const s of [1, -1]) { k.box(-2, 2, 0, .12, s > 0 ? L - .01 : -L - .5, s > 0 ? L + .5 : -L + .01, c.hull, { open: ['-y'] }); k.both(() => { k.box(1.55, 2.15, 0, 1.3, s * L - .3, s * L + .3, c.hullB, { cut: .05, open: ['-y'] }); k.lathe('y', 1.85, s * L, [[1.3, .1], [1.4, .24], [1.62, .24], [1.78, .05]], c.hull, { n: n(6, 8, 14) }); }); }
  k.both(() => { k.pipe([[1.85, 3.2, 0], [1.85, 4.9, 0]], .06, c.trim, { n: 6 }); k.lathe('y', 1.85, 0, [[4.9, .14], [5.2, .24], [5.4, .08]], c.warm, { n: n(6, 8, 14), m: GLOW }); k.lathe('y', 1.85, 0, [[5.4, .28], [5.6, .04]], c.trim, { n: n(6, 8, 12) }); });
}

function parterre(k, c, t) {
  const { d, n, tone, rnd, all4, clump } = t;
  // Knot garden, 10 m square, one arm left unclipped on purpose.
  k.box(-5, 5, 0, .12, -5, 5, c.deck, { open: ['-y'] }); k.lathe('y', 0, 0, [[.12, 1.5], [.55, 1.5], [.55, 1.25]], c.hull, { n: n(8, 16, 26), caps: [false, false], crease: 20 }); k.lathe('y', 0, 0, [[.4, 1.25], [.55, 1.25]], c.hull, { n: n(8, 16, 26), caps: [false, false], bore: true }); k.lathe('y', 0, 0, [[.4, 1.26], [.401, .1]], c.glass, { n: n(8, 16, 26), m: METAL, caps: [false, false] });
  k.lathe('y', 0, 0, [[.4, .2], [.9, .12], [1.2, .5], [1.28, .52]], c.trim, { n: n(7, 10, 18), caps: [false, true] }); k.lathe('y', 0, 0, [[1.28, .1], [1.6, .16], [2.05, .03]], c.trim, { n: n(5, 7, 10) });
  all4(i => { const hedge = (x0, x1, z0, z1, h, col = c.leaf) => k.box(x0, x1, .12, h, z0, z1, tone(col, .12), { cut: .07, open: ['-y'] });
    hedge(1.1, 4.7, 4.3, 4.7, .75); hedge(4.3, 4.7, 1.1, 4.3, .75); hedge(1.1, 1.45, 2.3, 4.3, .6); hedge(2.3, 4.3, 1.1, 1.45, .6);
    const beds = n(3, 7, 15); for (let j = 0; j < beds; j++) { const x = 1.9 + rnd() * 2, z = 1.9 + rnd() * 2; k.lathe('y', x, z, [[.12, .2], [.34, .26], [.5, .1]], tone([c.cloth, c.pale, c.accent, c.leafB][(i + j) % 4], .2), { n: n(5, 6, 8) }); }
    k.box(2.6, 3.4, .12, .7, 2.6, 3.4, c.hullB, { cut: .06, open: ['-y'] }); if (i === 2) clump(3, 1.9, 3, 1.25, c.leafB); else k.lathe('y', 3, 3, [[.7, .1], [.95, .1], [1, .62], [1.9, .38], [2.7, .03]], i % 2 ? c.leaf : c.leafB, { n: n(6, 9, 14), crease: 40 }); });
}

function quay(k, c, t) {
  const { d, n, tone, lamp, courses } = t;
  // Harbour edge along X, water on +Z, deck at 1.2 m to match a moored boat.
  k.box(-4, 4, 0, .95, -2, 2, c.hullB, { open: ['-y', '+y'] }); courses(front(-4, 4, 0, .95, 2.005), 2, 6, c.hullB, { rise: .03, odd: c.trim }); k.box(-4, 4, .95, 1.2, -2, 2.15, c.hull, { cut: .05 }); for (let i = 0; i < n(2, 4, 7); i++) { const w = 8 / n(2, 4, 7); k.face(above(-4 + i * w + .02, -4 + (i + 1) * w - .02, 1.204, -1.9, 1.5), tone(c.deck, .16)); }
  for (const x of [-2.4, 2.4]) { k.lathe('y', x, 1.55, [[1.2, .24], [1.35, .15], [1.62, .15], [1.7, .28], [1.82, .22]], c.dark, { n: n(7, 10, 16), m: METAL }); k.pipe([[x, 0, 2.42], [x, 2.6, 2.42]], .14, c.wood, { n: 7, m: 0 }); k.lathe('y', x, 2.42, [[2.6, .17], [2.75, .03]], c.cloth, { n: 7 }); }
  k.pipe([[-.5, 1.2, -1.4], [-.5, 4.6, -1.4]], .07, c.trim, { n: 7 }); k.pipe([[-.5, 4.5, -1.4], [-.5, 4.7, -.9], [-.5, 4.4, -.5]], .045, c.trim, { n: 5 }); k.lathe('y', -.5, -.5, [[3.85, .1], [4.1, .22], [4.3, .22], [4.42, .08]], c.warm, { n: n(6, 8, 14), m: GLOW });
  k.box(.6, 1.6, 1.2, 1.85, -1.7, -1, c.wood, { cut: .04, open: ['-y'] }); k.box(1.1, 1.9, 1.85, 2.3, -1.75, -1.1, c.cloth, { cut: .04 }); k.lathe('y', 2.9, -1.3, [[1.2, .32], [1.6, .4], [2, .3]], c.wood, { n: n(7, 10, 16), crease: 60 });
  for (const [i, y] of [[0, .4], [1, .8]]) k.box(-3.7, -2.1, 0, y, -2.9 + i * .45, -2, c.hull, { cut: .03, open: ['-y'] });
  if (d) { for (let i = 0; i < n(0, 5, 9); i++) k.pipe([[3.4, .1 + i * 1.05 / n(1, 5, 9), 2.1], [3.85, .1 + i * 1.05 / n(1, 5, 9), 2.1]], .025, c.iron, { n: 4 }); } for (const x of [3.4, 3.85]) k.pipe([[x, .05, 2.1], [x, 1.5, 2.1]], .03, c.iron, { n: 5 });
}

function yacht(k, c, t) {
  const { d, n, pane, lamp, tone, limb, metal } = t;
  // Envoy's yacht: a swan-breasted hull, a glass saloon, two folded sails for fins.
  // Bow toward -Z. Scenery, no flight data.
  const s = n(5, 7, 10), ring = (z, w, y0, y1) => Array.from({ length: s * 2 }, (_, i) => { const a = Math.PI * 2 * i / (s * 2); return [Math.cos(a) * w * (Math.sin(a) > 0 ? 1 : .92), (y0 + y1) / 2 + Math.sin(a) * (y1 - y0) / 2, z]; });
  const hull = n([[-11, .15, 3.6, 3.9], [-8, 1, 2.3, 4.1], [-3, 2.1, 1.3, 4], [4, 2.2, 1.3, 3.9], [9, 1.1, 2, 3.7]], [[-11, .15, 3.6, 3.9], [-9.6, .55, 2.9, 4.1], [-8, 1, 2.3, 4.1], [-5.5, 1.65, 1.6, 4.05], [-3, 2.1, 1.3, 4], [.5, 2.3, 1.2, 3.95], [4, 2.2, 1.3, 3.9], [6.8, 1.75, 1.6, 3.85], [9, 1.1, 2, 3.7]], [[-11, .15, 3.6, 3.9], [-10.4, .36, 3.2, 4.05], [-9.6, .55, 2.9, 4.1], [-8, 1, 2.3, 4.1], [-6.7, 1.36, 1.9, 4.08], [-5.5, 1.65, 1.6, 4.05], [-3, 2.1, 1.3, 4], [-1.2, 2.26, 1.22, 3.97], [.5, 2.3, 1.2, 3.95], [2.2, 2.28, 1.23, 3.93], [4, 2.2, 1.3, 3.9], [5.5, 2, 1.44, 3.88], [6.8, 1.75, 1.6, 3.85], [8, 1.42, 1.8, 3.78], [9, 1.1, 2, 3.7]]).map(a => ring(...a));
  k.loft(hull, (r, i) => i === s || i === s * 2 - 1 ? c.accent : i > s ? i === s + 1 || i === s * 2 - 2 ? c.hull : c.trim : i > 0 && i < s - 1 ? c.hullB : c.hull, { crease: 60 });
  // Saloon.
  const cab = (z, w, y) => [[w, 3.7, z], [w * .82, y, z], [-w * .82, y, z], [-w, 3.7, z]]; k.loft([cab(-5.6, .7, 4), cab(-3.8, 1.25, 5.1), cab(1.6, 1.45, 5.3), cab(3.4, 1.1, 4.3)], (r, i) => i === 1 ? c.hull : r === 1 ? c.glass : c.hullB, { crease: 20, caps: [true, true] });
  k.both(s2 => { for (let i = 0; i < n(2, 4, 6); i++) { const w = 4.8 / n(2, 4, 6), a = -3.4 + i * w, q = (z, v) => [1.28 + (z + 3.8) * .037 - v * .25 + .012, 3.95 + v * 1.05, z]; k.face([q(a + w * .86, 0), q(a, 0), q(a, 1), q(a + w * .86, 1)], i % 2 ? c.warm : c.cool, { m: GLOW }); }
    // Folded sail fins.
    const fin = [[1.9, 3.4, 1], [1.9, 3.2, 6.8], [5.2, 5.2, 9.6], [6.3, 6.6, 9.9], [4.1, 4.8, 5]], low = p => [p[0], p[1] - .12, p[2]]; for (const f of [[0, 1, 4], [1, 2, 3], [1, 3, 4]]) { k.face(f.map(i => fin[i]), c.cloth, { crease: 30 }); k.face(f.map(i => low(fin[i])).reverse(), c.hull, { crease: 30 }); } fin.forEach((p, i) => { const q = fin[(i + 1) % fin.length]; k.face([low(p), low(q), q, p], c.accent); }); limb([[1.8, 3.3, .8], [4.1, 4.75, 4.9], [6.35, 6.6, 9.95]], [.16, .12, .05], c.accent, { sides: [5, 7, 10], m: METAL }); if (d) for (const [a, b] of [[[1.95, 3.24, 4], [4.4, 4.9, 7]], [[1.95, 3.2, 6], [5, 5.25, 9]]]) k.pipe([a.map((v, i) => v + (i === 1 ? .08 : 0)), b.map((v, i) => v + (i === 1 ? .1 : 0))], .05, c.accent, { n: 5 });
    k.lathe('z', 1.15, 2.7, [[6.6, .3], [7.4, .58], [9.6, .5], [9.9, .4]], c.trim, { n: n(8, 12, 20), m: METAL, caps: [true, false] }); k.lathe('z', 1.15, 2.7, [[9.6, .4], [9.75, .38]], c.cool, { n: n(8, 12, 20), m: GLOW }); lamp(6.25, 6.4, 6.55, 6.7, 9.8, 9.98, s2 > 0 ? c.starboard : c.port);
    for (const z of [-4.5, 4]) { k.pipe([[1.2, 1.7, z], [1.75, .1, z]], .09, c.steel, { n: 7 }); k.box(1.4, 2.1, 0, .12, z - .4, z + .4, c.dark, { cut: .03, open: ['-y'] }); } });
  limb([[0, 3.7, -10.7], [0, 4.6, -11.2], [0, 5.7, -10.7], [0, 6.05, -10.2], [0, 5.8, -9.85]], [.2, .15, .12, .1, .03], c.accent, { sides: [6, 8, 12], m: METAL });
}

export const lagoon = { title: 'Canal palaces', assets: {
  'lagoon-palace-front': { title: 'Palace front', category: 'building', use: 'Ten metres of palace, water or street on +Z; chain along X.', reach: 1.4, minCut: .05, range: 55, tile: { x: 10 },
    boxes: [[-5, 0, -4.3, 5, 13.7, 4.2], [-3.2, 4.75, 4.1, 3.2, 5.9, 4.5]], sockets: { door: [0, .2, 4.6], balcony: [0, 5, 3.8] }, build: front10 },
  'lagoon-pavilion': { title: 'Copper pavilion', category: 'building', use: 'Domed garden pavilion, open all round; floor at 0.6 m.', reach: 1.1, minCut: .05, range: 45,
    boxes: [[-5.2, 0, -2, 5.2, .2, 2], [-2, 0, -5.2, 2, .2, 5.2], [-3.7, 0, -3.7, 3.7, .2, 3.7], [-4.8, .2, -1.8, 4.8, .4, 1.8], [-1.8, .2, -4.8, 1.8, .4, 4.8], [-3.3, .2, -3.3, 3.3, .6, 3.3], ...Array.from({ length: 8 }, (_, i) => { const a = Math.PI * 2 * (i + .5) / 8, x = Math.cos(a) * 3.6, z = Math.sin(a) * 3.6; return [+(x - .3).toFixed(2), .4, +(z - .3).toFixed(2), +(x + .3).toFixed(2), 4.5, +(z + .3).toFixed(2)]; }), [-2.5, .6, -1.5, -1.9, 1.05, 1.5], [1.9, .6, -1.5, 2.5, 1.05, 1.5]], sockets: { meet: [0, .6, 0] }, build: pavilion },
  'lagoon-water-stair': { title: 'Water stair', category: 'building', use: 'Landing steps down to a canal on +Z, head at 2.4 m.', reach: 1, minCut: .05, range: 40,
    boxes: [...Array.from({ length: 8 }, (_, i) => [-4, 0, -2, 4, +(.3 * (i + 1)).toFixed(2), 4 - i * .75]), [-4, 0, -4, 4, 2.4, -2], ...[-5.1, 3.9].flatMap(x => [[x, 0, -4, x + 1.2, 3.05, 1.7], [x, 0, 1.7, x + 1.2, 1.65, 4.3]])], sockets: { head: [0, 2.4, -3], boat: [0, 0, 5.6] }, build: waterStair },
  'lagoon-bridge': { title: 'Humped bridge', category: 'building', use: 'Footbridge over a 9 m canal, along Z; 14 m between landings.', reach: 1, minCut: .04, range: 40,
    boxes: [...Array.from({ length: 20 }, (_, i) => { const a = +(-7 + i * .7).toFixed(1), e = +(a + .7).toFixed(1), z = a + .35, y = 2.2 * (1 - (z / 7) ** 2) + .12, u = Math.abs(z) < 4.5 ? Math.max(0, 1.75 * Math.sqrt(1 - (z / 4.6) ** 2)) : 0; return [[-2, +Math.min(u, y - .15).toFixed(2), a, 2, +y.toFixed(2), e], [-2.08, +y.toFixed(2), a, -1.62, +(y + .9).toFixed(2), e], [1.62, +y.toFixed(2), a, 2.08, +(y + .9).toFixed(2), e]]; }).flat()], sockets: { crown: [0, 2.3, 0] }, build: bridge },
  'lagoon-parterre': { title: 'Knot garden', category: 'building', use: 'Ten metre square of clipped garden with a basin; tiles both ways.', reach: .9, minCut: .05, range: 32, tile: { x: 10, z: 10 },
    boxes: [[-1.5, 0, -1.5, 1.5, 1.3, 1.5], ...[-1, 1].flatMap(x => [-1, 1].map(z => [Math.min(x * 1.1, x * 4.7), 0, Math.min(z * 1.1, z * 4.7), Math.max(x * 1.1, x * 4.7), .8, Math.max(z * 1.1, z * 4.7)]))], build: parterre },
  'lagoon-quay': { title: 'Quay', category: 'building', use: 'Harbour edge, water on +Z, deck at 1.2 m; chain along X every 8 m.', reach: .8, minCut: .04, range: 32, tile: { x: 8 },
    boxes: [[-4, 0, -2, 4, 1.2, 2.15], [-3.7, 0, -2.9, -2.1, .4, -2], [-3.7, .4, -2.45, -2.1, .8, -2], [-.6, 1.2, -1.5, -.4, 4.7, -1.3], [.6, 1.2, -1.75, 1.9, 2.3, -1], [2.5, 1.2, -1.7, 3.3, 2, -.9], ...[-2.4, 2.4].map(x => [x - .28, 1.2, 1.27, x + .28, 1.82, 1.83])], sockets: { moor: [0, 1.2, 1] }, build: quay },
  'lagoon-envoy-yacht': { title: 'Envoy’s yacht', category: 'spacecraft', facing: '-Z', use: 'Court courier with folded sail fins. Scenery, no flight data.', reach: 1.1, minCut: .04, range: 60,
    boxes: [[-2.3, 0, -8, 2.3, 5.3, 9.9], [-1, 2.3, -11, 1, 5, -8], [-6.3, 3.2, 1, -2.3, 6.6, 9.9], [2.3, 3.2, 1, 6.3, 6.6, 9.9]], sockets: { hatch: [2.8, 0, -1] }, build: yacht },
} };
