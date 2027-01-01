// Yard kit: red oxide, weathered steel, hazard ochre, furnace light. For Tamsel
// Yards, Anvil Deep, Ironmould, Dovetail and Commonlock's docks; anywhere ships
// are made, unmade or lived in afterwards.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const rect = (w, d, y, x = 0, z = 0) => [[x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x - w, y, z + d]];
const two = (k, f, a, b, off, o) => { k.face(f, a, o); k.face(f.map(p => p.map((v, i) => v + off[i])).reverse(), b, o); };
// Chevrons on a slab face, looking along -Z.
const stripes = (k, c, x0, x1, y0, y1, z, count) => { const w = (x1 - x0) / count; for (let i = 0; i < count; i++) k.face([[x0 + i * w, y0, z], [x0 + (i + .5) * w, y0, z], [x0 + (i + 1) * w, y1, z], [x0 + (i + .5) * w, y1, z]], i % 2 ? c.dark : c.accent); };

function gantry(k, c, t) {
  const { d, n, lamp, pane, hatch } = t;
  // Slipway gantry: you walk under it, and so does everything else.
  k.both(() => { for (const z of [-4, 4]) { k.box(10.4, 12.2, 0, .5, z - .9, z + .9, c.dark, { cut: .06, open: ['-y'] }); k.loft([rect(.62, .55, .5, 11.3, z), rect(.42, .4, 14, 10.3, z * .45)], c.hull, { flip: false, caps: [false, true] }); }
    k.box(10.75, 11.25, 5, 5.6, -3.1, 3.1, c.hullB, { open: ['-z', '+z'] }); if (d) { k.pipe([[11, 5.4, -2.9], [10.5, 12, 1.9]], .14, c.hullB, { n: n(4, 5, 7) }); k.pipe([[11, 5.4, 2.9], [10.5, 12, -1.9]], .14, c.hullB, { n: n(4, 5, 7) }); } lamp(10, 10.6, 13.4, 13.7, -.3, .3, c.warm); });
  for (const z of [-1.8, 1.8]) { k.box(-13, 13, 14, 15.8, z - .35, z + .35, c.hull, { cut: .05 }); const m = n(0, 8, 12); for (let i = 0; i < m; i++) { const x = -12.6 + i * 25.2 / m; for (const s of [1, -1]) { const q = [[x + .25, 14.3, z + s * .36], [x + 25.2 / m - .25, 14.3, z + s * .36], [x + 25.2 / m - .25, 15.5, z + s * .36], [x + .25, 15.5, z + s * .36]]; k.inset(s > 0 ? q : q.reverse(), .05, .07, c.hullB, { frame: c.hull }); } } }
  for (const x of [-12.9, 12.5]) k.box(x, x + .4, 14.3, 15.5, -1.45, 1.45, c.hullB, { open: ['-z', '+z'] }); stripes(k, c, -3.2, 3.2, 14.1, 14.7, 2.161, n(6, 10, 16));
  k.box(-5.2, -1.6, 15.8, 17.2, -2.3, 2.3, c.accent, { cut: .1 }); pane(front(-4.6, -2.2, 16.1, 16.9, 2.3), { border: .1, deep: .06, lit: c.warm }); k.box(-4.1, -2.7, 12.8, 14, -.7, .7, c.hullB, { cut: .08 }); for (const x of [-3.8, -3]) k.pipe([[x, 12.8, 0], [x, 8.2, 0]], .04, c.dark, { n: 4 });
  k.box(-3.95, -2.85, 7.3, 8.2, -.35, .35, c.accent, { cut: .08 }); k.pipe([[-3.4, 7.3, 0], [-3.4, 6.7, 0], [-3.05, 6.4, 0], [-3.4, 6.05, 0], [-3.75, 6.35, 0]], .11, c.steel, { n: n(5, 6, 9), m: METAL });
  k.box(8.9, 10.6, 11.4, 13.6, -1, 1, c.second, { cut: .1 }); pane([...right(8.9, 11.9, 13.2, -.8, .8)].reverse(), { border: .1, deep: .05, lit: c.warm }); pane(front(9.1, 10.4, 11.9, 13.2, 1), { border: .1, deep: .05 });
  if (d) for (let i = 0; i < n(0, 12, 24); i++) k.box(11.95, 12.2, .8 + i * 12 / n(1, 12, 24), .86 + i * 12 / n(1, 12, 24), -.25, .25, c.trim, { open: ['-y'] }); if (d) for (const z of [-.25, .25]) k.pipe([[12.1, .5, z], [12.1, 13.5, z]], .04, c.trim, { n: 4 }); k.box(11.2, 12.2, 13.5, 13.62, -1.2, 1.2, c.hullB);
}

