// The working towns as built: walk-in shops and homes with furnished rooms,
// fittings for the Assembly-quarter halls, the orchard's raised beds and the
// brass marks. One town mounts at a time on approach and is released behind the
// visitor. Built with Sevenbridge's Chandra kit and tiled surfaces.
import { THREE, Kit } from './core.js';
import { sevenKit, growChandra } from './chandra-seven-scene.js';
import { sevenMaterial, SURF as S } from './chandra-seven-look.js';
import { buildCompactSignBatches } from './compact-signs.js';
import { C } from './chandra-seven-data.js';
import { VENUES, height } from './chandra-data.js';
import { BUILDINGS, TOWNS, MARKS, BEDS, FIELD_RANGE, local, drop } from './chandra-towns-data.js';

const T = { ivory: 0xe9dfca, stone: 0xb5aca0, stoneD: 0x8b8580, pave: 0xb7aea6, wood: 0x6f5038, woodL: 0x9b7850, bronze: 0x8a6a45, dark: 0x2c3036, jade: 0x3f7d72, celadon: 0x9dbfae, persimmon: 0xc87a50, ink: 0x44617f, butter: 0xdcc081, plum: 0x6e5673, slate: 0x4c5468, lamp: 0xffc98a, lampW: 0xffe2b8, paper: 0xefe6d2, leaf: 0x6f8f6a, bloom: 0xe7c5cb, brick: 0x9c5b44, soil: 0x5a4336 };
export const WALL_H = 4.4, DOOR_W = 3.6;
const kitFrame = (Z, x, z, y, dir) => Z.frame(x - C[0], z - C[1], y, dir);
const baseOf = b => Math.max(height(b.x, b.z), height(b.x - b.w / 2, b.z - b.d / 2), height(b.x + b.w / 2, b.z + b.d / 2));

