// Old school kit: grey-gold stone, rope, moss and still water, built by people
// who taught in the open. For An Unlicensed Lesson, the Quiet Schools, and later
// academies and scholarly settlements. Nothing here explains who listened first.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

// Quarter of a ring of seats, inner radius 7, outer 13, centred on the origin;
// four of them close a practice floor. Fills +X +Z.
function ring(k, c, t) {
  const { d, n, tone, shade, rnd } = t, seg = n(4, 7, 12), tiers = [[7, 8.6, .55], [8.6, 10.2, 1.1], [10.2, 11.8, 1.65], [11.8, 13, 2.9]];
  const P = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r], A = i => Math.PI / 2 * i / seg;
  tiers.forEach(([r0, r1, y], j) => {
    const low = j ? tiers[j - 1][2] : 0;
    for (let i = 0; i < seg; i++) { const a = A(i), b = A(i + 1), blocks = n(1, 2, 2);
      for (let q = 0; q < blocks; q++) { const u = a + (b - a) * q / blocks, v = a + (b - a) * (q + 1) / blocks, col = tone(j === 3 ? c.hullB : c.hull, .16);
        k.face([P(r0, v, low), P(r0, u, low), P(r0, u, y), P(r0, v, y)].reverse(), shade(col, .8)); k.face([P(r0, v, y), P(r0, u, y), P(r1, u, y), P(r1, v, y)].reverse(), rnd() > .88 ? tone(c.moss, .2) : col);
      }
      if (j === 3) k.face([P(r1, a, 0), P(r1, b, 0), P(r1, b, y), P(r1, a, y)].reverse(), tone(c.hullB, .2), { crease: 20 });
    }
    // Ends of the ring, closed so a single quarter also stands alone.
    k.face([[r0, 0, 0], [r1, 0, 0], [r1, y, 0], [r0, y, 0]].reverse(), c.hullB); k.face([[0, 0, r0], [0, 0, r1], [0, y, r1], [0, y, r0]], c.hullB);
  });
  // A stair aisle at the middle, a lamp post each side, and moss in the joints.
  k.within(k.at(0, 0, 0, -Math.PI / 4), () => { const m = n(4, 6, 6); for (let i = 0; i < m; i++) { const x0 = 6.7 + i * 5.1 / m, y = (i + 1) * 1.9 / m; k.box(x0, 11.9, i * 1.9 / m, y, -.75, .75, tone(c.deck, .1), { cut: .03, open: ['-y', '+x'] }); } });
  for (const a of [.16, Math.PI / 2 - .16]) { const [x, , z] = P(12.4, a, 0); t.column(x, z, 2.9, 4.3, .18, c.hull, { cap: c.trim }); k.lathe('y', x, z, [[4.3, .16], [4.5, .24], [4.72, .12]], c.warm, { n: n(6, 8, 12), m: GLOW }); k.lathe('y', x, z, [[4.72, .3], [4.95, .05]], c.trim, { n: n(6, 8, 12) }); }
  for (let i = 0; i < n(3, 7, 14); i++) { const a = .15 + rnd() * 1.25, j = Math.floor(rnd() * 3), r = tiers[j][1] - .18, [x, , z] = P(r, a, 0); k.lathe('y', x, z, [[tiers[j][2], .28 + rnd() * .2], [tiers[j][2] + .1 + rnd() * .1, .12]], rnd() > .5 ? c.leaf : c.leafB, { n: 6 }); }
}

