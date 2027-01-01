// Grown kit: bone, coral and slate water. For Sedge Current, the Tidied Place,
// Slack Water and the Mute Reef. Nobody built any of it. Somebody put the other
// things, the doors and the lamps, very carefully in order.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const two = (k, f, a, b, off, o) => { k.face(f, a, o); k.face(f.map(p => p.map((v, i) => v + off[i])).reverse(), b, o); };

function reeds(k, c, t) {
  const { d, n, limb, clump, tone } = t;
  // Seven reeds leaning out of one root, listening upward.
  limb([[0, -.2, 0], [.2, 9, .3], [-.5, 18, .2], [.3, 27, -.5], [1.1, 32, -.4]], [1.9, 1.3, .95, .55, .03], c.hull, { sides: [7, 10, 16], twist: .25, caps: false });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + .3, u = Math.cos(a), v = Math.sin(a), h = [22, 15, 26, 12, 19, 16][i], o = [2.6, 3.6, 2.2, 3.9, 3, 3.4][i]; limb([[u * 1.2, -.2, v * 1.2], [u * 1.7, h * .35, v * 1.7], [u * (1.6 + o * .25), h * .7, v * (1.6 + o * .25)], [u * (1.2 + o), h, v * (1.2 + o)]], [1.1, .7, .45, .03], i % 2 ? c.hullB : c.hull, { sides: [5, 7, 11], twist: .2, caps: false });
    for (let j = 0; j < n(1, 2, 3); j++) { const y = h * (.3 + j * .2), r = 1.72 + Math.max(0, j - .5) * .22, w = .2; k.lathe('y', u * (r + .58 - j * .1), v * (r + .58 - j * .1), [[y - .5, .03], [y, w], [y + .6, .03]], j % 2 ? c.cool : c.warm, { n: n(4, 6, 9), m: GLOW }); } }
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 1.9 + (i % 3) * .5; clump(Math.cos(a) * r, .46, Math.sin(a) * r, .8 + (i % 2) * .4, i % 2 ? c.trim : c.hullB, { rows: [3, 3, 5], sides: [6, 7, 10] }); }
}

const RIB = u => { const a = Math.PI * (1 - u) / 2, s = Math.sin(a); return [Math.cos(a) * 5.4 * (1 + .12 * Math.sin(a * 2) ** 2), 8 * s ** 1.15]; };
function sorting(k, c, t) {
  const { d, n, limb, tone } = t;
  // Sorting hall bay: ribs every four metres, a skin between them, light in the seams.
  const m = n(8, 12, 20), P = (i, z, s) => { const sag = 1 - .05 * Math.cos(z * Math.PI / 2) ** 2 * 0 - .06 * Math.sin(Math.PI * ((z + 4) % 4) / 4), [x, y] = RIB(-1 + 2 * i / m); return [x * s * sag, y * s * sag, z]; }, zs = n([-4, -2, 0, 2, 4], [-4, -2, 0, 2, 4], [-4, -3, -2, -1, 0, 1, 2, 3, 4]);
  for (let i = 0; i < m; i++) for (let j = 0; j + 1 < zs.length; j++) { const [a, b] = [zs[j], zs[j + 1]], v = Math.abs(i + .5 - m / 2) / m, col = tone(v > .36 ? c.hullB : v > .14 ? c.cloth : c.hull, .1); k.face([P(i, b, 1), P(i + 1, b, 1), P(i + 1, a, 1), P(i, a, 1)], col, { crease: 70 }); k.face([P(i, a, .975), P(i + 1, a, .975), P(i + 1, b, .975), P(i, b, .975)], t.shade(col, .92), { crease: 70 }); }
  for (const s of [1, -1]) for (let i = 0; i < m; i++) { const f = [P(i, 4 * s, 1), P(i, 4 * s, .975), P(i + 1, 4 * s, .975), P(i + 1, 4 * s, 1)]; k.face(s > 0 ? f : f.reverse(), c.trim); }
  for (const z of [-3.72, 0, 3.72]) { const q = n(6, 8, 10); limb(Array.from({ length: q + 1 }, (_, i) => { const [x, y] = RIB(-1 + 2 * i / q); return [x * .95, y * .94 - .1 * (i === 0 || i === q ? 1 : 0), z]; }), Array.from({ length: q + 1 }, (_, i) => .4 - .2 * Math.sin(Math.PI * i / q)), c.hull, { sides: [5, 6, 9], caps: true }); }
  for (const z of [-2, 2]) for (const u of n([-.62, .62], [-.62, -.3, .3, .62], [-.62, -.46, -.3, .3, .46, .62])) { const [x, y] = RIB(u); k.lathe('y', x * .86, z, [[y * .86 - .28, .03], [y * .86, .2], [y * .86 + .28, .03]], Math.abs(u) > .4 ? c.cool : c.warm, { n: n(4, 6, 10), m: GLOW }); }
}

