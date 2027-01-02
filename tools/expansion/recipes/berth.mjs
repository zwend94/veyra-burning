// Berth kit: pale panel, graphite, harbour teal, amber where people wait. Orbital
// docks for Commonlock, Dovetail, Tamsel Yards and Wrack; anywhere with a window
// onto ships. Nothing here has ground under it: the deck is the floor.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const rect = (w, d, y, x = 0, z = 0) => [[x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x - w, y, z + d]];
// A deck slab, 30 cm, with a tone change between plates.
function deck(k, c, t, x0, x1, z0, z1, nx, nz) {
  k.box(x0, x1, 0, .3, z0, z1, c.hullB); const q = t.n(1, 2, 2), U = nx * q, V = nz * q;
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const w = (x1 - x0) / U, e = (z1 - z0) / V; k.face(above(x0 + i * w + .03, x0 + (i + 1) * w - .03, .305, z0 + j * e + .03, z0 + (j + 1) * e - .03), t.shade(c.deck, (i + j) % 2 ? 1 : .82)); }
}

function concourse(k, c, t) {
  const { d, n, lamp, pane } = t;
  // Concourse bay, 12 m wide, 6 m along Z. Shutters on -X, the harbour on +X.
  deck(k, c, t, -6, 6, -3, 3, 4, 2); k.box(-1.1, 1.1, .3, .315, -3, 3, c.second, { open: ['-y'] });
  k.box(-6, -5, .3, 5, -3, 3, c.hull, { open: ['-y'] }); k.box(-5, -4.85, .3, .7, -3, 3, c.hullB, { open: ['-x', '-y'] });
  for (const z of [-1.5, 1.5]) { k.face([...right(-4.985, .9, 3.2, z - 1.15, z + 1.15)], z < 0 ? t.shade(c.warm, .9) : c.dark, z < 0 ? { m: GLOW } : {}); k.box(-5, -4.35, .85, 1, z - 1.2, z + 1.2, c.trim, { cut: .03, open: ['-x'] }); for (let i = 0; i < n(2, 4, 7); i++) { const y = z < 0 ? 2.9 + i * .28 / n(1, 2, 3.5) : 1.1 + i * 2 / n(2, 4, 7); k.box(-4.985, -4.94, y, y + .05, z - 1.15, z + 1.15, c.hullB, { open: ['-x'] }); } k.box(-5, -4.1, 3.3, 3.45, z - 1.3, z + 1.3, z < 0 ? c.accent : c.second, { cut: .03, open: ['-x'] }); }
  // Window wall: sill, mullions, and nothing but harbour between them.
  k.box(5.3, 6, .3, 1.1, -3, 3, c.hull, { cut: .04, open: ['-y'] }); k.box(5.05, 5.3, .7, .85, -3, 3, c.trim, { open: ['+x'] }); for (const z of [-2.85, 0, 2.85]) k.loft([rect(.16, .15, 1.1, 5.7, z), rect(.14, .15, 3.6, 5.55, z), rect(.14, .15, 5, 4.9, z)], c.hullB, { flip: false }); k.box(5.5, 5.72, 3.1, 3.2, -3, 3, c.hullB);
  // Roof, ribbed, with the light strip that says which way the lifts are.
  k.loft([-3, 3].map(z => [[-6, 5, z], [5.4, 5, z], [4.4, 5.9, z], [-5.2, 5.9, z]]), (r, i) => i === 0 ? c.hullB : c.hull, { crease: 15 }); k.box(-.25, .25, 4.92, 5, -3, 3, c.warm, { m: GLOW, open: ['+y'] }); for (const z of [-1.9, 1.9]) k.box(-4.9, 4.8, 4.72, 5, z - .14, z + .14, c.trim, { open: ['+y'] }); for (const x of [-3, 3]) k.pipe([[x, 4.8, -3], [x, 4.8, 3]], .09, c.second, { n: n(4, 6, 9) });
  k.box(2.6, 3.4, .3, .75, -1.4, 1.4, c.second, { cut: .06, open: ['-y'] }); k.box(2.95, 3.05, .75, 1.25, -1.35, 1.35, c.trim, { cut: .02 });
}

