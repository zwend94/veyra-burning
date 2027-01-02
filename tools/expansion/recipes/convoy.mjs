// Convoy kit: one large ship for each of nine peoples, drawn in the colours of the
// kit they come from, so a harbour can be read from across the water. Scenery
// only: no flight data, no weapons. Bow -Z; the keel touches y = 0.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

// Eight-sided section with its corners cut by e.
const oct = (z, w, y0, y1, e, x = 0) => [[x + w - e, y0, z], [x + w, y0 + e, z], [x + w, y1 - e, z], [x + w - e, y1, z], [x - w + e, y1, z], [x - w, y1 - e, z], [x - w, y0 + e, z], [x - w + e, y0, z]];
const oval = (z, w, h, y, s, x = 0) => Array.from({ length: s }, (_, i) => { const a = Math.PI * 2 * (i + .5) / s; return [x + Math.cos(a) * w, y + Math.sin(a) * h, z]; });
const two = (k, f, a, b, off, o) => { k.face(f, a, o); k.face(f.map(p => p.map((v, i) => v + off[i])).reverse(), b, o); };
// A row of lit ports on both flanks.
const ports = (k, x, y0, y1, z0, z1, count, on, off, fill = .62) => k.both(s => { const e = (z1 - z0) / count; for (let i = 0; i < count; i++) { const dark = off != null && (i * 5 + (s > 0 ? 1 : 3)) % 4 === 0; k.face(right(x, y0, y1, z0 + i * e, z0 + (i + fill) * e), dark ? off : on, { m: dark ? METAL : GLOW }); } });
const engine = (k, c, t, x, y, z, r, glow = c.cool) => { const s = t.n(8, 12, 20); k.lathe('z', x, y, [[z - r, r * .8], [z, r * .9], [z + r * 1.1, r], [z + r * 1.1, r * .82], [z + r * .5, r * .6]], i => i === 1 ? c.trim : c.dark, { n: s, caps: [true, false], crease: 35 }); k.lathe('z', x, y, [[z + r * .5, r * .66], [z + r * .6, r * .58]], glow, { n: s, m: GLOW, caps: [false, true] }); };

function liner(k, c, t) {
  const { d, n, dome, lamp } = t;
  // State liner. Every deck has a vote and the top one has two.
  k.loft([oct(-24, .6, 3.4, 4.6, .3), oct(-19, 2.6, 2, 6, .8), oct(-10, 4.4, .6, 7, 1.3), oct(12, 4.6, 0, 7.4, 1.5), oct(20, 3.4, 1, 6.6, 1.2), oct(22, 2.6, 1.8, 5.8, .9)], (r, i) => i === 1 ? c.hull : i === 5 ? c.hull : i === 3 ? c.hullB : i === 7 ? c.hullB : c.second, { crease: 25 });
  for (const [w, y0, y1, a, b] of [[3.4, 7, 9.4, -9, 13], [2.6, 9.4, 11.6, -5, 11], [1.8, 11.6, 13.6, 0, 8]]) { k.box(-w, w, y0, y1, a, b, c.hull, { cut: .25, open: ['-y'] }); k.box(-w - .2, w + .2, y1 - .25, y1, a - .2, b + .2, c.trim, { cut: .06 }); ports(k, w + .02, y0 + .7, y0 + 1.5, a + 1, b - 1, n(4, 9, 16), c.warm, c.glass); k.face([...front(-w + .5, w - .5, y0 + .7, y0 + 1.5, a - .02)].reverse(), c.warm, { m: GLOW }); }
  dome(0, 13.6, 4, 1.5, 1.6, t.shade(c.warm, .9), { m: GLOW, rows: [2, 4, 6], sides: [8, 12, 20] }); k.pipe([[0, 15.1, 4], [0, 18, 4]], .1, c.trim, { n: 5 }); ports(k, 4.62, 3.2, 4, -7, 11, n(6, 14, 26), c.warm, c.glass); ports(k, 4.62, 4.9, 5.5, -7, 11, n(6, 14, 26), c.warm, c.glass);
  k.both(s => { k.box(4.3, 6.2, 2.4, 4.2, 9, 17, c.hullB, { cut: .3 }); engine(k, c, t, 5.3, 3.3, 17.4, 1); k.loft([[[4.4, 1.6, -4], [4.4, 1.9, 6], [4.4, 1.6, 6], [4.4, 1.3, -4]], [[7.4, 1, 2], [7.4, 1.15, 7], [7.4, .95, 7], [7.4, .85, 2]]], c.accent, { crease: 15 }); lamp(7.35, 7.55, .9, 1.1, 3, 3.6, s > 0 ? c.starboard : c.port); }); for (const y of [2.9, 4.9]) engine(k, c, t, 0, y, 21.8, .95);
}

