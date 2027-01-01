// Quarry kit: black basalt cut by hand, rust veins, tallow light. The places of
// The Last Named Seat, and later tombs and severe academies. One person took the
// noise for everyone; the stone shows where they sat.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

function cliff(k, c, t, x0, x1, y1, z0, z1, seed = 0) {
  // Cut face toward +Z in stepped benches, rough behind.
  const { d, n, tone, rnd } = t, nx = n(4, 6, 10), ny = n(4, 6, 9), step = j => z1 - (z1 - z0) * .45 * Math.floor(j / ny * 3) / 3;
  const P = (i, j) => { const edge = i === 0 || i === nx || j === 0; return [x0 + (x1 - x0) * i / nx, y1 * j / ny, step(j) - (edge ? 0 : rnd() * .22)]; };
  const grid = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => P(i, j)));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) k.face([grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]], rnd() > .93 ? tone(c.trim, .2) : tone(j % 2 ? c.hull : c.hullB, .22), { crease: 16 });
  const top = step(ny); k.face(above(x0, x1, y1, z0, top), c.second); k.face([[x1, 0, z0], [x0, 0, z0], [x0, y1, z0], [x1, y1, z0]], c.hullB);
  for (const [x, s] of [[x1, 1], [x0, -1]]) { const col = s > 0 ? nx : 0, q = [...grid.map(r => r[col]), [x, y1, z0], [x, 0, z0]]; k.face(s > 0 ? q.reverse() : q, c.hullB); }
}

function gate(k, c, t) {
  const { d, n, tone, courses, shade, lamp, column, slab, archWall } = t;
  // Tomb front: battered pylons, a deep lintel, a door that is a real way through.
  for (const s of [-1, 1]) { const q = (w0, w1, y, z) => [[s > 0 ? w1 : -w0, y, z], [s > 0 ? w1 : -w0, y, -z], [s > 0 ? w0 : -w1, y, -z], [s > 0 ? w0 : -w1, y, z]].map(([x, yy, zz]) => [x, yy, zz]);
    k.loft([q(3, 9, 0, 3), q(3.2, 8.2, 12, 2.3)], tone(c.hull, .06), { crease: 15, flip: false });
    const pan = (z, flip) => { const P = (u, v) => { const w0 = 3 + .2 * v, w1 = 9 - .8 * v, x = (w0 + (w1 - w0) * u) * s; return [x, 12 * v, (3 - .7 * v) * z]; }, cell = [P(.08, .06), P(.92, .06), P(.92, .95), P(.08, .95)]; courses((s * z > 0) ? cell : [cell[1], cell[0], cell[3], cell[2]], 10, 4, c.hull, { rise: .06, odd: c.trim, spread: .25 }); };
    pan(1); pan(-1);
    // A standing listener cut from the pier: no face, both hands over the ears.
    const X = s * 6; k.box(X - 1.1, X + 1.1, 0, 1, 2.6, 4.1, c.hullB, { cut: .1, open: ['-y'] }); k.lathe('y', X, 3.35, [[1, .85], [3.6, .62], [5.1, .9], [5.5, .55], [5.7, .34]], c.second, { n: n(7, 10, 18), crease: 45 }); k.lathe('y', X, 3.35, [[5.6, .3], [5.95, .52], [6.5, .5], [6.85, .2]], c.second, { n: n(7, 10, 18), crease: 60 });
    for (const a of [-1, 1]) t.limb([[X + a * .8, 5.05, 3.4], [X + a * 1.25, 4.3, 3.75], [X + a * .55, 6.2, 3.5]], [.24, .2, .15], c.second, { sides: [5, 7, 11] });
  }
  k.box(-4.2, 4.2, 9.2, 12.6, -2.3, 2.3, c.hullB, { cut: .2 }); k.box(-9.2, 9.2, 12.3, 13.4, -2.7, 2.7, c.second, { cut: .25 }); k.box(-5, 5, 13.4, 14.6, -2, 2, c.hull, { cut: .2 }); k.box(-2.2, 2.2, 14.6, 15.4, -1.4, 1.4, c.trim, { cut: .15 });
  for (const s of [0, 1]) k.within(s ? p => [-p[0], p[1], -p[2]] : p => p, () => { courses(front(-3.9, 3.9, 9.5, 12.1, 2.3), 3, 5, c.hull, { rise: .05 }); for (let i = 0; i < n(3, 5, 9); i++) { const x = -3.2 + i * 6.4 / (n(3, 5, 9) - 1); k.box(x - .16, x + .16, 12.55, 13.15, 2.7, 2.78, i % 2 ? c.trim : c.accent, { open: ['-z'] }); } lamp(-2.6, 2.6, 9.02, 9.2, 1.2, 1.4, c.warm); });
  k.face(above(-3, 3, .05, -3, 3.4), c.deck); for (const s of [-1, 1]) { k.box(s * 3.0 - .25, s * 3.0 + .25, 0, 9.2, -1.9, 1.9, c.dark, { cut: .05, open: ['-y', '+y'] }); }
}