function hall(k, c, t) {
  const { d, n, courses, tone, shade, lamp, windows, limb } = t;
  // One bay of a teaching hall, 8 m along Z. Leaning slab buttresses, a round eye
  // over each window, a stone roof split by a light slot.
  k.box(-6, 6, 0, .25, -4, 4, c.deck, { open: ['-y', '-z', '+z'] });
  for (let i = 0; i < n(2, 4, 6); i++) for (let j = 0; j < n(2, 3, 4); j++) { const w = 9.4 / n(2, 4, 6), e = 8 / n(2, 3, 4); k.face(above(-4.7 + i * w + .03, -4.7 + (i + 1) * w - .03, .256, -4 + j * e + .03, -4 + (j + 1) * e - .03), tone((i + j) % 2 ? c.deck : c.hullB, .12)); }
  k.both(s => {
    k.box(4.8, 5.5, .25, 6.4, -4, 4, c.hullB, { open: ['-y'] });
    courses(right(5.5, .3, 6.35, -4, 4), 9, 7, c.hull, { rise: .05, odd: c.moss, skip: .03 });
    k.within(p => [-p[0], p[1], -p[2]], () => courses(right(-4.8, .3, 6.35, -4, 4), 7, 5, c.hull, { rise: .03 }));
    for (const z of [-3.6, 3.6]) { const q = (x0, x1, y) => [[x1, y, z + .38], [x1, y, z - .38], [x0, y, z - .38], [x0, y, z + .38]]; k.loft([q(5.4, 6.9, .0), q(5.4, 6.3, 3), q(5.4, 5.75, 6.9)], tone(c.trim, .1), { flip: false, crease: 15, caps: [false, true] }); }
    // Window: tall slot with a round eye above, set in a dressed surround.
    for (const [X, o] of [[5.56, 1], [4.76, -1]]) { const f = q => o > 0 ? q : [...q].reverse(); k.face(f(right(X, 1.5, 4.0, -.95, .95)), c.trim); k.face(f(right(X + .02 * o, 1.7, 3.8, -.7, .7)), shade(c.cloth, .7), { m: GLOW }); for (const z of n([0], [0], [-.35, 0, .35])) k.face(f(right(X + .035 * o, 1.7, 3.8, z - .035, z + .035)), c.trim);
      const m = n(8, 12, 20), eye = (r, x) => Array.from({ length: m }, (_, i) => { const a = Math.PI * 2 * i / m; return [x, 5.05 + Math.sin(a) * r, -Math.cos(a) * r]; }); k.face(f(eye(.78, X)), c.trim); k.face(f(eye(.55, X + .02 * o)), shade(c.warm, .8), { m: GLOW }); if (d) for (const a of [0, 1]) k.face(f(a ? right(X + .035 * o, 4.5, 5.6, -.035, .035) : right(X + .035 * o, 5.015, 5.085, -.55, .55)), c.trim); }
    // Roof slab leans in and stops short: light falls down the middle.
    k.loft([[[5.9, 6.3], [.55, 8.6], [.55, 9], [5.9, 6.8]]].flatMap(r => [-4, 4].map(z => r.map(([x, y]) => [x, y, z]))), tone(c.hullB, .06), { crease: 20, flip: false });
    for (let i = 0; i < n(0, 3, 6); i++) { const u0 = i / n(1, 3, 6), u1 = (i + .94) / n(1, 3, 6), p = (u, z) => [5.9 - 5.35 * u, 6.83 + 2.2 * u, z]; for (let j = 0; j < n(1, 2, 4); j++) { const e = 8 / n(1, 2, 4), z = -4 + j * e; k.face([p(u0, z + e - .04), p(u0, z + .04), p(u1, z + .04), p(u1, z + e - .04)], rndTone(t, c)); } }
    t.column(4.3, 0, .25, 6.5, .3, c.hull, { flute: true, cap: c.trim }); if (d) k.box(3.6, 4.75, .25, .72, -2.6, -.6, c.wood, { cut: .04, open: ['-y'] }); if (d) k.box(3.6, 4.75, .25, .72, .6, 2.6, c.wood, { cut: .04, open: ['-y'] });
  });
  for (const z of n([-2.6, 2.6], [-2.6, 0, 2.6], [-3.2, -1.1, 1.1, 3.2])) k.box(-.6, .6, 8.45, 8.75, z - .16, z + .16, c.trim, { cut: .04 });
  for (const z of [-3.8, 3.8]) k.box(-5.2, 5.2, 6.35, 6.75, z - .2, z + .2, c.trim, { cut: .05 });
  k.pipe([[0, 8.45, 0], [0, 5.3, 0]], .025, c.dark, { n: 5 }); k.lathe('y', 0, 0, [[4.8, .5], [5, .62], [5.06, .55]], c.second, { n: n(8, 12, 20), m: METAL, caps: [true, false] }); k.lathe('y', 0, 0, [[5.0, .5], [5.16, .2]], c.warm, { n: n(8, 12, 20), m: GLOW });
  limb([[5.7, .1, 1.8], [5.9, 2.2, 2.3], [5.68, 4.4, 1.6], [5.9, 6.6, 2.4]], [.14, .1, .08, .04], c.bark, { sides: [4, 5, 7] }); for (let i = 0; i < n(3, 8, 20); i++) { const y = .6 + t.rnd() * 5.6, z = 1.5 + t.rnd() * 1.4; k.box(5.6, 5.8 + t.rnd() * .1, y, y + .3, z, z + .36, t.rnd() > .5 ? c.leaf : c.leafB, { cut: .1, open: ['-x'] }); }
}
const rndTone = (t, c) => t.rnd() > .9 ? t.tone(c.moss, .2) : t.tone(c.hullB, .16);

