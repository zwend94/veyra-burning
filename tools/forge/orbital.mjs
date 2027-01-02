// Orbital infrastructure: round pressure modules, ports and docking gear.
import { GLOW, METAL, MATTE, section } from './mesh.mjs';
import { above, below, cell, front, kit, right } from './parts.mjs';

// Ring with a stepped flange about an axis: a coupling, clamp or hoop.
const flange = (k, axis, u, w, a0, a1, r, inner, colour, n, m = METAL) =>
  k.lathe(axis, u, w, [[a0, inner], [a0, r * .95], [a0 + .1, r], [a1 - .1, r], [a1, r * .95], [a1, inner]], colour, { n, m, caps: [false, false] });

// Thirty metre arm on +Z: ribbed pressure tube, collar, soft-dock ring, claws,
// and a service strut with its pad.
export function dockingArm(k, c, d) {
  const t = kit(k, c, d, 'docking-arm'), { plates, pane, lamp, metal } = t, n = d > 1 ? 16 : 12, round = d > 1 ? 32 : 12;
  const spans = [[0, 2], [2.8, 9], [9.8, 16], [16.8, 21.7]];
  spans.forEach(([a, b], s) => t.drum('z', 0, 0, [a, 1.6], [b, 1.6], n, (q, i) => {
    const side = i === 0 || i === n / 2, tone = i % 4 === 2 ? c.hullB : c.hull;
    if (!side || !s) return s ? plates(q, 1, d > 1 ? 2 : 1, tone, { odd: c.hullB }) : k.face(q, i % 2 ? c.trim : c.hullB);
    // One long window strip in each bay, in a flat raised frame.
    const lo = .16, hi = .84, across = (u0, u1) => cell(q, u0, u1, 0, 1);
    plates(across(0, lo), 1, 1, c.trim); plates(across(hi, 1), 1, 1, c.trim);
    const bays = d > 1 ? 4 : 2;
    for (let j = 0; j < bays; j++) pane(across(lo + (hi - lo) * j / bays, lo + (hi - lo) * (j + 1) / bays), { border: .06, deep: .08, lit: t.rnd() < .7 ? c.cool : t.rnd() < .5 ? c.warm : null });
  }));
  for (const z of [2, 9, 16]) {
    flange(k, 'z', 0, 0, z, z + .8, 2, 1.6, c.iron, round);
    k.lathe('z', 0, 0, [[z + .28, 2.0], [z + .3, 2.03], [z + .5, 2.03], [z + .52, 2.0]], c.hazard, { n: round, caps: [false, false] });
    if (d > 1) for (let i = 0; i < 12; i++) { const a = Math.PI * (i + .5) / 6; k.lathe('z', Math.cos(a) * 1.78, Math.sin(a) * 1.78, [[z - .05, .07], [z + .85, .07]], c.steel, { n: 6, m: METAL }); }
  }
  flange(k, 'z', 0, 0, 0, .35, 1.95, 1.5, c.dark, round);
  // Blanked inboard end: bulkhead, door seal and door.
  for (const [r, z, colour] of [[1.52, .06, c.hullB], [.98, .025, c.hazard], [.8, 0, c.hull]]) k.face(Array.from({ length: round }, (_, i) => { const a = -Math.PI * 2 * i / round; return [Math.cos(a) * r, Math.sin(a) * r, z]; }), colour);
  // Service runs and hand rails between the hoops.
  for (const [a, r, colour] of [[1.0, .11, c.trim], [2.2, .09, c.accent], [4.1, .11, c.steel], [5.3, .11, c.steel]])
    k.pipe([[Math.cos(a) * 1.7, Math.sin(a) * 1.7, .3], [Math.cos(a) * 1.7, Math.sin(a) * 1.7, 21.8]], r, colour, { n: 6, m: MATTE });
  k.both(() => { for (const [a, b] of spans.slice(1)) {
    const at = (r, z) => [Math.cos(1.25) * r, Math.sin(1.25) * r, z], gaps = d > 1 ? 4 : 1, posts = Array.from({ length: gaps + 1 }, (_, i) => a + .3 + (b - a - .6) * i / gaps);
    t.rail([at(1.92, a + .3), at(1.92, b - .3)], posts.map(z => [at(1.92, z), at(1.6, z)]));
  } });
  // Collar: flared shoulder, plated drum, exact outer hoops.
  const R = 2.897777 / Math.cos(Math.PI / round);
  k.lathe('z', 0, 0, [[21.6, 1.6], [21.75, 2.2], [22.3, 2.75]], c.hullB, { n: round, caps: [false, false], crease: 20 });
  t.drum('z', 0, 0, [22.7, 2.78], [25.2, 2.78], n, (q, i) => i % 4 === 2 ? t.louvres(q, 7) : i % 4 === 0 ? pane(q, { border: .22, deep: .1, frame: c.hullB, lit: c.warm }) : plates(q, 1, 2, i % 2 ? c.hull : c.hullB));
  for (const [z, colour] of [[22.25, c.dark], [25.15, c.trim]]) k.lathe('z', 0, 0, [[z, 2.6], [z, R * .97], [z + .1, R], [z + .4, R], [z + .5, R * .97], [z + .5, 2.6]], colour, { n: round, caps: [false, false] });
  // Soft-dock face: gasket, light ring, recessed hatch.
  k.lathe('z', 0, 0, [[25.65, 2.72], [26, 2.7], [26.12, 2.4], [26.85, 2.4], [27, 2.3]], (r) => r > 1 ? c.trim : c.hullB, { n: round, caps: [false, false], crease: 25 });
  k.lathe('z', 0, 0, [[27, 2.3], [27, 1.98]], c.rubber, { n: round, caps: [false, false] });
  k.lathe('z', 0, 0, [[27, 1.98], [27, 1.86]], c.pale, { n: round, m: GLOW, caps: [false, false] });
  k.lathe('z', 0, 0, [[27, 1.86], [27, 1.7], [26.5, 1.62], [26.5, 1.3], [26.62, 1.2], [26.62, .5], [26.7, .42]], r => [c.steel, c.dark, c.iron, c.hazard, c.hull, c.steel][r], { n: round, m: METAL, caps: [false, true], crease: 25, bore: true });
  if (d > 1) for (let i = 0; i < 6; i++) k.within(p => { const a = Math.PI * i / 3 + .3, co = Math.cos(a), si = Math.sin(a); return [p[0] * co - p[1] * si, p[0] * si + p[1] * co, p[2]]; }, () => { metal(.45, 1.2, -.07, .07, 26.6, 26.7, c.iron, { cut: .025 }); k.box(2.02, 2.26, -.2, .2, 26.9, 27.08, c.steel, { cut: .04 }); });
  k.both(s => {
    // Claw: shoulder, jaw, rubber shoe, ram and guide lamp.
    k.box(2.5, 3.17, -.55, .55, 24.7, 25.9, c.dark, { cut: .12 });
    k.loft([section(25.4, .3, -.3, .3, { low: .07, high: .07, x: 2.9 }), section(28.7, .3, -.3, .3, { low: .07, high: .07, x: 2.9 }), section(29.5, .2, -.2, .2, { low: .06, high: .06, x: 2.96 })], c.steel, { m: METAL, crease: 30 });
    for (const z of [26.3, 27.2, 28.1]) k.box(2.62, 3.19, -.315, .315, z, z + .28, c.hazard, { cut: .02, open: d > 1 ? [] : ['-z', '+z'] });
    k.box(2.6, 2.75, -.24, .24, 28.45, 29.25, c.rubber, { cut: .04 });
    for (const y of [-.46, .46]) { k.pipe([[2.62, y, 25.8], [2.74, y * .8, 27.1]], .075, c.steel, { n: 6 }); k.pipe([[2.6, y, 25.4], [2.68, y * .9, 26.4]], .12, c.dark, { n: 6 }); }
    k.box(2.66, 3.14, .28, .36, 28.55, 29.2, c.dark, { cut: .02 }); lamp(2.7, 3.1, .34, .39, 28.6, 29.15, s > 0 ? c.starboard : c.port);
  });
  // Strut and pad.
  k.loft([[-1.45, .75, 1.1], [-2.2, .42, .6], [-4.4, .42, .6], [-5.02, .8, 1.0]].map(([y, w, z]) => [[w, y, 11.5 + z], [w, y, 11.5 - z], [-w, y, 11.5 - z], [-w, y, 11.5 + z]]).reverse(), c.dark, { crease: 20, caps: [false, false], flip: true });
  k.both(() => { k.pipe([[.55, -1.4, 13.6], [1.5, -5, 12.2]], .09, c.steel, { n: 8 }); k.pipe([[.55, -1.4, 9.4], [1.5, -5, 10.8]], .09, c.steel, { n: 8 }); t.tank('y', 1.5, 11.5, -5.05, -3.6, .42, c.hullB, d > 1 ? 14 : 6); });
  k.box(-2.4, 2.4, -5.6, -5.15, 10.4, 12.6, c.second, { cut: .14 }); metal(-2.25, 2.25, -5.16, -5.02, 10.55, 12.45, c.iron, { cut: .04 });
  k.both(() => t.rail([[2.2, -4.3, 10.6], [2.2, -4.3, 12.4]], [10.6, 11.5, 12.4].map(z => [[2.2, -4.3, z], [2.2, -5.05, z]])));
  for (const x of [-1.6, 0, 1.6]) lamp(x - .2, x + .2, -5.45, -5.33, 12.56, 12.62, c.warm);
}

