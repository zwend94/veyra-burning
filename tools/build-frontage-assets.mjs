// Halden frontage kit: interchangeable street-front bays with real recessed,
// stocked interiors. Every bay shares one envelope family so a street can mix
// them without moving collision: 3.2 m pitch, two storeys, front toward +Z,
// origin on the ground at the middle. Each id is built at three detail levels
// from the same description (base, medium, high), with identical bounds and the
// same three materials. node tools/build-frontage-assets.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { workshop, C, GLOW, METAL } from './asset-shapes.mjs';

export const P = { dark:0x24262e, steel:0x66727c, cream:0xc9bda0, rust:0x8a4a32, teal:0x2b6e73, ember:0xc25a30,
  window:0xffd79a, amber:0xd9a441, brick:0x8a7668, brickDeep:0x6f5a4f, stone:0xa79a86, slate:0x5d6b6e,
  wood:0x6b4a30, woodPale:0x96704a, leaf:0x4f7a4a, leafPale:0x74995c, clay:0xa9603f, paper:0xe6d3a8,
  indigo:0x39455f, moss:0x5d6b52, rose:0x9a5560, ink:0x17191f, brass:0xb08a3a, sack:0xa28e68 };

// Small deterministic stream: the same bay always stocks the same shelves.
const stream = seed => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

