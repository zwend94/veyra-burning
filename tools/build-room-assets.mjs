// Furnished room sets for the frontage kit: a floor, three inward walls and
// the furniture of one trade, open toward +Z so a follow camera sees in. Same
// component set, palette and three detail levels as the street bays.
// 6 m wide, 4.4 m deep, 3.2 m high, origin on the floor at the middle.
// node tools/build-room-assets.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { workshop, C, GLOW, METAL } from './asset-shapes.mjs';
import { P, tools } from './build-frontage-assets.mjs';

const X = 3, Z = 2.2, H = 3.2;

// Floor boards, walls with a dado, posts and two ceiling beams. Fixes bounds.
function room(p, t, detail, { floor, floorAlt, wall, dado, beam }) {
  const n = [6, 10, 16][detail], w = 2*X/n;
  for (let i = 0; i < n; i++) p.quad([-X+i*w,.012,Z],[-X+(i+1)*w,.012,Z],[-X+(i+1)*w,.012,-Z],[-X+i*w,.012,-Z], i % 2 ? floor : floorAlt);
  const panel = (a, b, y0, y1, col) => p.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]], col);
  for (const [a, b] of [[[-X,-Z],[X,-Z]], [[-X,Z],[-X,-Z]], [[X,-Z],[X,Z]]]) {
    panel(a, b, 0, 1.0, dado); panel(a, b, 1.0, H, [wall, wall, shadeOf(wall), shadeOf(wall)]);
  }
  t.box(-X, X, .98, 1.05, -Z, -Z + .05, beam, { open: ['-z'] });
  t.box(-X, -X + .05, .98, 1.05, -Z, Z, beam, { open: ['-x'] });
  t.box(X - .05, X, .98, 1.05, -Z, Z, beam, { open: ['+x'] });
  for (const x of [-X + .08, -1, 1, X - .08]) t.box(x - .08, x + .08, 0, H, -Z, -Z + .12, beam, { open: ['-z', '-y'] });
  t.box(-X, X, H - .18, H, -Z, -Z + .2, beam, { open: ['-z'] });
  for (const x of [-1.5, 1.5]) t.box(x - .08, x + .08, H - .16, H, -Z, Z, beam, { open: ['+y'] });
}
const shadeOf = hex => ((hex >> 16 & 255) * .72 << 16) | ((hex >> 8 & 255) * .72 << 8) | ((hex & 255) * .72 | 0);

function table(t, p, detail, x, z, r, h, top) {
  t.post(x, 0, h - .07, z, .06, P.dark, 6, METAL);
  p.prism('y', p.ngon(x, z, r*.45, detail > 1 ? 10 : 6), 0, .05, P.dark);
  p.prism('y', p.ngon(x, z, r, detail > 1 ? 14 : 8), h - .07, h, top);
}
function stool(t, p, detail, x, z, col) {
  t.post(x, 0, .42, z, .045, P.dark, 4, METAL);
  p.prism('y', p.ngon(x, z, .17, detail > 1 ? 10 : 6), .42, .5, col);
}
function chair(t, x, z, back, col) {
  t.box(x - .22, x + .22, .42, .48, z - .22, z + .22, col, { bevel: .015 });
  for (const a of [-.18, .18]) for (const b of [-.18, .18]) t.box(x + a - .025, x + a + .025, 0, .42, z + b - .025, z + b + .025, P.dark, { open: ['-y', '+y'] });
  t.box(x - .22, x + .22, .48, 1.0, z + back*.18, z + back*.23, col, { bevel: .012 });
}
function cups(t, p, detail, x, y, z, n) {
  for (let i = 0; i < n; i++) { const a = x + Math.cos(i*2.4)*.16, b = z + Math.sin(i*2.4)*.16;
    p.prism('y', p.ngon(a, b, .035, detail > 1 ? 8 : 5), y, y + .07, i % 2 ? P.cream : P.clay, { caps: [false, true] }); }
}