// ------------------------------------------------------------ one walk-in building
function shell(Z, b, index) {
  const F = kitFrame(Z, b.x, b.z, baseOf(b), b.face), { w, d } = b, H = WALL_H, wing = (w - DOOR_W) / 2, front = d / 2 - .25, tile = { surf: S.tile };
  F.box(0, 0, 0, w, .06, d, T.woodL, false, { surf: S.wood });
  F.box(0, 0, d / 2 + 1.9, w + 1, .05, 3.8, T.pave, false, { surf: S.pave });
  F.box(0, 0, -d / 2 + .25, w, H, .5, b.tint, true, tile);
  for (const s of [-1, 1]) {
    F.box(s * (w / 2 - .25), 0, 0, .5, H, d - 1, b.tint, true, tile);
    // An open shopfront: sill, head and mullions, with the room visible behind.
    const a = s * (DOOR_W / 2 + wing / 2);
    F.solid(a, 0, front, wing, H, .5);
    F.box(a, 0, front, wing, .95, .5, b.tint, false, tile);
    F.box(a, 1, front + .02, wing - .2, .1, .62, T.stone);
    F.box(a, 3.15, front, wing, H - 3.15, .5, b.tint, false, tile);
    for (const m of [-.5, 0, .5]) F.box(a + m * (wing - .5), .95, front, .16, 2.2, .22, T.bronze);
    F.box(a, 2.55, front, wing - .4, .08, .1, T.bronze);
    F.box(s * (DOOR_W / 2 + .14), 0, front + .06, .34, 3.4, .66, T.bronze);
    F.taper(a, 3.0, d / 2 + .55, wing - .3, .45, 1.2, 1, .2, index % 2 ? T.persimmon : T.ink);
    Z.lantern(F, s * (DOOR_W / 2 + .75), 2.35, d / 2 + .42, 1.1);
    Z.planter(F, s * (w / 2 - 1.7), d / 2 + 1.05, 2);
  }
  F.box(0, 3.35, front, DOOR_W, H - 3.35, .5, b.tint, true, tile);
  F.box(0, 3.25, front + .1, DOOR_W + .6, .22, .7, T.bronze);
  // Ceiling, then an upper storey whose arched windows are drawn by the tiled material.
  F.box(0, H, 0, w + .4, .3, d + .4, T.stone);
  F.box(0, H + .3, 0, w, 3.2, d, T.ivory, false, { surf: S.arch });
  F.solid(0, H, 0, w, 3.5, d);
  F.box(0, H + 3.5, 0, w + .6, .35, d + .6, T.stone);
  const roof = index % 3, top = H + 3.85;
  if (roof === 0) F.taper(0, top, 0, w + .4, 2.8, d + .4, .72, .1, T.slate, { surf: S.roof });
  else if (roof === 1) { F.taper(0, top, 0, w, 1.5, d, .85, .6, T.slate, { surf: S.roof }); F.cyl(0, top + 1.5, 0, 2.2, 2.6, 1.5, T.ivory, { seg: 10, surf: S.tile }); F.glow(0, top + 2.0, 0, 4.6, .5, 4.6, T.lampW, .9); F.cyl(0, top + 3, 0, .2, 2.7, 1.6, b.tint, { seg: 10, surf: S.roof }); }
  else { for (const s of [-1, 1]) { F.box(0, top, s * d / 2, w + .4, .7, .2, T.bronze); F.box(s * w / 2, top, 0, .2, .7, d, T.bronze); F.box(s * 3.4, top, 0, 2.6, .5, 1.4, T.woodL, false, { surf: S.wood }); F.sph(s * 3.4, top + .9, 0, 2.6, 1.2, 1.6, s > 0 ? T.leaf : T.bloom); } }
  F.box(w * .34, top, -d * .2, .9, 2, .9, T.brick);
  Z.pendant(F, -3.4, 3.15, 0, .9); Z.pendant(F, 3.4, 3.15, 0, .9);
  return F;
}
// What is inside. The strip from the door to the counter is always left clear.
const INTERIORS = {
  clinic(Z, F, b) {
    Z.counter(F, 0, -2.6, 6.4, T.jade); Z.shelf(F, 0, -b.d / 2 + .75, 8.4, 2.6, 0, [T.paper, T.celadon, T.ivory, T.jade]);
    for (const s of [-1, 1]) { Z.bed(F, s * 5.3, -.6); F.box(s * 4.2, .06, -1.4, .5, .9, .5, T.ivory, true); }
    Z.bench(F, -4.9, 3.6, 2.6); Z.rug(F, 0, 1.6, 2.8, 3.4, T.jade);
    for (let i = 0; i < 4; i++) F.cyl(-2.1 + i * 1.4, 1.08, -2.6, .16, .2, .34, i % 2 ? T.ivory : T.celadon, { seg: 8 });
  },
  food(Z, F, b) {
    Z.counter(F, 0, -2.6, 6.8, b.tint); Z.shelf(F, 0, -b.d / 2 + .75, 8, 2.6, 0, [T.persimmon, T.butter, T.paper, T.bronze]);
    F.box(-5.7, .06, -3.8, 1.7, 1.7, 1.5, T.brick, true); F.glow(-5.7, .5, -3.02, .9, .55, .06, 0xff8a42, 1.7); F.cyl(-5.7, 1.76, -3.8, .28, .34, 1.8, T.brick, { seg: 8 });
    for (const s of [-1, 1]) { Z.table(F, s * 4.6, 1.6, 1.7, 1.1); for (const e of [-1, 1]) Z.bench(F, s * 4.6, 1.6 + e * 1.15, 1.6); F.cyl(s * 4.6, .83, 1.6, .22, .18, .14, T.ivory, { seg: 10 }); }
    for (let i = 0; i < 6; i++) F.sph(-2.6 + i * 1.04, 1.24, -2.55, .42, .3, .42, i % 3 ? T.butter : T.persimmon);
    Z.rug(F, 0, 1.4, 2.6, 4, T.persimmon);
  },
  post(Z, F, b) {
    Z.counter(F, 0, -2.6, 6.4, T.ink); F.box(0, .06, -b.d / 2 + .72, 9, 3, .4, T.wood, true, { surf: S.wood });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) F.box(-3.9 + i * .975, .35 + r * .66, -b.d / 2 + .96, .78, .5, .1, (r + i) % 4 ? T.dark : T.paper);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) F.box(s * (5.4 - (i % 2) * .3), .06 + (i > 1 ? .72 : 0), -1.3 + (i % 2) * 1.05, .9, .7, .85, i % 2 ? T.woodL : T.butter, i < 2, { surf: S.wood });
    F.cyl(2.2, 1.08, -2.6, .34, .34, .08, T.bronze, { seg: 10 }); Z.bench(F, 4.9, 3.4, 2.6); Z.rug(F, 0, 1.4, 2.6, 4, T.ink);
  },
  hall(Z, F, b) {
    Z.counter(F, 0, -2.9, 4.6, T.butter); Z.shelf(F, 0, -b.d / 2 + .75, 7, 2.2, 0, [T.ivory, T.celadon, T.paper]);
    F.cyl(-1.1, 1.08, -2.9, .42, .34, .6, T.bronze, { seg: 12 });
    for (const s of [-1, 1]) { Z.table(F, s * 4.6, .6, 1.4, 5.6); for (const e of [-1, 1]) Z.bench(F, s * 4.6 + e * 1.05, .6, 5.2, false); for (let i = 0; i < 4; i++) F.cyl(s * 4.6, .83, -1.5 + i * 1.4, .24, .18, .12, i % 2 ? T.celadon : T.ivory, { seg: 10 }); }
    Z.rug(F, 0, 1.2, 2.6, 4.4, T.butter);
  },
  goods(Z, F, b) {
    Z.counter(F, 0, -2.6, 6, T.plum); Z.shelf(F, 0, -b.d / 2 + .75, 8, 2.6, 0, [T.paper, T.ink, T.butter]);
    Z.shelf(F, -b.w / 2 + .75, .4, 6, 2.4, 1, [T.ivory, T.jade, T.butter]); Z.shelf(F, b.w / 2 - .75, .4, 6, 2.4, -1, [T.paper, T.persimmon, T.celadon]);
    for (const s of [-1, 1]) { Z.table(F, s * 4, 1.6, 1.8, 1.2); for (let i = 0; i < 3; i++) F.box(s * 4 - .5 + i * .5, .83, 1.6, .34, .12 + i * .06, .6, [T.paper, T.ink, T.persimmon][i]); }
    Z.rug(F, 0, 1.4, 2.6, 4, T.plum);
  },
  archive(Z, F, b) {
    Z.counter(F, 0, -2.6, 5.6, T.celadon); Z.shelf(F, 0, -b.d / 2 + .75, 9, 3, 0, [T.paper, T.butter, T.leaf, T.bronze]);
    Z.shelf(F, -b.w / 2 + .75, .2, 6.4, 2.8, 1, [T.paper, T.butter, T.celadon]); Z.shelf(F, b.w / 2 - .75, .2, 6.4, 2.8, -1, [T.paper, T.leaf, T.persimmon]);
    for (const s of [-1, 1]) { Z.table(F, s * 3.9, 1.6, 1.6, 1.2); Z.bench(F, s * 3.9, 2.8, 1.5); F.cyl(s * 3.9, .83, 1.6, .2, .26, .36, T.persimmon, { seg: 8, surf: S.tile }); F.sph(s * 3.9, 1.36, 1.6, .5, .6, .5, T.leaf); }
    Z.rug(F, 0, 1.2, 2.6, 4, T.jade);
  },
  home(Z, F, b) {
    for (const s of [-1, 1]) { Z.bed(F, s * 5.6, -3.4); F.box(s * 3.9, .06, -4.3, .7, .7, .7, T.wood, true, { surf: S.wood }); F.sph(s * 3.9, .9, -4.3, .3, .34, .3, T.lampW, { glow: 1.6 }); }
    Z.counter(F, 0, -b.d / 2 + 1.0, 4.4, T.celadon); F.cyl(-1.2, 1.08, -b.d / 2 + 1, .28, .24, .34, T.bronze, { seg: 10 });
    Z.table(F, -4.8, 1.2, 2, 1.3); for (const e of [-1, 1]) Z.bench(F, -4.8, 1.2 + e * 1.25, 1.9);
    Z.shelf(F, b.w / 2 - .75, 1, 3.6, 2.2, -1, [T.paper, T.ink, T.persimmon, T.leaf]); Z.bench(F, 4.6, 2.9, 2.4);
    Z.rug(F, 0, .2, 4.4, 4.6, b.tint);
  },
};