export function tools(p, detail, seed) {
  const rnd = stream(seed);
  const rect = (x0, x1, y0, y1, z, col, bucket, both) =>
    p.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z], col, { bucket, both });
  const glow = (x0, x1, y0, y1, z, col) => rect(x0, x1, y0, y1, z, col, GLOW);
  const box = (x0, x1, y0, y1, z0, z1, col, o) => p.box(x0, x1, y0, y1, z0, z1, col, o);
  const metal = (x0, x1, y0, y1, z0, z1, col, o = {}) => p.box(x0, x1, y0, y1, z0, z1, col, { ...o, bucket: METAL });
  const post = (x, y0, y1, z, r, col, sides = 6, bucket) =>
    p.prism('y', p.ngon(x, z, r, detail > 1 ? sides + 2 : sides), y0, y1, col, { bucket, caps: [false, true] });

  // Front wall with openings, so shops and windows have real depth.
  function wall(x0, x1, y0, y1, holes, col, z = 0) {
    const xs = [...new Set([x0, x1, ...holes.flatMap(h => [h[0], h[1]])])].sort((a, b) => a - b);
    const ys = [...new Set([y0, y1, ...holes.flatMap(h => [h[2], h[3]])])].sort((a, b) => a - b);
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
      const mx = (xs[i] + xs[i+1]) / 2, my = (ys[j] + ys[j+1]) / 2;
      if (holes.some(h => mx > h[0] && mx < h[1] && my > h[2] && my < h[3])) continue;
      rect(xs[i], xs[i+1], ys[j], ys[j+1], z, col);
    }
  }
  // Inside of an opening: jambs, head, floor and a back wall (lit or dark).
  function recess([x0, x1, y0, y1], depth, side, back, lit, floor = side) {
    const z = -depth;
    p.quad([x0,y0,0],[x0,y0,z],[x0,y1,z],[x0,y1,0], side);
    p.quad([x1,y0,z],[x1,y0,0],[x1,y1,0],[x1,y1,z], side);
    p.quad([x0,y1,z],[x1,y1,z],[x1,y1,0],[x0,y1,0], P.ink);
    p.quad([x0,y0,0],[x1,y0,0],[x1,y0,z],[x0,y0,z], floor);
    rect(x0, x1, y0, y1, z, back, lit ? GLOW : undefined);
  }

  function window_(x, y, w, h, { lit = true, shutters = null, curtain = null, frame = P.dark } = {}) {
    const hole = [x - w/2, x + w/2, y, y + h];
    recess(hole, .2, P.brickDeep, lit ? [0x8d5f34, 0x8d5f34, 0xe7ba7c, 0xe7ba7c] : 0x1c2a31, lit);
    if (curtain) {
      rect(x - w/2, x - w*.2, y + .04, y + h, -.16, curtain);
      rect(x + w*.28, x + w/2, y + h*.35, y + h, -.15, curtain);
    }
    // Frame, mullion and transom sit proud of the glass.
    rect(x - .022, x + .022, y, y + h, -.08, frame);
    rect(x - w/2, x + w/2, y + h*.64, y + h*.64 + .045, -.075, frame);
    box(x - w/2 - .1, x + w/2 + .1, y - .1, y, 0, .15, P.stone, { open: ['-z'] });
    box(x - w/2 - .08, x + w/2 + .08, y + h, y + h + .12, 0, .07, P.stone, { open: ['-z'] });
    for (const s of [-1, 1]) box(x + s*w/2 - .03, x + s*w/2 + .03, y, y + h, 0, .035, frame, { open: ['-z', '-y', '+y'] });
    if (shutters) for (const s of [-1, 1]) {
      const a = x + s*(w/2 + .04), b = x + s*(w/2 + .3), x0 = Math.min(a, b), x1 = Math.max(a, b);
      box(x0, x1, y + .02, y + h - .02, 0, .05, shutters, { open: ['-z'] });
      const slats = [0, 4, 8][detail];
      for (let i = 0; i < slats; i++) { const yy = y + .1 + i*(h - .24)/slats;
        box(x0 + .03, x1 - .03, yy, yy + .035, .05, .068, P.dark, { open: ['-z', '-x', '+x'] }); }
    }
    if (detail) { // sill stock: a pot, a jar, a folded cloth
      const px = x - w*.22;
      post(px, y, y + .13, .075, .06, P.clay);
      box(px - .08, px + .08, y + .12, y + .25, .02, .13, P.leaf, { bevel: detail > 1 ? .045 : 0 });
    }
  }

  // Striped cloth awning with a scalloped valance; `front` is the outer edge.
  function awning(x0, x1, yHigh, yLow, front, colours, stripes = 8) {
    const w = (x1 - x0) / stripes;
    for (let i = 0; i < stripes; i++) {
      const a = x0 + i*w, b = a + w, col = colours[i % colours.length];
      const zm = front*.55, ym = yLow + (yHigh - yLow)*.56;
      if (detail) { // sagging two-part slope
        p.quad([a,ym,zm],[b,ym,zm],[b,yHigh,.02],[a,yHigh,.02], col, { both: true });
        p.quad([a,yLow,front],[b,yLow,front],[b,ym,zm],[a,ym,zm], col, { both: true, shade: 1.08 });
      } else p.quad([a,yLow,front],[b,yLow,front],[b,yHigh,.02],[a,yHigh,.02], col, { both: true });
      if (detail > 1) {
        p.quad([a,yLow-.1,front],[b,yLow-.1,front],[b,yLow,front],[a,yLow,front], col, { both: true, shade: .9 });
        p.quad([a,yLow-.1,front],[a+w/2,yLow-.19,front],[a+w/2,yLow-.19,front],[b,yLow-.1,front], col, { both: true, shade: .9 });
      } else rect(a, b, yLow - .14, yLow, front, col, undefined, true);
    }
    for (const x of [x0 + .06, x1 - .06]) {
      p.ribbon([x, yLow - .45, .02], [x, yLow + .02, front - .06], .035, [1,0,0], P.dark, METAL);
      p.ribbon([x0, yLow, front - .02], [x1, yLow, front - .02], .03, [0,1,0], P.dark, METAL);
    }
  }

  function bottles(x0, x1, y, z, colours, gap = .13) {
    for (let x = x0 + gap/2; x < x1; x += gap) {
      const h = .12 + rnd()*.14, r = .03 + rnd()*.022, col = colours[Math.floor(rnd()*colours.length)];
      if (rnd() < .12) continue;
      if (detail === 0) rect(x - r, x + r, y, y + h, z, col);
      else {
        p.prism('y', p.ngon(x, z, r, detail > 1 ? 7 : 4), y, y + h, col, { caps: [false, true], bucket: METAL });
        if (detail > 1) p.prism('y', p.ngon(x, z, r*.42, 4), y + h, y + h + .05, P.cream, { caps: [false, true] });
      }
    }
  }
  function crates(x, y, z, n, size = .3, col = P.woodPale) {
    for (let i = 0; i < n; i++) {
      const s = size*(1 - i*.12), cx = x + (rnd() - .5)*.08, yy = y + i*size*.82;
      box(cx - s/2, cx + s/2, yy, yy + s*.78, z - s/2, z + s/2, col, { bevel: detail ? .02 : 0, open: ['-y'] });
      if (detail) for (const d of [.18, .56]) rect(cx - s/2, cx + s/2, yy + s*d, yy + s*d + .035, z + s/2 + .004, P.wood);
      if (detail > 1 && i === n - 1) for (let k = 0; k < 5; k++) {
        const a = cx - s*.36 + k*s*.18;
        p.prism('y', p.ngon(a, z + (k%2 ? .05 : -.05), s*.11, 6), yy + s*.74, yy + s*.9, [P.ember, P.amber, P.leafPale][k%3], { caps: [false, true] });
      }
    }
  }
  function sack(x, y, z, r, col = P.sack) {
    p.prism('y', p.ngon(x, z, r, detail > 1 ? 8 : 6), y, y + r*1.7, col, { caps: [false, false] });
    for (const q of p.ngon(x, z, r, detail > 1 ? 8 : 6).map((a, i, all) => [a, all[(i+1)%all.length]])) {
      p.quad([q[0][0], y + r*1.7, q[0][1]], [x, y + r*2.2, z], [x, y + r*2.2, z], [q[1][0], y + r*1.7, q[1][1]], col, { both: true, shade: 1.08 });
    }
  }
  function lantern(x, y, z, col = 0xffc070) {
    p.ribbon([x, y + .34, z], [x, y + .16, z], .016, [1,0,0], P.ink, 0);
    p.prism('y', p.ngon(x, z, .09, detail > 1 ? 8 : 5), y - .1, y + .12, col, { bucket: GLOW });
    p.prism('y', p.ngon(x, z, .11, detail > 1 ? 8 : 5), y + .12, y + .17, P.dark);
    if (detail) p.prism('y', p.ngon(x, z, .07, 6), y - .15, y - .1, P.dark);
  }
  function pipe(x, y0, y1, z = .09, col = P.rust) {
    post(x, y0, y1, z, .045, col, 4, METAL);
    if (detail) for (let y = y0 + .55; y < y1 - .2; y += 1.45) metal(x - .075, x + .075, y, y + .06, 0, z + .055, P.dark, { open: ['-z'] });
  }
  function vent(x, y, w = .46, h = .4) {
    box(x - w/2, x + w/2, y, y + h, 0, .22, P.steel, { bevel: .03, open: ['-z'] });
    const n = [3, 4, 7][detail];
    for (let i = 0; i < n; i++) rect(x - w*.38, x + w*.38, y + h*.14 + i*h*.72/n, y + h*.14 + i*h*.72/n + h*.05, .224, P.dark);
    if (detail > 1) {
      for (const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) rect(x + a*w*.43 - .014, x + a*w*.43 + .014, y + h/2 + b*h*.43 - .014, y + h/2 + b*h*.43 + .014, .226, P.cream);
      p.ribbon([x + w*.3, y, .12], [x + w*.42, y - .7, .04], .025, [0,0,1], P.ink, 0);
    }
  }
  // Hanging blade sign; the emblem tells the trade without lettering.
  function blade(x, y, field, emblem) {
    metal(x - .02, x + .02, y + .56, y + .6, 0, .56, P.dark, { open: ['-z'] });
    box(x - .035, x + .035, y - .02, y + .5, .12, .56, field, { bevel: detail ? .015 : 0 });
    for (const s of [-1, 1]) {
      const X = x + s*.039;
      const e = (z0, z1, y0, y1, col = P.cream) => p.quad([X,y+y0,s>0?z1:z0],[X,y+y0,s>0?z0:z1],[X,y+y1,s>0?z0:z1],[X,y+y1,s>0?z1:z0], col, { bucket: GLOW });
      if (emblem === 'cup') { e(.22,.42,.1,.28); e(.42,.48,.15,.24); e(.25,.28,.32,.42,P.paper); e(.34,.37,.32,.44,P.paper); e(.18,.46,.05,.08); }
      if (emblem === 'gear') { e(.26,.42,.16,.34); e(.31,.37,.08,.42); e(.2,.48,.22,.28); }
      if (emblem === 'cloth') { e(.2,.48,.36,.4); e(.23,.3,.08,.36,P.amber); e(.31,.38,.14,.36); e(.39,.46,.05,.36,P.ember); }
      if (emblem === 'rope') { e(.24,.44,.32,.36); e(.24,.28,.14,.32); e(.4,.44,.14,.32); e(.24,.44,.1,.14); e(.32,.36,.18,.42,P.amber); }
      if (emblem === 'loaf') { e(.2,.48,.14,.24,P.amber); e(.24,.44,.24,.31,P.amber); e(.27,.3,.22,.3,P.paper); e(.36,.39,.22,.3,P.paper); }
    }
  }
  function cable(x0, y0, x1, y1, z, sag) {
    const n = [3, 6, 10][detail];
    for (let i = 0; i < n; i++) {
      const at = t => [x0 + (x1-x0)*t, y0 + (y1-y0)*t - Math.sin(Math.PI*t)*sag, z];
      p.ribbon(at(i/n), at((i+1)/n), .02, [0,0,1], P.ink, 0);
    }
  }
  // A bank of small drawers against a back wall, with pulls at near range.
  function drawers(x0, x1, y0, y1, z, cols, rows) {
    box(x0, x1, y0, y1, z - .1, z, P.wood, { open: ['-z', '-y'] });
    const w = (x1 - x0) / cols, h = (y1 - y0) / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      rect(x0 + i*w + .018, x0 + (i+1)*w - .018, y0 + j*h + .018, y0 + (j+1)*h - .018, z + .003, (i + j) % 3 ? P.woodPale : 0x86603e);
      if (detail) box(x0 + (i+.5)*w - .03, x0 + (i+.5)*w + .03, y0 + (j+.55)*h - .012, y0 + (j+.55)*h + .012, z + .003, z + .02, P.brass, { open: ['-z'] });
    }
  }
  // Goods strung from the ceiling: dried stalks, coils, ladles.
  function hanging(x0, x1, yTop, z, colours) {
    const n = [3, 5, 9][detail];
    metal(x0, x1, yTop - .02, yTop, z - .01, z + .01, P.dark);
    for (let i = 0; i < n; i++) {
      const x = x0 + (i + .5)*(x1 - x0)/n, d = .08 + rnd()*.14, h = .1 + rnd()*.14, c = colours[i % colours.length];
      p.ribbon([x, yTop, z], [x, yTop - d, z], .012, [1,0,0], P.ink, 0);
      p.prism('y', p.ngon(x, z, .045 + rnd()*.02, detail > 1 ? 7 : 4), yTop - d - h, yTop - d, c);
    }
  }
  // A doorway to a back room, half covered by a split curtain.
  function backDoor(x, z, cloth) {
    rect(x - .34, x + .34, .42, 2.02, z + .004, P.ink);
    box(x - .4, x + .4, 2.02, 2.1, z, z + .05, P.wood, { open: ['-z'] });
    for (const s of [-1, 1]) {
      box(x + s*.37 - .03, x + s*.37 + .03, .42, 2.02, z, z + .05, P.wood, { open: ['-z', '-y', '+y'] });
      rect(x + Math.min(s*.02, s*.34), x + Math.max(s*.02, s*.34), 1.32, 2.0, z + .02, cloth);
      if (detail) rect(x + Math.min(s*.2, s*.34), x + Math.max(s*.2, s*.34), .9, 1.32, z + .018, cloth);
    }
  }
  return { rnd, rect, glow, box, metal, post, wall, recess, window_, awning, bottles, crates, sack, lantern, pipe, vent, blade, cable, drawers, hanging, backDoor };
}