function chimes(k, c, t) {
  const { d, n, limb, tone, shade } = t;
  // Frame of hanging stones, each a little longer: an exercise, not an ornament.
  for (const s of [-1, 1]) { k.box(s * 2.3 - .35, s * 2.3 + .35, 0, .3, -.5, .5, c.hull, { cut: .06, open: ['-y'] }); limb([[s * 2.3, .25, 0], [s * 2.2, 1.9, .05], [s * 2.35, 3.5, 0]], [.16, .12, .1], c.wood, { sides: [6, 8, 12] }); limb([[s * 2.3, .25, 0], [s * 1.75, 1.4, .02], [s * 1.45, 3.1, 0]], [.08, .07, .06], c.wood, { sides: [5, 6, 9] }); }
  limb([[-2.5, 3.3, 0], [0, 3.48, .02], [2.5, 3.3, 0]], [.1, .12, .1], c.wood, { sides: [6, 8, 12] });
  const m = 9; for (let i = 0; i < m; i++) { const x = -1.75 + i * 3.5 / (m - 1), l = .75 + i * .12, y = 2.7 - l; k.pipe([[x, 3.42, 0], [x, y + l, 0]], .012, c.second, { n: 4, m: 0 }); k.lathe('y', x, 0, [[y, .05], [y + .08, .1], [y + l - .1, .085], [y + l, .035]], tone(i === 4 ? c.cloth : c.hull, .16), { n: n(5, 7, 12), crease: 40 }); if (d > 1) k.lathe('y', x, 0, [[y + l * .6, .1], [y + l * .6 + .04, .1]], c.trim, { n: 12 }); }
  k.pipe([[1.95, 0, .35], [1.62, 1.35, .22]], .03, c.wood, { n: 6, m: 0 }); k.lathe('y', 1.6, .2, [[1.3, .05], [1.36, .08], [1.5, .08], [1.56, .04]], c.cloth, { n: n(6, 8, 12) });
  k.lathe('y', -1.1, .45, [[0, .16], [.1, .24], [.13, .22]], c.trim, { n: n(7, 10, 18), caps: [true, false] }); k.lathe('y', -1.1, .45, [[.1, .22], [.1, .01]], c.glass, { n: n(7, 10, 18), m: METAL, caps: [false, false] });
}

function stack(k, c, t) {
  const { d, n, tone, rnd, shade, lamp } = t, tones = [c.second, c.cloth, c.trim, c.hull, 0x7a4f3a];
  // Archive shelf, both faces used: scroll jars, slates and ring-bound leaves.
  for (const x of [-2, -.68, .68, 2]) k.box(x - .09, x + .09, 0, 4, -.55, .55, c.wood, { cut: .03, open: ['-y'] });
  const shelves = [.12, .92, 1.72, 2.52, 3.32]; for (const y of shelves) k.box(-2, 2, y - .07, y, -.52, .52, tone(c.wood, .1), { cut: .015, open: ['-x', '+x'] });
  k.box(-2.15, 2.15, 4, 4.14, -.62, .62, c.trim, { cut: .04 }); k.box(-2.1, 2.1, 0, .05, -.6, .6, c.dark, { open: ['-y'] }); k.box(-1.95, 1.95, .12, 3.95, -.03, .03, shade(c.wood, .7), { open: ['-y', '+y', '-x', '+x'] });
  for (const turn of [0, 1]) k.within(turn ? p => [-p[0], p[1], -p[2]] : p => p, () => { for (const y of shelves) for (const [a, b] of [[-1.9, -.78], [-.58, .58], [.78, 1.9]]) { const kind = rnd();
    if (kind < .38) { const m = n(1, 4, 5), w = (b - a) / m; for (let i = 0; i < m; i++) for (let j = 0; j < (d > 1 ? 2 : 1); j++) k.lathe('z', a + w * (i + .5), y + (d < 1 ? .15 : .1) + j * .17, [[.05, .07 * (d < 1 ? 2 : 1)], [.44, .07 * (d < 1 ? 2 : 1)]], tone(tones[(i + j) % 5], .2), { n: n(5, 6, 9), caps: [false, true] }); }
    else if (kind < .8) { for (let x = a + .02; x < b - .12;) { const w = Math.min(b - x, (.06 + rnd() * .1) * n(5.5, 1.9, 1.25)), h = .42 + rnd() * .22; k.box(x, x + w * .92, y, y + h, .1, .44 + rnd() * .05, tone(tones[Math.floor(rnd() * 5)], .25), { cut: .01, open: ['-y', '-z'] }); x += w; } }
    else { k.lathe('y', (a + b) / 2, .28, [[y, .14], [y + .2, .2], [y + .42, .12], [y + .5, .15]], tone(c.cloth, .2), { n: n(6, 9, 14), crease: 60 }); k.box(a + .05, a + .32, y, y + .2, .12, .44, c.hull, { cut: .02, open: ['-y'] }); } } });
  // Rolling ladder and a shaded lamp.
  for (const x of [.95, 1.45]) k.pipe([[x, 0, 1.12], [x, 3.6, .6]], .03, c.wood, { n: 6, m: 0 }); for (let i = 0; i < n(3, 7, 9); i++) { const u = (i + .6) / n(3, 7, 9), y = 3.6 * u, z = 1.12 - .52 * u; k.pipe([[.95, y, z], [1.45, y, z]], .024, c.wood, { n: 5, m: 0 }); }
  k.pipe([[-1.3, 4.1, .6], [-1.3, 4.05, .95]], .02, c.second, { n: 5 }); k.lathe('y', -1.3, .95, [[3.84, .14], [4.02, .05]], c.trim, { n: n(6, 8, 14), caps: [false, true] }); k.lathe('y', -1.3, .95, [[3.78, .04], [3.85, .08]], c.warm, { n: n(6, 8, 12), m: GLOW });
}