function iris(k, c, t) {
  const { d, n, limb } = t, m = n(12, 18, 30);
  // Iris, held open. It decides; you are only asked to keep still.
  const ring = Array.from({ length: m + 1 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * 2 * i / m; return [Math.cos(a) * 2.7, 2.35 + Math.sin(a) * 2.6, 0]; }); limb(ring, ring.map(() => .46), c.hull, { sides: [6, 8, 11], caps: false });
  for (let i = 0; i < 8; i++) { const a = Math.PI / 4 * i + .3, p = (r, b, z) => [Math.cos(b) * r, Math.max(.02, 2.35 + Math.sin(b) * r), z], f = [p(2.5, a - .42, .16), p(2.5, a + .42, .16), p(1.9, a + .62, .1), p(1.55, a + .5, .05), p(1.95, a - .12, .1)]; if (Math.sin(a) < -.75) continue; two(k, f, i % 2 ? c.trim : c.accent, c.hullB, [0, 0, -.16]); for (let j = 0; j < 5; j++) { const A = f[j], B = f[(j + 1) % 5]; k.face([A, [A[0], A[1], A[2] - .16], [B[0], B[1], B[2] - .16], B], c.hull); } }
  k.both(() => { limb([[2.9, 0, 0], [3.7, 1.8, .08], [3.5, 4, 0], [2.5, 5.7, 0]], [.55, .42, .3, .1], c.hullB, { sides: [5, 7, 10] }); k.lathe('z', 3.02, 2.4, [[.34, .24], [.5, .16], [.52, .02]], c.cool, { n: n(5, 8, 12), m: GLOW, caps: [false, true] }); }); k.box(-1.9, 1.9, 0, .06, -.62, .62, c.hullB, { open: ['-y'] });
}

function doors(k, c, t) {
  const { d, n } = t;
  // Doors, by height. All taken from houses whose people were asked first, somehow.
  const list = [[1.7, .7, 0x6f8a86], [1.95, .78, 0x8a5a3c], [2.1, .84, 0xb8a468], [2.3, .9, 0x54697d], [2.6, 1, 0x7d4438], [2.95, 1.1, 0xa9a79c]]; list.forEach(([h, w, col], i) => { const x = -4 + i * 1.6, a = x - w / 2, b = x + w / 2; for (const q of [a - .1, b]) k.box(q, q + .1, 0, h + .1, -.12, .12, t.shade(col, .6), { open: ['-y'] }); k.box(a - .1, b + .1, h + .1, h + .22, -.13, .13, t.shade(col, .6)); k.box(a, b, .03, h + .08, -.05, .05, col, { open: ['-y', '-x', '+x'] });
    for (const s of [1, -1]) k.within(s > 0 ? p => p : p => [2 * x - p[0], p[1], -p[2]], () => { if (d) for (const [u, v] of i % 2 ? [[.1, .45], [.52, .92]] : [[.1, .92]]) k.inset(front(a + .12, b - .12, h * u, h * v, .052), .03, .05, t.shade(col, .8), { frame: col }); if (i === 3) k.face(front(x - .22, x + .22, h * .6, h * .85, .056), c.warm, { m: GLOW }); k.lathe('z', b - .13, h * .46, [[.05, .035], [.12, .045]], c.steel, { n: n(4, 6, 10), m: METAL }); }); });
}

