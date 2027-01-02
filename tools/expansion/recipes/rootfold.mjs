// Forest ruin kit: wet stone, roots that have taken over the lintels, huts on
// stilts and fibre that leans toward a voice. For Longwick, Broken Moor,
// Briarhame, Hale Moor and Olt Fen. Nobody here explains what the trees hear.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const rect = (w, d, y, x = 0, z = 0) => [[x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x - w, y, z + d]];
// Glow pods in a hanging string: warm, like everything that is safe to follow.
const pods = (k, c, t, x, y, z, length, count) => { k.pipe([[x, y, z], [x, y - length, z]], .018, c.bark, { n: 4, m: 0 }); for (let i = 0; i < count; i++) { const q = y - length * (i + 1) / count, r = .1 + t.rnd() * .05; k.lathe('y', x, z, [[q - r, r * .3], [q, r], [q + r, r * .25]], c.warm, { n: t.n(4, 6, 9), m: GLOW }); } };

function rootArch(k, c, t) {
  const { d, n, limb, rock, tone, clump, rnd } = t;
  // Two old piers, and the tree that decided they were one thing. 5 m clear.
  for (const s of [-1, 1]) { k.loft([rect(1.1, 1.3, 0, s * 3.9), rect(1, 1.2, 2.2, s * 3.9), rect(.95, 1.1, 4.3, s * 3.95)], r => tone(r ? c.hull : c.hullB, .1), { flip: false, crease: 15, caps: [false, true] }); if (d) k.box(s * 3.9 - 1.15, s * 3.9 + 1.15, 1.5, 1.72, -1.32, 1.32, c.hullB, { cut: .05 }); }
  const main = [[-4.6, 0, .9], [-4.4, 2.6, .8], [-3.7, 5.2, .4], [-1.6, 6.9, 0], [1, 7.2, -.2], [3.4, 5.9, .1], [4.6, 3.2, .5], [5.1, 0, 1]]; limb(main, [.95, .7, .62, .66, .7, .56, .5, .72], c.bark, { sides: [6, 9, 14], caps: false });
  limb([[-3.9, 4.9, -.4], [-4.6, 2.6, -1.2], [-4.9, 0, -1.9]], [.36, .3, .34], tone(c.bark, .1), { sides: [5, 7, 10], caps: false }); limb([[3.2, 6.1, -.2], [4.5, 3.4, -1.1], [4.3, 0, -1.9]], [.4, .28, .36], tone(c.bark, .1), { sides: [5, 7, 10], caps: false });
  limb([[-.6, 7, 0], [-1, 8.8, .3], [-2.4, 10.2, .2]], [.42, .28, .12], c.bark, { sides: [5, 7, 10], caps: false }); limb([[1.6, 7.1, -.2], [2.2, 8.9, -.4], [1.5, 10.4, -.2]], [.4, .26, .1], c.bark, { sides: [5, 7, 10], caps: false });
  for (const [x, y, z, r, q] of [[-2.7, 10.4, .2, 1.5, 0], [-.6, 9.9, -.3, 1.3, 1], [1.5, 10.7, -.1, 1.6, 0], [3, 9.3, .2, 1.15, 1]]) clump(x, y, z, r, q ? c.leafB : c.leaf, { rows: [3, 4, 6] });
  for (const [x, l] of [[-1.5, 1.6], [-.4, 2.3], [.9, 1.8], [2, 1.2]].slice(0, n(2, 3, 4))) pods(k, c, t, x, 6.5, .1, l, n(1, 2, 3));
  for (let i = 0; i < n(2, 5, 10); i++) { const s = rnd() > .5 ? 1 : -1, y = .6 + rnd() * 3.3, z = -1 + rnd() * 2; k.box(s * 3.95 - .5, s * 3.95 + .5, y, y + .28, 1.14 + z * .02, 1.36, rnd() > .5 ? c.moss : c.leaf, { cut: .08, open: ['-z'] }); }
  rock(-2.6, 0, 1.9, .6, .5, .45, c.hull); rock(2.7, 0, -1.9, .5, .4, .5, c.hullB);
}