// ------------------------------------------------------------ the halls of the Assembly quarter
// The eight civic halls already stand; this fits them out along their side walls.
function fitting(Z, kind, x, z) {
  const F = kitFrame(Z, x, z, 0, 0), bench = (a, b) => Z.bench(F, a, b, 3);
  if (kind === 'ministry') { Z.counter(F, -8.2, -4, 4.6, T.ink); F.box(-8.2, 1.1, -5.4, 4.2, 2.1, .18, T.dark, true); for (let i = 0; i < 5; i++) F.glow(-8.2, 1.35 + i * .36, -5.28, 3.6, .12, .03, i % 2 ? T.lampW : T.celadon, .9); for (const b of [2, 5]) bench(8.2, b); Z.shelf(F, 9, -9.5, 4, 2.4, 0, [T.paper, T.ink, T.butter]); }
  if (kind === 'archive') { for (const b of [-10, -6]) for (const s of [-1, 1]) Z.shelf(F, s * 8.8, b, 4.4, 2.8, 0, [T.paper, T.butter, T.bronze, T.jade]); Z.table(F, 8.2, -.6, 2.6, 1.4); for (let i = 0; i < 3; i++) F.box(7.5 + i * .7, .83, -.6, .5, .05, .7, [T.paper, T.butter, T.celadon][i]); bench(8.2, 1); bench(-8.2, 2); }
  if (kind === 'university') { for (const b of [-2, 1, 4]) for (const s of [-1, 1]) bench(s * 8.2, b); F.box(-8.2, .12, -6, 1.6, 1.15, .8, T.wood, true, { surf: S.wood }); F.box(-8.2, 1.27, -6, 1.8, .08, .95, T.bronze); F.box(8.2, 1.1, -8, 4, 2, .16, T.dark); for (let i = 0; i < 3; i++) F.glow(7 + i * 1.2, 2, -7.9, .7, .7, .03, T.celadon, .9); }
  if (kind === 'embassy') { F.cyl(8, .66, -2.5, 2, 2, .12, T.woodL, { seg: 14, surf: S.wood }); F.cyl(8, .12, -2.5, .4, .7, .55, T.wood, { seg: 10 }); F.solid(8, 0, -2.5, 3.4, .85, 3.4); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + .78; F.cyl(8 + Math.cos(t) * 2.6, .12, -2.5 + Math.sin(t) * 2.6, .34, .28, .5, T.jade, { seg: 8 }); } for (const b of [-8, -2, 4]) { F.box(-11, 2.4, b, .12, 3.6, 2, b === -2 ? T.persimmon : T.ink); F.box(-11, 6.05, b, .2, .14, 2.3, T.bronze); } bench(-8.2, 3); }
  if (kind === 'garden') { for (const b of [-9, -3, 3]) for (const s of [-1, 1]) { const a = s * 9.4; F.box(a, .12, b, 2, .85, 2, T.ivory, true, { surf: S.tile }); F.box(a, .97, b, 2.15, .1, 2.15, T.bronze); F.cyl(a, 1.07, b, .5, .3, .7, [T.persimmon, T.jade, T.ink][(b + 9) / 6], { seg: 12, surf: S.tile }); F.sph(a, 2.05, b, .55, .55, .55, s > 0 ? T.celadon : T.butter); } }
  if (kind === 'residence') { for (const b of [-6, 0]) { bench(-8.6, b - 1.6); bench(-8.6, b + 1.6); Z.table(F, -8.6, b, 2, 1.1); } Z.rug(F, -8.6, -3, 5, 9, T.plum); Z.shelf(F, -10, 6, 4, 2.2, 0, [T.paper, T.ink, T.leaf]); }
}
const HALL_SIGNS = { assembly: 'ASSEMBLY OF TABLES\nOPEN BENCHES', ministry: 'MINISTRY OF ACCOUNTS\nPUBLIC PRICE BOARD', archive: 'HALL OF RECORDS\nPUBLIC DOCKET', university: 'CIVIC COLLEGE\nOPEN SEMINAR', market: 'CERAMIC EXCHANGE', embassy: 'LIAISON COURT', garden: 'GLASS GARDEN MUSEUM', residence: 'VOTIVE RESIDENCES' };

