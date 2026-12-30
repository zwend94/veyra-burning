// Kharuun frontage kit: desert street fronts in wind-worn render, deep shaded
// arches, timber beam ends, patched hull plate and copper water work. Same
// component set and three detail levels as the Halden kit, its own shapes and
// palette. 3.4 m pitch, envelope x ±1.7, y 0..6.4, z -0.5..0.9, front +Z.
// node tools/build-kharuun-frontage.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { workshop, C, GLOW, METAL } from './asset-shapes.mjs';
import { P, tools } from './build-frontage-assets.mjs';

const K = { ochre:0xc08a55, ochreDeep:0x9c6a40, pale:0xd6b486, red:0xa5583a, shade:0x6e4a33, stone:0x8d7460,
  plate:0x77756b, rustPlate:0x87563c, copper:0xa06a42, green:0x5f8a5a, teal:0x3f7f78, saffron:0xd99a2e,
  madder:0xa8403a, indigo:0x44507a, bone:0xe2cfa8, timber:0x5f4430 };

// Battered pier-and-parapet shell. `top` lists parapet steps as [x0,x1,height].
function shell(p, t, detail, { wall, trim, holes, top, height = 5.2 }) {
  const { box, rect } = t;
  t.wall(-1.6, 1.6, 0, height, holes, wall);
  p.quad([1.6,0,-.5],[-1.6,0,-.5],[-1.6,height,-.5],[1.6,height,-.5], wall, { shade: .8 });
  for (const s of [-1, 1]) p.quad(...(s < 0 ? [[-1.6,0,-.5],[-1.6,0,0],[-1.6,height,0],[-1.6,height,-.5]] : [[1.6,0,0],[1.6,0,-.5],[1.6,height,-.5],[1.6,height,0]]), wall, { shade: .9 });
  p.quad([-1.6,height,0],[1.6,height,0],[1.6,height,-.5],[-1.6,height,-.5], K.shade);
  // Sloped buttresses give the fronts their wind-worn silhouette.
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -1.7 : 1.42, x1 = s < 0 ? -1.42 : 1.7;
    p.prism('x', [[0,-.5],[0,.3],[height*.55,.14],[height,.06],[height,-.5]], x0, x1, K.ochreDeep);
  }
  for (const [x0, x1, y] of top) {
    box(x0, x1, height - .1, y, -.5, .1, wall, { open: ['-y'], bevel: detail ? .09 : 0 });
    box(x0, x1, y - .1, y, -.5, .16, trim, { bevel: detail ? .03 : 0 });
  }
  // Worn base course.
  box(-1.42, 1.42, 0, .1, 0, .12, K.stone, { open: ['-y', '-z'] });
  if (detail > 1) for (let i = 0; i < 22; i++) { // chipped render showing brick
    const x = -1.34 + t.rnd()*2.6, y = .2 + t.rnd()*(height - .5);
    if (!holes.some(h => x + .2 > h[0] - .1 && x < h[1] + .1 && y + .08 > h[2] - .1 && y < h[3] + .1)) rect(x, x + .08 + t.rnd()*.12, y, y + .05, .006, i % 2 ? K.ochreDeep : K.pale);
  }
}
// Rounds the head of a rectangular opening: fills the two corners above an arc.
function arch(p, detail, x0, x1, spring, head, col, z = .004) {
  const n = [3, 5, 9][detail], cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, ry = head - spring;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * i / n, b = Math.PI * (i + 1) / n;
    const at = q => [cx - Math.cos(q)*rx, spring + Math.sin(q)*ry];
    const [ax, ay] = at(a), [bx, by] = at(b);
    p.quad([ax,ay,z],[bx,by,z],[bx,head + .02,z],[ax,head + .02,z], col);
    p.quad([ax,ay,z + .05],[bx,by,z + .05],[bx,by + .1,z + .05],[ax,ay + .1,z + .05], K.pale);
  }
}
const beams = (t, detail, y, n = 6) => { for (let i = 0; i < n; i++) { const x = -1.2 + i*2.4/(n - 1); t.post(x, y, y + .12, .12, .001, K.timber, 4);
  t.box(x - .065, x + .065, y, y + .13, 0, .3, K.timber, { open: ['-z'], bevel: detail > 1 ? .02 : 0 }); } };