function ruinWall(k, c, t) {
  const { d, n, tone, courses, limb, rnd, clump } = t;
  // Broken wall, 8 m. The high end keeps a lancet with sky in it.
  const top = [[-4, 4.9], [-2.9, 5.3], [-1.9, 4.6], [-.9, 4.7], [0, 3.3], [1, 2.9], [1.9, 2.1], [3.1, 1.7], [4, 1.5]], hole = { x0: -2.9, x1: -1.9, y0: 1.5, y1: 3.7 };
  for (let i = 0; i + 1 < top.length; i++) { const [a, ya] = top[i], [b, yb] = top[i + 1], cut = a >= hole.x0 - .01 && b <= hole.x1 + .01, side = (y0, y1, z0, z1, s) => { const q = [[a, y0, z0], [b, y0, z0], [b, y1[1], z1], [a, y1[0], z1]]; k.face(s > 0 ? q : [...q].reverse(), tone(c.hull, .1)); };
    for (const s of [1, -1]) { if (cut) { side(0, [hole.y0, hole.y0], s * .55, s * .55, s); side(hole.y1, [ya, yb], s * .55, s * .55, s); } else side(0, [ya, yb], s * .55, s * .55, s); }
    k.face([[a, ya, .55], [b, yb, .55], [b, yb, -.55], [a, ya, -.55]], tone(c.moss, .2)); if (cut) { k.face(above(a, b, hole.y0, -.55, .55), c.hullB); k.face(below(a, b, hole.y1, -.55, .55), c.hullB); k.face(right(a, hole.y0, hole.y1, -.55, .55), c.hullB); k.face([...right(b, hole.y0, hole.y1, -.55, .55)].reverse(), c.hullB); } }
  k.face(right(4, 0, 1.5, -.55, .55), c.hullB); k.face([...right(-4, 0, 4.9, -.55, .55)].reverse(), c.hullB);
  // Loose facing stones over the core, in courses that no longer agree.
  for (const s of [0, 1]) k.within(s ? p => [-p[0], p[1], -p[2]] : p => p, () => { const e = .6, rowsN = n(2, 5, 8), cols = n(4, 7, 11); for (let j = 0; j < rowsN; j++) for (let i = 0; i < cols; i++) { const h = 4.9 / rowsN, w = 8 / cols, x = -4 + (i + (j % 2 ? .5 : 0)) * w, y = j * h, X = s ? -(x + w) : x; if (x + w > 4.02) continue; const at = X => { for (let q = 0; q + 1 < top.length; q++) if (X <= top[q + 1][0]) return Math.min(top[q][1], top[q + 1][1]); return 1.5; }; if (y + h > Math.min(at(X + .01), at(X + w - .01)) || (X < hole.x1 + .05 && X + w > hole.x0 - .05 && y < hole.y1 && y + h > hole.y0) || rnd() < .22) continue; k.box(x + .03, x + w - .03, y + .03, y + h - .03, .55, e + rnd() * .1, tone(rnd() > .85 ? c.moss : c.hull, .24), { cut: .05, open: ['-z'] }); } });
  limb([[2.2, 0, 1.3], [1.7, 1.2, .85], [.4, 2.4, .75], [-.6, 3.9, .7], [-1.3, 5, .2]], [.34, .24, .17, .12, .05], c.bark, { sides: [5, 6, 9], caps: false }); limb([[.9, 1.9, .78], [1.9, 2.5, .5], [2.6, 2.2, -.2], [2.9, .9, -.8], [3.3, 0, -1.3]], [.14, .15, .14, .12, .16], c.bark, { sides: [4, 6, 8], caps: false });
  for (const [x, y, r] of [[-3.4, 5.35, .5], [.5, 3.1, .42], [2.9, 1.85, .46]]) clump(x, y, 0, r, c.leaf, { rows: [3, 4, 5], sides: [6, 8, 10] }); for (const [x, z, s] of [[3.4, 1.4, .45], [-1, 1.5, .35], [1.3, -1.3, .4]]) k.box(x - s, x + s, 0, s * 1.1, z - s * .7, z + s * .7, tone(c.hullB, .2), { cut: .07, open: ['-y'] });
}