function cloister(k, c, t) {
  const { d, n, archWall, tone, courses, shade } = t;
  // Walk 4 m deep, one 4 m bay along X, open to +Z. Back wall carries a slate.
  k.box(-2, 2, 0, .3, -2, 2, c.deck, { open: ['-y', '-x', '+x'] }); for (let i = 0; i < n(1, 2, 3); i++) for (let j = 0; j < n(2, 3, 4); j++) { const w = 4 / n(1, 2, 3), e = 3.6 / n(2, 3, 4); k.face(above(-2 + i * w + .02, -2 + (i + 1) * w - .02, .305, -1.6 + j * e + .02, -1.6 + (j + 1) * e - .02), tone(c.hullB, .14)); }
  k.within(p => [p[0], p[1], p[2]], () => archWall(-2, 2, .3, 4, 1.45, 1.95, 3.1, 1.9, 3.45, c.hull, { band: c.trim, sole: false }));
  k.box(-2, 2, .3, 4, -2, -1.6, c.hullB, { open: ['-y', '-x', '+x'] }); courses(front(-2, 2, .32, 3.95, -1.6), 6, 4, c.hull, { rise: .025 }); k.within(p => [-p[0], p[1], -p[2]], () => courses(front(-2, 2, .05, 3.95, 2), 6, 4, c.hull, { rise: .0005, odd: c.moss }));
  for (const s of [-1, 1]) t.column(s * 1.78, 1.98, .3, 1.95, .13, c.trim, { foot: 1.5, head: 1.5 });
  k.box(-2, 2, 4, 4.3, -2, 2, c.trim, { open: ['-x', '+x'] }); k.face(below(-2, 2, 3.98, -1.6, 1.45), c.wood); for (const x of n([-1, 1], [-1.2, 0, 1.2], [-1.6, -.8, 0, .8, 1.6])) k.box(x - .08, x + .08, 3.82, 3.99, -1.6, 1.45, c.wood, { open: ['+y', '-z', '+z'] });
  k.loft([-2, 2].map(x => [[x, 4.3, -2.15], [x, 4.3, 2.15], [x, 4.42, 2.15], [x, 4.95, 0], [x, 4.42, -2.15]]), (r, s) => s === 2 || s === 3 ? tone(c.hullB, .1) : c.trim, { crease: 15, flip: true });
  k.box(-1.1, 1.1, 1.3, 2.7, -1.58, -1.5, c.wood, { cut: .02, open: ['-z'] }); k.face(front(-1, 1, 1.4, 2.6, -1.495), 0x2b3a38); for (let i = 0; i < n(3, 5, 8); i++) k.face(front(-.9, -.9 + .5 + t.rnd() * 1.2, 2.45 - i * 1.0 / n(3, 5, 8), 2.48 - i * 1.0 / n(3, 5, 8), -1.49), shade(c.pale, .6));
  k.box(-1.5, 1.5, .3, .74, -1.45, -1.0, c.hull, { cut: .05, open: ['-y'] });
}

