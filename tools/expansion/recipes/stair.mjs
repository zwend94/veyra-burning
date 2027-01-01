// Vertical capital kit: pale stone, bronze and a great deal of glass, climbing one
// road round a mountain. For Verrin Stair, Candlemark, Gild and Commonlock, and
// any chamber where a government has to sit in a circle. Height here is age, not
// rank: the steps are worn, and the oldest people live at the top.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const rect = (w, d, y, x = 0, z = 0) => [[x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x - w, y, z + d]];

function towerBase(k, c, t) {
  const { d, n, all4, archWall, windows, tone, courses, lamp } = t;
  // A civic block with an arcade cut into every side; the shaft stands on top.
  k.box(-6.6, 6.6, 0, 11, -6.6, 6.6, c.hullB, { open: ['-y', '+y'] });
  all4(i => {
    for (const x of [-4.4, 0, 4.4]) k.within(p => [p[0] + x, p[1], p[2]], () => archWall(-2.2, 2.2, 0, 5.4, 6.7, 7.6, 3, 3, 4.6, c.hull, { band: c.trim, sole: false, seg: [4, 8, 12] }));
    k.box(-6.6, 6.6, 5.4, 5.8, 6.6, 7.9, c.trim, { cut: .07 });
    for (const x of [-4.4, 0, 4.4]) { k.face(front(x - 1.3, x + 1.3, .1, 3.9, 6.62), t.shade(c.glass, .8), { m: METAL }); if (d) for (const q of [-.45, .45]) k.box(x + q - .04, x + q + .04, .1, 3.9, 6.6, 6.68, c.trim, { open: ['-y', '-z'] }); k.face(front(x - 1.3, x + 1.3, 3.95, 4.3, 6.63), c.warm, { m: GLOW }); }
    windows(front(-6.2, 6.2, 6.2, 10.4, 6.6), n(4, 5, 7), n(1, 2, 2), { lit: .6, deep: .14, frame: c.trim, glow: c.warm });
    k.box(6.2, 7.4, 0, 11, 6.2, 7.4, tone(c.hull, .08), { cut: .12, open: ['-y'] });
    if (d) for (const y of [2.2, 4.4, 8.4]) k.box(6.14, 7.46, y, y + .22, 6.14, 7.46, c.trim, { cut: .03 });
    k.box(-6.9, 6.9, 10.6, 11.2, 6.5, 7.3, c.hull, { cut: .08 });
    if (d > 1) for (let j = 0; j < 14; j++) k.box(-6.4 + j * .96, -6.1 + j * .96, 10.3, 10.6, 6.6, 7.0, c.trim, { open: ['-z', '+y'] });
    lamp(-5.9, -5.7, 4.8, 5.1, 7.9, 8.05, c.warm); lamp(5.7, 5.9, 4.8, 5.1, 7.9, 8.05, c.warm);
    if (i === 0) k.box(-6.6, 6.6, 0, .14, 6.6, 7.95, c.deck, { open: ['-y'] });
  });
  k.box(-7.4, 7.4, 11.2, 12, -7.4, 7.4, c.hullB, { cut: .15, open: ['-y'] });
}

