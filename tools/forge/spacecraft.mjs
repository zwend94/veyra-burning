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
      metal(1.0, 3.1, 1.3, 1.37, a + .04, a + .2, c.steel, { cut: .02 }); metal(1.0, 3.1, -1.57, -1.5, a + .04, a + .2, c.steel, { cut: .02 });
      if (d > 1) for (const y of [-.8, .6]) k.lathe('z', 1.0, y, [[a - .06, .08], [a + .3, .08]], c.steel, { n: 8, m: METAL });
    }
  });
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