function throne(k, c, t) {
  const { d, n, tone, limb, shade, rock } = t;
  k.box(-1.9, 1.9, 0, .22, -1.9, 1.9, c.hullB, { cut: .06, open: ['-y'] }); k.box(-1.5, 1.5, .22, .44, -1.5, 1.4, c.hull, { cut: .05, open: ['-y'] });
  // The seat: one block, its arms and front edge worn pale by hands.
  const S = (w, y0, y1, z0, z1, col, cut) => k.box(-w, w, y0, y1, z0, z1, col, { cut });
  S(1.05, .44, .98, -.95, .7, c.hull, .08); for (const s of [-1, 1]) { k.box(s * .88 - .2, s * .88 + .2, .98, 1.42, -.95, .62, tone(c.hull, .08), { cut: .09 }); k.box(s * .88 - .13, s * .88 + .13, 1.42, 1.45, -.2, .6, c.second, { cut: .012, open: ['-y'] }); }
  k.face(above(-.55, .55, .985, -.6, .66), c.second);
  k.loft([[-1.1, 1.05], [-.72, .95]].map(([z, w]) => [[w, .44, z], [w * .98, 2.6, z], [w * .6, 3.7, z], [-w * .6, 3.7, z], [-w * .98, 2.6, z], [-w, .44, z]]), () => tone(c.hull, .05), { crease: 15 });
  if (d) for (let i = 0; i < n(0, 6, 14); i++) { const a = Math.PI * (i + .5) / n(1, 6, 14), r = .68, x = Math.cos(a) * r, y = 2.45 + Math.sin(a) * .8; k.box(x - .03, x + .03, y - .12, y + .12, -.72, -.69, c.trim, { open: ['-z'] }); }
  k.face([[-.5, 1.3, -.715], [.5, 1.3, -.715], [.4, 2.4, -.715], [-.4, 2.4, -.715]], c.second);
  // Listening horns bring the wards' noise in from four sides.
  for (const s of [-1, 1]) for (const [h, r, z] of [[2.9, 1.62, -.5], [2.1, 1.72, .45]]) { limb([[s * .55, h - .2, -.8], [s * 1.1, h + .15, z * .5 - .3], [s * r, h + .45, z]], [.06, .09, .15], c.accent, { sides: [6, 8, 12], m: METAL }); const q = s * r; k.lathe('x', h + .45, z, s > 0 ? [[q - .06, .14], [q + .2, .24], [q + .36, .44]] : [[q - .36, .44], [q - .2, .24], [q + .06, .14]], c.accent, { n: n(8, 12, 20), m: METAL, caps: [false, false] }); k.lathe('x', h + .45, z, s > 0 ? [[q + .355, .425], [q + .19, .2], [q, .08]] : [[q, .08], [q - .19, .2], [q - .355, .425]], c.dark, { n: n(8, 12, 20), caps: [s < 0, s > 0], bore: true }); }
  for (const s of [-1, 1]) { k.lathe('y', s * 1.5, 1.35, [[.22, .16], [.3, .2], [.36, .1]], c.dark, { n: n(6, 8, 12) }); k.lathe('y', s * 1.5, 1.35, [[.36, .07], [.52 + (s > 0 ? .12 : 0), .07], [.56 + (s > 0 ? .12 : 0), .02]], c.pale, { n: n(5, 7, 10) }); k.lathe('y', s * 1.5, 1.35, [[.56 + (s > 0 ? .12 : 0), .015], [.62 + (s > 0 ? .12 : 0), .035], [.74 + (s > 0 ? .12 : 0), .005]], c.warm, { n: 5, m: GLOW }); }
}