function towerShaft(k, c, t) {
  const { d, n, all4, windows, tone } = t;
  // 24 m of mostly window between four stone piers. Stacks on itself.
  k.box(-5.4, 5.4, 0, 24, -5.4, 5.4, t.shade(c.glass, .55), { m: METAL, open: ['-y'] });
  all4(() => {
    k.box(4.7, 6.2, 0, 24, 4.7, 6.2, c.hull, { cut: .14, open: ['-y'] });
    for (let j = 0; j < 3; j++) { const y = j * 8; k.box(-4.7, 4.7, y, y + .7, 5.2, 5.95, tone(c.trim, .08), { cut: .06 }); windows(front(-4.6, 4.6, y + .9, y + 7.8, 5.41), n(3, 4, 4), n(2, 2, 3), { lit: .5, border: .05, deep: d > 1 ? .08 : .02, frame: c.hullB, mx: .1, my: .08 });
      if (d) for (const x of n([], [0], [-2.3, 2.3])) k.box(x - .07, x + .07, y + .7, y + 8, 5.4, 5.75, c.trim, { open: ['-z', '-y', '+y'] }); }
    // A planted balcony on one floor in three, where people have moved in.
    k.box(-3, 3, 15.6, 16, 5.9, 7.1, c.hull, { cut: .08 }); for (const x of [-2.9, 2.9]) k.box(x - .1, x + .1, 16, 16.9, 5.9, 7.1, c.trim, { open: ['-y'] }); k.box(-3, 3, 16, 16.9, 6.95, 7.1, c.trim, { cut: .03, open: ['-y'] });
    for (let i = 0; i < n(1, 4, 8); i++) { const w = 5.2 / n(1, 4, 8), x = -2.6 + i * w; k.box(x + .05, x + w - .05, 16, 17 + t.rnd() * .35, 6.35, 6.9, t.rnd() > .5 ? c.leaf : c.leafB, { cut: .18, open: ['-y'] }); }
  });
}

function towerCrown(k, c, t) {
  const { d, n, all4, windows, dome, lamp } = t;
  // Set back twice, then a lamp-house. Each tower's is the work of its eldest floor.
  k.loft([rect(6.2, 6.2, 0), rect(6.4, 6.4, .8), rect(6.4, 6.4, 1.1)], c.trim, { flip: false });
  k.box(-5, 5, 1.1, 6, -5, 5, c.hull, { cut: .2, open: ['-y'] }); k.box(-5.3, 5.3, 5.6, 6.1, -5.3, 5.3, c.trim, { cut: .08 }); k.box(-3.4, 3.4, 6.1, 9.6, -3.4, 3.4, c.hullB, { cut: .18, open: ['-y'] }); k.box(-3.8, 3.8, 9.4, 9.9, -3.8, 3.8, c.trim, { cut: .08 });
  all4(() => {
    windows(front(-4.4, 4.4, 1.5, 5.4, 5), n(3, 5, 6), n(1, 2, 2), { lit: .75, deep: .1, frame: c.trim }); windows(front(-2.9, 2.9, 6.5, 9.2, 3.4), n(2, 3, 4), 1, { lit: .9, deep: .08, frame: c.trim });
    k.loft([rect(.5, .5, 1.1, 5.7, 5.7), rect(.34, .34, 4.2, 5.7, 5.7), rect(.05, .05, 6.4, 5.7, 5.7)], c.hull, { flip: false, caps: [false, true] });
    if (d) k.pipe([[-5.9, 1.9, 6.1], [5.9, 1.9, 6.1]], .05, c.second, { n: 5 }); if (d > 1) for (let i = 0; i < 9; i++) k.pipe([[-5.4 + i * 1.35, 1.1, 6.1], [-5.4 + i * 1.35, 1.9, 6.1]], .035, c.second, { n: 4 });
  });
  for (let i = 0; i < n(6, 8, 12); i++) { const a = Math.PI * 2 * i / n(6, 8, 12); k.pipe([[Math.cos(a) * 2.2, 9.9, Math.sin(a) * 2.2], [Math.cos(a) * 2.2, 12.4, Math.sin(a) * 2.2]], .14, c.trim, { n: 6 }); }
  k.lathe('y', 0, 0, [[9.9, 1.2], [10.4, 1.35], [12, 1.35], [12.4, .9]], c.warm, { n: n(8, 12, 20), m: GLOW }); k.lathe('y', 0, 0, [[12.3, 2.6], [12.6, 2.7]], c.trim, { n: n(8, 14, 24) }); dome(0, 12.6, 0, 2.5, 1.9, c.second, { rib: c.trim }); k.lathe('y', 0, 0, [[14.3, .3], [15, .12], [16.6, .04]], c.trim, { n: 6, m: METAL });
  lamp(-.14, .14, 16.5, 16.8, -.14, .14, c.port);
}