function dust(k, c, t) {
  const { d, n, limb } = t, s = n(8, 12, 18);
  // Dust freighter: a sea hull that never got over it, and two patched sails for the light.
  const rows = [[-14, .2, .3, 4.4], [-12, 1.3, 1.5, 3.8], [-7, 2.7, 2.7, 3.2], [2, 3.1, 3.1, 3.1], [9, 2.7, 2.7, 3.3], [12.5, 1.8, 1.9, 3.7]]; k.loft(rows.map(([z, w, h, y]) => Array.from({ length: s }, (_, i) => { const a = Math.PI * 2 * (i + .5) / s, v = Math.sin(a); return [Math.cos(a) * w, y + (v > 0 ? v * h * .55 : v * h), z]; })), (r, i) => { const v = (i + .5) / s; return v < .5 ? c.hullB : i % 3 === 1 ? c.second : c.hull; }, { crease: 40 });
  k.box(-1.5, 1.5, 4.6, 6.7, 5, 10, c.hull, { cut: .3, open: ['-y'] }); k.box(-1.7, 1.7, 6.6, 6.9, 4.7, 10.3, c.trim, { cut: .08 }); k.face([...front(-1.1, 1.1, 5.6, 6.3, 4.98)].reverse(), c.warm, { m: GLOW }); ports(k, 1.52, 5.5, 6.1, 6, 9.4, n(2, 3, 4), c.warm, null); for (const z of [-8, -4, 0]) { k.box(-1.6, 1.6, 4.3, 5.5, z - 1.5, z + 1.5, z ? c.second : c.accent, { cut: .12, open: ['-y'] }); if (d) k.box(-1.75, 1.75, 4.9, 5.05, z - 1.6, z + 1.6, c.wood, { open: ['-y'] }); }
  k.both(() => { limb([[1.4, 4.6, 2.4], [5, 8, 1.6], [9.6, 10, 1.4]], [.3, .2, .1], c.wood, { sides: [4, 6, 9] }); limb([[2, 3.2, 3.5], [6, 4, 5], [9.4, 4.6, 6]], [.24, .18, .1], c.wood, { sides: [4, 6, 9] }); const m = n(3, 5, 8), P = (u, v) => { const a = [1.6 + 8 * u, 4.7 + 5.2 * u ** .8, 2.4 - u], b = [2.2 + 7.2 * u, 3.3 + 1.3 * u, 3.5 + 2.5 * u], g = .9 * Math.sin(v * Math.PI) * u; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v + g]; }, q = n(2, 3, 5); for (let i = 0; i < m; i++) for (let j = 0; j < q; j++) two(k, [P(i / m, (j + 1) / q), P((i + 1) / m, (j + 1) / q), P((i + 1) / m, j / q), P(i / m, j / q)], (i * 3 + j) % 7 === 2 ? c.accent : (i + j) % 5 === 3 ? c.second : c.cloth, c.cloth, [0, 0, -.06], { crease: 50 }); });
  for (const x of [-1, 1]) engine(k, c, t, x, 3.7, 12.6, .75, c.warm); k.pipe([[0, 6.8, 8], [0, 10, 8.5]], .1, c.wood, { n: 5 }); k.lathe('y', 0, 8.5, [[9.8, .1], [10.1, .3], [10.5, .05]], c.warm, { n: n(5, 7, 10), m: GLOW });
}

