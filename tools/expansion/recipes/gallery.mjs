// Great house kit: white plaster, gilt, midnight blue and garnet, and politeness
// used as a weapon. For Lack's Table, Threnody Falls, the Laid Table and the
// winter estate; any court where thank-you is a contract.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const rect = (w, d, y, x = 0, z = 0) => [[x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x - w, y, z + d]];
const arched = (t, x, w, y0, spring, top, z, seg) => [[x - w, y0, z], [x + w, y0, z], ...t.archLine(w * 2, spring, top, seg).map(([a, y]) => [x + a, y, z]).reverse()];

function longRoom(k, c, t) {
  const { d, n, tone, lamp, column } = t;
  // One bay of the Long Gallery, 10 m wide, 6 m along Z: a portrait, a window, a mirror.
  k.box(-5.4, 5.4, 0, .2, -3, 3, c.deck, { open: ['-y'] }); const g = n(4, 4, 6), h = n(2, 2, 4); for (let i = 0; i < g; i++) for (let j = 0; j < h; j++) { const w = 9.6 / g, e = 6 / h; k.face(above(-4.8 + i * w, -4.8 + (i + 1) * w, .205, -3 + j * e, -3 + (j + 1) * e), (i + j) % 2 ? c.hull : c.second); }
  k.both(s => {
    k.box(5, 5.6, .2, 6.6, -3, 3, c.hull, { open: ['-y', '+y'] }); const wall = (z0, z1, y0, y1, x = 4.99) => [...right(x, y0, y1, z0, z1)].reverse();
    k.face(wall(-2.9, 2.9, .25, 1.2, 4.985), c.second); k.box(4.88, 5, 1.2, 1.32, -3, 3, c.trim, { cut: .02, open: ['+x'] }); k.box(4.85, 5, .2, .42, -3, 3, c.hullB, { open: ['+x'] });
    if (s > 0) { const f = arched(t, 0, 1.15, 1.5, 4.2, 5.35, 0, n(4, 8, 12)).map(([x, y]) => [4.97, y, x]); k.face(f, c.trim); k.face(f.map(([x, y, z]) => [x - .01, 1.5 + (y - 1.5) * .96 + .06, z * .86]), t.shade(c.cool, .8), { m: GLOW }); if (d) { for (const z of n([0], [0], [-.4, .4])) k.box(4.92, 4.96, 1.56, 5, z - .03, z + .03, c.trim, { open: ['+x', '-y'] }); k.box(4.92, 4.96, 3.2, 3.27, -.98, .98, c.trim, { open: ['+x'] }); }
      for (const z of [-1.55, 1.55]) k.loft([rect(.14, .3, .25, 4.78, z), rect(.1, .2, 3, 4.84, z * .97), rect(.14, .36, 5.6, 4.8, z)], tone(c.cloth, .08), { flip: false, crease: 15, caps: [false, true] }); k.box(4.7, 4.96, 5.55, 5.8, -2.1, 2.1, c.trim, { cut: .04 }); }
    else { k.box(4.84, 4.99, 1.9, 4.9, -1.25, 1.25, c.trim, { cut: .05, open: ['+x'] }); k.face(wall(-1.08, 1.08, 2.07, 4.73, 4.835), c.dark); // somebody's great-aunt, mostly collar
      k.face([[4.83, 2.1, -.8], [4.83, 2.1, .8], [4.83, 3.1, .45], [4.83, 3.1, -.45]], c.cloth); k.face([[4.826, 3.05, -.5], [4.826, 3.05, .5], [4.826, 3.3, .22], [4.826, 3.3, -.22]], c.hull); const q = n(6, 8, 12); k.face(Array.from({ length: q }, (_, i) => { const a = Math.PI * 2 * i / q; return [4.823, 3.68 + Math.sin(a) * .42, Math.cos(a) * .32]; }), 0x8d6a52); }
    column(4.72, -3 + .02 + .42, .2, 5.9, .26, c.hull, { cap: c.trim, flute: true, sides: [6, 8, 8] }); k.pipe([[4.95, 3.2, 2.35], [4.6, 3.1, 2.35], [4.55, 3.35, 2.35]], .03, c.trim, { n: 5 }); k.lathe('y', 4.55, 2.35, [[3.35, .06], [3.5, .14], [3.75, .04]], c.warm, { n: n(5, 7, 11), m: GLOW });
    k.box(4.6, 5, 5.9, 6.25, -3, 3, c.trim, { cut: .04, open: ['+x'] }); k.face([[5, 6.2, 3], [5, 6.2, -3], [3.6, 6.9, -3], [3.6, 6.9, 3]].reverse(), c.hull); });
  k.face(below(-3.6, 3.6, 6.9, -3, 3), c.hull); if (d) for (const x of [-1.8, 1.8]) k.inset(below(x - 1.5, x + 1.5, 6.89, -2.4, 2.4), -.05, .22, t.shade(c.second, 1.25), { frame: c.trim });
  k.face(above(-5.6, 5.6, 7.05, -3, 3), c.hullB); k.both(() => k.face(right(5.6, 6.6, 7.05, -3, 3), c.hullB)); for (const [z, s] of [[3, 1], [-3, -1]]) { const q = [[-5.6, 6.6, z], [-5, 6.6, z], [-5, 6.2, z], [-3.6, 6.9, z], [3.6, 6.9, z], [5, 6.2, z], [5, 6.6, z], [5.6, 6.6, z], [5.6, 7.05, z], [-5.6, 7.05, z]]; for (const p of [[[-5.6, 6.2, z], [-5, 6.2, z], [-5, 7.05, z], [-5.6, 7.05, z]], [[5, 6.2, z], [5.6, 6.2, z], [5.6, 7.05, z], [5, 7.05, z]], [[-5, 6.2, z], [-3.6, 6.9, z], [-3.6, 7.05, z], [-5, 7.05, z]], [[3.6, 6.9, z], [5, 6.2, z], [5, 7.05, z], [3.6, 7.05, z]], [[-3.6, 6.9, z], [3.6, 6.9, z], [3.6, 7.05, z], [-3.6, 7.05, z]]]) k.face(s > 0 ? p : [...p].reverse(), c.hullB); }
  k.pipe([[0, 6.9, 0], [0, 5.5, 0]], .03, c.trim, { n: 5 }); k.lathe('y', 0, 0, [[4.9, .12], [5.1, .95], [5.18, .95], [5.5, .1]], c.trim, { n: n(8, 12, 18), m: METAL }); for (let i = 0; i < n(4, 6, 10); i++) { const a = Math.PI * 2 * i / n(4, 6, 10); k.lathe('y', Math.cos(a) * .9, Math.sin(a) * .9, [[5.18, .05], [5.34, .08], [5.55, .01]], c.warm, { n: n(4, 5, 7), m: GLOW }); }
}