function quarryWall(k, c, t) {
  const { d, n, tone, rnd, rock } = t;
  cliff(k, c, t, -6, 6, 10, -2.5, 2.5);
  // Drill lines, a chain of pegs, timber shoring and a half-freed block.
  for (let i = 0; i < n(3, 7, 15); i++) { const x = -5.5 + 11 * i / (n(3, 7, 15) - 1); k.box(x - .05, x + .05, .3, 2.9, 2.42, 2.53, c.dark, { open: ['-z'] }); }
  for (const x of [-3.6, 3.2]) { k.box(x - .16, x + .16, 0, 6.5, 2.3, 2.62, c.wood, { cut: .04, open: ['-y'] }); k.pipe([[x, 4.6, 2.5], [x, .1, 4.1]], .11, c.wood, { n: 7, m: 0 }); } k.box(-3.9, 3.5, 6.2, 6.5, 2.35, 2.75, c.wood, { cut: .04 });
  k.box(-.9, 1.5, 0, 1.5, 2.9, 4.3, tone(c.hull, .1), { cut: .1, open: ['-y'] }); for (let i = 0; i < n(2, 4, 7); i++) k.box(-.7 + i * 2 / n(2, 4, 7), -.62 + i * 2 / n(2, 4, 7), 1.5, 1.72, 3.5, 3.58, c.accent, { open: ['-y'] });
  for (const [x, z, r] of [[-2.3, 3.5, .5], [-1.6, 4, .3], [4.6, 3.3, .62], [5.1, 3.9, .28]]) rock(x, 0, z, r, r * 1.1, r * .9, c.hullB, { rows: [2, 3, 4], sides: [6, 8, 11] });
}

function horn(k, c, t) {
  const { d, n, tone, limb } = t;
  // Ward horn: a leaning stone finger with a bronze mouth, heard from the streets.
  const q = (w, y, x) => [[x + w, y, w], [x + w, y, -w], [x - w, y, -w], [x - w, y, w]]; k.box(-1.5, 1.5, 0, .5, -1.5, 1.5, c.hullB, { cut: .1, open: ['-y'] });
  k.loft([q(1, .5, 0), q(.82, 3, .05), q(.62, 6, .18), q(.42, 8.3, .34), q(.16, 9, .42)], r => tone(r % 2 ? c.hull : c.hullB, .1), { crease: 15, flip: false });
  for (const y of n([2.6], [1.8, 3.4], [1.4, 2.4, 3.4])) { const w = 1.0 - (y - .5) * .07; k.box(-w - .05, w + .09, y, y + .16, -w - .05, w + .05, c.trim, { cut: .03 }); }
  const H = [[.3, .34], [.95, .42], [1.6, .9], [1.7, .92], [1.62, .78]]; k.lathe('z', .1, 5, H, i => i === 3 ? c.trim : c.accent, { n: n(10, 16, 28), m: METAL, caps: [false, false] }); k.lathe('z', .1, 5, [[1.62, .8], [.9, .3], [.7, .01]], c.dark, { n: n(10, 16, 28), caps: [false, false], bore: true });
  limb([[-.5, 3.9, .7], [-.7, 2.4, 1.15], [-.55, .5, 1.25]], [.09, .09, .09], c.accent, { sides: [5, 7, 10], m: METAL });
  if (d) for (let i = 0; i < n(0, 5, 9); i++) { const y = 1 + i * 6 / n(1, 5, 9), w = 1 - (y - .5) * .078; k.box(-.3 + y * .03, .3 + y * .03, y, y + .07, -w - .04, -w + .1, c.dark, {}); }
  t.turnedGlow(1.15, 1.15, [[.5, .1], [.62, .12], [.8, .02]]);
}