function causeway(k, c, t) {
  const { d, n, tone, limb, rnd, shade, rock } = t;
  // 4 m wide, 8 m along Z, deck at y = 1; piers stand in water or bog.
  for (let i = 0; i < n(3, 5, 8); i++) { const e = 8 / n(3, 5, 8), z = -4 + i * e; for (let j = 0; j < n(1, 2, 3); j++) { const w = 3.5 / n(1, 2, 3); k.box(-1.75 + j * w + .015, -1.75 + (j + 1) * w - .015, .7, .97 + (d ? rnd() * .03 : .02), z + .02, z + e - .02, tone(c.deck, .2), { cut: .03, open: ['-y'] }); } }
  for (const s of [-1, 1]) { k.box(s * 1.88 - .14, s * 1.88 + .14, .62, 1.12, -4, 4, c.hull, { cut: .04, open: ['-z', '+z'] }); for (const z of [-3.2, 0, 3.2]) k.box(s * 1.9 - .2, s * 1.9 + .2, .6, 1.3, z - .24, z + .24, tone(c.trim, .1), { cut: .06 }); }
  k.box(-1.7, 1.7, .45, .72, -4, 4, c.hullB, { open: ['-z', '+z', '+y'] }); for (const z of [-2.2, 2.2]) k.box(-1.5, 1.5, 0, .5, z - .5, z + .5, c.hullB, { cut: .08, open: ['-y', '+y'] });
  k.lathe('y', 1.9, 0, [[1.3, .1], [1.95, .07]], c.wood, { n: 6, caps: [false, false] }); k.lathe('y', 1.9, 0, [[1.95, .1], [2.08, .16], [2.25, .08]], c.warm, { n: n(6, 8, 12), m: GLOW }); k.lathe('y', 1.9, 0, [[2.25, .2], [2.4, .03]], c.trim, { n: n(6, 8, 12) });
  limb([[-2.2, 0, -3.4], [-2.05, .8, -2.2], [-1.7, 1.13, -1.2], [-2.05, .9, .1], [-2.2, .1, 1.2]], [.15, .13, .11, .09, .05], c.bark, { sides: [5, 6, 9] });
  for (let i = 0; i < n(3, 6, 12); i++) { const s = rnd() > .5 ? 1 : -1, z = -3.6 + rnd() * 7.2; k.lathe('y', s * 1.62, z, [[1.0, .16 + rnd() * .1], [1.09, .06]], rnd() > .5 ? c.leaf : c.leafB, { n: 5 }); }
}

function rainTree(k, c, t) {
  const { d, n, limb, rnd, tone, rock } = t;
  // Old tree grown over the stones it was planted beside.
  const trunk = [[0, .2, 0], [.25, 1.8, .1], [-.15, 3.6, -.15], [.3, 5.4, .1]]; limb(trunk, [1.05, .72, .6, .5], c.bark, { sides: [7, 10, 16], caps: false });
  for (let i = 0; i < 7; i++) { const a = i * .9 + .3, r = 2.3 + (i % 3) * .55; limb([[Math.cos(a) * .5, 1.3, Math.sin(a) * .5], [Math.cos(a) * 1.25, .55, Math.sin(a) * 1.25], [Math.cos(a + .2) * r, .0, Math.sin(a + .2) * r]], [.36, .24, .07], tone(c.bark, .1), { sides: [4, 6, 9], caps: false }); }
  const tips = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 2.5 + (i % 2) * .9, y = 7.2 + (i % 3) * .8, tip = [Math.cos(a) * r, y, Math.sin(a) * r]; limb([[.25, 4.9, .08], [Math.cos(a) * r * .5, 6.2, Math.sin(a) * r * .5], tip], [.36, .22, .09], c.bark, { sides: [4, 6, 9], caps: false }); tips.push(tip); }
  // Canopy: overlapping soft clumps, darker below.
  const crown = [...tips, [0, 9.3, 0], [1.4, 8.8, -1.2], [-1.4, 8.9, 1.2], ...Array.from({ length: 6 }, (_, i) => { const a = i * 1.05 + .5, r = 2.1 + (i % 3) * .5; return [Math.cos(a) * r, 7.9 + (i % 2) * .7, Math.sin(a) * r]; })];
  crown.forEach(([x, y, z], i) => t.clump(x, y, z, 1.45 + (i % 3) * .24, i % 2 ? c.leaf : c.leafB));
  for (let i = 0; i < n(4, 10, 22); i++) { const a = rnd() * 6.28, r = 1.5 + rnd() * 2.2, y = 6.7 + rnd() * .6, l = .8 + rnd() * 1.6; k.pipe([[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * r, y - l, Math.sin(a) * r]], .025, c.leafB, { n: 4, m: 0 }); }
  for (const [x, z, r, h] of [[2.1, 1.3, .8, .9], [-1.9, 1.7, .6, .6], [-1.5, -2.1, .9, .75]]) rock(x, 0, z, r, h, r * .8, c.hull, { rows: [2, 3, 5], sides: [6, 8, 13] });
  k.lathe('y', 0, 0, [[2.55, .78], [2.72, .78]], c.cloth, { n: n(8, 12, 20), caps: [true, true] });
}

