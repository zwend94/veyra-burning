// Refuge kit: what goes up when a port is emptied overnight. Courteous, tidy and
// temporary: canvas, tin, numbered white tags. For The Kindest Fleet, the
// Waiting Fields and any later refugee settlement.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const arc = (w, y, h, seg) => Array.from({ length: seg + 1 }, (_, i) => { const a = Math.PI * i / seg; return [Math.cos(a) * w, y + Math.sin(a) * h]; });
// Barrel roof along X with thickness and closed gable ends.
function barrel(k, c, x0, x1, w, y, h, seg, skin, lining, o = {}) {
  const a = arc(w, y, h, seg), b = arc(w - .12, y, h - .12, seg);
  for (let i = 0; i < seg; i++) {
    const col = typeof skin === 'function' ? skin(i) : skin;
    k.face([[x0, a[i][1], a[i][0]], [x1, a[i][1], a[i][0]], [x1, a[i + 1][1], a[i + 1][0]], [x0, a[i + 1][1], a[i + 1][0]]], col, { crease: 50, g: o.g });
    if (lining != null) k.face([[x0, b[i][1], b[i][0]], [x1, b[i][1], b[i][0]], [x1, b[i + 1][1], b[i + 1][0]], [x0, b[i + 1][1], b[i + 1][0]]].reverse(), lining, { crease: 50 });
    for (const [x, s] of [[x1, 1], [x0, -1]]) { const q = [[x, a[i][1], a[i][0]], [x, b[i][1], b[i][0]], [x, b[i + 1][1], b[i + 1][0]], [x, a[i + 1][1], a[i + 1][0]]]; k.face(s > 0 ? q : [...q].reverse(), c.trim); }
  }
  return b;
}

function rowHouse(k, c, t) {
  const { d, n, lamp, metal, plates, pane, slab, shade, tone, steps, glyphs } = t, seg = n(6, 10, 16);
  // Raised floor on feet, ribbed tin walls, barrel roof; door on the front side.
  k.box(-4, 4, .3, .5, -2.3, 2.3, c.dark, { cut: .03 }); for (const x of [-3.5, 0, 3.5]) for (const z of [-1.9, 1.9]) k.box(x - .16, x + .16, 0, .3, z - .16, z + .16, c.iron, { m: METAL, open: ['-y', '+y'] });
  k.box(-3.9, 3.9, .5, 2.45, -2.2, 2.2, c.hull, { cut: .04, open: ['-y', '+y'] });
  const ribs = (s, x0, x1) => { const m = Math.round((x1 - x0) / n(1.1, .5, .26)); for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m; k.box(x - .035, x + .035, .55, 2.4, 2.2, 2.245, c.hullB, { open: ['-z', '-y', '+y'] }); } };
  ribs(1, -3.7, -.1); ribs(1, 1.25, 3.7); k.within(p => [-p[0], p[1], -p[2]], () => ribs(1, -3.7, 3.7));
  barrel(k, c, -4, 4, 2.45, 2.45, 1.15, seg, i => i % n(2, 3, 4) === 1 ? c.cloth : tone(c.hullB, .06), null);
  const gable = arc(2.3, 2.45, 1.02, seg); for (const s of [1, -1]) { const q = gable.map(([z, y]) => [3.9 * s, y, z]); k.face(s > 0 ? [...q].reverse().map(p => p).reverse().reverse() : q, c.cloth); }
  // Strap bands hold the canvas down.
  for (const x of n([-2.6, 2.6], [-2.6, 0, 2.6], [-3.3, -1.1, 1.1, 3.3])) { const a = arc(2.47, 2.45, 1.17, seg); for (let i = 0; i < seg; i++) k.face([[x - .06, a[i][1], a[i][0]], [x + .06, a[i][1], a[i][0]], [x + .06, a[i + 1][1], a[i + 1][0]], [x - .06, a[i + 1][1], a[i + 1][0]]], c.trim, { crease: 50 }); }
  slab(.1, 1.1, .5, 2.4, 2.2, .07, c.trim); k.face(front(.18, 1.02, .52, 2.3, 2.275), c.accent); if (d) k.face(front(.34, .86, 1.5, 2.1, 2.28), shade(c.warm, .7), { m: GLOW }); metal(.24, .3, 1.2, 1.42, 2.27, 2.33, c.steel);
  for (const x of [-2.9, -1.3, 2.4]) { k.box(x - .55, x + .55, 1.25, 2.05, 2.2, 2.26, c.trim, { cut: .02, open: ['-z'] }); pane(front(x - .48, x + .48, 1.32, 1.98, 2.262), { border: .03, deep: .03, frame: c.dark, lit: x === -1.3 ? null : shade(c.warm, .85) }); if (d > 1) k.face(front(x - .48, x - .2, 1.34, 1.96, 2.262), c.cloth); }
  steps(.05, 1.15, 0, .5, 2.3, 3.2, 3, c.deck); k.within(p => p, () => {});
  // The numbered tag every cabin wears, and a lamp over the door.
  slab(1.3, 1.85, 1.6, 2.1, 2.25, .03, c.pale); glyphs(front(1.36, 1.8, 1.66, 2.04, 2.285), 1, c.accent, { fill: .8 }); lamp(.45, .75, 2.5, 2.62, 2.24, 2.4, c.warm);
  k.pipe([[-3.2, 3.5, -.6], [-3.2, 4.05, -.6]], .09, c.iron, { n: 8 }); k.lathe('y', -3.2, -.6, [[4.05, .2], [4.15, .04]], c.iron, { n: n(6, 8, 12) });
}