function jar(p, detail, x, z, r, h, col) {
  const n = detail > 1 ? 11 : detail ? 8 : 6;
  p.prism('y', p.ngon(x, z, r*.7, n), 0, h*.2, col, { caps: [false, false] });
  p.prism('y', p.ngon(x, z, r, n), h*.2, h*.72, col, { caps: [true, true] });
  p.prism('y', p.ngon(x, z, r*.55, n), h*.72, h*.9, col, { caps: [false, false] });
  p.prism('y', p.ngon(x, z, r*.66, n), h*.9, h, K.shade);
}
// Shade cloth on two poles, sagging in the middle.
function sail(p, t, detail, x0, x1, y, front, cols) {
  const n = [4, 8, 12][detail], w = (x1 - x0)/n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i*w, b = a + w, sag = q => Math.sin(Math.PI*(q - x0)/(x1 - x0))*.12;
    p.quad([a, y - .34 - sag(a), front],[b, y - .34 - sag(b), front],[b, y, .03],[a, y, .03], cols[Math.floor(i*3/n) % cols.length], { both: true });
  }
  for (const x of [x0 + .03, x1 - .03]) t.post(x, 0, y - .32, front - .05, .03, K.timber, 4);
}
const step = t => t.box(-1.2, -.5, 0, .14, .5, .9, K.stone, { open: ['-y'] }); // shared front limit

function opening(t, p, detail, h, back = 0x3c2a1e, lit = true, depth = .44) {
  t.recess(h, depth, K.shade, lit ? [0x4f321d, 0x4f321d, 0xc08a4e, 0xc08a4e] : back, lit, 0x5a4030);
}