function stiltHut(k, c, t) {
  const { d, n, limb, pane, slab, lamp, tone, rnd } = t, s = n(8, 12, 18), R = 2.9;
  // Round fibre hut on six legs, 2.2 m up, with a ladder that can be lifted.
  for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + .26; limb([[Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1], [Math.cos(a) * 2.5, 1.1, Math.sin(a) * 2.5], [Math.cos(a) * 2.45, 2.3, Math.sin(a) * 2.45]], [.2, .13, .15], c.bark, { sides: [5, 6, 9], caps: false }); }
  k.lathe('y', 0, 0, [[2.1, 3.3], [2.2, 3.9], [2.35, 3.9]], i => i ? c.wood : c.bark, { n: s, crease: 20 });
  k.lathe('y', 0, 0, [[2.35, R], [3.3, R + .12], [4.4, R]], (r, i) => tone((r + i) % 2 ? c.cloth : t.shade(c.cloth, .86), .08), { n: s, caps: [false, false], crease: 40 }); for (const y of n([3.3], [2.9, 3.8], [2.7, 3.3, 3.9])) k.lathe('y', 0, 0, [[y, R + .16], [y + .1, R + .16]], c.trim, { n: s, caps: [true, true] });
  // Shaggy roof in three skirts.
  for (const [y0, r0, y1, r1] of [[4.1, 4.3, 5.5, 2.5], [5.2, 3.1, 6.5, 1.35], [6.25, 1.9, 7.8, .16]]) { k.lathe('y', 0, 0, [[y0, r0], [y1, r1]], (r, i) => tone(i % 3 ? c.trim : c.cloth, .2), { n: s, caps: [false, false], crease: 25 }); k.lathe('y', 0, 0, [[y0, r0 - .02], [y0 + .25, r0 - .5]], t.shade(c.trim, .5), { n: s, caps: [false, false], bore: true }); k.lathe('y', 0, 0, [[y0 + .24, r0 - .48], [y0 + .25, .05]], t.shade(c.trim, .45), { n: s, caps: [false, false], bore: true }); }
  k.lathe('y', 0, 0, [[7.7, .12], [7.95, .24], [8.3, .03]], c.accent, { n: n(5, 7, 12) });
  slab(-.55, .55, 2.35, 4.15, R + .02, .14, c.wood); k.face(front(-.42, .42, 2.42, 4.05, R + .17), c.accent); if (d) k.face(front(-.42, .42, 3.5, 3.95, R + .175), t.shade(c.warm, .9), { m: GLOW });
  for (const a of [1.35, -1.35, 2.6]) k.within(k.at(0, 0, 0, a), () => pane(front(-.42, .42, 3.05, 3.75, R + .06), { border: .1, deep: .1, frame: c.wood, lit: a > 2 ? null : t.shade(c.warm, .9) }));
  for (const x of [-.45, .45]) k.pipe([[x, 0, 5.1], [x, 2.35, 3.75]], .055, c.wood, { n: 6, m: 0 }); for (let i = 0; i < n(3, 6, 7); i++) { const u = (i + .6) / n(3, 6, 7); k.pipe([[-.45, 2.35 * u, 5.1 - 1.35 * u], [.45, 2.35 * u, 5.1 - 1.35 * u]], .04, c.wood, { n: 5, m: 0 }); }
  if (d) for (let i = 0; i < n(0, 9, 16); i++) { const a = Math.PI * 2 * (i + .5) / n(1, 9, 16) + Math.PI / 2; if (Math.abs(Math.sin(a) - 1) < .06) continue; k.pipe([[Math.cos(a) * 3.75, 2.35, Math.sin(a) * 3.75], [Math.cos(a) * 3.75, 3.1, Math.sin(a) * 3.75]], .035, c.wood, { n: 4, m: 0 }); }
  pods(k, c, t, 1.5, 4.2, 3.6, .7, n(1, 2, 3)); pods(k, c, t, -1.7, 4.2, 3.5, .9, n(1, 2, 3));
}