// ---- The bay shell: plinth, band, cornice and pilasters shared by every bay --
function shell(p, t, detail, { wall, trim, holes }) {
  const { box, rect } = t;
  t.wall(-1.6, 1.6, 0, 6.4, holes, wall);
  // Closed back and roof: a bay can stand free or end a row.
  p.quad([1.6,0,-.5],[-1.6,0,-.5],[-1.6,6.4,-.5],[1.6,6.4,-.5], wall, { shade: .8 });
  p.quad([-1.6,6.4,0],[1.6,6.4,0],[1.6,6.4,-.5],[-1.6,6.4,-.5], P.dark);
  for (const s of [-1, 1]) p.quad(...(s < 0 ? [[-1.6,0,-.5],[-1.6,0,0],[-1.6,6.4,0],[-1.6,6.4,-.5]] : [[1.6,0,0],[1.6,0,-.5],[1.6,6.4,-.5],[1.6,6.4,0]]), wall);
  // Plinth is broken at doorways by the caller's openings reaching the floor.
  box(-1.66, -1.36, 0, .34, -.5, .14, P.dark, { open: ['-y', '-z'] });
  box(1.36, 1.66, 0, .34, -.5, .14, P.dark, { open: ['-y', '-z'] });
  // Floor band, with a shadow reveal under it.
  box(-1.62, 1.62, 3.06, 3.24, 0, .2, trim, { open: ['-z'], bevel: .03 });
  rect(-1.6, 1.6, 2.99, 3.06, .012, P.ink);
  // Cornice: fixes the envelope at x ±1.7, top 6.68, back -0.5.
  box(-1.7, 1.7, 6.54, 6.68, -.5, .3, P.dark, { open: ['-z'] });
  box(-1.64, 1.64, 6.36, 6.54, -.5, .18, trim, { open: ['-z', '+y'] });
  if (detail) for (let i = 0; i < 9; i++) { const x = -1.44 + i*.36; box(x - .05, x + .05, 6.24, 6.36, 0, .15, P.stone, { open: ['-z', '+y'] }); }
  for (const x of [-1.5, 1.5]) {
    box(x - .1, x + .1, .34, 6.36, 0, .1, trim, { open: ['-z', '-y', '+y'] });
    if (detail) { box(x - .13, x + .13, 2.86, 3.06, 0, .14, P.stone, { open: ['-z'] }); box(x - .13, x + .13, .34, .56, 0, .13, P.stone, { open: ['-z', '-y'] }); }
    if (detail > 1) for (let i = 0; i < 6; i++) rect(x - .09, x + .09, 3.55 + i*.46, 3.565 + i*.46, .104, P.ink);
  }
}
function balcony(t, detail, front, x0 = -1.3, x1 = 1.3, rail = P.dark) {
  const { box, metal } = t;
  metal(x0, x1, 3.62, 3.72, 0, front, P.steel, { open: ['-z'] });
  box(x0, x1, 4.4, 4.47, front - .06, front, rail);
  const n = [8, 12, 18][detail];
  for (let i = 0; i <= n; i++) { const x = x0 + .03 + i*(x1 - x0 - .06)/n; box(x - .014, x + .014, 3.72, 4.4, front - .05, front - .015, rail, { open: ['-y', '+y'] }); }
  for (const x of [x0 + .1, x1 - .1]) t.cable(x, 3.3, x, 3.62, front*.4, 0);
}
function awningColours(a, b) { return [a, b]; }