// Dado, pilasters, hanging lamps and a floor runner give each hall a finished room.
const HALL_TINT = { assembly: T.jade, ministry: T.ink, archive: T.plum, university: T.persimmon, embassy: T.jade, garden: T.celadon, residence: T.butter };
function panelling(Z, kind, x, z, w, d, h) {
  const tint = HALL_TINT[kind]; if (tint == null) return;
  const F = kitFrame(Z, x, z, 0, 0), side = w / 2 - .66, back = -d / 2 + .66, top = Math.min(h - 1.6, 9);
  F.box(0, .12, back, w - 1.4, 2.1, .08, tint, false, { surf: S.tile }); F.box(0, 2.22, back + .02, w - 1.4, .14, .12, T.bronze);
  for (const s of [-1, 1]) {
    F.box(s * side, .12, 0, .08, 2.1, d - 1.4, tint, false, { surf: S.tile }); F.box(s * (side - .02), 2.22, 0, .12, .14, d - 1.4, T.bronze);
    for (let b = -d / 2 + 4; b < d / 2 - 2; b += 6) F.box(s * (side - .1), 2.36, b, .22, top - 2.36, .7, T.ivory, false, { surf: S.pave });
    F.box(s * (side - .08), top, 0, .18, .3, d - 1.4, T.stone);
  }
  F.box(0, .12, 1, 4.4, .015, d - 7, tint); F.box(0, .135, 1, 3.6, .012, d - 7.8, T.butter); F.box(0, .147, 1, 3.3, .01, d - 8.1, tint);
  for (const s of [-1, 1]) for (const b of [-7, 5]) Z.pendant(F, s * Math.min(7, w / 4), top - 3.6, b, 1.5);
}
// The south walk: paving, lamps, seats and trees that tie the row to the avenue.
function promenade(Z) {
  const F = kitFrame(Z, -5, 114.5, 0, 0);
  F.box(0, 0, 0, 202, .04, 8.2, T.pave, false, { surf: S.pave });
  F.box(0, .03, -3.6, 202, .03, .3, T.bronze);
  for (const x of [-105, -86.4, -64.8, -42, -24, 31, 54, 75.6, 96]) Z.post(kitFrame(Z, x, 111.2, 0, 0), 0, 0, 4.2);
  for (const [i, x] of [-86.4, -64.8, 54, 75.6].entries()) { const G = kitFrame(Z, x, 129.6, 0, 2); Z.tree(G, 0, 0, .95, i % 2 ? T.bloom : T.leaf); Z.bench(G, 0, 4.6, 2.6); }
}

