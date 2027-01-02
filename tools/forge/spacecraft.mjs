// Civil spacecraft. Nose toward -Z. Working craft only: no weapon geometry.
import { GLOW, METAL, MATTE, section } from './mesh.mjs';
import { cell, kit } from './parts.mjs';

// Point rows shared by every flank and roof of a hull made from section() rings.
const flank = (rings, r, side) => { const n = rings[r].length, j = (side + 1) % n; return [rings[r][side], rings[r][j], rings[r + 1][j], rings[r + 1][side]]; };

// Crew block, girder spine with four clamped pods, engine block and twin bells.
export function cargoTug(k, c, d) {
  const t = kit(k, c, d, 'cargo-tug'), { metal, lamp, plates, pane } = t;
  // Crew block.
  const cab = [
    section(-6.92, 1.45, -1.0, .1, { low: .3, high: .25 }), section(-6.62, 1.95, -1.32, .42, { low: .42, high: .34 }),
    section(-5.5, 2.34, -1.55, 1.62, { low: .55, high: .55 }), section(-5.1, 2.4, -1.6, 1.8, { low: .6, high: .6 }),
    section(-2.75, 2.4, -1.6, 1.8, { low: .6, high: .6 }), section(-2.1, 1.75, -1.25, 1.35, { low: .5, high: .5 })];
  const own = (r, s) => (r === 1 && s <= 2) || (r === 3 && [0, 1, 2, 3, 7].includes(s)) || (r === 1 && (s === 3 || s === 7));
  k.loft(cab, (r, s) => own(r, s) ? null : r === cab.length ? c.dark : r === 4 ? c.hullB : r === 0 || r === -1 ? c.trim : [4, 5, 6].includes(s) ? c.hullB : c.hull, { crease: 25 });
  // Wrap-round windscreen under a brow.
  const front = flank(cab, 1, 1);
  for (let i = 0; i < 3; i++) pane(cell(front, i / 3, (i + 1) / 3, .1, .92), { border: .065, deep: .09 });
  k.face(cell(front, 0, 1, 0, .1), c.dark); k.face(cell(front, 0, 1, .92, 1), c.dark);
  for (const s of [0, 2]) pane(flank(cab, 1, s), { border: .08, deep: .07 });
  for (const s of [3, 7]) { const q = flank(cab, 1, s); k.face(q, c.hull); }
  k.loft([section(-5.92, 1.72, 1.5, 1.66, { low: .04, high: .08 }), section(-5.0, 1.86, 1.72, 1.9, { low: .04, high: .08 })], c.trim, {});
  for (let i = -2; i <= 2; i++) lamp(i * .5 - .16, i * .5 + .16, .5, .53, -6.4, -6.36, c.pale);
  // Plated flanks and roof.
  plates(flank(cab, 3, 1), 3, 4, c.hull, { odd: c.hullB }); for (const s of [0, 2]) plates(flank(cab, 3, s), 1, 4, c.trim);
  const side = flank(cab, 3, 7), left = flank(cab, 3, 3);
  for (const q of [side, left]) { plates(cell(q, 0, .3, 0, 1), 1, 5, c.hullB); plates(cell(q, .3, 1, 0, .14), 2, 1, c.hull); plates(cell(q, .3, 1, .86, 1), 2, 1, c.hull); k.face(cell(q, .3, 1, .14, .86), c.hull); }
  k.both(s => {
    // Cabin ports, pressure door, foot rail, lamps and jets on each flank.
    t.hatch(2.4, .02, -3.45, .56);
    for (const z of [-4.75, -4.32]) k.lathe('x', .55, z, [[2.37, .19], [2.46, .19], [2.46, .13], [2.42, .125]], c.iron, { n: t.sides(14), m: METAL, caps: [false, false] });
    for (const z of [-4.75, -4.32]) k.lathe('x', .55, z, [[2.4, .128], [2.425, .01]], c.warm, { n: t.sides(14), m: GLOW });
    metal(2.34, 2.64, -.98, -.92, -4.1, -2.85, c.iron, { cut: .02 });
    t.rail([[2.58, -.95, -4.05], [2.6, -.35, -4.05], [2.42, -.2, -4.05]], []);
    t.jets(2.33, 1.16, -5.0, .15); t.jets(2.33, -1.0, -5.0, .15);
    k.box(2.38, 2.52, 1.0, 1.14, -2.98, -2.72, c.dark, { cut: .03 }); lamp(2.44, 2.55, 1.03, 1.11, -2.94, -2.76, s > 0 ? c.starboard : c.port);
    k.lathe('z', 1.02, -.48, [[-6.86, .27], [-7.0, .25], [-7.0, .2], [-6.95, .19]], c.iron, { n: t.sides(14), m: METAL, caps: [false, false] });
    k.lathe('z', 1.02, -.48, [[-6.96, .19], [-6.9, .19]], c.pale, { n: t.sides(14), m: GLOW, caps: [true, false] });
    // Push pads for shoving barges.
    k.box(.12, .62, -.86, -.12, -7.02, -6.88, c.dark, { cut: .05 });
  });
  // Spine: girder, services and pod clamps.
  t.truss(-2.2, 5.1, .82, -.86, .72, d > 1 ? 9 : 5, .08);
  metal(-.5, .5, -.5, .36, -2.2, 5.1, c.iron, { open: ['-z', '+z'], cut: .1 });
  for (const [x, y, r, colour] of [[-.36, .52, .1, c.trim], [-.1, .5, .075, c.accent], [.12, .5, .075, c.second], [.38, .52, .1, c.steel]]) k.pipe([[x, y, -2.2], [x, y, 5.1]], r, colour, { n: t.sides(8), m: MATTE });
  for (const [z, tone] of [[-1.4, c.accent], [1.9, c.second]]) k.both(s => {
    t.container(1.12, d > 1 ? 3.593 : 3.6, -1.5, 1.3, z, z + 2.9, tone);
    for (const a of [z + .55, z + 2.15]) {
      k.box(.8, 1.2, -1.2, 1.0, a, a + .24, c.dark, { cut: .04 });
      // Yoke from the keel over the pod, with a claw down its outer face.
      metal(0, 3.6, 1.27, 1.45, a - .02, a + .26, c.iron, { cut: .03, open: ['-x'] });
      k.box(3.5, 3.6, .25, 1.27, a + .01, a + .23, c.hazard, { cut: .03, open: ['+y'] });
      metal(1.0, 3.1, -1.57, -1.5, a + .04, a + .2, c.steel, { cut: .02 });
      if (d > 1) for (const y of [-.8, .6]) k.lathe('z', 1.0, y, [[a - .06, .08], [a + .3, .08]], c.steel, { n: 8, m: METAL });
    }
  });
  // Dorsal keel tying the crew block, the yokes and the engine block together.
  metal(-.2, .2, 1.36, 1.62, -2.2, 5.3, c.hullB, { cut: .06 });
  for (const z of [-1.9, .5, 1.4, 3.8]) metal(-.11, .11, .3, 1.4, z, z + .22, c.iron, { open: ['-y', '+y'] });
  // Engine block.
  const eng = [section(4.95, 1.6, -1.0, 1.1, { low: .4, high: .4 }), section(5.45, 2.52, -1.4, 1.6, { low: .6, high: .55 }),
    section(7.35, 2.6, -1.4, 1.6, { low: .6, high: .55 }), section(8.0, 2.1, -1.15, 1.3, { low: .5, high: .5 })];
  k.loft(eng, (r, s) => r === 1 && [0, 1, 2, 3, 7].includes(s) ? null : r === -1 || r === eng.length ? c.dark : r === 2 ? c.hullB : s === 5 ? c.hullB : c.trim, { crease: 25 });
  plates(cell(flank(eng, 1, 1), 0, 1, .55, 1), 3, 1, c.trim); t.louvres(cell(flank(eng, 1, 1), .08, .92, .05, .5), 8);
  k.face(cell(flank(eng, 1, 1), 0, .08, 0, .55), c.trim); k.face(cell(flank(eng, 1, 1), .92, 1, 0, .55), c.trim); k.face(cell(flank(eng, 1, 1), .08, .92, 0, .05), c.trim); k.face(cell(flank(eng, 1, 1), .08, .92, .5, .55), c.trim);
  for (const s of [0, 2]) plates(flank(eng, 1, s), 1, 3, c.trim);
  for (const s of [3, 7]) { const q = flank(eng, 1, s); plates(cell(q, 0, 1, .66, 1), 2, 1, c.trim); t.louvres(cell(q, .1, .9, .1, .6), 9); k.face(cell(q, 0, 1, 0, .1), c.trim); k.face(cell(q, 0, 1, .6, .66), c.trim); k.face(cell(q, 0, .1, .1, .6), c.trim); k.face(cell(q, .9, 1, .1, .6), c.trim); }
  k.both(() => {
    t.thruster(1.12, .05, 7.9, 9, .94);
    t.tank('z', 2.55, -1.02, 5.6, 7.6, .34, c.hullB);
    t.jets(2.6, 1.15, 7.0, .15);
    k.pipe([[1.7, 1.45, 5.7], [1.7, 1.78, 5.95], [1.7, 1.78, 6.9], [1.7, 1.45, 7.15]], .055, c.steel, { n: t.sides(8) });
    k.box(-.04, .04, 1.55, 1.98, 5.8, 7.2, c.hazard, { cut: .02 });
  });
  // Mast: strut, crossbars, dish and beacon.
  metal(-.5, .5, 1.8, 1.94, -3.25, -2.5, c.iron, { cut: .04 });
  k.lathe('y', 0, -2.85, [[1.94, .13], [2.3, .1], [3.28, .06]], c.steel, { n: t.sides(10), m: METAL });
  metal(-.62, .62, 2.84, 2.9, -2.88, -2.82, c.steel, { cut: .015 }); metal(-.4, .4, 3.06, 3.1, -2.87, -2.83, c.steel, { cut: .015 });
  lamp(-.07, .07, 3.28, 3.4, -2.92, -2.78, c.port);
  t.dish(-.95, 1.98, -3.2, .52, -.5); k.pipe([[-.95, 1.78, -3.2], [-.95, 2.02, -3.2]], .06, c.steel, { n: 6 });
  for (const [x, h] of [[1.1, 2.75], [1.35, 2.45]]) k.pipe([[x, 1.75, -3.6], [x, h, -3.6]], .018, c.steel, { n: 4 });
}