function kitchen(k, c, t) {
  const { d, n, lamp, metal, goods, shade, tone, rnd } = t;
  // Open canopy on poles; counter, three stock pots, a long table.
  const sag = (x, z) => 3.75 - .32 * Math.cos(Math.PI * x / 4) * 0 - .5 * Math.abs(x / 4) ** 1.5 + .12 * Math.cos(z * 2.1), nx = n(4, 8, 14), nz = n(2, 4, 6);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const X = q => -4 + 8 * q / nx, Z = q => -3 + 6 * q / nz, p = (a, b) => [X(a), sag(X(a), Z(b)), Z(b)], q = [p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j)];
    const col = Math.floor(X(i) / 1.15 + 9) % 2 ? c.cloth : c.hull; k.face(q, col, { g: 9001, crease: 60 }); k.face([...q].reverse().map(([x, y, z]) => [x, y - .02, z]), shade(c.cloth, .7), { g: 9002, crease: 60 });
  }
  for (const x of [-3.8, 3.8]) for (const z of [-2.8, 2.8]) { k.pipe([[x, 0, z], [x, sag(x, z), z]], .06, c.trim, { n: 8 }); k.lathe('y', x, z, [[0, .22], [.08, .22], [.14, .08]], c.dark, { n: n(6, 8, 12) }); }
  for (const z of [-2.8, 2.8]) k.pipe([[0, 0, z], [0, sag(0, z), z]], .06, c.trim, { n: 8 });
  k.box(-3.4, 3.4, .1, .88, -2.5, -1.6, c.hullB, { cut: .03, open: ['-y'] }); metal(-3.5, 3.5, .88, .95, -2.6, -1.45, c.steel, { cut: .02 }); k.box(-3.4, 3.4, 0, .1, -2.4, -1.7, c.dark, { open: ['-y'] });
  t.plates(front(-3.3, 3.3, .16, .82, -1.6), 6, 1, c.hull, { odd: c.accent });
  for (let i = 0; i < 3; i++) { const x = -2.5 + i * 1.3; k.lathe('y', x, -2.05, [[.95, .38], [1.5, .42], [1.53, .46], [1.56, .42]], i === 1 ? c.accent : c.steel, { n: n(8, 12, 20), m: METAL, caps: [false, false] }); k.lathe('y', x, -2.05, [[1.5, .4], [1.5, .01]], c.second, { n: n(8, 12, 20), caps: [false, false] }); if (d) k.pipe([[x + .1, 1.5, -2.05], [x + .35, 2, -1.95]], .02, c.wood, { n: 5 }); }
  for (let j = 0; j < n(1, 2, 3); j++) for (let i = 0; i < n(3, 5, 7); i++) k.lathe('y', 1.35 + i * 1.9 / n(3, 5, 7), -2.35 + j * .28, [[.95, .05], [1.02, .11]], c.pale, { n: n(5, 6, 10) });
  // Trestle and benches.
  k.box(-3, 3, .7, .77, .5, 1.3, c.wood, { cut: .02 }); for (const x of [-2.5, 2.5]) { k.pipe([[x, .7, .6], [x, 0, 1.3]], .035, c.iron, { n: 5 }); k.pipe([[x, .7, 1.2], [x, 0, .5]], .035, c.iron, { n: 5 }); }
  for (const z of [.05, 1.75]) { k.box(-3, 3, .4, .46, z - .15, z + .15, c.wood, { cut: .015 }); for (const x of [-2.6, 2.6]) k.box(x - .05, x + .05, 0, .4, z - .12, z + .12, c.iron, { open: ['-y', '+y'] }); }
  for (let i = 0; i < n(3, 5, 8); i++) k.lathe('y', -2.6 + i * 5.2 / (n(3, 5, 8) - 1), .7 + (i % 2) * .4, [[.77, .05], [.83, .1]], i % 3 ? c.pale : c.accent, { n: n(5, 6, 10) });
  for (const x of [-2, 2]) { k.pipe([[x, sag(x, 0) - .03, 0], [x, 2.75, 0]], .012, c.dark, { n: 4 }); k.lathe('y', x, 0, [[2.72, .2], [2.85, .06]], c.trim, { n: n(6, 8, 12), caps: [false, true] }); k.lathe('y', x, 0, [[2.62, .05], [2.72, .09]], c.warm, { n: n(6, 8, 12), m: GLOW }); }
  k.box(-3.6, -1.4, 2.2, 2.75, -2.72, -2.68, c.pale); t.glyphs(front(-3.5, -1.5, 2.28, 2.68, -2.675), 2, c.accent);
}