function lamps(k, c, t) {
  const { d, n, tone } = t;
  // Lamps, by brightness, each still lit. A grid you could check with a ruler.
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = -3.2 + i * 1.6, z = -2.4 + j * 1.6, v = (i + j * 5) / 19, h = .35 + .9 * ((i * 3 + j) % 4) / 3, kind = (i + j * 2) % 3, glow = t.shade(c.warm, .45 + .6 * v), q = n(4, 6, 10);
    k.lathe('y', x, z, [[0, .2], [.06, .2], [.08, .05]], kind ? c.dark : c.wood, { n: q, caps: [false, true] }); k.pipe([[x, .06, z], [x, h, z]], .03, kind === 1 ? c.steel : c.dark, { n: n(3, 4, 6), m: METAL });
    if (kind === 0) { k.lathe('y', x, z, [[h, .24], [h + .3, .12]], glow, { n: q, m: GLOW, caps: [true, true] }); } else if (kind === 1) k.lathe('y', x, z, [[h, .06], [h + .14, .17], [h + .28, .13], [h + .36, .02]], glow, { n: q, m: GLOW }); else { k.box(x - .11, x + .11, h, h + .28, z - .11, z + .11, glow, { m: GLOW }); k.box(x - .15, x + .15, h + .28, h + .34, z - .15, z + .15, c.steel, { m: METAL }); } }
}

function vessel(k, c, t) {
  const { d, n, limb } = t, S = n(10, 14, 22);
  // Grown vessel. Seed-shaped, trailing. Bow -Z; engines nobody has found.
  const ring = (z, w, h, y) => Array.from({ length: S }, (_, i) => { const a = Math.PI * 2 * (i + .5) / S, q = 1 + .06 * Math.cos(a * 6); return [Math.cos(a) * w * q, y + Math.sin(a) * h * (Math.sin(a) < 0 ? .7 : 1) * q, z]; });
  const spec = n([[-10, .15, .15, 3.6], [-8, 1.8, 1.1, 3.7], [-3.5, 3.5, 2, 4], [2, 3.1, 1.8, 4.2], [7, 1.3, .9, 4.6], [10, .2, .2, 5]], [[-10, .15, .15, 3.6], [-9.2, 1, .7, 3.65], [-8, 1.8, 1.1, 3.7], [-6, 2.9, 1.65, 3.85], [-3.5, 3.5, 2, 4], [-1, 3.5, 2, 4.1], [2, 3.1, 1.8, 4.2], [4.5, 2.2, 1.35, 4.4], [7, 1.3, .9, 4.6], [10, .2, .2, 5]], [[-10, .15, .15, 3.6], [-9.7, .5, .4, 3.62], [-9.2, 1, .7, 3.65], [-8.6, 1.42, .92, 3.67], [-8, 1.8, 1.1, 3.7], [-7, 2.42, 1.4, 3.78], [-6, 2.9, 1.65, 3.85], [-4.8, 3.28, 1.86, 3.93], [-3.5, 3.5, 2, 4], [-2.2, 3.55, 2.02, 4.05], [-1, 3.5, 2, 4.1], [.5, 3.35, 1.92, 4.15], [2, 3.1, 1.8, 4.2], [3.3, 2.7, 1.6, 4.3], [4.5, 2.2, 1.35, 4.4], [5.8, 1.7, 1.1, 4.5], [7, 1.3, .9, 4.6], [8.6, .7, .5, 4.8], [10, .2, .2, 5]]);
  k.loft(spec.map(q => ring(...q)), (r, i) => { const a = (i + .5) / S; return a > .55 && a < .95 ? c.second : a > .2 && a < .3 ? c.trim : i % 4 < 2 ? c.hull : c.cloth; }, { crease: 75 });
  for (const z of [-5, -1.5, 2]) { const q = { '-5': [3.15, 1.78, 3.9], '-1.5': [3.54, 2.02, 4.08], 2: [3.1, 1.8, 4.2] }[z], m = n(6, 8, 12); limb(Array.from({ length: m + 1 }, (_, i) => { const a = Math.PI * i / m; return [Math.cos(a) * q[0] * 1.02, q[2] + Math.sin(a) * q[1] * 1.03, z + .5 * Math.sin(a)]; }), Array.from({ length: m + 1 }, (_, i) => .16 + .12 * Math.sin(Math.PI * i / m)), c.hullB, { sides: [5, 6, 9] }); }
  k.both(s => { limb([[3, 3.9, -2], [5.6, 4.6, 1], [7.4, 4.2, 5], [7.8, 3.2, 10]], [.6, .38, .22, .05], c.trim, { sides: [5, 7, 10] }); limb([[2.2, 3.6, 3], [3.4, 3, 7], [3.2, 2.6, 12], [3.8, 3, 15]], [.4, .28, .16, .04], c.hullB, { sides: [5, 6, 9] }); const q = (u, v) => [3 + 4.6 * u ** .9 - v * 1.2 * u, 3.9 + .6 * u - .7 * u * u, -2 + 9 * u - v * 0 + v * (4 - 5 * u)]; const m = n(3, 5, 8); for (let i = 0; i < m; i++) two(k, [q(i / m, 0), q(i / m, 1), q((i + 1) / m, 1), q((i + 1) / m, 0)], c.accent, c.second, [0, -.07, 0], { crease: 70 }); for (const [z, y] of [[-7.4, 3.9], [-5.9, 4.1], [-3.4, 4.3]]) k.lathe('x', y, z, [[{ '-7.4': 2.1, '-5.9': 2.85, '-3.4': 3.4 }[z] - .12, .26], [{ '-7.4': 2.1, '-5.9': 2.85, '-3.4': 3.4 }[z] + .1, .12]], c.cool, { n: n(5, 7, 11), m: GLOW }); limb([[1.5, 2.9, -4], [2.3, 1.4, -4.6], [2.5, 0, -4.2]], [.3, .2, .12], c.hullB, { sides: [4, 6, 8] }); limb([[1.4, 3.2, 3], [2.1, 1.5, 3.6], [2.3, 0, 3.2]], [.3, .2, .12], c.hullB, { sides: [4, 6, 8] }); });
}