function houseFront(k, c, t) {
  const { d, n, windows, tone, pane } = t;
  // 12 m of the house: a rusticated base, the floor where things are decided, attics.
  k.box(-6, 6, 0, 13, -4, 3, c.hull, { open: ['-y', '+y'] }); k.box(-6, 6, 0, 3.6, 3, 3.3, c.hullB, { open: ['-y', '-z'] }); if (d) for (let j = 1; j < n(0, 4, 6); j++) k.box(-6, 6, j * 3.6 / n(1, 4, 6) - .03, j * 3.6 / n(1, 4, 6) + .03, 3.28, 3.305, t.shade(c.hullB, .7), { open: ['-z', '-x', '+x'] });
  k.box(-6, 6, 3.6, 3.95, 3, 3.55, c.trim, { cut: .05, open: ['-z'] });
  for (const x of [-4.5, -1.5, 1.5, 4.5]) { pane(front(x - .7, x + .7, .9, 2.9, 3.3), { border: .14, deep: .1, frame: c.hull, lit: x < 0 ? t.shade(c.warm, .8) : null });
    const q = arched(t, x, .85, 4.4, 7.2, 8.05, 3.06, n(4, 7, 11)); k.face(q.map(([a, y, z]) => [x + (a - x) * 1.25, 4.4 + (y - 4.4) * 1.07, 3.02]), c.trim); k.face(q, x === 1.5 ? c.glass : c.warm, { m: x === 1.5 ? METAL : GLOW }); if (d) { k.box(x - .04, x + .04, 4.4, 8, 3.04, 3.1, c.hull, { open: ['-z'] }); k.box(x - .85, x + .85, 6.6, 6.68, 3.04, 3.1, c.hull, { open: ['-z'] }); } k.box(x - 1.05, x + 1.05, 4.1, 4.4, 3, 3.45, c.hull, { cut: .04, open: ['-z'] });
    pane(front(x - .6, x + .6, 9.6, 11.3, 3), { border: .12, deep: .08, frame: c.trim, lit: x > 0 ? t.shade(c.warm, .9) : null }); }
  for (const x of [-5.9, -3, 0, 3, 5.9]) { const w = Math.abs(x) > 5 ? .1 : .24; k.box(x - w, x + w, 3.95, 11.9, 3, 3.3, c.hull, { cut: .03, open: ['-z'] }); k.box(x - w - .05, x + w + .05, 11.5, 11.9, 3, 3.42, c.trim, { cut: .03, open: ['-z'] }); }
  k.within(p => [-p[0], p[1], -p[2]], () => windows(front(-5.6, 5.6, 1, 11.6, 4), n(3, 4, 6), n(2, 3, 3), { lit: .5, frame: c.trim, deep: .06, mx: .28, my: .2 }));
  k.box(-6, 6, 12, 12.5, -4.2, 3.7, c.hull, { cut: .05 }); k.box(-6, 6, 12.5, 12.75, -4.4, 3.9, c.trim, { cut: .05 });
  k.loft([-6, 6].map(x => [[x, 12.7, -4.2], [x, 12.7, 3.7], [x, 15.4, 2.6], [x, 16, -.3], [x, 15.4, -3.1]]), (r, i) => i === 0 ? c.hullB : i === 2 || i === 3 ? t.shade(c.second, .8) : c.second, { crease: 15, flip: true });
  for (const x of [-3, 3]) { k.box(x - .8, x + .8, 12.9, 14.9, 2.3, 3.75, c.hull, { cut: .05, open: ['-y', '-z'] }); pane(front(x - .5, x + .5, 13.2, 14.5, 3.75), { border: .1, deep: .05, frame: c.trim, lit: x < 0 ? c.warm : null }); k.loft([rect(1, .85, 14.9, x, 3.05), rect(.1, .7, 15.7, x, 2.9)], c.second, { flip: false, crease: 15 }); }
  for (const x of [-5, 5]) k.box(x - .5, x + .5, 14.5, 17.4, -1.4, -.4, c.hullB, { cut: .06, open: ['-y'] });
}