function glider(k, c, t) {
  const { d, n, limb } = t, s = n(8, 12, 18);
  // Seed glider: one long vane and the seed it carries. Lands turning.
  k.loft([oval(-5.5, .1, .1, 2, s), oval(-4, 1.4, 1, 2, s), oval(-1, 2.3, 1.8, 2, s), oval(2.5, 2, 1.6, 2.1, s), oval(5.5, .9, .8, 2.3, s), oval(7, .1, .1, 2.4, s)], (r, i) => i % 3 === 0 ? c.hullB : c.hull, { crease: 70 }); k.loft([oval(-4.2, .3, .15, 2.9, s), oval(-3, .9, .6, 3.1, s), oval(-1.2, .8, .6, 3.5, s), oval(.2, .2, .1, 3.7, s)], t.shade(c.warm, .85), { m: GLOW, crease: 60 });
  const m = n(5, 9, 16), q = n(2, 3, 5), W = (u, v) => { const a = -.35 + 1.1 * u ** 1.3, r = 1.2 + 17.5 * u, w = 4.6 * Math.sin(Math.PI * Math.min(1, .12 + .8 * u ** .8)) ** .7; const cx = Math.cos(a) * r, cz = Math.sin(a) * r - 1; return [cx - Math.sin(a) * w * v, 2.4 + 3.6 * u ** 1.5 + .25 * Math.sin(v * 5 + u * 6) * u, cz + Math.cos(a) * w * v]; };
  for (let i = 0; i < m; i++) for (let j = 0; j < q; j++) two(k, [W(i / m, j / q), W(i / m, (j + 1) / q), W((i + 1) / m, (j + 1) / q), W((i + 1) / m, j / q)], j % 2 ? c.leafB : c.leaf, c.hullB, [0, -.1, 0], { crease: 60 }); limb(Array.from({ length: 6 }, (_, i) => W(i / 5, 0)), [.5, .42, .34, .26, .18, .08], c.wood, { sides: [5, 7, 10] }); for (let i = 1; i < n(4, 7, 12); i++) { const u = i / n(4, 7, 12); k.pipe([W(u, 0), W(Math.min(1, u + .06), .5), W(Math.min(1, u + .1), 1)], .07, c.wood, { n: n(3, 4, 6) }); }
  // The short vane that stops it landing on its head.
  const V = (u, v) => [-1.6 - 6.4 * u, 2.3 + 1.4 * u, .6 + 2.4 * u + v * 2.4 * Math.sin(Math.PI * (.15 + .8 * u))]; const e = n(3, 4, 7); for (let i = 0; i < e; i++) two(k, [V((i + 1) / e, 0), V((i + 1) / e, 1), V(i / e, 1), V(i / e, 0)], c.accent, c.hullB, [0, -.1, 0], { crease: 60 }); limb([V(0, 0), V(.5, 0), V(1, 0)], [.35, .22, .06], c.wood, { sides: [5, 6, 9] }); for (const x of [-.7, .7]) k.lathe('z', x, 2.1, [[4.6, .2], [6, .4], [6.1, .3]], c.warm, { n: n(5, 7, 11), m: GLOW }); k.lathe('y', 0, 0, [[0, .5], [.25, .5], [.5, .15]], c.hullB, { n: n(5, 7, 11) });
}

