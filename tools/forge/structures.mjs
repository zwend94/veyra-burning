// Buildings and street furniture: shells made of piers, glazing, fascia and
// fittings that stay inside an original asset's envelope.
import { GLOW, METAL, MATTE, section } from './mesh.mjs';
import { above, below, cell, front, kit, right } from './parts.mjs';

// Corner shop open on +Z and +X, with solid back walls on -X and -Z. The two
// open sides are the same bay drawn twice, the second turned onto +X.
export function cornerShop(k, c, d) {
  const t = kit(k, c, d, 'corner-shop'), { plates, pane, lamp, metal, shade } = t;
  const tones = [c.second, c.cloth, c.accent, 0x9a5a4a, 0x4f7f7a, 0xc9b98a];
  // Floor, ceiling, and the two back walls inside and out.
  for (let i = 0, n = d > 1 ? 6 : 3; i < n; i++) for (let j = 0; j < n; j++) { const s = 7.4 / n; k.inset(above(-3.7 + i * s, -3.7 + (i + 1) * s, .012, -3.7 + j * s, -3.7 + (j + 1) * s), .008, .02, shade((i + j) % 2 ? c.deck : c.hull, 1.05), { frame: c.seam }); }
  k.face(below(-3.7, 3.7, 4.16, -3.7, 3.7), c.hullB);
  for (const x of d > 1 ? [-2.3, 0, 2.3] : [-1.6, 1.6]) { k.box(x - .5, x + .5, 4.06, 4.17, -2.9, 3.1, c.dark, { cut: .03 }); lamp(x - .38, x + .38, 4.03, 4.07, -2.75, 2.95, c.pale); }
  k.box(-3.97, -3.7, 0, 4.3, -3.97, 4, c.hullB, { cut: .06, open: ['-y', '+y'] }); k.box(-3.7, 4, 0, 4.3, -3.97, -3.7, c.hullB, { cut: .06, open: ['-y', '+y', '-x'] });
  const back = [[[4, .1, -4], [-4, .1, -4], [-4, 4.2, -4], [4, 4.2, -4]], [[-4, .1, -4], [-4, .1, 4], [-4, 4.2, 4], [-4, 4.2, -4]]];
  for (const [i, w] of back.entries()) {
    // Outer cladding drawn in from the face so the envelope holds.
    const q = w.map(p => p.map((v, a) => a === (i ? 0 : 2) ? -3.9775 : v)); plates(cell(q, .01, .99, .1, .98), 6, 3, c.hull, { odd: c.accent });
    k.box(...(i ? [-4, -3.9, .02, .42, -3.98, 3.98] : [-3.98, 3.98, .02, .42, -4, -3.9]), c.dark, { cut: .03 });
  }
  // Stock along both back walls, behind the solid wall line by a hand's width.
  for (const turn of [0, 1]) k.within(turn ? p => [p[2], p[1], -p[0]] : p => p, () => {
    const spans = [[-3.45, -1.2], [-1.05, 1.2], [1.35, 3.55]];
    for (const [a, b] of spans) {
      const lit = front(a + .06, b - .06, .5, 2.9, -3.655); k.face(front(a, b, .1, 3.1, -3.68), c.dark);
      for (const x of [a, b - .06]) metal(x, x + .06, .4, 3.1, -3.7, -3.36, c.trim, { cut: .02, open: ['-y', '+y', '-z'] });
      k.box(a, b, .02, .46, -3.7, -3.34, c.hullB, { cut: .03, open: ['-y', '-z'] }); k.box(a, b, 3.05, 3.2, -3.7, -3.3, c.hull, { cut: .03, open: ['-z'] });
      lamp(a + .1, b - .1, 3.0, 3.05, -3.45, -3.38, c.pale);
      for (const y of [.46, 1.1, 1.72, 2.36]) { if (y > .5) metal(a + .05, b - .05, y - .04, y, -3.69, -3.37, c.trim, { open: ['-x', '+x', '-z'] }); t.goods(a + .08, b - .08, y, -3.68, -3.38, .5, tones); }
      if (d > 1) k.face(cell(lit, 0, 1, .985, 1), c.sign, { m: GLOW });
    }
  });
  // Bay on +Z, then the same bay on +X. `edge` closes the envelope exactly.
  for (const turn of [0, 1]) k.within(turn ? p => [p[2], p[1], p[0]] : p => p, () => {
    const edge = turn ? 4.028 : 4.032;
    for (const x of [-3.7, -.8, 3.7]) {
      if (turn && x > 3) continue;
      k.box(x - .15, x + .15, .0, 4.22, 3.7, 4, c.hull, { cut: .045, open: ['+y', '-y'] });
      k.box(x - .2, x + .2, 0, .36, 3.64, 4.01, c.dark, { cut: .04, open: ['-y'] }); k.box(x - .2, x + .2, 3.92, 4.22, 3.64, 4.01, c.trim, { cut: .04 });
      lamp(x - .028, x + .028, 1.05, 3.65, 3.99, edge - .008, c.cool);
    }
    // Glazed bay: stall riser, sill, mullioned lights and a lit transom.
    k.box(-3.55, -.95, 0, .5, 3.76, 3.92, c.hullB, { cut: .03, open: ['-y'] }); plates(front(-3.5, -1, .08, .42, 3.925), 4, 1, c.accent);
    metal(-3.56, -.94, .5, .57, 3.7, 4.0, c.trim, { cut: .02 });
    for (const x of d > 1 ? [-3.52, -2.66, -1.82, -.98] : [-3.52, -2.25, -.98]) metal(x - .03, x + .03, .57, 3.57, 3.8, 3.9, c.trim, { cut: .015 });
    metal(-3.55, -.95, 2.92, 2.99, 3.79, 3.91, c.trim, { cut: .015 }); metal(-3.55, -.95, 3.53, 3.61, 3.79, 3.91, c.trim, { cut: .015 });
    pane(front(-3.5, -1, 3.0, 3.52, 3.87), { border: .04, deep: .04, frame: c.trim, lit: c.sign });
    t.glyphs(front(-3.36, -1.14, 3.08, 3.44, 3.875), 1, c.pale);
    // Window display on the sill plate.
    k.box(-3.5, -1, .57, .74, 3.2, 3.72, c.wood, { cut: .02 }); t.goods(-3.42, -1.05, .74, 3.3, 3.62, .75, tones);
    // Entrance: threshold, folded screen, header lamp.
    metal(-.6, 3.5, 0, .03, 3.62, 3.98, c.iron, { cut: .01, open: ['-y'] });
    metal(-.65, 3.55, 3.62, 3.74, 3.78, 3.92, c.trim, { cut: .02 }); lamp(-.5, 3.4, 3.57, 3.62, 3.8, 3.9, c.warm);
    for (let i = 0; i < (d > 1 ? 4 : 2); i++) metal(-.6 + i * .09, -.54 + i * .09, .05, 3.6, 3.5 - (i % 2) * .16, 3.86, c.iron, { cut: .015 });
    k.face(front(-.65, 3.55, 3.74, 4.2, 3.84), c.dark);
    // Fascia: stepped cornice, sign band, brackets and edge light.
    plates(front(-3.92, 3.92, 4.46, 4.9, 3.976), 8, 1, c.hull, { odd: c.accent });
    lamp(-3.775, 3.775, 4.35, 4.405, 3.99, edge, c.sign);
    k.box(-2.4, 1.3, 4.44, 4.94, 3.94, 4.012, c.dark, { cut: .03 }); t.glyphs(front(-2.25, 1.15, 4.52, 4.86, 4.016), 1, c.warm);
    if (d > 1) for (const x of [-3.2, -2.8, 1.7, 2.1, 2.9, 3.3]) k.box(x - .06, x + .06, 4.12, 4.34, 3.72, 3.96, c.trim, { cut: .025 });
  });
  k.box(-4, 4, 4.22, 4.42, -4, 4, c.dark, { cut: .05 }); k.box(-3.97, 3.97, 4.42, 4.9, -3.97, 3.97, c.hullB, { cut: .05 });
  // Roof: parapet, plant, duct and hatch.
  k.face(above(-3.8, 3.8, 4.905, -3.8, 3.8), c.deck);
  for (const [a, b, e, f] of [[-4, 4, 3.8, 4], [-4, 4, -4, -3.8], [-4, -3.8, -3.8, 3.8], [3.8, 4, -3.8, 3.8]]) k.box(a, b, 4.86, 5, e, f, c.trim, { cut: .04, open: ['-y'] });
  for (const [x, z] of [[-2.4, -2.2], [-.6, -2.2]]) { k.box(x - .75, x + .75, 4.88, 4.985, z - .7, z + .7, c.hull, { cut: .03 }); t.louvres(above(x - .6, x + .6, 4.983, z - .55, z + .55), 6); }
  k.box(1.5, 2.7, 4.88, 4.97, -2.6, -1.4, c.accent, { cut: .03 });
}