const HULL = a => [Math.cos(a) * 6.2, 4.6 + Math.sin(a) * 5.6];
function hullSection(k, c, t) {
  const { d, n, limb, lamp, tone } = t;
  // Twelve metres of somebody's ship. Ribtown hangs its washing in these.
  k.box(-2.6, 2.6, 0, .2, -6, 6, c.deck, { open: ['-y'] }); if (d) for (let i = 1; i < n(0, 6, 12); i++) k.box(-2.55, 2.55, .2, .215, -6 + i * 12 / n(1, 6, 12) - .03, -6 + i * 12 / n(1, 6, 12) + .03, c.dark, { open: ['-y'] });
  const A0 = -.96, A1 = 1.15, q = n(4, 6, 10);
  k.both(s => { for (const z of [-4.5, -1.5, 1.5, 4.5]) { const top = z === 1.5 && s > 0 ? .5 : A1, pts = Array.from({ length: q + 1 }, (_, i) => [...HULL(A0 + (top - A0) * i / q), z]); k.loft(pts.map(([x, y], i) => { const a = A0 + (top - A0) * i / q, u = [Math.cos(a), Math.sin(a)], r = .34 - .12 * i / q; return [[x + u[0] * .16, y + u[1] * .16, z + .17], [x + u[0] * .16, y + u[1] * .16, z - .17], [x - u[0] * r, y - u[1] * r, z - .17], [x - u[0] * r, y - u[1] * r, z + .17]]; }), c.hull, { flip: false, crease: 30 }); }
    // Plating: one side nearly whole, the other mostly sold.
    const rows = s > 0 ? [[0, 4], [0, 3], [0, 3], [0, 1]] : [[0, 2], [1, 3], [0, 4], [0, 4]]; const p = (i, z) => { const a = A0 + (A1 - A0) * i / 6; return [Math.cos(a) * 6.4, 4.6 + Math.sin(a) * 5.8, z]; };
    for (let b = 0; b < 4; b++) for (let i = rows[b][0]; i < rows[b][1]; i++) { const z0 = [-6, -4.5, -1.5, 1.5][b] + .03, z1 = [-4.5, -1.5, 1.5, 4.5][b] - .03, f = [p(i, z1), p(i, z0), p(i + 1, z0), p(i + 1, z1)], a = A0 + (A1 - A0) * (i + .5) / 6, col = tone((b + i) % 5 === 2 ? c.second : (b * 3 + i) % 4 === 1 ? c.hullB : c.hull, .25); two(k, f, col, c.hullB, [-Math.cos(a) * .07, -Math.sin(a) * .07, 0], { crease: 30 }); for (const [x, y] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const v = m => [m[0] - Math.cos(a) * .07, m[1] - Math.sin(a) * .07, m[2]]; k.face([f[x], v(f[x]), v(f[y]), f[y]], c.trim); } }
    for (const a of [-.35, .62]) { const [x, y] = HULL(a); k.pipe([[x - .05, y, -6], [x - .05, y, 6]], .11, c.hullB, { n: n(4, 6, 8) }); } });
  k.pipe([[-4.4, 7.7, -1.5], [0, 7, -1.5], [4.4, 7.7, -1.5]], .03, c.dark, { n: 4 }); for (const x of [-2.2, .4, 2.4]) { k.box(x - .5, x + .5, 6.1, 7.15, -1.53, -1.47, tone(x > 0 && x < 1 ? c.second : c.cloth, .2)); } k.pipe([[0, 7, 4.5], [0, 5.4, 4.5]], .025, c.dark, { n: 4 }); k.pipe([[-5, 7.5, 4.5], [0, 7, 4.5], [5, 7.5, 4.5]], .03, c.dark, { n: 4 }); k.lathe('y', 0, 4.5, [[5, .22], [5.15, .26], [5.4, .08]], c.warm, { n: n(6, 8, 12), m: GLOW });
}