function pool(k, c, t) {
  const { d, n, limb, clump, rock } = t;
  // Settling pool: a lip, a slow light, two seats grown to fit two kinds of sitter.
  k.lathe('y', 0, 0, [[0, 3.6], [.35, 3.45], [.55, 3.1], [.5, 2.8], [.2, 2.6]], i => i > 2 ? c.second : i === 2 ? c.trim : c.hullB, { n: n(14, 20, 36), caps: [false, false], crease: 50 }); k.lathe('y', 0, 0, [[.25, 2.72], [.26, 2.7]], t.shade(c.cool, .5), { n: n(14, 20, 36), m: GLOW, caps: [false, true] }); for (const r of n([1.5], [1, 1.9], [.7, 1.4, 2.1])) k.lathe('y', .2, -.1, [[.27, r], [.28, r + .05], [.28, r - .05]], c.pale, { n: n(10, 16, 28), m: GLOW, caps: [false, false] });
  for (const [a, s] of [[.5, 1], [3.4, .7]]) { const x = Math.cos(a) * 4.3, z = Math.sin(a) * 4.3; k.lathe('y', x, z, [[0, .55 * s], [.3 * s, .35 * s], [.55 * s, .6 * s], [.62 * s, .5 * s]], c.hull, { n: n(7, 10, 16), crease: 60 }); } for (let i = 0; i < 5; i++) { const a = 1.3 + i * .36, x = Math.cos(a) * 4, z = Math.sin(a) * 4, h = 1.2 + (i * 3 % 4) * .7; limb([[x, -.1, z], [x * 1.05, h * .6, z * 1.05], [x * .92, h, z * .92]], [.2, .13, .04], i % 2 ? c.trim : c.hull, { sides: [4, 6, 9] }); } for (const a of [4.5, 5.4]) clump(Math.cos(a) * 4, .2, Math.sin(a) * 4, .6, c.trim, { rows: [3, 4, 5], sides: [6, 8, 11] });
}

function tether(k, c, t) {
  const { d, n, limb } = t, m = n(4, 6, 10);
  // Tether bridge, 8 m along Z: a flat tendon to walk on, two to hold.
  k.box(-1.5, 1.5, .1, .3, -4, 4, c.cloth); for (let i = 0; i < n(4, 6, 10); i++) { const z = -4 + 8 * (i + .5) / n(4, 6, 10); k.face(above(-1.35, 1.35, .305, z - .25, z + .25), i % 2 ? c.hull : c.accent); k.pipe([[-1.6, .2, z], [0, .02, z], [1.6, .2, z]], .09, c.hullB, { n: n(4, 5, 7) }); }
  k.both(() => { const h = z => 1.25 + .35 * Math.cos(z * Math.PI / 4); limb(Array.from({ length: m + 1 }, (_, i) => { const z = -4 + 8 * i / m; return [1.75 + .12 * Math.cos(z * Math.PI / 4), h(z), z]; }), Array(m + 1).fill(.14), c.trim, { sides: [5, 6, 9] }); limb([[1.55, .2, -4], [1.55, .2, 4]], [.17, .17], c.hullB, { sides: [5, 6, 9] }); for (const z of [-3, -1, 1, 3]) { limb([[1.55, .2, z], [1.9, .75, z + .2], [1.84, h(z), z]], [.11, .06, .08], c.hull, { sides: [4, 5, 7] }); } for (const z of [-2, 2]) k.lathe('y', 1.82, z, [[h(z) + .1, .05], [h(z) + .28, .14], [h(z) + .5, .02]], c.cool, { n: n(5, 7, 11), m: GLOW }); });
}

