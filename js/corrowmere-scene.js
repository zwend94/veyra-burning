// Corrowmere's places, built in stages while a visitor approaches and
// released when they leave the strait. Habes's own scene is untouched: this
// adds one coarse skyline while far away and nothing else.
import { createNaturalSet } from './natural-scatter.js';
import { createMeadow, pavedMask, boxLookup } from './ground-cover.js';
import { G, THREE, Kit, rng } from './core.js';
import { isleMaterial } from './corrowmere-look.js';
import { roadPlan, roadMeshBuffers } from './road.js';
import { isleKit, CC } from './corrowmere-kit.js';
import { buildIsleGround } from './corrowmere-ground.js';
import { C, W, SEA, isleHeight, isleRoad, inTown, shoreRatio, townHeight, TOWN, TERRACES, RAMPS, PIERS, MOLE, MOLE_HALF, ISLE_GRADES, TRAIL, LAMPS, FLATS } from './corrowmere-data.js';

const g = (u, v) => isleHeight(C[0] + u, C[1] + v), flat = { flat: true };

// ---------------------------------------------------------------- Lanthorn
function terraces(T) {
  const { K, frame, wall, post } = T, F = frame(0, 0, 0);
  const slab = (u0, v0, u1, v1, y, c = CC.cobble) => K.box(C[0] + (u0 + u1) / 2, y - .13, C[1] + (v0 + v1) / 2, u1 - u0, .3, v1 - v0, c, flat);
  const cuts = RAMPS.map(([c, h]) => [c - h, c + h]);
  for (let i = 0; i < TERRACES.length; i++) {
    const { u, y } = TERRACES[i], next = TERRACES[i + 1]?.u ?? TOWN.u1, up = TERRACES[i + 1]?.y; let v = TOWN.v0;
    for (const [a, b] of [...cuts, [TOWN.v1, TOWN.v1]]) { // between the ramps the level runs to the next wall; at a ramp it stops at the foot
      if (a > v) { slab(u, v, next, a, y); if (up != null) wall(next, v, next, a, y - .4, up + 1); }
      if (b > a) { const run = RAMPS.find(r => r[0] - r[1] === a)[2]; if (up == null) slab(u, a, next, b, y); else { slab(u, a, next - run, b, y);
        const rise = up - y, len = Math.hypot(run, rise), ang = Math.atan2(rise, run); K.box(C[0] + next - run / 2, (y + up) / 2 - .13, C[1] + (a + b) / 2, len, .3, b - a, CC.stone, { rz: ang, flat: true });
        if (run < 20) for (let k = 0; k < 22; k++) K.box(C[0] + next - run + (k + .5) * run / 22, y + (k + .5) * rise / 22 + .02, C[1] + (a + b) / 2, .34, .12, b - a - .6, k % 2 ? CC.lime : CC.stoneD, flat);
        for (const e of [a, b]) for (let k = 0; k < 5; k++) { const p = next - run + k * run / 5, q = p + run / 5; wall(p, e, q, e, y - .4, townHeight(q - .01, (a + b) / 2) + 1, CC.stone, .5); } } }
      v = Math.max(v, b);
    }
  }
  // Street lines, drains and the kerb that marks the drivable way.
  for (const [u, y] of [[-431, -12.5], [-385, -6]]) for (let v = -100; v < 122; v += 7.4) { K.box(C[0] + u, y + .04, C[1] + v, .3, .03, 6.6, CC.stoneD, flat); K.box(C[0] + u + 6.6, y + .05, C[1] + v, .5, .12, 7.2, CC.stone, flat); }
  // North and south ends of the town, open where the mole road comes in and the ring road leaves.
  for (let i = 0; i < 4; i++) { const a = TERRACES[i].u, b = TERRACES[i + 1]?.u ?? TOWN.u1, y = TERRACES[i].y; for (const v of [TOWN.v0, TOWN.v1]) { if (i === 1 && v < 0) { wall(-436, v, a, v, y, y + 1.1); wall(-423, v, b, v, y, y + 1.1); } else wall(a, v, b, v, y - 1, y + 1.1); } }
  wall(TOWN.u1, TOWN.v0, TOWN.u1, 44, 0, 2.1); wall(TOWN.u1, 65, TOWN.u1, TOWN.v1, 0, 2.1);
  for (const v of [44, 65]) { const P = frame(TOWN.u1, v, 1); P.box(0, 0, 0, 1.8, 4.4, 1.8, CC.stone, true); P.taper(0, 4.4, 0, 2.2, 1, 2.2, .3, .3, CC.slate); T.lantern(P, 0, 5.4, 0, 1.6); }
  for (let v = -84; v < 116; v += 16.4) for (const [u, y, d] of [[-437, -12.5, 1], [-391, -6, 1], [-339, 1, 1]]) if (!cuts.some(([a, b]) => v > a - 1.5 && v < b + 1.5)) post(frame(u + 1.6, v, y, d), 0, 0, 3.7);
}
function harbour(T) {
  const { K, R, frame, stall, skiff, net, barrel, crate, post, bench } = T, y = -19, Q = frame(0, 0, y);
  K.box(C[0] - 480, -26, C[1] + 12, 1.4, 14.2, 232, CC.stoneD, flat);
  for (let v = -100; v < 126; v += 6.5) { Q.cyl(-478.8, 0, v, .2, .28, .7, CC.iron, { seg: 7 }); if (Math.floor(v / 6.5) % 3 === 0) { K.tor(C[0] - 480.8, y - 1.2, C[1] + v, .7, .16, CC.iron, { ry: Math.PI / 2, seg: 10, rs: 5, flat: true }); } }
  for (const [c, h, l] of PIERS) { const P = frame(-480 - l / 2, c, y); P.box(0, -.4, 0, l, .42, h * 2, CC.timberL, true); for (let i = 0; i < l; i += 1.6) P.box(-l / 2 + i, .02, 0, .1, .05, h * 2, CC.timber); for (let i = 3; i < l; i += 9) for (const s of [-1, 1]) { P.cyl(-l / 2 + i, -9, s * (h - .1), .22, .22, 10, CC.timber, { seg: 6 }); }
    post(P, -l / 2 + 1, 0, 3.4); skiff(frame(-480 - l * .4, c + h + 4.2, SEA + .1, 1), 0, -.5, 0, 9.5, [CC.blue, CC.green, CC.red][(c + 60) % 3 | 0] ?? CC.blue); skiff(frame(-480 - l * .72, c - h - 4, SEA + .1, 3), 0, -.5, 0, 8, CC.lime, c > 0); }
  // Harbour front: vault doors under the first terrace, cranes, nets, the day's stalls.
  for (let v = -80; v < 108; v += 13.5) { if (Math.abs(v - 15) < 11) continue; const P = frame(-438.6, v, y, 3); P.box(0, 0, 0, 5.4, 4.2, .5, CC.stoneD); for (const [r, t, c] of [[3.1, .5, CC.stone], [2.3, .74, CC.timberL]]) K.cyl(C[0] - 438.85, y + 4, C[1] + v, r, r, t, c, { rz: Math.PI / 2, seg: 18, flat: true }); P.box(0, .1, .3, 4.2, 4, .2, [CC.blue, CC.red, CC.green, CC.timberL][Math.abs(v | 0) % 4]); P.box(0, .1, .42, .1, 4, .06, CC.timber); P.box(0, 2.6, .42, 4.2, .12, .06, CC.iron); T.lantern(P, 3.2, 2.6, .5, .9); }
  for (const v of [-66, 66]) { const P = frame(-470, v, y, 3); P.box(0, 0, 0, 2.6, 1, 2.6, CC.stone, true); P.cyl(0, 1, 0, .4, .6, 6.4, CC.timber, { seg: 8 }); P.box(0, 6.6, 3.2, .5, .5, 9.6, CC.timber, false, { rx: -.32, flat: true }); P.box(0, 4.6, 7.2, .06, 3.6, .06, CC.iron); crate(P, 0, 7.2, 1.1, CC.timberL, 3.4); P.cyl(-1.1, 1.6, 0, .5, .5, .5, CC.iron, { rz: Math.PI / 2, seg: 10 }); }
  const S = frame(-455, 0, y, 3); let n = 0; for (const v of [38, 44.5, 51, 57.5]) stall(S, v, 0, [CC.sail, CC.blue, CC.red, CC.sea][n++ % 4], [[CC.ochre, CC.red], [CC.sky, CC.lime], [CC.green, CC.bloom], [CC.paper, CC.ochre]][n % 4]);
  for (const v of [-30, -22]) net(S, v, 1); for (const [a, b] of [[-38, 3], [-39, 4.1], [-37.2, 4.3], [70, 4], [71.1, 4.2], [92, 5]]) barrel(S, a, b); for (const [a, b, s] of [[-46, 6, 1.2], [-47.4, 6, 1], [-46.2, 4.6, .9], [80, -5, 1.2], [81.4, -5, 1.2], [96, 3, 1]]) crate(S, a, b, s);
  for (const v of [-10, 32, 100]) bench(S, v, -8, 2.2);
  // The ferry stage: a small open hut at the head of the long pier.
  const P = frame(-470, 34, y, 3); for (const a of [-2.4, 2.4]) for (const b of [-1.6, 1.6]) { P.cyl(a, 0, b, .12, .14, 3, CC.timber, { seg: 6, solid: true }); } P.gable(0, 3, 0, 6.4, 1.5, 4.8, CC.slate); bench(P, 0, -1.4, 3.6);
}
const WALLS = [CC.lime, CC.cream, CC.sea, CC.lime, CC.rose, CC.sky, CC.lime, CC.ochre], SHUT = [CC.blue, CC.green, CC.red, CC.copper, CC.timberL];
function lowerTown(T) {
  const { house, hall, K, R, frame, shelf, counter, barrel, crate, table, bench, stove, sign, skiff, lantern, bed, rug, picture } = T; let n = 0;
  const row = (u, y, list) => { for (const [v, w, floors] of list) house(u, v, y, 3, { w, d: 13, floors, wall: WALLS[n % 8], shutter: SHUT[n % 5], roof: n % 3 ? CC.slate : CC.slateB, along: n++ % 3 !== 1 }); };
  row(-415, -12.5, [[-79, 12, 3], [-64.5, 13, 2], [-29, 13, 3], [-14.5, 12, 2], [0, 12, 3], [29.5, 13, 3], [61.5, 12, 2], [75, 12, 3], [89, 13, 2], [103.5, 13, 3]]);
  row(-369, -6, [[-53, 12, 3], [-39, 13, 2], [-25, 12, 3], [-11, 13, 3], [2.5, 11, 2], [29, 12, 3], [43.5, 13, 2], [79.5, 12, 3], [94, 13, 2]]);
  // The chandlery, open to the first street.
  { const F = hall(-415, -46.5, -12.5, 3, { w: 15, d: 13, h: 4.2, upper: 3.4, wall: CC.sea, shutter: CC.timberL }); counter(F, 0, -2.2, 5); shelf(F, -5.4, -5.2, 3); shelf(F, 0, -5.4, 3.4); shelf(F, 5.4, -5.2, 3); for (const [a, b] of [[-6, 1], [-6.1, 2.1], [-5, 1.6]]) barrel(F, a, b, .9); crate(F, 5.8, 2, 1.1); crate(F, 5.7, .7, .9); for (let i = 0; i < 7; i++) { F.cyl(-4.5 + i * 1.5, 3.1, 1.6 + (i % 2) * .7, .02, .3, .5, [CC.brass, CC.copper, CC.iron][i % 3], { seg: 8 }); F.box(-4.5 + i * 1.5, 3.6, 1.6 + (i % 2) * .7, .03, .5, .03, CC.iron); } lantern(F, 0, 2.9, -.4); sign(F, -3.4, 6.5, CC.brass, (f, a, b) => f.cyl(a, 2.7, b, .3, .3, .16, CC.iron, { rz: Math.PI / 2, seg: 12 })); }
  // The boat shop: a skiff on trestles inside a wide door.
  { const F = hall(-415, 46, -12.5, 3, { w: 16, d: 13, h: 5, upper: 2.6, wall: CC.cream, door: [0, 5.2], shutter: CC.green }); skiff(F, 0, .7, -1, 9, CC.lime, false); for (const b of [-3.4, 1.2]) F.box(0, 0, b, 3.4, .75, .3, CC.timber); table(F, -6, -3, 1.2, 4); shelf(F, 6.7, -2, 5, 2.4, -1); for (let i = 0; i < 6; i++) F.box(-7.2, 1.4 + i * .3, 1.5 + i * .15, .2, .12, 3.4, CC.timberL); lantern(F, 0, 3.6, 3); }
  // The school on the second street.
  { const F = hall(-369, -75.5, -6, 3, { w: 18, d: 13, h: 4.2, upper: 2.8, wall: CC.ochre, shutter: CC.lime }); for (const b of [-.6, 1.6]) for (const a of [-5.6, -1.9, 1.9, 5.6]) { table(F, a, b, 2, .7); bench(F, a, b + .75, 1.8); } F.box(0, 1.1, -5.95, 6, 1.9, .12, CC.iron); F.box(0, 1, -5.9, 6.4, .1, .3, CC.timberL); for (let i = 0; i < 9; i++) F.box(-2.4 + i * .6, 1.5 + Math.sin(i * 1.7) * .4, -5.86, .1, .1, .04, CC.lamp, false, { glow: 1.4 }); table(F, -6.4, -4.3, 1.8, .8); shelf(F, 7, -5.4, 2.6); F.sph(6.9, 2.7, -5.3, .7, .7, .7, CC.blue); }
  // The pilots' loft, a residence with its own stair of a room.
  { const F = hall(-369, 62, -6, 3, { w: 12, d: 13, h: 3.8, upper: 3.2, wall: CC.sky, shutter: CC.red }); rug(F, 0, .4, 4.4, 5); bed(F, -4.4, -4, true); stove(F, 4.3, -5.4); table(F, 3.6, .4, 1.6, 2.2); bench(F, 2.3, .4, 1.8, false); shelf(F, -5, 1.6, 3, 2.2, 1); picture(F, 0, 1.4, -5.95, 2, 1.3, CC.blue); lantern(F, 0, 2.7, -1); }
  // Yards behind the second row: planters, washing and garden walls.
  for (let v = -80; v < 108; v += 12) { if (Math.abs(v - 15) < 12) continue; const F = frame(-352, v, -6, 3); F.box(0, 0, -1, 4, .6, 1.2, CC.timberL, true); for (let i = 0; i < 4; i++) F.sph(-1.4 + i * .95, .8, -1, .8, .7, .8, i % 2 ? CC.leaf : CC.bloom); if (v % 24) { for (const s of [-1, 1]) F.cyl(s * 3.4, 0, 2, .05, .06, 2.4, CC.timber, { seg: 5 }); F.box(0, 2.3, 2, 6.8, .03, .03, CC.iron); for (let i = 0; i < 4; i++) F.box(-2.4 + i * 1.6, 1.35, 2, 1.1, .95, .04, [CC.paper, CC.red, CC.sky, CC.ochre][(i + (v | 0)) & 3]); } }
}
function square(T) {
  const { house, hall, K, frame, shelf, counter, barrel, table, bench, stove, sign, lantern, bed, rug, picture, chandelier, stall, post } = T, y = 1;
  // Pilots' Guildhall: a long room with the roll of the closed register on its end wall.
  { const F = hall(-266, 16, y, 3, { w: 30, d: 23, h: 5.6, upper: 3.6, wall: CC.lime, door: [0, 4], shutter: CC.blue, roof: CC.slateB });
    for (const a of [-13.4, -4.6, 4.6, 13.4]) { F.box(a, 0, 11.9, .9, 9, .9, CC.stone); F.box(a, 9, 11.9, 1.3, .4, 1.3, CC.brass); } F.gable(0, 9.5, 11.6, 11, 3, 1.6, CC.stone, false); F.glow(0, 9.9, 12.5, 1.6, 1.6, .1, CC.lamp, 1.6);
    F.taper(0, 13.2, 0, 4.4, 7, 4.4, .75, .75, CC.lime); F.taper(0, 20.2, 0, 4, 4.6, 4, .03, .03, CC.slate); F.glow(0, 18, 0, 3.8, 1.2, 3.8, CC.lamp, 1.5); F.cyl(0, 24.6, 0, .05, .08, 2.4, CC.brass, { seg: 5 });
    rug(F, 0, 1, 4, 18, CC.blue); for (const s of [-1, 1]) for (const b of [-5, -1.5, 2, 5.5]) { bench(F, s * 6.4, b, 5.4); } table(F, 0, -6.6, 5, 1.3, CC.timber); table(F, -10.6, 4.5, 2.6, 1.4); table(F, 10.4, 4.5, 2.6, 1.4);
    F.box(0, .9, -10.95, 17, 4, .16, CC.timber); for (let c = 0; c < 9; c++) for (let r = 0; r < 9; r++) F.box(-7.2 + c * 1.8, 1.25 + r * .38, -10.84, 1.4 - ((c * 7 + r * 3) % 5) * .14, .14, .05, (c * r) % 11 === 5 ? CC.lamp : CC.paper); for (const s of [-1, 1]) { shelf(F, s * 12.2, -10.6, 3.4, 3); picture(F, s * 13.2, 1.8, 7, .1, .1, CC.blue); }
    for (const b of [-5, 4]) chandelier(F, 0, 4.1, b, 1.5); F.sph(-13, 1.5, -4, 1.5, 1.5, 1.5, CC.copper); F.cyl(-13, 0, -4, .2, .5, .9, CC.timber, { seg: 8, solid: true }); }
  // Infirmary: one ward, eight beds, a dispensary at the end.
  { const F = hall(-296, -68, y, 0, { w: 26, d: 17, h: 4.4, upper: 3, wall: CC.lime, shutter: CC.green }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const a = s * (3.4 + (i % 2) * 0) + 0; } for (let i = 0; i < 4; i++) { bed(F, -10.4 + i * 2.7, -6.6); F.box(-9.1 + i * 2.7, .1, -7.1, .7, .7, .6, CC.timberL); } for (let i = 0; i < 4; i++) bed(F, 3 + i * 2.7, -6.6); counter(F, -8.6, 3.4, 4.4, CC.lime); shelf(F, -12.1, 3, 5, 2.4, 1); stove(F, 11.4, 4); for (let i = 0; i < 7; i++) F.box(-9.1 + i * 3.1, .4, -5.2, .06, 2.2, 2.6, CC.paper); bench(F, 7, 6.6, 3.6); lantern(F, -5, 3.2, 0); lantern(F, 5, 3.2, 0); sign(F, 4.2, 8.5, CC.green, (f, a, b) => { f.box(a, 2.55, b, .16, .8, .22, CC.lime); f.box(a, 2.85, b, .16, .22, .8, CC.lime); }); }
  // The Roll and Kettle inn.
  { const F = hall(-300, 97, y, 2, { w: 24, d: 15, h: 4, upper: 5.8, wall: CC.rose, shutter: CC.timberL }); counter(F, -5, -3.6, 9); shelf(F, -5, -6.9, 8, 2.6); for (let i = 0; i < 3; i++) barrel(F, 2 + i * .9, -6.6); for (const [a, b] of [[4.6, -1.2], [8.6, 1.6], [-8, 3], [-3.6, 2.2]]) { table(F, a, b, 1.9, 1.3); bench(F, a, b + 1.1, 1.7); bench(F, a, b - 1.1, 1.7); } stove(F, 10.4, -6.6); picture(F, 7, 1.7, -7.1, 2, 1.2, CC.copper); chandelier(F, 3, 3, 1, 1); sign(F, -4, 7.5, CC.rose, (f, a, b) => f.cyl(a, 2.65, b, .28, .36, .5, CC.iron, { seg: 9 })); }
  let n = 3; for (const [u, v, dir, w, fl] of [[-328, -62, 1, 13, 2], [-327, 78, 1, 13, 3], [-262, 79, 3, 13, 3], [-262, 94, 3, 13, 2], [-262, -76, 3, 13, 2]]) house(u, v, y, dir, { w, d: 12, floors: fl, wall: WALLS[n++ % 8], shutter: SHUT[n % 5] });
  // The Roll Lantern: the names of lost crews on a stone drum under a great lamp.
  { const F = frame(-303, 16, y); F.cyl(0, 0, 0, 3.6, 3.9, .4, CC.stone, { seg: 16 }); F.cyl(0, .4, 0, 2.6, 2.8, .4, CC.stoneD, { seg: 16 }); F.cyl(0, .8, 0, 1.2, 1.3, 3.2, CC.lime, { seg: 14 }); for (let i = 0; i < 5; i++) F.cyl(0, 1.2 + i * .55, 0, 1.25, 1.25, .05, CC.iron, { seg: 14 }); F.solid(0, 0, 0, 4.6, 4.4, 4.6); F.cyl(0, 4, 0, 1.7, 1.4, .4, CC.brass, { seg: 12 }); F.cyl(0, 4.4, 0, 1, 1, 2, CC.lamp, { seg: 10, glow: 1.8 }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; F.box(Math.cos(a) * 1.15, 4.4, Math.sin(a) * 1.15, .12, 2.1, .12, CC.iron); } F.cyl(0, 6.5, 0, .1, 1.8, 1.3, CC.slate, { seg: 12 }); F.cyl(0, 7.8, 0, .03, .08, 1.2, CC.brass, { seg: 5 }); }
  { const F = frame(-306, 42, y, 2); F.box(0, 0, 0, .2, 2.6, .2, CC.timber, true); F.box(2.4, 0, 0, .2, 2.6, .2, CC.timber, true); F.box(1.2, 1, 0, 2.4, 1.5, .12, CC.timberL); F.taper(1.2, 2.6, 0, 3.2, .5, .9, 1, .1, CC.slate); for (let i = 0; i < 6; i++) F.box(.4 + (i % 3) * .75, 1.15 + (i > 2 ? .68 : 0), .09, .55, .55, .03, [CC.paper, CC.lime, CC.ochre][i % 3]); }
  const S = frame(-318, 60, y, 0); stall(S, 0, 0, CC.red, [CC.ochre, CC.green]); stall(S, 6, 0, CC.sail, [CC.bloom, CC.lime]); stall(S, 12, 0, CC.blue, [CC.red, CC.ochre]);
  for (const [u, v] of [[-318, 0], [-318, 32], [-288, 48], [-288, -4]]) { const F = frame(u, v, y); bench(F, 0, 0, 2.4); } for (const [u, v] of [[-288, 28], [-288, 4], [-322, -38], [-310, 74]]) post(frame(u, v, y), 0, 0, 3.8);
  pad(T, -268, -38, y);
}
function pad(T, u, v, y, r = 11) { const { K } = T; K.cyl(C[0] + u, y - .2, C[1] + v, r + 1.5, r + 1.7, .56, CC.stoneD, { seg: 28, flat: true }); K.cyl(C[0] + u, y + .07, C[1] + v, r, r, .12, CC.iron, { seg: 28, flat: true }); K.tor(C[0] + u, y + .13, C[1] + v, r * .74, .16, CC.lamp, { rx: Math.PI / 2, seg: 30, rs: 4, glow: 1.3 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; K.box(C[0] + u + Math.cos(a) * r * .9, y + .15, C[1] + v + Math.sin(a) * r * .9, .9, .08, .9, CC.lamp, { glow: 1.5 }); } }

// ---------------------------------------------------------------- Ashvale House, its garden, orangery and maze
export const MAZE = { u: -3, v: 293, n: 11, cell: 4 };
// A perfect maze on an 11 x 11 grid with a 3 x 3 clearing: every cell can be reached and there is one way in, from the north.
export function mazePlan() {
  const { n } = MAZE, R = rng(417), open = new Set(), key = (a, b, c, d) => (a < c || b < d ? `${a},${b},${c},${d}` : `${c},${d},${a},${b}`), mid = (n - 1) / 2, core = (i, j) => Math.abs(i - mid) < 2 && Math.abs(j - mid) < 2, seen = new Set(), stack = [[0, 0]];
  seen.add('0,0'); while (stack.length) { const [i, j] = stack[stack.length - 1], go = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen.has(a + ',' + b)); if (!go.length) { stack.pop(); continue; } const [a, b] = go[Math.floor(R() * go.length)]; seen.add(a + ',' + b); open.add(key(i, j, a, b)); stack.push([a, b]); }
  const walls = []; // [axis, line, from, to] in cells
  for (let j = 0; j <= n; j++) for (let i = 0; i < n; i++) { const edge = j === 0 || j === n, gate = j === 0 && i === mid, cut = !edge && (open.has(key(i, j - 1, i, j)) || (core(i, j - 1) && core(i, j))); if (!gate && !cut) { const last = walls[walls.length - 1]; if (last && last[0] === 'u' && last[1] === j && last[3] === i) last[3] = i + 1; else walls.push(['u', j, i, i + 1]); } }
  for (let i = 0; i <= n; i++) for (let j = 0; j < n; j++) { const edge = i === 0 || i === n, cut = !edge && (open.has(key(i - 1, j, i, j)) || (core(i - 1, j) && core(i, j))); if (!cut) { const last = walls[walls.length - 1]; if (last && last[0] === 'v' && last[1] === i && last[3] === j) last[3] = j + 1; else walls.push(['v', i, j, j + 1]); } }
  return walls;
}
function estate(T) {
  const { K, R, frame, hall, shelf, counter, table, bench, rug, picture, chandelier, lantern, post, crate, bed } = T, y = 4;
  // One long house, three rooms on the garden front, joined inside.
  const main = { h: 5.2, upper: 5.4, wall: CC.cream, roof: CC.slateB, shutter: CC.copper, floor: CC.timber };
  { const F = hall(60, 317, y, 2, { ...main, w: 26, d: 22, door: [0, 3.4], back: [0, 3], sides: false });
    for (const a of [-9.4, -5.6, 5.6, 9.4]) { F.cyl(a, 0, 13.6, .5, .6, 9.6, CC.lime, { seg: 12, solid: true }); F.box(a, 9.6, 13.6, 1.4, .4, 1.4, CC.brass); } F.box(0, 10, 12.8, 22, .7, 4.6, CC.stone); F.gable(0, 10.7, 12.8, 22, 4, 4.8, CC.slate, false); F.glow(0, 11.4, 15.25, 2.4, 1.6, .08, CC.lamp, 1.4); F.box(0, -.3, 14, 24, .34, 5, CC.stone); F.box(0, -.5, 17, 22, .4, 2, CC.stoneD);
    rug(F, 0, 0, 5, 17, CC.red); for (const s of [-1, 1]) { F.box(s * 8.4, 0, -4, 3.4, .5, 8, CC.stone, true); for (let i = 0; i < 6; i++) F.box(s * 8.4, .5 + i * .45, -1 - i * 1.15, 3.2, .45, 1.15, CC.timberL); F.solid(s * 8.4, .5, -4, 3.4, 3, 8); picture(F, s * 7, 1.6, 8 * 0 + 10.6, 2, 2, CC.green, -1); bench(F, s * 5.4, 9.6, 2.6); } chandelier(F, 0, 3.6, 2, 1.8); F.cyl(0, 0, -5.6, .7, .9, 1.1, CC.stone, { seg: 10, solid: true }); F.sph(0, 2, -5.6, 1.5, 1.8, 1.5, CC.brass); }
  { const F = hall(35.5, 317, y, 2, { ...main, w: 23, d: 20, upper: 4.6, door: [4, 3], sides: true }); // the gallery
    for (let i = 0; i < 5; i++) { picture(F, -9 + i * 4.2, 1.5, -9.6, 2.6, 2.2, [CC.blue, CC.rose, CC.copper, CC.ochre, CC.green][i]); lantern(F, -9 + i * 4.2, 4.2, -9.1, .6); } for (const [a, b] of [[-6, -3], [0, -3], [-6, 3]]) { F.box(a, 0, b, 1.5, 1.1, 1.5, CC.stone, true); } T.skiff(F, -6, 1.2, -3, 3, CC.blue, true, false); F.sph(0, 1.9, -3, 1.4, 1.6, 1.4, CC.glass, { glow: 1.1 }); F.cyl(-6, 1.1, 3, .2, .6, 2, CC.lime, { seg: 9 }); bench(F, 1, 1.8, 3.4); rug(F, -2, 0, 14, 5, CC.cloth); }
  { const F = hall(84.5, 317, y, 2, { ...main, w: 23, d: 20, upper: 4.6, door: [-4, 3], sides: true }); // study and library
    for (const a of [-9, -5, -1, 3, 7]) shelf(F, a, -9.2, 3.6, 3.6); shelf(F, 11, -3, 5, 3.4, -1); shelf(F, 11, 4, 5, 3.4, -1); table(F, 1, 2.8, 3.6, 1.7, CC.timber); F.box(1, .85, 2.8, 1.2, .1, .8, CC.paper); F.box(-.5, .85, 3, .5, .3, .7, CC.red); F.glow(2.3, .86, 2.5, .2, .5, .2, CC.lamp, 1.8); bench(F, 1, .9, 1.6); rug(F, 0, 0, 12, 9, CC.green); F.sph(-7, 1.7, -2, 1.7, 1.7, 1.7, CC.sea); F.cyl(-7, 0, -2, .3, .6, 1, CC.timber, { seg: 8, solid: true }); chandelier(F, 1, 3.6, -3, 1.2); }
  for (const s of [-1, 1]) { const F = frame(60 + s * 41, 317, y); F.cyl(0, 0, 0, 4.6, 5, 13, CC.cream, { seg: 14 }); F.solid(0, 0, 0, 8.4, 13, 8.4); for (const h of [5, 9.6]) F.cyl(0, h, 0, 5.1, 5.1, .4, CC.brass, { seg: 14 }); F.cyl(0, 13, 0, .1, 5.6, 7, CC.slate, { seg: 14 }); F.cyl(0, 20, 0, .04, .1, 2.6, CC.brass, { seg: 5 }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3; F.box(Math.cos(a) * 4.75, 10.4, Math.sin(a) * 4.75, .9, 1.8, .9, CC.window, false, { glow: 1.2, ry: -a }); } }
  // Garden: avenue, parterres in clipped box, a long basin and two statues of nobody in particular.
  K.box(C[0] + 60, y + .02, C[1] + 262, 9, .08, 78, CC.lime, flat); K.box(C[0] + 60, y + .03, C[1] + 279, 62, .08, 6, CC.lime, flat);
  { const F = frame(60, 262, y); F.cyl(0, 0, 0, 3.6, 3.6, .7, CC.stone, { seg: 20 }); F.solid(0, 0, 0, 6.6, .7, 6.6); F.cyl(0, .66, 0, 3.2, 3.2, .06, CC.water, { seg: 20, glow: 1.02 }); F.cyl(0, .6, 0, .4, .6, 2.2, CC.lime, { seg: 9 }); F.cyl(0, 2.8, 0, 1.4, .7, .3, CC.brass, { seg: 14 }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; F.box(Math.cos(a) * 1.4, 1, Math.sin(a) * 1.4, .07, 1.8, .07, CC.glass, false, { glow: 1.25 }); } }
  for (const s of [-1, 1]) for (const [v, d] of [[256, 20], [293, 12]]) { const F = frame(60 + s * 19, v, y); for (const e of [-1, 1]) { F.box(e * 11, 0, 0, .7, .7, d, CC.hedge, true); F.box(0, 0, e * d / 2, 21.4, .7, .7, CC.hedge, e < 0 || v > 280); } 
    // Each round bed is turned soil edged in stone, planted with one flower; the clipped yew stands in the middle.
    for (let i = 0; i < 5; i++) for (let j = 0; j < d / 4 - 1; j++) {
      const a = -8 + i * 4, b = -d / 2 + 3.4 + j * 4; if (Math.hypot(a, b) < 2.4) continue;
      F.cyl(a, 0, b, 1.3, 1.36, .16, CC.stone, { seg: 12 }); F.cyl(a, .1, b, 1.14, 1.14, .09, CC.soil, { seg: 12 });
      for (let k = 0; k < 7; k++) { const t = k * 1.0472, r = k < 6 ? .74 : 0, [x, z] = F.at(a + Math.cos(t) * r, b + Math.sin(t) * r); T.greens.push(['plant', ['irisbed', 'marigold', 'skyflax', 'rosebed'][(i + j) % 4], x, y + .18, z, 1.05, t + i, .5]); }
    }
    const [x, z] = F.at(0, 0); T.greens.push(['shrub', 'topiary', x, y, z, 1, 0, .5]); }
  for (const s of [-1, 1]) for (const v of [225, 243, 268]) { const F = frame(60 + s * 13.4 * (v < 250 ? 1.06 : .5), v, y); post(F, 0, 0, 3.6); }
  for (const s of [-1, 1]) { const F = frame(60 + s * 6.4, 214, y); F.box(0, 0, 0, 1.6, 4.6, 1.6, CC.stone, true); F.sph(0, 5.2, 0, 1.3, 1.3, 1.3, CC.brass); F.box(s * 12, 0, 0, 22, 1.5, .8, CC.stone, true); for (let i = 0; i < 9; i++) F.cyl(s * (2 + i * 2.4), 1.5, 0, .05, .05, 1.3, CC.iron, { seg: 4 }); }
  pad(T, 60, 236, y, 10);
  // Orangery: a glass vault over fruit trees.
  { const F = frame(126, 292, y, 3), w = 32, d = 13; F.box(0, -.3, 0, w, .34, d, CC.stone); for (const s of [-1, 1]) { F.box(0, 0, s * d / 2, w, .9, .5, CC.stone, false); F.solid(-w / 4 - 1, 0, s * d / 2, w / 2 - 2, 4.6, .5); F.solid(w / 4 + 1, 0, s * d / 2, w / 2 - 2, 4.6, .5); F.solid(s * w / 2, 0, 0, .5, 6, d); F.box(s * w / 2, 0, 0, .4, 1, d, CC.stone); } const [x, z] = F.at(0, 0); K.cyl(x, y + 1, z, d / 2, d / 2, w, CC.glass, { rx: Math.PI / 2, seg: 18, glow: .95 }); for (let i = 0; i <= 8; i++) { const [p, q] = F.at((i / 8 - .5) * w, 0); K.tor(p, y + 1, q, d / 2 + .08, .13, CC.copper, { seg: 18, rs: 4, arc: Math.PI, flat: true }); } }
  // The maze, hedges solid to eye height and above.
  { const { u, v, n, cell } = MAZE, half = n * cell / 2; for (const [axis, line, a, b] of mazePlan()) { const len = (b - a) * cell + .9, m = (a + b) / 2 * cell - half, l = line * cell - half, F = frame(u + (axis === 'u' ? m : l), v + (axis === 'u' ? l : m), y); F.box(0, 0, 0, axis === 'u' ? len : .9, 2.35, axis === 'u' ? .9 : len, CC.hedge, true); F.box(0, 2.3, 0, axis === 'u' ? len - .1 : .7, .16, axis === 'u' ? .7 : len - .1, CC.leaf); }
    const F = frame(u, v, y); F.cyl(0, 0, -2.6, .7, .9, 1, CC.stone, { seg: 10, solid: true }); F.cyl(0, 1, -2.6, .9, .9, .1, CC.brass, { seg: 12 }); F.box(0, 1.1, -2.6, .06, .6, .5, CC.brass, false, { rx: .5, flat: true }); for (const s of [-1, 1]) bench(F, s * 3.6, 1, 2.6, false); }
}