function portico(k, c, t) {
  const { d, n, column, steps, tone, lamp, slab } = t;
  // The front door. Seven steps, so that arriving takes a little too long.
  steps(-6, 6, 0, 1.4, 3, 6.5, 7, c.hull, { nose: c.trim }); k.box(-6, 6, 0, 1.4, -3, 3, c.hullB, { open: ['-y', '+z'] }); k.face(above(-5.9, 5.9, 1.405, -2.9, 2.95), c.hull);
  for (const x of [-5, -3, 3, 5]) column(x, 2.2, 1.4, 8.4, .42, c.hull, { cap: c.trim, flute: true, sides: [7, 10, 12] }); for (const x of [-5, 5]) column(x, -1.6, 1.4, 8.4, .42, c.hull, { cap: c.trim, sides: [7, 10, 12] });
  k.box(-5.9, 5.9, 8.4, 9.5, -3, 3, c.hull, { cut: .06 }); k.box(-6.1, 6.1, 9.4, 9.8, -3, 3.25, c.trim, { cut: .05 }); k.loft([-3, 3.1].map(z => [[6.1, 9.8, z], [0, 12.4, z], [-6.1, 9.8, z]]), (r, i) => i === 2 ? c.hullB : c.second, { crease: 15 }); k.face([[-5, 9.98, 3.12], [5, 9.98, 3.12], [0, 12.05, 3.12]], c.hullB); k.lathe('z', 0, 10.8, [[3.12, .62], [3.2, .62]], c.trim, { n: n(8, 12, 20), m: METAL }); k.lathe('z', 0, 10.8, [[3.19, .36], [3.24, .36]], c.cloth, { n: 5 });
  k.box(-5.9, 5.9, 1.4, 8.4, -3.2, -2.6, c.hull, { open: ['-y', '+y'] }); k.face(front(-1.9, 1.9, 1.42, 6.3, -2.58), c.trim); for (const x of [-.85, .85]) { k.box(x - .8, x + .8, 1.42, 6, -2.58, -2.4, c.second, { cut: .04, open: ['-y', '-z'] }); if (d) for (const [a, b] of [[1.8, 3.2], [3.5, 5.6]]) k.inset(front(x - .55, x + .55, a, b, -2.396), .03, .08, t.shade(c.second, 1.2), { frame: c.trim }); k.lathe('z', x * .3, 3.3, [[-2.4, .1], [-2.25, .12]], c.trim, { n: n(5, 8, 12), m: METAL }); }
  for (const x of [-3.6, 3.6]) { t.pane(front(x - .8, x + .8, 2.6, 5.8, -2.6), { border: .14, deep: .08, frame: c.trim, lit: t.shade(c.warm, .9) }); }
  k.pipe([[0, 8.4, .6], [0, 6.9, .6]], .04, c.trim, { n: 5 }); k.lathe('y', 0, .6, [[5.9, .15], [6.1, .42], [6.7, .42], [6.9, .1]], c.warm, { n: n(6, 8, 12), m: GLOW }); k.lathe('y', 0, .6, [[6.68, .5], [6.95, .12]], c.trim, { n: n(6, 8, 12), m: METAL });
  k.both(() => { k.box(6, 7, 0, 1.9, 3, 6.6, c.hullB, { cut: .06, open: ['-y'] }); k.lathe('y', 6.5, 5.9, [[1.9, .3], [2, .12], [2.5, .42], [2.9, .5], [2.95, .4]], c.hull, { n: n(7, 10, 16) }); t.clump(6.5, 3.25, 5.9, .55, c.leaf, { rows: [3, 4, 5], sides: [6, 8, 11] }); });
}