function waterStand(k, c, t) {
  const { d, n, lamp, metal, tank, tone } = t;
  k.box(-1.5, 1.5, 0, .12, -1.5, 1.5, c.deck, { cut: .03, open: ['-y'] });
  for (const x of [-1, 1]) for (const z of [-1, 1]) { metal(x - .07, x + .07, .12, 2.3, z - .07, z + .07, c.trim, { open: ['-y'] }); }
  for (const s of [-1, 1]) { k.pipe([[-1, .3, s], [1, 2.1, s]], .035, c.iron, { n: 5 }); k.pipe([[s, .3, 1], [s, 2.1, -1]], .035, c.iron, { n: 5 }); if (d) { k.pipe([[1, .3, s], [-1, 2.1, s]], .035, c.iron, { n: 5 }); k.pipe([[s, .3, -1], [s, 2.1, 1]], .035, c.iron, { n: 5 }); } }
  k.box(-1.25, 1.25, 2.3, 2.42, -1.25, 1.25, c.dark, { cut: .03 });
  k.lathe('y', 0, 0, [[2.42, 1.05], [2.5, 1.15], [3.7, 1.15], [3.95, .8], [4.02, .25]], i => i === 1 ? c.hull : c.accent, { n: n(10, 16, 26), crease: 40 }); for (const y of n([3.1], [2.8, 3.4], [2.7, 3.05, 3.4])) k.lathe('y', 0, 0, [[y, 1.18], [y + .07, 1.18]], c.trim, { n: n(10, 16, 26), m: METAL, caps: [true, true] });
  // Level tube, down pipe and four taps over a trough.
  lamp(-.05, .05, 2.6, 3.3, 1.14, 1.2, c.cool); k.pipe([[0, 2.35, 0], [0, 1.0, 0]], .09, c.steel, { n: 8 });
  metal(-1, 1, .92, 1.02, 1.0, 1.1, c.steel, { cut: .02 }); metal(-.05, .05, .94, 1.0, 0, 1, c.steel);
  for (const x of [-.75, -.25, .25, .75]) { k.pipe([[x, .97, 1.1], [x, .97, 1.24], [x, .84, 1.27]], .028, c.second, { n: 6 }); if (d) metal(x - .05, x + .05, 1.02, 1.05, 1.1, 1.18, c.accent); }
  k.box(-1.1, 1.1, .12, .42, 1.08, 1.48, c.hullB, { cut: .03, open: ['-y', '+y'] }); k.face(above(-1.05, 1.05, .34, 1.13, 1.43), c.glass, { m: METAL }); for (const [a, b, e, f] of [[-1.1, 1.1, 1.08, 1.13], [-1.1, 1.1, 1.43, 1.48]]) k.face(above(a, b, .42, e, f), c.trim);
  k.pipe([[.95, 2.4, -1.3], [.95, .3, -1.3]], .03, c.iron, { n: 5 }); k.pipe([[.6, 2.4, -1.3], [.6, .3, -1.3]], .03, c.iron, { n: 5 }); for (let i = 0; i < n(3, 5, 7); i++) k.pipe([[.6, .4 + i * 1.9 / n(3, 5, 7), -1.3], [.95, .4 + i * 1.9 / n(3, 5, 7), -1.3]], .02, c.iron, { n: 4 });
  k.box(-.95, -.35, 2.65, 3.2, 1.12, 1.19, c.pale, { open: ['-z'] }); t.glyphs(front(-.9, -.4, 2.72, 3.14, 1.195), 1, c.accent);
}