export const lesson = { title: 'Old schools', assets: {
  'lesson-ring': { title: 'Practice ring quarter', category: 'building', use: 'Quarter of a seated ring round a 14 m floor; four, turned by quarter turns, close it.', reach: 1.2, minCut: .04, range: 45,
    boxes: [[6.9, 0, 0, 13, 2.9, 6.5], [0, 0, 6.9, 6.5, 2.9, 13], [5, 0, 5, 9.2, 1.6, 9.2]], sockets: { centre: [0, 0, 0] }, build: ring },
  'lesson-hall': { title: 'Teaching hall bay', category: 'building', use: 'Hall bay with a light slot; chain along Z every 8 m.', reach: 1.6, grime: .2, minCut: .06, range: 45, tile: { z: 8 },
    boxes: [[-6, 0, -4, 6, .25, 4], [-6.9, 0, -4, -4.8, 6.8, 4], [4.8, 0, -4, 6.9, 6.8, 4]], openings: [{ along: 'z', x: [-3.5, 3.5], height: 6.3 }], sockets: { teacher: [0, .25, 0] }, build: hall },
  'lesson-chimes': { title: 'Listening chimes', category: 'interior', use: 'Nine hanging stones and a beater: a practice stand.', reach: .5, minCut: .02, range: 16,
    boxes: [[-2.65, 0, -.5, 2.65, 1.2, .5]], sockets: { pupil: [0, 0, 1.4] }, build: chimes },
  'lesson-archive-stack': { title: 'Archive stack', category: 'interior', use: 'Two-sided shelf of jars, slates and leaves; line them up 2.4 m apart.', reach: .5, minCut: .012, range: 16, tile: { x: 4.3, z: 3.2 },
    boxes: [[-2.15, 0, -.62, 2.15, 4.14, .62], [.9, 0, .6, 1.5, 3.6, 1.15]], sockets: { reader: [0, 0, 1.6] }, build: stack },
  'lesson-cloister': { title: 'Cloister bay', category: 'building', use: 'Covered walk, open to +Z; chain along X every 4 m.', reach: 1, minCut: .04, range: 28, tile: { x: 4 },
    boxes: [[-2, 0, -2, 2, .3, 2], [-2, .3, -2, 2, 4.9, -1.6], [-2, .3, 1.45, -1.55, 4, 1.95], [1.55, .3, 1.45, 2, 4, 1.95], [-1.5, .3, -1.45, 1.5, .74, -1]], openings: [{ along: 'x', z: [-.95, 1.4], height: 3.5 }], build: cloister },
  'lesson-causeway': { title: 'Stone causeway', category: 'building', use: 'Raised path over water or bog, deck at 1 m; chain along Z every 8 m.', reach: .8, minCut: .04, range: 26, tile: { z: 8 },
    boxes: [[-2.1, 0, -4, 2.1, 1, 4], [-2.1, 1, -4, -1.74, 1.3, 4], [1.74, 1, -4, 2.1, 1.3, 4]], build: causeway },
  'lesson-rain-tree': { title: 'Rain tree', category: 'building', use: 'Old shade tree with roots over dressed stone; centre of a court.', reach: 1.4, grime: .1, minCut: .05, range: 45, slack: .08,
    boxes: [[-1, 0, -1, 1, 6, 1]], build: rainTree },
} };