function pilgrim(k, c, t) {
  const { d, n, limb } = t, s = n(8, 12, 20);
  // Pilgrim boat: cabins below, a bell at the stern that is rung for anyone who missed it.
  k.loft([oct(-10, .3, 2.6, 3.4, .15), oct(-7.5, 1.7, 1.2, 4, .5), oct(-2, 2.3, .2, 4.2, .8), oct(5, 2.2, 0, 4.2, .8), oct(8.5, 1.5, .9, 3.9, .5)], (r, i) => i === 3 ? c.deck : i > 4 || i < 2 ? c.wood : c.hull, { crease: 25 }); k.loft([-6, 4.2].map(z => [[2.5, 4.6, z], [0, 7, z], [-2.5, 4.6, z]]), (r, i) => i === 2 ? c.wood : c.second, { crease: 15 }); k.box(-2, 2, 4.1, 4.9, -5.6, 3.8, c.hull, { open: ['-y', '+y'] }); for (let i = 0; i < n(3, 5, 9); i++) { const z = -5.7 + 9.6 * i / (n(3, 5, 9) - 1); k.both(() => k.face([[2.53, 4.66, z + .09], [2.53, 4.66, z - .09], [.03, 7.06, z - .09], [.03, 7.06, z + .09]], c.trim)); } k.box(-.15, .15, 6.9, 7.15, -6.3, 4.5, c.trim);
  ports(k, 2.32, 2, 2.9, -2, 5, n(3, 5, 8), c.warm, null, .5); k.both(s => { engine(k, c, t, 1.3, 2.2, 8.2, .7, c.warm); limb([[1.9, 3.6, -7], [2.9, 4.4, -8.4], [2.7, 5.6, -9]], [.1, .08, .05], c.trim, { sides: [4, 5, 7] }); k.lathe('y', 2.7, -9, [[4.9, .08], [5.1, .26], [5.5, .22], [5.6, .05]], c.warm, { n: n(5, 7, 11), m: GLOW }); });
  for (const x of [-1, 1]) for (const z of [5, 7.4]) k.pipe([[x, 4, z], [x * .85, 7.6, 6.2 + (z - 6.2) * .85]], .12, c.wood, { n: n(4, 5, 8) }); k.loft([[1.5, 7.5], [.9, 8.2], [.12, 9.4]].map(([w, y]) => [[w, y, 6.2 + w], [w, y, 6.2 - w], [-w, y, 6.2 - w], [-w, y, 6.2 + w]]), c.second, { flip: false, crease: 15 }); k.lathe('y', 0, 6.2, [[5.4, .7], [5.5, .68], [6, .5], [6.6, .4], [6.9, .12]], c.accent, { n: s, m: METAL }); k.pipe([[0, 6.9, 6.2], [0, 7.6, 6.2]], .05, c.dark, { n: 4 });
}

function sealed(k, c, t) {
  const { d, n, courses } = t;
  // Sealed barge. It was launched shut. The manifest says one passenger.
  const S = [oct(-17, 1.4, 1.6, 5.2, .5), oct(-14, 3.2, .6, 6.4, 1), oct(-6, 4, 0, 7.2, 1.2), oct(8, 4, 0, 7.2, 1.2), oct(14, 3.2, .6, 6.2, 1), oct(16, 2.4, 1.2, 5.4, .8)]; k.loft(S, (r, i) => i === 3 ? c.hullB : i === 7 ? c.dark : (r + i) % 2 ? c.hull : t.shade(c.hull, .86), { crease: 20 });
  // Lid, and the figure on it, worn smooth by three hundred years of inspection.
  k.loft([oct(-13, 1.9, 6.3, 7.3, .3), oct(-5, 2.7, 7.1, 8.3, .4), oct(7, 2.7, 7.1, 8.3, .4), oct(12.6, 1.9, 6.2, 7.2, .3)], c.hullB, { crease: 20 }); k.loft([oval(-4.4, .5, .3, 8.4, n(6, 8, 12)), oval(-3, .8, .8, 8.5, n(6, 8, 12)), oval(-1.8, .4, .4, 8.4, n(6, 8, 12)), oval(0, 1.3, .8, 8.4, n(6, 8, 12)), oval(5, .7, .5, 8.3, n(6, 8, 12)), oval(5.9, .5, .7, 8.4, n(6, 8, 12))], c.hull, { crease: 60 });
  for (const z of [-10, -4, 2, 8]) { const w = z === -10 ? 3.72 : 4.1, y = z === -10 ? 6.95 : 7.3; k.loft([z - .35, z + .35].map(q => oct(q, w, -.05 + (z === -10 ? .28 : 0), y, 1.2)), c.trim, { crease: 20 }); k.both(() => { k.lathe('x', 3.6, z, [[w - .05, .55], [w + .15, .55], [w + .2, .4]], c.accent, { n: n(6, 8, 14), caps: [false, true] }); k.lathe('x', 3.6, z, [[w + .18, .22], [w + .22, .2]], c.warm, { n: n(5, 7, 10), m: GLOW, caps: [false, true] }); }); } if (d) k.both(() => courses(right(4.005, 1.5, 5.7, -1, 1.4).map(p => p), 4, 4, c.hull, { rise: .03 }));
  for (const [x, y] of [[-1.2, 2.3], [1.2, 2.3], [0, 4.2]]) engine(k, c, t, x, y, 15.9, .8, c.warm);
}