function terrace(k, c, t) {
  const { d, n, archWall, courses, tone, windows, lamp, slab, glyphs, rnd } = t;
  // A length of the one road: shops in the retaining wall, the street on top at 6 m.
  k.box(-6, 6, 0, 5.6, -4, 2.6, c.hullB, { open: ['-y', '+y'] });
  for (const x of [-3.9, 0, 3.9]) { k.within(p => [p[0] + x, p[1], p[2]], () => archWall(-1.95, 1.95, 0, 5.2, 2.7, 3.6, 2.7, 2.6, 3.9, c.hull, { band: c.trim, sole: false, seg: [4, 8, 12] }));
    const shop = x ? (x > 0 ? c.accent : c.second) : c.wood; k.face(front(x - 1.3, x + 1.3, .9, 2.7, 2.62), t.shade(c.warm, .85), { m: GLOW }); k.box(x - 1.3, x + 1.3, 0, .9, 2.6, 2.95, shop, { cut: .04, open: ['-y', '-z'] });
    if (d) { for (const q of [-.43, .43]) k.box(x + q - .03, x + q + .03, .9, 2.7, 2.6, 2.68, c.trim, { open: ['-z', '-y'] }); k.box(x - 1.3, x + 1.3, 2.7, 3.15, 2.62, 2.8, shop, { cut: .03, open: ['-z'] }); glyphs(front(x - 1.1, x + 1.1, 2.8, 3.06, 2.81), 1, c.pale); }
    if (d > 1) for (let i = 0; i < 6; i++) { const w = .2 + rnd() * .16, X = x - 1.1 + i * .38; k.box(X, X + w, .9, 1.15 + rnd() * .3, 2.64, 2.9, tone([c.cloth, c.leaf, c.trim, c.second][i % 4], .2), { cut: .03, open: ['-y'] }); } }
  for (const x of [-5.92, 5.92]) k.face(front(x - .08, x + .08, 0, 5.2, 3.6), c.hull);
  k.box(-6, 6, 5.2, 6, -4, 4, c.hull, { cut: .06 });
  for (let i = 0; i < n(2, 4, 6); i++) for (let j = 0; j < n(1, 2, 3); j++) { const w = 12 / n(2, 4, 6), e = 6.6 / n(1, 2, 3); k.face(above(-6 + i * w + .03, -6 + (i + 1) * w - .03, 6.006, -3.9 + j * e + .03, -3.9 + (j + 1) * e - .03), tone(c.deck, .14)); }
  // Parapet, worn in the middle where people lean to look down.
  k.box(-6, 6, 6, 6.25, 3.3, 3.8, c.trim, { open: ['-y'] }); for (let i = 0; i < n(4, 8, 14); i++) { const x = -6 + 12 * (i + .5) / n(4, 8, 14); k.lathe('y', x, 3.55, [[6.25, .11], [6.5, .17], [6.85, .09]], c.hull, { n: n(4, 6, 9), caps: [false, false] }); } k.box(-6, 6, 6.85, 7.05, 3.25, 3.85, c.hull, { cut: .05 });
  lamp(-.18, .18, 9.1, 9.5, 2.9, 3.26, c.warm); k.pipe([[0, 6, 3.1], [0, 9.1, 3.1]], .07, c.second, { n: 7 }); k.lathe('y', 0, 3.08, [[9.5, .34], [9.7, .05]], c.second, { n: n(6, 8, 12), m: METAL });
  k.box(-4.6, -3, 6, 6.5, -3.4, -2.8, c.wood, { cut: .06, open: ['-y'] }); k.box(2.6, 4.4, 6, 6.6, -3.5, -2.7, c.hullB, { cut: .08, open: ['-y'] }); t.clump(3.5, 7.1, -3.1, .75, c.leaf);
}