function intakeArch(k, c, t) {
  const { d, n, lamp, metal, glyphs, slab, shade, plates } = t;
  // The gate with no guard: two counting desks and a lamp for each lane.
  for (const x of [-3.9, 0, 3.9]) { k.box(x - .2, x + .2, 0, 4.1, -.2, .2, c.hull, { cut: .05, open: ['-y', '+y'] }); k.box(x - .34, x + .34, 0, .35, -.34, .34, c.dark, { cut: .05, open: ['-y'] }); lamp(x - .03, x + .03, 1.2, 3.6, .2, .215, c.cool); }
  k.box(-4.1, 4.1, 4.1, 4.95, -.3, .3, c.hullB, { cut: .08 }); k.box(-4.2, 4.2, 4.95, 5.05, -.5, .5, c.trim, { cut: .03 });
  for (const s of [0, 1]) k.within(s ? p => [-p[0], p[1], -p[2]] : p => p, () => { k.box(-3.6, 3.6, 4.25, 4.8, .3, .34, c.pale, { cut: .01, open: ['-z'] }); glyphs(front(-3.4, 3.4, 4.32, 4.74, .342), 1, c.accent, { fill: .8 }); for (const x of [-1.95, 1.95]) { k.box(x - .3, x + .3, 3.72, 4.1, .05, .2, c.dark, { cut: .03 }); k.lathe('z', x, 3.9, [[.2, .13], [.24, .1]], x < 0 ? c.warm : c.starboard, { n: n(8, 10, 16), m: GLOW, caps: [false, true] }); } });
  for (const s of [-1, 1]) { const x = s * 1.95 + s * 1.15;
    k.box(x - .4, x + .4, 0, .95, -1, .0 + .9, c.hull, { cut: .04, open: ['-y'] }); k.box(x - .48, x + .48, .95, 1.02, -1.0, 1.0, c.wood, { cut: .02 }); plates(s > 0 ? [[x - .4, .1, -.95], [x - .4, .1, .85], [x - .4, .88, .85], [x - .4, .88, -.95]] : right(x + .4, .1, .88, -.95, .85), 3, 1, c.accent, { rise: .01 });
    for (let i = 0; i < n(1, 2, 4); i++) k.box(x - .28 + i * .02, x + .1 + i * .02, 1.02 + i * .03, 1.05 + i * .03, .3 - i * .02, .75 - i * .02, i % 2 ? c.pale : c.cloth); k.box(x - .2, x + .2, 1.02, 1.3, -.7, -.5, c.dark, { cut: .03 }); k.face(front(x - .16, x + .16, 1.06, 1.26, -.495), shade(c.cool, .5), { m: GLOW });
    if (d) for (let i = 0; i < n(0, 2, 4); i++) k.lathe('y', x + .25, .0 + i * .16, [[1.02, .035], [1.05, .035]], i % 2 ? c.second : c.pale, { n: 6 }); }
  // Rope rails for people who have been queuing since yesterday.
  for (const s of [-1, 1]) for (const z of [-1, 1]) k.lathe('y', s * .5, z * .85, [[0, .15], [.04, .15], [.05, .025], [.95, .025], [1, .045]], c.trim, { n: n(5, 7, 10), m: METAL });
  for (const s of [-1, 1]) k.pipe([[s * .5, .92, -.85], [s * .5, .7, 0], [s * .5, .92, .85]], .02, c.second, { n: 5, m: 0 });
}