function table(k, c, t) {
  const { d, n, tone, rnd } = t;
  // The Laid Table: sixteen places, one always set for somebody who has not come.
  k.box(-4.6, 4.6, .72, .82, -1, 1, c.wood, { cut: .03 }); k.box(-4.4, 4.4, .822, .83, -.84, .84, c.hull, { open: ['-y'] }); k.box(-4.4, 4.4, .832, .838, -.22, .22, c.cloth, { open: ['-y'] }); for (const x of [-3.6, -1.2, 1.2, 3.6]) k.lathe('y', x, 0, [[0, .42], [.1, .42], [.2, .1], [.6, .16], [.72, .3]], c.wood, { n: n(5, 8, 12), caps: [false, false] });
  for (let i = 0; i < 7; i++) for (const s of [1, -1]) { const x = -3.9 + i * 1.3, empty = i === 5 && s > 0; k.within(k.at(x, 0, s * 1.45, s > 0 ? Math.PI : 0), () => { k.box(-.24, .24, .42, .5, -.24, .24, empty ? c.second : c.cloth, d > 1 ? { cut: .03 } : {}); k.loft([rect(.24, .03, .5, 0, -.24), rect(.22, .025, 1.14, 0, -.3)], c.trim, { flip: false, caps: [false, true] }); if (d) for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) k.box(a - .025, a + .025, 0, .42, b - .025, b + .025, c.wood, { open: ['-y', '+y'] }); else { k.face(front(-.2, .2, 0, .42, .2), c.wood); k.face([...front(-.2, .2, 0, .42, -.2)].reverse(), c.wood); for (const q of [-.2, .2]) k.face(q > 0 ? right(q, 0, .42, -.2, .2) : [...right(q, 0, .42, -.2, .2)].reverse(), c.wood); } });
    if (d) k.lathe('y', x, s * .68, [[.834, .15], [.85, .17]], c.pale, { n: n(5, 7, 14), caps: [false, true] }); else k.face(above(x - .15, x + .15, .836, s * .68 - .15, s * .68 + .15), c.pale); if (d) k.lathe('y', x + .26, s * .5, d > 1 ? [[.834, .04], [.9, .012], [.95, .05], [1.04, .045]] : [[.834, .03], [1.04, .045]], c.cool, { n: n(4, 4, 8), m: METAL }); if (d > 1) for (const q of [-.22, .22]) k.box(x + q - .01, x + q + .01, .834, .842, s * .68 - .12, s * .68 + .12, c.steel, { m: METAL, open: ['-y'] }); }
  for (const x of [-2.6, 0, 2.6]) { k.lathe('y', x, 0, [[.838, .2], [.88, .06], [1.3, .04], [1.36, .12]], c.trim, { n: n(5, 7, 11), m: METAL }); for (const q of n([0], [-.22, 0, .22], [-.22, 0, .22])) { if (q) k.pipe([[x, 1.14, 0], [x + q, 1.18, 0], [x + q, 1.32, 0]], .018, c.trim, { n: 4 }); k.lathe('y', x + q, 0, [[1.34, .025], [1.5, .025]], c.pale, { n: 5 }); k.lathe('y', x + q, 0, [[1.5, .014], [1.56, .03], [1.64, .004]], c.warm, { n: n(4, 5, 7), m: GLOW }); } }
  for (const x of [-1.3, 1.3]) { k.lathe('y', x, 0, [[.838, .1], [.92, .28], [.98, .3]], c.second, { n: n(6, 9, 14), caps: [false, true] }); for (let i = 0; i < n(1, 4, 7); i++) { const a = i * 2.3, r = i ? .15 : 0; k.lathe('y', x + Math.cos(a) * r, Math.sin(a) * r, [[.96, .05], [1.05, .1 + (d ? 0 : .1)], [1.14, .04]], tone([c.accent, c.leaf, c.cloth][i % 3], .2), { n: n(5, 6, 8) }); } }
}

