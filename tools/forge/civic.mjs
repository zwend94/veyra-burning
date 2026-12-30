// Near-field versions of three fixtures placed in several worlds: the tavern bar,
// the Zenith retail counter and the envoy residence. Each keeps the layout,
// colours and outline of its base recipe, so a quality switch only adds detail.
import { GLOW, METAL } from './mesh.mjs';
import { front, kit } from './parts.mjs';

// The base recipes give centre x, base y, centre z and size; so does this.
const blocks = (k) => (x, y, z, w, h, d, colour, o) => k.box(x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, colour, o);

// ---- tavern bar (tools/build-interior-assets.mjs) --------------------------
const WOOD = 0x6f4a30, WOOD_B = 0x87603d, WOOD_C = 0x4f3524, BRASS = 0xb08a3a, IRON = 0x3a4044, STONE = 0x66707a, AMBER = 0xffb45e,
  BOTTLES = [0x3fa89a, 0xa8503c, 0xd9a441, 0x6f8f5a, 0x9fc7c0, 0x8a5a78];

export function tavernBar(k, c, d) {
  const t = kit(k, c, d, 'tavern-bar'), { lamp, metal } = t, n = t.sides(12);
  // The base recipe's own stream, so every bottle stays where it was.
  let seed = 307; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  // Counter: carcass, framed panels, kick plate and a thick rounded top.
  k.box(-2, 2, 0, 1.02, 0, .55, WOOD, { open: ['-y'] });
  k.box(-2.02, 2.02, 0, .09, .5, .566, IRON, { cut: .012, open: ['-y'] });
  for (let i = 0; i < 5; i++) {
    const x = -1.9 + i * .78;
    k.inset(front(x, x + .58, .18, .86, .58), -.02, .045, i % 2 ? WOOD_B : WOOD_C, { frame: WOOD_C, wall: WOOD_C, wear: .6 });
    if (d > 1) k.inset(front(x + .12, x + .46, .32, .72, .562), -.016, .02, i % 2 ? WOOD_C : WOOD_B, { frame: WOOD_B, wall: WOOD_C });
  }
  for (let i = 0; i <= 5; i++) { const x = -2 + i * .78 - (i === 5 ? .02 : 0); k.box(x, x + .08, .09, .98, .55, .575, WOOD_B, { cut: .008 }); }
  k.box(-2.12, 2.12, 1.02, 1.12, -.06, .72, WOOD_B, { cut: .03, wear: .7 });
  metal(-2.1, 2.1, 1.035, 1.055, .718, .728, BRASS, {});
  // Foot rail on turned brackets.
  k.pipe([[-1.93, .225, .705], [1.93, .225, .705]], .025, BRASS, { n: t.sides(12), m: METAL });
  for (const x of [-1.95, 1.95]) metal(x - .022, x + .022, .2, .25, .68, .73, BRASS, { cut: .008 });
  for (const x of [-1.8, -.6, .6, 1.8]) metal(x - .022, x + .022, .2, .24, .55, .7, BRASS, { cut: .006 });
  lamp(-1.95, 1.95, .98, 1.0, .58, .6, AMBER);
  // Back wall, pilasters, shelves on brackets and a cornice.
  k.box(-2.2, 2.2, 0, 2.7, -1.45, -1.33, WOOD_C, { open: ['-y', '-z'] });
  for (const x of [-2.14, -.7, .7, 2.14]) k.box(x - .06, x + .06, 0, 2.62, -1.33, -1.29, WOOD, { cut: .012 });
  k.box(-2.2, 2.2, 2.62, 2.7, -1.45, -1.24, WOOD_B, { cut: .025 });
  for (const y of [.9, 1.45, 2.0]) {
    k.box(-2.05, 2.05, y, y + .06, -1.33, -1.02, WOOD_B, { cut: .012, wear: .5 });
    metal(-2.03, 2.03, y + .075, y + .09, -1.035, -1.02, BRASS, {});
    for (const x of [-1.95, -.7, .7, 1.95]) k.box(x - .02, x + .02, y - .14, y, -1.33, -1.14, IRON, { cut: .008, m: METAL });
    for (let i = 0; i < 11; i++) {
      if (rnd() < .25) continue;
      const x = -1.85 + i * .37 + rnd() * .08, h = .26 + rnd() * .14, colour = BOTTLES[Math.floor(rnd() * BOTTLES.length)], b = y + .06;
      k.lathe('y', x, -1.16, [[b, .04], [b + .012, .046], [b + h * .55, .046], [b + h * .7, .018], [b + h * .94, .016]], colour, { n, m: METAL, crease: 45, caps: [false, d < 2] });
      if (d > 1) k.lathe('y', x, -1.16, [[b + h * .94, .022], [b + h, .022]], BRASS, { n, m: METAL, crease: 45, caps: [false, true] });
      if (d > 1) k.lathe('y', x, -1.16, [[b + h * .18, .048], [b + h * .42, .048]], 0xd8c9a6, { n, caps: [false, false] });
    }
  }
  lamp(-2.05, 2.05, 2.55, 2.6, -1.3, -1.285, AMBER);
  // Drip mat, tap tower with handles, and the cups left out.
  k.box(.44, 1.26, 1.12, 1.132, .28, .5, IRON, { cut: .004, m: METAL });
  if (d > 1) for (let i = 0; i < 9; i++) metal(.48 + i * .09, .5 + i * .09, 1.132, 1.138, .29, .49, c.steel, {});
  k.box(.5, 1.2, 1.12, 1.2, .05, .3, IRON, { cut: .02, m: METAL });
  for (const x of [.62, .85, 1.08]) {
    k.lathe('y', x, .165, [[1.2, .026], [1.24, .02], [1.44, .02], [1.47, .03], [1.5, .018]], BRASS, { n, m: METAL, crease: 40, caps: [false, true] });
    k.pipe([[x, 1.47, .18], [x, 1.47, .28], [x, 1.43, .31]], .016, BRASS, { n: 8, m: METAL });
    k.lathe('y', x, .165, [[1.5, .014], [1.58, .02], [1.61, .012]], x === .85 ? WOOD_C : STONE, { n, crease: 45, caps: [false, true] });
  }
  for (const [x, z, colour] of [[-1.5, .45, STONE], [-1.25, .3, 0x9a4d3c], [-.3, .52, STONE], [1.65, .45, 0xd8c9a6]]) {
    k.lathe('y', x, z, [[1.12, .033], [1.135, .04], [1.23, .044], [1.23, .037], [1.2, .034]], colour, { n, crease: 45, caps: [false, false] });
    k.face([[x - .025, 1.2, z + .025], [x + .025, 1.2, z + .025], [x + .025, 1.2, z - .025], [x - .025, 1.2, z - .025]], WOOD_C);
    k.pipe([[x + .042, 1.205, z], [x + .072, 1.19, z], [x + .07, 1.15, z], [x + .04, 1.14, z]], .008, colour, { n: 6 });
  }
  // A folded cloth and a small till at the far end.
  k.box(-.86, -.62, 1.12, 1.14, .34, .56, 0x9a4d3c, { cut: .008 });
  k.box(-1.86, -1.62, 1.12, 1.26, .02, .24, IRON, { cut: .025, m: METAL }); lamp(-1.82, -1.66, 1.2, 1.235, .24, .244, AMBER);
}