function luggage(k, c, t) {
  const { d, n, metal, rnd, tone, shade, lamp } = t, tones = [c.second, c.accent, c.cloth, c.trim, 0x6a4636, 0x486a5e, 0x8c3f34];
  // A household waiting: cases, a tied crate, a rolled bed, a kettle on top.
  const bag = (x, y, z, w, h, e, i) => { k.box(x - w / 2, x + w / 2, y, y + h, z - e / 2, z + e / 2, tones[i % tones.length], { cut: .05 }); for (const s of d ? [-.28, .28] : [0]) k.box(x + w * s - .03, x + w * s + .03, y - .0, y + h + .006, z - e / 2 - .006, z + e / 2 + .006, c.dark, { open: ['-y'] }); if (d) { metal(x - .1, x + .1, y + h * .62, y + h * .68, z + e / 2, z + e / 2 + .05, c.steel); k.box(x + w * .3, x + w * .3 + .14, y + h * .2, y + h * .2 + .2, z + e / 2, z + e / 2 + .012, c.pale, { open: ['-z'] }); } };
  bag(-.95, 0, .1, .9, .6, .5, 0); bag(-.05, 0, -.1, .8, .75, .55, 1); bag(.85, 0, .15, .95, .5, .6, 2); bag(-.6, .76, -.05, .85, .42, .45, 3); bag(.55, .76, -.1, .7, .4, .45, 4);
  bag(-.1, 1.19, -.05, .6, .24, .4, 5);
  k.box(-1.4, -.7, 0, .55, -.9, -.35, c.wood, { cut: .03 }); for (let i = 0; i < n(2, 3, 5); i++) k.face(front(-1.38, -.72, .06 + i * .48 / n(2, 3, 5), .1 + i * .48 / n(2, 3, 5), -.345), c.dark);
  k.lathe('x', .28, -.62, [[-.45, .05], [-.45, .26], [.85, .26], [.85, .05]], c.cloth, { n: n(8, 12, 20), crease: 50 }); for (const x of [-.15, .55]) k.lathe('x', .28, -.62, [[x, .275], [x + .05, .275]], c.dark, { n: n(8, 12, 20) });
  k.lathe('y', 1.05, .1, [[.5, .13], [.56, .15], [.68, .12], [.72, .04]], c.steel, { n: n(7, 10, 16), m: METAL }); k.pipe([[1.16, .58, .1], [1.28, .68, .1]], .022, c.steel, { n: 5 });
  k.lathe('y', 1.32, -.5, [[0, .14], [.3, .17], [.32, .15]], c.second, { n: n(6, 9, 14) }); k.pipe([[1.32, .3, -.5], [1.36, .62, -.46]], .015, c.leaf ?? 0x5c7a3e, { n: 4, m: 0 }); k.box(1.24, 1.46, .55, .72, -.58, -.36, 0x5c7a3e, { cut: .05 });
}