function junction(k, c, t) {
  const { d, n, lamp, all4 } = t;
  // Crossing, 12 m square, open all four ways under a round skylight.
  deck(k, c, t, -6, 6, -6, 6, 4, 4); all4(i => { k.box(3.4, 6, .3, 5, 3.4, 6, c.hull, { open: ['-y'] }); k.box(3.3, 6, .3, .8, 3.3, 6, c.hullB, { open: ['-y', '+x', '+z'] }); k.box(3.36, 3.4, 1.6, 3.4, 3.9, 5.5, i % 2 ? c.cool : c.warm, { m: GLOW, open: ['+x'] }); k.box(3.3, 3.4, 1.5, 1.6, 3.8, 5.6, c.trim, { open: ['+x'] }); k.box(3.3, 3.4, 3.4, 3.5, 3.8, 5.6, c.trim, { open: ['+x'] }); k.box(-3.4, 3.4, 4.4, 5, 5.5, 6, c.accent, { cut: .03, open: ['-x', '+x', '+y'] }); });
  const m = n(8, 16, 24), P = (i, r, y) => { const a = Math.PI * 2 * i / m; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, E = i => { const a = Math.PI * 2 * i / m, s = 6 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return [Math.cos(a) * s, 0, Math.sin(a) * s]; };
  for (let i = 0; i < m; i++) { const a = E(i), b = E(i + 1), up = y => q => [q[0], y, q[2]]; k.face([up(5)(a), up(5)(b), P(i + 1, 3, 5), P(i, 3, 5)], c.hullB, { crease: 10 }); k.face([P(i, 3, 5.5), P(i + 1, 3, 5.5), up(5.5)(b), up(5.5)(a)], c.hull, { crease: 10 }); k.face([up(5)(b), up(5)(a), up(5.5)(a), up(5.5)(b)], c.trim, { crease: 10 }); k.face([P(i, 3, 5), P(i + 1, 3, 5), P(i + 1, 3, 5.5), P(i, 3, 5.5)], c.trim, { crease: 60 }); }
  for (let i = 0; i < 8; i++) { const a = Math.PI / 4 * i; k.pipe([[Math.cos(a) * 3.05, 5.45, Math.sin(a) * 3.05], [Math.cos(a) * 1.9, 6.4, Math.sin(a) * 1.9], [0, 6.8, 0]], .08, c.hullB, { n: n(4, 5, 7) }); } k.lathe('y', 0, 0, [[6.6, .3], [6.9, .42], [7, .2]], c.trim, { n: n(6, 10, 16) });
  // Departures: four boards that agree with each other most days.
  k.lathe('y', 0, 0, [[.3, 1.1], [.45, 1.1], [.5, .3], [2.3, .24]], c.trim, { n: n(8, 12, 20) }); for (let i = 0; i < 4; i++) k.within(k.at(0, 0, 0, Math.PI / 2 * i), () => { k.box(-.85, .85, 2.3, 3.4, .5, .66, c.dark, { cut: .03 }); for (let j = 0; j < n(2, 4, 6); j++) { const y = 2.42 + j * .9 / n(2, 4, 6); k.face(front(-.72, .1 + (j * 3 % 4) * .18, y, y + .5 / n(2, 4, 6), .665), j === 1 ? c.warm : c.cool, { m: GLOW }); } }); k.face(above(-.66, .66, 3.401, -.66, .66), c.dark); k.face(below(-.66, .66, 2.299, -.66, .66), c.dark);
}

function gate(k, c, t) {
  const { d, n, lamp } = t, m = n(10, 16, 28);
  // Docking gate: the last eight metres. The ship is on the far side of the ring, at -Z.
  deck(k, c, t, -3, 3, -4, 4, 2, 3); k.both(s => { k.loft([[[3, .3, 4], [2.4, .3, 4], [2.4, 3.6, 4], [3, 4, 4]], [[3, .3, -3.3], [2, .3, -3.3], [2, 3.2, -3.3], [3, 4, -3.3]]], c.hull, { crease: 15 }); k.face([[2.37, 1.2, 3.4], [2.05, 1.2, -2.6], [2.05, 1.45, -2.6], [2.37, 1.45, 3.4]].reverse(), s > 0 ? c.cool : c.warm, { m: GLOW }); if (d) for (const z of [-1.5, 1.5]) k.box(2.3 + z * .05, 2.6, .3, 3.5, z - .12, z + .12, c.trim, { open: ['-y', '+x'] }); });
  k.loft([[[3, 4, 4], [2.4, 3.6, 4], [-2.4, 3.6, 4], [-3, 4, 4]], [[3, 4, -3.3], [2, 3.2, -3.3], [-2, 3.2, -3.3], [-3, 4, -3.3]]], c.hullB, { crease: 15 }); k.box(-1.5, 1.5, 3.3, 3.5, -2.2, 3, c.warm, { m: GLOW, open: ['+y'] });
  // Bulkhead: closes the end of whatever it is bolted to.
  k.both(() => { k.box(3, 6, 0, 4, 3.55, 4, c.hull, { open: ['-x', '+y'] }); k.box(3.4, 5.6, .9, 2.9, 3.97, 4.06, c.second, { cut: .03, open: ['-z'] }); }); k.box(-6, 6, 4, 5.95, 3.55, 4, c.hull, { cut: .06 }); k.box(-5.6, 5.6, 4.3, 4.6, 3.97, 4.06, c.accent, { cut: .03, open: ['-z'] });
  // Collar.
  const R = (r, y, z) => Array.from({ length: m }, (_, i) => { const a = Math.PI * 2 * (i + .5) / m; return [Math.cos(a) * r, 1.95 + Math.sin(a) * r, z]; }).map(p => [p[0], Math.max(0, p[1]), p[2]]), ring = [[-3.1, 1.75], [-3.1, 2.5], [-3.5, 2.7], [-4.4, 2.7], [-4.6, 2.4], [-4.6, 1.75], [-3.1, 1.75]]; for (let j = 0; j + 1 < ring.length; j++) { const a = R(ring[j][1], 0, ring[j][0]), b = R(ring[j + 1][1], 0, ring[j + 1][0]); for (let i = 0; i < m; i++) { const q = (i + 1) % m; if (a[i][1] + a[q][1] + b[i][1] + b[q][1] < .01) continue; k.face([a[i], a[q], b[q], b[i]].reverse(), j === 2 ? (i >> 1) % 2 ? c.accent : c.dark : j > 3 ? c.trim : c.hull, { crease: 30 }); } }
  k.both(() => { k.box(1.75, 2.4, .3, 3.3, -3.35, -3.1, c.hullB); k.box(1.2, 1.9, .3, 2.9, -3.9, -3.7, c.second, { cut: .04 }); }); k.box(-1.9, 1.9, 0, .3, -4.6, -4, c.trim); k.box(1.4, 1.75, 1.2, 1.75, 4, 4.1, c.dark, { cut: .03 }); k.face(front(1.46, 1.69, 1.3, 1.65, 4.105), c.cool, { m: GLOW });
}

function hangar(k, c, t) {
  const { d, n, lamp, windows } = t;
  // Hangar bay, 24 by 16, open to space on +Z. The line on the deck is the law.
  deck(k, c, t, -12, 12, -8, 8, 6, 4); k.box(-12, 12, .31, .32, 6.9, 7.3, c.accent, { open: ['-y'] }); for (const x of [-6, 6]) { k.lathe('y', x, 0, [[.31, 3.2], [.32, 3.2], [.32, 2.85], [.31, 2.85]], c.trim, { n: n(12, 20, 36), caps: [false, false] }); k.box(x - .12, x + .12, .31, .32, -2, 2, c.trim, { open: ['-y'] }); }
  k.box(-12, 12, 3.4, 8, -8, -7, c.hull); for (const [a, b] of [[-12, -1.3], [1.3, 12]]) k.box(a, b, .3, 3.4, -8, -7, c.hull, { open: ['-y', '+y'] }); k.both(s => { k.box(11, 12, .3, 8, -7, 8, c.hull, { open: ['-y', '-z'] }); k.box(10.4, 11, .3, 1.2, -6, 6, c.hullB, { cut: .06, open: ['-y', '+x'] }); for (const z of [-4.5, 0, 4.5]) { k.loft([rect(.5, .35, .3, 10.8, z), rect(.3, .35, 6, 10.9, z), rect(.9, .35, 8, 10.2, z)], c.hullB, { flip: false, crease: 15 }); k.box(10.94, 11, 3, 3.5, z + 1, z + 3, s > 0 ? c.cool : c.warm, { m: GLOW, open: ['+x'] }); } k.box(10.6, 12.2, 0, 8.6, 7.5, 8.3, c.accent, { cut: .1 }); k.box(10.9, 11.6, 3.5, 5, 8.3, 8.36, c.cool, { m: GLOW, open: ['-z'] }); });
  k.box(-12, 12, 8, 9, -8, 8, c.hullB); k.box(-12.2, 12.2, 7.7, 9.3, 7.5, 8.3, c.accent, { cut: .1 }); for (const z of [-4.5, 0, 4.5]) k.box(-10, 10, 7.5, 8, z - .3, z + .3, c.trim, { open: ['+y'] }); for (const x of [-5, 5]) k.box(x - .3, x + .3, 7.85, 8, -6.5, 6.5, c.pale, { m: GLOW, open: ['+y'] });
  windows(front(-9, 9, 4.2, 6.6, -7), n(4, 7, 9), 1, { lit: .7, frame: c.trim, deep: .06, mx: .06 }); for (const x of [-8, 0, 8]) { if (x) k.box(x - 1.3, x + 1.3, .3, 3.4, -7, -6.9, c.second, { open: ['-z', '-y'] }); else for (const e of [-1.4, 1.4]) k.box(e - .14, e + .14, .3, 3.4, -7.05, -6.8, c.trim, { open: ['-y'] }); k.box(x - 1.45, x + 1.45, 3.4, 3.6, -7, -6.8, c.trim, { open: ['-z'] }); lamp(x - .2, x + .2, 3.75, 3.95, -7, -6.8, c.warm); } k.pipe([[-10, 7.3, 2.2], [10, 7.3, 2.2]], .16, c.steel, { n: n(5, 7, 10), m: METAL }); k.box(2.4, 3.6, 6.6, 7.3, 1.7, 2.7, c.accent, { cut: .06 }); k.pipe([[3, 6.6, 2.2], [3, 4.9, 2.2]], .05, c.dark, { n: 4 });
}

function ring(k, c, t) {
  const { d, n } = t, R = 44, m = n(6, 10, 18), P = (i, r, y) => { const a = Math.PI / 2 * i / m; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  // A quarter of the ring; four turns make the station. Home to eleven thousand.
  const sec = [[-4, 1.5], [-2.5, 0], [2.5, 0], [4, 1.5], [4, 6.5], [2.5, 8], [-2.5, 8], [-4, 6.5]], col = [c.hullB, c.hullB, c.hull, c.second, c.hull, c.hull, c.hull, c.trim];
  for (let i = 0; i < m; i++) for (let j = 0; j < 8; j++) { const [r0, y0] = sec[j], [r1, y1] = sec[(j + 1) % 8]; k.face([P(i, R + r0, y0), P(i + 1, R + r0, y0), P(i + 1, R + r1, y1), P(i, R + r1, y1)].reverse(), t.shade(col[j], i % 2 ? 1 : .93), { crease: 20 }); }
  for (const [i, flip] of [[0, true], [m, false]]) { const f = sec.map(([r, y]) => P(i, R + r, y)); k.face(flip ? f.reverse() : f, c.dark); }
  // Windows, both faces: lit by household, not by plan.
  const q = n(12, 26, 44); for (let i = 0; i < q; i++) for (const y of n([2.6, 4.6], [2.4, 4, 5.2], [2.2, 3.4, 4.5, 5.5])) { const a = Math.PI / 2 * (i + .2) / q, b = Math.PI / 2 * (i + .8) / q, lit = (i * 7 + Math.round(y * 10)) % 5 < 3; const inner = Math.cos(Math.PI / 4 / m), g = (ang, r) => { const seg = Math.PI / 2 / m, mid = (Math.floor(ang / seg) + .5) * seg, s = r * inner / Math.cos(ang - mid); return [Math.cos(ang) * s, Math.sin(ang) * s]; }; if (Math.floor(a / (Math.PI / 2 / m)) !== Math.floor(b / (Math.PI / 2 / m))) continue; const [A, B] = [g(a, R + 4.03), g(b, R + 4.03)], [C, D] = [g(a, R - 4.03), g(b, R - 4.03)]; k.face([[A[0], y, A[1]], [A[0], y + .7, A[1]], [B[0], y + .7, B[1]], [B[0], y, B[1]]], lit ? c.warm : c.glass, { m: lit ? GLOW : METAL }); k.face([[D[0], y, D[1]], [D[0], y + .7, D[1]], [C[0], y + .7, C[1]], [C[0], y, C[1]]], lit ? c.glass : c.cool, { m: lit ? METAL : GLOW }); }
  // Spoke to the hub, and a berth on the rim.
  const u = [Math.SQRT1_2, Math.SQRT1_2]; k.pipe([[u[0] * 7, 4, u[1] * 7], [u[0] * 40.2, 4, u[1] * 40.2]], 1.3, c.hull, { n: n(6, 8, 14) }); for (const r of [14, 24, 34]) k.pipe([[u[0] * (r - .6), 4, u[1] * (r - .6)], [u[0] * (r + .6), 4, u[1] * (r + .6)]], 1.75, c.accent, { n: n(6, 8, 14) }); k.pipe([[u[0] * 47.5, 4, u[1] * 47.5], [u[0] * 52, 4, u[1] * 52]], 1.7, c.trim, { n: n(6, 8, 14) }); k.pipe([[u[0] * 51.6, 4, u[1] * 51.6], [u[0] * 52.8, 4, u[1] * 52.8]], 2.3, c.accent, { n: n(6, 8, 14) });
  k.within(k.at(0, 0, 0, 0), () => k.lathe('y', 0, 0, [[0, 2], [1, 7.4], [7, 7.4], [8, 5], [8, .01]], i => i === 1 ? c.second : c.hullB, { n: n(8, 12, 20), caps: [true, false] }));
}

function spire(k, c, t) {
  const { d, n, windows } = t, s = n(8, 12, 20);
  // Traffic spire. Whoever sits at the top has never raised their voice.
  k.lathe('y', 0, 0, [[0, 4.5], [1, 4.5], [2.4, 2.6], [17, 1.9], [18, 2.2], [20, 5.2], [20.6, 5.4]], (i) => [c.trim, c.hullB, c.hull, c.accent, c.hullB, c.trim][i], { n: s, crease: 25, caps: [true, false] }); k.lathe('y', 0, 0, [[20.6, 5.3], [23, 4.7]], t.shade(c.cool, .75), { n: s, m: GLOW, caps: [false, false] }); for (let i = 0; i < s; i += d ? 2 : 1) { const a = Math.PI * 2 * i / s; k.pipe([[Math.cos(a) * 5.36, 20.5, Math.sin(a) * 5.36], [Math.cos(a) * 4.76, 23.1, Math.sin(a) * 4.76]], .1, c.hullB, { n: 4 }); }
  k.lathe('y', 0, 0, [[23, 5], [23.5, 5.2], [24.4, 3.4], [25, 1.2], [25.2, .5]], i => i === 1 ? c.hull : c.hullB, { n: s, crease: 25 }); k.pipe([[0, 25, 0], [0, 33, 0]], .14, c.trim, { n: 6 }); for (const [y, r] of [[27, 1.5], [29, 1], [31, .6]]) k.lathe('y', 0, 0, [[y, r], [y + .12, r]], c.trim, { n: n(6, 10, 16) }); k.lathe('y', 0, 0, [[32.8, .1], [33.1, .25], [33.5, .05]], c.port, { n: 6, m: GLOW });
  for (let i = 0; i < 4; i++) k.within(k.at(0, 0, 0, Math.PI / 2 * i), () => { for (const y of n([6, 12], [5, 8, 11, 14], [4.5, 6.5, 8.5, 10.5, 12.5, 14.5])) k.box(-.5, .5, y, y + .6, 2 - y * .035, 2.72 - y * .046, (y + i) % 2 < 1 ? c.warm : c.cool, { m: GLOW, open: ['-z'] }); k.loft([rect(.3, .8, 1, 0, 4.1), rect(.2, .3, 9, 0, 2.5)], c.trim, { flip: false }); });
}

function tanks(k, c, t) {
  const { d, n, hatch } = t, s = n(8, 12, 20);
  // Fuel rack. Three full, one that everybody agrees is full.
  for (const [x, z, col] of [[-2.3, -2.3, c.hull], [2.3, -2.3, c.hull], [-2.3, 2.3, c.hull], [2.3, 2.3, c.second]]) { k.lathe('y', x, z, [[.9, .4], [1.3, 1.5], [2.1, 2], [8.9, 2], [9.7, 1.5], [10.1, .4]], i => i === 2 ? col : t.shade(col, .88), { n: s, crease: 45 }); for (const y of [3, 5.5, 8]) k.lathe('y', x, z, [[y - .18, 2.06], [y + .18, 2.06]], y === 5.5 ? c.accent : c.trim, { n: s, caps: [true, true] }); k.pipe([[x, 10, z], [x, 10.8, z], [x * .3, 11.2, z * .3]], .2, c.steel, { n: n(5, 7, 10), m: METAL }); }
  for (const x of [-4.5, 4.5]) for (const z of [-4.5, 4.5]) k.box(x - .22, x + .22, 0, 11, z - .22, z + .22, c.hullB); for (const y of [.3, 5.3, 10.6]) for (let i = 0; i < 4; i++) k.within(k.at(0, 0, 0, Math.PI / 2 * i), () => { k.box(-4.3, 4.3, y, y + .35, 4.3, 4.65, c.hullB, { open: ['-x', '+x'] }); if (d && y < 10) k.pipe([[-4.3, y + .3, 4.48], [4.3, y + 5, 4.48]], .1, c.trim, { n: n(4, 5, 7) }); }); k.box(-1, 1, 0, 11.5, -1, 1, c.trim, { cut: .1 }); k.box(-4.5, 4.5, 0, .3, -4.5, 4.5, c.deck); k.lathe('y', 0, 0, [[11.5, .7], [12.2, .7], [12.4, .5]], c.accent, { n: n(6, 10, 16) });
}

function array(k, c, t) {
  const { d, n } = t;
  // Sun wings on a mast. They turn together, twice a day, and the lights dip.
  k.box(-.6, .6, 0, 3, -.6, .6, c.hullB, { cut: .1 }); k.lathe('y', 0, 0, [[2.8, .9], [3.6, .9], [3.8, .5]], c.accent, { n: n(6, 10, 16) }); k.pipe([[0, 3, 0], [0, 7, 0]], .35, c.trim, { n: n(6, 8, 12) }); k.pipe([[-15, 7, 0], [15, 7, 0]], .25, c.trim, { n: n(5, 7, 10) }); k.box(-1, 1, 6.2, 7.8, -.8, .8, c.hull, { cut: .12 });
  k.both(() => { for (const x of [1.8, 6.3, 10.8]) { k.box(x, x + 4, 6.96, 7.06, -4, 4, c.hullB); const m = n(2, 4, 6); for (let i = 0; i < m; i++) for (let j = 0; j < n(2, 4, 4); j++) { const e = 7.8 / m, w = 3.8 / n(2, 4, 4); k.face(above(x + .1 + j * w + .05, x + .1 + (j + 1) * w - .05, 7.065, -3.9 + i * e + .05, -3.9 + (i + 1) * e - .05), (i + j) % 3 ? 0x24405e : 0x2e5276, { m: METAL }); } } });
}

function customs(k, c, t) {
  const { d, n } = t;
  // Customs: an arch that hums and a desk where nobody is in a hurry.
  k.both(s => { k.box(1.1, 1.6, 0, 2.5, -.45, .45, c.hull, { cut: .06, open: ['-y'] }); k.box(1.06, 1.1, .3, 2.2, -.08, .08, s > 0 ? c.cool : c.warm, { m: GLOW, open: ['+x'] }); }); k.box(-1.6, 1.6, 2.5, 2.95, -.45, .45, c.accent, { cut: .06 }); k.face(front(-1, 1, 2.6, 2.85, .455), c.cool, { m: GLOW }); k.box(-1.1, 1.1, 0, .06, -.6, .6, c.second, { open: ['-y'] });
  k.box(2.2, 4.8, 0, 1, -.5, .4, c.hullB, { cut: .05, open: ['-y'] }); k.box(2.1, 4.9, 1, 1.1, -.6, .5, c.trim, { cut: .03 }); k.within(k.at(3, 1.1, -.15, .2), () => { k.box(-.3, .3, .12, .5, -.03, .03, c.dark, { cut: .01 }); k.face(front(-.26, .26, .16, .46, .034), c.cool, { m: GLOW }); k.box(-.05, .05, 0, .14, -.03, .03, c.dark); }); k.box(4.1, 4.5, 1.1, 1.22, -.3, .1, c.wood, { cut: .02 }); k.lathe('y', 3.7, .15, [[1.1, .05], [1.22, .05]], c.accent, { n: n(5, 8, 12) });
  k.box(2.3, 4.7, .0, .5, -2.2, -1.6, c.second, { cut: .06, open: ['-y'] }); k.box(2.3, 4.7, .5, 1.1, -2.2, -2, c.second, { cut: .05 }); for (const x of [-2, 5.1]) for (const z of [1.6, -1.6]) { k.lathe('y', x, z, [[0, .18], [.05, .18], [.08, .04], [.95, .04], [1, .08]], c.trim, { n: n(5, 8, 12) }); } for (const x of [-2, 5.1]) k.pipe([[x, .9, -1.6], [x, .7, 0], [x, .9, 1.6]], .03, c.accent, { n: n(3, 4, 6) });
}

export const berth = { title: 'Orbital docks', assets: {
  'berth-concourse': { title: 'Concourse bay', category: 'building', use: 'Deck with shutters one side and the harbour window the other; chain along Z every 6 m.', reach: 1, minCut: .03, range: 34, tile: { z: 6 },
    boxes: [[-6, 0, -3, 6, .3, 3], [-6, .3, -3, -4.85, 5, 3], [5.05, .3, -3, 6, 5, 3], [2.6, .3, -1.4, 3.4, 1.25, 1.4], [-6, 5, -3, 5.4, 5.9, 3]], openings: [{ along: 'z', x: [-4, 2.5], height: 4.6 }], sockets: { shutter: [-3.9, .3, -1.5], seat: [3, .75, 0], window: [4.4, .3, 0] }, build: concourse },
  'berth-junction': { title: 'Junction', category: 'building', use: 'Twelve-metre crossing open four ways, departures board in the middle.', reach: 1.2, minCut: .04, range: 42, tile: { x: 12, z: 12 },
    boxes: [[-6, 0, -6, 6, .3, 6], ...[-6, 3.3].flatMap(x => [-6, 3.3].map(z => [x, .3, z, x + 2.7, 5, z + 2.7])), [-.85, .3, -.85, .85, 3.4, .85], ...[[-6, 5, -6, 6, 5.5, -3], [-6, 5, 3, 6, 5.5, 6], [-6, 5, -3, -3, 5.5, 3], [3, 5, -3, 6, 5.5, 3]]], openings: [{ along: 'z', x: [1, 3.2], height: 4 }, { along: 'x', z: [1, 3.2], height: 4 }], sockets: { board: [0, .3, 2] }, build: junction },
  'berth-gate': { title: 'Docking gate', category: 'building', use: 'Corridor to a docking collar, with the bulkhead that closes a concourse; the ship lies at -Z.', reach: 1, minCut: .03, range: 34,
    boxes: [[-3, 0, -4.6, 3, .3, 4], ...[-3, 2].map(x => [x, .3, -3.3, x + 1, 4, 4]), ...[-2.7, 1.2].map(x => [x, .3, -4.6, x + 1.5, 4.3, -3.1]), [-3, 3.6, -3.3, 3, 4, 4], [-6, 0, 3.55, -2.4, 4, 4], [2.4, 0, 3.55, 6, 4, 4], [-6, 4, 3.55, 6, 5.95, 4]], openings: [{ along: 'z', x: [-1.15, 1.15], height: 3 }], sockets: { ship: [0, .3, -4.6], waiting: [0, .3, 2] }, build: gate },
  'berth-hangar': { title: 'Hangar bay', category: 'building', use: 'Two pads, open to space on +Z, one way in through the back wall.', reach: 1.5, minCut: .05, range: 60,
    boxes: [[-12, 0, -8, 12, .3, 8], [-12, .3, -8, -1.25, 9, -6.8], [1.25, .3, -8, 12, 9, -6.8], [-1.25, 3.4, -8, 1.25, 9, -6.8], ...[-12.1, 10.4].map(x => [x, .3, -7, x + 1.7, 9, 8.2]), [-12, 7.5, -7, 12, 9, 8.2]], openings: [{ along: 'z', x: [-1.15, 1.15], height: 3.3 }], sockets: { padA: [-6, .3, 0], padB: [6, .3, 0], door: [0, .3, -6] }, build: hangar },
  'berth-ring': { title: 'Station ring, a quarter', category: 'building', use: 'Habitation ring, 44 m radius about its origin; four quarter turns close it.', reach: 2, minCut: .08, range: 130,
    boxes: [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 2 * (i + .5) / 6, x = Math.cos(a) * 44, z = Math.sin(a) * 44; return [Math.max(0, x - 6), 0, Math.max(0, z - 6), x + 4.1, 8, z + 4.1]; }).concat([[0, 0, 0, 7.4, 8, 7.4]]), build: ring },
  'berth-spire': { title: 'Traffic spire', category: 'building', use: 'Control tower, 33 m; stands on a hull or hangs free.', reach: 1.5, minCut: .05, range: 75,
    boxes: [[-4.5, 0, -4.5, 4.5, 1.2, 4.5], [-2.7, 1.2, -2.7, 2.7, 18, 2.7], [-5.3, 18, -5.3, 5.3, 25, 5.3]], build: spire },
  'berth-tanks': { title: 'Fuel rack', category: 'building', use: 'Four tanks in a frame.', reach: 1.2, minCut: .05, range: 50,
    boxes: [[-4.72, 0, -4.72, 4.72, 11, 4.72]], sockets: { valve: [0, 0, 5.4] }, build: tanks },
  'berth-array': { title: 'Sun wings', category: 'building', use: 'Panel wings 30 m across on a mast.', reach: 1, minCut: .04, range: 60,
    boxes: [[-.9, 0, -.9, .9, 6.2, .9], [-15, 6.2, -4, 15, 7.8, 4]], build: array },
  'berth-customs': { title: 'Customs arch and desk', category: 'interior', use: 'Walk-through arch, desk and bench; faces +Z.', reach: .6, minCut: .02, range: 20,
    boxes: [...[-1.6, 1.1].map(x => [x, 0, -.45, x + .5, 2.5, .45]), [-1.6, 2.5, -.45, 1.6, 2.95, .45], [2.1, 0, -.6, 4.9, 1.1, .5], [2.3, 0, -2.2, 4.7, 1.1, -1.6]], openings: [{ along: 'z', x: [-1.05, 1.05], height: 2.45 }], sockets: { officer: [3.4, 0, -1.1], traveller: [3.4, 0, 1.2] }, build: customs },
} };