// Station core about Y: two window decks round a belt, glazed control room,
// tank farm below, and docking ports at the four compass points.
export function stationHub(k, c, d) {
  const t = kit(k, c, d, 'station-hub'), { plates, pane, lamp, metal } = t, n = d > 1 ? 24 : 16, round = n, neck = d > 1 ? 16 : 8;
  const port = i => { const a = (i / n * 4) % 1, off = Math.min(a, 1 - a) * Math.PI / 2; return off < .33; };
  for (const s of [1, -1]) k.within(p => [p[0], p[1] * s, p[2]], () => {
    // Window deck, ledge, plated deck, shoulder.
    t.drum('y', 0, 0, [1.05, 9], [1.7, 9], n, q => k.face(q, c.dark));
    t.drum('y', 0, 0, [1.7, 9], [3.3, 9], n, (q, i) => port(i) || (d < 2 && i % 2) ? k.face(q, c.hullB) : t.rnd() < .16 ? plates(q, 1, 1, c.accent) : pane(q, { border: .2, deep: .16, frame: c.hull, lit: t.rnd() < .62 ? (t.rnd() < .22 ? c.cool : c.warm) : null }));
    k.lathe('y', 0, 0, [[3.3, 9], [3.34, 9.22], ...(d > 1 ? [[3.6, 9.22]] : []), [3.64, 9]], c.trim, { n: round, caps: [false, false] });
    t.drum('y', 0, 0, [3.64, 9], [5.3, 9], n, (q, i) => d > 1 && i % 8 === 2 ? t.louvres(q, 5) : d > 1 ? plates(q, 1, 1, i % 5 === 0 ? c.hullB : c.hull, { odd: c.second }) : k.face(q, i % 2 ? c.hullB : c.hull));
    k.lathe('y', 0, 0, [[5.3, 9], ...(d > 1 ? [[5.75, 8.8]] : []), [6, 8.35]], c.hullB, { n: round, caps: [false, false], crease: 60 });
    t.drum('y', 0, 0, [6, 8.35], [6.35, 6.5], n, (q, i) => k.face(q, i % 2 ? c.deck : c.hullB));
    // Neck.
    t.drum('y', 0, 0, [6.35, 6.5], [8, 6.5], n / 2, (q, i) => d < 2 ? k.face(q, i % 2 ? c.hullB : c.dark) : i % 4 === 0 ? t.louvres(q, 5) : plates(q, 1, 1, c.hullB));
    t.drum('y', 0, 0, [8, 6.5], [9.35, 6.5], n / 2, (q, i) => { pane(q, { border: .22, deep: .12, frame: c.hullB, lit: t.rnd() < .5 ? c.warm : null }); });
    k.lathe('y', 0, 0, [[9.35, 6.5], [9.4, 6.75], [9.75, 6.75], [10, 6.3]], c.trim, { n: round, caps: [false, false], crease: 30 });
  });
  // Belt with running lamps and thruster quads.
  k.lathe('y', 0, 0, [[-1.05, 9], [-1, 9.9], [-.75, 10.2], [.75, 10.2], [1, 9.9], [1.05, 9]], c.trim, { n: round, caps: [false, false], crease: 30 });
  for (let i = 0; i < 16; i++) k.within(k.at(0, 0, 0, Math.PI * (i + .5) / 8), () => {
    if (i % 4 === 1 || i % 4 === 2) { k.box(10.05, 10.32, -.5, .5, -1.1, 1.1, c.dark, { cut: d > 1 ? .08 : 0, open: ['-x'] }); lamp(10.3, 10.36, -.12, .12, -.8, .8, i % 4 === 1 ? c.cool : c.warm); }
    // Rib from belt to shoulder on both decks.
    if (i % 2) for (const s of [1, -1]) k.box(8.8, 9.45, Math.min(s, s * 5.34), Math.max(s, s * 5.34), -.3, .3, c.trim, { cut: d > 1 ? .07 : 0, open: ['-x'] });
  });
  // Four radiator vanes between the ports: the hub reads as a cross from above.
  for (let i = 0; i < 4; i++) k.within(k.at(0, 0, 0, Math.PI * (i + .5) / 2), () => {
    if (d > 1) for (const y of [-2.6, 2.6]) metal(8.9, 11, y - .18, y + .18, -.18, .18, c.iron, { open: ['-x', '+x'] });
    k.box(d > 1 ? 10.9 : 8.9, 13.4, -3.8, 3.8, -.1, .1, c.hull);
    if (d > 1) for (const y of [-2.6, 0, 2.6]) k.box(10.95, 13.45, y - .28, y + .28, -.17, .17, c.iron);
    else for (const z of [-.13, .13]) k.face([[11, -.35, z], [13.3, -.35, z], [13.3, .35, z], [11, .35, z]].map((p, j, q) => z > 0 ? p : q[3 - j]), c.iron);
  });
  // Upper deck, glazed control room and roof.
  k.lathe('y', 0, 0, [[10, 6.3], [10.05, 4]], c.deck, { n: round, caps: [false, false] });
  k.lathe('y', 0, 0, [[10, 4.35], [10.5, 4.35], [10.55, 4]], c.accent, { n: round, caps: [false, false], crease: 30 });
  t.drum('y', 0, 0, [10.5, 4], [12.1, 3.55], n / 2, (q, i) => d < 2 && i % 2 ? k.face(q, c.glass, { m: METAL }) : pane(q, { border: .1, deep: .1, frame: c.accent, lit: i % 5 === 1 ? c.cool : i % 5 === 3 ? c.pale : null }));
  k.lathe('y', 0, 0, [[12.1, 3.55], [12.12, 3.95], [12.4, 3.95], [12.75, 2.9], [13, 1.2]], c.accent, { n: round, crease: 30, caps: [false, true] });
  const deck = 6 * .95; if (d > 1) t.rail(Array.from({ length: 25 }, (_, i) => [Math.cos(Math.PI * i / 12) * deck, 10.75, Math.sin(Math.PI * i / 12) * deck]), Array.from({ length: 12 }, (_, i) => { const a = Math.PI * i / 6; return [[Math.cos(a) * deck, 10.75, Math.sin(a) * deck], [Math.cos(a) * deck, 10, Math.sin(a) * deck]]; }), .05);
  // Mast.
  k.lathe('y', 0, 0, [[12.95, .85], [13.5, .72], [13.8, .46], [21, .26]], c.steel, { n: t.sides(12), m: METAL, crease: 30 });
  metal(-2.5, 2.5, 17.5, 17.72, -.11, .11, c.iron, { cut: .05 }); metal(-.1, .1, 15.8, 16, -1.7, 1.7, c.iron, { cut: .05 });
  k.both(() => { k.pipe([[.2, 16.2, 0], [2.3, 17.5, 0]], .05, c.steel, { n: 5 }); k.pipe([[2.35, 17.6, 0], [2.35, 19.6, 0]], .05, c.steel, { n: 5 }); });
  if (d > 1) { t.dish(0, 15.9, 1.75, 1.2, .9); t.dish(0, 14.2, -1.0, .9, -.9); } lamp(-.28, .28, 21, 21.5, -.28, .28, c.port);
  for (const [x, z] of [[4.9, 1.6], [-4.6, -2.4], [1.4, -5]].slice(0, d + 1)) { k.box(x - .5, x + .5, 10, 10.9, z - .4, z + .4, c.hullB, { cut: .08, open: ['-y'] }); k.pipe([[x, 10.9, z], [x, 12.6, z]], .05, c.steel, { n: 5 }); }
  // Below: spindle, four tanks in hoops, tail lamp ring.
  k.lathe('y', 0, 0, [[-10, 6.3], [-10.05, 2.5]].reverse(), c.deck, { n: round, caps: [false, false] });
  k.lathe('y', 0, 0, [[-16, 1.6], [-15.85, 1.9], [-15.2, 2.5], [-10, 2.5]], c.iron, { n: round / 2, m: METAL, crease: 30 });
  for (const y of d > 1 ? [-11.2, -13.7] : [-12.4]) k.lathe('y', 0, 0, [[y - .16, 2.4], [y - .14, 2.8], [y + .14, 2.8], [y + .16, 2.4]], c.trim, { n: round / 2, caps: [false, false], crease: 30 });
  for (let i = 0; i < 4; i++) k.within(k.at(0, 0, 0, Math.PI * (i + .5) / 2), () => { t.tank('y', 4.2, 0, -14.6, -10, 1.5, i % 2 ? c.hull : c.second, d > 1 ? 16 : 6); if (d > 1) k.pipe([[2.4, -14.9, 0], [4.2, -14.9, 0], [4.2, -14.5, 0]], .12, c.steel, { n: 6 }); });
  k.lathe('y', 0, 0, [[-15.6, 2.3], [-15.35, 2.44]], c.cool, { n: round / 2, m: GLOW, caps: [false, false] });
  // Ports.
  for (let i = 0; i < 4; i++) k.within(k.at(0, 0, 0, Math.PI * i / 2), () => {
    k.lathe('x', 0, 0, [[8.6, 3.45], [9.2, 3.05], [10.5, 3.05], [10.5, 3.2], [11, 3.2], [11.4, 2.85]], r => r < 1 ? c.hullB : r === 3 ? c.trim : c.steel, { n: neck, m: METAL, crease: 25, caps: [false, false] });
    k.lathe('x', 0, 0, [[11.4, 2.85], [11.4, 2.45]], c.rubber, { n: neck, caps: [false, false] });
    k.lathe('x', 0, 0, [[11.4, 2.45], [11.4, 2.3]], c.pale, { n: neck, m: GLOW, caps: [false, false] });
    k.lathe('x', 0, 0, [[11.4, 2.3], [10.9, 2.15], [10.9, 1.3]], c.dark, { n: neck, crease: 25, caps: [false, false], bore: true });
    k.lathe('x', 0, 0, [[10.9, 1.3], [11.05, 1.2], [11.05, .45]], c.hull, { n: neck, caps: [false, false], crease: 25 }); k.lathe('x', 0, 0, [[11.05, .45], [11.07, .02]], c.warm, { n: neck, m: GLOW, caps: [false, false] });
    if (d > 1) for (let j = 0; j < 4; j++) { const a = Math.PI * (j + .5) / 2; k.box(9.5, 10.4, Math.cos(a) * 3 - .2, Math.cos(a) * 3 + .2, Math.sin(a) * 3 - .2, Math.sin(a) * 3 + .2, c.dark, { open: ['-x'] }); }
  });
}