function grandSteps(k, c, t) {
  const { d, n, steps, tone, courses, lamp } = t;
  // One flight of the Stair: 6 m up, worn pale down the middle, a rail for the old.
  steps(-3.6, 3.6, 0, 6, -5, 5, 20, c.hull); k.box(-3.6, 3.6, 0, 6, -6, -5, c.hull, { open: ['-y', '+z'] }); 
  k.both(() => {
    k.loft([[[3.6, 0, 5.6], [4.6, 0, 5.6], [4.6, 1, 5.6], [3.6, 1, 5.6]], [[3.6, 0, 5], [4.6, 0, 5], [4.6, 1, 5], [3.6, 1, 5]], [[3.6, 0, -5], [4.6, 0, -5], [4.6, 7, -5], [3.6, 7, -5]], [[3.6, 0, -6], [4.6, 0, -6], [4.6, 7, -6], [3.6, 7, -6]]].reverse(), c.hullB, { crease: 15 });
    k.box(3.5, 4.7, 6.95, 7.2, -6.02, -4.9, c.trim, { cut: .05 }); k.box(3.5, 4.7, .95, 1.2, 4.9, 5.65, c.trim, { cut: .05 });
    k.pipe([[3.35, 1, 5], [3.35, 7, -5], [3.35, 7, -6]], .05, c.second, { n: 6 }); for (let i = 0; i <= n(2, 4, 8); i++) { const u = i / n(2, 4, 8); k.pipe([[3.35, 6 * u, 5 - 10 * u], [3.35, 1 + 6 * u, 5 - 10 * u]], .035, c.second, { n: 5 }); }
    k.lathe('y', 4.1, 5.28, [[1.2, .16], [1.5, .22], [2.5, .09], [2.7, .2]], c.second, { n: n(6, 8, 14), m: METAL }); k.lathe('y', 4.1, 5.28, [[2.7, .16], [2.95, .24], [3.2, .1]], c.warm, { n: n(6, 8, 14), m: GLOW });
    if (d) for (let i = 0; i < 4; i++) k.face(right(4.604, .4 + i * 1.3, 1.1 + i * 1.3, -4.6, 4 - i * 2.2), tone(c.hull, .16));
  });
  // Birthdays are carved on the risers; the inlay marks every fifth step.
  for (let i = 4; i < 20; i += 5) k.face(above(-3.2, 3.2, 6 * (i + 1) / 20 + .004, 5 - (i + 1) / 2 + .06, 5 - (i + 1) / 2 + .2), c.trim);
}

function skybridge(k, c, t) {
  const { d, n, lamp, tone, archLine } = t;
  // Glazed street between towers, 16 m along Z, walked at 0.6 m above its underside.
  k.box(-2.4, 2.4, .1, .6, -8, 8, c.hull, { cut: .06 }); k.face(above(-1.9, 1.9, .605, -8, 8), c.deck);
  const seg = n(5, 8, 12), ring = w => archLine(w * 2, 2.1, 2.1 + w * .78, seg);
  for (const z of n([-8, 0, 7.7], [-8, -4, 0, 4, 7.7], [-8, -5.4, -2.7, 0, 2.7, 5.4, 7.7])) { const o = ring(2.45), q = ring(2.2); for (const [e, s] of [[z + .3, 1], [z, -1]]) for (let i = 0; i < seg; i++) { const f = [[...q[i], e], [...o[i], e], [...o[i + 1], e], [...q[i + 1], e]]; k.face(s < 0 ? f : [...f].reverse(), c.trim); }
    for (let i = 0; i < seg; i++) { k.face([[...o[i], z], [...o[i], z + .3], [...o[i + 1], z + .3], [...o[i + 1], z]], c.trim); k.face([[...q[i], z], [...q[i], z + .3], [...q[i + 1], z + .3], [...q[i + 1], z]].reverse(), c.trim); }
    k.both(() => k.box(2.2, 2.45, .6, 2.1, z, z + .3, c.trim, { open: ['-y', '+y'] })); }
  // Opaque lower wall and a solid roof strip; the sides between are left open to the air.
  k.both(s => { k.box(2.25, 2.4, .6, 1.55, -7.98, 7.98, c.hullB, { open: ['-y'] }); k.box(2.16, 2.46, 1.5, 1.66, -7.98, 7.98, c.wood, { cut: .03 }); k.box(.9, 1.2, .02, .14, -7.9, 7.9, c.second, { open: ['+y'] }); });
  const top = ring(2.38), lower = ring(2.27), a = Math.floor(seg * .28), b = Math.ceil(seg * .72); for (let i = a; i < b; i++) { k.face([[...top[i], -8], [...top[i], 8], [...top[i + 1], 8], [...top[i + 1], -8]], c.second, { m: METAL }); k.face([[...lower[i], -8], [...lower[i], 8], [...lower[i + 1], 8], [...lower[i + 1], -8]].reverse(), c.hull); }
  for (const i of [a, b]) { const [p, q] = [top[i], lower[i]], f = [[...p, -8], [...p, 8], [...q, 8], [...q, -8]]; k.face(i === a ? [...f].reverse() : f, c.trim); }
  // Deep truss under the floor.
  for (const x of [-1.6, 1.6]) { k.pipe([[x, -0 + .02, -7.5], [x, .02, 7.5]], .02, c.second, { n: 4 }); }
  for (const z of n([0], [-4, 4], [-5.4, 0, 5.4])) { k.pipe([[0, 3.75, z], [0, 3.3, z]], .02, c.second, { n: 4 }); lamp(-.16, .16, 3, 3.3, z - .16, z + .16, c.warm); }
}