// ---- retail counter (tools/build-zenith-metropolis-assets.mjs) -------------
const P = { base: 0x222337, metal: 0x505064, edge: 0x818198, velvet: 0x39264f, soft: 0x6d537e, pale: 0xe3dce3, glass: 0x25465a, cyan: 0x35d9ef, violet: 0xb66cff, warm: 0xe0b891 };

export function retailCounter(k, c, d) {
  const t = kit(k, c, d, 'retail-counter'), { lamp, metal } = t, n = t.sides(16), B = blocks(k);
  const light = (x, y, z, w, h, dp, colour) => lamp(x - w / 2, x + w / 2, y, y + h, z - dp / 2, z + dp / 2, colour);
  const rim = (x, y, z, w, dp, colour = P.edge) => B(x, y, z, w, .06, dp, colour, { cut: .02, m: METAL });
  // End piers with plinths, capitals, flutes and their light strips.
  for (const x of [-4.23, 4.23]) {
    B(x, 0, -.7, .54, .22, 2.5, P.metal, { cut: .04, open: ['-y'] });
    B(x, .22, -.72, .46, 3.4, 2.34, P.base, { cut: .07 });
    B(x, 3.62, -.7, .54, .3, 2.5, P.metal, { cut: .05 });
    for (const dx of d > 1 ? [-.15, .15] : [-.15]) B(x + dx, .3, .46, .05, 3.24, .06, P.edge, { cut: .012, m: METAL });
    light(x, 1.15, .495, .08, 2.2, .03, P.violet);
    if (d > 1) for (const y of [.8, 2.9]) B(x, y, -.72, .5, .04, 2.38, P.edge, { m: METAL });
  }
  // Fascia: stepped beam, soffit ribs and the sign bar.
  B(0, 3.45, -.7, 9, .55, 2.4, P.metal, { cut: .08 });
  B(0, 3.93, .5, 8.6, .04, .02, P.edge, { m: METAL });
  light(0, 3.52, .52, 8.3, .09, .03, P.violet);
  for (let i = 0; i < (d > 1 ? 13 : 7); i++) { const x = -3.6 + i * (d > 1 ? .6 : 1.2); B(x, 3.41, -.6, .08, .04, 1.9, P.base, { cut: .008 }); }
  // Back wall and three glazed vitrines with shelves of goods.
  B(0, 0, -1.38, 7.9, 3.38, .22, P.base, { cut: .03, open: ['-y'] });
  for (const x of [-4, -1.335, 1.335, 4]) B(x, 0, -1.25, .12, 3.3, .08, P.metal, { cut: .02, m: METAL });
  for (const [at, x] of [-2.67, 0, 2.67].entries()) {
    B(x, 1.16, -1.235, 2.22, 1.68, .09, P.glass, { cut: .012, m: METAL });
    light(x, 2.8, -1.17, 2.18, .025, .012, P.cyan);
    for (const s of [-1, 1]) B(x + s * 1.13, 1.12, -1.14, .06, 1.76, .14, P.edge, { cut: .012, m: METAL });
    for (const y of [1.16, 2.05]) rim(x, y, -.98, 2.2, .5);
    B(x, 1.1, -1.13, 2.34, .06, .18, P.edge, { cut: .015, m: METAL }); B(x, 2.84, -1.13, 2.34, .06, .18, P.edge, { cut: .015, m: METAL });
    for (const [row, y] of [1.22, 2.11].entries()) for (let i = 0; i < 5; i++) {
      const gx = x - .82 + i * .41, kind = (at + row + i) % 3, colour = [P.soft, P.pale, P.warm][(at * 2 + i + row) % 3];
      if (kind === 0) { B(gx, y, -.96, .2, .24, .18, colour, { cut: .03 }); if (d > 1) B(gx, y + .1, -.866, .1, .06, .006, P.base); }
      else if (kind === 1) k.lathe('y', gx, -.96, [[y, .05], [y + .02, .09], [y + .16, .08], [y + .2, .03], [y + .28, .028]], colour, { n, m: METAL, crease: 45, caps: [false, true] });
      else { B(gx, y, -.96, .26, .05, .2, P.metal, { cut: .01, m: METAL }); k.lathe('y', gx, -.96, [[y + .05, .06], [y + .15, .085], [y + .19, .04]], colour, { n, crease: 50, caps: [false, true] }); }
    }
    if (d > 1) light(x, .96, -1.262, 1.9, .025, .012, P.violet);
    k.inset(front(x - 1.05, x + 1.05, .16, .9, -1.27), -.02, .06, P.velvet, { frame: P.metal, wall: P.metal });
  }
  // The two counters: recessed panels, lit seam, stone top with a metal nose.
  for (const x of [-1.9, 1.9]) {
    B(x, 0, .57, 2.55, .1, .76, P.metal, { cut: .015, open: ['-y'] });
    B(x, .1, .565, 2.51, .92, .77, P.base, { cut: .05 });
    for (const dx of [-.82, 0, .82]) k.inset(front(x + dx - .34, x + dx + .34, .2, .76, .951), -.02, .04, P.velvet, { frame: P.metal, wall: P.metal });
    rim(x, 1.02, .58, 2.7, .96, P.pale);
    B(x, 1.0, 1.03, 2.66, .02, .03, P.edge, { m: METAL });
    light(x, .86, 1.0, 2.3, .04, .025, P.violet);
    // A till screen on one, sample trays on the other.
    if (x > 0) { B(x + .5, 1.08, .42, .06, .16, .06, P.metal, { m: METAL }); B(x + .5, 1.22, .42, .5, .32, .05, P.base, { cut: .015 }); light(x + .5, 1.25, .449, .42, .25, .008, P.cyan); }
    else for (let i = 0; i < 3; i++) {
      const gx = x - .7 + i * .5; B(gx, 1.08, .6, .4, .025, .5, P.metal, { cut: .008, m: METAL });
      for (let j = 0; j < (d > 1 ? 3 : 2); j++) k.lathe('y', gx, .45 + j * .15, [[1.105, .04], [1.15, .05], [1.17, .02]], [P.warm, P.soft, P.pale][(i + j) % 3], { n, crease: 50, caps: [false, true] });
    }
  }
}