// ---------------------------------------------------------------- the baths, the growers, the fell and the ruins
function baths(T) {
  const { K, frame, wall, bench, table, shelf, post, barrel, stall } = T, y = 10, F = frame(363, 160, y, 2), w = 40, d = 26, H = 7;
  // Pool hall: a colonnade round warm water, open at the front, lit from a long lantern roof.
  F.box(0, -.35, 0, w + 2, .37, d + 2, CC.stone); for (const s of [-1, 1]) F.box(s * w / 2, 0, 0, .6, H, d, CC.lime, true); F.box(0, 0, -d / 2, w, H, .6, CC.lime, true); for (const [p, q] of [[-20, -8], [8, 20]]) F.box((p + q) / 2, 0, d / 2, q - p, H, .6, CC.lime, true);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const a = -15 + i * 5; F.cyl(a, 0, s * 8, .42, .5, H, CC.stone, { seg: 10, solid: true }); F.box(a, H - .5, s * 8, 1.3, .5, 1.3, CC.copper); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const b = -10 + i * 5; F.box(s * (w / 2 + .35), 0, b - 2.5, .7, H, .8, CC.stone); F.box(s * (w / 2 + .3), 2.6, b, .12, 2.6, 1.7, CC.copper); F.glow(s * (w / 2 + .33), 2.8, b, .12, 2.2, 1.3, CC.glass, 1.05); }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = -17.5 + i * 5; if (s > 0 && Math.abs(a) < 9) continue; F.box(a - 2.5, 0, s * (d / 2 + .35), .8, H, .7, CC.stone); F.box(a, 2.6, s * (d / 2 + .3), 1.9, 2.6, .12, CC.copper); F.glow(a, 2.8, s * (d / 2 + .33), 1.5, 2.2, .12, CC.glass, 1.05); }
  for (const s of [-1, 1]) F.box(s * (w / 2 + .32), 0, 0, .5, .9, d + 1, CC.stoneD); F.box(0, 0, -d / 2 - .32, w + 1, .9, .5, CC.stoneD); F.box(0, H, 0, w + 1.4, .5, d + 1.4, CC.timber); F.glow(0, H - .06, 0, w - 1, .05, d - 1, 0xb8a07c, .3); F.solid(0, H, 0, w, .5, d); F.taper(0, H + .5, 0, w + 1.6, 3, d + 1.6, .82, .5, CC.slate); F.box(0, H + 3.4, 0, 26, 1.6, 7, CC.lamp, false, { glow: 1.15 }); F.gable(0, H + 5, 0, 28, 2, 8.6, CC.slate);
  for (const [a, b, pw, pd] of [[-7, -1.5, 17, 9], [10.4, -1.5, 11, 9]]) { for (const s of [-1, 1]) { F.box(a, 0, b + s * (pd / 2 + .3), pw + 1.2, .45, .6, CC.brass); F.box(a + s * (pw / 2 + .3), 0, b, .6, .45, pd, CC.brass); } F.solid(a, 0, b, pw + 1.2, .5, pd + 1.2); F.box(a, .06, b, pw, .26, pd, a < 0 ? 0x4aa8a4 : 0x5fb7a0, false, { glow: .9 }); for (let i = 0; i < 5; i++) F.box(a - pw / 2 + 1.5 + i * (pw - 3) / 4, .33, b, .5, .02, pd - .6, 0x9fdcd0, false, { glow: .95 }); }
  for (let i = 0; i < 6; i++) { F.box(-17 + i * 3, .02, -11.4, 2.2, .5, 1.2, CC.timberL, true); F.box(-17 + i * 3, .52, -11.9, 2.2, .7, .16, CC.cloth); } shelf(F, 17.4, -12.2, 4, 2.4); F.box(13, 0, 9.6, 5, 1.1, .9, CC.copper, true); F.box(13, 1.1, 9.6, 5.3, .1, 1.2, CC.stone); for (const a of [-4.6, 4.6]) T.lantern(F, a, 3, d / 2 + .3, 1.1);
  F.box(0, H + .6, d / 2 + .6, 15, 1.7, .4, CC.copper); F.glow(0, H + .9, d / 2 + .84, 12, .9, .06, CC.lamp, 1.5);
  // Open-air terraces stepping down the hill, each with its own basin.
  for (const [u, v, r] of [[332, 176, 5], [319, 190, 4.2], [333, 199, 3.6]]) { const h = g(u, v), P = frame(u, v, h); P.cyl(0, -1.4, 0, r + 1, r + 1.4, 1.9, CC.stoneD, { seg: 14 }); P.solid(0, -1.4, 0, r * 1.7, 1.9, r * 1.7); P.cyl(0, .46, 0, r, r, .08, 0x55b0a8, { seg: 14, glow: .95 }); P.cyl(0, .5, 0, r * .55, r * .55, .06, 0x8fdccc, { seg: 14, glow: 1 }); for (let i = 0; i < 3; i++) P.sph(Math.cos(i * 2 + u) * (r + .6), .5, Math.sin(i * 2 + u) * (r + .6), 1.3, .9, 1.1, CC.stone); }
  // The grotto: a dry cleft above the springs where sound carries.
  { const u = 412, v = 200, h = g(u, v), P = frame(u, v, h, 3); for (const s of [-1, 1]) { P.taper(s * 4.4, -1, -1.4, 4.6, 7.4, 9, .5, .8, 0x5d5b57); P.solid(s * 4.6, -1, -1.4, 3.8, 7, 8); } P.taper(0, 4.2, -1.8, 9.6, 3.2, 9, .7, .8, 0x6d6a64); P.solid(0, 4.6, -1.8, 9, 2.6, 8); P.taper(0, -1, -6.6, 9, 7, 3, .8, .6, 0x55534f); P.solid(0, -1, -6.6, 9, 6, 2.6); for (let i = 0; i < 5; i++) P.cyl(-2 + i, 3.1 + (i % 2) * .5, -3 - (i % 3), .26, .03, 1.5, 0x7a766d, { seg: 5 }); P.cyl(0, .02, -3.4, 1.7, 1.7, .08, 0x6fd0bd, { seg: 12, glow: 1.2 }); }
  for (const u of [342, 351]) bench(frame(u, 136, g(u, 136)), 0, 0, 2.6); for (const [u, v] of [[336, 138], [358, 138], [376, 140], [318, 160]]) post(frame(u, v, g(u, v)), 0, 0, 3.6); pad(T, 302, 116, g(302, 116), 10);
}
function growers(T) {
  const { hall, house, frame, barrel, table, bench, shelf, post, crate, K, lantern } = T, y = 14;
  { const F = hall(-140, 130, y, 2, { w: 17, d: 13, h: 4.6, upper: 1.2, wall: CC.ochre, shutter: CC.green, door: [0, 3] }); for (let i = 0; i < 5; i++) { barrel(F, -6 + i * 1.5, -5, 1.4); if (i < 4) F.cyl(-5.2 + i * 1.5, 1.34, -5, .5, .5, 1.3, CC.timberL, { seg: 9 }); } F.box(4.6, 0, -3, 3.4, .8, 3.4, CC.stone, true); F.cyl(4.6, .8, -3, .16, .16, 2.8, CC.timber, { seg: 8 }); F.cyl(4.6, 1.2, -3, 1.3, 1.3, .3, CC.timberL, { seg: 12 }); F.box(4.6, 2.4, -3, 4, .2, .2, CC.timber); table(F, -4.4, 1.6, 2.6, 1.2); shelf(F, -7.8, 1.6, 4, 2.4, 1); lantern(F, 0, 3.1, 0); }
  let n = 5; for (const [u, v, dir, w] of [[-96, 88, 0, 12], [-76, 114, 3, 11], [-112, 158, 2, 12]]) house(u, v, g(u, v), dir, { w, d: 10, floors: 2, wall: WALLS[n++ % 8], shutter: SHUT[n % 5] });
  { const F = frame(-104, 136, g(-104, 136)); for (const a of [-3.4, 3.4]) for (const b of [-2.4, 2.4]) F.cyl(a, 0, b, .12, .15, 3, CC.timberL, { seg: 6, solid: true }); for (let i = 0; i < 8; i++) F.box(-3.6 + i * 1.03, 3, 0, .14, .14, 6, CC.timber); for (let i = 0; i < 9; i++) F.sph(-3.4 + i * .85, 3.2, (i % 3 - 1) * 1.6, 1.7, .6, 1.7, i % 2 ? CC.leaf : CC.green); table(F, 0, .9, 4, 1.1); bench(F, 0, 2.1, 3.4); for (let i = 0; i < 3; i++) F.cyl(-1.2 + i * 1.2, .86, .9, .16, .2, .5, [CC.red, CC.ochre, CC.bloom][i], { seg: 8 }); }
  // A shared well and the cooperative's cart.
  { const F = frame(-130, 100, g(-130, 100)); F.cyl(0, 0, 0, 1.3, 1.4, 1, CC.stone, { seg: 12, solid: true }); for (const s of [-1, 1]) F.cyl(s * 1.2, 0, 0, .1, .1, 2.8, CC.timber, { seg: 6 }); F.gable(0, 2.7, 0, 3.4, 1, 2.4, CC.slate); const Q = frame(-150, 112, g(-150, 112)); Q.box(0, .7, 0, 2, .7, 3.4, CC.timberL, true); for (const s of [-1, 1]) Q.cyl(s * 1.15, .1, .4, .62, .62, .14, CC.timber, { rz: Math.PI / 2, seg: 12 }); for (let i = 0; i < 3; i++) barrel(frame(-150, 111 + i, g(-150, 111) + .9), 0, 0, .7); }
  post(frame(-122, 104, g(-122, 104)), 0, 0, 3.6); post(frame(-88, 128, g(-88, 128)), 0, 0, 3.6);
}
function fell(T) {
  const { K, frame, hall, shelf, table, bed, stove, lantern, bench, post, crate, rug } = T, y = 142;
  { const F = frame(167, -193, y), r = 5; F.cyl(0, -1, 0, r * .82, r * 1.12, 21, CC.lime, { seg: 16 }); F.solid(0, -1, 0, r * 1.9, 21, r * 1.9); for (const h of [6, 12]) F.cyl(0, h, 0, r * (1.02 - h * .012), r * (1.04 - h * .012), .5, CC.red, { seg: 16 }); F.box(0, 0, r + .1, 1.6, 2.6, .5, CC.timber); F.cyl(0, 20, 0, r * 1.2, r * .9, .8, CC.iron, { seg: 16 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; F.box(Math.cos(a) * r * 1.12, 20.8, Math.sin(a) * r * 1.12, .1, 1.1, .1, CC.iron); } F.cyl(0, 20.8, 0, 2.7, 2.7, 4.4, CC.lamp, { seg: 12, glow: 2.1 }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; F.box(Math.cos(a) * 2.9, 20.8, Math.sin(a) * 2.9, .18, 4.5, .18, CC.iron); } F.cyl(0, 25.2, 0, .3, 3.9, 2.6, CC.copper, { seg: 14 }); F.cyl(0, 27.8, 0, .05, .16, 3.4, CC.brass, { seg: 6 }); }
  { const F = hall(145, -196, y, 0, { w: 13, d: 9, h: 3.6, upper: .4, wall: CC.stone, shutter: CC.blue }); bed(F, 4.9, -2.6); stove(F, 0, -3.5); shelf(F, -5.7, 0, 4, 2.2, 1); table(F, 3.6, 1.8, 2, 1); rug(F, 0, .6, 4, 3); lantern(F, 0, 2.6, .5); F.glow(-2.6, 1.2, -4.02, 1.6, 1.2, .06, CC.glass, 1.3); }
  // The watching glass on its plinth, a wind vane and a low wall round the drop.
  { const F = frame(161.5, -178, y); F.cyl(0, 0, 0, .9, 1.1, .8, CC.stone, { seg: 10, solid: true }); F.cyl(0, .8, 0, .16, .22, .9, CC.brass, { seg: 8 }); F.cyl(.2, 1.55, .5, .16, .26, 2.6, CC.brass, { rx: 1.25, seg: 10 }); }
  for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, u = 150 + Math.cos(a) * 25.5, v = -178 + Math.sin(a) * 25.5; if (isleRoad(u, v) < 8.4) continue; const F = frame(u, v, y); F.box(0, -1.4, 0, 1.4, 2.4, 1.4, CC.stoneD, true); F.box(0, 1, 0, 1.6, .2, 1.6, CC.lime); const b = a + Math.PI / 20, P = frame(150 + Math.cos(b) * 25.3, -178 + Math.sin(b) * 25.3, y); if (isleRoad(150 + Math.cos(b) * 25.3, -178 + Math.sin(b) * 25.3) > 8) K.box(C[0] + 150 + Math.cos(b) * 25.3, y - .3, C[1] - 178 + Math.sin(b) * 25.3, 6.6, 1.8, .7, CC.stone, { ry: -b + Math.PI / 2, flat: true }); }
  pad(T, 143, -168.5, y, 7.5); bench(frame(152, -157, y), 0, 0, 2.6); post(frame(156, -186, y), 0, 0, 3.4);
}
function ruins(T) {
  const { K, frame, wall, crate, barrel, skiff } = T, y = -12, D = 0x77736a, M = 0x5f6a52, R = rng(88);
  const broken = (u, v, w, h, dir) => { const F = frame(u, v, y, dir); let a = -w / 2; while (a < w / 2) { const s = 1.4 + R() * 1.5, t = h * (.35 + .65 * R()); F.box(a + s / 2, -.6, 0, s + .05, t + .6, .9, R() < .3 ? M : D, true); if (R() < .5) F.box(a + s / 2, t, 0, s * .8, .3, 1, M); a += s; } };
  broken(518, -278, 16, 5, 0); broken(510, -271, 13, 4.4, 1); broken(526.5, -272, 11, 6, 1); broken(534, -248, 12, 3, 0); broken(546, -242, 10, 3.4, 1);
  for (let i = 0; i < 6; i++) { const F = frame(520 + i * 5.4, -262 + (i % 2) * 7, y), h = [5.6, 2.2, 6.4, 1.4, 5.2, 3][i]; F.cyl(0, 0, 0, .55, .7, h, D, { seg: 9, solid: true }); F.box(0, -.1, 0, 1.9, .35, 1.9, M); if (h > 5) F.box(0, h, 0, 1.8, .5, 1.8, D); }
  { const F = frame(531, -262, y); F.box(0, 5.9, 0, 12, .7, 1, D, false, { rz: .05, flat: true }); F.box(5, 0, 4, 5, .8, 1.1, D, true, { ry: 0, flat: true }); }
  // The stone the names were cut out of, and a pilot who lost his head.
  { const F = frame(508, -290, y, 0); F.box(0, 0, 0, 3.6, 4, .8, 0x8d897e, true); F.taper(0, 4, 0, 3.6, .8, .8, .4, 1, 0x8d897e); for (let i = 0; i < 9; i++) F.box((i % 2 - .5) * .3, .7 + i * .34, .42, 2.4 - (i % 3) * .4, .16, .06, 0x5a574f); F.box(0, -.1, 1, 4.4, .3, 1.4, M); }
  { const F = frame(540, -290, y, 0); F.box(0, 0, 0, 2.4, 1.7, 2.4, D, true); F.cyl(0, 1.7, 0, .5, .75, 2.4, D, { seg: 8 }); F.box(0, 3.4, 0, 1.9, .5, .6, D); F.box(.9, 2.2, .5, .3, 1.6, .3, D, false, { rx: -.6, flat: true }); F.sph(1.9, .4, 1.6, .8, .9, .8, D); }
  // What is left of the quay: fallen blocks, a slumped jetty and the hull of the last skiff.
  for (let i = 0; i < 16; i++) { const a = R() * 6.28, u = 548 + Math.cos(a) * (8 + R() * 14), v = -268 + Math.sin(a) * (8 + R() * 16); if (isleRoad(u, v) < 6 || Math.hypot(u - 556, v + 252) < 5 || Math.hypot(u - 553, v + 256) < 4) continue; const s = .8 + R() * 1.4, F = frame(u, v, g(u, v)); F.box(0, -.3, 0, s * 1.6, s, s, R() < .4 ? M : D, true, { ry: R() * 2, flat: true }); }
  { const F = frame(572, -272, g(568, -272) + .2, 1); for (let i = 0; i < 6; i++) { F.box(0, -.3 - i * .35, i * 2.2, 3.4, .22, 1.9, CC.timber, false, { rz: (i % 3 - 1) * .1, flat: true }); for (const s of [-1, 1]) F.cyl(s * 1.7, -5, i * 2.2, .16, .16, 5.4 - i * .4, CC.timber, { seg: 5 }); } }
  crate(frame(536, -252, y), 0, 0, 1); barrel(frame(537.4, -251, y), 0, 0, .9);
}
function mole(T) {
  const { K, frame, wall, lantern, bench, skiff } = T, [[u0, v0, y0], [u1, v1, y1]] = MOLE, L = Math.hypot(u1 - u0, v1 - v0), du = (u1 - u0) / L, dv = (v1 - v0) / L, ry = Math.atan2(du, dv), P = Math.atan2(y0 - y1, L), at = (s, o) => [C[0] + u0 + du * s - dv * o, C[1] + v0 + dv * s + du * o], Y = s => y0 + (y1 - y0) * s / L, w = MOLE_HALF;
  const N = 26; for (let i = 0; i < N; i++) { const s = (i + .5) * L / N, y = Y(s), len = L / N + .05, bed = Math.min(-18, SEA - 9), c = i % 2 ? CC.stone : 0x918b7e;
    { const [x, z] = at(s, 0); K.box(x, y - .55, z, w * 2 + .5, 1.1, len, c, { ry, rx: P, flat: true }); K.box(x, y + .03, z, w * 2 - 2.2, .06, len, CC.cobble, { ry, rx: P, flat: true }); }
    for (const e of [-1, 1]) { const [x, z] = at(s, e * (w + .15)); K.box(x, y + .55, z, .55, 1.1, len, CC.lime, { ry, rx: P, flat: true }); K.box(x, y + 1.12, z, .75, .16, len, CC.stone, { ry, rx: P, flat: true }); const [p, q] = at(s, e * (w - .6)); K.box(p, (y + bed) / 2 - 1, q, 1.2, y - bed - 1.2, 3.4, CC.stoneD, { ry, flat: true }); K.tor(p, y - 6.4, q, 5.4, .8, c, { ry: ry + Math.PI / 2, arc: Math.PI, seg: 10, rs: 4, flat: true }); }
    { const [x, z] = at(s, 0); K.box(x, (y + bed) / 2 - 2, z, w * 1.6, y - bed - 3, len * .3, CC.stoneD, { ry, flat: true }); }
    if (i % 3 === 1) for (const e of [-1, 1]) { const [x, z] = at(s, e * (w + .15)); K.box(x, y + 2.4, z, .22, 2.6, .22, CC.iron, { ry, flat: true }); K.box(x, y + 3.9, z, .5, .7, .5, CC.lamp, { ry, glow: 1.9 }); K.box(x, y + 4.3, z, .7, .12, .7, CC.iron, { ry, flat: true }); } }
  // Parapets are solid in short lengths, so a slanting wall still holds an axis-aligned visitor.
  for (let s = 3; s < L - 13; s += 1.1) for (const e of [-1, 1]) { const [x, z] = at(s, e * (w + .3)), y = Y(s); T.boxes.push({ x0: x - .55, x1: x + .55, y0: y - 2, y1: y + 1.15, z0: z - .55, z1: z + .55 }); }
  // Halfway shelter, landfall gate and the arrivals bell.
  { const s = L * .52, [x, z] = at(s, w + 5.4), y = Y(s), F = frame(x - C[0], z - C[1], y); K.cyl(x, (y - 30) / 2, z, 6, 7.5, y + 30, CC.stoneD, { seg: 14, flat: true }); F.cyl(0, 0, 0, 1.6, 2.2, 8, CC.lime, { seg: 12 }); F.solid(0, -2, 0, 3.6, 10, 3.6); F.cyl(0, 8, 0, 1.2, 1.2, 1.8, CC.lamp, { seg: 10, glow: 2 }); F.cyl(0, 9.8, 0, .1, 2, 1.4, CC.slate, { seg: 12 }); }
  for (const e of [-1, 1]) { const [x, z] = at(L - 2, e * (w + 1.2)), F = frame(x - C[0], z - C[1], y1); F.box(0, -2, 0, 3, 10, 3, CC.stone, true); F.taper(0, 8, 0, 3.6, 2.6, 3.6, .1, .1, CC.slate); lantern(F, 0, 5.6, 1.8, 1.3); }
  { const [x, z] = at(L - 2, 0); K.box(x, y1 + 7.4, z, w * 2 + 3, 1.2, 1.6, CC.stone, { ry, flat: true }); K.box(x, y1 + 8.6, z, 3.4, 1.8, 1.2, CC.lime, { ry, flat: true }); K.cyl(x, y1 + 6.2, z, .3, .7, 1, CC.brass, { seg: 10, flat: true }); }
  { const F = frame(-486, -266, -12, 0); for (const s of [-1, 1]) F.cyl(s * 1.1, 0, 0, .1, .14, 2.8, CC.timber, { seg: 6, solid: true }); F.gable(0, 2.8, 0, 3.2, .8, 1.6, CC.slate); F.cyl(0, 1.7, 0, .18, .55, .8, CC.brass, { seg: 10 }); }
  // The wreck on the west strand.
  { const F = frame(-513, 309, g(-513, 309), 1); F.box(0, -.4, 0, 3.4, 1.5, 11, CC.timber, true, { rz: .34, ry: .3, flat: true }); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) F.box(s * 1.9 + .6, .5, -4.6 + i * 1.5, .16, 2.2, .18, CC.timberL, false, { rz: -s * .5, flat: true }); F.cyl(2, 0, 2, .12, .16, 7, CC.timberL, { rz: 1.2, seg: 6 }); T.crate(frame(-506, 300, g(-506, 300)), 0, 0, .8); T.barrel(frame(-503, 311, g(-503, 311)), 0, 0, .9); }
}