function rotunda(k, c, t) {
  const { d, n, column, dome, tone } = t, m = 12, R = 14;
  // The chamber's shell: twelve columns, a ring, a dome with an open eye. 24 m clear.
  for (let i = 0; i < m; i++) { const a = Math.PI * 2 * (i + .5) / m; column(Math.cos(a) * R, Math.sin(a) * R, 0, 9, .7, c.hull, { flute: true, cap: c.trim, sides: [6, 8, 9] }); }
  const s = n(12, 24, 36), flat = (r0, r1, y, up) => { for (let i = 0; i < s; i++) { const p = (r, j) => { const a = Math.PI * 2 * (j + .5) / s; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, q = [p(r0, i), p(r1, i), p(r1, i + 1), p(r0, i + 1)]; k.face(up ? [...q].reverse() : q, c.hullB); } };
  k.lathe('y', 0, 0, [[9, 15.1], [9.5, 15.3], [10.2, 15.3], [10.2, 15.6], [10.6, 15.6], [10.62, 15.2]], i => i === 1 ? c.hull : c.trim, { n: s, caps: [false, false], crease: 30 }); k.lathe('y', 0, 0, [[9, 12.9], [10.6, 12.7]], c.hull, { n: s, caps: [false, false], bore: true }); flat(12.9, 15.1, 9, false);
  const shell = (r, h, y, bore) => { const q = n(3, 5, 7), list = Array.from({ length: q + 1 }, (_, i) => { const a = Math.PI / 2 * .8 * i / q; return [y + Math.sin(a) * h, Math.cos(a) * r]; }); k.lathe('y', 0, 0, list, bore ? (r, i) => (r + i) % 2 ? tone(c.hullB, .06) : tone(c.hull, .06) : (r, i) => i % 3 === 0 ? c.trim : c.second, { n: s, caps: [false, false], crease: 70, bore }); return list.at(-1); };
  const o = shell(15.3, 7.2, 10.6, false), e = shell(12.7, 6.2, 10.6, true); k.lathe('y', 0, 0, [[e[0], e[1]], [o[0] + .3, e[1]]], c.trim, { n: s, caps: [false, false], bore: true }); k.lathe('y', 0, 0, [[o[0] - .2, o[1] + .1], [o[0] + .3, o[1]]], c.trim, { n: s, caps: [false, false] }); flat(e[1], o[1], o[0] + .3, true);
  if (d) for (let i = 0; i < m; i++) { const a = Math.PI * 2 * i / m; k.within(k.at(0, 0, 0, a), () => { k.box(-.5, .5, 9.6, 10.1, 15.2, 15.42, c.accent, { cut: .05, open: ['-z'] }); }); }
  k.lathe('y', 0, 0, [[0, 15.6], [.16, 15.6]], c.deck, { n: s, caps: [false, true] });
}

function benches(k, c, t) {
  const { d, n, tone, shade } = t, seg = n(3, 5, 8), P = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r], rows = [[5.5, 0], [7.4, .45], [9.3, .9], [11.2, 1.35]];
  // A quarter of a chamber: four desks deep, one aisle. Nobody sits above the clerk.
  const a0 = .14, a1 = Math.PI / 2 - .14, A = i => a0 + (a1 - a0) * i / seg;
  const band = (r0, r1, y0, y1, col, o = {}) => { for (let i = 0; i < seg; i++) { const a = A(i), b = A(i + 1), q = typeof col === 'function' ? col(i) : col; k.face([P(r0, a, y0), P(r0, b, y0), P(r0, b, y1), P(r0, a, y1)], shade(q, .85), o); k.face([P(r1, b, y0), P(r1, a, y0), P(r1, a, y1), P(r1, b, y1)], q, o); k.face([P(r0, b, y1), P(r1, b, y1), P(r1, a, y1), P(r0, a, y1)], q, o); }
    for (const [a, f] of [[a0, 1], [a1, -1]]) { const q = [P(r0, a, y0), P(r1, a, y0), P(r1, a, y1), P(r0, a, y1)]; k.face(f > 0 ? [...q].reverse() : q, typeof col === 'function' ? col(0) : col); } };
  rows.forEach(([r, y], j) => { if (y) band(r - .3, 12.9, y - .45, y, c.deck); band(r, r + .12, y, y + 1, i => tone(c.wood, .12)); band(r - .08, r + .5, y + 1, y + 1.07, c.trim); band(r + .95, r + 1.4, y, y + .48, i => tone(c.cloth, .1));
    for (let i = 0; i < n(1, 3, 6); i++) { const a = a0 + (a1 - a0) * (i + .5) / n(1, 3, 6), [x, , z] = P(r + .24, a, 0), [u, , v] = P(r + .3, a + .08, 0); if (d) k.box(x - .09, x + .09, y + 1.07, y + 1.11, z - .12, z + .12, c.pale, { open: ['-y'] }); k.lathe('y', u, v, [[y + 1.07, .05], [y + 1.2, .02], [y + 1.3, .05]], c.warm, { n: n(4, 5, 6), m: GLOW }); } });
}