function cots(k, c, t) {
  const { d, n, metal, cushion, rnd, tone } = t;
  for (let i = 0; i < 3; i++) { const x = -2.05 + i * 2.05;
    for (const s of [-1, 1]) { k.pipe([[x + s * .42, .42, -1.0], [x + s * .42, .42, 1.0]], .028, c.steel, { n: 6 }); for (const z of [-.8, .8]) k.pipe([[x + s * .42, .42, z], [x + s * .3, 0, z]], .024, c.steel, { n: 5 }); }
    k.box(x - .41, x + .41, .42, .46, -.98, .98, c.hullB); k.box(x - .39, x + .39, .46, .56, -.95, .95, c.pale, { cut: .035 }); k.box(x - .28, x + .28, .56, .66, -.92, -.58, c.hull, { cut: .045 });
    const warm = [c.accent, c.second, c.cloth][i]; if (i === 1) { k.box(x - .36, x + .36, .56, .74, .35, .8, warm, { cut: .05 }); k.box(x - .3, x + .3, .74, .86, .4, .74, c.trim, { cut: .04 }); } else { k.box(x - .42, x + .42, .5, .6, -.35, .96, warm, { cut: .04 }); k.box(x - .425, x + .425, .58, .63, -.42, -.2, c.pale, { cut: .02 }); }
    k.box(x - .1, x + .1, .2, .42, 1.0, 1.03, c.pale); t.glyphs(front(x - .08, x + .08, .24, .38, 1.033), 1, c.accent, { fill: .9 }); if (d) k.box(x - .25, x + .28, .0, .26, .2, .75, i ? c.cloth : 0x6a4636, { cut: .05, open: ['-y'] });
  }
  for (const x of [-1.02, 1.02]) { k.box(x - .16, x + .16, 0, .5, -.95, -.6, c.wood, { cut: .02, open: ['-y'] }); k.lathe('y', x, -.78, [[.5, .04], [.58, .05], [.64, .02]], c.warm, { n: n(5, 7, 10), m: GLOW }); k.lathe('y', x, -.78, [[.48, .08], [.52, .08]], c.dark, { n: n(5, 7, 10) }); }
}