function dais(k, c, t) {
  const { d, n, tone, lamp } = t;
  // Receiving dais: one chair, and a smaller one placed where you will notice it.
  k.lathe('y', 0, 0, [[0, 4], [.2, 4], [.2, 3.4], [.4, 3.4], [.4, 2.8], [.6, 2.8]], i => i % 2 ? c.hull : c.trim, { n: n(12, 20, 32), caps: [false, true], crease: 20 }); k.face(above(-.9, .9, .606, -1.5, 2.5), c.cloth);
  k.box(-.62, .62, .6, 1.1, -1.5, -.55, c.trim, { cut: .05, open: ['-y'] }); k.box(-.52, .52, 1.1, 1.22, -1.4, -.5, c.cloth, { cut: .05 }); k.loft([rect(.6, .09, 1.1, 0, -1.45), rect(.66, .09, 2.3, 0, -1.55), rect(.3, .08, 3.1, 0, -1.6)], c.trim, { flip: false, crease: 15, caps: [false, true] }); k.face([[-.42, 1.3, -1.35], [.42, 1.3, -1.35], [.48, 2.25, -1.44], [-.48, 2.25, -1.44]], c.cloth); for (const x of [-.62, .62]) { k.box(x - .08, x + .08, 1.1, 1.5, -1.4, -.55, c.trim, { cut: .03 }); k.lathe('z', x, 1.5, [[-.62, .11], [-.5, .11]], c.accent, { n: n(6, 8, 14) }); }
  // Canopy: a stiff fan of pleats, like a shell.
  const m = n(6, 10, 18), P = (i, r, z) => { const a = Math.PI * (.08 + .84 * i / m), q = r * (i % 2 ? .97 : 1); return [Math.cos(a) * q, 2.4 + Math.sin(a) * q, z + (i % 2 ? .09 : 0)]; }; for (let i = 0; i < m; i++) { const f = [[0, 2.4, -1.8], P(i, 2.9, -1.9), P(i + 1, 2.9, -1.9)], col = i % 2 ? c.second : t.shade(c.second, 1.3); k.face(f, col); k.face(f.map(p => [p[0], p[1], p[2] - .06]).reverse(), c.hullB); const a = P(i, 2.9, -1.9), b = P(i + 1, 2.9, -1.9), e = P(i, 3.05, -1.9), q = P(i + 1, 3.05, -1.9); k.face([a, e, q, b], c.trim); k.face([a, e, q, b].map(p => [p[0], p[1], p[2] - .06]).reverse(), c.trim); k.face([e, [e[0], e[1], e[2] - .06], [q[0], q[1], q[2] - .06], q], c.trim); }
  for (const x of [-1.5, 1.5]) k.box(x - .09, x + .09, .6, 3.1, -1.95, -1.8, c.trim, { cut: .03, open: ['-y'] });
  k.lathe('y', 1.7, .2, [[.6, .2], [.68, .06], [1.05, .05], [1.1, .28], [1.2, .28]], c.hullB, { n: n(6, 9, 14) });
  for (const x of [-2.9, 2.9]) { k.lathe('y', x, -.9, [[.4, .26], [.5, .07], [2.6, .05], [2.7, .2]], c.trim, { n: n(6, 8, 12), m: METAL }); k.lathe('y', x, -.9, [[2.7, .14], [2.92, .24], [3.3, .05]], c.warm, { n: n(6, 8, 14), m: GLOW }); }
}