// ---- envoy residence (tools/build-landmark-assets.mjs) ---------------------
const D = { dom: 0x2b2b35, domMid: 0x45455a, domEdge: 0x8f8aa0, violet: 0xa06bff, cream: 0xe3dce3, glass: 0x25465a, green: 0x4f6b45, warm: 0xffcf98 };

export function envoyResidence(k, c, d) {
  const t = kit(k, c, d, 'envoy-residence'), { lamp, metal } = t, n = t.sides(16), B = blocks(k);
  const light = (x, y, z, w, h, dp, colour) => lamp(x - w / 2, x + w / 2, y, y + h, z - dp / 2, z + dp / 2, colour);
  // Plinth with a stepped entrance and paving joints.
  B(0, 0, 0, 14, .4, 11, D.domMid, { cut: .08, open: ['-y'] });
  for (let i = 0; i < 2; i++) B(0, i * .13, 5.38 - i * .1, 3.4 - i * .5, .13, .24, D.domEdge, { cut: .02 });
  if (d > 1) for (let i = -5; i <= 5; i += 2) B(i, .4, 3.4, .05, .006, 3.8, D.dom);
  // Lower hall and upper pavilion with coursing and cornices.
  B(0, .4, -1.6, 11, 3.6, 6, D.cream, { cut: .1 });
  B(0, .4, -1.6, 11.12, .42, 6.12, D.domMid, { cut: .04 });
  B(0, 3.78, -1.6, 11.3, .22, 6.3, D.domEdge, { cut: .04 });
  B(0, 4, -1.6, 12.2, .35, 7.2, D.domEdge, { cut: .06 });
  for (let i = 0; i < (d > 1 ? 30 : 15); i++) B(-5.8 + i * (d > 1 ? .4 : .8), 3.9, 1.93, .16, .1, .14, D.domMid, { cut: .012 });
  B(0, 4.35, -2.4, 8, 3.2, 4.4, D.cream, { cut: .1 });
  B(0, 7.3, -2.4, 8.2, .25, 4.6, D.domEdge, { cut: .04 });
  B(0, 7.55, -2.4, 9, .45, 5.4, D.dom, { cut: .1 });
  for (const x of [-5.45, -1.9, 1.9, 5.45]) B(x, .82, 1.41, .26, 2.96, .08, D.domEdge, { cut: .02 });
  for (const x of [-3.95, -1.35, 1.35, 3.95]) B(x, 4.35, -.17, .22, 2.95, .08, D.domEdge, { cut: .02 });
  // Colonnade: fluted columns with bases and capitals.
  for (const x of [-5, -2.6, 2.6, 5]) {
    B(x, .4, 2, .66, .14, .66, D.domMid, { cut: .025 });
    k.lathe('y', x, 2, [[.54, .3], [.66, .24], [2.2, .235], [3.62, .2], [3.74, .26]], D.domEdge, { n: t.sides(24), crease: d > 1 ? 30 : 45, caps: [false, false] });
    B(x, 3.74, 2, .66, .26, .66, D.domEdge, { cut: .03 });
  }
  // Door with surround, leaves and lamp.
  B(0, .4, 1.43, 2.3, 2.92, .1, D.domEdge, { cut: .025 });
  for (const s of [-1, 1]) {
    B(s * .47, .4, 1.47, .92, 2.7, .08, D.dom, { cut: .015, m: METAL });
    for (const y of [.62, 1.62]) k.inset(front(s * .47 - .32, s * .47 + .32, y, y + .84, 1.512), .018, .06, D.domMid, { frame: D.dom, wall: D.domEdge });
    metal(s * .09 - .03, s * .09 + .03, 1.45, 1.75, 1.51, 1.56, D.domEdge, { cut: .008 });
  }
  light(0, 3.2, 1.52, 2.3, .07, .04, D.violet);
  // Windows with frames, mullions and sills.
  const window_ = (x, y, z, w, h) => {
    B(x, y, z, w, h, .06, D.glass, { m: METAL });
    for (const s of [-1, 1]) B(x + s * (w / 2 + .05), y - .05, z + .03, .1, h + .1, .1, D.domEdge, { cut: .015, m: METAL });
    for (const [yy, hh] of [[y - .1, .1], [y + h, .1]]) B(x, yy, z + .05, w + .3, hh, .16, D.domEdge, { cut: .02 });
    B(x, y, z + .035, .05, h, .02, D.domEdge, { m: METAL }); B(x, y + h * .66, z + .035, w, .05, .02, D.domEdge, { m: METAL });
    light(x - w * .27, y + .12, z + .034, w * .36, h * .32, .006, D.warm);
  };
  for (const x of [-3.8, 3.8]) window_(x, 1.3, 1.43, 2.2, 1.9);
  for (const x of [-2.4, 0, 2.4]) window_(x, 5, -.17, 1.7, 1.9);
  // Narrow windows round the sides of the lower hall.
  for (const s of [-1, 1]) for (const z of [-3.2, -1.6, 0]) {
    B(s * 5.53, 1.35, z, .06, 1.8, .7, D.glass, { m: METAL });
    for (const [y, h] of [[1.25, .1], [3.15, .1]]) B(s * 5.56, y, z, .1, h, .9, D.domEdge, { cut: .015 });
  }
  // Roof terrace: the panelled parapet with coping and posts, then planters.
  B(0, 4.35, 1.9, 12, .84, .1, D.domEdge, { cut: .012, m: METAL });
  metal(-6, 6, 5.17, 5.25, 1.83, 1.97, D.domEdge, { cut: .02 });
  for (let i = 0; i < 6; i++) k.inset(front(-5.9 + i * 1.98, -5.9 + i * 1.98 + 1.86, 4.45, 5.1, 1.951), -.014, .07, D.domEdge, { m: METAL, frame: D.domEdge, wall: D.domMid });
  for (let i = 0; i <= 6; i++) { const x = -5.94 + i * 1.98; metal(x - .05, x + .05, 4.35, 5.17, 1.93, 1.97, D.domEdge, { cut: .012 }); }
  if (d > 1) for (let i = 0; i < 6; i++) B(-4.95 + i * 1.98, 4.62, 1.957, .5, .3, .012, D.dom, { m: METAL });
  for (const x of [-5.2, 5.2]) {
    B(x, 4.35, .6, 1.2, .7, 1.6, D.domMid, { cut: .08 }); B(x, 5.0, .6, 1.28, .08, 1.68, D.domEdge, { cut: .02 });
    for (const [dx, dz, r] of [[-.22, -.4, .36], [.2, .1, .42], [-.1, .5, .3]].slice(0, d > 1 ? 3 : 2))
      k.lathe('y', x + dx, .6 + dz, [[5.05, r * .55], [5.05 + r * .7, r], [5.05 + r * 1.6, r * .55], [5.05 + r * 1.95, .02]], D.green, { n: t.sides(14), crease: 60, caps: [false, false] });
  }
}