// ---------------------------------------------------------------- planting: instanced, clear of roads, buildings and level sites
function plants(boxes) {
  const R = rng(20417), out = { tree: [], pine: [], tuft: [], rock: [], vine: [] }, free = (u, v, pad) => { if (shoreRatio(u, v) > .97 || inTown(u, v, 9) || isleRoad(u, v) < pad) return false; const x = C[0] + u, z = C[1] + v; return !boxes.some(b => x > b.x0 - 2.5 && x < b.x1 + 2.5 && z > b.z0 - 2.5 && z < b.z1 + 2.5); }, site = (u, v, k = 1) => FLATS.some(f => Math.hypot(u - f.u, v - f.v) < f.r * k);
  for (const [cu, cv, r, n, kind] of [[-160, 205, 70, 34, 'tree'], [-330, 215, 80, 30, 'tree'], [-20, 400, 70, 18, 'tree'], [190, 330, 60, 24, 'tree'], [250, 275, 60, 18, 'tree'], [450, 190, 80, 26, 'tree'], [40, 130, 90, 30, 'tree'], [160, 120, 70, 22, 'pine'], [260, 20, 70, 26, 'pine'], [-120, -190, 90, 36, 'pine'], [-300, -190, 80, 30, 'pine'], [40, -300, 90, 26, 'pine'], [300, -330, 80, 18, 'pine'], [560, -60, 70, 18, 'tree'], [-420, 200, 60, 14, 'tree'], [-200, -40, 50, 12, 'pine']]) for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r, u = cu + Math.cos(a) * d, v = cv + Math.sin(a) * d, y = g(u, v); if (y > 96 || y < -13 || !free(u, v, kind === 'pine' ? 9 : 10) || site(u, v)) continue; out[kind].push([u, y - .2, v, .75 + R() * .7, R() * .8 - .4]); }
  for (const [s, v] of [[-1, 222], [1, 222], [-1, 250], [1, 250]]) { const u = 60 + s * 36; if (free(u, v, 5)) out.tree.push([u, 4, v, 1.1, 0]); }
  for (let i = 0; i < 1500; i++) { const u = -620 + R() * 1240, v = -430 + R() * 860, y = g(u, v); if (y == null || y < -15 || y > 132 || !free(u, v, 8) || site(u, v, .9)) continue; const moor = y > 26 + 14 * R(); if (!moor && R() < .55) continue; out.tuft.push([u, y - .05, v, moor ? 1 + R() * .9 : .7 + R() * .5, R() * 6, moor ? 1 : 0]); }
  for (let i = 0; i < 420; i++) { const u = -640 + R() * 1280, v = -450 + R() * 900, y = g(u, v); if (y == null || !free(u, v, 9) || site(u, v)) continue; const steep = Math.abs(g(u + 3, v) - g(u - 3, v)) + Math.abs(g(u, v + 3) - g(u, v - 3)); if (steep < 2.4 && R() < .82) continue; out.rock.push([u, y, v, .8 + R() * 2.4, R() * 6]); }
  for (const [u0, v0, rows, len, du, dv] of [[-214, 128, 11, 46, 0, 5.2], [-74, 78, 7, 44, 0, -5.2], [-60, 116, 6, 40, 0, 5.2]]) for (let r = 0; r < rows; r++) for (let k = 0; k < len; k += 2.6) { const u = u0 + k + r * du, v = v0 + r * dv; if (!free(u, v, 8)) continue; out.vine.push([u, g(u, v), v, 1, 0]); }
  return out;
}
// ---------------------------------------------------------------- mounting
const STAGES = [['ground', () => null], ['mole', mole], ['terraces', terraces], ['harbour', harbour], ['lower', lowerTown], ['square', square], ['estate', estate], ['baths', baths], ['growers', growers], ['fell', fell], ['ruins', ruins], ['plants', () => null]];
const DRAWS = { terraces: 'low', harbour: 'low', lower: 'low', square: 'high', mole: 'low', estate: 'estate', baths: 'east', ruins: 'east', growers: 'high', fell: 'fell' };
export function createCorrowmereScene(root) {
  const group = new THREE.Group(); group.name = 'Corrowmere'; root.add(group);
  let far = null, detail = null, stage = -1, boxes = [], cells = new Map(), kits = null, stone = null, flames = null, lit = 0, night = 0, greens = [], nat = null, meadow = null;
  const CELL = 48, index = () => { cells = new Map(); for (const b of boxes) for (let i = Math.floor(b.x0 / CELL); i <= Math.floor(b.x1 / CELL); i++) for (let j = Math.floor(b.z0 / CELL); j <= Math.floor(b.z1 / CELL); j++) { const k = i * 4096 + j; let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(b); } };
  function skyline() {
    far = new THREE.Group(); const m = buildIsleGround(true), K = new Kit(); far.add(m); const at = (u, v, y, w, h, d, c, r = CC.slate) => { K.box(C[0] + u, y + h / 2, C[1] + v, w, h, d, c, flat); K.taper(C[0] + u, y + h + 1.6, C[1] + v, w + 1, 3.2, d + 1, .04, 1, r, flat); };
    for (let i = 0; i < 9; i++) { at(-415, -80 + i * 22, -12.5, 12, 8, 18, WALLS[i % 8]); at(-369, -76 + i * 21, -6, 12, 9, 17, WALLS[(i + 3) % 8]); } at(-266, 16, 1, 22, 9, 30, CC.lime); K.taper(C[0] - 266, 18, C[1] + 16, 4, 12, 4, .1, .1, CC.slate, flat); at(-296, -68, 1, 26, 7, 17, CC.lime); at(-300, 97, 1, 24, 10, 15, CC.rose); at(60, 317, 4, 72, 11, 22, CC.cream); at(363, 160, 10, 40, 8, 26, CC.lime);
    K.cyl(C[0] + 167, 152, C[1] - 193, 4, 5.4, 22, CC.lime, { seg: 8, flat: true }); K.cyl(C[0] + 167, 165, C[1] - 193, 2.8, 2.8, 4.4, CC.lamp, { seg: 8, glow: 2.1 }); K.cyl(C[0] + 167, 169, C[1] - 193, .3, 4, 3, CC.copper, { seg: 8, flat: true });
    const [[u0, v0, y0], [u1, v1, y1]] = MOLE, L = Math.hypot(u1 - u0, v1 - v0); K.box(C[0] + (u0 + u1) / 2, (y0 + y1) / 2 - 1.4, C[1] + (v0 + v1) / 2, 15.4, 3, L, CC.stone, { ry: Math.atan2(u1 - u0, v1 - v0), rx: Math.atan2(y0 - y1, L), flat: true });
    far.add(K.build({ compact: true, cast: false })); far.traverse(o => { o.castShadow = false; }); group.add(far);
  }
  function ribbons() {
    const K = new Kit(); for (const [run, w, c] of [...ISLE_GRADES.map(r => [r, 5, CC.cobble]), [TRAIL, 1.1, 0x8f8772]]) { const pts = []; for (let i = 0; i < run.length; i++) pts.push([C[0] + run[i][0], run[i][2] + .1, C[1] + run[i][1]]); const { positions, indices } = roadMeshBuffers(roadPlan(pts, { halfWidth: w, maxStep: 5, maxGrade: 1, miterLimit: 3 })), b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(positions, 3)); b.setIndex(new THREE.BufferAttribute(indices, 1)); K.add(b, c, 0, 0, 0, 1, 1, 1, flat); b.dispose(); }
    return K;
  }
  function step() {
    const [name, build] = STAGES[++stage];
    if (name === 'ground') { detail = new THREE.Group(); detail.visible = false; group.add(detail); kits = {}; boxes = []; greens = []; stone ??= isleMaterial(); detail.add(buildIsleGround()); const r = ribbons().build({ compact: true, cast: false, mat: stone }); detail.add(r); return; }
    if (name === 'plants') {
      const sets = plants(boxes), put = (family, name, [u, y, v, z, a], k = 1) => greens.push([family, name, C[0] + u, y, C[1] + v, z * k, a, (Math.abs(u) * 7 + Math.abs(v)) % 10 / 10]);
      for (const k of ['tree', 'pine']) for (const p of sets[k]) { const [u, y, v] = p; put('tree', k === 'tree' ? 'windoak' : 'windfir', p); boxes.push({ x0: C[0] + u - .35, x1: C[0] + u + .35, y0: y, y1: y + 3, z0: C[1] + v - .35, z1: C[1] + v + .35 }); }
      for (const p of sets.tuft) put(p[5] ? 'shrub' : 'cover', p[5] ? 'heather' : 'pasture', p, p[5] ? .8 : 1.5);
      for (const [i, p] of sets.rock.entries()) { const [u, y, v, z] = p; put('rock', i % 4 ? 'rivered' : 'mossStones', p); if (z > 1.3) boxes.push({ x0: C[0] + u - z * .75, x1: C[0] + u + z * .75, y0: y - 1, y1: y + z * .7, z0: C[1] + v - z * .6, z1: C[1] + v + z * .6 }); }
      for (const p of sets.vine) put('shrub', 'vinerow', p);
      // Trees and garden planting are one batched natural set: near ones leafed, far ones a few faces.
      nat = createNaturalSet('habes', { quality: G.quality ?? 2, seed: 43, shadow: true, far: 950 }); for (const g of greens) nat.add(...g); greens = []; detail.add(nat.group);
      // Shore lamps: standing posts in the kits, flames here so one matrix turns a lamp on.
      const K = new Kit(); for (const l of LAMPS) { const [u, v] = l.at, y = g(u, v); K.cyl(C[0] + u, y + .5, C[1] + v, 1.1, 1.3, 1, CC.stone, { seg: 10, flat: true }); K.cyl(C[0] + u, y + 3.6, C[1] + v, .2, .34, 5.4, CC.iron, { seg: 8, flat: true }); K.cyl(C[0] + u, y + 6.4, C[1] + v, .9, .6, .3, CC.brass, { seg: 10, flat: true }); for (let i = 0; i < 4; i++) K.box(C[0] + u + Math.cos(i * Math.PI / 2 + .8) * .74, y + 7.3, C[1] + v + Math.sin(i * Math.PI / 2 + .8) * .74, .1, 1.7, .1, CC.iron, flat); K.cyl(C[0] + u, y + 8.4, C[1] + v, .1, 1.2, .8, CC.copper, { seg: 10, flat: true }); boxes.push({ x0: C[0] + u - .9, x1: C[0] + u + .9, y0: y, y1: y + 8, z0: C[1] + v - .9, z1: C[1] + v + .9 }); }
      detail.add(K.build({ compact: true, cast: false, mat: stone })); const f = new THREE.InstancedMesh(new THREE.CylinderGeometry(.5, .58, 1.5, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd27a).multiplyScalar(2.2), toneMapped: true }), LAMPS.length); f.name = 'shore lamps'; detail.add(f); flames = f; paintFlames();
      const built = []; for (const [, T] of Object.entries(kits)) { const m = T.K.build({ compact: true, cast: true, mat: stone }); detail.add(m); built.push(...m.children); } kits = null;
      const solid = boxLookup(boxes), paved = pavedMask(built, isleHeight, 760, ...C);
      meadow = createMeadow('habes', { quality: G.quality ?? 2, seed: 89, ground: (x, z) => isleHeight(x, z) ?? SEA, mix: [['cover', 'pasture', 9, 1.1], ['cover', 'clover', .7, .55], ['plant', 'irisbed', .22, .55], ['plant', 'skyflax', .2, .55]],
        allow: (x, z) => { const u = x - C[0], v = z - C[1], y = isleHeight(x, z); if (y == null || y < SEA + 5 || y > 110 || shoreRatio(u, v) > 1 || inTown(u, v, 1) || isleRoad(u, v) < 6.5 || paved(x, z) || solid(x, z)) return 0; return FLATS.some(f => f.id === 'estate' && Math.hypot(u - f.u, v - f.v) < f.r) ? .12 : .85; } });
      detail.add(meadow.group);
      index(); detail.visible = true; far.visible = false; return;
    }
    const slot = DRAWS[name], T = kits[slot] ??= isleKit(boxes); T.boxes = boxes; T.greens = greens; build(T);
  }
  function paintFlames() { if (!flames) return; const M = new THREE.Matrix4(); LAMPS.forEach((l, i) => { const on = lit >> i & 1; M.makeScale(on || .0001, on || .0001, on || .0001); M.setPosition(C[0] + l.at[0], g(...l.at) + 7.3, C[1] + l.at[1]); flames.setMatrixAt(i, M); }); flames.instanceMatrix.needsUpdate = true; flames.computeBoundingSphere(); }
  const drop = o => { o?.removeFromParent(); o?.traverse(m => { m.geometry?.dispose(); if (m.isInstancedMesh) m.dispose(); }); };
  function release() { if (stage < 0) return; nat?.dispose(); meadow?.dispose(); nat = meadow = null; greens = []; drop(detail); if (flames) flames.material.dispose(); detail = flames = kits = null; boxes = []; cells = new Map(); stage = -1; if (far) far.visible = true; }
  skyline();
  return {
    group, get ready() { return stage === STAGES.length - 1; }, get stage() { return stage; }, boxes: () => boxes,
    // Finish everything now: used when a visitor is placed on the isle rather than walking up to it.
    complete() { while (stage < STAGES.length - 1) step(); },
    update(x, z) { const d = Math.hypot(x - C[0], z - C[1]); if (d < 700) this.complete(); else if (d < 1080 && !this.ready) step(); else if (d > 1260) release(); if (nat) { nat.setQuality(G.quality ?? 2); nat.update({ x, z }); meadow.setQuality(G.quality ?? 2); meadow.update(G.player?.pos ?? { x, z }); } },
    provide(x, z, r, out) { for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) for (const b of cells.get(i * 4096 + j) || []) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r && Math.max(Math.floor((x - r) / CELL), Math.floor(b.x0 / CELL)) === i && Math.max(Math.floor((z - r) / CELL), Math.floor(b.z0 / CELL)) === j) out.push(b); },
    light(mask) { if (mask !== lit) { lit = mask; paintFlames(); } },
    dispose() { release(); drop(far); far?.children[0].material.dispose(); stone?.dispose(); group.removeFromParent(); },
  };
}