function standard(k, c, t) {
  const { d, n } = t;
  // House standard. The device is a laid place: plate, knife, and nobody.
  k.lathe('y', 0, 0, [[0, .6], [.18, .6], [.3, .3], [.45, .12]], c.hullB, { n: n(6, 10, 16) }); k.pipe([[0, .4, 0], [0, 6.6, 0]], .06, c.trim, { n: 7 }); k.pipe([[-1.05, 6.1, 0], [1.05, 6.1, 0]], .05, c.trim, { n: 6 }); k.lathe('y', 0, 0, [[6.6, .08], [6.75, .2], [6.9, .08], [7.3, .01]], c.accent, { n: n(5, 7, 12), m: METAL });
  k.face([[-1, 6, .1], [1, 6, .1], [1, 6, .07], [-1, 6, .07]], c.trim); const m = n(3, 6, 10), z = v => .1 + .12 * Math.sin(v * 5), w = v => v > .82 ? 1 - (v - .82) * 2.4 : 1; for (let i = 0; i < m; i++) { const a = i / m, b = (i + 1) / m, y = v => 6 - 3.7 * v, f = [[-w(b), y(b), z(b)], [w(b), y(b), z(b)], [w(a), y(a), z(a)], [-w(a), y(a), z(a)]]; k.face(f, c.second, { crease: 60 }); k.face(f.map(p => [p[0], p[1], p[2] - .03]).reverse(), t.shade(c.second, .8), { crease: 60 }); for (const [x, y] of [[0, 3], [2, 1]]) { const A = f[x], B = f[y], back = q => [q[0], q[1], q[2] - .03]; k.face([A, back(A), back(B), B].reverse(), c.trim); } if (b <= .84) for (const s of [-1, 1]) { const e = [[s * .97, y(b), z(b) + .012], [s * .85, y(b), z(b) + .012], [s * .85, y(a), z(a) + .012], [s * .97, y(a), z(a) + .012]]; k.face(s > 0 ? [...e].reverse() : e, c.trim); } }
  k.lathe('z', 0, 4.6, [[.24, .5], [.27, .5]], c.hull, { n: n(8, 12, 22), caps: [false, true] }); k.lathe('z', 0, 4.6, [[.27, .3], [.28, .3]], c.pale, { n: n(8, 12, 22), caps: [false, true] }); k.box(.62, .7, 4.1, 5.1, .22, .27, c.trim, { m: METAL });
}