function crypt(k, c, t) {
  const { d, n, archWall, tone, courses, lamp, shade } = t;
  // Passage bay, 6 m along Z: niches for the holders of the seat, one left empty.
  k.box(-3, 3, 0, .2, -3, 3, c.deck, { open: ['-y', '-z', '+z'] }); for (let j = 0; j < n(2, 3, 5); j++) { const e = 6 / n(2, 3, 5); k.face(above(-1.9, 1.9, .205, -3 + j * e + .03, -3 + (j + 1) * e - .03), tone(c.second, .12)); }
  k.both(s => {
    k.box(2.3, 3, .2, 4, -3, 3, c.hullB, { open: ['-y', '+y', '-x'] });
    const wall = (z0, z1, y0, y1, x = 2.3) => k.face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]].reverse().reverse(), tone(c.hull, .12));
    for (const z of [-1.5, 1.5]) { const a = z - .85, b = z + .85; wall(z - 1.5, a, .2, 4); wall(b, z + 1.5, .2, 4); wall(a, b, .2, .9); wall(a, b, 2.9, 4);
      k.face([[2.95, .9, a], [2.95, .9, b], [2.95, 2.9, b], [2.95, 2.9, a]], c.dark); k.face([[2.3, .9, a], [2.3, .9, b], [2.95, .9, b], [2.95, .9, a]], c.second); k.face([[2.3, 2.9, a], [2.3, 2.9, b], [2.95, 2.9, b], [2.95, 2.9, a]].reverse(), c.hullB); for (const [q, o] of [[a, 1], [b, -1]]) { const f = [[2.3, .9, q], [2.95, .9, q], [2.95, 2.9, q], [2.3, 2.9, q]]; k.face(o > 0 ? f : f.reverse(), c.hullB); }
      const empty = s > 0 && z > 0; if (!empty) { k.lathe('y', 2.66, z, [[.9, .26], [1.3, .3], [1.9, .2], [2.0, .12]], tone(c.second, .15), { n: n(6, 9, 14), crease: 50 }); k.lathe('y', 2.66, z, [[1.98, .12], [2.16, .19], [2.42, .17], [2.52, .05]], tone(c.second, .15), { n: n(6, 9, 14), crease: 60 }); } else k.box(2.45, 2.85, .9, .95, z - .3, z + .3, c.trim, { open: ['-y'] });
      k.box(2.2, 2.32, .62, .82, z - .5, z + .5, empty ? c.hullB : c.accent, { cut: .02, open: ['+x'] }); }
    const arc = Array.from({ length: n(4, 6, 10) + 1 }, (_, i) => { const a = Math.PI / 2 * i / n(4, 6, 10); return [Math.cos(a) * 2.3, 4 + Math.sin(a) * .95]; });
    for (let i = 0; i + 1 < arc.length; i++) for (let j = 0; j < n(1, 2, 4); j++) { const e = 6 / n(1, 2, 4), z = -3 + j * e, [p, q] = [arc[i], arc[i + 1]]; k.face([[p[0], p[1], z], [p[0], p[1], z + e], [q[0], q[1], z + e], [q[0], q[1], z]], tone(c.hull, .16), { crease: 20 }); }
    for (const [z, o] of [[3, 1], [-3, -1]]) { const f = q => k.face(o > 0 ? q : [...q].reverse(), c.hullB); f([[2.3, 4, z], [3, 4, z], [3, 5.3, z], [2.3, 5.3, z]]); for (let i = 0; i + 1 < arc.length; i++) { const [p, q] = [arc[i], arc[i + 1]]; f([[q[0], q[1], z], [p[0], p[1], z], [p[0], 5.3, z], [q[0], 5.3, z]]); } }
    k.face(right(3, 4, 5.3, -3, 3), c.hullB); k.box(1.95, 2.3, .2, 4.1, -.28, .28, c.trim, { cut: .05, open: ['-y', '+x'] }); k.box(1.88, 2.3, 2.2, 2.3, -.34, .34, c.accent, { cut: .02 }); k.lathe('y', 1.82, 0, [[2.3, .07], [2.36, .13], [2.42, .11]], c.dark, { n: n(6, 8, 12) }); k.lathe('y', 1.82, 0, [[2.4, .05], [2.5, .07], [2.68, .01]], c.warm, { n: n(5, 7, 10), m: GLOW });
  });
  k.face(above(-3, 3, 5.3, -3, 3), c.hullB);
}