// A lit, stocked shop behind a glazed front with an offset door.
function shopInterior(t, p, detail, hole, stock) {
  const [x0, x1, y0, y1] = hole, { box, rect, glow } = t;
  t.recess(hole, .46, 0x5a4334, [0x52301c, 0x52301c, 0xb9854e, 0xb9854e], true, 0x4a3426);
  // Ceiling lamp pool and hanging lamps.
  for (const x of [x0 + (x1-x0)*.3, x0 + (x1-x0)*.72]) t.lantern(x, y1 - .3, -.22);
  stock(x0, x1, y0, y1);
  // Glazing bars.
  for (const x of [x0 + .04, x1 - .04]) box(x - .04, x + .04, y0, y1, -.02, .05, P.dark, { open: ['-z'] });
  box(x0, x1, y1 - .08, y1, -.02, .06, P.dark, { open: ['-z'] });
  if (detail) for (let i = 1; i < 4; i++) rect(x0 + i*(x1-x0)/4 - .012, x0 + i*(x1-x0)/4 + .012, y1 - .42, y1 - .08, .002, P.dark);
  if (detail) rect(x0, x1, y1 - .44, y1 - .41, .004, P.dark);
}
const shelves = (t, x0, x1, ys, z, fill) => ys.forEach((y, i) => {
  t.box(x0, x1, y - .035, y, -.45, z, P.wood, { open: ['-z', '-x', '+x'] });
  fill(x0 + .04, x1 - .04, y, (z - .45)/2, i);
});

