// Interior furnishings and small props.
import { GLOW, METAL } from './mesh.mjs';
import { above, cell, front, kit, right } from './parts.mjs';

const cup = (k, c, x, y, z, r, h, colour, n) => { k.lathe('y', x, z, [[y, r * .7], [y + h * .12, r * .72], [y + h, r], [y + h, r * .84], [y + h * .7, r * .74]], colour, { n, caps: [false, false], crease: 35 }); k.lathe('y', x, z, [[y + h * .7, r * .76], [y + h * .7, .002]].map(p => p), c.second, { n, caps: [false, false] }); };
const plate = (k, x, y, z, r, colour, n) => k.lathe('y', x, z, [[y, r * .55], [y + .008, r * .6], [y + .024, r], [y + .026, r * .96], [y + .012, r * .62], [y + .012, .002]], colour, { n, caps: [false, false], crease: 30 });

// Booth for four: channelled benches, slab table on a turned column, lamp rail.
export function diningBooth(k, c, d) {
  const t = kit(k, c, d, 'dining-booth'), { lamp, metal, shade } = t, n = t.sides(20), round = d > 1 ? 32 : 14;
  k.both(() => {
    // Plinth with kick space, seat frame, pads and the outer shell.
    k.box(1.15, 1.9, 0, .1, -1.54, .54, c.dark, { cut: .02, open: ['-y'] }); k.box(1.08, 1.94, .1, .4, -1.61, .61, c.hullB, { cut: .04 });
    metal(1.075, 1.095, .33, .36, -1.5, .5, c.trim, {}); lamp(1.14, 1.16, .05, .08, -1.45, .45, c.sign);
    t.cushion(1.11, 1.74, .4, .57, -1.24, .57, c.cloth, 5, 'z');
    k.box(1.84, 1.975, .4, 1.3, -1.61, .61, c.hullB, { cut: .045 }); k.inset(right(1.975, .5, 1.2, -1.44, .44), -.025, .05, shade(c.accent, .75), { frame: c.trim, wall: c.trim }); metal(1.82, 1.985, 1.3, 1.35, -1.6, .6, c.trim, { cut: .02 });
    t.cushion(1.66, 1.86, .56, 1.3, -1.24, .57, c.accent, d > 1 ? 9 : 8, 'z');
    k.box(1.62, 1.99, .4, 1.34, .54, .608, c.hull, { cut: .025 });
    // Rail posts with collars.
    metal(1.81, 1.91, 1.3, 2.4, -1.43, -1.33, c.trim, { cut: .02 }); metal(1.78, 1.94, 1.35, 1.42, -1.46, -1.3, c.iron, { cut: .02 });
  });
  // Back: panelled base, channelled rest.
  k.box(-2, 2, 0, .42, -1.5, -1.27, c.hullB, { cut: .03, open: ['-y'] }); t.cushion(-1.62, 1.62, .42, 1.0, -1.46, -1.26, c.accent, d > 1 ? 14 : 12);
  k.box(-2, 2, .4, 1.02, -1.52, -1.44, c.hull, { cut: .02 }); metal(-1.98, 1.98, 1.0, 1.04, -1.53, -1.3, c.trim, { cut: .015 });
  k.within(p => [-p[0], p[1], -p[2]], () => {
    const n = d > 1 ? 4 : 3, s = 3.6 / n;
    for (let i = 0; i < n; i++) k.inset(front(-1.8 + i * s + .06, -1.8 + (i + 1) * s - .06, .5, .93, 1.522), -.028, .04, shade(c.accent, .75), { frame: c.trim, wall: c.trim });
    k.face(front(-1.8, 1.8, .2, .235, 1.503), c.sign, { m: GLOW });
  });
  // Table: rounded slab with a metal band, column and foot.
  const slab = (y, i, r = .2) => { const out = [], w = .815 - i, z = .825 - i, s = d > 1 ? 5 : 2; for (const [cx, cz, a] of [[w - r, z - r, 0], [-w + r, z - r, 1], [-w + r, -z + r, 2], [w - r, -z + r, 3]]) for (let j = 0; j <= s; j++) { const q = Math.PI / 2 * (a + j / s); out.push([cx + Math.cos(q) * r, y, -.42 + cz + Math.sin(q) * r]); } return out; };
  k.loft([slab(.745, .05), slab(.76, .012), slab(.79, .012)], c.trim, { m: METAL, crease: 40, caps: [true, false], flip: true });
  k.loft([slab(.79, 0), slab(.825, 0), slab(.84, .015)], c.pale, { crease: 60, wear: .2, caps: [false, true], flip: true });
  k.lathe('y', 0, -.42, [[0, .42], [.02, .42], [.05, .36], [.08, .12], [.6, .09], [.7, .2], [.75, .3]], c.iron, { n: round, m: METAL, crease: 35, caps: [false, false] });
  // Places for two, a carafe and a table lamp.
  for (const s of [-1, 1]) {
    plate(k, s * .5, .841, -.2, .15, c.pale, n); plate(k, s * .5, .853, -.2, .095, shade(c.accent, 1.5), n); cup(k, c, s * .34, .841, -.5, .042, .1, shade(c.accent, 1.3), n);
    for (const x of d > 1 ? [.68, .71] : [.69]) metal(s * x - .008, s * x + .008, .841, .848, -.3, -.1, c.steel, {});
    k.box(s * .3 - .05, s * .3 + .05, .841, .852, -.3, -.1, c.cloth, { cut: .004 });
  }
  k.lathe('y', .06, -.72, [[.841, .06], [.9, .068], [.97, .03], [1.03, .026], [1.05, .036]], c.second, { n, crease: 45 });
  k.lathe('y', -.14, -.86, [[.841, .045], [.855, .045], [.86, .012], [.93, .01]], c.trim, { n, m: METAL, caps: [false, false], crease: 30 });
  k.lathe('y', -.14, -.86, [[.93, .055], [1.0, .032]], c.warm, { n, m: GLOW });
  // Lamp rail and two pendants over the table.
  k.box(-2, 2, 2.36, 2.5, -1.5, -1.26, c.hullB, { cut: .04 }); lamp(-1.8, 1.8, 2.35, 2.395, -1.255, -1.2025, c.sign); metal(-1.95, 1.95, 2.42, 2.45, -1.27, -1.25, c.trim, {});
  for (const x of [-.42, .42]) {
    k.pipe([[x, 2.44, -1.3], [x, 2.46, -.7], [x, 2.36, -.5], [x, 2.02, -.46]], .014, c.steel, { n: 6 });
    k.lathe('y', x, -.46, [[1.8, .17], [1.82, .175], [1.96, .09], [2.03, .035]], c.second, { n, m: METAL, crease: 40, caps: [false, true] });
    k.lathe('y', x, -.46, [[1.795, .165], [1.8, .165]], c.warm, { n, m: GLOW });
  }
}