function cruiser(k, c, t) {
  const { d, n, limb, lamp } = t, s = n(10, 14, 22);
  // House cruiser. Arrives by being looked at.
  k.loft([oval(-30, .12, .12, 6, s), oval(-22, 1, .8, 6, s), oval(-10, 2.5, 2.1, 6, s), oval(4, 3.3, 2.9, 6, s), oval(16, 2.8, 2.5, 6.1, s), oval(23, 1.5, 1.4, 6.3, s)], (r, i) => { const v = (i + .5) / s; return v > .52 && v < .98 ? c.second : c.hull; }, { crease: 55 });
  k.loft([oval(-12, .3, .2, 8.1, s), oval(-8, 1.2, 1, 8.3, s), oval(2, 1.7, 1.6, 8.9, s), oval(10, 1.4, 1.2, 8.8, s), oval(14, .3, .2, 8.7, s)], (r, i) => i / s < .5 && r % 2 ? c.trim : c.hull, { crease: 55 }); ports(k, 3.2, 6.5, 7.1, -3, 14, n(6, 12, 22), c.warm, c.glass); ports(k, 3.32, 5.3, 5.8, -1, 11, n(4, 9, 16), c.warm, c.glass);
  // Two fans, fore and aft, gilt ribs and silk.
  const fan = (z, R, sweep, a0, a1, m, drop) => { const P = (i, u) => { const a = Math.PI * (a0 + (a1 - a0) * i / m), r = 2.4 + R * u; return [Math.cos(a) * r, 6 + Math.sin(a) * r * drop, z + sweep * u ** 1.5]; }, q = n(1, 2, 4); for (let i = 0; i < m; i++) for (let j = 0; j < q; j++) { const f = [P(i, j / q), P(i + 1, j / q), P(i + 1, (j + 1) / q), P(i, (j + 1) / q)]; two(k, f.reverse(), i % 2 ? c.cloth : t.shade(c.cloth, 1.3), c.hullB, [0, 0, -.1], { crease: 50 }); } for (let i = 0; i <= m; i++) limb([P(i, 0), P(i, .5), P(i, 1.05)], [.2, .14, .06], c.trim, { sides: [4, 5, 8], m: METAL }); };
  fan(12, 7.6, 8, -.05, 1.05, 10, 1); fan(-8, 3.4, 3.2, .1, .9, 6, .9); k.both(s => { limb([[1.5, 4, -6], [3.8, 1.6, 0], [3.2, 0, 8]], [.5, .36, .12], c.trim, { sides: [5, 7, 10], m: METAL }); lamp(3.1, 3.3, 6, 6.2, 2, 2.6, s > 0 ? c.starboard : c.port); }); for (let i = 0; i < 5; i++) { const a = Math.PI * 2 * i / 5 + .3; engine(k, c, t, Math.cos(a) * .9, 6.3 + Math.sin(a) * .9, 23, .55); }
}