// ------------------------------------------------------------ outdoor pieces
function noticeBoard(F, c) {
  for (const s of [-1, 1]) F.box(s * 1.5, 0, 0, .18, 2.7, .18, T.dark, true);
  F.box(0, .9, 0, 3, 1.6, .14, T.wood, true, { surf: S.wood });
  for (let i = 0; i < 8; i++) F.box(-1.05 + (i % 4) * .7, 1.02 + (i > 3 ? .72 : 0), .09, .52, .6, .03, [T.paper, T.butter, c, T.celadon][i % 4]);
  F.taper(0, 2.6, 0, 3.6, .45, .8, .9, .2, T.slate, { surf: S.roof });
}
export const NOTICES = { votive: [20, 118], orchard: [-322, 236] };
function beds(Z) {
  BEDS.forEach(([x, z], i) => {
    const F = kitFrame(Z, x, z, height(x, z), 0);
    F.box(0, 0, 0, 2.6, .55, 2.6, T.soil, true); for (const s of [-1, 1]) { F.box(s * 1.36, 0, 0, .16, .65, 2.9, T.woodL, false, { surf: S.wood }); F.box(0, 0, s * 1.36, 2.6, .65, .16, T.woodL, false, { surf: S.wood }); }
    for (let k = 0; k < 4; k++) { const a = (k % 2) * 1.2 - .6, b = (k >> 1) * 1.2 - .6; for (let n = 0; n < 2; n++) Z.grow(F, a + n * .5 - .25, .55, b + n * .4 - .2, 'plant', (k + i) % 2 ? 'orchardbloom' : 'orchardfrond', .8); }
  });
}
function markPost(Z, m) {
  const [x, z] = m.at, F = kitFrame(Z, x, z, height(x, z), 0);
  F.cyl(0, 0, 0, .34, .42, .16, T.stone, { seg: 8 }); F.cyl(0, .16, 0, .09, .13, .7, T.bronze, { seg: 8 }); F.solid(0, 0, 0, .4, .95, .4);
  F.box(0, .86, 0, .75, .09, .55, T.bronze, false, { rx: .35 }); F.glow(0, .95, 0, .5, .02, .34, T.lampW, 1.1);
}
function dropBox(Z, at) {
  const [x, z] = at, F = kitFrame(Z, x, z, height(x, z), 0);
  F.box(0, 0, 0, .9, 1.25, .7, T.ink, true, { surf: S.tile }); F.taper(0, 1.25, 0, 1.05, .4, .85, .6, .6, T.bronze); F.box(0, .9, .37, .5, .09, .03, T.dark);
}