function foundry(k, c, t) {
  const { d, n, windows, lamp, tone, hatch } = t;
  // Foundry hall. The mouth faces +Z; the far wall is furnace.
  k.box(-8, -3, 0, 8, -6, 6, c.hull, { open: ['-y', '+y'] }); k.box(3, 8, 0, 8, -6, 6, c.hull, { open: ['-y', '+y'] }); k.box(-3, 3, 5.6, 8, -6, 6, c.hull, { open: ['-x', '+x', '+y'] }); k.box(-3, 3, 0, 5.6, -6, 1, c.hullB, { open: ['-x', '+x', '-y', '+y'] }); k.face(above(-3, 3, .01, 1, 6), c.deck); k.face([...front(-3, 3, 0, 5.6, -6)].reverse(), c.hullB);
  const m = n(6, 10, 16); k.face([[-2, .4, 1.03], [2, .4, 1.03], ...Array.from({ length: m + 1 }, (_, i) => { const a = Math.PI * i / m; return [Math.cos(a) * 2, 2.6 + Math.sin(a) * 1.9, 1.03]; })], c.dark); k.face([[-1.55, .7, 1.06], [1.55, .7, 1.06], ...Array.from({ length: m + 1 }, (_, i) => { const a = Math.PI * i / m; return [Math.cos(a) * 1.55, 2.5 + Math.sin(a) * 1.5, 1.06]; })], t.shade(c.warm, 1.1), { m: GLOW }); if (d) for (const x of [-.8, 0, .8]) k.box(x - .06, x + .06, .7, 3.9, 1.07, 1.16, c.dark, { open: ['-z', '-y'] });
  k.box(-1.3, 1.3, 0, .5, 1, 3, c.hullB, { cut: .05, open: ['-y'] }); k.box(-.45, .45, .5, .56, 1.1, 2.9, c.warm, { m: GLOW, open: ['-y'] });
  for (let i = 0; i < 4; i++) { const x = -8 + i * 4; k.loft([-6, 6].map(z => [[x, 8, z], [x + 4, 8, z], [x, 10.6, z]]), (r, j) => j === 1 ? c.hullB : c.hull, { crease: 15 }); windows([...right(x, 8.25, 10.2, -5.6, 5.6)].reverse(), n(3, 5, 7), 1, { lit: .8, frame: c.dark, deep: .05, mx: .06, my: .08, glow: c.warm }); }
  for (const x of [-7.9, -5.5, -3.1, 3.1, 5.5, 7.9]) k.box(x - .22, x + .22, 0, 8.15, 6, 6.3, c.hullB, { cut: .03, open: ['-y', '-z'] }); k.box(-8.1, 8.1, 7.6, 8.05, 5.9, 6.42, c.trim, { cut: .04 }); stripes(k, c, -2.9, 2.9, 5.75, 6.25, 6.02, n(6, 9, 14)); for (const x of [-6.7, 6.7]) for (const y of [1.2, 4.6]) t.pane(front(x - .8, x + .8, y, y + 2, 6), { border: .12, deep: .06, frame: c.trim, lit: y > 3 === x > 0 ? c.warm : null });
  for (const [x, h, r] of [[-5.4, 19, 1], [4.6, 16, .85]]) { k.lathe('y', x, -4.2, [[7.5, r * 1.25], [10.8, r * 1.15], [h - 1.2, r * .8], [h - 1.1, r * .95], [h, r * .95]], (i) => i >= 2 ? c.dark : c.hull, { n: n(8, 12, 20), crease: 40 }); k.lathe('y', x, -4.2, [[h - 4, r * .97], [h - 3.3, r * .94]], c.accent, { n: n(8, 12, 20), caps: [false, false] }); }
  k.both(s => { k.pipe([[8.3, .1, -2], [8.3, 5.4, -2], [7.6, 6.4, -2]], .3, c.trim, { n: n(6, 8, 12) }); k.box(8, 9.2, 0, 2.2, .6, 3.6, c.second, { cut: .08, open: ['-y', '-x'] }); if (d) for (const z of [1.3, 2.1, 2.9]) k.inset(right(9.2, .5, 1.8, z - .28, z + .28), .06, .05, c.dark, { frame: c.second }); }); for (const x of [-3.5, 3.5]) lamp(x - .2, x + .2, 5.1, 5.5, 6, 6.35, c.warm);
}