function frigate(k, c, t) {
  const { d, n, limb, lamp, rnd } = t, S = n(8, 12, 18);
  // Border frigate: two hulls and a warp of cable strung between them. Hums before it turns.
  const H = (z, s) => { const v = 1 - (z / 27) ** 2; return oval(z, .15 + 1.9 * v ** .6, .15 + 2.5 * v ** .55, 5, S, s * (1.2 + 4.4 * v ** .9)); }, Z = n([-26, -20, -10, 0, 10, 20, 26], [-26, -23.5, -20, -15, -10, -5, 0, 5, 10, 15, 20, 23.5, 26], [-26, -25, -23.5, -22, -20, -17.5, -15, -12.5, -10, -7.5, -5, -2.5, 0, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20, 22, 23.5, 25, 26]);
  for (const s of [1, -1]) k.loft(Z.map(z => H(z, s)), (r, i) => { const z = Z[Math.max(0, r)], v = (i + .5) / S; return Math.abs(z) > 19 ? c.hullB : v > .55 && v < .95 ? c.second : Math.floor((z + 30) / 5) % 3 === 1 ? c.cloth : c.hull; }, { crease: 55 });
  for (const z of [-21, 21]) k.box(-2.8, 2.8, 4, 6, z - 1.4, z + 1.4, c.hullB, { cut: .3 }); k.loft([oct(-8, .9, 5, 7, .3), oct(-4, 1.8, 4.4, 8.4, .5), oct(5, 1.8, 4.4, 8.4, .5), oct(9, .9, 5, 7.2, .3)], (r, i) => i === 3 ? c.hullB : i === 1 || i === 5 ? c.trim : c.hull, { crease: 25 }); k.box(-4, 4, 5, 5.9, -1.6, 1.6, c.hullB, { cut: .15 }); k.box(-1.1, 1.1, 8.3, 10.6, -2.4, 1, c.hull, { cut: .2, open: ['-y'] }); k.face([...front(-.8, .8, 9.4, 10.1, -2.42)].reverse(), c.warm, { m: GLOW }); ports(k, 1.12, 9.4, 10, -2, .7, n(2, 3, 5), c.warm, null); k.pipe([[0, 10.6, -.6], [0, 15, -.2]], .1, c.trim, { n: 5 });
  const q = n(5, 9, 16); for (const y of [4.2, 5.8]) for (const [a, b] of [[-19.4, -8.6], [9.6, 19.4]]) for (let i = 0; i < q; i++) { const z = a + (b - a) * i / (q - 1), w = 1.2 + 4.4 * (1 - (z / 27) ** 2) ** .9 - 1.2; if (w > .6) k.pipe([[-w, y, z], [w, y + (i % 2 ? .25 : -.25), z]], .06, i % 4 === 1 ? c.trim : c.cloth, { n: 3 }); }
  for (const s of [1, -1]) { for (const z of [-12, 0, 12]) k.lathe('y', s * 5.5, z, [[7, 1], [7.5, .95], [8.1, .6], [8.3, .1]], z ? c.hullB : c.trim, { n: n(6, 9, 14), crease: 50 }); k.lathe('z', s * 1.9, 5, [[24, .8], [26.6, 1], [26.8, .8]], c.dark, { n: n(7, 10, 16), caps: [true, false] }); k.lathe('z', s * 1.9, 5, [[26.5, .85], [26.6, .75]], c.cool, { n: n(7, 10, 16), m: GLOW, caps: [false, true] }); } k.box(-.3, .3, 0, 4.5, -1.5, 2.5, c.hullB, { cut: .1 }); k.both(s => lamp(7.4, 7.7, 5, 5.25, -.4, .4, s > 0 ? c.starboard : c.port));
}

function mercy(k, c, t) {
  const { d, n, lamp } = t;
  // Mercy ship. The Kindest Fleet built thirty-one. Count the beds, then count them again.
  k.box(-2, 2, 2.6, 6.2, -17, 17, c.hull, { cut: .5 }); k.loft([oct(-22, 1.2, 3.6, 5.4, .4), oct(-17, 2.4, 2.4, 6.6, .7)], (r, i) => i === 3 ? c.hullB : c.hull, { crease: 25, caps: [true, true] }); k.face([[-.9, 5.5, -21.6], [-1.5, 6.3, -18.4], [1.5, 6.3, -18.4], [.9, 5.5, -21.6]].map(p => [p[0], p[1] + .12, p[2]]), c.glass, { m: METAL });
  for (const [z, i] of [[-12, 0], [-4, 1], [4, 2], [12, 3]]) k.both(s => { k.lathe('z', 4.6, 4.4, [[z - 3.4, .8], [z - 2.8, 2], [z - 2.2, 2.3], [z + 2.2, 2.3], [z + 2.8, 2], [z + 3.4, .8]], r => r === 2 ? (i % 2 ? c.cloth : c.hull) : c.hullB, { n: n(8, 12, 20), crease: 40 }); for (const q of [-1.8, 1.8]) k.lathe('z', 4.6, 4.4, [[z + q - .2, 2.38], [z + q + .2, 2.38]], c.accent, { n: n(8, 12, 20) }); k.box(1.9, 2.6, 4, 4.8, z - .6, z + .6, c.hullB); for (const a of n([.1], [-.25, .45], [-.4, .1, .6])) { const u = [Math.cos(a), Math.sin(a)], f = (r, v, zz) => [4.6 + u[0] * r - u[1] * v, 4.4 + u[1] * r + u[0] * v, zz]; k.face([f(2.33, -.28, z + 1.3), f(2.33, -.28, z - 1.3), f(2.33, .28, z - 1.3), f(2.33, .28, z + 1.3)], (i + (s > 0 ? 1 : 0)) % 3 ? c.warm : c.cool, { m: GLOW }); } });
  ports(k, 2.03, 5.2, 5.6, -15, 15, n(5, 12, 20), c.warm, c.glass, .5); k.box(-1.4, 1.4, 6.2, 8.2, 6, 14, c.hull, { cut: .25, open: ['-y'] }); ports(k, 1.42, 7, 7.6, 7, 13, n(3, 4, 7), c.warm, null); k.face(above(-1.1, 1.1, 8.21, 7, 13), c.accent); k.face(above(-.35, .35, 8.215, 8, 12), c.hull); k.box(-1.2, 1.2, 0, 2.7, -6, 6, c.hullB, { cut: .2 }); k.face(front(-.8, .8, .5, 2.2, 6.01), c.cool, { m: GLOW }); k.box(-2.6, 2.6, 2.2, 6.6, 15, 19.5, c.hullB, { cut: .4 }); for (const [x, y] of [[-1.3, 3.3], [1.3, 3.3], [-1.3, 5.4], [1.3, 5.4]]) engine(k, c, t, x, y, 19.3, .8); k.pipe([[0, 8.2, 10], [0, 12, 10.4]], .09, c.trim, { n: 5 }); k.lathe('y', 0, 10.4, [[11.8, .08], [12.1, .3], [12.5, .05]], c.warm, { n: 6, m: GLOW });
}