function townSigns(town) {
  const specs = [], add = (text, x, y, z, yaw, w) => specs.push({ text, color: '#ffe2b8', x, y, z, yaw, w, options: { bg: '#1c1a2a', ratio: 4, boost: 1.7 } });
  for (const b of BUILDINGS) if (b.town === town) { const [x, z] = local(b, 0, b.d / 2 + .46); add(b.sign, x, baseOf(b) + 4.05, z, b.face === 2 ? Math.PI : 0, 6.6); }
  if (town === 'votive') for (const [, x, z, , d, h, kind] of VENUES) add(HALL_SIGNS[kind], x, Math.min(h - 2.4, 6.4), z + d / 2 + .86, 0, 7.8);
  return specs;
}
function buildTown(town, mat) {
  const group = new THREE.Group(); group.name = 'Chandra town ' + town;
  const boxes = [], Z = sevenKit(boxes);
  BUILDINGS.forEach((b, i) => { if (b.town === town) INTERIORS[b.kind](Z, shell(Z, b, i), b); });
  if (town === 'votive') {
    promenade(Z);
    for (const [, x, z, w, d, h, kind] of VENUES) {
      fitting(Z, kind, x, z); panelling(Z, kind, x, z, w, d, h);
      // A lintel across each open frontage carries the hall's name.
      const F = kitFrame(Z, x, z, 0, 0); F.box(0, Math.min(h - 3.4, 5.4), d / 2 + .55, 8.2, 1.9, .3, T.bronze);
    }
    noticeBoard(kitFrame(Z, ...NOTICES.votive, 0, 0), T.ink);
  }
  if (town === 'orchard') { beds(Z); noticeBoard(kitFrame(Z, ...NOTICES.orchard, height(...NOTICES.orchard), 0), T.leaf); }
  const mesh = Z.K.build({ compact: true, staticBuffers: true, cast: true, mat }); group.add(mesh);
  for (const sign of buildCompactSignBatches(townSigns(town))) group.add(sign);
  return { group, boxes, woods: growChandra(Z.greens, group, { seed: 67 }) };
}
function buildSmall(name, mat, make) {
  const boxes = [], Z = sevenKit(boxes); make(Z);
  const group = new THREE.Group(); group.name = name; group.add(Z.K.build({ compact: true, staticBuffers: true, cast: false, mat }));
  return { group, boxes };
}
export const FIELD = Object.freeze([
  ...MARKS.map(m => ({ id: 'mark-' + m.id, at: m.at, make: Z => markPost(Z, m) })),
  ...['sevenbridge', 'watershed'].map(id => ({ id: 'box-' + id, at: drop(id).at, make: Z => dropBox(Z, drop(id).at) })),
]);

// Kit geometry is per town; the shared glow material stays, the sign atlases are our own.
function release(part) {
  part.woods?.dispose();
  part.group.removeFromParent();
  part.group.traverse(o => { o.geometry?.dispose(); if (o.name.startsWith('Compact')) { o.material.map.dispose(); o.material.dispose(); } });
}
export function createTownsScene(root) {
  const live = new Map(); let mat = null, boxes = [];
  const reindex = () => { boxes = [...live.values()].flatMap(p => p.boxes); };
  function mount(key, make) { mat ??= sevenMaterial(); const part = make(mat); root.add(part.group); live.set(key, part); reindex(); }
  function unmount(key) { const part = live.get(key); if (!part) return; release(part); live.delete(key); reindex(); }
  const want = (key, at, load, keep, x, z, make) => { const d = Math.hypot(x - at[0], z - at[1]); if (d < load && !live.has(key)) mount(key, make); else if (d > keep) unmount(key); };
  return {
    update(x, z) {
      for (const [town, t] of Object.entries(TOWNS)) want(town, t.centre, t.load, t.release, x, z, m => buildTown(town, m));
      for (const f of FIELD) want(f.id, f.at, FIELD_RANGE, FIELD_RANGE + 30, x, z, m => buildSmall('Chandra ' + f.id, m, f.make));
      for (const part of live.values()) part.woods?.tend(x, z);
    },
    has: key => live.has(key), get mounted() { return [...live.keys()]; }, boxes: () => boxes,
    provide(x, z, r, out) { for (const b of boxes) if (b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) out.push(b); },
    dispose() { for (const key of [...live.keys()]) unmount(key); mat?.dispose(); mat = null; },
  };
}