export const lull = { title: 'Grown places', assets: {
  'lull-reed-tower': { title: 'Reed tower', category: 'building', use: 'Landmark, 32 m; also hangs in open space.', reach: 1.6, minCut: .05, range: 75,
    boxes: [[-2.4, 0, -2.4, 2.4, 9, 2.4]], build: reeds },
  'lull-sorting-hall': { title: 'Sorting hall bay', category: 'building', use: 'Ribbed vault to walk through; chain along Z every 8 m.', reach: 1, minCut: .04, range: 50, tile: { z: 8 },
    boxes: [-5.52, 4.3].map(x => [x, 0, -4, x + 1.22, 3.4, 4]), openings: [{ along: 'z', x: [-4.2, 4.2], height: 4 }], sockets: { middle: [0, 0, 0] }, build: sorting },
  'lull-iris': { title: 'Iris', category: 'building', use: 'Grown doorway held open; passes along Z.', reach: .8, minCut: .03, range: 38,
    boxes: [...[-3.7, 1.9].map(x => [x, .06, -.46, x + 1.8, 4.9, .46]), [-1.9, 0, -.62, 1.9, .06, .62], [-2, 4.1, -.46, 2, 5.45, .46]], openings: [{ along: 'z', x: [-1.1, 1.1], height: 3.4 }], sockets: { stand: [0, 0, 2.5] }, build: iris },
  'lull-sorted-doors': { title: 'Sorted doors', category: 'building', use: 'Six doors by height; repeat in rows.', reach: .6, minCut: .03, range: 34,
    boxes: [[-4.5, 0, -.15, 4.65, 2.6, .15]], build: doors },
  'lull-sorted-lamps': { title: 'Sorted lamps', category: 'building', use: 'Twenty lamps on a grid; repeat to fill a field.', reach: .5, minCut: .02, range: 26,
    boxes: [0, 1, 2, 3].flatMap(j => [0, 1, 2, 3, 4].map(i => [-3.4 + i * 1.6, 0, -2.6 + j * 1.6, -3 + i * 1.6, 1.3, -2.2 + j * 1.6])), build: lamps },
  'lull-vessel': { title: 'Grown vessel', category: 'spacecraft', facing: '-Z', use: 'Seed-shaped, trailing. Scenery, no flight data.', reach: 1.4, minCut: .05, range: 70,
    boxes: [[-3.5, 2.5, -9, 3.5, 6, 6], ...[-2.8, 1.9].flatMap(x => [-4.9, 2.7].map(z => [x, 0, z, x + .9, 2.5, z + 1]))], build: vessel },
  'lull-pool': { title: 'Settling pool', category: 'building', use: 'Lit basin with two seats, one each.', reach: .8, minCut: .03, range: 34,
    boxes: [[-3.4, 0, -1.5, 3.4, .55, 1.5], [-2.6, 0, -2.6, 2.6, .55, 2.6], [-1.5, 0, -3.4, 1.5, .55, 3.4], [3.2, 0, 1.5, 4.35, .6, 2.65], [-4.6, 0, -1.55, -3.7, .45, -.65]], sockets: { ours: [3.77, .6, 2.06], theirs: [-4.16, .45, -1.1] }, build: pool },
  'lull-tether-bridge': { title: 'Tether bridge', category: 'building', use: 'Three metres wide; chain along Z every 8 m. Place it at height.', reach: .9, minCut: .04, range: 42, tile: { z: 8 },
    boxes: [[-1.6, 0, -4, 1.6, .3, 4], ...[-2, 1.6].map(x => [x, .3, -4, x + .4, 1.5, 4])], openings: [{ along: 'z', x: [-1.45, 1.45], height: 3 }], build: tether },
} };
