// Night-watch kit: a pilot school and rescue wing that lives on borrowed parts.
// For Lantern Section and every later military installation or command centre.
import { GLOW, METAL, above, below, front, right } from '../shapes.mjs';

const TAU = Math.PI * 2;
function hangarBay(k, c, t) {
  const { d, n, both, lamp, metal, plates, courses, pane, louvres, shade, slab, rnd } = { ...t, both: k.both };
  // Floor slab with a lane, then the vault: ribs at each end carry to the next bay.
  k.box(-8, 8, 0, .12, -4, 4, c.deck, { open: ['-y', '-z', '+z'] });
  for (const x of [-3.2, 3.2]) k.face(above(x - .09, x + .09, .125, -4, 4), c.accent);
  for (let i = 0; i < n(2, 4, 8); i++) { const z = -4 + 8 * (i + .5) / n(2, 4, 8); k.face(above(-.12, .12, .125, z - .28, z + .28), c.trim); }
  const arc = (r, lift, seg) => Array.from({ length: seg + 1 }, (_, i) => { const a = Math.PI * i / seg; return [Math.cos(a) * r, 3.4 + Math.sin(a) * lift]; });
  const seg = n(8, 12, 20), inner = arc(7.55, 4.15, seg), outer = arc(8, 4.6, seg);
  for (let i = 0; i < seg; i++) {
    const [a, b] = [inner[i], inner[i + 1]], [e, f] = [outer[i], outer[i + 1]], sky = i === seg / 2 - 1 || i === seg / 2;
    k.face([[a[0], a[1], -4], [a[0], a[1], 4], [b[0], b[1], 4], [b[0], b[1], -4]].reverse(), sky ? c.glass : shade(c.hull, .8 + rnd() * .1), { m: sky ? METAL : undefined, crease: 20 });
    k.face([[e[0], e[1], 4], [e[0], e[1], -4], [f[0], f[1], -4], [f[0], f[1], 4]].reverse(), sky ? c.glass : shade(i % 2 ? c.hull : c.hullB, .95), { m: sky ? METAL : undefined, crease: 20 });
    for (const [z, s] of [[4, 1], [-4, -1]]) { const q = [[a[0], a[1], z], [e[0], e[1], z], [f[0], f[1], z], [b[0], b[1], z]]; k.face(s > 0 ? q : [...q].reverse(), c.dark); }
  }
  // Ribs under the skin.
  for (const z of n([-3.7, 3.7], [-3.7, 0, 3.7], [-3.7, -1.25, 1.25, 3.7])) {
    const rr = arc(7.25, 3.85, n(6, 10, 16)), ro = arc(7.58, 4.18, n(6, 10, 16));
    for (let i = 0; i + 1 < rr.length; i++) {
      const [a, b, e, f] = [rr[i], rr[i + 1], ro[i], ro[i + 1]];
      k.face([[a[0], a[1], z - .14], [a[0], a[1], z + .14], [b[0], b[1], z + .14], [b[0], b[1], z - .14]].reverse(), c.trim, { crease: 30 });
      for (const s of [1, -1]) { const q = [[a[0], a[1], z + .14 * s], [e[0], e[1], z + .14 * s], [f[0], f[1], z + .14 * s], [b[0], b[1], z + .14 * s]]; k.face(s > 0 ? q : [...q].reverse(), c.hullB); }
    }
  }
  // Side walls: plated outside, lockers, bench and a clock of lamps inside.
  both(s => {
    k.box(7.5, 8, .12, 3.4, -4, 4, c.hull, { open: ['-y', '+y'] });
    plates(right(8, .2, 3.3, -3.95, 3.95), 6, 2, c.hull, { odd: c.trim, rise: .0 + .001 });
    k.box(7.1, 7.5, .12, .55, -4, 4, c.dark, { open: ['-y', '-z', '+z'] });
    for (let i = 0; i < n(2, 4, 4); i++) {
      const w = 7.2 / n(2, 4, 4), z = -3.6 + i * w, q = [[7.47, .75, z + .06], [7.47, .75, z + w - .06], [7.47, 2.75, z + w - .06], [7.47, 2.75, z + .06]].reverse();
      if (s > 0) { k.inset(q, d ? .05 : .001, .07, rnd() > .6 ? c.accent : c.hullB, { frame: c.trim }); if (d > 1) { for (let j = 0; j < 3; j++) k.box(7.42, 7.45, 2.2 + j * .12, 2.25 + j * .12, z + w * .3, z + w * .7, c.dark); metal(7.36, 7.44, 1.5, 1.8, z + w - .3, z + w - .24, c.steel); } }
      else k.inset(q, .06, .06, i % 2 ? shade(c.warm, .8) : c.glass, { m: i % 2 ? GLOW : METAL, frame: c.trim, fm: 0 });
    }
    metal(6.7, 7.1, .5, .58, -3.4, 3.4, c.steel, { cut: .02 });
    if (d) for (const z of [-3, 0, 3]) metal(6.8, 7, .12, .5, z - .05, z + .05, c.iron, { open: ['-y', '+y'] });
    lamp(7.36, 7.5, 2.95, 3.05, -3.6, 3.6, c.warm);
    k.pipe([[7.35, 3.25, -4], [7.35, 3.25, 4]], .07, c.accent, { n: 6 });
  });
  if (d > 1) both(s => { // Tool boards, hose reels and a stencilled bay number.
    k.lathe('x', 1.35, 3.3, [[7.2, .34], [7.3, .34], [7.3, .16], [7.5, .16]], c.dark, { n: 16 }); k.lathe('x', 1.35, 3.3, [[7.24, .28], [7.44, .28]], c.cloth, { n: 16, caps: [false, false] });
    for (let i = 0; i < 6; i++) k.box(6.85, 7.05, .58, .74 + rnd() * .12, -2.9 + i * .9, -2.62 + i * .9, [c.cloth, c.accent, c.hull][i % 3], { cut: .03 });
  });
  // Travelling hoist on a beam across the bay.
  metal(-4.9, 4.9, 6.2, 6.42, -.16, .16, c.hazard, { cut: .03 });
  k.box(1.4, 2.4, 5.85, 6.2, -.4, .4, c.dark, { cut: .05 }); k.pipe([[1.9, 5.85, 0], [1.9, 4.5, 0]], .035, c.steel, { n: 5 }); metal(1.72, 2.08, 4.2, 4.5, -.12, .12, c.hazard, { cut: .04 });
  for (const x of [-3.1, 3.1]) { k.box(x - .3, x + .3, 6.55, 6.68, -2.6, 2.6, c.dark); lamp(x - .2, x + .2, 6.5, 6.56, -2.4, 2.4, c.pale); }
}

