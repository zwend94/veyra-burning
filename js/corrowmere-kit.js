// Corrowmere's building vocabulary: lime-washed pilots' houses with slate
// gables, timber galleries and lanterns. Different work from the royal ivory
// and jade of the main island (habes-kit), on the same shared Kit. Every wall
// a visitor can meet also records a box; trims above head height do not.
import { Kit, rng } from './core.js';
import { C as CENTRE } from './corrowmere-data.js';

export const CC = { lime: 0xe9e4d6, cream: 0xe3d3ad, rose: 0xc99b86, sea: 0x9fb8ac, sky: 0xa9bcc6, ochre: 0xc9a05c, slate: 0x4c5662, slateB: 0x5d6570, timber: 0x4b3a2c, timberL: 0x7d6246, stone: 0x9b9486, stoneD: 0x7a7467, cobble: 0xaaa294, iron: 0x2f3438,
  lamp: 0xffd58a, window: 0xf6d79a, glass: 0x9fd0d4, copper: 0x4f8a7c, brass: 0xb98f49, sail: 0xe6dcc6, red: 0xa8493a, blue: 0x2f5670, green: 0x4d6b4a, hedge: 0x2f5231, leaf: 0x55753f, soil: 0x5d4a37, cloth: 0x3f6470, paper: 0xf0e6cc, water: 0x3f8f97, bloom: 0xc06f8e, bed: 0xcfd8d6 };