function brazier(k, c, t) {
  const { d, n, limb, tone } = t;
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + .5; limb([[Math.cos(a) * .6, 0, Math.sin(a) * .6], [Math.cos(a) * .22, .7, Math.sin(a) * .22], [Math.cos(a) * .42, 1.3, Math.sin(a) * .42]], [.05, .045, .05], c.accent, { sides: [5, 7, 10], m: METAL }); }
  k.lathe('y', 0, 0, [[.66, .28], [.72, .28]], c.trim, { n: n(8, 12, 18), m: METAL }); k.lathe('y', 0, 0, [[1.12, .16], [1.24, .44], [1.5, .62], [1.56, .66], [1.54, .56], [1.4, .48]], i => i === 3 ? c.trim : c.accent, { n: n(10, 14, 24), m: METAL, caps: [true, false] });
  k.lathe('y', 0, 0, [[1.44, .52], [1.5, .2], [1.52, .01]], 0x5a2414, { n: n(8, 12, 18), caps: [false, false] }); for (let i = 0; i < n(4, 7, 12); i++) { const a = i * 2.4, r = .36 * Math.sqrt((i + .4) / n(4, 7, 12)); k.lathe('y', Math.cos(a) * r, Math.sin(a) * r, [[1.46, .1], [1.62 + t.rnd() * .2, .07], [i ? 1.85 + t.rnd() * .2 : 2.12, .008]], i % 3 ? c.warm : 0xff6a2a, { n: n(4, 5, 7), m: GLOW }); }
}

function stair(k, c, t) {
  const { d, n, steps, tone, courses, column, rock } = t;
  steps(-3.4, 3.4, 0, 4, -3, 4, 14, c.second); k.box(-3.4, 3.4, 0, 4, -4, -3, c.hull, { open: ['-y', '+z'] });
  for (const s of [-1, 1]) { const q = (x) => [[x, 0, 4.4], [x, 1.2, 4.4], [x, 5, -2.6], [x, 5, -4], [x, 0, -4]]; const [a, b] = s > 0 ? [3.4, 4.2] : [-4.2, -3.4]; k.loft([q(a), q(b)], (r, i) => i === 1 || i === 2 ? c.trim : tone(c.hull, .08), { crease: 15, flip: true });
    const out = s > 0 ? 4.2 : -4.2; for (let i = 0; i < n(2, 5, 9); i++) for (let j = 0; j < n(1, 2, 3); j++) { const z = 3.6 - i * 7.2 / n(2, 5, 9), e = 7.2 / n(2, 5, 9) * .9, y = .15 + j * 1.1, top = 1.1 + (4.3 - z) * .54; if (y + .95 > top) continue; const f = right(out + s * .02, y, y + .95, z - e, z); k.face(s > 0 ? f : [...f].reverse(), tone(c.hull, .28)); }
    k.box(s * 3.8 - .6, s * 3.8 + .6, 0, 1.5, 3.6, 4.8, c.hullB, { cut: .1, open: ['-y'] }); k.lathe('y', s * 3.8, 4.2, [[1.5, .3], [1.62, .42], [1.8, .46], [1.84, .36]], c.accent, { n: n(8, 12, 20), m: METAL, caps: [false, false] }); k.lathe('y', s * 3.8, 4.2, [[1.74, .36], [1.95, .22], [2.4, .02]], c.warm, { n: n(5, 7, 10), m: GLOW }); }
}

function ledge(k, c, t) {
  const { d, n, tone, courses, rnd } = t;
  // Solid cut shelf, 12 by 8 m, its top 4 m up: what the quarry stair climbs to.
  cliff(k, c, t, -6, 6, 3.7, -4, 3.4); k.box(-6, 6, 3.55, 3.8, -4, 4, c.second, { cut: .05 });
  k.box(-6, 6, 0, 3.55, 1.4, 3.2, c.hullB, { open: ['-y', '+y'] }); courses(front(-6, 6, .05, 3.5, 3.24), 5, 9, c.hull, { rise: .08, odd: c.trim, spread: .28 });
  const nx = n(3, 5, 8), nz = n(2, 4, 5); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const w = 12 / nx, e = 8 / nz; k.box(-6 + i * w + .02, -6 + (i + 1) * w - .02, 3.8, d ? 3.97 + rnd() * .03 : 4, -4 + j * e + .02, -4 + (j + 1) * e - .02, tone(c.deck, .2), { cut: .04, open: ['-y'] }); }
  for (const x of [-5.4, 5.4]) { k.box(x - .3, x + .3, 4 - .02, 4.7, 3.3, 3.9, c.hull, { cut: .06 }); k.lathe('y', x, 3.6, [[4.7, .12], [4.8, .18], [4.84, .15]], c.accent, { n: n(6, 9, 14), m: METAL }); t.turnedGlow(x, 3.6, [[4.82, .1], [4.95, .1], [5.2, .01]]); }
}

