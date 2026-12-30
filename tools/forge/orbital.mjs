// Orbital infrastructure: round pressure modules, ports and docking gear.
import { GLOW, METAL, MATTE, section } from './mesh.mjs';
import { cell, kit } from './parts.mjs';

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
    if (!side || !s) return s ? plates(q, 1, d > 1 ? 2 : 1, tone, { odd: c.hullB }) : k.face(q, c.dark);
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
  // Service runs and hand rails between the hoops.
  for (const [a, r, colour] of [[.9, .09, c.trim], [1.05, .06, c.second], [2.2, .09, c.accent], [4.1, .11, c.steel], [5.3, .11, c.steel]])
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
    if (i % 4 === 1 || i % 4 === 2) { k.box(10.05, 10.32, -.5, .5, -1.1, 1.1, c.dark, { cut: .08 }); lamp(10.3, 10.36, -.12, .12, -.8, .8, i % 4 === 1 ? c.cool : c.warm); }
    // Rib from belt to shoulder on both decks.
    if (i % 2) for (const s of [1, -1]) k.box(8.9, 9.42, Math.min(s, s * 5.6), Math.max(s, s * 5.6), -.16, .16, c.iron, { cut: .07, open: ['-x'], m: METAL });
  });
  // Upper deck, glazed control room and roof.
  k.lathe('y', 0, 0, [[10, 6.3], [10.05, 4]], c.deck, { n: round, caps: [false, false] });
  k.lathe('y', 0, 0, [[10, 4.35], [10.5, 4.35], [10.55, 4]], c.accent, { n: round, caps: [false, false], crease: 30 });
  t.drum('y', 0, 0, [10.5, 4], [12.1, 3.55], n / 2, (q, i) => d < 2 && i % 2 ? k.face(q, c.glass, { m: METAL }) : pane(q, { border: .1, deep: .1, frame: c.accent, lit: i % 5 === 1 ? c.cool : i % 5 === 3 ? c.pale : null }));
  k.lathe('y', 0, 0, [[12.1, 3.55], [12.12, 3.95], [12.4, 3.95], [12.75, 2.9], [13, 1.2]], c.accent, { n: round, crease: 30, caps: [false, true] });
  const deck = 6 * .95; if (d > 1) t.rail(Array.from({ length: 25 }, (_, i) => [Math.cos(Math.PI * i / 12) * deck, 10.75, Math.sin(Math.PI * i / 12) * deck]), Array.from({ length: 12 }, (_, i) => { const a = Math.PI * i / 6; return [[Math.cos(a) * deck, 10.75, Math.sin(a) * deck], [Math.cos(a) * deck, 10, Math.sin(a) * deck]]; }), .05);
  // Mast.
  k.lathe('y', 0, 0, [[12.95, .7], [13.5, .55], [13.8, .3], [21, .14]], c.steel, { n: t.sides(12), m: METAL, crease: 30 });
  metal(-2.5, 2.5, 17.5, 17.72, -.11, .11, c.iron, { cut: .05 }); metal(-.1, .1, 15.8, 16, -1.7, 1.7, c.iron, { cut: .05 });
  k.both(() => { k.pipe([[.2, 16.2, 0], [2.3, 17.5, 0]], .05, c.steel, { n: 5 }); k.pipe([[2.35, 17.6, 0], [2.35, 19.6, 0]], .05, c.steel, { n: 5 }); });
  if (d > 1) { t.dish(0, 15.9, 1.75, 1.2, .9); t.dish(0, 14.2, -1.0, .9, -.9); } lamp(-.28, .28, 21, 21.5, -.28, .28, c.port);
  for (const [x, z] of [[4.9, 1.6], [-4.6, -2.4], [1.4, -5]].slice(0, d + 1)) { k.box(x - .5, x + .5, 10, 10.9, z - .4, z + .4, c.hullB, { cut: .08, open: ['-y'] }); k.pipe([[x, 10.9, z], [x, 12.6, z]], .05, c.steel, { n: 5 }); }
  // Below: spindle, four tanks in hoops, tail lamp ring.
  k.lathe('y', 0, 0, [[-10, 6.3], [-10.05, 2.5]].reverse(), c.deck, { n: round, caps: [false, false] });
  k.lathe('y', 0, 0, [[-16, 1.6], [-15.85, 1.9], [-15.2, 2.5], [-10, 2.5]], c.iron, { n: round / 2, m: METAL, crease: 30 });
  for (const y of d > 1 ? [-11.2, -13.7] : [-12.4]) k.lathe('y', 0, 0, [[y - .16, 2.4], [y - .14, 2.8], [y + .14, 2.8], [y + .16, 2.4]], c.trim, { n: round / 2, caps: [false, false], crease: 30 });
  for (let i = 0; i < 4; i++) k.within(k.at(0, 0, 0, Math.PI * (i + .5) / 2), () => { t.tank('y', 4.2, 0, -14.6, -10, 1.5, i % 2 ? c.hull : c.second, d > 1 ? 16 : 6); k.pipe([[2.4, -14.9, 0], [4.2, -14.9, 0], [4.2, -14.5, 0]], .12, c.steel, { n: 6 }); });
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