function cutter(k, c, t) {
  const { d, n, limb, lamp, tone } = t;
  // Court cutter: a long white needle carried in an open gilt fan. Bow -Z. Scenery only.
  const ring = (z, w, h, y) => Array.from({ length: n(8, 12, 18) }, (_, i) => { const a = Math.PI * 2 * (i + .5) / n(8, 12, 18); return [Math.cos(a) * w, y + Math.sin(a) * h, z]; }), S = n(8, 12, 18);
  const spec = n([[-14, .08, .08, 3], [-9, .7, .6, 3], [-2, 1.5, 1.3, 3.1], [6, 1.4, 1.3, 3.2], [10, .8, .8, 3.3]], [[-14, .08, .08, 3], [-11.5, .36, .32, 3], [-9, .7, .6, 3], [-5.5, 1.2, 1, 3.05], [-2, 1.5, 1.3, 3.1], [2, 1.56, 1.38, 3.15], [6, 1.4, 1.3, 3.2], [8.2, 1.15, 1.1, 3.25], [10, .8, .8, 3.3]], [[-14, .08, .08, 3], [-12.8, .2, .18, 3], [-11.5, .36, .32, 3], [-10.2, .53, .46, 3], [-9, .7, .6, 3], [-7.2, .97, .82, 3.02], [-5.5, 1.2, 1, 3.05], [-3.8, 1.38, 1.17, 3.08], [-2, 1.5, 1.3, 3.1], [0, 1.55, 1.36, 3.12], [2, 1.56, 1.38, 3.15], [4, 1.5, 1.36, 3.18], [6, 1.4, 1.3, 3.2], [7.2, 1.28, 1.21, 3.22], [8.2, 1.15, 1.1, 3.25], [9.2, .97, .95, 3.28], [10, .8, .8, 3.3]]);
  k.loft(spec.map(q => ring(...q)), (r, i) => { const u = i / S; return u > .5 && u < .98 ? c.second : c.hull; }, { crease: 60 });
  k.loft([[-6.2, .32, .1, 3.95], [-4.6, .72, .5, 4.1], [-1.6, .78, .62, 4.3], [.8, .4, .2, 4.4]].map(q => ring(...q)), (r, i) => i / S < .5 ? t.shade(c.cool, .6) : c.trim, { crease: 50, m: GLOW });
  // The fan: curved ribs with silk between, open at the stern.
  const P = (i, u) => { const a = Math.PI * (-.12 + 1.24 * i / 8), r = 1.2 + 5.2 * u; return [Math.cos(a) * r, 3.2 + Math.sin(a) * r, 3.5 + 5.5 * u ** 1.4]; }, q = n(1, 2, 4);
  for (let i = 0; i < 8; i++) for (let j = 0; j < q; j++) { const f = [P(i, j / q), P(i + 1, j / q), P(i + 1, (j + 1) / q), P(i, (j + 1) / q)].reverse(), col = i % 2 ? c.cloth : t.shade(c.cloth, 1.3); k.face(f, col, { crease: 50 }); k.face(f.map(p => [p[0], p[1], p[2] - .05]).reverse(), c.hullB, { crease: 50 }); }
  for (let i = 0; i <= 8; i++) limb([P(i, 0), P(i, .5), P(i, 1.04)], [.13, .09, .04], c.trim, { sides: [4, 5, 8], m: METAL }); for (let i = 0; i < 8; i++) k.pipe([P(i, 1), P(i + 1, 1)], .05, c.trim, { n: 5 });
  k.lathe('z', 0, 3.3, [[9.8, .55], [10.6, .78], [10.9, .7]], c.trim, { n: n(8, 12, 20), m: METAL, caps: [true, false] }); k.lathe('z', 0, 3.3, [[10.6, .62], [10.7, .6]], c.cool, { n: n(8, 12, 20), m: GLOW }); k.both(s => { for (const z of [-5, 3.5]) { k.pipe([[.5, 2.2, z], [1.3, .1, z]], .07, c.steel, { n: 6 }); k.box(1, 1.6, 0, .1, z - .3, z + .3, c.dark, { cut: .03, open: ['-y'] }); } lamp(1.5, 1.62, 3.05, 3.17, -1, -.6, s > 0 ? c.starboard : c.port); });
}