export const BAYS = {
  'kharuun-front-dwelling': { seed: 1913, build(p, t, detail) {
    const door = [-1.05, -.15, 0, 2.4], w1 = [.35, 1.05, 1.1, 2.2], u = [[-1.05,-.6, 3.5, 4.4], [-.35,.1, 3.5, 4.4]];
    shell(p, t, detail, { wall: K.ochre, trim: K.red, holes: [door, w1, ...u], top: [[-1.7,-.6,5.55],[-.6,.5,5.34]] });
    opening(t, p, detail, door, 0x2a1d14, false, .32);
    t.box(-1.0, -.2, 0, 2.2, -.28, -.22, K.teal, { open: ['-y','-z'] });
    if (detail) for (const x of [-.8, -.6, -.4]) t.rect(x - .006, x + .006, .06, 2.16, -.216, K.shade);
    t.metal(-.4, -.32, 1.02, 1.12, -.22, -.17, K.copper);
    arch(p, detail, -1.05, -.15, 1.85, 2.4, K.ochre);
    opening(t, p, detail, w1); arch(p, detail, .35, 1.05, 1.85, 2.2, K.ochre);
    for (const x of [.52, .7, .88]) t.box(x - .018, x + .018, 1.1, 2.2, -.08, -.05, K.timber, { open: ['-y','+y'] });
    for (const h of u) { opening(t, p, detail, h, 0x2a1d14, h[0] < -.8, .22); arch(p, detail, h[0], h[1], 4.08, 4.4, K.ochre);
      t.box(h[0] - .08, h[1] + .08, h[2] - .08, h[2], 0, .16, K.pale, { open: ['-z'] }); }
    beams(t, detail, 2.86);
    // Wind catcher: a tall vented tower that fixes the silhouette.
    t.box(.5, 1.5, 5.1, 6.4, -.5, .1, K.pale, { open: ['-y'], bevel: detail ? .06 : 0 });
    for (let i = 0; i < 3; i++) t.rect(.64 + i*.28, .8 + i*.28, 5.45, 6.15, .104, P.ink);
    t.box(.48, 1.52, 6.3, 6.4, -.5, .14, K.red);
    // Downpipe to a rain jar, and a bench.
    t.pipe(1.28, .85, 5.2, .1, K.copper);
    jar(p, detail, 1.15, .42, .26, .82, K.red);
    t.box(.2, .86, .4, .48, .1, .46, K.timber, { bevel: detail ? .015 : 0 });
    for (const x of [.26, .8]) t.box(x - .03, x + .03, 0, .4, .2, .4, K.shade, { open: ['-y'] });
    step(t);
    if (detail) { t.cable(-1.4, 4.9, 1.3, 4.78, .2, .14); for (const [x, c] of [[-.9, K.madder], [-.45, K.bone], [.05, K.indigo]]) t.rect(x, x + .3, 4.34 + (x > 0 ? .0 : .08), 4.78, .205, c, undefined, true); jar(p, detail, .0, .34, .14, .4, K.pale); }
  } },
  'kharuun-front-water': { seed: 4729, build(p, t, detail) {
    const shop = [-1.2, .5, 0, 2.55], w = [-.8, .2, 3.45, 4.35];
    shell(p, t, detail, { wall: K.pale, trim: K.teal, holes: [shop, w], top: [[-1.7,-.9,5.7],[-.9,.3,5.45],[.3,1.7,5.95]] });
    opening(t, p, detail, shop); arch(p, detail, -1.2, .5, 1.95, 2.55, K.pale);
    for (const y of [.9, 1.45]) { t.box(-1.15, .45, y - .05, y, -.42, -.2, K.timber, { open: ['-z'] });
      for (let i = 0; i < (detail ? 6 : 4); i++) jar(shift(p, y), detail, -1.0 + i*(detail ? .27 : .42), -.3, .1, .32, i % 2 ? K.red : K.teal); }
    t.box(-1.2, .5, 0, .82, -.02, .22, K.stone, { open: ['-y'] });
    t.box(-1.26, .56, .82, .9, -.06, .3, K.timber, { bevel: detail ? .015 : 0 });
    t.lantern(-.3, 1.98, -.12);
    opening(t, p, detail, w, 0x2a1d14, true, .22); arch(p, detail, -.8, .2, 3.95, 4.35, K.pale);
    t.box(-.9, .3, 3.37, 3.45, 0, .18, K.stone, { open: ['-z'] });
    // The cistern and its copper run: use explains shape.
    p.prism('y', p.ngon(1.05, .28, .4, detail ? 12 : 8), 2.95, 4.55, K.copper, { bucket: METAL });
    for (const y of [3.15, 4.3]) p.prism('y', p.ngon(1.05, .28, .42, detail ? 12 : 8), y, y + .09, K.shade, { caps: [false, false] });
    p.prism('y', p.ngon(1.05, .28, .24, 8), 4.55, 4.78, K.copper, { bucket: METAL });
    t.metal(.62, 1.5, 2.83, 2.95, 0, .7, K.shade, { open: ['-z'] });
    for (const x of [.7, 1.4]) p.ribbon([x, 2.3, .02], [x, 2.83, .6], .05, [1,0,0], K.timber, 0);
    t.pipe(.78, .9, 2.83, .14, K.copper); t.pipe(1.3, 4.78, 5.9, .12, K.copper);
    t.box(.66, .9, 1.2, 1.55, .1, .24, K.bone, { bevel: detail ? .03 : 0 }); t.glow(.7, .86, 1.3, 1.46, .244, C.cool);
    jar(p, detail, .82, .5, .24, .78, K.red); jar(p, detail, 1.3, .45, .19, .6, K.teal);
    sail(p, t, detail, -1.42, .62, 3.05, .82, [K.teal, K.bone, K.teal]);
    step(t);
    if (detail) { jar(p, detail, -1.28, .42, .16, .5, K.pale); t.cable(-1.4, 5.1, 1.4, 4.96, .16, .1); }
  } },
  'kharuun-front-salvage': { seed: 6007, build(p, t, detail) {
    const shop = [-1.28, .92, 0, 2.7], u = [.2, 1.1, 3.4, 4.25];
    shell(p, t, detail, { wall: K.ochreDeep, trim: K.rustPlate, holes: [shop, u], top: [[-1.7,-.2,5.8],[-.2,1.7,5.5]] });
    opening(t, p, detail, shop, 0x2a1d14, true, .46);
    t.metal(-1.36, 1.0, 2.66, 2.84, 0, .14, K.plate, { open: ['-z'] });
    for (const y of [.55, 1.2, 1.85]) { t.metal(-1.22, .2, y - .04, y, -.44, -.2, P.dark);
      for (let i = 0; i < (detail ? 5 : 3); i++) { const x = -1.16 + i*(detail ? .27 : .46); t.metal(x, x + .2, y, y + .12 + t.rnd()*.3, -.4, -.24, [K.plate, K.copper, K.rustPlate, K.teal][Math.floor(t.rnd()*4)], { bevel: detail > 1 ? .04 : 0 }); } }
    t.box(.3, .9, 0, .86, -.4, -.06, K.timber, { open: ['-y'] });
    t.metal(.38, .82, .86, 1.1, -.34, -.1, K.plate, { bevel: detail ? .07 : 0 }); t.glow(.5, .7, .96, 1.02, -.096, C.cool);
    t.lantern(.6, 2.2, -.15);
    opening(t, p, detail, u, 0x2a1d14, true, .2);
    for (const x of [.5, .8]) t.metal(x - .02, x + .02, 3.4, 4.25, -.06, -.03, P.dark, { open: ['-y','+y'] });
    // Salvaged hull plate patched over the upper wall, riveted.
    for (const [x0, x1, y0, y1, c] of [[-1.38,-.45,3.05,4.55,K.plate],[-.62,.06,3.6,5.2,K.rustPlate],[-1.3,-.7,4.45,5.3,0x5d6b66]]) {
      t.metal(x0, x1, y0, y1, 0, .05 + (y0 - 3)*.02, c, { open: ['-z'], bevel: detail ? .02 : 0 });
      if (detail > 1) for (let y = y0 + .1; y < y1; y += .22) for (const x of [x0 + .06, x1 - .06]) t.rect(x - .018, x + .018, y, y + .036, .058 + (y0 - 3)*.02, K.bone);
    }
    const n = [8, 13, 20][detail], w = 2.7/n;
    for (let i = 0; i < n; i++) { const a = -1.5 + i*w, l = i % 2 ? .04 : 0, m = i % 2 ? 0 : .04;
      p.quad([a,2.7+l,.88],[a+w,2.7+m,.88],[a+w,3.02+m,.04],[a,3.02+l,.04], i % 4 === 2 ? K.plate : K.rustPlate, { both: true, bucket: METAL }); }
    for (const x of [-1.42, 1.14]) t.post(x, 0, 2.7, .82, .035, P.dark, 4, METAL);
    // Parts heap and a mounted thruster bell.
    p.prism('z', p.ngon(1.2, 1.7, .28, detail ? 12 : 8), 0, .34, K.plate, { bucket: METAL });
    p.prism('z', p.ngon(1.2, 1.7, .18, detail ? 10 : 6), .34, .42, P.ink);
    for (const [x, r] of [[1.14, .28], [.72, .2]]) p.prism('z', p.ngon(x, r, r, detail > 1 ? 12 : 8), .46, .62, P.ink);
    t.crates(-1.08, 0, .34, 2, .36, K.stone);
    t.box(-.3, .1, 0, .24, .36, .72, K.rustPlate, { bevel: detail ? .05 : 0, open: ['-y'] });
    step(t);
    if (detail) { t.cable(-1.4, 5.3, 1.4, 4.9, .2, .3); t.pipe(1.36, 2.1, 5.4, .12, K.plate); }
  } },
  'kharuun-front-spice': { seed: 2671, build(p, t, detail) {
    const left = [-1.3, -.08, 0, 2.5], right = [.16, 1.3, 0, 2.5], u = [-.45, .45, 3.55, 4.6];
    shell(p, t, detail, { wall: K.red, trim: K.saffron, holes: [left, right, u], top: [[-1.7,-1.0,5.45],[-1.0,1.0,5.75],[1.0,1.7,5.45]] });
    // Low dome over the middle of the parapet.
    for (const [r, y0, y1] of [[.72, 5.75, 6.0], [.55, 6.0, 6.24], [.3, 6.24, 6.4]]) p.prism('y', p.ngon(0, -.2, r, detail ? 14 : 8).map(([x, z]) => [x, Math.max(-.5, Math.min(.1, z))]), y0, y1, K.pale);
    for (const h of [left, right]) { opening(t, p, detail, h); arch(p, detail, h[0], h[1], 1.9, 2.5, K.red); }
    for (const x of [-.72, .72]) t.metal(x - .55, x + .55, 2.44, 2.47, -.18, -.14, K.copper);
    for (const x of [-.95, -.5, .5, .95]) { p.ribbon([x, 2.46, -.16], [x, 2.12, -.16], .012, [1,0,0], P.ink, 0);
      p.prism('y', p.ngon(x, -.16, .09, detail ? 8 : 5), 1.82, 2.12, x < 0 ? K.green : K.madder); }
    for (const [x0, x1] of [[-1.26, -.12], [.2, 1.26]]) {
      t.box(x0, x1, 0, .7, -.06, .2, K.timber, { open: ['-y'] });
      t.box(x0 - .04, x1 + .04, .7, .76, -.1, .28, K.stone);
      for (let i = 0; i < 3; i++) { const x = x0 + .2 + i*.36, col = [K.saffron, K.madder, K.green, K.bone, K.indigo, K.copper][(i + (x0 > 0 ? 3 : 0)) % 6], n = detail ? 9 : 6;
        p.prism('y', p.ngon(x, .1, .15, n), .76, .86, K.shade, { caps: [false, false] });
        const rim = p.ngon(x, .1, .14, n); rim.forEach((a, k) => { const b = rim[(k + 1) % n]; p.quad([b[0],.85,b[1]],[a[0],.85,a[1]],[x,1.02,.1],[x,1.02,.1], col); }); }
      for (const y of [1.2, 1.55]) { t.box(x0 + .06, x1 - .06, y - .04, y, -.42, -.22, K.timber, { open: ['-z'] }); t.bottles(x0 + .1, x1 - .1, y, -.32, [K.bone, K.copper, K.teal, K.madder], detail ? .15 : .28); }
    }
    opening(t, p, detail, u, 0x2a1d14, true, .22); arch(p, detail, -.45, .45, 4.1, 4.6, K.red);
    t.box(-.6, .6, 3.47, 3.55, 0, .26, K.stone, { open: ['-z'] });
    for (const x of [-.36, -.12, .12, .36]) t.box(x - .012, x + .012, 3.55, 4.0, .2, .23, K.timber, { open: ['-y'] });
    t.box(-.44, .44, 3.98, 4.04, .19, .24, K.timber);
    beams(t, detail, 2.86, 7);
    for (const x of [-1.05, 1.05]) { t.rect(x - .2, x + .2, 3.5, 4.9, .022, x < 0 ? K.saffron : K.indigo);
      if (detail) { t.rect(x - .2, x + .2, 3.66, 3.78, .026, K.bone); t.rect(x - .2, x + .2, 4.6, 4.72, .026, K.bone); p.ribbon([x - .26, 4.92, .04], [x + .26, 4.92, .04], .05, [0,1,0], K.timber, 0); } }
    sail(p, t, detail, -1.48, 1.48, 2.96, .84, [K.saffron, K.bone, K.madder]);
    for (const [x, c] of [[.58, K.bone], [1.0, K.ochre], [1.34, K.stone]]) t.sack(x, 0, .46, .15, c);
    step(t);
  } },
};
// The same jar, lifted onto a shelf.
function shift(p, dy) { const o = y => y + dy; return { ...p, prism: (a, pts, y0, y1, c, opt) => p.prism(a, pts, o(y0), o(y1), c, opt) }; }

export function buildBay(id, detail) {
  const spec = BAYS[id], w = workshop(id, id, { shared: true }), p = w.pen();
  spec.build(p, tools(p, detail, spec.seed), detail);
  return w.encode();
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = new URL('../assets/buildings/', import.meta.url);
  mkdirSync(root, { recursive: true });
  for (const id of Object.keys(BAYS)) for (const [detail, suffix] of [[0, ''], [1, '-medium'], [2, '-high']]) {
    const bytes = buildBay(id, detail);
    writeFileSync(new URL(id + suffix + '.glb', root), bytes);
    console.log(id + suffix, bytes.length);
  }
}