function crane(k, c, t) {
  const { d, n, pane, lamp } = t;
  // Tower crane, jib toward +Z. Older than three of the companies that own it.
  k.box(-2.2, 2.2, 0, .8, -2.2, 2.2, c.hullB, { cut: .08, open: ['-y'] }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(x - .16, x + .16, .8, 20, z - .16, z + .16, c.accent, { open: ['-y', '+y'] });
  const m = n(4, 7, 10); for (let i = 0; i < m; i++) { const y0 = .9 + i * 19 / m, y1 = .9 + (i + 1) * 19 / m; for (let s = 0; s < 4; s++) k.within(k.at(0, 0, 0, Math.PI / 2 * s), () => { k.pipe([[i % 2 ? -.95 : .95, y0, 1], [i % 2 ? .95 : -.95, y1, 1]], .07, c.accent, { n: n(3, 4, 6) }); if (d) k.pipe([[-.95, y1, 1], [.95, y1, 1]], .06, c.accent, { n: 4 }); }); }
  k.lathe('y', 0, 0, [[20, 1.7], [20.6, 1.7], [20.8, 1.3]], c.dark, { n: n(8, 12, 20) }); k.box(-1.3, 1.3, 20.7, 23.1, -2.1, 1.2, c.hull, { cut: .1 }); k.box(1.3, 2.9, 20.9, 23, -.6, 1.4, c.second, { cut: .12 }); pane(front(1.5, 2.75, 21.3, 22.7, 1.4), { border: .1, deep: .05, lit: c.warm }); pane(right(2.9, 21.3, 22.7, -.3, 1.2), { border: .1, deep: .05 });
  const J = (z, y) => [[-.7, y, z], [.7, y, z], [0, y + 1.3, z]]; for (let i = 0; i < 3; i++) k.pipe([J(1, 21.9)[i], J(18, 21.9)[i]], .11, c.accent, { n: n(4, 5, 7) }); const q = n(5, 9, 14); for (let i = 0; i < q; i++) { const a = 1 + i * 17 / q, b = 1 + (i + 1) * 17 / q; for (const s of [0, 1]) k.pipe([J(a, 21.9)[s], J((a + b) / 2, 21.9)[2], J(b, 21.9)[s]], .05, c.accent, { n: n(3, 4, 5) }); if (d) k.pipe([J(b, 21.9)[0], J(b, 21.9)[1]], .05, c.accent, { n: 4 }); }
  k.box(-.9, .9, 21.6, 22, -8, -2, c.hullB); k.box(-1.3, 1.3, 20.2, 22.9, -8.2, -5.6, c.dark, { cut: .1 }); k.loft([rect(.5, .5, 23.1, 0, -.4), rect(.14, .14, 27, 0, -.4)], c.hull, { flip: false }); k.pipe([[0, 26.8, -.3], [0, 23.2, 13]], .05, c.dark, { n: 4 }); k.pipe([[0, 26.8, -.5], [0, 22.9, -6.6]], .05, c.dark, { n: 4 });
  k.box(-.6, .6, 21.3, 21.8, 11.4, 12.6, c.hull, { cut: .05 }); for (const x of [-.25, .25]) k.pipe([[x, 21.3, 12], [x, 12, 12]], .035, c.dark, { n: 4 }); k.box(-.4, .4, 11.2, 12, 11.75, 12.25, c.accent, { cut: .06 }); k.box(-2.2, 2.2, 8.9, 9.1, 11, 13, c.hullB); k.pipe([[0, 11.2, 12], [-2, 9.1, 12]], .03, c.dark, { n: 3 }); k.pipe([[0, 11.2, 12], [2, 9.1, 12]], .03, c.dark, { n: 3 }); lamp(-.15, .15, 27, 27.3, -.55, -.25, c.port);
}

function row(k, c, t) {
  const { d, n, pane, archLine, lamp, tone, slab } = t;
  // Worker row: a slice of cargo hull, a front door, a number that used to be a registry.
  const arc = archLine(6, 3.4, 5.9, n(6, 9, 14)).reverse(), prof = [[-3, 0], [3, 0], ...arc]; k.loft([-4, 4].map(z => prof.map(([x, y]) => [x, y, z])), (r, i) => r < 0 || i < 2 ? c.hullB : i % 3 === 1 ? t.shade(c.hull, .8) : c.hull, { crease: 25 });
  for (const z of [-3.9, 0, 3.9]) for (let i = 0; i + 1 < arc.length; i++) { const o = ([x, y]) => [x * 1.02, y + .1], a = o(arc[i]), b = o(arc[i + 1]); k.face([[...a, z + .1], [...a, z - .1], [...b, z - .1], [...b, z + .1]], c.trim, { crease: 30 }); for (const s of [1, -1]) { const f = [[...a, z + s * .1], [...b, z + s * .1], [...arc[i + 1], z + s * .1], [...arc[i], z + s * .1]]; k.face(s > 0 ? f : f.reverse(), c.trim); } }
  slab(-1.9, -.5, .1, 2.45, 4, .12, c.second); k.box(-2.05, -.35, 0, .15, 4, 5, c.hullB, { open: ['-y', '-z'] }); lamp(-1.35, -1.05, 2.65, 2.85, 4, 4.2, c.warm); pane(front(.3, 2.3, 1, 2.5, 4), { border: .12, deep: .08, frame: c.trim, lit: c.warm }); pane(front(-.75, .75, 3.6, 4.8, 4), { border: .12, deep: .08, frame: c.trim }); if (d) { k.box(.2, 2.4, .7, .95, 4, 4.4, c.wood, { open: ['-z'] }); for (let i = 0; i < 4; i++) t.clump(.55 + i * .5, 1.02, 4.22, .2, i % 2 ? c.leaf : c.leafB, { rows: [3, 3, 4], sides: [5, 6, 8] }); } stripes(k, c, -2.6, 2.6, 2.95, 3.25, 4.025, n(5, 8, 12));
  k.face([[-2.3, 2.75, 5.5], [-.1, 2.75, 5.5], [-.1, 3, 4.03], [-2.3, 3, 4.03]], tone(c.cloth, .1)); k.face([[-2.3, 2.72, 5.5], [-.1, 2.72, 5.5], [-.1, 2.97, 4.03], [-2.3, 2.97, 4.03]].reverse(), c.cloth); for (const x of [-2.2, -.2]) k.pipe([[x, 0, 5.4], [x, 2.74, 5.4]], .04, c.trim, { n: 5 });
  k.lathe('y', 1.6, -1.8, [[4.8, .22], [7.2, .22], [7.25, .34], [7.5, .3]], c.dark, { n: n(6, 8, 12) }); k.within(p => [-p[0], p[1], -p[2]], () => { pane(front(-2, -.4, 1, 2.4, 4), { border: .12, deep: .06, frame: c.trim }); slab(.8, 2, .1, 2.3, 4, .1, c.hull); });
}

function dockArm(k, c, t) {
  const { d, n, lamp, hatch, pane } = t;
  // Dock arm, no ground: a truss spine, berths both sides, floodlights. Chains along Z.
  k.box(-1.2, 1.2, 3.2, 5.4, -6, 6, c.hullB, { cut: 0 }); k.both(() => { k.box(1.15, 1.5, 3, 3.5, -6, 6, c.hull); k.box(1.15, 1.5, 5.1, 5.6, -6, 6, c.hull); const m = n(3, 4, 6); for (let i = 0; i < m; i++) { const a = -6 + 12 * i / m, b = a + 12 / m; k.pipe([[1.36, 3.5, a + .1], [1.36, 5.1, (a + b) / 2], [1.36, 3.5, b - .1]], .1, c.trim, { n: n(4, 5, 7) }); if (d) pane(right(1.2, 3.8, 4.8, a + 12 / m * .32, a + 12 / m * .68), { border: .08, deep: .05, lit: i % 2 ? c.warm : null }); }
    // Berth: arm, collar, two jaws.
    k.box(1.4, 4.4, 3.7, 4.9, -1.1, 1.1, c.hull, { cut: .12 }); k.lathe('x', 4.3, 0, [[4.4, 1], [4.9, 1.3], [5.5, 1.3], [5.5, 1.05], [5.1, 1]], (i) => i === 1 ? c.accent : c.dark, { n: n(8, 12, 20), caps: [false, true] }); for (const z of [-2.1, 2.1]) { k.box(1.5, 3.4, 4, 4.6, z - .3, z + .3, c.hullB, { cut: .05, open: ['-x'] }); k.box(3.2, 5.9, 3.8, 4.8, z - .28, z + .28, c.hull, { cut: .1 }); k.box(5.6, 6, 3.5, 5.1, z - .35, z + .35, c.accent, { cut: .05 }); }
    for (const z of [-4.8, 4.8]) { k.pipe([[1.2, 5.5, z], [2, 7, z]], .07, c.trim, { n: 5 }); k.box(1.7, 2.5, 6.9, 7.4, z - .4, z + .4, c.dark, { cut: .05 }); k.face(right(2.51, 6.95, 7.35, z - .34, z + .34), c.pale, { m: GLOW }); } });
  k.pipe([[-.6, 2.95, -6], [-.6, 2.95, 6]], .2, c.second, { n: n(6, 8, 12) }); k.pipe([[.5, 2.9, -6], [.5, 2.9, 6]], .26, c.trim, { n: n(6, 8, 12) }); for (const z of [-3, 3]) { k.box(-.9, .9, 2.2, 3.2, z - .5, z + .5, c.hull, { cut: .08 }); lamp(-.2, .2, 2.05, 2.25, z - .2, z + .2, z > 0 ? c.cool : c.warm); } for (const z of [-3, 3]) { k.box(-.08, .08, 5.4, 8.6, z - 1.6, z + 1.6, c.pale, { cut: .02 }); if (d) for (let i = 1; i < 5; i++) k.both(() => k.box(.08, .12, 5.4 + i * .62, 5.46 + i * .62, z - 1.6, z + 1.6, c.trim, { open: ['-x'] })); } k.face(above(-1.1, 1.1, 5.41, -6, 6), c.deck);
}

function heap(k, c, t) {
  const { d, n, rock, rnd, tone, limb } = t;
  // The Good Pile. Everything in it works, or did this morning.
  rock(0, 0, 0, 4, 1.5, 3.3, c.deck, { rough: .2, strata: [c.deck, c.hullB], top: .42 });
  const tilt = (x, y, z, a, b) => p => { const [s, o, u, v] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)], q = [p[0] * v - p[1] * u, p[0] * u + p[1] * v, p[2]]; return [x + q[0] * o + q[2] * s, y + q[1], z - q[0] * s + q[2] * o]; };
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .7 + (i % 4) * .8, y = 1.72 - r * .4, w = .62 + (i * 7 % 5) * .2; k.within(tilt(Math.cos(a) * r, y, Math.sin(a) * r * .8, -a, -.3 - (i % 4) * .16), () => { k.box(-w, w, 0, .12, -w * .8, w * .8, [c.hull, c.second, c.hullB, c.accent][i % 4], { cut: d ? .03 : 0 }); if (d) k.box(-w * .7, w * .7, .12, .2, -.08, .08, c.trim, { open: ['-y'] }); }); }
  k.within(tilt(-1.7, 1.5, 1.3, .5, .6), () => { k.lathe('y', 0, 0, [[0, .4], [.5, .55], [1.5, 1], [1.5, .85], [.6, .4]], i => i > 2 ? c.dark : c.steel, { n: n(8, 12, 20), m: METAL, caps: [true, true] }); }); limb([[2.6, .2, 1.9], [3.2, 2.4, 1.2], [2.2, 4.3, .2], [.6, 4.9, -.4]], [.24, .22, .18, .1], c.hull, { sides: [4, 6, 8] }); limb([[-2.9, .1, -1.4], [-3.3, 2, -1], [-2.5, 3.5, -.3]], [.2, .18, .1], c.hull, { sides: [4, 6, 8] });
  k.within(tilt(.7, 2.1, .9, 1.9, 1.1), () => k.lathe('z', 0, .5, [[-.12, .95], [.12, .95]], c.trim, { n: n(8, 10, 16), m: METAL })); k.pipe([[0, 2.4, 0], [0, 4.3, 0]], .05, c.trim, { n: 5 }); k.box(.05, 1.15, 3.6, 4.2, -.02, .02, c.accent); for (let i = 0; i < n(0, 6, 12); i++) { const a = rnd() * 6.28, r = 3.2 + rnd() * 1; k.box(Math.cos(a) * r - .14, Math.cos(a) * r + .14, 0, .2, Math.sin(a) * r * .85 - .12, Math.sin(a) * r * .85 + .12, tone(c.trim, .3), { open: ['-y'] }); }
}