function rostrum(k, c, t) {
  const { d, n, lamp, glyphs, slab } = t;
  // Clerk's table and the speaking step: whoever speaks stands lower than the benches.
  k.lathe('y', 0, 0, [[0, 2.5], [.16, 2.5], [.16, 2.1], [.3, 2.1]], i => i % 2 ? c.deck : c.trim, { n: n(12, 18, 30), caps: [false, true], crease: 20 });
  k.box(-1.5, 1.5, .3, 1.15, -1.3, -.6, c.wood, { cut: .05, open: ['-y'] }); k.box(-1.65, 1.65, 1.15, 1.24, -1.4, -.5, c.trim, { cut: .03 }); if (d) for (const x of [-.95, 0, .95]) { k.box(x - .36, x + .36, .48, 1.0, -.6, -.56, c.accent, { cut: .03, open: ['-z'] }); k.box(x - .2, x + .2, 1.24, 1.3, -1.15, -.8, c.pale, { cut: .01, open: ['-y'] }); }
  k.box(-.34, .34, .3, 1.2, .9, 1.25, c.wood, { cut: .05, open: ['-y'] }); k.face([[-.42, 1.2, 1.32], [.42, 1.2, 1.32], [.42, 1.38, .84], [-.42, 1.38, .84]], c.trim); k.box(-.42, .42, 1.12, 1.2, .84, 1.32, c.trim);
  for (const x of [-1.9, 1.9]) { k.lathe('y', x, -.9, [[.3, .22], [.42, .08], [2.5, .05], [2.6, .16]], c.second, { n: n(6, 8, 12), m: METAL }); k.lathe('y', x, -.9, [[2.6, .12], [2.8, .2], [3.05, .06]], c.warm, { n: n(6, 8, 14), m: GLOW }); }
  k.pipe([[0, .3, -1.7], [0, 3.1, -1.7]], .05, c.second, { n: 6 }); k.box(-.7, .7, 1.7, 3, -1.74, -1.68, c.cloth, { cut: .02 }); if (d) { k.lathe('z', 0, 2.4, [[-1.67, .34], [-1.66, .34]], c.trim, { n: n(6, 10, 18) }); k.lathe('z', 0, 2.4, [[-1.655, .2], [-1.65, .2]], c.cloth, { n: n(6, 10, 18) }); }
}