// Marine survey skiff: broad low hull, glazed wheelhouse, two instrument
// outriggers on foil struts and an open working deck aft.
export function surveySkiff(k, c, d) {
  const t = kit(k, c, d, 'survey-skiff'), { metal, lamp, plates, pane } = t, low = .14, high = .1;
  const hull = [section(-3.99, 1.1, -.16, .16, { low: .08, high: .08 }), section(-3.72, 1.7, -.34, .3, { low: .16, high }), section(-2.2, 2.35, -.45, .4, { low, high }), section(-.5, 2.86, -.45, .4, { low, high }), section(1.2, 2.62, -.45, .4, { low, high }), section(2.75, 2.2, -.4, .4, { low, high }), section(3, 2.0, -.3, .32, { low, high })];
  k.loft(hull, (r, s) => r >= 1 && r <= 4 && [1, 3, 7].includes(s) ? null : s === 5 || s === 4 || s === 6 ? c.trim : r === 0 && s === 1 ? c.hullB : c.hull, { crease: 28 });
  for (let r = 1; r <= 4; r++) {
    plates(flank(hull, r, 1), 4, 2, c.hull, { odd: c.hullB });
    for (const s of [3, 7]) { const q = flank(hull, r, s); plates(cell(q, s === 3 ? 0 : .62, s === 3 ? .38 : 1, 0, 1), 1, 2, c.hull); plates(cell(q, s === 3 ? .38 : 0, s === 3 ? 1 : .62, 0, 1), 1, 2, c.accent); }
  }
  // Bow: rub rail, observation ports, mooring eye.
  for (const x of [-.95, -.32, .32, .95]) pane([[x + .27, -.12, -4], [x - .27, -.12, -4], [x - .27, .1, -4], [x + .27, .1, -4]], { border: .04, deep: .05, frame: c.second });
  k.pipe([[-2.42, .3, -2.2], [-1.76, .24, -3.74], [-1.15, .13, -3.95], [1.15, .13, -3.95], [1.76, .24, -3.74], [2.42, .3, -2.2]], .04, c.rubber, { n: 6, m: MATTE });
  // Wheelhouse.
  const house = [section(-3.05, 1.12, .3, .44, { low: .02, high: .04 }), section(-2.35, 1.3, .3, .8, { low: .02, high: .1 }), section(-2.15, 1.34, .3, .86, { low: .02, high: .12 }), section(-.75, 1.4, .3, .86, { low: .02, high: .12 }), section(-.4, 1.25, .3, .62, { low: .02, high: .1 })];
  k.loft(house, (r, s) => (r === 0 && s === 1) || (r === 2 && [1, 3, 7].includes(s)) ? null : s === 1 || s === 0 || s === 2 ? c.accent : c.hull, { crease: 28 });
  const wind = flank(house, 0, 1); for (let i = 0, n = d > 1 ? 5 : 3; i < n; i++) pane(cell(wind, i / n, (i + 1) / n, .08, .96), { border: .04, deep: .04, frame: c.accent });
  k.face(cell(wind, 0, 1, 0, .08), c.accent); k.face(cell(wind, 0, 1, .96, 1), c.accent); plates(flank(house, 2, 1), 3, 2, c.accent);
  for (const s of [3, 7]) { const q = flank(house, 2, s), a = s === 3 ? [.1, .92] : [.08, .9]; k.face(cell(q, 0, a[0], 0, 1), c.hull); k.face(cell(q, a[1], 1, 0, 1), c.hull); const u = cell(q, a[0], a[1], 0, 1); for (let i = 0; i < 3; i++) pane(cell(u, 0, 1, i / 3, (i + 1) / 3), { border: .06, deep: .035, frame: c.hull, lit: i === 1 ? c.warm : null }); }
  k.box(-1.24, 1.24, .845, .875, -2.3, -2.1, c.trim, { cut: .012 });
  // Roof gear stays at or below the published height.
  k.lathe('y', -.55, -1.4, [[.85, .22], [.875, .24], [.9, .16]], c.hull, { n: t.sides(16), crease: 60 }); metal(.3, .85, .86, .89, -1.7, -1.2, c.dark, { cut: .01 }); lamp(.42, .5, .88, .9, -1.0, -.92, c.port);
  k.both(s => {
    // Outrigger: faired pod, sensor nose, foil struts, glow strip, wash duct.
    const pod = [section(-2.35, .2, -.2, 0, { low: .07, high: .07, x: 3.4 }), section(-2.0, .45, -.28, .05, { low: .1, high: .1, x: 3.4 }), section(-1.2, .55, -.3, .06, { low: .1, high: .1, x: 3.4 }), section(1.9, .55, -.3, .06, { low: .1, high: .1, x: 3.4 }), section(2.75, .3, -.22, .02, { low: .08, high: .08, x: 3.4 })];
    k.loft(pod, (r, i) => r === 2 && i === 1 ? null : r === -1 ? c.glass : i >= 4 && i <= 6 ? c.trim : r === 0 ? c.second : c.accent, { crease: 35 });
    plates(flank(pod, 2, 1), 2, 5, c.accent, { odd: c.hull });
    for (const z of [-1.15, .85]) k.loft([[2.2, .28, .075], [2.98, .2, .05]].map(([x, w, h]) => [[x, .02 + h, z - w * 2], [x, .02 + h, z + w * 2], [x, .02 - h, z + w * 3], [x, .02 - h, z - w * 3]]), c.hullB, { crease: 30, caps: [false, false], flip: true });
    k.box(3.02, 3.78, .05, .2, -1.95, -.85, c.dark, { cut: .04, m: METAL }); for (const z of d > 1 ? [-1.72, -1.4, -1.08] : [-1.4]) k.lathe('y', 3.4, z, [[.2, .13], [.225, .13], [.23, .09], [.21, .02]], c.glass, { n: t.sides(14), m: METAL, caps: [false, true] });
    lamp(3.14, 3.66, .075, .11, 1.25, 1.55, c.cool); lamp(3.9, 3.945, -.14, -.08, -.6, .9, s > 0 ? c.starboard : c.port);
    k.box(3.9, 3.95, -.2, -.02, -.8, 1.1, c.dark, { cut: .01, open: ['-x'] });
    k.lathe('z', 3.4, -.1, [[2.7, .15], [2.9, .19], [2.92, .14], [2.75, .1]], c.iron, { n: t.sides(14), m: METAL, caps: [false, true] });
    // Guard rail and cleats along the working deck.
    const rail = [[2.42, .74, -.3], [2.5, .74, .6], [2.3, .74, 1.7], [2.0, .74, 2.6]];
    t.rail(rail, rail.map(p => [p, [p[0], .38, p[2]]]), .022, c.second);
    // Drive ducts.
    k.lathe('z', 1.35, -.02, [[2.85, .3], [3.08, .27], [3.08, .22], [2.96, .2]], c.iron, { n: t.sides(18), m: METAL, caps: [false, false], crease: 30 }); k.lathe('z', 1.35, -.02, [[2.97, .2], [2.99, .05]], c.cool, { n: t.sides(18), m: GLOW });
  });
  k.box(-1.0, 1.0, -.26, .1, 2.95, 3.08, c.dark, { cut: .03 }); lamp(-.9, .9, -.18, .02, 3.06, 3.125, c.cool);
  // Deck: planked well, sample bench, tanks, winch and drum.
  for (let i = 0, n = d > 1 ? 9 : 5; i < n; i++) { const s = 3.3 / n; k.box(-1.65 + i * s + .01, -1.65 + (i + 1) * s - .01, .4, .43, .1, 2.6, c.wood, { cut: .008, open: ['-y'] }); }
  k.box(-.72, .72, .43, .65, 1.0, 1.75, c.second, { cut: .03, m: METAL }); for (const x of d > 1 ? [-.48, -.16, .16, .48] : [-.32, .32]) { k.lathe('y', x, 1.38, [[.65, .11], [.72, .11], [.74, .08]], c.hull, { n: t.sides(14), crease: 40 }); lamp(x - .03, x + .03, .52, .58, 1.745, 1.76, c.cool); }
  k.both(() => t.tank('z', 1.32, .6, .35, 1.5, .17, c.hull));
  k.lathe('x', .58, 2.25, [[-.42, .2], [-.38, .2], [-.38, .12], [.38, .12], [.38, .2], [.42, .2]], r => r === 2 ? c.hazard : c.iron, { n: t.sides(18), m: METAL }); for (const x of [-.5, .5]) k.box(x - .04, x + .04, .42, .68, 2.1, 2.4, c.dark, { cut: .02 });
}
