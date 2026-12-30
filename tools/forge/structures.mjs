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
  if (d < 2) k.face(above(-3.7, 3.7, .001, -3.7, 3.7), c.seam);
  for (let i = 0, n = d > 1 ? 6 : 3; i < n; i++) for (let j = 0; j < n; j++) {
    const s = 7.4 / n, x = -3.7 + i * s, z = -3.7 + j * s, tone = shade((i + j) % 2 ? c.deck : c.hull, 1.05);
    if (d > 1) k.inset(above(x, x + s, .012, z, z + s), .008, .02, tone, { frame: c.seam }); else k.face(above(x + .02, x + s - .02, .006, z + .02, z + s - .02), tone);
  }
  k.face(below(-3.7, 3.7, 4.16, -3.7, 3.7), c.hullB);
  for (const x of d > 1 ? [-2.3, 0, 2.3] : [-1.6, 1.6]) { k.box(x - .5, x + .5, 4.06, 4.17, -2.9, 3.1, c.dark, { cut: .03 }); lamp(x - .38, x + .38, 4.03, 4.07, -2.75, 2.95, c.pale); }
  k.box(-3.97, -3.7, 0, 4.3, -3.97, 4, c.hullB, { cut: .06, open: ['-y', '+y'] }); k.box(-3.7, 4, 0, 4.3, -3.97, -3.7, c.hullB, { cut: .06, open: ['-y', '+y', '-x'] });
  // The two closed elevations: cladding below, lit high windows above, and a
  // service door on one side against a hoarding on the other. Only 3 cm of
  // depth is free outside the wall, so these read by colour and layering.
  for (const side of [0, 1]) k.within(side ? p => [-p[2], p[1], p[0]] : p => [-p[0], p[1], -p[2]], () => {
    const at = (x0, x1, y0, y1, z, colour, o) => k.face(front(x0, x1, y0, y1, z), colour, o), glow = { m: GLOW };
    plates(front(-3.9, 3.9, .44, 2.75, 3.9775), 6, 2, c.hull, { odd: c.accent, rise: .012 });
    at(-3.9, 3.9, 2.82, 4.14, 3.978, c.dark);
    for (const x of [-2.5, 0, 2.5]) {
      at(x - .95, x + .95, 3.02, 3.86, 3.985, c.trim); at(x - .87, x + .87, 3.1, 3.78, 3.99, shade(c.warm, .72), glow);
      for (const u of [-.3, .28]) at(x + u, x + u + .05, 3.1, 3.78, 3.995, c.dark);
    }
    for (const x of [-3.9, 3.66]) k.box(x, x + .24, .42, 4.2, 3.97, 4, c.trim, { open: ['-z'] });
    at(-3.66, 3.66, 2.76, 2.86, 3.996, c.sign, glow);
    const x = side ? -1.9 : 1.5;
    if (side) {
      at(x - 1.25, x + 1.25, .72, 2.52, 3.992, c.trim); at(x - 1.16, x + 1.16, .81, 2.43, 3.9955, 0x161c24);
      at(x - 1.02, x - .3, .95, 2.29, 3.999, c.accent, glow); t.glyphs(front(x - .15, x + 1.05, 1.05, 2.25, 3.999), 4, c.pale, { fill: .5, odd: c.warm });
    } else {
      at(x - .72, x + .72, .42, 2.52, 3.992, c.dark); at(x - .6, x + .6, .42, 2.38, 3.9955, c.accent);
      at(x - .42, x + .42, 1.55, 2.12, 3.999, c.cool, glow); at(x + .3, x + .44, 1.08, 1.24, 3.999, c.pale);
      at(x - .5, x + .5, 2.56, 2.66, 3.999, c.warm, glow);
    }
    // Vent grille and its trunking up to the roof line.
    const v = side ? 1.25 : -1.25; // trunking runs up between two windows
    at(v - .7, v + .7, 1.1, 2.1, 3.992, c.dark);
    for (let i = 0; i < 4; i++) at(v - .6, v + .6, 1.2 + i * .22, 1.3 + i * .22, 3.996, c.steel, { m: METAL });
    k.box(v - .1, v + .1, 2.1, 4.2, 3.97, 4, c.iron, { m: METAL, open: ['-z'] });
    k.box(-3.98, 3.98, .02, .42, 3.9, 4, c.dark, { cut: .03 });
  });
  // Stock along both back walls, behind the solid wall line by a hand's width.
  // Same rhythm as kit goods(), without the sides nobody can tell apart.
  const stock = (x0, x1, y, z0, z1, h) => {
    for (let x = x0 + .04; x < x1 - .1;) {
      const w = Math.min(x1 - x - .02, (.13 + t.rnd() * .2) * 2), top = y + h * (.5 + t.rnd() * .42), tone = shade(tones[Math.floor(t.rnd() * tones.length)], .8 + t.rnd() * .35), z = z1 - .03 - t.rnd() * .05;
      k.face(front(x, x + w, y, top, z), tone); k.face(above(x, x + w, top, z0 + .03, z), tone); x += w + .03 + t.rnd() * .05;
    }
  };
  for (const turn of [0, 1]) k.within(turn ? p => [p[2], p[1], -p[0]] : p => p, () => {
    const spans = [[-3.45, -1.2], [-1.05, 1.2], [1.35, 3.55]];
    for (const [a, b] of spans) {
      const lit = front(a + .06, b - .06, .5, 2.9, -3.655); k.face(front(a, b, .1, 3.1, -3.68), c.dark);
      for (const x of [a, b - .06]) metal(x, x + .06, .4, 3.1, -3.7, -3.36, c.trim, { cut: .02, open: ['-y', '+y', '-z'] });
      k.box(a, b, .02, .46, -3.7, -3.34, c.hullB, { cut: .03, open: ['-y', '-z'] }); k.box(a, b, 3.05, 3.2, -3.7, -3.3, c.hull, { cut: .03, open: ['-z'] });
      lamp(a + .1, b - .1, 3.0, 3.05, -3.45, -3.38, c.pale);
      for (const y of [.46, 1.1, 1.72, 2.36]) { if (y > .5) metal(a + .05, b - .05, y - .04, y, -3.69, -3.37, c.trim, { open: ['-x', '+x', '-z'] }); if (d > 1) t.goods(a + .08, b - .08, y, -3.68, -3.38, .5, tones); else stock(a + .08, b - .08, y, -3.68, -3.38, .5); }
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
    for (let i = 0; i < 4; i++) { const x = -.5 + i * 1; k.face(front(x, x + .9, 3.82, 4.1, 3.846), shade(c.sign, .6), { m: GLOW }); }
    t.glyphs(front(.56, 2.36, 3.87, 4.05, 3.851), 1, c.pale);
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
  for (const y of d > 1 ? [.86, .98] : [.92]) k.box(-2.5, .7, y, y + .08, -.9, -.86, c.wood, { cut: .012 });
  for (const x of [-2.2, -.9, .4]) k.box(x - .03, x + .03, .58, 1.04, -.875, -.835, c.dark, { cut: .012 });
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
  // Seen from the pavement behind: an accent band on the glass and a lit
  // poster on the back of the route board.
  k.within(p => [-p[0], p[1], -p[2]], () => {
    k.face(front(-1.085, 2.675, 1.32, 1.46, .979), c.accent); k.face(front(-1.085, 2.675, 1.22, 1.27, .979), c.pale);
    k.face(front(-2.62, -1.43, .68, 2.34, 1.004), c.steel, { m: METAL }); k.face(front(-2.55, -1.5, .75, 2.27, 1.008), 0x14222a);
    k.face(front(-2.45, -1.6, 1.45, 2.17, 1.012), c.cool, { m: GLOW }); k.face(front(-2.45, -2.0, 1.62, 1.98, 1.016), c.accent, { m: GLOW });
    t.glyphs(front(-2.45, -1.6, .88, 1.32, 1.012), d > 1 ? 3 : 2, c.pale);
  });
}