function ringStone(k, c, t) {
  const { d, n, tone, limb, rnd, rock } = t, m = 7;
  // Seven stones, one fallen. The bowl in the middle is worn by hands, not weather.
  for (let i = 0; i < m; i++) { const a = Math.PI * 2 * i / m + .2, x = Math.cos(a) * 5, z = Math.sin(a) * 5, h = 2.9 + (i * 37 % 11) * .12; k.within(k.at(x, 0, z, -a + Math.PI / 2), () => {
    if (i === 4) { k.within(p => [p[0], .42 + p[2] * .96, p[1] - 1.5], () => k.loft([rect(.62, .36, 0), rect(.6, .32, 1.6), rect(.34, .22, 3)], tone(c.hull, .14), { flip: false, crease: 20 })); return; }
    k.loft([rect(.78, .42, 0), rect(.72, .38, h * .5), rect(.56, .3, h * .9), rect(.3, .2, h)], r => tone(r === 0 ? c.hullB : c.hull, .12), { flip: false, crease: 20, caps: [false, true] });
    // A groove the width of a finger, filled with amber resin.
    k.pipe([[0, .7, .44], [0, h * .7, .36]], .03, c.warm, { n: 4, m: GLOW }); if (d) { const y = h * .55; k.lathe('z', 0, y, [[.34, .22], [.41, .22]], c.hullB, { n: n(6, 9, 15) }); k.lathe('z', 0, y, [[.4, .13], [.425, .13]], c.warm, { n: n(5, 8, 12), m: GLOW }); } }); }
  rock(0, 0, 0, 1.3, .8, 1.15, c.hullB, { rough: .12, top: .8 }); k.lathe('y', 0, 0, [[.78, .74], [.92, .8], [.94, .62], [.84, .5]], c.hull, { n: n(8, 12, 20), caps: [false, false], crease: 30 }); k.lathe('y', 0, 0, [[.84, .55], [.845, .03]], c.glass, { n: n(8, 12, 20), m: METAL, caps: [false, false] });
  for (let i = 0; i < n(4, 9, 18); i++) { const a = rnd() * 6.28, r = 3.2 + rnd() * 2.6; k.lathe('y', Math.cos(a) * r, Math.sin(a) * r, [[0, .3 + rnd() * .25], [.1 + rnd() * .12, .12]], rnd() > .5 ? c.moss : c.leaf, { n: 6 }); }
}

