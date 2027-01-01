// Woven city kit: slate, undyed wool, indigo and one saffron thread. For High Loom,
// Berryl Anchorage, the Fourth Gate and the Waiting Fields; any border watch or
// command room where somebody reads patterns for a living.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const rect = (w, d, y, x = 0, z = 0) => [[x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x - w, y, z + d]];
const two = (k, f, a, b, off, o) => { k.face(f, a, o); k.face(f.map(p => p.map((v, i) => v + off[i])).reverse(), b, o); };

const VAULT = u => { const a = Math.PI * (1 - u) / 2; return [Math.cos(a) * 6, 7.6 * Math.sin(a) ** .8]; };
function hall(k, c, t) {
  const { d, n, tone, lamp } = t;
  // Mending hall bay, 12 m wide and 6 m along Z. The roof is cloth and is repaired weekly.
  const m = n(8, 12, 18), P = (i, s, z) => { const [x, y] = VAULT(-1 + 2 * i / m); return [x * s, y * s, z]; }, band = i => { const v = Math.abs(i - (m - 1) / 2) / m; return v < .07 ? c.trim : v < .18 ? c.second : v < .3 ? c.cloth : v < .38 ? c.second : c.cloth; };
  for (let i = 0; i < m; i++) { k.face([P(i, 1, 3), P(i + 1, 1, 3), P(i + 1, 1, -3), P(i, 1, -3)], band(i), { crease: 40 }); k.face([P(i, .97, -3), P(i + 1, .97, -3), P(i + 1, .97, 3), P(i, .97, 3)], t.shade(band(i), .9), { crease: 40 }); for (const s of [1, -1]) { const f = [P(i, 1, 3 * s), P(i, .97, 3 * s), P(i + 1, .97, 3 * s), P(i + 1, 1, 3 * s)]; k.face(s > 0 ? f : f.reverse(), c.hullB); } }
  for (const z of [-2.7, 0, 2.7]) k.loft(Array.from({ length: m + 1 }, (_, i) => { const a = P(i, .972, z), b = P(i, .93, z); return [[...a.slice(0, 2), z + .12], [...b.slice(0, 2), z + .12], [...b.slice(0, 2), z - .12], [...a.slice(0, 2), z - .12]]; }), c.wood, { flip: false, crease: 30 });
  k.box(-4.9, 4.9, 0, .12, -3, 3, c.deck, { open: ['-y'] }); k.box(-1.3, 1.3, .12, .14, -3, 3, c.second, { open: ['-y', '-z', '+z'] }); for (const x of [-1.16, 1.16]) k.box(x - .05, x + .05, .14, .15, -3, 3, c.trim, { open: ['-y', '-z', '+z'] });
  // Work in progress: warp threads down to a bench on each side.
  k.both(s => { k.box(3.3, 4.5, .12, .95, -2.2, 2.2, c.wood, { cut: .04, open: ['-y'] }); k.box(3.25, 4.55, .95, 1.03, -2.3, 2.3, c.hullB, { cut: .03 }); const q = n(5, 9, 16); for (let i = 0; i < q; i++) { const z = -1.9 + 3.8 * i / (q - 1); k.pipe([[3.9, 1.03, z], [3.5, 5.6, z * .9]], d ? .018 : .03, i === (q >> 1) ? c.trim : c.cloth, { n: 3 }); } k.pipe([[3.5, 5.6, -2.7], [3.5, 5.6, 2.7]], .07, c.wood, { n: n(4, 6, 8) }); two(k, [[3.85, 1.06, 1.7], [3.85, 1.06, -1.7], [3.72, 2.6, -1.66], [3.72, 2.6, 1.66]], s > 0 ? c.second : c.accent, c.cloth, [-.03, 0, 0]); });
  for (const z of [-1.35, 1.35]) { k.pipe([[0, 7.3, z], [0, 5.3, z]], .02, c.dark, { n: 4 }); k.lathe('y', 0, z, [[4.5, .1], [4.65, .34], [5.1, .34], [5.3, .08]], c.warm, { n: n(6, 8, 12), m: GLOW }); }
}