// Pavement shelter open to +Z: cantilevered roof, glazed back, slatted bench
// and a route board.
export function transitShelter(k, c, d) {
  const t = kit(k, c, d, 'transit-shelter'), { plates, lamp, metal } = t;
  // Kerbed plinth with paving and a tactile strip.
  k.box(-3, 3, 0, .1, -1.2, 1.2, c.dark, { cut: .03, open: ['-y'] });
  plates(above(-2.94, 2.94, .1, -1.14, .72), 8, 3, c.deck, { rise: .016, gap: .015 }); k.face(above(-2.94, 2.94, .1, .72, 1.14), c.deck);
  for (let i = 0; i < (d > 1 ? 14 : 7); i++) { const s = 5.8 / (d > 1 ? 14 : 7), x = -2.9 + i * s; k.box(x + .03, x + s - .03, .1, .12, .78, 1.08, c.hazard, { cut: .008, open: ['-y'] }); }
  // Posts with feet and arms that carry the roof.
  k.both(() => {
    k.box(2.7, 2.9, .1, 2.72, -1.08, -.88, c.dark, { cut: .04, open: ['-y'] }); metal(2.62, 2.98, .1, .16, -1.16, -.8, c.iron, { cut: .02 });
    k.loft([section(-1.0, .06, 2.4, 2.7, { low: .02, high: .02, x: 2.8 }), section(.95, .05, 2.6, 2.7, { low: .02, high: .02, x: 2.8 })], c.dark, { crease: 25 });
    k.pipe([[2.8, 1.95, -.92], [2.8, 2.55, -.1]], .035, c.steel, { n: 6 });
  });
  metal(-2.8, 2.8, 2.5, 2.62, -1.04, -.92, c.iron, { cut: .03 });
  // Roof shell: rounded edge, standing seams, gutter, lit soffit.
  const edge = (y, i) => [[3.2 - i, y, 1.3 - i], [3.2 - i, y, -1.3 + i], [-3.2 + i, y, -1.3 + i], [-3.2 + i, y, 1.3 - i]];
  k.loft([edge(2.7, .07), edge(2.74, 0), edge(2.83, 0), edge(2.88, .05), edge(2.895, .14)], c.accent, { crease: 50, wear: .3 });
  for (let i = 0, n = d > 1 ? 13 : 7; i < n; i++) { const x = -2.9 + 5.8 * i / (n - 1); k.box(x - .025, x + .025, 2.885, 2.92, -1.12, 1.12, c.trim, { cut: .008, open: ['-y'] }); }
  metal(-3.12, 3.12, 2.76, 2.82, 1.27, 1.3, c.steel, {});
  for (const x of [-1.9, 0, 1.9]) { k.box(x - .85, x + .85, 2.63, 2.71, -.75, .85, c.hullB, { cut: .025 }); lamp(x - .76, x + .76, 2.615, 2.635, -.66, .76, c.pale); }
  // Glazed back in a steel frame, etched with a band.
  for (const x of [-2.7, -1.43, -.16, 1.11]) metal(x - .025, x + .025, .5, 2.5, -1.0, -.94, c.steel, { cut: .012 });
  for (const y of [.52, 2.48]) metal(-2.72, 1.13, y - .03, y + .03, -1.0, -.94, c.steel, { cut: .012 });
  for (const x of [-2.7, -1.43, -.16]) {
    const g = front(x + .025, x + 1.245, .55, 2.45, -.965); k.face(g, 0xa4c6c9, { m: METAL }); k.face([...g].reverse().map(p => [p[0], p[1], -.975]), 0xa4c6c9, { m: METAL });
    k.face(cell(front(x + .025, x + 1.245, .55, 2.45, -.96), 0, 1, .42, .47), c.accent, {}); if (d > 1) k.face(cell(front(x + .025, x + 1.245, .55, 2.45, -.96), .1, .4, .9, .93), c.trim);
    for (const y of [.75, 2.25]) for (const s of [.09, 1.18]) if (d > 1) metal(x + s - .03, x + s + .03, y - .03, y + .03, -.985, -.94, c.iron, { cut: .01 });
  }
  // Bench: slats on cast legs with arm rests.
  const slats = d > 1 ? 5 : 3;
  for (let i = 0; i < slats; i++) { const s = .5 / slats; k.box(-2.5, .7, .62, .68, -.85 + i * s + .008, -.85 + (i + 1) * s - .008, i % 2 ? c.wood : c.second, { cut: .014 }); }
  if (d > 1) for (const y of [.86, .98]) k.box(-2.5, .7, y, y + .08, -.9, -.86, c.wood, { cut: .012 });
  for (const x of [-2.2, -.9, .4]) {
    k.box(x - .05, x + .05, .1, .62, -.76, -.46, c.dark, { cut: .03, open: ['-y'] }); k.box(x - .04, x + .04, .56, .63, -.86, -.34, c.dark, { cut: .02 }); k.box(x - .13, x + .13, .1, .14, -.8, -.42, c.dark, { cut: .015 });
    k.pipe([[x, .66, -.8], [x, .92, -.78], [x, .94, -.45], [x, .66, -.38]], .022, c.steel, { n: 6 });
  }
  // Route board: framed screen, header, timetable and a line map.
  k.box(1.35, 2.7, .55, 2.45, -1, -.885, c.dark, { cut: .04 }); for (const x of [1.6, 2.45]) k.box(x - .05, x + .05, .1, .56, -.97, -.89, c.dark, { cut: .02, open: ['-y'] });
  k.inset(front(1.4, 2.65, .62, 2.38, -.868), .012, .05, 0x10181c, { frame: c.steel, m: METAL });
  k.face(front(1.48, 2.57, 2.14, 2.3, -.874), c.accent, { m: GLOW }); t.glyphs(front(1.52, 2.4, 2.17, 2.27, -.871), 1, c.pale);
  t.glyphs(front(1.5, 2.55, 1.42, 2.08, -.874), d > 1 ? 6 : 4, c.cool, { fill: .6, odd: c.sign });
  const stops = [[1.56, .8], [1.8, .8], [2.0, 1.02], [2.24, 1.02], [2.48, 1.22]];
  for (let i = 0; i + 1 < stops.length; i++) { const [a, b] = [stops[i], stops[i + 1]]; k.face([[a[0], a[1] - .012, -.873], [b[0], b[1] - .012, -.873], [b[0], b[1] + .012, -.873], [a[0], a[1] + .012, -.873]], c.hazard, { m: GLOW }); }
  for (const [x, y] of stops) k.face(front(x - .025, x + .025, y - .025, y + .025, -.87), c.pale, { m: GLOW });
  k.box(1.3, 2.75, 2.42, 2.5, -1.02, -.78, c.accent, { cut: .025 });
}