function podPlant(k, c, t) {
  const { d, n, limb, rnd, tone } = t;
  // Bog plants that open at dusk. The tall one leans at whoever talks.
  for (const [x, z, h, a] of [[0, 0, 3.2, .4], [1, .6, 2.1, 1.9], [-.9, .7, 1.7, 3.1], [.2, -1, 1.4, 5]]) { const lean = h * .22, X = x + Math.cos(a) * lean, Z = z + Math.sin(a) * lean;
    limb([[x, 0, z], [x + Math.cos(a) * lean * .2, h * .5, z + Math.sin(a) * lean * .2], [X, h, Z]], [.09 * h * .5, .05 * h * .5, .04 * h * .5], c.leafB, { sides: [4, 6, 9], caps: false });
    const r = .15 * h, s = n(6, 8, 14); k.lathe('y', X, Z, [[h - r * .2, r * .25], [h + r * .5, r], [h + r * 1.2, r * .72]], (q, i) => tone(i % 2 ? c.cloth : c.accent, .14), { n: s, crease: 60, caps: [true, false] }); k.lathe('y', X, Z, [[h + r * .7, r * .2], [h + r * 1.2, r * .7]], c.accent, { n: s, crease: 60, caps: [false, false], bore: true }); k.lathe('y', X, Z, [[h + r * .7, r * .3], [h + r * 1.3, r * .55], [h + r * 2, r * .04]], c.warm, { n: n(5, 7, 11), m: GLOW });
    for (let i = 0; i < 6; i++) { const b = i * Math.PI / 3 + x, l = .5 * h * (.7 + (i * 5 % 7) * .045), m = [x + Math.cos(b) * l * .5, .24 * h, z + Math.sin(b) * l * .5], e = [x + Math.cos(b) * l, .05 * h, z + Math.sin(b) * l], w = .09 * h, o = [-Math.sin(b) * w, 0, Math.cos(b) * w], add = (p, q, f) => p.map((v, j) => v + q[j] * f), root = [x, .04, z], col = tone(i % 2 ? c.leaf : c.leafB, .16); for (const [p, q, fp, fq] of [[root, m, .25, 1], [m, e, 1, .05]]) { const f = [add(p, o, fp), add(q, o, fq), add(q, o, -fq), add(p, o, -fp)]; k.face(f, col, { crease: 60 }); k.face([...f].reverse(), t.shade(c.leaf, .7), { crease: 60 }); } } }
}

function loomTree(k, c, t) {
  const { d, n, limb, tone, rnd, clump } = t;
  // Fibre tree: a split trunk, a crown like an umbrella, and threads to the ground
  // that the weavers comb. 13 m.
  limb([[.3, 0, .2], [.9, 2.5, .3], [.3, 5.4, 0], [1, 8.8, -.3]], [1, .62, .5, .34], c.bark, { sides: [6, 9, 15], caps: false }); limb([[-.4, 0, -.2], [-1, 2.6, -.3], [-.2, 5.6, 0], [-1.3, 9, .3]], [.9, .55, .44, .3], tone(c.bark, .1), { sides: [6, 9, 15], caps: false });
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .4, r = 2.2 + (i % 2) * .7; limb([[Math.cos(a) * .7, .9, Math.sin(a) * .7], [Math.cos(a) * 1.5, .3, Math.sin(a) * 1.5], [Math.cos(a) * r, 0, Math.sin(a) * r]], [.34, .2, .06], c.bark, { sides: [4, 6, 9], caps: false }); }
  for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7, r = 3.6 + (i % 3) * .5, y = 10.8 + (i % 2) * .5; limb([[i % 2 ? .9 : -1.1, 8.3, 0], [Math.cos(a) * r * .5, 10, Math.sin(a) * r * .5], [Math.cos(a) * r, y, Math.sin(a) * r]], [.26, .16, .06], c.bark, { sides: [4, 5, 8], caps: false }); clump(Math.cos(a) * r, y + .4, Math.sin(a) * r, 1.7, i % 2 ? c.leaf : c.leafB, { flat: .42, rows: [3, 4, 6] }); } clump(0, 11.9, 0, 2.5, c.leaf, { flat: .4, rows: [3, 4, 6] });
  // Curtains of fibre, drawn as thin two-sided ribbons.
  const m = n(9, 20, 40); for (let i = 0; i < m; i++) { const a = Math.PI * 2 * i / m + rnd() * .2, r = 3.7 + rnd() * 1.1, l = 5 + rnd() * 4.4, w = n(.34, .2, .13), y = 10.8, X = Math.cos(a) * r, Z = Math.sin(a) * r, ox = -Math.sin(a) * w, oz = Math.cos(a) * w, f = [[X - ox, y - l, Z - oz], [X + ox * .6, y - l + .3, Z + oz * .6], [X + ox, y, Z + oz], [X - ox, y, Z - oz]], col = tone(rnd() > .6 ? c.trim : c.cloth, .2); k.face(f, col); k.face([...f].reverse(), t.shade(c.cloth, .8)); }
  for (let i = 0; i < n(2, 4, 6); i++) { const a = i * 1.7; pods(k, c, t, Math.cos(a) * 2.4, 10.2, Math.sin(a) * 2.4, 3 + (i % 3), n(1, 2, 3)); }
}