function farSpire(k, c, t) {
  const { d, n, all4, windows } = t;
  // Skyline filler for the far side of the mountain. Never stand near it.
  for (const [x, z, w, h, s] of [[0, 0, 5, 62, 1], [-9, 4, 4, 44, 0], [8, 5, 3.6, 36, 0], [3, -8, 4.2, 50, 1]]) {
    k.loft([rect(w, w, 0, x, z), rect(w * .96, w * .96, h * .6, x, z), rect(w * .7, w * .7, h * .62, x, z), rect(w * .66, w * .66, h * .88, x, z), rect(w * .3, w * .3, h * .9, x, z), rect(.1, .1, h, x, z)], r => r === 1 || r === 3 ? c.trim : r > 3 ? c.second : r === 2 ? c.hullB : c.hull, { flip: false, crease: 15, caps: [false, true] });
    for (let i = 0; i < 4; i++) k.within(k.at(x, 0, z, Math.PI / 2 * i), () => { for (let j = 0; j < n(3, 6, 9); j++) { const X = -w * .7 + w * 1.4 * (j + .25) / n(3, 6, 9), y0 = 3 + t.rnd() * 6; k.face(front(X, X + w * .7 / n(3, 6, 9), y0, h * (.3 + t.rnd() * .27), w + .02), t.rnd() > .4 ? t.shade(c.warm, .8) : c.glass, { m: t.rnd() > .4 ? GLOW : METAL }); } });
  }
  k.loft([rect(14, 13, 0), rect(12.6, 11.6, 4)], c.hullB, { flip: false }); 
}