export const seat = { title: 'The quarry seat', assets: {
  'seat-gate': { title: 'Quarry tomb gate', category: 'building', use: 'Monumental way through a cliff or wall; 5.5 m clear along Z.', reach: 2.2, minCut: .12, range: 80,
    boxes: [[-9, 0, -3, -2.75, 12.3, 3], [2.75, 0, -3, 9, 12.3, 3], [-9.2, 9.1, -2.7, 9.2, 13.4, 2.7], [-5, 13.4, -2, 5, 15.4, 2], [-7.1, 0, 2.6, -4.9, 6.85, 4.1], [4.9, 0, 2.6, 7.1, 6.85, 4.1]], openings: [{ along: 'z', x: [-2.75, 2.75], height: 9 }], build: gate },
  'seat-chair': { title: 'The listening chair', category: 'interior', use: 'One worn stone seat with four horns and two candles. Faces +Z.', reach: .8, minCut: .04, range: 20,
    boxes: [[-1.9, 0, -1.9, 1.9, .22, 1.9], [-1.5, .22, -1.5, 1.5, .44, 1.4], [-1.1, .44, -1.1, 1.1, 1.45, .7], [-1.05, 1.45, -1.1, 1.05, 3.7, -.7]], sockets: { sitter: [0, .98, .1], caller: [0, 0, 2.8] }, build: throne },
  'seat-quarry-wall': { title: 'Quarry wall', category: 'building', use: 'Benched cut face toward +Z; chain along X every 12 m.', reach: 1.6, minCut: .06, range: 50, tile: { x: 12 },
    boxes: [[-6, 0, -2.5, 6, 10, 2.5], [-.9, 0, 2.9, 1.5, 1.5, 4.3]], build: quarryWall },
  'seat-ward-horn': { title: 'Ward horn', category: 'building', use: 'Leaning listening horn; landmark that points at a street or a seat.', reach: 1.2, minCut: .06, range: 45,
    boxes: [[-1.5, 0, -1.5, 1.5, .5, 1.5], [-1, .5, -1, 1.1, 9, 1]], build: horn },
  'seat-crypt-bay': { title: 'Holders’ passage', category: 'building', use: 'Vaulted passage with four niches, one empty; chain along Z every 6 m.', reach: 1.2, minCut: .03, range: 24, tile: { z: 6 },
    boxes: [[-3, 0, -3, 3, .2, 3], [-3, 0, -3, -2.2, 5.3, 3], [2.2, 0, -3, 3, 5.3, 3], [-3, 4.9, -3, 3, 5.3, 3], [-2.2, 0, -.34, -1.88, 4.1, .34], [1.88, 0, -.34, 2.2, 4.1, .34]], openings: [{ along: 'z', x: [-1.85, 1.85], height: 4.1 }], build: crypt },
  'seat-brazier': { title: 'Bronze brazier', category: 'interior', use: 'Fire bowl for gates, stairs and passages.', reach: .4, grime: .06, minCut: .02, range: 16, boxes: [[-.62, 0, -.62, .62, 1.56, .62]], sockets: { light: [0, 2, 0] }, build: brazier },
  'seat-ledge': { title: 'Quarry ledge', category: 'building', use: 'Solid shelf with its floor at 4 m, level with the quarry stair; chain along X every 12 m.', reach: 1.2, minCut: .05, range: 40, tile: { x: 12 },
    boxes: [[-6, 0, -4, 6, 4, 4], [-5.7, 4, 3.3, -5.1, 4.84, 3.9], [5.1, 4, 3.3, 5.7, 4.84, 3.9]], sockets: { floor: [0, 4, 0] }, build: ledge },
  'seat-stair': { title: 'Quarry stair', category: 'building', use: 'Fourteen steps up 4 m toward -Z, between battered walls.', reach: 1.2, minCut: .08, range: 40,
    boxes: [...Array.from({ length: 14 }, (_, i) => [-3.4, 0, -3, 3.4, +(4 * (i + 1) / 14).toFixed(3), +(4 - 7 * i / 14).toFixed(3)]), [-3.4, 0, -4, 3.4, 4, -3], [-4.2, 0, -4, -3.4, 5, 0], [3.4, 0, -4, 4.2, 5, 0], [-4.4, 0, 0, -3.4, 2.9, 4.8], [3.4, 0, 0, 4.4, 2.9, 4.8]], build: stair },
} };