function tug(k, c, t) {
  const { d, n, pane, lamp, hatch, jets } = t;
  // Yard tug: all shoulders. Bow -Z. Scenery only.
  const ring = (z, w, y0, y1, e) => [[w - e, y0, z], [w, y0 + e, z], [w, y1 - e, z], [w - e, y1, z], [-w + e, y1, z], [-w, y1 - e, z], [-w, y0 + e, z], [-w + e, y0, z]];
  k.loft([ring(-4.6, 1.5, 1.5, 3.1, .3), ring(-3.8, 2.2, 1.2, 3.7, .5), ring(3.2, 2.4, 1.1, 3.9, .6), ring(4.6, 1.9, 1.4, 3.5, .5)], (r, i) => r === 0 ? c.hullB : i === 1 || i === 5 ? c.accent : c.hull, { crease: 25 });
  k.loft([ring(-3.2, 1.1, 3.5, 4.3, .2), ring(-2.4, 1.4, 3.5, 5.3, .35), ring(.2, 1.4, 3.5, 5.4, .35), ring(1.2, 1.2, 3.5, 4.5, .25)], c.hull, { crease: 25 }); k.face([[-.95, 4.34, -3.02].map((v, i) => i === 2 ? v - .02 : v), [-1.1, 5.0, -2.56], [1.1, 5.0, -2.56], [.95, 4.34, -3.04]], c.glass, { m: METAL }); k.both(() => pane(right(1.4, 4.2, 4.95, -2, -.2), { border: .08, deep: .05, lit: c.warm }));
  k.both(s => { k.lathe('z', 3.1, 2.4, [[-1, .55], [-.4, .95], [3.2, 1], [4.4, .8], [5.2, .95], [5.2, .8], [4.5, .6]], (i) => i >= 3 ? c.dark : i === 1 ? c.second : c.trim, { n: n(8, 12, 20), crease: 40, caps: [true, false] }); k.lathe('z', 3.1, 2.4, [[4.5, .62], [4.6, .55]], c.cool, { n: n(8, 12, 20), m: GLOW }); k.box(2.1, 2.6, 2, 2.9, .2, 2.6, c.hullB);
    // Clamp arms.
    k.box(1.5, 2.2, 1.7, 2.5, -6.6, -4, c.hullB, { cut: .1 }); k.box(1.2, 2.4, 1.5, 2.7, -7.3, -6.5, c.accent, { cut: .12 }); k.box(.55, 1.5, 1.8, 2.4, -7.9, -7.2, c.dark, { cut: .08 }); k.pipe([[1.9, 2.9, -3.9], [1.9, 2.6, -6.4]], .1, c.steel, { n: n(5, 7, 10), m: METAL });
    for (const z of [-2.8, 2.6]) { k.pipe([[1.5, 1.4, z], [2.1, .15, z]], .12, c.steel, { n: 6 }); k.box(1.7, 2.6, 0, .16, z - .45, z + .45, c.dark, { cut: .03, open: ['-y'] }); } lamp(1.1, 1.6, 5.4, 5.6, -1.8, -1.4, c.accent); lamp(2.38, 2.48, 3, 3.2, 2.4, 2.8, s > 0 ? c.starboard : c.port); });
  lamp(-.9, .9, 2.3, 2.55, -4.66, -4.6, c.pale); k.box(-.1, .1, 5.3, 6.6, -.4, -.2, c.trim); k.box(-.7, .7, 3.8, 4.5, 1.6, 3, c.second, { cut: .08 });
}