// ---- The bays ----------------------------------------------------------------
export const BAYS = {
  // Residential: a porch door with a lamp, a stair window, washing on the balcony.
  'frontage-residence': { seed: 4111, build(p, t, detail) {
    const wall = P.brick, trim = P.slate, door = [-1.14, -.24, 0, 2.5], win = [.3, 1.14, 1.02, 2.34];
    const up = [[-1.16, -.2, 3.76, 5.42], [.28, 1.12, 3.9, 5.42]];
    shell(p, t, detail, { wall, trim, holes: [door, win, ...up] });
    t.recess(door, .34, P.brickDeep, P.ink, false, P.stone);
    t.box(-1.08, -.3, 0, 2.2, -.3, -.24, trim, { open: ['-y', '-z'] });
    for (const [a, b] of [[.14, .92], [1.06, 1.7]]) t.rect(-.98, -.4, a, b, -.236, P.brickDeep);
    t.glow(-.9, -.48, 1.82, 2.08, -.232, 0xc89455);
    t.glow(-1.06, -.32, 2.27, 2.42, -.3, 0x8d5f34);
    t.metal(-.45, -.39, 1.05, 1.2, -.24, -.19, P.brass);
    t.box(-1.22, -.16, 0, .12, 0, .26, P.stone, { open: ['-y', '-z'] });
    t.box(-1.26, -.12, 2.56, 2.7, 0, .4, P.dark, { open: ['-z'] });
    t.lantern(-.69, 2.32, .3);
    t.window_(.72, 1.02, .84, 1.32, { shutters: P.moss, curtain: P.teal });
    t.window_(-.68, 3.76, .96, 1.66, { shutters: P.moss, curtain: P.rose });
    t.window_(.7, 3.9, .84, 1.52, { lit: false, curtain: 0x3b4a58 });
    // Letter box, number plate and a bench by the step.
    t.box(-1.38, -1.22, 1.1, 1.42, 0, .1, P.teal, { open: ['-z'], bevel: detail ? .02 : 0 });
    t.glow(-.12, .04, 1.72, 1.86, .012, P.amber);
    if (detail) { t.box(.16, .88, .4, .46, .34, .56, P.woodPale, { bevel: .015 }); for (const x of [.22, .82]) t.metal(x - .025, x + .025, 0, .4, .36, .54, P.dark, { open: ['-y'] }); }
    balcony(t, detail, .62);
    // Washing line: who lives here.
    t.cable(-1.28, 5.82, 1.28, 5.74, .24, .1);
    for (const [x, w, h, col] of [[-.95, .34, .5, P.cream], [-.5, .26, .34, P.teal], [.05, .46, .42, P.rose], [.68, .2, .46, P.paper]].slice(0, detail ? 4 : 2)) {
      const y = 5.76 - Math.sin(Math.PI*(x + 1.28)/2.56)*.1;
      t.rect(x - w/2, x + w/2, y - h, y, .245, col, undefined, true);
      if (detail > 1) for (const s of [-1, 1]) t.box(x + s*w*.36 - .015, x + s*w*.36 + .015, y - .02, y + .05, .23, .27, P.wood);
    }
    t.pipe(1.3, .34, 6.36);
    t.vent(-1.04, 5.62);
    t.crates(1.04, 0, .2, 2, .3);
    if (detail) { t.box(.28, .62, 0, .28, .06, .38, P.clay, { open: ['-y'] }); t.box(.24, .66, .26, .62, .04, .4, P.leaf, { bevel: .12 }); t.box(.34, .55, .55, .84, .1, .33, P.leafPale, { bevel: .08 }); }
    if (detail > 1) { t.sack(.02, 0, .22, .14); t.cable(-1.4, 3.0, 1.4, 2.9, .18, .2); }
  } },
  // General shop: stocked shelves, striped awning, produce at the kerb.
  'frontage-grocer': { seed: 9187, build(p, t, detail) {
    const wall = 0x76838e, trim = P.teal, shop = [-1.28, 1.28, .42, 2.5], up = [[-1.14, -.24, 3.9, 5.4], [.24, 1.14, 3.9, 5.4]];
    shell(p, t, detail, { wall, trim, holes: [shop, ...up] });
    shopInterior(t, p, detail, shop, (x0, x1, y0, y1) => {
      t.drawers(x0 + .06, -.42, y0, 1.14, -.36, 4, 3);
      t.backDoor(.42, -.46, P.rose);
      t.hanging(x0 + .2, -.2, y1 - .06, -.12, [P.ember, P.moss, P.brass, P.sack]);
      shelves(t, x0 + .08, -.14, [1.34, 1.78], -.24, (a, b, y, z, i) => t.bottles(a, b, y, z, i ? [P.teal, P.cream, P.brass] : [P.ember, P.amber, P.moss], detail ? .14 : .22));
      t.sack(x0 + .3, y0, -.18, .17); t.sack(x0 + .66, y0, -.24, .14, P.cream);
      t.crates(x1 - .35, y0, -.2, 2, .34);
    });
    t.box(-1.36, 1.36, 0, .42, 0, .2, trim, { open: ['-y', '-z'] });
    if (detail) for (let i = 0; i < 5; i++) t.rect(-1.2 + i*.5, -.82 + i*.5, .1, .32, .204, P.dark);
    t.box(-1.34, 1.34, .4, .47, 0, .26, P.woodPale, { open: ['-z'] });
    t.awning(-1.45, 1.45, 2.98, 2.55, .85, awningColours(P.cream, P.ember), 8);
    t.window_(-.69, 3.9, .9, 1.5, { curtain: P.teal, shutters: P.slate });
    t.window_(.69, 3.9, .9, 1.5, { lit: false, curtain: 0x56463c, shutters: P.slate });
    // Window planters, and a hoist that lifts stock to the loft.
    for (const x of [-.69, .69]) {
      t.box(x - .52, x + .52, 3.58, 3.8, .02, .26, P.woodPale, { open: ['-z'], bevel: detail ? .02 : 0 });
      for (let i = 0; i < (detail ? 5 : 3); i++) { const a = x - .4 + i*(detail ? .2 : .4); t.box(a - .09, a + .09, 3.78, 3.9 + t.rnd()*.16, .05, .23, i % 2 ? P.leaf : P.leafPale, { bevel: detail > 1 ? .05 : 0 }); }
    }
    t.metal(-.05, .05, 5.98, 6.08, 0, .7, P.dark, { open: ['-z'] });
    p.prism('x', p.ngon(5.93, .62, .09, detail ? 9 : 6), -.035, .035, P.brass, { bucket: METAL });
    p.ribbon([0, 5.93, .7], [0, 4.45, .7], .025, [1,0,0], P.sack, 0);
    t.box(-.19, .19, 4.08, 4.42, .5, .84, P.woodPale, { bevel: detail ? .025 : 0 });
    if (detail) { for (const y of [4.14, 4.32]) t.rect(-.19, .19, y, y + .035, .843, P.wood); p.ribbon([0, 4.62, .7], [-.17, 4.42, .8], .015, [0,0,1], P.sack, 0); p.ribbon([0, 4.62, .7], [.17, 4.42, .8], .015, [0,0,1], P.sack, 0); }
    t.blade(1.42, 3.5, P.ember, 'loaf');
    t.vent(.05, 5.66, .7, .42);
    t.pipe(-1.3, 3.24, 6.36);
    t.crates(-1.0, 0, .46, 1, .34); t.crates(-.6, 0, .48, 1, .28);
    if (detail) { t.sack(1.06, 0, .46, .16); t.sack(.74, 0, .52, .12, P.cream); }
  } },
  // Tea house: paper screens, a serving counter, steaming urns, strung lanterns.
  'frontage-teahouse': { seed: 2203, build(p, t, detail) {
    const wall = P.stone, trim = P.wood, shop = [-1.28, 1.28, 0, 2.54], up = [[-1.18, 1.18, 3.86, 5.34]];
    shell(p, t, detail, { wall, trim, holes: [shop, ...up] });
    shopInterior(t, p, detail, shop, (x0, x1) => {
      shelves(t, -.1, x1 - .1, [1.56, 1.98], -.26, (a, b, y, z) => t.bottles(a, b, y, z, [P.clay, P.cream, P.indigo], detail ? .16 : .24));
      // Urns behind the counter.
      for (const x of [.3, .78]) {
        p.prism('y', p.ngon(x, -.24, .15, detail > 1 ? 10 : 6), .92, 1.3, P.brass, { bucket: METAL });
        p.prism('y', p.ngon(x, -.24, .08, detail > 1 ? 8 : 4), 1.3, 1.4, P.dark);
        if (detail) t.metal(x + .13, x + .24, 1.06, 1.1, -.26, -.22, P.brass);
      }
      // Paper screen with a lattice on the dry side.
      t.glow(x0 + .08, -.34, .1, 2.2, -.3, P.paper);
      const bars = [3, 5, 7][detail];
      for (let i = 0; i <= bars; i++) t.rect(x0 + .08 + i*(-.42 - x0)/bars, x0 + .1 + i*(-.42 - x0)/bars, .1, 2.2, -.296, P.wood);
      for (const y of [.1, .8, 1.5, 2.18]) t.rect(x0 + .08, -.34, y, y + .03, -.295, P.wood);
    });
    t.box(-.12, 1.3, 0, .84, -.06, .2, P.wood, { open: ['-y'] });
    t.box(-.18, 1.32, .84, .92, -.1, .32, P.woodPale);
    if (detail) for (let i = 0; i < 6; i++) t.rect(-.04 + i*.23, .12 + i*.23, .1, .74, .204, P.brickDeep);
    for (const x of [.14, .62, 1.06].slice(0, detail ? 3 : 2)) {
      t.post(x, 0, .5, .5, .045, P.dark, 4, METAL); p.prism('y', p.ngon(x, .5, .15, detail > 1 ? 9 : 6), .5, .57, P.rose);
      t.post(x, .92, 1.01, .2, .04, P.cream, 5);
    }
    // Tiled canopy roof on brackets instead of cloth.
    const n = [8, 12, 16][detail], w = 2.96/n;
    for (let i = 0; i < n; i++) { const a = -1.48 + i*w;
      p.quad([a,2.6,.8],[a+w,2.6,.8],[a+w,2.98,.02],[a,2.98,.02], i%2 ? 0x41655c : 0x4b7268, { both: true });
      if (detail) t.box(a + w*.3, a + w*.7, 2.56, 2.63, .76, .85, P.moss); }
    t.box(-1.48, 1.48, 2.54, 2.6, .76, .85, P.wood);
    for (const x of [-1.2, -.4, .4, 1.2]) t.lantern(x, 2.24, .68, x*x > 1 ? 0xff9a50 : 0xffc070);
    // One long paper window upstairs.
    t.recess(up[0], .2, P.brickDeep, [0x9a6a3c, 0x9a6a3c, 0xefcf95, 0xefcf95], true);
    const m = [4, 6, 8][detail];
    for (let i = 0; i <= m; i++) { const x = -1.18 + i*2.36/m; t.box(x - .025, x + .025, 3.86, 5.34, -.08, -.02, P.wood, { open: ['-z', '-y', '+y'] }); }
    for (const y of [4.3, 4.84]) t.rect(-1.18, 1.18, y, y + .035, -.05, P.wood);
    t.box(-1.28, 1.28, 5.34, 5.5, 0, .14, P.wood, { open: ['-z'] });
    balcony(t, detail, .56, -1.3, 1.3, P.wood);
    for (const [x, wd] of [[-1.0, .36], [.86, .42]]) { t.box(x - wd/2, x + wd/2, 3.72, 3.96, .22, .46, P.clay, { open: ['-y'] }); t.box(x - wd*.42, x + wd*.42, 3.94, 4.26, .2, .48, P.leaf, { bevel: detail ? .1 : 0 }); }
    t.blade(-1.42, 3.5, P.teal, 'cup');
    t.pipe(1.3, 3.24, 6.36, .09, P.steel);
    t.vent(.6, 5.68, .5, .38);
    t.cable(-1.4, 6.1, 1.4, 5.98, .16, .16);
  } },
  // Repair shop: a half-raised roller door over a lit workbench.
  'frontage-repair': { seed: 7013, build(p, t, detail) {
    const wall = 0x6d6a64, trim = P.rust, shop = [-1.28, 1.28, 0, 2.6], up = [[-1.12, -.5, 4.0, 5.3], [-.28, .34, 4.0, 5.3]];
    shell(p, t, detail, { wall, trim, holes: [shop, ...up] });
    t.recess(shop, .46, 0x4a4742, [0x2a2622, 0x2a2622, 0x8a6840, 0x8a6840], true, 0x34302c);
    // Raised roller door and its box.
    const ribs = [5, 8, 12][detail];
    for (let i = 0; i < ribs; i++) { const y = 1.9 + i*.66/ribs; t.metal(-1.26, 1.26, y, y + .66/ribs - .012, -.07, -.03, i%2 ? 0x67737c : 0x55616b, { open: ['-z', '-x', '+x'] }); }
    t.metal(-1.34, 1.34, 2.56, 2.86, 0, .24, P.steel, { open: ['-z'] });
    for (const x of [-1.3, 1.3]) t.metal(x - .05, x + .05, 0, 2.56, -.02, .07, P.dark, { open: ['-y', '-z'] });
    t.glow(-.9, .9, 1.78, 1.84, -.12, 0xffd9a0);
    // Bench, vice, tool wall, a part under repair.
    t.box(-1.16, .42, .78, .88, -.44, -.12, P.woodPale);
    for (const x of [-1.1, .36]) t.metal(x - .03, x + .03, 0, .78, -.2, -.14, P.dark, { open: ['-y'] });
    t.metal(-1.02, -.82, .88, 1.04, -.24, -.14, P.steel);
    t.metal(-.5, .06, .88, 1.14, -.4, -.18, 0x7a8b8e, { bevel: detail ? .06 : 0 });
    t.glow(-.34, -.1, .97, 1.03, -.176, C.cool);
    const toolCount = [5, 9, 15][detail];
    for (let i = 0; i < toolCount; i++) { const x = -1.12 + i*1.5/toolCount, h = .18 + t.rnd()*.3;
      t.rect(x, x + .035, 1.68 - h, 1.68, -.452, [P.steel, P.cream, P.ember][i%3]);
      if (detail) t.rect(x - .025, x + .06, 1.68 - h - .06, 1.68 - h, -.451, P.steel); }
    t.box(-1.16, .44, 1.68, 1.72, -.46, -.4, P.dark);
    for (const y of [.5, 1.1, 1.66]) { t.metal(.6, 1.22, y - .03, y, -.45, -.2, P.dark);
      for (const x of [.64, .84, 1.04].slice(0, detail ? 3 : 2)) t.box(x, x + .15, y, y + .12 + t.rnd()*.18, -.42, -.24, [P.rust, P.teal, P.amber][Math.floor(t.rnd()*3)], { bevel: detail > 1 ? .025 : 0 }); }
    // Corrugated canopy on struts.
    const n = [9, 14, 22][detail], w = 2.9/n;
    for (let i = 0; i < n; i++) { const a = -1.45 + i*w, lift = i%2 ? .035 : 0;
      p.quad([a,2.84+lift,.85],[a+w,2.84+(i%2?0:.035),.85],[a+w,3.0+(i%2?0:.035),.02],[a,3.0+lift,.02], i%5 === 3 ? P.rust : P.steel, { both: true, bucket: METAL }); }
    for (const x of [-1.38, 1.38]) p.ribbon([x, 2.2, .02], [x, 2.84, .82], .04, [1,0,0], P.dark, METAL);
    t.window_(-.81, 4.0, .62, 1.3, { frame: P.rust });
    t.window_(.03, 4.0, .62, 1.3, { lit: false, frame: P.rust });
    // Service gantry, tank and ducting on the right of the upper floor.
    p.prism('y', p.ngon(.95, .26, .36, detail ? 10 : 7), 3.72, 4.86, 0x8a7a5a, { bucket: METAL });
    for (const y of [3.92, 4.6]) p.prism('y', p.ngon(.95, .26, .375, detail ? 10 : 7), y, y + .07, P.dark, { caps: [false, false] });
    t.metal(.52, 1.38, 3.62, 3.72, 0, .66, P.dark, { open: ['-z'] });
    t.pipe(.95, 4.86, 6.36, .2, P.steel);
    t.metal(-1.3, .9, 5.62, 5.86, 0, .2, P.steel, { open: ['-z'] });
    if (detail) for (let i = 0; i < 6; i++) t.metal(-1.2 + i*.38, -1.14 + i*.38, 5.6, 5.88, 0, .215, P.dark, { open: ['-z'] });
    t.vent(-.9, 3.42, .42, .34);
    t.blade(-1.42, 3.5, P.indigo, 'gear');
    t.cable(-1.4, 6.16, 1.4, 6.04, .18, .22);
    // Salvage at the kerb.
    for (const [x, r] of [[1.08, .24], [.86, .18]].slice(0, detail ? 2 : 1)) { p.prism('z', p.ngon(x, r, r, detail > 1 ? 12 : 8), .3, .46, P.ink); p.prism('z', p.ngon(x, r, r*.45, 6), .46, .49, P.steel, { bucket: METAL }); }
    t.crates(-1.06, 0, .34, 2, .32, P.moss);
    t.box(-.62, -.3, 0, .46, .22, .48, P.amber, { bevel: detail ? .04 : 0, open: ['-y'] });
    if (detail > 1) { t.cable(-.46, .46, -.95, .02, .5, -.1); t.lantern(.2, 2.3, .06, C.cool); }
  } },
  // Cloth house: bolts, hanging lengths and a dressed stand in the window.
  'frontage-clothier': { seed: 3301, build(p, t, detail) {
    const wall = 0x8d6f66, trim = P.indigo, shop = [-1.28, 1.28, .3, 2.52], up = [[-1.16, -.56, 3.86, 5.5], [-.3, .3, 3.86, 5.5], [.56, 1.16, 3.86, 5.5]];
    shell(p, t, detail, { wall, trim, holes: [shop, ...up] });
    const dyes = [P.ember, P.teal, P.amber, P.rose, P.cream, 0x4d5f8a];
    shopInterior(t, p, detail, shop, (x0, x1, y0) => {
      // Rolled bolts on racks.
      for (const y of [.46, .66]) for (let i = 0; i < 6; i++) { const x = .2 + i*.17; p.prism('z', p.ngon(x, y + .02, .07, detail > 1 ? 9 : 5), -.45, -.3, dyes[(i + (y > .5 ? 3 : 0)) % 6]); }
      // Dressed stand.
      t.post(-.66, y0, .8, -.2, .025, P.dark, 4, METAL);
      p.prism('y', p.ngon(-.66, -.2, .23, detail > 1 ? 10 : 6), .76, 1.3, P.indigo, { caps: [true, false] });
      p.prism('y', p.ngon(-.66, -.2, .17, detail > 1 ? 10 : 6), 1.3, 1.74, P.indigo);
      t.box(-.82, -.5, 1.68, 1.76, -.3, -.1, P.cream, { bevel: detail ? .025 : 0 });
      // Cutting table with folded stock, and a rail of finished coats behind.
      t.box(-.2, 1.14, .84, .9, -.34, -.06, P.woodPale, { bevel: detail ? .015 : 0 });
      for (const x of [-.14, 1.08]) t.metal(x - .025, x + .025, y0, .84, -.22, -.16, P.dark, { open: ['-y'] });
      for (let i = 0; i < (detail ? 5 : 3); i++) for (let k = 0; k < 1 + (i % 3); k++) { const x = -.06 + i*(detail ? .24 : .4); t.box(x - .09, x + .09, .9 + k*.055, .95 + k*.055, -.28, -.1, dyes[(i + k*2) % 6], { open: ['-y'] }); }
      t.metal(-.14, 1.14, 2.14, 2.17, -.34, -.31, P.brass);
      for (let i = 0; i < (detail ? 7 : 4); i++) { const x = -.02 + i*(detail ? .17 : .32);
        p.prism('z', [[x - .03, 2.12], [x + .03, 2.12], [x + .075, 1.98], [x + .065, 1.36], [x - .065, 1.36], [x - .075, 1.98]], -.4 + (i % 2)*.03, -.37 + (i % 2)*.03, [P.indigo, P.rose, P.moss, P.slate][i % 4]); }
      p.prism('y', p.ngon(-.66, -.2, .07, 6), 1.74, 1.86, P.woodPale);
      for (let i = 0; i < (detail ? 4 : 2); i++) t.rect(x0 + .06 + i*.09, x0 + .13 + i*.09, 1.0 + i*.07, 2.44, -.4 + i*.05, dyes[i], undefined, true);
    });
    t.box(-1.36, 1.36, 0, .3, 0, .18, trim, { open: ['-y', '-z'] });
    t.awning(-1.45, 1.45, 2.98, 2.62, .85, awningColours(P.indigo, 0x4d5f8a), 6);
    for (const [x, w] of [[-.86, .6], [0, .6], [.86, .6]]) t.window_(x, 3.86, w, 1.64, { lit: x !== 0, curtain: x < 0 ? P.amber : P.rose, frame: P.indigo });
    // Dyed lengths drying from a pole.
    t.metal(-1.34, 1.34, 5.98, 6.02, .3, .34, P.dark);
    for (const x of [-1.2, 1.2]) t.metal(x - .02, x + .02, 5.98, 6.02, 0, .34, P.dark, { open: ['-z'] });
    const drops = [[-1.02, .3, .9, P.ember], [-.62, .24, .56, P.cream], [.18, .3, 1.1, P.teal], [.66, .26, .7, P.amber], [1.02, .2, .96, P.rose]];
    for (const [x, w, h, col] of drops.slice(0, detail ? 5 : 3)) {
      if (detail) { t.rect(x - w/2, x + w/2, 5.98 - h*.5, 5.98, .325, col, undefined, true);
        p.quad([x - w/2, 5.98 - h, .37],[x + w/2, 5.98 - h, .37],[x + w/2, 5.98 - h*.5, .325],[x - w/2, 5.98 - h*.5, .325], col, { both: true, shade: .86 }); }
      else t.rect(x - w/2, x + w/2, 5.98 - h, 5.98, .34, col, undefined, true);
    }
    for (const x of [-.86, 0, .86]) {
      t.metal(x - .36, x + .36, 3.74, 3.79, 0, .2, P.dark, { open: ['-z'] });
      t.metal(x - .36, x + .36, 4.34, 4.38, .17, .2, P.brass);
      for (let i = 0; i <= (detail ? 6 : 3); i++) { const a = x - .34 + i*.68/(detail ? 6 : 3); t.metal(a - .012, a + .012, 3.79, 4.34, .172, .196, P.dark, { open: ['-y', '+y'] }); }
    }
    t.blade(1.42, 3.5, P.rose, 'cloth');
    t.pipe(-1.34, 3.24, 6.36);
    for (const [x, col] of [[-1.02, P.teal], [-.86, P.ember], [-.7, P.amber]].slice(0, detail ? 3 : 2)) p.prism('y', p.ngon(x, .46, .07, detail > 1 ? 9 : 5), 0, .86, col);
    t.box(-1.12, -.6, 0, .24, .34, .6, P.woodPale, { open: ['-y'] });
    t.crates(.98, 0, .42, 1, .36);
    if (detail) t.lantern(.5, 2.34, .5, 0xff9a50);
  } },
  // Single-storey provisions stall: shelves behind a counter under a lit fascia.
  'frontage-provisions': { seed: 5501, build(p, t, detail) {
    const { box, rect, glow, metal } = t, wall = 0x76694f;
    const left = [-2.3, -.3, .9, 2.56], right = [.06, 2.3, .0, 2.62];
    t.wall(-2.6, 2.6, 0, 3.5, [left, right], wall);
    p.quad([2.6,0,-.61],[-2.6,0,-.61],[-2.6,3.5,-.61],[2.6,3.5,-.61], wall, { shade: .8 });
    p.quad([-2.6,3.5,0],[2.6,3.5,0],[2.6,3.5,-.61],[-2.6,3.5,-.61], P.dark);
    for (const s of [-1, 1]) p.quad(...(s < 0 ? [[-2.6,0,-.61],[-2.6,0,0],[-2.6,3.5,0],[-2.6,3.5,-.61]] : [[2.6,0,0],[2.6,0,-.61],[2.6,3.5,-.61],[2.6,3.5,0]]), wall);
    // Cornice fixes the envelope: x ±2.7, top 3.74, back -0.61.
    box(-2.7, 2.7, 3.6, 3.74, -.61, .24, P.dark, { open: ['-z'] });
    box(-2.64, 2.64, 3.44, 3.6, -.61, .14, P.teal, { open: ['-z', '+y'] });
    for (const x of [-2.5, -.12, 2.5]) box(x - .11, x + .11, 0, 3.44, 0, .12, P.slate, { open: ['-z', '-y', '+y'] });
    // Window bay: a display of jars and hung goods.
    shopInterior(t, p, detail, left, (x0, x1) => {
      shelves(t, x0 + .08, x1 - .08, [1.24, 1.68, 2.08], -.24, (a, b, y, z, i) => t.bottles(a, b, y, z, [[P.ember, P.amber], [P.teal, P.cream], [P.moss, P.clay, P.brass]][i], detail ? .15 : .26));
    });
    box(-2.4, -.2, .78, .9, 0, .3, P.woodPale, { open: ['-z'] });
    box(-2.36, -.24, 0, .78, 0, .14, P.wood, { open: ['-y', '-z'] });
    if (detail) for (let i = 0; i < 5; i++) rect(-2.26 + i*.41, -1.94 + i*.41, .14, .66, .144, P.brickDeep);
    // Serving counter.
    t.recess(right, .5, 0x5a4334, [0x4a2c1a, 0x4a2c1a, 0xa97a48, 0xa97a48], true, 0x3c2d22);
    shelves(t, .16, 2.2, [1.5, 1.94], -.3, (a, b, y, z, i) => {
      if (i) t.bottles(a, b, y, z, [P.brass, P.cream, P.indigo], detail ? .17 : .28);
      else for (let k = 0; k < (detail ? 8 : 5); k++) { const x = a + .05 + k*(detail ? .24 : .38); box(x, x + .18, y, y + .14 + t.rnd()*.16, -.46, -.34, [P.ember, P.cream, P.teal, P.rust][k%4], { bevel: detail > 1 ? .02 : 0 }); }
    });
    for (const x of [.7, 1.7]) t.lantern(x, 2.24, -.2);
    t.drawers(.2, 2.16, .96, 1.34, -.4, detail ? 8 : 5, 2);
    t.hanging(.95, 1.45, 2.58, -.1, [P.clay, P.moss, P.brass]);
    box(.1, 2.26, 0, .95, -.02, .55, P.teal, { open: ['-y', '-z'] });
    metal(.02, 2.34, .95, 1.02, -.04, .66, C.copper);
    if (detail) for (let i = 0; i < 6; i++) rect(.2 + i*.34, .46 + i*.34, .14, .8, .554, i%2 ? 0x245d61 : 0x327a7f);
    if (detail) metal(.14, 2.22, .1, .14, .6, .63, P.brass);
    for (const x of [.42, .92]) { p.prism('y', p.ngon(x, .3, .14, detail > 1 ? 10 : 6), 1.02, 1.1, P.cream);
      for (let k = 0; k < (detail ? 5 : 2); k++) { const a = k*1.26; p.prism('y', p.ngon(x + Math.cos(a)*.065, .3 + Math.sin(a)*.065, .045, 5), 1.09, 1.17, k%2 ? P.ember : P.amber, { caps: [false, true] }); } }
    if (detail > 1) { metal(1.62, 1.98, 1.02, 1.2, .14, .42, P.steel, { bevel: .03 }); glow(1.68, 1.92, 1.08, 1.15, .424, C.cool); }
    // Fascia board with a row of lit trade marks, awnings over both bays.
    box(-2.12, 2.12, 2.96, 3.38, 0, .14, P.dark, { open: ['-z'] });
    for (const [x, wd] of [[-1.72, .3], [-1.26, .42], [-.68, .2], [-.3, .34], [.2, .55], [.9, .24], [1.28, .46]]) {
      glow(x, x + wd, 3.08, 3.14, .145, C.cool); glow(x + wd*.2, x + wd*.8, 3.2, 3.27, .145, P.amber);
      if (detail) glow(x, x + .05, 3.08, 3.27, .146, C.cool);
    }
    t.awning(-2.42, -.18, 2.96, 2.62, .6, [P.cream, P.moss], 6);
    t.awning(.0, 2.42, 2.96, 2.68, .62, [P.cream, P.ember], 6);
    for (const x of [-2.42, 2.42]) { box(x - .09, x + .09, 1.9, 2.3, 0, .2, P.dark, { open: ['-z'] }); glow(x - .06, x + .06, 1.96, 2.24, .204, C.warm); }
    // Goods at the kerb, left of the counter.
    t.crates(-2.04, 0, .42, 2, .36); t.crates(-1.6, 0, .46, 1, .3); t.sack(-1.16, 0, .44, .17); t.sack(-.8, 0, .46, .14, P.cream);
    if (detail) { t.sack(-.48, 0, .42, .12); t.pipe(2.52, 0, 3.44, .14); t.cable(-2.6, 3.4, 2.6, 3.34, .2, .12); }
  } },
};

export function buildBay(id, detail) {
  const spec = BAYS[id];
  const w = workshop(id, id, { shared: true }), p = w.pen();
  const t = tools(p, detail, spec.seed);
  spec.build(p, t, detail);
  return w.encode();
}

export const PATHS = Object.fromEntries(Object.keys(BAYS).map(id => [id, 'buildings/' + id]));

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = new URL('../assets/', import.meta.url);
  mkdirSync(new URL('buildings/', root), { recursive: true });
  for (const [id, path] of Object.entries(PATHS)) for (const [detail, suffix] of [[0, ''], [1, '-medium'], [2, '-high']]) {
    const bytes = buildBay(id, detail);
    writeFileSync(new URL(path + suffix + '.glb', root), bytes);
    console.log(id + suffix, bytes.length);
  }
}