// Forty-five degrees of habitat ring, radius 40 about Y, with bulkhead ends and
// the spoke that joins it to a hub port. Eight close the circle.
export function habitatRing(k, c, d) {
  const t = kit(k, c, d, 'station-ring'), { plates, pane, louvres, lamp, metal } = t;
  const R = 40, span = Math.PI / 4, n = d > 1 ? 12 : 6;
  const point = (a, [r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r];
  // One patch of skin between two points of the cross-section, bay i.
  const skin = (i, p, q) => { const a = -span / 2 + i * span / n, b = a + span / n; return [point(a, p), point(b, p), point(b, q), point(a, q)]; };
  const O = R + 4 - .05, I = R - 4 + .05, H = 3.93, light = () => t.rnd() < .62 ? (t.rnd() < .22 ? c.cool : c.warm) : null;
  const strip = (q, m, o) => { for (let j = 0; j < m; j++) pane(cell(q, j / m, (j + 1) / m, 0, 1), { border: .14, deep: .14, frame: c.hull, lit: light(), ...o }); };
  for (let i = 0; i < n; i++) {
    // Outer wall: skirt, cabins, belt, promenade, accent stripe, cornice.
    plates(skin(i, [O, -3], [O, -2.05]), 2, 1, i % 3 ? c.hullB : c.hull, { odd: c.second });
    strip(skin(i, [O, -2.05], [O, -.7]), 3);
    plates(skin(i, [O, -.7], [O, .35]), 1, 1, i % 4 === 1 ? c.accent : c.hull);
    strip(skin(i, [O, .35], [O, 1.95]), 2, { border: .16 });
    k.face(skin(i, [O, 1.95], [O, 2.3]), c.hullB);
    k.face(skin(i, [R + 4.04, 2.3], [R + 4.04, 2.7]), c.trim); k.face(skin(i, [R + 4.04, 2.7], [O, 2.74]), c.trim); k.face(skin(i, [O, 2.26], [R + 4.04, 2.3]), c.trim);
    k.face(skin(i, [O, 2.74], [O, 3]), c.hullB);
    // Shoulders, inner wall with garden glazing, shoulders.
    i % 4 === 2 ? louvres(skin(i, [O, 3], [R + 2.4, H]), 4) : plates(skin(i, [O, 3], [R + 2.4, H]), 1, 1, c.hullB);
    plates(skin(i, [R - 2.4, H], [I, 3]), 1, 1, c.hullB);
    k.face(skin(i, [I, 3], [I, 1.7]), c.hull); strip(skin(i, [I, 1.7], [I, -.9]), 2, { frame: c.trim, lit: i % 3 ? c.pale : c.cool }); plates(skin(i, [I, -.9], [I, -3]), 1, 1, c.hullB);
    for (const [p, q] of [[[I, -3], [R - 2.4, -H]], [[R + 2.4, -H], [O, -3]]]) k.face(skin(i, p, q), i % 2 ? c.dark : c.deck);
    // Roof: two plated walks either side of a service channel.
    plates(skin(i, [R + 2.4, H], [R + .9, H]), 1, 1, c.hull, { odd: c.hullB }); k.face(skin(i, [R + .9, H], [R - .9, H]), c.seam); plates(skin(i, [R - .9, H], [R - 2.4, H]), 1, 1, c.hull, { odd: c.hullB });
    // Belly: plating with radiators.
    i % 3 === 1 ? louvres(skin(i, [R - 2.4, -H], [R + 2.4, -H]), 9, c.iron) : plates(skin(i, [R - 2.4, -H], [R + 2.4, -H]), 1, 2, c.deck);
  }
  const round = (r, y) => Array.from({ length: n + 1 }, (_, i) => point(-span / 2 + i * span / n, [r, y]));
  for (const [r, y, w, colour] of [[R + .45, H - .06, .12, c.steel], [R, H - .1, .16, c.second], [R - .5, H - .04, .1, c.accent], ...(d > 1 ? [[R + 1.2, -3.86, .13, c.steel], [R - 1.2, -3.86, .13, c.second]] : [])]) k.pipe(round(r, y), w, colour, { n: 6 });
  // Frames round the section; the end pair closes on the bulkheads.
  const hoop = [[4.08, 3.04], [2.44, 4], [-2.44, 4], [-4.08, 3.04], [-4.08, -3.04], [-2.44, -4], [2.44, -4], [4.08, -3.04]];
  const rib = (x0, x1, colour) => {
    const ring = (x, f) => hoop.map(([z, y]) => [x, y * f, R + z * f]);
    k.loft([ring(x0, .9), ring(x0, 1), ring(x1, 1), ring(x1, .9)], colour, { caps: [false, false], crease: 20, wear: .8, flip: true });
  };
  for (const a of [-1, 0, 1]) k.within(k.at(0, 0, 0, a * span / 4), () => {
    rib(-.16, .16, c.trim); lamp(-.1, .1, 2.35, 2.65, R + 4.02, R + 4.07, c.hazard);
    if (d > 1) for (const z of [R + 1.6, R - 1.6]) k.box(-.75, -.2, H - .05, H + .06, z - .3, z + .3, c.dark, { open: ['-y'] });
  });
  k.both(s => k.within(k.at(0, 0, 0, span / 2), () => {
    rib(-.4, 0, c.accent);
    // Bulkhead: stepped wall, coupling ring, pressure door, lamps and tanks.
    k.face(hoop.map(([z, y]) => [-.12, y * .93, R + z * .93]).reverse(), c.dark);
    const m = t.sides(24);
    k.lathe('x', 0, R, [[-.12, 2.9], [.15, 2.6], [.15, 2.45], [.42, 2.4], [.55, 2.25], [.55, 2]], r => [c.hullB, c.trim, c.hull, c.steel, c.rubber][r], { n: m, crease: 25, caps: [false, false] });
    k.lathe('x', 0, R, [[.55, 2], [.55, 1.9]], c.pale, { n: m, m: GLOW, caps: [false, false] });
    k.lathe('x', 0, R, [[.55, 1.9], [.1, 1.75], [.1, 1.2]], c.iron, { n: m, m: METAL, crease: 25, bore: true, caps: [false, false] });
    k.lathe('x', 0, R, [[.1, 1.2], [.25, 1.1], [.25, .4]], r => r ? c.hull : c.hazard, { n: m, crease: 25, caps: [false, false] });
    k.lathe('x', 0, R, [[.25, .4], [.29, .02]], c.warm, { n: m, m: GLOW, caps: [false, false] });
    for (const z of [-1, 1]) {
      lamp(-.12, .02, -.5, .5, R + z * 3.2 - .12, R + z * 3.2 + .12, s > 0 ? c.starboard : c.port);
      for (const y of [-2.7, 2.7]) k.box(-.12, .12, y - .3, y + .3, R + z * 2.3 - .5, R + z * 2.3 + .5, c.second, { cut: .06, open: ['-x'] });
      if (d > 1) k.pipe([[.05, -2.5, R + z * 2.75], [.18, -1.2, R + z * 2.95], [.18, 1.2, R + z * 2.95], [.05, 2.5, R + z * 2.75]], .07, c.steel, { n: 6 });
    }
  }));
  // Rooftop plant: lift head, skylight, aerial.
  for (const [a, w, tall, colour] of [[-.26, .8, .06, c.accent], [.27, .8, .06, c.second]]) k.within(k.at(0, 0, 0, a), () => { k.box(-w, w, H - .1, H + tall, R - 2.1, R - 1.1, colour, { cut: .03, open: ['-y'] }); });
  // Spoke: lift tube inside an open girder, flared where it meets the ring.
  t.truss(11.3 + .09, 35.9, .9, -.9, .9, d > 1 ? 9 : 4, .15);
  metal(-1, 1, -1, 1, 11.3, 11.75, c.iron, { cut: .08 });
  k.lathe('z', 0, 0, [[11.7, .7], [36, .7]], c.hull, { n: t.sides(12), caps: [false, false] });
  for (let i = 0; i < (d > 1 ? 5 : 3); i++) { const z = 14 + i * (d > 1 ? 4.4 : 8.8); flange(k, 'z', 0, 0, z, z + .5, .8, .6, c.second, t.sides(12)); k.lathe('z', 0, 0, [[z + 1.3, .73], [z + 2.3, .73]], c.cool, { n: t.sides(12), m: GLOW, caps: [false, false] }); }
  k.lathe('z', 0, 0, [[33.6, 1.1], [34, 1.35], [35.2, 1.6], [36.1, 2.5]], r => r === 1 ? c.hull : c.trim, { n: t.sides(20), crease: 25, caps: [true, false] });
}

// Hangar slung under a station: mouth on -Z, floor at y = 0, clear pad in the
// middle. Skinned outside as well as in.
export function hangarBay(k, c, d) {
  const t = kit(k, c, d, 'hangar-bay'), { plates, pane, louvres, lamp, metal } = t;
  const facing = (x0, x1, y0, y1, z) => [[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]];
  // Plating that the medium variant draws flat.
  const skin = d > 1 ? plates : (q, _u, _v, colour) => k.face(q, colour);
  const glazing = (q, n, o) => { for (let j = 0; j < n; j++) pane(cell(q, j / n, (j + 1) / n, 0, 1), o); };
  const mark = (x0, x1, z0, z1, colour, y = .03) => k.face(above(x0, x1, y, z0, z1), colour, { ao: false });
  // Deck and pad markings.
  plates(above(-11.7, 11.7, 0, -9.6, 9.6), 6, d > 1 ? 5 : 6, c.deck, { gap: .04, rise: .015, odd: c.dark });
  k.face(below(-12.6, 12.6, -.02, -10.6, 10), c.dark);
  for (const [a, b] of [[-6, -5.7], [5.7, 6]]) { mark(-6, 6, a, b, c.hazard); mark(a, b, -6, 6, c.hazard); }
  mark(-.15, .15, -9, -6, c.hazard);
  if (d > 1) for (const x of [-3, 3]) for (let z = -5; z < 5; z += 2) mark(x - .1, x + .1, z, z + 1, c.hull);
  for (const z of [-4.8, 0, 4.8]) k.both(() => lamp(6.5, 6.7, 0, .05, z - .5, z + .5, c.cool));
  // Side walls, inside then outside.
  k.both(s => {
    const bays = 4, step = 19.2 / bays;
    for (let i = 0; i < bays; i++) {
      const a = -9.6 + i * step, b = a + step, wall = (y0, y1) => right(-11.7, y0, y1, a, b), hull = (y0, y1) => right(12.32, y0, y1, a, b);
      skin(wall(0, 1.9), 2, 1, c.dark, { odd: c.second }); pane(cell(wall(1.9, 3.6), .12, .88, 0, 1), { border: .12, deep: .1, frame: c.trim, lit: i % 2 ? c.cool : null });
      k.face(cell(wall(1.9, 3.6), 0, .12, 0, 1), c.hullB); k.face(cell(wall(1.9, 3.6), .88, 1, 0, 1), c.hullB);
      skin(wall(3.6, 6.9), 2, 1, c.hullB); k.face(wall(6.9, 7.2), c.dark); k.face(wall(7.2, 7.45), c.warm, { m: GLOW }); i === 2 ? louvres(wall(7.45, 9.8), 6) : skin(wall(7.45, 9.8), 1, 1, c.dark);
      skin(hull(-.02, 2.2), 1, 1, c.trim); plates(hull(2.2, 6.4), 2, 2, i % 2 ? c.hull : c.hullB, { odd: c.second }); if (i === 1) louvres(hull(6.4, 10.4), 7, c.iron); else {
        skin(hull(6.4, 7.5), 1, 1, c.hull); k.face(hull(7.5, 8.9), c.dark); skin(hull(8.9, 10.4), 1, 1, c.hull);
        for (let j = 0; j < 4; j++) k.face(right(12.345, 7.75, 8.65, a + .5 + j * 1.05, a + 1.2 + j * 1.05), (i + j) % 3 ? c.warm : c.cool, { m: GLOW });
      }
      metal(-11.75, -11.2, 0, 9.8, a - .2, a + .2, c.iron, { cut: d > 1 ? .08 : 0, open: ['-x', '-y', '+y'] });
      metal(12.2, 12.6, -.02, 10.5, a - .18, a + .18, c.iron, { cut: d > 1 ? .08 : 0, open: ['-x', '-y'] });
    }
    k.box(12.3, 12.55, 6.25, 6.6, -9.6, 9.4, c.trim, { open: ['-x'] });
    metal(11.9, 12.6, -.02, 10.55, 9.3, 10, c.iron, { cut: .12, open: ['-y'] });
    k.pipe([[-11.45, 8.2, -9.5], [-11.45, 8.2, 9.6]], .14, c.second, { n: 6 }); if (d > 1) k.pipe([[-11.5, 8.6, -9.5], [-11.5, 8.6, 9.6]], .09, c.accent, { n: 6 });
    t.tank('z', 12.2, 1.4, -6.5, 5.5, .38, c.hullB);
  });
  // Rear wall, control gallery and stair.
  for (let i = 0; i < 4; i++) { const a = -11.7 + i * 5.85; skin(facing(a, a + 5.85, 0, 4.4, 9.6), 2, 1, c.dark, { odd: c.second }); skin(facing(a, a + 5.85, 7.4, 9.8, 9.6), 1, 1, c.hullB); glazing(facing(a, a + 5.85, 4.7, 7.4, 9.6), d + 1, { border: .16, deep: .14, frame: c.hullB, lit: i === 1 ? c.warm : i === 2 ? c.cool : null }); }
  k.box(-11.7, 11.7, 4.42, 4.7, 7.5, 9.7, c.iron, { cut: .05, open: ['-x', '+x', '+z'] });
  k.box(-11.7, 11.7, 4.46, 4.62, 7.42, 7.52, c.hazard, { open: ['-x', '+x', '+z'] });
  const posts = d > 1 ? 9 : 3; for (const y of [5.2, 5.75]) if (d > 1 || y > 5.5) t.rail([[-11.6, y, 7.6], [11.6, y, 7.6]], y > 5.5 ? Array.from({ length: posts }, (_, i) => { const x = -11.2 + 22.4 * i / (posts - 1); return [[x, y, 7.6], [x, 4.7, 7.6]]; }) : []);
  for (const x of [-7, 0, 7]) metal(x - .14, x + .14, 0, 4.45, 7.7, 7.98, c.iron, { cut: .04, open: ['-y', '+y'] });
  // Rear of the hull.
  for (let i = 0; i < 4; i++) { const a = -12.32 + i * 6.16; skin(front(a, a + 6.16, -.02, 4.2, 9.75), 2, 1, i % 2 ? c.hull : c.hullB, { odd: c.second }); i === 1 || i === 2 ? glazing(front(a, a + 6.16, 4.2, 7.4, 9.75), d + 1, { border: .22, deep: .15, frame: c.hull, lit: i === 1 ? c.warm : null }) : louvres(front(a, a + 6.16, 4.2, 7.4, 9.75), 6, c.iron); skin(front(a, a + 6.16, 7.4, 10.4, 9.75), 1, 1, c.hullB); }
  for (const x of [-6.16, 0, 6.16]) metal(x - .2, x + .2, -.02, 10.5, 9.7, 10, c.iron, { cut: .06, open: ['-z', '-y'] });
  // Ceiling with beams, light panels and a travelling crane; roof above.
  k.face(below(-11.7, 11.7, 9.8, -9.6, 9.6), c.dark);
  for (let z = -7; z < 9; z += 4.8) {
    metal(-11.6, 11.6, 9.4, 9.82, z - .22, z + .22, c.iron, { cut: .05, open: ['-x', '+x', '+y'] });
    for (const x of [-6, 0, 6]) { if (d > 1) k.box(x - 1.5, x + 1.5, 9.62, 9.81, z + .7, z + 1.5, c.hullB, { open: ['+y'] }); lamp(x - 1.35, x + 1.35, 9.58, d > 1 ? 9.64 : 9.79, z + .82, z + 1.38, c.pale); }
  }
  k.both(() => metal(10.6, 10.9, 8.75, 9.1, -8.8, 7.2, c.steel, { cut: .04 }));
  k.box(-10.8, 10.8, 8.5, 9, 2.6, 3.1, c.hazard, { cut: .06 }); k.box(-5.6, -4.2, 8, 8.55, 2.35, 3.35, c.dark, { cut: .08 });
  if (d > 1) { k.pipe([[-4.9, 8, 2.85], [-4.9, 6.6, 2.85]], .04, c.steel, { n: 5 }); k.box(-5.1, -4.7, 6.2, 6.6, 2.7, 3, c.hazard, { cut: .06 }); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q = above(-12.32 + i * 6.16, -6.16 + i * 6.16, 10.42, -9.6 + j * 6.45, -3.15 + j * 6.45); i === 1 && j === 1 ? louvres(q, 8, c.iron) : skin(q, 2, 1, i === j ? c.trim : (i + j) % 2 ? c.hull : c.hullB); }
  for (const x of [-6.16, 0, 6.16]) metal(x - .16, x + .16, 10.38, 10.6, -9.6, 9.9, c.iron, { cut: .05, open: ['-y'] });
  // Roof paint: warning edge over the mouth, a bay mark and two vent grilles.
  const roof = (x0, x1, z0, z1, colour) => k.face(above(x0, x1, 10.45, z0, z1), colour, { ao: false });
  for (let x = d > 1 ? -11.4 : -9.8; x < 11; x += d > 1 ? 2.8 : 5.6) roof(x, x + (d > 1 ? 1.4 : 2.8), -9.4, -8.5, c.hazard);
  for (const [a, b] of [[-4.6, -4.1], [4.1, 4.6]]) { roof(a, b, -6.6, -4, c.hazard); roof(a, b, 4, 6.6, c.hazard); }
  for (const [a, b] of [[-4.1, -2], [2, 4.1]]) { roof(a, b, -6.6, -6.1, c.hazard); roof(a, b, 6.1, 6.6, c.hazard); }
  for (const x of [-9.6, 7]) for (let i = 0; i < (d > 1 ? 4 : 2); i++) roof(x, x + 2.6, -1.8 + i * (d > 1 ? .95 : 1.9), -1.25 + i * (d > 1 ? .95 : 1.9), c.dark);
  // Mouth: braced posts, lintel, sign, warning bars and field edge.
  k.both(s => {
    k.box(11.4, 12.6, -.02, 10.6, -10.6, -9.6, c.trim, { cut: .16, open: ['-y'] });
    k.box(11.36, 12.2, .1, 2.2, -10.55, -9.7, c.iron, { cut: .05 });
    for (let i = 0; i < (d > 1 ? 5 : 3); i++) { const y = 3 + i * (d > 1 ? .8 : 1.4); k.face([[12.4, y, -10.606 + .001], [11.6, y + .35, -10.605], [11.6, y + .7, -10.605], [12.4, y + .35, -10.605]].map(p => [p[0], p[1], -10.6]), c.hazard, { ao: false }); }
    lamp(11.3, 11.42, .3, 9.2, -10.2, -10.05, c.cool); lamp(11.8, 12.2, 8.6, 9, -10.6, -10.5, s > 0 ? c.starboard : c.port);
  });
  k.box(-11.4, 11.4, 9.3, 10.55, -10.5, -9.6, c.hull, { cut: .12, open: ['-x', '+x'] }); k.box(-4, 4, 9.45, 10.4, -10.58, -10.45, c.dark, { cut: .05 }); t.glyphs(facing(-3.7, 3.7, 9.55, 10.3, -10.59), 1, c.pale);
  for (const x of [-8, -6, 6, 8]) lamp(x - .5, x + .5, 9.27, 9.33, -10.2, -9.9, c.pale);
  metal(-11.4, 11.4, -.01, .04, -10.5, -9.6, c.iron, { cut: .02 }); lamp(-11.3, 11.3, .03, .06, -9.95, -9.75, c.cool);
  // Stores along the walls, clear of the pad.
  k.box(-11, -8.4, .02, 1.3, 7.9, 9.4, c.second, { cut: d > 1 ? .06 : 0 }); k.box(-10.8, -9.2, 1.3, 2.3, 8, 9.2, c.accent, { cut: d > 1 ? .06 : 0 }); k.box(8.6, 10.9, .02, 1.6, 7.9, 9.4, c.hullB, { cut: d > 1 ? .06 : 0 });
  for (const [x, z] of [[-10.6, 4.6], [-10.6, 5.8], [10.4, 3.4]]) t.tank('y', x, z, .02, 1.7, .5, c.trim, d > 1 ? 14 : 6);
  k.box(9.3, 10.9, .02, .95, -5.6, -2.6, c.iron, { cut: .05 }); k.box(9.2, 11, .95, 1.05, -5.7, -2.5, c.wood, { cut: .02 }); lamp(10.7, 10.95, 1.05, 1.7, -4.8, -3.6, c.cool);
}