function transport(k, c, t) {
  const { d, n, lamp, metal, plates, windows, thruster, shade, hatch, glyphs } = t;
  // Long courteous hull, bow toward -Z: rows of lit cabins, a ramp down at the side.
  const sec = (z, w, y0, y1, e) => [[w, y0 + e, z], [w, y1 - e, z], [w - e, y1, z], [-w + e, y1, z], [-w, y1 - e, z], [-w, y0 + e, z], [-w + e, y0, z], [w - e, y0, z]];
  k.loft([sec(-16, .9, 3.4, 4.6, .3), sec(-14, 2.6, 2.4, 5.8, .7), sec(-11, 3.6, 1.6, 7.2, 1.1), sec(8.5, 3.6, 1.6, 7.2, 1.1), sec(11.5, 3.0, 2.2, 6.4, .9)], (r, s) => r < 0 ? c.trim : s === 2 ? c.hullB : s === 6 ? c.dark : s === 1 || s === 3 ? c.hull : s === 0 || s === 4 ? c.hull : c.hullB, { crease: 22 });
  k.both(s => {
    plates(right(3.601, 2.75, 3.5, -10.8, 8.3), 10, 1, c.hullB, { odd: c.accent, rise: .02 }); windows(right(3.602, 4.0, 5.9, -10.4, 8.0), n(9, 12, 16), 2, { lit: .7, border: .05, deep: .06, mx: .2, my: .2 });
    k.box(3.58, 3.75, 3.62, 3.8, -11, 8.4, c.accent, { cut: .03 });
    k.box(3.2, 4.6, 2.6, 3.4, 4.2, 9.2, c.hullB, { cut: .15 }); k.lathe('z', 5.2, 3.0, [[3.4, .4], [4.2, .95], [9.4, .95], [10.2, .8]], i => i === 1 ? c.hull : c.trim, { n: n(8, 14, 22), crease: 40, caps: [true, false] }); thruster(5.2, 3.0, 10, 11.6, .82); lamp(6.12, 6.18, 2.9, 3.1, 5, 5.6, s > 0 ? c.starboard : c.port);
    for (const z of [-9, 6]) { k.pipe([[2.4, 1.9, z], [2.9, .2, z]], .2, c.steel, { n: 8 }); k.box(2.3, 3.5, 0, .22, z - .9, z + .9, c.dark, { cut: .05, open: ['-y'] }); }
  });
  t.pane([[1.9, 4.35, -13.95], [-1.9, 4.35, -13.95], [-2.3, 5.6, -12.9], [2.3, 5.6, -12.9]].map(([x, y, z]) => [x, y + .62, z - .2]), { border: .12, deep: .05, frame: c.dark, lit: shade(c.cool, .35) });
  // Boarding door, ramp, and the tag painted over an older name.
  k.box(3.55, 3.72, 1.95, 4.35, -6.6, -3.9, c.trim, { cut: .05 }); k.face(right(3.725, 2.05, 4.2, -6.4, -4.1), shade(c.warm, .8), { m: GLOW }); k.face([[3.7, 1.98, -6.3], [3.7, 1.98, -4.2], [7.2, 0.02, -4.2], [7.2, 0.02, -6.3]], c.deck); k.face([[3.7, 1.8, -6.3], [3.7, 1.8, -4.2], [7.2, 0, -4.2], [7.2, 0, -6.3]].reverse(), c.dark);
  for (const z of [-6.3, -4.2]) { k.pipe([[3.7, 2.95, z], [7.1, 1.0, z]], .035, c.accent, { n: 5, m: 0 }); for (const u of [.02, .5, .97]) k.pipe([[3.7 + 3.4 * u, 1.95 - 1.9 * u, z], [3.7 + 3.4 * u, 2.95 - 1.92 * u, z]], .03, c.accent, { n: 5, m: 0 }); k.face(z < -5 ? [[3.7, 1.98, z], [7.2, .02, z], [7.2, 0, z], [3.7, 1.8, z]] : [[3.7, 1.98, z], [7.2, .02, z], [7.2, 0, z], [3.7, 1.8, z]].reverse(), c.trim); }
  for (let i = 0; i < n(3, 6, 10); i++) { const u = (i + .5) / n(3, 6, 10), x = 3.7 + 3.5 * u, y = 1.98 - 1.96 * u; k.face([[x - .04, y + .03, -6.2], [x - .04, y + .03, -4.3], [x + .04, y + .005, -4.3], [x + .04, y + .005, -6.2]], c.trim); }
  k.face(right(3.63, 6.0 - .02, 6.05, -10.4, 7.9), c.trim); k.box(-1.6, 1.6, 7.2, 7.5, -9, 6, c.hullB, { cut: .1 }); k.box(-.9, .9, 7.5, 8.1, -4, -1, c.trim, { cut: .12 }); lamp(-.15, .15, 8.1, 8.3, -2.7, -2.4, c.port);
  for (let i = 0; i < n(2, 4, 6); i++) k.box(-1.2, 1.2, 7.5, 7.62, 0 + i * 5.4 / n(2, 4, 6), .6 + i * 5.4 / n(2, 4, 6), c.dark, { cut: .03 });
  k.face([[2.0, 2.9, 11.52], [-2, 2.9, 11.52], [-2, 5.6, 11.52], [2, 5.6, 11.52]].reverse(), c.hullB); t.louvres(front(-1.8, 1.8, 3.1, 5.4, 11.54), 8, c.trim);
}