function carrier(k, c, t) {
  const { d, n, lamp, windows } = t;
  // Deck carrier, put together from four other ships. Two of them still have their names on.
  k.loft([oct(-30, 3, 3, 6.4, .8), oct(-24, 6, 1.4, 7.4, 1.4), oct(-8, 7, .4, 7.4, 1.6)], (r, i) => i === 3 ? c.deck : i % 2 ? c.hull : c.hullB, { crease: 25, caps: [true, true] }); k.loft([oct(-8, 7.4, 0, 7.4, 1.4), oct(10, 7.4, 0, 7.4, 1.4)], (r, i) => i === 3 ? c.deck : i === 1 || i === 5 ? c.second : c.hullB, { crease: 25 }); k.loft([oct(10, 6.8, .5, 7.4, 1.2), oct(25, 6.2, .9, 7.4, 1.2), oct(29, 4.8, 1.8, 6.8, 1)], (r, i) => i === 3 ? c.deck : i % 2 ? c.hull : c.hullB, { crease: 25 });
  // Flight deck, offset, with the lane painted by three different hands.
  k.box(-6.4, 5.4, 7.4, 8, -27, 26, c.dark, { cut: .1 }); for (let i = 0; i < n(5, 9, 13); i++) { const z = -25 + 49 * i / n(5, 9, 13); k.face(above(-2.2, -1.8, 8.01, z, z + 2), i % 4 === 2 ? c.trim : c.accent); } for (const x of [-5.9, 3.2]) k.box(x - .12, x + .12, 8, 8.03, -26, 25, c.trim, { open: ['-y'] }); for (const z of [-14, 2, 16]) k.face(above(-5, 1.4, 8.012, z - 3, z + 3), c.deck); k.face(above(-1.9, -1.7, 8.02, -26, 25), c.trim);
  // Mouth under the bow, and side bays.
  k.face([...front(-2.4, 2.4, 3.8, 5.9, -30.02)].reverse(), c.cool, { m: GLOW }); k.both(() => { for (const z of [-4, 4]) { k.box(7.3, 7.7, 1.9, 5.5, z - 2.7, z + 2.7, c.trim, { cut: .08 }); k.face(right(7.71, 2.3, 5.1, z - 2.2, z + 2.2), c.warm, { m: GLOW }); if (d) for (const q of [-1, 1]) k.box(7.7, 7.78, 2.3, 5.1, z + q - .07, z + q + .07, c.dark, { open: ['-x'] }); } });
  // Island.
  k.box(5.6, 8.4, 7.2, 12.4, 1, 10, c.hull, { cut: .3 }); k.box(5.2, 8.8, 12.2, 14.2, .4, 7, c.hullB, { cut: .25 }); k.face([...front(5.6, 8.4, 12.8, 13.7, .38)].reverse(), c.warm, { m: GLOW }); k.face([...right(5.19, 12.8, 13.7, 1, 6.4)].reverse(), c.warm, { m: GLOW }); k.face(right(8.81, 12.8, 13.7, 1, 6.4), c.warm, { m: GLOW }); k.box(6.2, 7.8, 14.2, 15, 2, 5, c.accent, { cut: .1 }); k.pipe([[7, 15, 3.4], [7, 20, 3.8]], .16, c.trim, { n: 6 }); k.pipe([[5.6, 17.6, 3.6], [8.4, 17.6, 3.6]], .08, c.trim, { n: 4 }); k.lathe('y', 7, 8.6, [[12.4, .3], [13.6, .3], [13.8, 1.1], [14.5, 1.1], [14.7, .4]], c.trim, { n: n(7, 10, 16) }); for (const [x, y, r] of [[-3, 3.6, 1.7], [0, 4.4, 1.3], [3, 3.6, 1.7]]) engine(k, c, t, x, y, 28.8, r); lamp(-.3, .3, 8, 8.15, -26.9, -26.3, c.port); lamp(-6.3, -5.9, 8, 8.15, 24, 24.6, c.starboard); k.box(-7.9, -6.6, 2.4, 5.4, 12, 22, c.accent, { cut: .2 });
}