function fibreBridge(k, c, t) {
  const { d, n, tone } = t, L = 8, m = n(8, 18, 32), sag = z => 1.6 * (z / L) ** 2;
  // Rope-and-plank bridge along Z, 16 m; the middle hangs 1.6 m below its ends.
  for (let i = 0; i < m; i++) { const z = -L + 2 * L * (i + .5) / m, w = L / m * n(.99, .86, .84), a = sag(z - w) + .5, b = sag(z + w) + .5, col = tone(c.wood, .24), x = 1 + t.rnd() * .1; k.face([[-x, b, z + w], [x, b, z + w], [x, a, z - w], [-x, a, z - w]], col, { crease: 5 }); k.face([[-x, b - .08, z + w], [x, b - .08, z + w], [x, a - .08, z - w], [-x, a - .08, z - w]].reverse(), t.shade(c.wood, .7), { crease: 5 }); if (d) { k.face([[-x, b - .08, z + w], [x, b - .08, z + w], [x, b, z + w], [-x, b, z + w]], t.shade(c.wood, .8)); k.face([[-x, a - .08, z - w], [x, a - .08, z - w], [x, a, z - w], [-x, a, z - w]].reverse(), t.shade(c.wood, .8)); k.both(() => k.face([[1 + (x - 1), b - .08, z + w], [x, a - .08, z - w], [x, a, z - w], [x, b, z + w]], t.shade(c.wood, .8))); } }
  const line = (x, h) => Array.from({ length: n(5, 9, 15) }, (_, i) => { const z = -L + 2 * L * i / (n(5, 9, 15) - 1); return [x, sag(z) + .5 + h(z), z]; });
  k.both(() => { k.pipe(line(1.14, z => 1.15 + .2 * (z / L) ** 2), .055, c.cloth, { n: 6, m: 0 }); k.pipe(line(1.08, () => -.02), .06, c.cloth, { n: 6, m: 0 }); for (let i = 0; i < n(4, 9, 20); i++) { const z = -L + 2 * L * (i + .5) / n(4, 9, 20), y = sag(z) + .5; k.pipe([[1.08, y, z], [1.14, y + 1.15 + .2 * (z / L) ** 2, z]], .025, c.trim, { n: 4, m: 0 }); }
    for (const s of [1, -1]) { k.pipe([[1.35, 0, s * (L - .1)], [1.3, 4.3, s * (L - .1)]], .18, c.bark, { n: 8, m: 0 }); k.lathe('y', 1.3, s * (L - .1), [[4.3, .24], [4.5, .26], [4.7, .05]], c.accent, { n: n(5, 7, 12) }); k.lathe('y', 1.3, s * (L - .1), [[3.55, .05], [3.72, .28], [3.95, .28], [4.05, .1]], c.warm, { n: n(5, 7, 12), m: GLOW }); } });
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const z = s * (8.25 + i * .5), h = 1.66 - i * .42; k.box(-1.05, 1.05, h - .1, h, z - .26, z + .26, tone(c.wood, .16), { cut: .03 }); for (const x of [-.8, .8]) k.box(x - .07, x + .07, 0, h - .1, z - .07, z + .07, c.bark, { open: ['-y', '+y'] }); }
  for (const s of [1, -1]) k.box(-1.2, 1.2, 0, 2.06, s * (L - .1) - .1, s * (L - .1) + .1, c.hullB, { cut: .04, open: ['-y'] });
}