export const refuge = { title: 'Refuge', assets: {
  'refuge-row-house': { title: 'Refuge cabin', category: 'building', use: 'Numbered cabin; repeat in rows every 10 m. Door and steps face +Z.', reach: 1.1, minCut: .05, range: 32, tile: { x: 10 },
    boxes: [[-4, 0, -2.4, 4, 3.5, 2.3], [.05, 0, 2.3, 1.15, .3, 3.2]], sockets: { door: [.6, 0, 3.8] }, build: rowHouse },
  'refuge-kitchen': { title: 'Refuge kitchen', category: 'building', use: 'Open canopy with a serving counter, trestle and benches.', reach: 1, minCut: .03, range: 30,
    boxes: [[-3.5, 0, -2.6, 3.5, .95, -1.45], [-3, 0, .5, 3, .77, 1.3]], sockets: { cook: [0, 0, -2.85], queue: [0, 0, -.8] }, build: kitchen },
  'refuge-water-stand': { title: 'Refuge water stand', category: 'building', use: 'Raised tank with four taps toward +Z.', reach: .8, minCut: .03, range: 26,
    boxes: [[-1.25, 0, -1.25, 1.25, 4, 1.15], [-1.1, 0, 1.08, 1.1, .42, 1.48]], sockets: { taps: [0, 0, 1.9] }, build: waterStand },
  'refuge-intake-arch': { title: 'Refuge intake gate', category: 'building', use: 'Two lanes, two desks and no guard. Walk through along Z.', reach: .8, minCut: .03, range: 30,
    boxes: [[-4.2, 0, -.34, -3.6, 4.1, .34], [-.34, 0, -.34, .34, 4.1, .34], [3.6, 0, -.34, 4.2, 4.1, .34], [-3.58, 0, -1, -2.62, 1.02, 1], [2.62, 0, -1, 3.58, 1.02, 1]],
    openings: [{ along: 'z', x: [-2.6, -.55], height: 3.7 }, { along: 'z', x: [.55, 2.6], height: 3.7 }], sockets: { clerkLeft: [-3.9, 0, .9], clerkRight: [3.9, 0, .9] }, build: intakeArch },
  'refuge-luggage': { title: 'Household luggage', category: 'interior', use: 'One family’s cases, bedding and kettle. Scatter at gates and ramps.', reach: .4, minCut: .025, range: 14,
    boxes: [[-1.45, 0, -.9, 1.45, .8, .45]], build: luggage },
  'refuge-cot-row': { title: 'Cot row', category: 'interior', use: 'Three cots, tagged; one already folded.', reach: .4, minCut: .02, range: 14, tile: { x: 6.2 },
    boxes: [[-2.5, 0, -1, 2.5, .6, 1.03]], build: cots },
  'refuge-transport': { title: 'Evacuation transport', category: 'spacecraft', facing: '-Z', use: 'Passenger hull with its boarding ramp down on +X. Visual only, no flight data.', reach: 1.6, minCut: .08, range: 80,
    boxes: [[-3.75, 1.6, -14, 3.75, 7.5, 11.5], [-6.2, 2, 3.4, -3.2, 4, 11.6], [3.2, 2, 3.4, 6.2, 4, 11.6], [-3.6, 0, -9.9, 3.6, 1.6, -8.1], [-3.6, 0, 5.1, 3.6, 1.6, 6.9]], sockets: { ramp: [7.8, 0, -5.25], door: [3.7, 2, -5.25] }, build: transport },
} };