const ship = (title, use, profile, build, boxes, range = 60, reach = 1.8) => ({ title, use: use + ' Scenery, no flight data.', category: 'spacecraft', facing: '-Z', profile, build, boxes, range, reach, minCut: .06 });
export const convoy = { title: 'Distinctive fleets', assets: {
  'convoy-state-liner': ship('State liner', 'Stacked decks and a lit dome, from the vertical capitals.', 'stair', liner, [[-4.7, 0, -19, 4.7, 7.4, 22], [-3.6, 7, -9.2, 3.6, 13.6, 13.2], [-7.4, .8, -4, 7.4, 4.3, 18.4]], 60),
  'convoy-dust-freighter': ship('Dust freighter', 'A sea hull with two patched light-sails, from the dry sea floors.', 'drybed', dust, [[-3.1, 0, -14, 3.1, 6.9, 13.4], [-9.6, 3.2, 1.2, 9.6, 10, 6]], 45),
  'convoy-seed-glider': ship('Seed glider', 'One long veined vane, from the listening forests.', 'rootfold', glider, [[-2.3, 0, -5.5, 2.3, 4, 7], [2, 2.3, -5.4, 14, 6, 13]], 45),
  'convoy-pilgrim-boat': ship('Pilgrim boat', 'Shingled roof and a stern bell, from the old schools.', 'lesson', pilgrim, [[-2.5, 0, -9, 2.5, 7, 9]], 35, 1.2),
  'convoy-sealed-barge': ship('Sealed barge', 'Stone-clad, banded and shut, from the quarry tombs.', 'seat', sealed, [[-4.2, 0, -17, 4.2, 9, 16.7]], 50),
  'convoy-house-cruiser': ship('House cruiser', 'A long needle carrying two gilt fans, from the great houses.', 'gallery', cruiser, [[-3.4, 3, -24, 3.4, 10.5, 23.5], [-10, 5, 12, 10, 16, 20.5]], 65),
  'convoy-border-frigate': ship('Border frigate', 'Twin hulls strung with cable, from the woven cities.', 'loom', frigate, [...[-7.7, 2.6].map(x => [x, 2.4, -20, x + 5.1, 8.3, 20]), [-2.8, 4, -26, 2.8, 6, 26.6], [-1.9, 0, -8, 1.9, 10.6, 9]], 65),
  'convoy-mercy-ship': ship('Mercy ship', 'Ward modules on a spine, from the Kindest Fleet.', 'refuge', mercy, [[-6.9, 2, -15.5, 6.9, 6.8, 15.5], [-2.6, 0, -22, 2.6, 8.2, 20.2]], 55),
  'convoy-deck-carrier': ship('Deck carrier', 'Patchwork flight deck and island, from the breaking yards.', 'yard', carrier, [[-7.7, 0, -30, 7.7, 7.4, 30.5], [-6.4, 7.4, -27, 5.4, 8, 26], [5.2, 7.2, .4, 8.8, 15, 10]], 70, 2.2),
} };