// Pieces hung on a side wall: `side` is -1 (left) or 1 (right).
function onSide(t, side, z0, z1, y0, y1, depth, col, o = {}) {
  const a = side*X, b = side*(X - depth);
  t.box(Math.min(a, b), Math.max(a, b), y0, y1, z0, z1, col, { ...o, open: [side < 0 ? '-x' : '+x'] });
}
function sideShelf(t, p, detail, side, z0, z1, y, colours) {
  onSide(t, side, z0, z1, y - .04, y, .26, P.wood);
  const n = [3, 5, 8][detail];
  for (let i = 0; i < n; i++) { const z = z0 + (i + .5)*(z1 - z0)/n, h = .1 + t.rnd()*.18;
    p.prism('y', p.ngon(side*(X - .13), z, .055, detail > 1 ? 9 : 5), y, y + h, colours[i % colours.length], { caps: [false, true] }); }
}
function pegs(t, detail, side, z0, z1, y, cloths) {
  onSide(t, side, z0, z1, y, y + .06, .05, P.wood);
  cloths.slice(0, detail ? cloths.length : 2).forEach((col, i) => {
    const z = z0 + (i + .5)*(z1 - z0)/cloths.length;
    onSide(t, side, z - .16, z + .16, y - .78 + (i % 2)*.14, y, .1, col, { bevel: detail ? .04 : 0 });
    if (detail) onSide(t, side, z - .06, z + .06, y, y + .12, .11, col);
  });
}