export const rootfold = { title: 'Forest ruins', assets: {
  'rootfold-root-arch': { title: 'Root arch', category: 'building', use: 'Two old piers joined by a tree; landmark gate, 5 m clear along Z.', reach: 1.4, grime: .1, minCut: .05, range: 45, slack: .06,
    boxes: [[-5.4, 0, -1.9, -2.8, 4.4, 1.5], [2.8, 0, -1.9, 5.4, 4.4, 1.5]], openings: [{ along: 'z', x: [-2.5, 2.5], height: 4 }], build: rootArch },
  'rootfold-ruin-wall': { title: 'Broken wall', category: 'building', use: 'Eight metres of old wall with one window left; chain or scatter.', reach: 1, minCut: .05, range: 38, slack: .06,
    boxes: [[-4, 0, -.65, 0, 4.9, .65], [0, 0, -.65, 2, 3, .65], [2, 0, -.65, 4, 1.8, .65]], build: ruinWall },
  'rootfold-stilt-hut': { title: 'Stilt hut', category: 'building', use: 'Round fibre house 2.2 m up, ladder on +Z.', reach: 1.2, minCut: .05, range: 42,
    boxes: [[-2.7, 2.1, -2.7, 2.7, 6.5, 2.7], [-3.9, 2.1, -1.6, 3.9, 2.35, 1.6], [-1.6, 2.1, -3.9, 1.6, 2.35, 3.9], ...Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i + .26, x = Math.cos(a) * 2.8, z = Math.sin(a) * 2.8; return [+(x - .4).toFixed(2), 0, +(z - .4).toFixed(2), +(x + .4).toFixed(2), 2.1, +(z + .4).toFixed(2)]; }), [-.5, 0, 3.7, .5, 2.3, 5.1]], sockets: { ladder: [0, 0, 5.7] }, build: stiltHut },
  'rootfold-ring-stones': { title: 'Seven stones', category: 'building', use: 'Ring of stones 10 m across round a worn bowl.', reach: 1, minCut: .05, range: 40, slack: .06,
    boxes: [[-1.2, 0, -1.1, 1.2, .9, 1.1], ...Array.from({ length: 7 }, (_, i) => { const a = Math.PI * 2 * i / 7 + .2, x = Math.cos(a) * 5, z = Math.sin(a) * 5; return [+(x - .7).toFixed(2), 0, +(z - .7).toFixed(2), +(x + .7).toFixed(2), i === 4 ? .75 : 2.9, +(z + .7).toFixed(2)]; })], sockets: { bowl: [0, 0, 1.9] }, build: ringStone },
  'rootfold-pod-plant': { title: 'Dusk pods', category: 'interior', use: 'Cluster of glowing bog plants; scatter by the path that is safe.', reach: .6, minCut: .03, range: 20, slack: .08,
    boxes: [[-.3, 0, -.3, .4, 1.4, .3]], build: podPlant },
  'rootfold-loom-tree': { title: 'Loom tree', category: 'building', use: 'Tall fibre tree with threads to comb; canopy clear above 3 m.', reach: 1.6, grime: .1, minCut: .05, range: 55, slack: .08,
    boxes: [[-1.5, 0, -.9, 1.6, 8, 1]], build: loomTree },
  'rootfold-fibre-bridge': { title: 'Fibre bridge', category: 'building', use: 'Hanging bridge along Z, 16 m, with steps up to each end at 2.1 m.', reach: .8, minCut: .04, range: 40,
    boxes: [...Array.from({ length: 16 }, (_, i) => { const a = -8 + i, y = 1.6 * ((a + .5) / 8) ** 2 + .5; return [[-1.1, +(y - .14).toFixed(2), a, 1.1, +y.toFixed(2), a + 1], [-1.2, +y.toFixed(2), a, -1, +(y + 1.1).toFixed(2), a + 1], [1, +y.toFixed(2), a, 1.2, +(y + 1.1).toFixed(2), a + 1]]; }).flat(), ...[-1, 1].flatMap(s => [-1.5, 1.1].map(x => [x, 0, s * 7.9 - .2, x + .4, 4.5, s * 7.9 + .2])), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => [-1.05, 0, s * (8.25 + i * .5) - .26, 1.05, +(1.66 - i * .42).toFixed(2), s * (8.25 + i * .5) + .26]))], build: fibreBridge },
} };