export const gallery = { title: 'Great houses', assets: {
  'gallery-long-room': { title: 'Long Gallery bay', category: 'building', use: 'Interior bay, portrait one side and window the other; chain along Z every 6 m.', reach: 1, minCut: .03, range: 30, tile: { z: 6 },
    boxes: [[-5.4, 0, -3, 5.4, .2, 3], [-5.6, .2, -3, -4.85, 7, 3], [4.85, .2, -3, 5.6, 7, 3], ...[-4.72, 4.72].map(x => [x - .36, .2, -2.95, x + .36, 5.9, -2.2])], openings: [{ along: 'z', x: [-4.3, 4.3], height: 4.8 }], sockets: { portrait: [-3.4, .2, 0], window: [3.6, .2, 0] }, build: longRoom },
  'gallery-house-front': { title: 'House front', category: 'building', use: 'Twelve metres of the house, garden on +Z; chain along X.', reach: 1.5, minCut: .05, range: 55, tile: { x: 12 },
    boxes: [[-6, 0, -4.2, 6, 12.7, 3.55], [-6, 12.5, -4.2, 6, 16, 3.7]], build: houseFront },
  'gallery-portico': { title: 'Front door', category: 'building', use: 'Entrance with steps down to +Z; stands between two house fronts.', reach: 1.4, minCut: .05, range: 50, tile: { x: 14 },
    boxes: [...Array.from({ length: 7 }, (_, i) => [-6, 0, 3, 6, +(.2 * (i + 1)).toFixed(2), 6.5 - i / 2]), [-6, 0, -3, 6, 1.4, 3], [-5.9, 1.4, -3.2, 5.9, 8.4, -2.4], ...[[-5, 2.2], [-3, 2.2], [3, 2.2], [5, 2.2], [-5, -1.6], [5, -1.6]].map(([x, z]) => [x - .57, 1.4, z - .57, x + .57, 8.4, z + .57]), ...[-7, 6].map(x => [x, 0, 3, x + 1, 1.9, 6.6]), [-6.1, 8.4, -3, 6.1, 12.4, 3.2]], sockets: { door: [0, 1.4, -1.6], carriage: [0, 0, 8] }, build: portico },
  'gallery-table': { title: 'The laid table', category: 'interior', use: 'Banquet table, fourteen chairs, one place for nobody.', reach: .5, minCut: .02, range: 18,
    boxes: [[-4.6, 0, -1.78, 4.6, 1.14, 1.78]], sockets: { absent: [2.6, 0, 2.3] }, build: table },
  'gallery-dais': { title: 'Receiving dais', category: 'interior', use: 'Three low steps, a shell-backed chair and a lesser stool; faces +Z.', reach: .8, minCut: .03, range: 24,
    boxes: [[-4, 0, -1.6, 4, .2, 1.6], [-2.9, 0, -2.9, 2.9, .2, 2.9], [-1.6, 0, -4, 1.6, .2, 4], [-3.3, .2, -1.3, 3.3, .4, 1.3], [-2.4, .2, -2.4, 2.4, .4, 2.4], [-2.2, .4, -1.9, 2.2, .6, 1.9], [-.72, .6, -1.95, .72, 3.1, -.5], [1.42, .6, -.08, 1.98, 1.2, .48]], sockets: { host: [0, 1.2, -1], guest: [1.7, 1.2, .2], audience: [0, 0, 4.8] }, build: dais },
  'gallery-standard': { title: 'House standard', category: 'interior', use: 'Banner with the house device; faces +Z.', reach: .6, minCut: .03, range: 28,
    boxes: [[-.6, 0, -.6, .6, .45, .6], [-.1, .45, -.1, .1, 6.6, .1]], build: standard },
  'gallery-court-cutter': { title: 'Court cutter', category: 'spacecraft', facing: '-Z', use: 'House yacht with an open gilt fan. Scenery, no flight data.', reach: 1.2, minCut: .04, range: 65,
    boxes: [[-1.6, 0, -6, 1.6, 4.9, 10.9], [-.8, 2.3, -14, .8, 3.7, -6], [-6.5, 1, 4.5, 6.5, 9.7, 9.1]], sockets: { hatch: [2.4, 0, 0] }, build: cutter },
} };