function controlTower(k, c, t) {
  const { d, n, lamp, metal, plates, windows, all4, shade, rail, dish, slab } = t, s8 = n(8, 8, 16);
  // Footing and four buttress legs around a tapering stair shaft.
  k.box(-5, 5, 0, .5, -5, 5, c.deck, { cut: .12, open: ['-y'] }); k.box(-3.6, 3.6, .5, 4, -3.6, 3.6, c.hullB, { cut: .15, open: ['-y'] });
  all4(i => {
    plates(front(-3.3, 3.3, .7, 3.8, 3.601), 4, 2, c.hull, { odd: c.trim });
    const leg = (x, w, y, z0, z1) => [[x - w, y, z1], [x + w, y, z1], [x + w, y, z0], [x - w, y, z0]];
    k.loft([leg(0, .7, .5, 3, 4.9), leg(0, .5, 10, 2, 2.9), leg(0, .36, 15.4, 1.2, 2.2)].map(r => [...r]), c.trim, { crease: 20, flip: false, caps: [false, false] });
    if (i === 0) { slab(1.1, 2.9, .5, 2.9, 3.62, .12, c.dark); k.face(front(1.25, 2.75, .55, 2.75, 3.745), c.accent); lamp(1.3, 2.7, 3.0, 3.12, 3.62, 3.86, c.warm); }
  });
  const ring = (y, r, turn = .5) => Array.from({ length: 8 }, (_, i) => { const a = TAU * (i + turn) / 8; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  k.loft([ring(4, 2.5), ring(15.6, 1.75)], c.hull, { flip: true, crease: 20, caps: [false, false] });
  for (let j = 0; j < n(3, 4, 6); j++) { const y = 5 + j * 10 / n(3, 4, 6), r = 2.5 - (y - 4) * .0647; k.lathe('y', 0, 0, [[y, r * 1.0], [y + .1, r * 1.06], [y + .34, r * 1.06], [y + .44, r]], c.hullB, { n: 8, caps: [false, false], crease: 20 }); }
  t.drum('y', 0, 0, [5.6, 2.42], [15, 1.82], 8, (q, i) => { if (i % 2) return; const a = .2, strip = (v0, v1) => [0, 1].map(u => 0) && k; for (let j = 0; j < n(2, 3, 5); j++) { const v0 = (j + .25) / n(2, 3, 5), v1 = v0 + .3 / n(2, 3, 5); const e = [[.36, v0], [.64, v0], [.64, v1], [.36, v1]].map(([u, v]) => q[0].map((_, x) => (q[0][x] * (1 - u) + q[1][x] * u) * (1 - v) + (q[3][x] * (1 - u) + q[2][x] * u) * v)); d ? t.pane(e, { border: .04, deep: .06, frame: c.trim, lit: (i + j) % 3 ? c.warm : null }) : k.face(e.map(p => [p[0] * 1.012, p[1], p[2] * 1.012]), (i + j) % 3 ? c.warm : c.glass, { m: (i + j) % 3 ? GLOW : METAL }); } });
  // Gallery, glazed watch room leaning out, and the roof.
  k.lathe('y', 0, 0, [[15.2, 1.8], [16.2, 4.2], [16.5, 4.4], [16.5, 3.1]], i => i ? c.trim : c.hullB, { n: s8, caps: [false, false], crease: 25 });
  const rr = 4.25, posts = Array.from({ length: n(8, 12, 16) }, (_, i) => { const a = TAU * i / n(8, 12, 16); return [Math.cos(a) * rr, Math.sin(a) * rr]; });
  for (const h of n([1], [1], [.55, 1])) k.pipe([...posts, posts[0]].map(([x, z]) => [x, 16.5 + h, z]), .04, c.accent, { n: 5, m: 0 });
  for (const [x, z] of posts) k.pipe([[x, 16.5, z], [x, 17.5, z]], .035, c.accent, { n: 5, m: 0 });
  k.lathe('y', 0, 0, [[16.5, 3.1], [17.4, 3.25]], c.hull, { n: 8, caps: [false, false], crease: 20 });
  t.drum('y', 0, 0, [17.4, 3.25], [19.9, 3.85], 8, (q, i) => t.pane(q, { border: .12, deep: d ? .1 : .01, frame: c.trim, lit: i % 4 === 1 ? shade(c.cool, .5) : null }));
  k.lathe('y', 0, 0, [[19.9, 3.85], [20.1, 4.5], [20.5, 4.5], [21.2, 2.2], [21.2, .01]], i => i === 1 ? c.accent : i === 0 ? c.dark : c.hullB, { n: 8, caps: [false, false], crease: 20 });
  lamp(-.35, .35, 21.2, 21.5, -.35, .35, c.warm);
  // Mast, dish and the lamp the school is named for.
  k.pipe([[1.1, 21, -.6], [1.1, 24, -.6]], .07, c.steel); for (let i = 0; i < n(2, 3, 4); i++) metal(.5, 1.7, 22 + i * .5, 22.07 + i * .5, -.64, -.56, c.steel);
  dish(-1.2, 21.1, .6, 1.0, .6); lamp(1, 1.2, 23.9, 24, -.7, -.5, c.port);
}

function commandTable(k, c, t) {
  const { d, n, lamp, metal, rnd, shade, all4 } = t;
  // A round chart table sunk in a square frame: lanes as raised wires, lamps as beads.
  k.lathe('y', 0, 0, [[0, 1.5], [.1, 1.5], [.16, 1.1], [.62, .8], [.72, 1.7], [.8, 1.95]], i => i === 1 ? c.accent : c.dark, { n: n(12, 18, 32), caps: [false, false], crease: 35 });
  k.lathe('y', 0, 0, [[.8, 1.95], [.94, 2], [1, 1.95], [1, 1.72], [.9, 1.66]], i => i < 2 ? c.wood : c.trim, { n: n(12, 18, 32), caps: [false, false], crease: 35 });
  k.lathe('y', 0, 0, [[.9, 1.66], [.9, .01]], shade(c.cool, .16), { n: n(12, 18, 32), caps: [false, false], m: GLOW });
  const spots = Array.from({ length: n(7, 9, 14) }, (_, i) => { const a = i * 2.4, r = .25 + 1.25 * Math.sqrt((i + .5) / n(7, 9, 14)); return [Math.cos(a) * r, Math.sin(a) * r, i === 2 ? 1.22 : .98 + rnd() * .2]; });
  spots.forEach(([x, z, y], i) => {
    if (d) k.pipe([[x, .9, z], [x, y, z]], .006, c.steel, { n: 4 });
    const lost = i % 5 === 3; k.box(x - .03, x + .03, y, y + .06, z - .03, z + .03, lost ? c.port : c.warm, { m: GLOW });
    const to = spots[(i + 3) % spots.length]; if (i % 2 === 0 || d > 1) k.pipe([[x, y + .03, z], [(x + to[0]) / 2, Math.min(1.34, Math.max(y, to[2]) + .14), (z + to[1]) / 2], [to[0], to[2] + .03, to[1]]], .008, c.cool, { n: 4, m: GLOW });
  });
  // Four leaning rails with stools' foot bars, a logbook and two mugs.
  all4(i => {
    metal(-1.1, 1.1, .96, 1.02, 2.12, 2.2, c.steel, { cut: .015 }); for (const x of [-1, 1]) k.pipe([[x, .99, 2.16], [x * .8, .84, 1.86]], .025, c.steel, { n: 5 });
    if (d) { k.box(-.5, .5, .12, .17, 1.5, 1.58, c.iron, { m: METAL }); }
    if (i % 2 === 0) { k.box(-.62, -.2, 1, 1.05, 1.7, 1.98, c.cloth, { cut: .012, open: ['-y'] }); k.face(above(-.6, -.42, 1.053, 1.72, 1.96), c.pale); k.face(above(-.4, -.22, 1.053, 1.72, 1.96), c.pale); }
    else { for (const x of n([.3], [.3], [.3, .52])) k.lathe('y', x, 1.84, [[1, .045], [1.1, .05]], c.trim, { n: n(6, 8, 12) }); }
  });
}

function dutyWall(k, c, t) {
  const { d, n, lamp, metal, pane, glyphs, slab, shade, rnd, plates } = t;
  k.box(-3, 3, 0, .18, -.4, .4, c.dark, { cut: .03, open: ['-y'] }); k.box(-3, 3, .18, 3.1, -.4, -.1, c.hullB, { cut: .04, open: ['-y'] }); k.box(-3, 3, 3.0, 3.2, -.4, .15, c.trim, { cut: .03 });
  k.within(p => [-p[0], p[1], -p[2] - .0], () => plates(front(-2.9, 2.9, .3, 2.9, .4), 6, 2, c.hull, { odd: c.accent, rise: .0005 }));
  // The slate: names in chalk, some struck through, one line left empty.
  slab(-2.8, -.5, .95, 2.85, -.1, .07, c.wood); k.face(front(-2.72, -.58, 1.03, 2.77, -.028), 0x22302f);
  const lines = n(6, 9, 12);
  for (let i = 0; i < lines; i++) { const y = 2.62 - i * 1.5 / lines, w = .5 + rnd() * .5; if (i === 4) { k.face(front(-2.55, -1.1, y - .012, y, -.024), shade(c.pale, .5)); continue; }
    k.face(front(-2.6, -2.6 + w, y - .05, y, -.024), shade(c.pale, .75)); k.face(front(-1.45, -1.45 + .2 + rnd() * .5, y - .05, y, -.024), shade(c.pale, .6)); if (i % 4 === 2) k.face(front(-2.64, -1.4, y - .032, y - .018, -.021), c.port); }
  // Roster lamps: one for each craft out.
  slab(-.35, 1.35, .95, 2.85, -.1, .05, c.dark);
  for (let i = 0; i < n(3, 4, 4); i++) for (let j = 0; j < n(3, 4, 5); j++) { const x = -.12 + i * 1.24 / (n(3, 4, 4) - 1), y = 1.2 + j * 1.35 / (n(3, 4, 5) - 1), on = rnd() > .3;
    if (d) k.lathe('z', x, y, [[-.05, .09], [-.01, .09], [-.01, .065]], c.trim, { n: n(6, 8, 12), caps: [false, false] });
    k.lathe('z', x, y, [[-.045, .065], [.0, .04]], on ? c.warm : shade(c.glass, .5), { n: n(6, 8, 12), m: on ? GLOW : METAL, caps: [false, true] }); }
  // Duty desk with two screens, and hooks for the flight coats.
  k.box(-.4, 2.9, .74, .82, -.1, .4, c.wood, { cut: .02 }); for (const x of [-.32, 2.78]) metal(x, x + .06, .18, .74, .28, .34, c.iron, { open: ['-y', '+y'] });
  for (const x of [1.55, 2.25]) { k.box(x, x + .58, 1.05, 1.5, -.1, .04, c.dark, { cut: .025, open: ['-z'] }); k.face(front(x + .05, x + .53, 1.1, 1.45, .045), shade(c.cool, .22), { m: GLOW }); glyphs(front(x + .08, x + .5, 1.13, 1.43, .05), n(2, 3, 5), c.cool); }
  metal(1.5, 2.9, 2.5, 2.55, -.1, -.02, c.steel);
  for (let i = 0; i < n(2, 3, 3); i++) { const x = 1.72 + i * .46; k.box(x - .16, x + .16, 1.66, 2.44, -.1, .06, i % 2 ? c.cloth : c.accent, { cut: .05, open: ['-z'] }); if (d) k.box(x - .1, x + .1, 2.4, 2.52, -.08, .05, c.pale, { cut: .03 }); }
  lamp(-2.7, 2.7, 2.93, 2.98, .02, .12, c.pale);
}

function blastGate(k, c, t) {
  const { d, n, lamp, metal, plates, pipe, shade, glyphs } = { ...t, pipe: k.pipe };
  // Clear way 6 m wide, 5 m high. The leaves are parked open along the piers.
  k.both(s => {
    k.box(3.06, 5, 0, 5.15, -.96, .96, c.hullB, { cut: .12, open: ['-y', '+y'] }); k.box(2.92, 5, 0, .5, -1, 1, c.dark, { cut: .05, open: ['-y'] });
    plates(front(3.15, 4.85, .7, 5.0, 1), 2, 4, c.hull, { odd: c.accent, rise: .0005 });
    k.within(p => [p[0], p[1], -p[2]], () => plates(front(3.15, 4.85, .7, 5.0, 1), 2, 4, c.hull, { rise: .0005 }));
    k.box(3.0, 3.55, .1, 4.95, -.28, .28, c.trim, { cut: .05 });
    for (let i = 0; i < n(3, 5, 9); i++) { const y = .4 + i * 4.3 / n(3, 5, 9); k.face([[2.995, y, .26], [2.995, y, -.26], [2.995, y + .24, -.26], [2.995, y + .24, .26]], i % 2 ? c.hazard : c.dark); }
    lamp(2.86, 3.0, 5.02, 5.14, -.7, .7, c.warm); lamp(4.1, 4.4, 6.5, 6.75, .7, 1, s > 0 ? c.starboard : c.port);
    k.pipe([[4.97, .5, .5], [4.97, 5.1, .5]], .03, c.steel, { n: 7 });
  });
  k.box(-5, 5, 5.15, 6.75, -.97, .97, c.hull, { cut: .15 }); k.box(-5, 5, 5.15, 5.3, -1, 1, c.trim, { cut: .03 }); k.box(-3, 3, 5, 5.15, -.7, .7, c.dark, { cut: .03 });
  for (const s of [0, 1]) k.within(s ? p => [-p[0], p[1], -p[2]] : p => p, () => { k.box(-2.4, 2.4, 5.45, 6.4, .9, .992, c.dark, { open: ['-z'] }); glyphs(front(-2.2, 2.2, 5.6, 6.25, .998), 1, c.warm); });
  k.box(-4, 4, 6.75, 7, -.6, .6, c.trim, { cut: .06 });
}

function revetment(k, c, t) {
  const { d, n, tone, lamp, rnd, shade } = t;
  // Blast wall for a parked ship: ribbed cast panels, sandbags, a cable tray.
  const prof = (x) => [[x, 0, 1.5], [x, .6, 1.5], [x, 3.3, .35], [x, 3.5, -.1], [x, 3.5, -.5], [x, 3.2, -.75], [x, 0, -1.1]];
  const bays = 4; for (let i = 0; i < bays; i++) { const a = -6 + i * 3, b = a + 3; k.loft([prof(a), prof(b)].map(r => r.map(p => [...p])), (r, s) => s === 1 ? tone(c.hull, .1) : s === 6 ? null : tone(c.hullB, .08), { crease: 20, caps: [i === 0, i === bays - 1], flip: true }); }
  for (let i = 0; i <= 4; i++) { const x = Math.max(-5.85, Math.min(5.85, -6 + i * 3)); k.loft([[x - .15], [x + .15]].map(([q]) => [[q, 0, 1.5], [q, .7, 1.5], [q, 3.36, .45], [q, 3.3, .2], [q, .7, 1.2], [q, 0, 1.2]]), c.trim, { crease: 20, flip: true }); }
  for (let i = 0; i < 4; i++) { const x = -4.5 + i * 3, y = 1.9, z = .95; if (d) t.pane([[x - .9, 1.2, 1.25], [x + .9, 1.2, 1.25], [x + .9, 2.6, .655], [x - .9, 2.6, .655]], { border: .08, deep: .08, frame: c.trim }); k.face([[x - .5, 1.5, 1.14], [x + .5, 1.5, 1.14], [x + .5, 2.2, .842], [x - .5, 2.2, .842]], i === 1 ? c.accent : c.dark); }
  const bags = (x0, count, rows, z) => { for (let j = 0; j < rows; j++) for (let i = 0; i < count - j; i++) { const w = .62, x = x0 + (i + j * .5) * w, r = tone(c.cloth, .25); k.box(x, x + w * .97, j * .24, j * .24 + .25, z - .2 + rnd() * .03, z + .2, r, { cut: .09, open: ['-y'] }); } };
  bags(-5.6, n(4, 5, 6), n(2, 3, 3), -1.3 + .0); bags(2.0, n(4, 5, 6), n(2, 3, 3), -1.3);
  k.pipe([[-6, .3, -1.02], [6, .3, -1.02]], .09, c.dark, { n: 7 }); for (const x of [-3, 3]) { k.box(x - .12, x + .12, 3.5, 3.62, -.42, -.18, c.dark); lamp(x - .08, x + .08, 3.62, 3.74, -.38, -.22, c.warm); }
}

function tender(k, c, t) {
  const { d, n, lamp, metal, plates, thruster, tank, hatch, rail, shade, dish, jets } = t;
  // Rescue tender, bow toward -Z: blunt tow bow, wide open work deck, side pods.
  const ring = (z, w, y0, y1, e = .5) => [[w, y0 + e, z], [w, y1 - e, z], [w - e, y1, z], [-w + e, y1, z], [-w, y1 - e, z], [-w, y0 + e, z], [-w + e, y0, z], [w - e, y0, z]];
  const body = [ring(-7, 1.0, 1.2, 2.3, .3), ring(-6.2, 1.9, .8, 2.9, .5), ring(-4.4, 2.25, .6, 3.5, .6), ring(-2, 2.3, .55, 3.6, .6), ring(-1.7, 2.3, .55, 2.0, .5), ring(3.4, 2.3, .55, 2.0, .5), ring(3.7, 2.3, .55, 2.9, .5), ring(5.6, 1.9, .8, 2.7, .5)];
  k.loft(body, (r, s) => r === 3 && s === 2 ? c.dark : r < 0 ? c.accent : s === 0 || s === 4 ? (r % 2 ? c.hull : c.trim) : s === 6 ? c.dark : c.hullB, { crease: 25, flip: false });
  // Wheelhouse glass and brow.
  t.pane([[1.25, 2.95, -6.05], [-1.25, 2.95, -6.05], [-1.45, 3.42, -4.75], [1.45, 3.42, -4.75]], { border: .08, deep: .04, frame: c.dark, lit: shade(c.cool, .35) });
  k.both(s => {
    t.pane([[2.262, 2.35, -4.2], [2.262, 2.35, -5.0], [2.262, 2.95, -4.7], [2.262, 2.95, -4.2]].map(p => p), { border: .05, deep: .04, frame: c.dark, lit: shade(c.cool, .3) });
    plates(right(2.302, 1.15, 2.95, -3.9, -2.05), 2, 2, c.hull, { odd: c.accent, rise: .0005 });
    // Engine pod on a stub, with the lifting ring the crews hang from.
    k.box(2.2, 3.2, 1.2, 1.55, 1.2, 3.8, c.hullB, { cut: .1 });
    k.lathe('z', 3.75, 1.45, [[-.2, .25], [.3, .62], [1, .78], [4.2, .78], [4.9, .62]], i => i === 2 ? c.trim : i === 0 ? c.accent : c.hull, { n: n(8, 12, 20), crease: 40, caps: [true, false] });
    thruster(3.75, 1.45, 4.7, 5.9, .66);
    for (const z of n([1.4], [1.4, 3.2], [1.4, 2.3, 3.2])) k.lathe('z', 3.75, 1.45, [[z, .8], [z + .18, .8]], c.dark, { n: n(8, 12, 20), caps: [true, true], m: METAL });
    lamp(4.5, 4.56, 1.35, 1.55, 1.9, 2.3, s > 0 ? c.starboard : c.port);
    rail([[2.15, 2.75, -1.5], [2.15, 2.75, 3.3]], n([[[2.15, 2.75, .9], [2.15, 2.0, .9]]], [[[2.15, 2.75, -.2], [2.15, 2.0, -.2]], [[2.15, 2.75, 1.8], [2.15, 2.0, 1.8]]], [-1.4, -.2, 1, 2.2, 3.2].map(z => [[2.15, 2.75, z], [2.15, 2.0, z]])), .035);
    k.pipe([[1.5, .6, -3.6], [1.9, .1, -3.9]], .1, c.steel); k.pipe([[1.6, .6, 3.4], [2.0, .1, 3.7]], .1, c.steel); k.box(1.6, 2.3, 0, .1, -4.3, -3.5, c.dark, { cut: .03, open: [] }); k.box(1.7, 2.4, 0, .1, 3.3, 4.1, c.dark, { cut: .03 });
  });
  if (d) { // Skin plates, access panels and a scuffed tow brow.
    k.both(() => { plates([[2.302, 1.12, 3.35], [2.302, 1.12, -1.65], [2.302, 1.48, -1.65], [2.302, 1.48, 3.35]], 7, 1, c.hullB, { odd: c.trim, rise: .012 }); if (d > 1) for (let i = 0; i < 9; i++) metal(2.3, 2.34, 1.55, 1.95, -1.5 + i * .55, -1.46 + i * .55, c.iron); });
    t.louvres([[1.5, 1.2, 5.62], [-1.5, 1.2, 5.62], [-1.5, 2.3, 5.62], [1.5, 2.3, 5.62]].map(([x, y, z]) => [-x, y, z]).reverse().reverse(), 7, c.trim);
    for (let i = 0; i < n(0, 3, 6); i++) k.box(-1.5 + i * 2.6 / n(1, 3, 6), -1.28 + i * 2.6 / n(1, 3, 6), 3.58, 3.66, -3.9, -2.6, i % 2 ? c.trim : c.dark, { cut: .02 });
  }
  // Work deck: winch, two lamp buoys on cradles, the tow arm.
  k.face(above(-2.1, 2.1, 2.006, -1.6, 3.4), c.deck); k.lathe('x', 2.35, -1.05, [[-.7, .36], [.7, .36]], c.cloth, { n: n(8, 12, 18) }); for (const x of [-.8, .8]) k.lathe('x', 2.35, -1.05, [[x - .07, .5], [x + .07, .5]], c.iron, { n: n(8, 12, 18), m: METAL });
  for (const x of [-1, 1]) { k.box(x - .45, x + .45, 2, 2.2, 1.2, 2.6, c.dark, { cut: .04 }); k.lathe('z', x, 2.62, [[1.1, .12], [1.3, .42], [2.3, .42], [2.5, .12]], c.accent, { n: n(8, 12, 18) }); k.lathe('z', x, 2.62, [[1.7, .44], [1.9, .44]], c.warm, { n: n(8, 12, 18), m: GLOW, caps: [false, false] }); }
  k.pipe([[0, 2.9, 4.3], [0, 3.9, 3.6], [0, 4.1, 1.0]], .13, c.hazard, { n: 8, m: 0 }); metal(-.14, .14, 3.6, 4.05, .85, 1.1, c.steel); k.pipe([[0, 3.6, .97], [0, 2.9, .97]], .03, c.steel, { n: 4 });
  hatch(2.3, 1.95, -2.9, .5, 1, n(8, 10, 18)); dish(.9, 3.6, -3, .5, .5); lamp(-.12, .12, 3.6, 3.85, -2.5, -2.26, c.warm);
  k.pipe([[-1, 3.55, -2.6], [-1, 4.6, -2.6]], .035, c.steel, { n: 5 });
  if (d > 1) for (const s of [-1, 1]) jets(s * 1.4, 2.0 - .0, -6.45, .12);
}

export const watch = { title: 'Night watch', assets: {
  'watch-hangar-bay': { title: 'Watch hangar bay', category: 'building', use: 'Vaulted hangar segment; chain along Z every 8 m.', reach: 1.6, grime: .1, minCut: .05, range: 45, tile: { z: 8 },
    boxes: [[-8, 0, -4, 8, .12, 4], [-8, 0, -4, -7.1, 4.2, 4], [7.1, 0, -4, 8, 4.2, 4]], openings: [{ along: 'z', x: [-6.7, 6.7], height: 4 }], sockets: { craft: [0, .12, 0], hoist: [1.9, 4.2, 0] }, build: hangarBay },
  'watch-control-tower': { title: 'Watch control tower', category: 'building', use: 'Landmark for a pilot school, base or command post.', reach: 1.8, minCut: .09, range: 70,
    boxes: [[-5, 0, -5, 5, .5, 5], [-3.7, .5, -3.7, 3.7, 4, 3.7], [-2.6, 4, -2.6, 2.6, 16, 2.6], [-4.5, 15.2, -4.5, 4.5, 21.2, 4.5]], sockets: { door: [2, .5, 4.6], lamp: [0, 21.4, 0] }, build: controlTower },
  'watch-command-table': { title: 'Lane chart table', category: 'interior', use: 'Briefing table; lanes as wires, lamps as beads, the lost ones red.', reach: .5, minCut: .02, range: 14,
    boxes: [[-1.7, 0, -1.7, 1.7, 1, 1.7]], sockets: { officer: [0, 0, -2.6], pilot: [0, 0, 2.6] }, build: commandTable },
  'watch-duty-wall': { title: 'Duty wall', category: 'interior', use: 'Slate of names, craft lamps, desk and coats. Backs onto a wall, faces +Z.', reach: .5, minCut: .025, range: 16,
    boxes: [[-3, 0, -.4, 3, 3.2, -.05], [-.4, 0, -.1, 2.9, .82, .4]], sockets: { read: [-1.6, 0, 1], clerk: [1.9, 0, 1] }, build: dutyWall },
  'watch-blast-gate': { title: 'Blast gate', category: 'building', use: 'Perimeter gate with its leaves parked open; 5.8 m clear.', reach: 1.2, minCut: .06, range: 40,
    boxes: [[-5, 0, -1, -2.9, 7, 1], [2.9, 0, -1, 5, 7, 1], [-2.9, 5, -1, 2.9, 7, 1]], openings: [{ along: 'z', x: [-2.9, 2.9], height: 5 }], build: blastGate },
  'watch-revetment': { title: 'Blast revetment', category: 'building', use: 'Wall between parked craft; chain along X every 12 m.', reach: 1, minCut: .07, range: 35, tile: { x: 12 },
    boxes: [[-6, 0, -1.5, 6, 1.6, 1.5], [-6, 1.6, -.8, 6, 3.5, 1]], build: revetment },
  'watch-tender': { title: 'Rescue tender', category: 'spacecraft', facing: '-Z', use: 'The wing’s one tender: tow bow, work deck, lamp buoys. Visual only, no flight data.', reach: 1, minCut: .05, range: 60,
    boxes: [[-2.3, 0, -7, 2.3, 3.6, 5.9], [-4.6, .6, -.2, 4.6, 2.3, 5.9]], sockets: { deck: [0, 2, .6], hatch: [3, 0, -2.9] }, build: tender },
} };