// Moulded transit case on skids with corner castings, latches and webbing.
export function transitCase(k, c, d) {
  const t = kit(k, c, d, 'transit-case'), { lamp, metal, shade } = t, body = 0x86785b, lid = 0x968768, strap = 0x9a2f26;
  for (const x of [-.46, .46]) { k.box(x - .1, x + .1, 0, .07, -.38, .38, c.rubber, { cut: .015, open: ['-y'] }); }
  k.box(-.585, .585, .065, .54, -.385, .385, body, { cut: .035, wear: .8 }); k.box(-.585, .585, .56, .775, -.385, .385, lid, { cut: .035, wear: .8 });
  // Mating flanges with a dark gasket between them.
  metal(-.598, .598, .515, .545, -.398, .398, c.steel, { cut: .008 }); k.box(-.588, .588, .54, .56, -.388, .388, c.rubber, {}); metal(-.598, .598, .555, .585, -.398, .398, c.steel, { cut: .008 });
  // Stiffening ribs on every wall and stacking ribs on the lid.
  const ribs = d > 1 ? [-.4, -.09, .06, .4] : [-.4, .4];
  for (const [q, len] of [[front(-.46, .46, .13, .48, .385), 4], [[...front(-.46, .46, .13, .48, -.385)].map(p => [-p[0], p[1], p[2]]), 4], [right(.585, .13, .48, -.27, .27), 2], [right(.585, .13, .48, -.27, .27).map(p => [-p[0], p[1], -p[2]]), 2]])
    for (let i = 0; i < len; i++) k.inset(cell(q, i / len + .03, (i + 1) / len - .03, 0, 1), -.011, 0, shade(body, .9), { wall: shade(body, .6) });
  for (const x of ribs) k.box(x - .03, x + .03, .765, .795, -.3, .3, lid, { cut: .01, open: ['-y'] });
  // Corner castings.
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (const [y0, y1] of [[.065, .17], [.68, .79]]) metal(x > 0 ? .5 : -.6, x > 0 ? .6 : -.5, y0, y1, z > 0 ? .3 : -.4, z > 0 ? .4 : -.3, c.iron, { cut: .025 });
  // Webbing with ratchets.
  for (const x of [-.27, .25]) {
    k.box(x - .032, x + .032, .772, .789, -.4, .4, strap, {}); for (const [z0, z1] of [[-.406, -.384], [.384, .401]]) k.box(x - .032, x + .032, .066, .789, z0, z1, strap, {});
    metal(x - .045, x + .045, .6, .69, .399, .412, c.steel, { cut: .005 }); if (d > 1) k.pipe([[x - .04, .65, .404], [x + .04, .65, .404]], .008, c.dark, { n: 5 });
  }
  // Stencilled hazard block on the lower wall, between the webs.
  k.face(front(-.16, .14, .22, .42, .4), c.dark);
  for (let i = 0; i < 3; i++) { const x = -.14 + i * .09; k.face([[x, .25, .4025], [x + .045, .25, .4025], [x + .1, .39, .4025], [x + .055, .39, .4025]], c.hazard); }
  // Latches, folding handles, label and state lamp.
  for (const x of d > 1 ? [-.42, -.01, .42] : [-.42, .42]) { metal(x - .035, x + .035, .49, .61, .395, .408, c.steel, { cut: .005 }); if (d > 1) metal(x - .018, x + .018, .5, .57, .4, .412, c.dark, { cut: .004 }); }
  k.both(() => { k.box(.58, .598, .28, .44, -.15, .15, c.dark, { cut: .004 }); k.pipe([[.596, .4, -.11], [.6, .36, -.1], [.6, .36, .1], [.596, .4, .11]], .006, c.steel, { n: 5 }); });
  k.box(.33, .47, .635, .73, .38, .394, c.dark, { cut: .006 }); lamp(.345, .395, .665, .7, .39, .397, c.warm); k.face(front(.41, .455, .66, .705, .3945), c.starboard, { m: GLOW });
  k.face(front(-.2, -.03, .635, .735, .3862), 0xd8cfb4); for (let i = 0; i < (d > 1 ? 4 : 2); i++) k.face(front(-.19, -.19 + .06 + t.rnd() * .08, .715 - i * .022, .727 - i * .022, .3872), c.dark);
  // Exact envelope: lifting lugs carry the published height and width.
  k.both(() => { for (const z of [-.33, .33]) metal(.545, .606, .775, .816, z - .03, z + .03, c.steel, { cut: .01 }); });
}