const flat = { flat: true };
export function isleKit(boxes) {
  const K = new Kit();
  // A frame at local [u, v] and floor y, front facing dir: 0 south (+z), 1 east (+x), 2 north, 3 west.
  // Inside it `a` runs along the front, `b` toward the viewer standing before the door.
  function frame(u, v, y, dir = 0) {
    const ox = CENTRE[0] + u, oz = CENTRE[1] + v, odd = dir & 1, at = (a, b) => dir === 0 ? [ox + a, oz + b] : dir === 1 ? [ox + b, oz - a] : dir === 2 ? [ox - a, oz - b] : [ox - b, oz + a], yaw = dir * Math.PI / 2;
    const F = {
      at, y, yaw, dir,
      solid(a, y0, b, w, h, d) { const [x, z] = at(a, b), W = odd ? d : w, D = odd ? w : d; boxes.push({ x0: x - W / 2, x1: x + W / 2, y0: y + y0, y1: y + y0 + h, z0: z - D / 2, z1: z + D / 2 }); },
      // y0 is the underside, in metres above the floor
      box(a, y0, b, w, h, d, c, s = false, o = flat) { const [x, z] = at(a, b); K.box(x, y + y0 + h / 2, z, w, h, d, c, { ...o, ry: yaw + (o.ry || 0) }); if (s) F.solid(a, y0, b, w, h, d); },
      glow(a, y0, b, w, h, d, c = CC.window, g = 1.2) { F.box(a, y0, b, w, h, d, c, false, { glow: g }); },
      cyl(a, y0, b, r0, r1, h, c, o = {}) { const [x, z] = at(a, b); K.cyl(x, y + y0 + h / 2, z, r0, r1, h, c, { seg: 10, ...flat, ...o }); if (o.solid) F.solid(a, y0, b, r1 * 1.8, h, r1 * 1.8); },
      sph(a, y0, b, w, h, d, c, o = flat) { const [x, z] = at(a, b); K.sph(x, y + y0, z, w, h, d, c, o); },
      // Gable roof with its ridge along the front (`along`) or running back from it.
      gable(a, y0, b, w, h, d, c, along = true) { const [x, z] = at(a, b); K.taper(x, y + y0 + h / 2, z, w, h, d, along ? 1 : .015, along ? .015 : 1, c, { ...flat, ry: yaw }); },
      taper(a, y0, b, w, h, d, tx, tz, c) { const [x, z] = at(a, b); K.taper(x, y + y0 + h / 2, z, w, h, d, tx, tz, c, { ...flat, ry: yaw }); },
    };
    return F;
  }
  const R = rng(60417);

  function lantern(F, a, y0, b, s = 1) { F.box(a, y0, b, .34 * s, .5 * s, .34 * s, CC.lamp, false, { glow: 1.9 }); F.box(a, y0 + .5 * s, b, .46 * s, .1 * s, .46 * s, CC.iron); F.box(a, y0 - .08 * s, b, .4 * s, .08 * s, .4 * s, CC.iron); }
  function post(F, a, b, h = 3.6) { F.cyl(a, 0, b, .06, .1, h, CC.iron, { seg: 6 }); F.solid(a, 0, b, .3, h, .3); F.box(a, h - .1, b + .28, .07, .07, .62, CC.iron); lantern(F, a, h - .75, b + .5, .95); }
  const window = (F, a, y0, b, w = 1.1, h = 1.5, shutter = CC.blue, side = 1) => {
    F.box(a, y0 - .08, b, w + .24, h + .2, .1, CC.timber); F.glow(a, y0, b + side * .05, w, h, .06, R() < .7 ? CC.window : 0x5d7480, 1.1); F.box(a, y0, b + side * .09, .06, h, .05, CC.lime); F.box(a, y0 + h * .55, b + side * .09, w, .06, .05, CC.lime);
    if (shutter != null) for (const s of [-1, 1]) F.box(a + s * (w * .5 + .36), y0, b + side * .06, .5, h, .07, shutter);
  };
  // A closed terrace house: jettied upper floor, corner posts, gable, chimney, door hood, flower box.
  function house(u, v, y, dir, o = {}) {
    const { w = 12, d = 12, floors = 2, wall = CC.lime, shutter = CC.blue, roof = CC.slate, along = R() < .5, hood = CC.timber } = o, F = frame(u, v, y, dir), h = floors * 3.1 + .5, jet = floors > 1 ? .45 : 0;
    F.box(0, -1.6, 0, w + .3, 2.15, d + .3, CC.stoneD); F.box(0, .4, 0, w, 3.1, d, wall); F.solid(0, -1.6, 0, w + .3, h + 1.6, d + .3);
    if (floors > 1) { F.box(0, 3.5, jet / 2, w + .1, h - 3.5, d + jet, wall); F.box(0, 3.32, d / 2 + jet - .1, w + .3, .26, .4, CC.timber); for (let i = 0; i < 4; i++) F.box((i / 3 - .5) * (w - .8), 3.02, d / 2 + .2, .22, .36, .5, CC.timber); }
    for (const s of [-1, 1]) { F.box(s * (w / 2 - .02), .4, d / 2 + .02, .26, h - .4, .16, CC.timber); if (floors > 1) F.box(s * (w / 2 - .02), 3.5, d / 2 + jet + .02, .3, h - 3.5, .16, CC.timber); }
    const rh = along ? d * .34 : w * .34; F.gable(0, h, jet / 2, w + 1, rh, d + jet + 1, roof, along); F.box(0, h - .12, jet / 2, w + .9, .2, d + jet + .9, CC.timber);
    F.box(w * .3, h + rh * .3, -d * .18, 1.1, rh * .9 + 1, 1.1, CC.stone); F.box(w * .3, h + rh * 1.2 + 1, -d * .18, 1.3, .2, 1.3, CC.stoneD); F.cyl(w * .3, h + rh * 1.2 + 1.2, -d * .18, .2, .26, .6, CC.red, { seg: 6 });
    const n = Math.max(2, Math.round(w / 4)), at = Math.floor(R() * n);
    for (let i = 0; i < n; i++) { const a = ((i + .5) / n - .5) * (w - .6);
      if (i === at) { F.box(a, .1, d / 2 + .06, 1.5, 2.5, .14, CC.timber); F.box(a, .15, d / 2 + .12, 1.1, 2.2, .1, shutter); F.sph(a + .38, 1.2, d / 2 + .2, .12, .12, .12, CC.brass); F.taper(a, 2.75, d / 2 + .55, 2, .5, 1.2, .9, .25, hood); F.box(a, -.02, d / 2 + .6, 1.8, .2, 1, CC.stone); lantern(F, a + 1.15, 2, d / 2 + .3, .7); }
      else { window(F, a, 1.05, d / 2 + .04, 1.15, 1.4, shutter); F.box(a, .72, d / 2 + .3, 1.5, .26, .4, CC.timberL); F.box(a, .95, d / 2 + .3, 1.35, .22, .3, i % 2 ? CC.bloom : CC.leaf); }
      for (let f = 1; f < floors; f++) window(F, a, .95 + f * 3.1, d / 2 + jet + .06, 1.05, 1.35, shutter); }
    for (const s of [-1, 1]) for (let f = 0; f < floors; f++) { const [x, z] = F.at(s * (w / 2 + (f ? .06 : .01)), 0); K.box(x, y + 1.7 + f * 3.1, z, 1.1, 1.3, .1, CC.window, { glow: 1.05, ry: F.yaw + Math.PI / 2 }); }
    return F;
  }
  // An open building: real walls with a doorway, floor, beamed ceiling and roof. `front` cuts: [centre, width]; back likewise.
  function hall(u, v, y, dir, o = {}) {
    const { w, d, h = 4.2, wall = CC.lime, roof = CC.slate, door = [0, 3], back = null, upper = 0, along = true, shutter = CC.blue, floor = 0xa88a62, sides = true } = o, F = frame(u, v, y, dir), T = .45;
    const run = (b, cut, face) => { const spans = cut ? [[-w / 2, cut[0] - cut[1] / 2], [cut[0] + cut[1] / 2, w / 2]] : [[-w / 2, w / 2]]; for (const [p, q] of spans) if (q - p > .1) { F.box((p + q) / 2, 0, b, q - p, h, T, wall, true); const n = Math.floor((q - p) / 3.4); for (let i = 0; i < n; i++) { const a = p + (i + .5) * (q - p) / n; window(F, a, 1.2, b + face * (T / 2 + .03), 1.3, 1.7, shutter, face); F.glow(a, 1.2, b - face * (T / 2 + .03), 1.3, 1.7, .04, CC.window, 1.15); } }
      if (cut) { F.box(cut[0], 2.75, b, cut[1], h - 2.75, T, wall); F.solid(cut[0], 2.75, b, cut[1], h - 2.75, T); for (const s of [-1, 1]) F.box(cut[0] + s * (cut[1] / 2 + .05), 0, b + face * .1, .28, 2.9, .6, CC.timber); F.box(cut[0], 2.75, b + face * .1, cut[1] + .6, .3, .62, CC.timber); } };
    run(d / 2 - T / 2, door, 1); run(-d / 2 + T / 2, back, -1);
    for (const s of [-1, 1]) { F.box(s * (w / 2 - T / 2), 0, 0, T, h, d, wall, true); if (sides) for (let i = 0, n = Math.max(1, Math.round(d / 5)); i < n; i++) { const [x, z] = F.at(s * (w / 2 + .02), ((i + .5) / n - .5) * d); K.box(x, y + 2, z, 1.2, 1.6, .1, CC.window, { glow: 1.1, ry: F.yaw + Math.PI / 2 }); } }
    F.box(0, -.35, 0, w + .5, .37, d + .5, CC.stone); F.box(0, .02, 0, w - T * 2, .05, d - T * 2, floor); for (const s of [-1, 1]) { F.box(s * (w / 2 - T - .06), .05, 0, .12, 1, d - T * 2, CC.timberL); }
    const top = h + upper; F.box(0, h, 0, w, .3, d, CC.timber); F.glow(0, h - .05, 0, w - T * 2, .05, d - T * 2, 0xc9a878, .34); F.solid(0, h, 0, w, .3 + upper, d);
    for (let i = 0, n = Math.round(w / 2.6); i <= n; i++) F.box((i / n - .5) * (w - 1), h - .22, 0, .2, .24, d - 1, CC.timber);
    if (upper) { F.box(0, h + .3, 0, w + .2, upper - .3, d + .2, wall); for (let i = 0, n = Math.round(w / 3.6); i < n; i++) for (const s of [-1, 1]) window(F, ((i + .5) / n - .5) * (w - 1), h + .9, s * (d / 2 + .14), 1.1, Math.min(1.6, upper - 1.2), shutter, s); }
    const rh = (along ? d : w) * .32; F.gable(0, top + .3, 0, w + 1.4, rh, d + 1.4, roof, along); F.box(0, top + .15, 0, w + 1.2, .2, d + 1.2, CC.timber);
    F.box(-w * .32, top + rh * .3, -d * .2, 1.2, rh + 1, 1.2, CC.stone); F.box(door[0], -.03, d / 2 + .7, door[1] + 1, .1, 1.4, CC.stone);
    for (const s of [-1, 1]) lantern(F, door[0] + s * (door[1] / 2 + .8), 2.1, d / 2 + .25, .8);
    F.h = h; F.w = w; F.d = d; return F;
  }
  const sign = (F, a, b, c, icon) => { F.box(a, 3.5, b + .9, .1, .1, 1.8, CC.iron); F.box(a, 2.45, b + 1.15, .12, 1, 1.2, c); icon?.(F, a, b + 1.15); };

  // ---------------------------------------------------------------- furniture (all with collision)
  const table = (F, a, b, w = 2.2, d = 1.1, c = CC.timberL) => { F.box(a, .74, b, w, .1, d, c); for (const s of [-1, 1]) F.box(a + s * (w / 2 - .18), 0, b, .16, .74, d - .2, CC.timber); F.solid(a, 0, b, w, .86, d); };
  const bench = (F, a, b, w = 1.8, along = true) => { F.box(a, .4, b, along ? w : .5, .1, along ? .5 : w, CC.timberL); F.box(a, 0, b, along ? w - .4 : .2, .4, along ? .2 : w - .4, CC.timber); F.solid(a, 0, b, along ? w : .5, .5, along ? .5 : w); };
  const shelf = (F, a, b, w = 2.4, h = 2.2, side = 0) => { const W = side ? .5 : w, D = side ? w : .5; F.box(a, 0, b, W, h, D, CC.timber, true); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const t = ((i + .5) / 6 - .5) * (w - .3), c = [CC.red, CC.blue, CC.ochre, CC.paper, CC.green, CC.copper][Math.floor(R() * 6)], q = side ? side * .3 : .3; F.box(side ? a + q : a + t, .22 + r * h * .235, side ? b + t : b + q, side ? .12 : w / 8, h * .15, side ? w / 8 : .12, c); } };
  const barrel = (F, a, b, s = 1) => { F.cyl(a, 0, b, .36 * s, .36 * s, .95 * s, CC.timberL, { seg: 9 }); for (const t of [.2, .7]) F.cyl(a, t * s, b, .38 * s, .38 * s, .07 * s, CC.iron, { seg: 9 }); F.solid(a, 0, b, .66 * s, .95 * s, .66 * s); };
  const crate = (F, a, b, s = .9, c = CC.timberL, y0 = 0) => { F.box(a, y0, b, s, s, s, c); F.box(a, y0 + s * .42, b, s + .05, s * .12, s + .05, CC.timber); F.solid(a, y0, b, s, s, s); };
  const bed = (F, a, b, turned = false) => { const W = turned ? 2.1 : 1, D = turned ? 1 : 2.1; F.box(a, .1, b, W, .34, D, CC.timberL); F.box(a, .44, b, W - .06, .18, D - .06, CC.bed); F.box(turned ? a - .75 : a, .6, turned ? b : b - .75, turned ? .45 : .8, .14, turned ? .8 : .45, CC.paper); F.box(turned ? a + .35 : a, .61, turned ? b : b + .35, turned ? 1.2 : 1.02, .08, turned ? 1.02 : 1.2, CC.cloth); F.solid(a, 0, b, W, .7, D); };
  const stove = (F, a, b) => { F.box(a, 0, b, 1.3, 1.1, .9, CC.iron, true); F.glow(a, .35, b + .46, .7, .4, .04, 0xff8a3c, 1.8); F.cyl(a, 1.1, b, .14, .14, 2.8, CC.iron, { seg: 8 }); };
  const counter = (F, a, b, w = 4, c = CC.timber) => { F.box(a, 0, b, w, 1, .7, c, true); F.box(a, 1, b, w + .2, .08, .9, CC.timberL); };
  const rug = (F, a, b, w, d, c = CC.cloth) => { F.box(a, .08, b, w, .02, d, c); F.box(a, .085, b, w - .5, .02, d - .5, CC.ochre); F.box(a, .09, b, w - .8, .02, d - .8, c); };
  const picture = (F, a, y0, b, w, h, c, face = 1) => { F.box(a, y0, b, w + .2, h + .2, .08, CC.brass); F.box(a, y0 + .1, b + face * .05, w, h, .04, c); F.box(a - w * .1, y0 + .1 + h * .15, b + face * .08, w * .34, h * .5, .03, CC.lime); F.box(a + w * .2, y0 + .1 + h * .1, b + face * .08, w * .3, h * .28, .03, CC.sea); };
  const chandelier = (F, a, y0, b, r = 1) => { F.cyl(a, y0 + .3, b, .03, .03, 1.2, CC.iron, { seg: 4 }); F.cyl(a, y0 + .2, b, r, r, .08, CC.brass, { seg: 12 }); for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; F.box(a + Math.cos(t) * r * .9, y0 + .28, b + Math.sin(t) * r * .9, .12, .3, .12, CC.lamp, false, { glow: 2 }); } };
  // ---------------------------------------------------------------- the open air
  const stall = (F, a, b, c, goods) => { F.box(a, .8, b, 3, .12, 1.3, CC.timberL); F.box(a, 0, b, 2.8, .8, 1.1, CC.timber); F.solid(a, 0, b, 3, .95, 1.3); for (const s of [-1, 1]) for (const t of [-.9, .9]) F.cyl(a + s * 1.45, 0, b + t, .05, .05, 2.5, CC.timber, { seg: 5 }); F.taper(a, 2.5, b, 3.6, .7, 2.6, .7, .1, c); for (let i = 0; i < 5; i++) F.sph(a - 1.1 + i * .55, 1.05, b + (i % 2) * .3 - .1, .42, .36, .42, goods[i % goods.length]); };
  const skiff = (F, a, y0, b, len, c = CC.blue, sail = true, solid = true) => { const [x, z] = F.at(a, b); for (const e of [0, 1]) { const [p, q] = F.at(a, b + (e ? .25 : -.25) * len); K.wedge(p, F.y + y0 + .55, q, len * .3, 1.1, len / 2, .12, .8, c, { ...flat, ry: F.yaw + e * Math.PI }); } K.box(x, F.y + y0 + 1.12, z, len * .3 + .12, .12, len * .82, CC.timberL, { ...flat, ry: F.yaw }); K.box(x, F.y + y0 + 1.14, z, len * .22, .1, len * .6, CC.timber, { ...flat, ry: F.yaw }); if (sail) { F.cyl(a, y0 + 1, b, .07, .1, len * .85, CC.timberL, { seg: 6 }); F.taper(a, y0 + 2, b + len * .16, .06, len * .62, len * .34, 1, .06, CC.sail); } if (solid) F.solid(a, y0, b, len * .3, 1.2, len * .9); };
  const net = (F, a, b) => { for (const s of [-1, 1]) { F.cyl(a + s * 1.8, 0, b, .06, .08, 2.4, CC.timber, { seg: 5 }); F.solid(a + s * 1.8, 0, b, .2, 2.4, .2); } F.box(a, 2.2, b, 3.8, .08, .08, CC.timber); for (let i = 0; i < 8; i++) F.box(a - 1.6 + i * .46, .5 + (i % 3) * .1, b, .05, 1.7, .05, CC.ochre); for (let i = 0; i < 4; i++) F.box(a, .7 + i * .42, b, 3.4, .05, .05, CC.ochre); for (let i = 0; i < 3; i++) F.sph(a - 1.2 + i * 1.2, 2.1, b + .1, .26, .26, .26, CC.red); };
  // A wall with a coping, dressed on both faces; `parapet` above the upper ground.
  const wall = (u0, v0, u1, v1, y0, y1, c = CC.stone, t = .9) => { const F = frame((u0 + u1) / 2, (v0 + v1) / 2, y0), w = Math.abs(u1 - u0) || t, d = Math.abs(v1 - v0) || t; F.box(0, 0, 0, w, y1 - y0, d, c, true); F.box(0, y1 - y0, 0, w + .25, .22, d + .25, CC.lime); };
  return { K, R, frame, house, hall, lantern, post, window, sign, table, bench, shelf, barrel, crate, bed, stove, counter, rug, picture, chandelier, stall, skiff, net, wall };
}