export const ROOMS = {
  'room-teahouse': { seed: 8803, build(p, t, detail) {
    room(p, t, detail, { floor: P.wood, floorAlt: 0x5f422c, wall: P.stone, dado: 0x55392a, beam: 0x3f2b1e });
    // Serving counter with urns, shelves of jars behind.
    t.box(-2.7, -.5, 0, .9, -1.45, -.95, P.wood, { open: ['-y'] });
    t.box(-2.78, -.42, .9, .98, -1.52, -.86, P.woodPale, { bevel: detail ? .015 : 0 });
    if (detail) for (let i = 0; i < 5; i++) t.rect(-2.6 + i*.42, -2.28 + i*.42, .14, .76, -.946, P.brickDeep);
    for (const x of [-2.35, -1.8]) { p.prism('y', p.ngon(x, -1.2, .17, detail > 1 ? 12 : 7), .98, 1.42, P.brass, { bucket: METAL }); p.prism('y', p.ngon(x, -1.2, .09, 6), 1.42, 1.52, P.dark);
      if (detail) t.metal(x - .02, x + .02, 1.12, 1.16, -1.04, -.9, P.brass); }
    for (const y of [1.55, 2.0, 2.45]) { t.box(-2.75, -1.15, y - .04, y, -Z + .1, -Z + .34, P.wood, { open: ['-z'] }); t.bottles(-2.7, -1.2, y, -Z + .22, [P.clay, P.cream, P.indigo, P.moss], detail ? .15 : .28); }
    // Paper window and tiled stove.
    t.glow(-.6, .7, 1.35, 2.6, -Z + .02, P.paper);
    for (let i = 0; i <= (detail ? 6 : 3); i++) { const x = -.6 + i*1.3/(detail ? 6 : 3); t.box(x - .018, x + .018, 1.35, 2.6, -Z + .02, -Z + .05, P.wood, { open: ['-z'] }); }
    for (const y of [1.35, 1.76, 2.18, 2.6]) t.box(-.62, .72, y - .018, y + .018, -Z + .02, -Z + .055, P.wood, { open: ['-z'] });
    t.box(2.1, 2.85, 0, 1.0, -2.1, -1.4, P.teal, { open: ['-y'], bevel: detail ? .05 : 0 });
    t.glow(2.27, 2.68, .2, .52, -1.395, 0xff8a3c);
    if (detail) for (const x of [2.35, 2.48, 2.61]) t.metal(x - .012, x + .012, .2, .52, -1.4, -1.38, P.dark);
    t.post(2.48, 1.0, H, -1.75, .07, P.dark, 6, METAL);
    // Two tables, stools, a floor mat and a low platform with cushions.
    for (const [x, z] of [[-1.3, .5], [.9, .1]]) { table(t, p, detail, x, z, .46, .72, P.woodPale); cups(t, p, detail, x, .72, z, detail ? 4 : 2);
      for (let i = 0; i < 3; i++) stool(t, p, detail, x + Math.cos(i*2.1 + .4)*.72, z + Math.sin(i*2.1 + .4)*.72, P.rose); }
    t.box(1.9, 2.95, 0, .26, -.7, 1.5, P.woodPale, { open: ['-y', '+x'], bevel: detail ? .02 : 0 });
    for (const [z, col] of [[-.35, P.ember], [.45, P.indigo], [1.15, P.moss]]) t.box(2.45, 2.9, .26, .46, z - .26, z + .26, col, { bevel: detail ? .08 : 0 });
    table(t, p, detail, 2.2, .1, .3, .5, P.wood);
    for (const [x, z] of [[-1.3, .5], [.9, .1], [2.2, -1]]) t.lantern(x, 2.45, z);
    for (const x of [1.3, 1.75]) { t.rect(x - .16, x + .16, 1.5, 2.5, -Z + .13, P.cream); t.rect(x - .05, x + .05, 1.7, 2.3, -Z + .132, P.ink); }
    sideShelf(t, p, detail, -1, -1.9, -.3, 1.9, [P.clay, P.cream, P.indigo]);
    pegs(t, detail, -1, .2, 1.7, 1.95, [P.indigo, P.moss, P.rose]);
    for (const z of [-.6, .4, 1.4]) { onSide(t, 1, z - .28, z + .28, 1.35, 2.5, .025, P.cream); onSide(t, 1, z - .32, z + .32, 2.5, 2.56, .05, P.wood); onSide(t, 1, z - .06, z + .06, 1.55, 2.25, .028, z > 0 ? P.ink : P.ember); }
  } },
  'room-workshop': { seed: 6421, build(p, t, detail) {
    room(p, t, detail, { floor: 0x4a4742, floorAlt: 0x44413c, wall: 0x6d6a64, dado: 0x4a4742, beam: P.rust });
    // Long bench with vice and a part on it, tool board above.
    t.box(-2.8, .2, .86, .96, -2.1, -1.4, P.woodPale, { bevel: detail ? .015 : 0 });
    for (const x of [-2.72, -1.3, .1]) t.metal(x - .04, x + .04, 0, .86, -1.5, -1.42, P.dark, { open: ['-y'] });
    t.metal(-2.6, -2.3, .96, 1.18, -1.7, -1.45, P.steel, { bevel: detail ? .03 : 0 });
    t.metal(-1.6, -.8, .96, 1.34, -1.95, -1.55, 0x7a8b8e, { bevel: detail ? .1 : 0 });
    t.glow(-1.42, -.98, 1.1, 1.2, -1.545, C.cool);
    t.box(-2.7, .1, 1.45, 2.4, -Z + .12, -Z + .15, P.wood, { open: ['-z'] });
    const tools_ = [8, 13, 22][detail];
    for (let i = 0; i < tools_; i++) { const x = -2.6 + i*2.6/tools_, h = .2 + t.rnd()*.45;
      t.metal(x, x + .045, 2.3 - h, 2.3, -Z + .15, -Z + .18, [P.steel, P.cream, P.ember][i % 3]);
      if (detail) t.metal(x - .03, x + .075, 2.3 - h - .07, 2.3 - h, -Z + .15, -Z + .2, P.steel); }
    t.glow(-2.3, -.3, 2.56, 2.62, -Z + .3, 0xffd9a0); t.metal(-2.34, -.26, 2.62, 2.68, -Z + .1, -Z + .34, P.dark);
    // Racking with crates, a drum, a hoist with an engine block.
    for (const y of [.45, 1.25, 2.05]) { t.metal(1.15, 2.85, y - .05, y, -2.1, -1.55, P.dark);
      for (let i = 0; i < (detail ? 4 : 3); i++) { const x = 1.22 + i*(detail ? .4 : .54); t.box(x, x + .32, y, y + .2 + t.rnd()*.3, -2.02, -1.66, [P.rust, P.teal, P.amber, P.moss][Math.floor(t.rnd()*4)], { bevel: detail > 1 ? .03 : 0 }); } }
    for (const x of [1.16, 2.84]) for (const z of [-2.08, -1.58]) t.metal(x - .03, x + .03, 0, 2.5, z - .03, z + .03, P.dark, { open: ['-y'] });
    p.prism('y', p.ngon(-2.55, .2, .34, detail > 1 ? 14 : 8), 0, .95, P.teal, { bucket: METAL });
    for (const y of [.2, .7]) p.prism('y', p.ngon(-2.55, .2, .36, detail > 1 ? 14 : 8), y, y + .07, P.dark, { caps: [false, false] });
    t.metal(.45, 1.95, H - .26, H - .16, -.1, .06, P.amber);
    p.ribbon([1.2, H - .26, 0], [1.2, 1.5, 0], .03, [1,0,0], P.ink, METAL);
    t.metal(.86, 1.54, .98, 1.5, -.3, .3, 0x555f66, { bevel: detail ? .09 : 0 });
    for (let i = 0; i < (detail ? 4 : 2); i++) p.prism('y', p.ngon(.98 + i*(detail ? .15 : .42), 0, .06, detail > 1 ? 9 : 6), 1.5, 1.66, P.steel, { bucket: METAL });
    t.metal(.8, 1.6, .5, .6, -.34, .34, P.dark);
    for (const x of [.84, 1.56]) t.metal(x - .04, x + .04, 0, .5, -.3, .3, P.amber, { open: ['-y'] });
    t.crates(2.45, 0, .9, 3, .55, P.moss); t.crates(1.85, 0, 1.3, 1, .45);
    stool(t, p, detail, -1.2, -.8, P.rust);
    if (detail) { t.cable(-2.9, 2.9, 1.0, 2.8, -1.9, .4); for (const [x, r] of [[-1.9, .3], [-1.85, .22]]) p.prism('y', p.ngon(x, 1.2, r, 12), r === .3 ? 0 : .14, r === .3 ? .14 : .26, P.ink); }
    t.lantern(-.6, 2.4, .4, C.cool);
    for (const [y, col] of [[2.55, P.rust], [2.3, P.steel]]) { onSide(t, -1, -2.1, 2.1, y, y + .09, .12, col); if (detail) for (const z of [-1.4, 0, 1.4]) onSide(t, -1, z - .05, z + .05, y - .03, y + .12, .14, P.dark); }
    onSide(t, -1, -1.6, -.9, 1.25, 1.95, .16, P.steel, { bevel: detail ? .03 : 0 });
    if (detail) { t.glow(-X + .165, -X + .17, 1.7, 1.8, -1.4, C.cool); for (let i = 0; i < 4; i++) onSide(t, -1, -1.5, -1.0, 1.35 + i*.07, 1.375 + i*.07, .175, P.ink); }
    for (const [z, w, c] of [[-1.3, .9, P.steel], [-.2, .7, P.rust], [.6, .5, P.moss]].slice(0, detail ? 3 : 2)) onSide(t, 1, z - w/2, z + w/2, 1.2, 2.3, .06, c, { bevel: detail ? .02 : 0 });
    sideShelf(t, p, detail, 1, -1.8, .2, 2.55, [P.amber, P.teal, P.rust]);
  } },
  'room-quarters': { seed: 1279, build(p, t, detail) {
    room(p, t, detail, { floor: 0x6b5a48, floorAlt: 0x63523f, wall: 0x8a7668, dado: P.slate, beam: 0x3b3440 });
    // Bunk alcove with curtain, locker, stove corner and a table under a window.
    for (const y of [.28, 1.55]) { t.box(-2.9, -.95, y, y + .18, -2.1, -1.15, P.wood, { open: ['-z'] });
      t.box(-2.86, -.99, y + .18, y + .34, -2.06, -1.19, P.cream, { bevel: detail ? .05 : 0 });
      t.box(-2.3, -.99, y + .3, y + .4, -2.07, -1.16, y > 1 ? P.indigo : P.rose, { bevel: detail ? .035 : 0 });
      t.box(-2.82, -2.42, y + .34, y + .46, -1.95, -1.35, P.paper, { bevel: detail ? .05 : 0 }); }
    for (const x of [-2.93, -.92]) t.box(x - .05, x + .05, 0, 2.5, -1.2, -1.1, P.wood, { open: ['-y'] });
    t.metal(-2.95, -.9, 2.46, 2.5, -1.16, -1.12, P.brass);
    for (let i = 0; i < (detail ? 5 : 3); i++) { const x = -1.42 + i*(detail ? .09 : .15); t.rect(x, x + (detail ? .09 : .15), .55, 2.46, -1.13 - (i % 2)*.05, i % 2 ? 0x6e3f46 : P.rose, undefined, true); }
    if (detail) for (let i = 0; i < 5; i++) t.metal(-1.08, -.96, .4 + i*.26, .43 + i*.26, -1.12, -1.08, P.steel);
    t.drawers(-.7, .5, 0, .95, -Z + .34, 3, 3);
    t.post(-.45, .95, 1.3, -1.95, .07, P.clay, 7); t.box(.05, .35, .95, 1.02, -2.05, -1.8, P.teal);
    t.glow(.95, 2.25, 1.35, 2.45, -Z + .02, 0x8fb0c8);
    for (const x of [.95, 1.6, 2.25]) t.box(x - .03, x + .03, 1.35, 2.45, -Z + .02, -Z + .07, P.dark, { open: ['-z'] });
    for (const y of [1.35, 2.45]) t.box(.9, 2.3, y - .04, y + .04, -Z + .02, -Z + .12, P.dark, { open: ['-z'] });
    for (const x of [.82, 2.38]) t.rect(x - .14, x + .14, 1.2, 2.55, -Z + .13, P.moss);
    t.box(.85, 2.35, .72, .8, -1.85, -1.1, P.woodPale, { bevel: detail ? .015 : 0 });
    for (const x of [.95, 2.25]) for (const z of [-1.75, -1.2]) t.box(x - .035, x + .035, 0, .72, z - .035, z + .035, P.dark, { open: ['-y'] });
    cups(t, p, detail, 1.35, .8, -1.45, detail ? 3 : 2); t.box(1.75, 2.15, .8, .83, -1.65, -1.3, P.paper);
    chair(t, 1.2, -.7, 1, P.wood); chair(t, 2.05, -.8, 1, P.wood);
    for (const [z, col] of [[-.2, P.teal], [.45, P.rust]]) { t.box(2.45, 2.95, 0, 1.9, z - .3, z + .3, col, { open: ['-y', '+x'], bevel: detail ? .02 : 0 }); if (detail) for (let i = 0; i < 4; i++) t.box(2.43, 2.45, 1.45 + i*.07, 1.48 + i*.07, z - .18, z + .18, P.ink, { open: ['+x'] }); }
    p.quad([-1.3,.022,1.1],[.9,.022,1.1],[.9,.022,-.3],[-1.3,.022,-.3], P.rose);
    p.quad([-1.15,.028,.95],[.75,.028,.95],[.75,.028,-.15],[-1.15,.028,-.15], P.indigo);
    t.crates(-2.5, 0, .5, 2, .5); t.sack(-2.5, 0, 1.15, .2);
    t.lantern(.1, 2.4, .2); t.lantern(1.6, 2.6, -1.3);
    for (let i = 0; i < 3; i++) { const y = 1.55 + i*.34; t.box(-.6, .4, y, y + .035, -Z + .1, -Z + .3, P.wood, { open: ['-z'] }); t.bottles(-.55, .35, y + .035, -Z + .2, [P.paper, P.teal, P.clay], detail ? .14 : .26); }
    pegs(t, detail, -1, .1, 1.6, 1.9, [P.moss, P.slate, P.rose]);
    sideShelf(t, p, detail, -1, -1.0, .0, 2.3, [P.paper, P.teal, P.clay]);
    sideShelf(t, p, detail, 1, -1.9, -.7, 1.9, [P.clay, P.cream, P.teal]);
    for (const z of [-.2, .45]) { t.rect(2.46, 2.94, .12, 1.78, z + .302, 0x000000 + (z < 0 ? 0x245d61 : 0x76422e)); t.box(2.5, 2.54, .95, 1.1, z + .3, z + .33, P.brass, { open: ['-z'] }); }
  } },
};

export function buildRoom(id, detail) {
  const spec = ROOMS[id], w = workshop(id, id, { shared: true }), p = w.pen();
  spec.build(p, tools(p, detail, spec.seed), detail);
  return w.encode();
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = new URL('../assets/interiors/', import.meta.url);
  mkdirSync(root, { recursive: true });
  for (const id of Object.keys(ROOMS)) for (const [detail, suffix] of [[0, ''], [1, '-medium'], [2, '-high']]) {
    const bytes = buildRoom(id, detail);
    writeFileSync(new URL(id + suffix + '.glb', root), bytes);
    console.log(id + suffix, bytes.length);
  }
}