export const stair = { title: 'Vertical capital', assets: {
  'stair-tower-base': { title: 'Terrace tower base', category: 'building', use: 'Ground storey of a tower, an arcade on every side. Shaft stands on it at 12 m.', reach: 1.8, minCut: .07, range: 60, tile: { y: 12 },
    boxes: [[-7.4, 0, -7.4, 7.4, 12, 7.4]], sockets: { shaft: [0, 12, 0], door: [0, .14, 7.9] }, build: towerBase },
  'stair-tower-shaft': { title: 'Terrace tower shaft', category: 'building', use: '24 m of tower; stacks on the base and on itself.', reach: 1.8, minCut: .07, range: 70, tile: { y: 24 },
    boxes: [[-6.2, 0, -6.2, 6.2, 24, 6.2]], sockets: { next: [0, 24, 0] }, build: towerShaft },
  'stair-tower-crown': { title: 'Lamp-house crown', category: 'building', use: 'Top of a tower, with its own lamp-house.', reach: 1.5, minCut: .06, range: 70,
    boxes: [[-6.4, 0, -6.4, 6.4, 6.1, 6.4], [-3.8, 6.1, -3.8, 3.8, 9.9, 3.8], [-2.7, 9.9, -2.7, 2.7, 14.5, 2.7]], build: towerCrown },
  'stair-terrace': { title: 'Length of the Stair', category: 'building', use: 'Street at 6 m over shops in the retaining wall, open side +Z; chain along X every 12 m.', reach: 1.2, minCut: .05, range: 45, tile: { x: 12 },
    boxes: [[-6, 0, -4, 6, 6, 3.6], [-6, 6, 3.25, 6, 7.05, 3.85], [-4.6, 6, -3.4, -3, 6.5, -2.8], [2.6, 6, -3.5, 4.4, 7.6, -2.7]], sockets: { shop: [0, 0, 4.4], street: [0, 6, 0] }, build: terrace },
  'stair-grand-steps': { title: 'Flight of the Stair', category: 'building', use: 'Twenty steps up 6 m toward -Z, with rails; joins two terraces.', reach: 1, minCut: .05, range: 45,
    boxes: [...Array.from({ length: 20 }, (_, i) => [-3.6, 0, -5, 3.6, +(.3 * (i + 1)).toFixed(3), 5 - i / 2]), [-3.6, 0, -6, 3.6, 6, -5], ...[-1, 1].flatMap(s => Array.from({ length: 4 }, (_, i) => [s < 0 ? -4.7 : 3.6, 0, -6, s < 0 ? -3.6 : 4.7, 1.2 + i * 2, [5.65, 3.2, -.1, -3.4][i]]))], sockets: { foot: [0, 0, 6], head: [0, 6, -5.6] }, build: grandSteps },
  'stair-skybridge': { title: 'Glazed bridge', category: 'building', use: 'Covered bridge; chain along Z every 16 m, floor at 0.6 m.', reach: .8, minCut: .05, range: 45, tile: { z: 16 },
    boxes: [[-2.4, 0, -8, 2.4, .6, 8], [-2.46, .6, -8, -2.16, 1.66, 8], [2.16, .6, -8, 2.46, 1.66, 8]], openings: [{ along: 'z', x: [-2.1, 2.1], height: 3 }], build: skybridge },
  'stair-rotunda': { title: 'Council rotunda', category: 'building', use: 'Open domed ring, 24 m clear inside; holds four bench quarters and a rostrum.', reach: 2.4, minCut: .08, range: 60,
    boxes: [[-15.6, 0, -11, 15.6, .16, 11], [-11, 0, -15.6, 11, .16, 15.6], ...Array.from({ length: 12 }, (_, i) => { const a = Math.PI * 2 * (i + .5) / 12, x = Math.cos(a) * 14, z = Math.sin(a) * 14; return [+(x - .9).toFixed(2), 0, +(z - .9).toFixed(2), +(x + .9).toFixed(2), 9, +(z + .9).toFixed(2)]; })], sockets: { centre: [0, .16, 0] }, build: rotunda },
  'stair-benches': { title: 'Chamber benches, quarter', category: 'interior', use: 'Quarter of the chamber’s desks; four, turned by quarter turns, leave four aisles.', reach: .7, minCut: .03, range: 24,
    boxes: [[5.4, 0, 1, 8.6, 1.4, 5.2], [1, 0, 5.4, 5.2, 1.4, 8.6], [8.6, 0, 1.4, 12.6, 2.4, 6], [1.4, 0, 8.6, 6, 2.4, 12.6], [4.5, 0, 4.5, 9, 2.2, 9]], build: benches },
  'stair-rostrum': { title: 'Clerk’s table and speaking step', category: 'interior', use: 'Centre of a chamber; the speaker faces +Z.', reach: .6, minCut: .02, range: 18,
    boxes: [[-2.3, 0, -1.9, 2.3, .3, 1.9], [-1.65, .3, -1.4, 1.65, 1.24, -.5], [-.42, .3, .84, .42, 1.38, 1.32]], sockets: { clerk: [0, .3, -2], speaker: [0, .3, .2] }, build: rostrum },
  'stair-far-spire': { title: 'Far towers', category: 'building', use: 'Cheap cluster of distant towers for a skyline; not for standing near.', reach: 3, minCut: .2, range: 160,
    boxes: [[-14, 0, -13, 14, 50, 13]], build: farSpire },
} };