function tower(k, c, t) {
  const { d, n, windows, pane, lamp } = t, s = n(8, 12, 20), ring = (y, r) => Array.from({ length: s }, (_, i) => { const a = Math.PI * 2 * (i + .5) / s; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  // Signal tower. Farm children can tell you what each band means.
  const rows = [[0, 2.9], [.5, 2.9], [.6, 2.6], [6.6, 2.2], [7.1, 2.17], [7.5, 2.15], [12.4, 1.85], [13, 1.83], [13.3, 1.82], [15, 1.75]]; k.loft(rows.map(q => ring(...q)), i => [c.hullB, c.hullB, c.hull, c.second, c.trim, c.hull, c.second, c.trim, c.hull][i] ?? c.hullB, { flip: true, crease: 40 });
  k.lathe('y', 0, 0, [[15, 1.75], [15.5, 2.9], [15.75, 2.9], [15.75, 2.7]], c.wood, { n: s, caps: [false, true] }); for (let i = 0; i < 8; i++) { const a = Math.PI * 2 * (i + .5) / 8, x = Math.cos(a) * 2.75, z = Math.sin(a) * 2.75; k.pipe([[x, 15.7, z], [x, 16.8, z]], .05, c.trim, { n: 4 }); const b = Math.PI * 2 * (i + 1.5) / 8; k.pipe([[x, 16.8, z], [Math.cos(b) * 2.75, 16.8, Math.sin(b) * 2.75]], .05, c.trim, { n: 4 }); }
  k.lathe('y', 0, 0, [[15.75, 1.3], [16.3, 1.3]], c.hull, { n: s, caps: [false, true] }); k.lathe('y', 0, 0, [[16.3, 1.05], [18.3, 1.05]], c.warm, { n: s, m: GLOW, caps: [false, false] }); if (d) for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; k.pipe([[Math.cos(a) * 1.12, 16.3, Math.sin(a) * 1.12], [Math.cos(a) * 1.12, 18.3, Math.sin(a) * 1.12]], .05, c.dark, { n: 4 }); } k.lathe('y', 0, 0, [[18.3, 1.8], [18.4, 1.8], [20.2, .12], [21.6, .02]], i => i > 1 ? c.trim : c.second, { n: s, crease: 30 });
  k.within(k.at(0, 0, 0, 0), () => { k.box(-.95, .95, 0, 2.7, 1.9, 2.95, c.hullB, { cut: .06, open: ['-y', '-z'] }); k.face(front(-.6, .6, .05, 2.3, 2.96), c.wood); lamp(-.18, .18, 2.8, 3.1, 2.5, 2.85, c.warm); }); for (const [y, a] of [[4.4, 0], [9.2, Math.PI / 2], [10.8, Math.PI], [5.2, -Math.PI / 2]]) k.within(k.at(0, 0, 0, a), () => { const r = 2.58 - y * .055; k.box(-.42, .42, y - .1, y + 1.3, r - .35, r + .08, c.hullB, { cut: .04, open: ['-z'] }); k.face(front(-.28, .28, y + .05, y + 1.15, r + .085), a ? c.glass : c.warm, { m: a ? METAL : GLOW }); });
  // Pennants: indigo for all well, saffron for look up.
  for (const [a, col] of [[.7, c.second], [2.8, c.cloth], [4.9, c.trim]]) { const u = [Math.cos(a), Math.sin(a)], m = n(2, 4, 7), p = (i, w) => [u[0] * (2.9 + i / m * .5) - u[1] * w, 15.3 - i * 4.6 / m, u[1] * (2.9 + i / m * .5) + u[0] * w]; for (let i = 0; i < m; i++) { const w0 = .55 * (1 - i / m * .6), w1 = .55 * (1 - (i + 1) / m * .6); two(k, [p(i, -w0), p(i + 1, -w1), p(i + 1, w1), p(i, w0)].reverse(), col, t.shade(col, .8), [-u[0] * .04, 0, -u[1] * .04], { crease: 40 }); } }
}

function clothBridge(k, c, t) {
  const { d, n, tone } = t, m = n(6, 10, 18), rope = z => 1.5 + 3.3 * (1 - Math.abs(z) / 5) ** 1.7;
  // Cloth bridge, 4 m wide, 10 m along Z. Whose thread you wear decides who holds the far end.
  k.box(-2, 2, .12, .3, -5, 5, c.wood); for (let i = 0; i < n(3, 5, 9); i++) { const e = 10 / n(3, 5, 9); k.face(above(-1.7, 1.7, .305, -5 + i * e + .03, -5 + (i + 1) * e - .03), i % 2 ? c.second : c.cloth); }
  k.both(s => { k.loft([rect(.22, .3, 0, 2.2, 0), rect(.15, .2, 5.3, 2.35, 0)], c.hull, { flip: false }); k.box(2.1, 2.6, 5.2, 5.6, -.35, .35, c.trim, { cut: .05 }); const p = i => { const z = -5 + 10 * i / m; return [2.24 + (rope(z) - 1.5) * .025, rope(z), z]; }; for (let i = 0; i < m; i++) { const a = p(i), b = p(i + 1), lo = z => [2.03, .25, z], col = [c.cloth, c.second, c.cloth, c.trim][i % 4]; k.face([lo(b[2]), lo(a[2]), a, b], t.shade(col, .95), { crease: 50 }); k.face([lo(b[2]), lo(a[2]), a, b].map(q => [q[0] - .05, q[1], q[2]]).reverse(), col, { crease: 50 }); } k.pipe(Array.from({ length: m + 1 }, (_, i) => p(i)), .08, c.trim, { n: n(4, 5, 8) }); });
  for (const z of [-4, -2, 2, 4]) k.box(-2.1, 2.1, 0, .12, z - .12, z + .12, c.hullB); k.pipe([[-2.3, 5.45, 0], [0, 4.9, 0], [2.3, 5.45, 0]], .03, c.trim, { n: 4 }); k.lathe('y', 0, 0, [[4.3, .08], [4.45, .22], [4.75, .2], [4.9, .05]], c.warm, { n: n(5, 7, 12), m: GLOW });
}

function wall(k, c, t) {
  const { d, n, courses, rnd, tone, limb } = t;
  // Mending wall, 4 m. You may criticise a repair only by making a better one.
  k.box(-2, 2, 0, 2.7, -.36, .36, c.hullB, { open: ['-y', '+z', '-z'] }); courses(front(-2, 2, 0, 2.7, .36), 6, 6, c.hull, { odd: c.wood, spread: .35 }); k.within(p => [-p[0], p[1], -p[2]], () => courses(front(-2, 2, 0, 2.7, .36), 6, 6, c.hull, { odd: c.second, spread: .35 })); k.box(-2, 2, 2.7, 2.9, -.48, .48, c.hullB);
  for (const [x, y, w, h, col] of [[-1.1, 1.5, .5, .35, c.trim], [.9, .9, .6, .45, c.wood], [.2, 2.1, .35, .25, c.second]]) { k.box(x - w, x + w, y - h, y + h, .38, .46, col, { cut: .02, open: ['-z'] }); for (const s of [-1, 1]) for (let i = 0; i < n(2, 3, 5); i++) { const q = y - h * .8 + 1.6 * h * i / (n(2, 3, 5) - 1); k.box(x + s * w - .1, x + s * w + .1, q - .02, q + .02, .45, .49, c.cloth, { open: ['-z'] }); } }
  // A net drying over the coping.
  const g = n(4, 6, 9), N = (i, j) => [.5 + i / g * 1.3, 2.93 - j / g * 1.7 - .12 * Math.sin(i / g * 3.1), .52 + .04 * Math.sin(i * 1.7)]; for (let i = 0; i <= g; i++) { k.pipe([N(i, 0), N(i, g)], .012, c.cloth, { n: 3 }); k.pipe([N(0, i), N(g, i)], .012, c.cloth, { n: 3 }); } for (let i = 0; i <= g; i += 2) k.lathe('y', N(i, g)[0], N(i, g)[2], [[N(i, g)[1] - .09, .03], [N(i, g)[1], .08], [N(i, g)[1] + .09, .03]], c.accent, { n: n(4, 6, 8) });
}

function command(k, c, t) {
  const { d, n, lamp, tone } = t;
  // Command ring. The whole border, strung on threads; the admiral watches for the dull one.
  k.lathe('y', 0, 0, [[0, 6.2], [.15, 6.2]], c.deck, { n: n(16, 24, 40), caps: [false, true] }); k.lathe('y', 0, 0, [[.15, 2.6], [.16, 2.6]], c.second, { n: n(12, 20, 32), caps: [false, true] });
  k.lathe('y', 0, 0, [[.15, 1.1], [.3, 1.1], [.5, .7], [.8, 1.2], [1.05, 1.5], [1.15, 1.5], [1.15, 1.3]], i => i === 4 ? c.trim : c.dark, { n: n(10, 16, 28), caps: [false, false] }); k.lathe('y', 0, 0, [[1.1, 1.32], [1.12, 1.3]], t.shade(c.cool, .45), { n: n(10, 16, 28), m: GLOW });
  k.lathe('y', 0, 0, [[4.3, 1.9], [4.3, 2.3], [4.6, 2.3], [4.6, 1.9], [4.3, 1.9]], i => i === 1 ? c.trim : c.hullB, { n: n(10, 16, 28), caps: [false, false] });
  const m = n(10, 16, 30); for (let i = 0; i < m; i++) { const a = Math.PI * 2 * i / m, b = a + 2.1, p = [Math.cos(a) * 1.25, 1.14, Math.sin(a) * 1.25], q = [Math.cos(b) * 2, 4.32, Math.sin(b) * 2]; k.pipe([p, q], d ? .012 : .02, i % 5 === 2 ? c.trim : i % 5 === 4 ? c.warm : c.cool, { n: 3, m: GLOW }); if (d || i % 2) { const v = .2 + (i * 7 % 10) / 14; k.lathe('y', p[0] + (q[0] - p[0]) * v, p[2] + (q[2] - p[2]) * v, [[p[1] + (q[1] - p[1]) * v - .05, .012], [p[1] + (q[1] - p[1]) * v, .05], [p[1] + (q[1] - p[1]) * v + .05, .012]], i % 5 === 2 ? c.accent : c.pale, { n: n(4, 5, 6), m: GLOW }); } }
  for (let i = 0; i < 4; i++) k.within(k.at(0, 0, 0, Math.PI / 4 + Math.PI / 2 * i), () => { k.loft([rect(.16, .22, .15, 0, 5.4), rect(.12, .14, 3.6, 0, 5.1), rect(.1, .12, 4.5, 0, 4.2)], c.hullB, { flip: false }); k.pipe([[0, 4.45, 4.3], [0, 4.45, 2.2]], .08, c.hullB, { n: n(4, 6, 8) }); });
  // Three watch desks; the fourth side stays open.
  for (const s of [1, 2, 3]) k.within(k.at(0, 0, 0, Math.PI / 2 * s), () => { k.box(-1.35, 1.35, .15, .85, 3.35, 3.95, c.hull, { cut: .05, open: ['-y'] }); k.face([[1.35, .86, 3.95], [1.35, 1.2, 3.35], [-1.35, 1.2, 3.35], [-1.35, .86, 3.95]], c.dark); k.face([...front(-1.35, 1.35, .85, 1.2, 3.35)].reverse(), c.trim); k.both(() => k.face([[1.35, .85, 3.95], [1.35, .85, 3.35], [1.35, 1.2, 3.35]], c.hull)); for (const x of [-.85, 0, .85]) { const L = (a, b) => [a, 1.2 - b * .34 + .012, 3.35 + b * .6]; k.face([L(x + .34, .82), L(x + .34, .2), L(x - .34, .2), L(x - .34, .82)], x ? t.shade(c.cool, .7) : c.trim, { m: GLOW }); } k.lathe('y', 0, 4.55, [[.15, .3], [.2, .3], [.24, .06], [.55, .06]], c.dark, { n: n(6, 8, 12), caps: [false, false] }); k.box(-.28, .28, .55, .65, 4.28, 4.82, c.cloth, { cut: .03 }); k.box(-.26, .26, .65, 1.25, 4.76, 4.86, c.second, { cut: .03 }); });
}

function house(k, c, t) {
  const { d, n, pane, courses, slab, lamp, tone } = t;
  // Row house, 6 m. Slate below, timber and cloth above.
  k.box(-3, 3, 0, 3.2, -4, 3, c.hull, { open: ['-y', '+y'] }); if (d) courses(front(-3, 3, 0, 3.2, 3), 6, 7, c.hull, { spread: .25, rise: .03 }); k.box(-3, 3, 3.2, 3.5, -4.1, 3.9, c.wood); k.box(-3, 3, 3.5, 6.3, -4, 3.6, c.cloth, { open: ['-y', '+y'] });
  for (const x of [-2.9, -1, 1, 2.9]) k.box(x - .1, x + .1, 3.5, 6.3, 3.6, 3.72, c.wood, { open: ['-z', '-y', '+y'] }); k.box(-3, 3, 4.1, 4.25, 3.6, 3.7, c.wood, { open: ['-z', '-x', '+x'] }); for (const x of [-1.95, 0, 1.95]) pane(front(x - .6, x + .6, 4.45, 5.9, 3.6), { border: .08, deep: .06, frame: c.wood, lit: x > -1 ? t.shade(c.warm, .9) : null });
  slab(-2.2, -.9, .06, 2.35, 3.03, .12, c.second); k.box(-2.4, -.7, 2.35, 2.55, 3, 3.3, c.trim, { cut: .03, open: ['-z'] }); pane(front(.3, 2.3, .95, 2.3, 3.035), { border: .1, deep: .08, frame: c.wood, lit: c.warm }); lamp(-.5, -.25, 1.9, 2.25, 3.03, 3.25, c.warm);
  k.loft([-3, 3].map(x => [[x, 6.3, -4.3], [x, 6.3, 4], [x, 8.1, .2]]), (r, i) => i === 0 ? c.wood : r < 0 ? c.hullB : c.hullB, { crease: 15, flip: true }); for (const s of n([-1, 1], [-1, 0, 1], [-1, -.5, 0, .5, 1])) k.box(s * 2.9 - .08, s * 2.9 + .08, 8.02, 8.25, -.1, .5, c.trim, { open: ['-y'] });
  // Patched awning: every neighbour owes it a square.
  const m = n(4, 6, 10), A = (i, v) => [-2.8 + 5.6 * i / m, 3.1 - v * .7 - .05 * Math.sin(i * 2), 3.06 + v * 1.9]; for (let i = 0; i < m; i++) two(k, [A(i, 1), A(i + 1, 1), A(i + 1, 0), A(i, 0)], [c.second, c.cloth, c.trim, c.cloth, c.hull][i * 3 % 5], c.hullB, [0, -.03, 0], { crease: 40 }); for (const x of [-2.75, 2.75]) k.pipe([[x, 0, 4.92], [x, 2.42, 4.92]], .05, c.wood, { n: 5 }); k.box(1.4, 2.1, 7, 8.9, -2.2, -1.5, c.hull, { cut: .05, open: ['-y'] });
  k.within(p => [-p[0], p[1], -p[2]], () => { for (const y of [1, 4.4]) for (const x of [-1.5, 1.5]) pane(front(x - .5, x + .5, y, y + 1.3, 4), { border: .08, deep: .06, frame: c.wood, lit: x + y > 4 ? c.warm : null }); });
}

function cutter(k, c, t) {
  const { d, n, limb, lamp, tone } = t;
  // Border cutter, after a weaver's shuttle: two curved rails and the bobbin it flies on. Bow -Z.
  const S = n(8, 12, 20), ring = (z, x, w, h) => Array.from({ length: S }, (_, i) => { const a = Math.PI * 2 * (i + .5) / S; return [x + Math.cos(a) * w, 3 + Math.sin(a) * h, z]; }), Z = n([-12, -9, -5, 0, 5, 9, 12], [-12, -10.5, -9, -7, -5, -2.5, 0, 2.5, 5, 7, 9, 10.5, 12], [-12, -11.2, -10.5, -9.8, -9, -8, -7, -6, -5, -3.75, -2.5, -1.25, 0, 1.25, 2.5, 3.75, 5, 6, 7, 8, 9, 9.8, 10.5, 11.2, 12]);
  k.both(s => k.loft(Z.map(z => { const v = 1 - (z / 12) ** 2; return ring(z, 2.35 * v ** .8 + .02, .1 + .62 * v ** .6, .06 + .95 * v ** .55); }), (r, i) => { const z = Z[Math.max(0, r)]; return Math.abs(z) > 8.5 ? c.hullB : i / S > .5 ? c.second : r % 3 === 1 ? c.cloth : c.hull; }, { crease: 55 }));
  for (const z of [-7.4, 7.4]) k.box(-1.5, 1.5, 2.5, 3.5, z - .5, z + .5, c.hullB, { cut: .12 }); k.lathe('z', 0, 3, [[-6.9, .3], [-6.6, .85], [-6.3, .85], [-6.1, .35]], c.trim, { n: S, m: METAL }); k.lathe('z', 0, 3, [[6.1, .35], [6.3, .85], [6.6, .85], [6.9, .3]], c.trim, { n: S, m: METAL }); k.lathe('z', 0, 3, [[-6.1, .3], [-5.2, .62], [0, .78], [5.2, .62], [6.1, .3]], t.shade(c.warm, .9), { n: S, m: GLOW, caps: [false, false], crease: 70 }); const w = n(4, 8, 16); for (let i = 0; i < w; i++) { const z = -5 + 10 * (i + .5) / w; k.lathe('z', 0, 3, [[z - .1, .8], [z + .1, .8]], i % 3 ? c.trim : c.accent, { n: S, caps: [true, true] }); }
  // Cabin rides the forward yoke.
  const q = (z, a, b, y) => Array.from({ length: S }, (_, i) => { const g = Math.PI * 2 * (i + .5) / S; return [Math.cos(g) * a, y + Math.sin(g) * b, z]; }); k.loft([q(-9.4, .3, .2, 3.35), q(-8.6, .85, .6, 3.6), q(-7.2, 1.05, .85, 3.75), q(-6.2, .7, .5, 3.7)], (r, i) => r === 0 && i / S < .5 ? c.glass : c.hull, { crease: 50 }); k.both(s => { lamp(2.9, 3.05, 2.9, 3.1, -.3, .3, s > 0 ? c.starboard : c.port); for (const z of [-4, 4]) { k.pipe([[1.9, 2.3, z], [2.5, .1, z]], .1, c.steel, { n: 6, m: METAL }); k.box(2.1, 2.9, 0, .12, z - .4, z + .4, c.dark, { cut: .03, open: ['-y'] }); } k.lathe('z', 1.1, 3, [[8, .3], [9.2, .42], [9.6, .36]], c.dark, { n: n(6, 8, 14), caps: [true, false] }); k.lathe('z', 1.1, 3, [[9.3, .34], [9.4, .3]], c.cool, { n: n(6, 8, 14), m: GLOW }); });
}

export const loom = { title: 'Woven cities and command', assets: {
  'loom-hall': { title: 'Mending hall bay', category: 'building', use: 'Cloth-roofed hall, benches both sides; chain along Z every 6 m.', reach: 1, minCut: .04, range: 45, tile: { z: 6 },
    boxes: [[-4.9, 0, -3, 4.9, .12, 3], ...[-6, 5.3].map(x => [x, 0, -3, x + .7, 3.4, 3]), ...[-4.55, 3.25].map(x => [x, .12, -2.3, x + 1.3, 1.03, 2.3])], openings: [{ along: 'z', x: [-3.1, 3.1], height: 4.3 }], sockets: { bench: [2.7, .12, 0], aisle: [0, .12, 0] }, build: hall },
  'loom-signal-tower': { title: 'Signal tower', category: 'building', use: 'Border watch tower with a lamp and pennants; door on +Z.', reach: 1.2, minCut: .05, range: 65,
    boxes: [[-2.6, 0, -2.6, 2.6, 15, 2.6], [-.95, 0, 2.4, .95, 2.7, 2.95], [-2.9, 15, -2.9, 2.9, 18.4, 2.9]], sockets: { door: [0, 0, 3.8], gallery: [0, 15.75, 2] }, build: tower },
  'loom-cloth-bridge': { title: 'Cloth bridge', category: 'building', use: 'Hung walkway 4 m wide; chain along Z every 10 m. Place it at height.', reach: 1, minCut: .04, range: 45, tile: { z: 10 },
    boxes: [[-2, 0, -5, 2, .3, 5], ...[-2.4, 1.95].map(x => [x, .3, -5, x + .45, 1.6, 5])], openings: [{ along: 'z', x: [-1.9, 1.9], height: 3.9 }], sockets: { middle: [0, .3, 0] }, build: clothBridge },
  'loom-mending-wall': { title: 'Mending wall', category: 'building', use: 'Harbour wall of repairs; chain along X every 4 m.', reach: .7, minCut: .03, range: 35, tile: { x: 4 },
    boxes: [[-2, 0, -.48, 2, 2.9, .48]], build: wall },
  'loom-command': { title: 'Command ring', category: 'interior', use: 'Threaded border map, three watch desks; open on +Z.', reach: .8, minCut: .02, range: 26,
    boxes: [[-6.2, 0, -2.5, 6.2, .15, 2.5], [-4.4, 0, -4.4, 4.4, .15, 4.4], [-2.5, 0, -6.2, 2.5, .15, 6.2], [-1.5, .15, -1.5, 1.5, 1.15, 1.5], [3.35, .15, -1.35, 4.9, 1.2, 1.35], [-4.9, .15, -1.35, -3.35, 1.2, 1.35], [-1.35, .15, -4.9, 1.35, 1.2, -3.35], ...[-1, 1].flatMap(x => [-1, 1].map(z => [x * 3.7 - .35, .15, z * 3.7 - .35, x * 3.7 + .35, 4.5, z * 3.7 + .35]))], sockets: { admiral: [0, .15, 2.6], east: [2.4, .15, 0], west: [-2.4, .15, 0] }, build: command },
  'loom-row-house': { title: 'Row house', category: 'building', use: 'Slate, timber and a patched awning on +Z; chain along X.', reach: 1.2, minCut: .05, range: 50, tile: { x: 6 },
    boxes: [[-3, 0, -4.1, 3, 8.2, 3.2], [-3, 3.2, 3.2, 3, 6.5, 4], ...[-2.8, 2.7].map(x => [x, 0, 4.87, x + .1, 2.42, 4.97])], sockets: { door: [-1.55, 0, 4.2] }, build: house },
  'loom-border-cutter': { title: 'Border cutter', category: 'spacecraft', facing: '-Z', use: 'Shuttle-shaped patrol craft. Scenery, no flight data.', reach: 1.2, minCut: .04, range: 65,
    boxes: [...[-3.1, 1.2].map(x => [x, 0, -7, x + 1.9, 4, 7]), [-1.8, 2, -12, 1.8, 4.6, -6], [-1.8, 2, 6, 1.8, 4, 12], [-.9, 2.1, -6.9, .9, 3.9, 6.9]], sockets: { hatch: [4, 0, -5] }, build: cutter },
} };