export const yard = { title: 'Shipyards', assets: {
  'yard-gantry': { title: 'Slipway gantry', category: 'building', use: 'Straddles a slip 20 m wide; travels along Z.', reach: 1.5, minCut: .05, range: 60,
    boxes: [...[-12.25, 9.9].flatMap(x => [-4.9, 3.1].map(z => [x, 0, z, x + 2.35, 6, z + 1.8])), [-13, 13.4, -2.4, 13, 17.2, 2.4]], openings: [{ along: 'z', x: [-9.7, 9.7], height: 6 }], sockets: { hook: [-3.4, 6, 0] }, build: gantry },
  'yard-hull-section': { title: 'Hull section', category: 'building', use: 'Ribs and half-sold plating; walk the keel along Z, chain every 12 m.', reach: 1.5, minCut: .05, range: 55, tile: { z: 12 },
    boxes: [[-2.6, 0, -6, 2.6, .2, 6], ...[-6.3, 3].map(x => [x, 0, -6, x + 3.3, 2.4, 6]), ...[-6.37, 5.5].map(x => [x, 2.4, -6, x + .87, 7, 6])], openings: [{ along: 'z', x: [-2.5, 2.5], height: 4.9 }], sockets: { bench: [-1.8, .2, -2], sleep: [1.8, .2, 3] }, build: hullSection },
  'yard-foundry': { title: 'Foundry hall', category: 'building', use: 'Furnace bay open on +Z, sawtooth roof.', reach: 1.5, minCut: .05, range: 60,
    boxes: [[-8, 0, -6, -3, 10.6, 6.4], [3, 0, -6, 8, 10.6, 6.4], [-3, 0, -6, 3, 10.6, 1.1], [-3, 5.6, 1, 3, 10.6, 6.4], [-1.3, 0, 1, 1.3, .56, 3], ...[-9.2, 8].map(x => [x, 0, .6, x + 1.2, 2.2, 3.6])], sockets: { furnace: [0, 0, 3.8], mouth: [0, 0, 7] }, build: foundry },
  'yard-crane': { title: 'Tower crane', category: 'building', use: 'Jib reaches 18 m toward +Z.', reach: 1.2, minCut: .05, range: 65,
    boxes: [[-2.2, 0, -2.2, 2.2, .8, 2.2], [-1.2, .8, -1.2, 1.2, 20, 1.2]], sockets: { load: [0, 8.9, 12] }, build: crane },
  'yard-row': { title: 'Worker row', category: 'building', use: 'House cut from a cargo hull, door on +Z; chain along X.', reach: 1.2, minCut: .05, range: 50, tile: { x: 6 },
    boxes: [[-3, 0, -4.15, 3, 5.9, 4.15], [-2.05, 0, 4, -.35, .15, 5]], sockets: { door: [-1.2, .15, 4.8] }, build: row },
  'yard-dock-arm': { title: 'Dock arm', category: 'building', use: 'Orbital berths either side of a truss; chain along Z. Has no ground.', reach: 1.3, minCut: .05, range: 75, tile: { z: 12 },
    boxes: [[-1.5, .1, -6, 1.5, 3.55, 6], ...[-6, 1.5].map(x => [x, .95, -2.5, x + 4.5, 3.55, 2.5])], sockets: { berthA: [6, 2.25, 0], berthB: [-6, 2.25, 0] }, build: (k, c, t) => k.within(p => [p[0], p[1] - 2.05, p[2]], () => dockArm(k, c, t)) },
  'yard-heap': { title: 'The good pile', category: 'building', use: 'Salvage heap, flagged as claimed.', reach: 1, minCut: .05, range: 40,
    boxes: [[-3.4, 0, -2.8, 3.4, 1.6, 2.8], [-2, 1.6, -1.6, 2, 2.8, 1.6]], sockets: { pick: [0, 0, 4.4] }, build: heap },
  'yard-tug': { title: 'Yard tug', category: 'spacecraft', facing: '-Z', use: 'Clamp-armed tug on its legs. Scenery, no flight data.', reach: 1.2, minCut: .04, range: 60,
    boxes: [[-2.6, 0, -4.6, 2.6, 5.5, 4.6], ...[-4.1, 2.1].map(x => [x, 1.4, -1, x + 2, 3.4, 5.2]), ...[-2.4, .55].map(x => [x, 1.4, -7.9, x + 1.85, 2.8, -4])], sockets: { hatch: [3.4, 0, -2] }, build: tug },
} };
