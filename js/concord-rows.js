// The Concord Rows: five inhabited neighborhoods along the Concord Road, so Halden and the Dominion Quarter are
// joined by streets and not by an empty bridge. The road's own alignment, grade and collision are unchanged; it is
// widened into the clear gap between the city's towers and built up on both sides.
// Everything (deck width, solids, walk graph, map, directions) is derived from the one plan in this file.
import { G, Kit, V3, THREE, rng, hash2 } from './core.js';
import { roots, addProvider } from './world.js';
import { populate } from './crowd.js';
import { registerMerchant } from './merchants.js';
import { acquireAsset, assetManifest } from './asset-library.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { urbanMaterial, signMesh, SURF } from './urban.js';
import { createNaturalSet } from './natural-scatter.js';

// ---------------------------------------------------------------- the plan
const WEST = -1280, EAST = 87, TOP = 104;               // the Concord Road's east-west leg (metro-plan.js METRO_ROADS)
export const ROWS = { x0: -1234, x1: 16, half: 42, lane: 5, walk: 13, back: 27, taper: 18 };
export const rowY = x => TOP * (EAST - x) / (EAST - WEST);
const SLOPE = Math.atan(TOP / (EAST - WEST));
const ROOF = 117;                                       // city air traffic crosses above at 127
export const NEIGHBORHOODS = [
  { id: 'rows-tally', name: 'Tally Foot', cx: -109, seed: 4111, folk: 26, wall: [0x8d7a62, 0x75685a, 0x94836c], trim: 0x4a4038, neon: 0xffb35c, blurb: 'The bottom of the Concord Road. Halden people buy breakfast here before the climb.' },
  { id: 'rows-kettle', name: 'Kettle Row', cx: -359, seed: 4127, folk: 28, wall: [0x9a5f4a, 0x7d5247, 0xa8785a], trim: 0x3b2c2a, neon: 0xff7a4c, blurb: 'Cooks, counters and one kettle that has not been cold in thirty years.' },
  { id: 'rows-rivet', name: 'Rivet Yards', cx: -609, seed: 4133, folk: 22, wall: [0x5f6d72, 0x6f7a78, 0x545f69], trim: 0x2b3338, neon: 0x7fd8ff, blurb: 'Open workshops. Anything with a motor stops here on the way up.' },
  { id: 'rows-lamp', name: 'Lampwright Row', cx: -859, seed: 4139, folk: 24, wall: [0x5d5a7a, 0x6c6488, 0x4d5470], trim: 0x2a2840, neon: 0xffd27a, blurb: 'Glassworkers and lamp makers. They light the road for free and are smug about it.' },
  { id: 'rows-paper', name: 'Paper Mile', cx: -1109, seed: 4153, folk: 24, wall: [0xa59f90, 0x8b8a86, 0xb4ab98], trim: 0x3d3f4a, neon: 0xb98cff, blurb: 'Copyists, form-fillers and advocates, one short climb from the ministries that need them.' },
];
// How each street is surfaced and what its shops are called. Names go on boards that face the walk.
const LOOK = {
  'rows-tally': { surface: { grime: .5, brick: [.62, .22], paving: 1.5, puddles: .25, panel: [2.2, 1.1, .35] }, signs: [['FIRST BELL BREAKFAST', '#ffb35c'], ['ROLLS BY THE DOZEN', '#ffe0a8'], ['BOOTS RESOLED', '#ff9a5c'], ['TALLY & SONS, WEIGHTS', '#ffd27a'], ['HOT PRESS LAUNDRY', '#9fe0d8'], ['STAMPS, STRING', '#f2e6c4']], plants: ['plane', 'marigold'], wall: SURF.masonry },
  'rows-kettle': { surface: { grime: .7, brick: [.5, .18], paving: 1.2, puddles: .35, moss: [0x3a2a22, .35] }, signs: [['SEVEN SPICE HOUSE', '#ff7a4c'], ['KNIVES GROUND', '#ffd0a0'], ['THE SMALL KETTLE', '#ffb07a'], ['PICKLES, ALL SORTS', '#b8e07a'], ['SOUP UNTIL LATE', '#ffd27a'], ['COPPER MENDED', '#ff9a6a']], plants: ['plane', 'geranium'], wall: SURF.masonry },
  'rows-rivet': { surface: { grime: 1, brick: [1.4, .7], paving: 2.6, puddles: .3, plate: .5, panel: [2.4, 1.6, .55] }, signs: [['GASKETS, ALL BORES', '#7fd8ff'], ['MOTORS REWOUND', '#9fe8ff'], ['BOLT LIBRARY', '#ffd27a'], ['HALF-PRICE HULLPLATE', '#7ff0d0'], ['WE FIX THAT', '#ffffff'], ['TYRES, TREADS', '#ffb35c']], plants: ['fir', 'paperbell'], wall: SURF.paint },
  'rows-lamp': { surface: { grime: .3, brick: [.8, .3], paving: 1.8, puddles: .3, gloss: .2 }, signs: [['GLOBES BLOWN DAILY', '#ffd27a'], ['WICKS & MANTLES', '#ffb0d0'], ['SHADES TO ORDER', '#b98cff'], ['ANNET, LAMPWRIGHT', '#ffe6b0'], ['NEON BENT HERE', '#7fd8ff'], ['COLD GLASS BAR', '#9fe8d8']], plants: ['thorn', 'paperbell'], wall: SURF.masonry },
  'rows-paper': { surface: { grime: .25, brick: [1.1, .42], paving: 2, puddles: .2, panel: [1.8, .9, .3] }, signs: [['FORMS FILLED', '#b98cff'], ['COPIES IN TRIPLICATE', '#f2e6c4'], ['ADVOCATE, 2ND FLOOR', '#c9b6ff'], ['INK BY THE PINT', '#9fc8ff'], ['SEALS RECUT', '#ffd27a'], ['APPEALS WRITTEN', '#ffb0a0']], plants: ['thorn', 'geranium'], wall: SURF.masonry },
};
const HALF = 125, PLAZA = 22;
const ALLEYS = [25, 59];                                // offsets from the plaza centre, mirrored
const HOUSES = [35, 49, 69, 83, 97, 111];               // house centres, 14 m each, mirrored
export const inRows = q => !!q && q.x >= ROWS.x0 - ROWS.taper && q.x <= ROWS.x1 + ROWS.taper && Math.abs(q.z) <= ROWS.half && Math.abs((q.y ?? rowY(q.x)) - rowY(q.x)) < 16;
export const rowsAt = x => NEIGHBORHOODS.find(n => Math.abs(x - n.cx) <= HALF) || null;
// Widened centreline for the Concord Road: same line, same grade, extra points and widths only.
export function rowsRoad(route) {
  if (route.from !== 'concord' || route.to !== 'halden') return null;
  const points = [], halfWidths = [], w = route.width / 2, add = (p, h) => { points.push(p); halfWidths.push(h); };
  for (const p of route.points) {
    add(p, w);
    if (p[0] === WEST && p[2] === 0) for (const [x, h] of [[ROWS.x0 - ROWS.taper, w], [ROWS.x0, ROWS.half], [ROWS.x1, ROWS.half], [ROWS.x1 + ROWS.taper, w]]) add([x, rowY(x), 0], h);
  }
  return { points, halfWidths };
}
export const rowsHalfWidth = x => x < ROWS.x0 ? ROWS.lane + (ROWS.half - ROWS.lane) * Math.max(0, 1 - (ROWS.x0 - x) / ROWS.taper) : x > ROWS.x1 ? ROWS.lane + (ROWS.half - ROWS.lane) * Math.max(0, 1 - (x - ROWS.x1) / ROWS.taper) : ROWS.half;

// ---------------------------------------------------------------- pieces: one list per neighborhood
const box = p => ({ x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y - p.h / 2, y1: p.y + p.h / 2, z0: p.z - p.d / 2, z1: p.z + p.d / 2 });
const jitter = (c, r) => { const k = .9 + r() * .2, f = s => Math.min(255, Math.round((c >> s & 255) * k)) << s; return f(16) | f(8) | f(0); };
function plan(n) {
  const r = rng(n.seed), L = LOOK[n.id], q = rng(n.seed + 977), pieces = [], models = [], lamps = [], signs = [], greens = [], at = (dx, z) => [n.cx + dx, rowY(n.cx + dx), z];
  const solid = (x, y, z, w, h, d, c, o = {}) => pieces.push({ x, y, z, w, h, d, c, solid: true, ...o });
  const deco = (x, y, z, w, h, d, c, glow = 0, o = {}) => pieces.push({ x, y, z, w, h, d, c, glow, ...o });
  const board = (x, y, z, yaw, w) => signs.push({ cell: Math.floor(q() * L.signs.length), x, y, z, yaw, w, h: w / 4 }), grow = (family, name, x, y, z, s = 1) => greens.push([family, name, x, y, z, s, q() * 6.28, q()]);
  const slope = (x0, x1, z, d, c, lift = .03) => { const x = (x0 + x1) / 2; deco(n.cx + x, rowY(n.cx + x) + lift, z, (x1 - x0) / Math.cos(SLOPE), .05, d, c, 0, { rz: -SLOPE, surf: SURF.paving }); };

  // paving: walks, plaza and the cross street at the neighborhood's edge
  for (const s of [-1, 1]) {
    slope(-HALF, HALF, s * 9, 8, 0x8b8980); slope(-HALF, HALF, s * 34.5, 15, 0x77756c);
    slope(-PLAZA, PLAZA, s * 27, 30, 0x9a9282, .06);
    slope(-HALF, HALF, s * 5.1, .3, 0xd9d2b8, .07);
  }
  // houses, stepped down the hill
  const bridgeY = rowY(n.cx + 35) + 9;
  for (const e of [-1, 1]) for (const s of [-1, 1]) for (const [i, off] of HOUSES.entries()) {
    const x = n.cx + e * off, y = rowY(x), terrace = e === 1 && i === 0;
    const h = terrace ? bridgeY - y : Math.min(ROOF - y, 8 + Math.floor(r() * 4) * 3), d = 14, z = s * (ROWS.walk + d / 2), face = s * ROWS.walk, c = jitter(n.wall[Math.floor(r() * 3)], r);
    solid(x, y + h / 2 - 6, z, 14, h + 12, d, c, { far: true, house: true, surf: L.wall });
    // roofline
    if (!terrace) {
      const kind = Math.floor(r() * 3);
      if (kind === 0) deco(x, y + h + .9, z, 13.6, 1.8, 13.6, n.trim, 0, { taper: [.7, .7], far: true });
      else { deco(x, y + h + .3, z, 14.3, .6, 14.3, n.trim, 0, { far: true }); if (kind === 1) deco(x + 3, y + h + 1.9, z + s * 2, 3, 2.6, 3, 0x5b5750, 0, { cyl: 1.6 }); else deco(x - 3, y + h + 1.2, z, 4, 1.3, 3, 0x58606a); }
    } else {
      // roof garden reached by the footbridge: rails on three sides, open where the bridge lands
      for (const [rx, rz, rw, rd] of [[6.85, 0, .3, 14], [0, s * 6.85, 14, .3], [0, -s * 6.85, 14, .3]]) solid(x + rx, y + h + .55, z + rz, rw, 1.1, rd, n.trim);
      for (const gx of [-2, 3]) { solid(x + gx, y + h + .35, z + s * 5, 3.4, .7, 1.4, 0x6a5a48); grow('shrub', 'box', x + gx - .7, y + h + .7, z + s * 5); grow('shrub', 'box', x + gx + .7, y + h + .7, z + s * 5); }
      solid(x + 2, y + h + .45, z - s * 2, 1.4, .9, 1.4, 0x7a6a55); lamps.push([x - 4, y + h + 2.6, z, n.neon]);
      deco(x - 4, y + h + 1.3, z + s * 3, .14, 2.6, .14, n.trim); deco(x - 4, y + h + 2.6, z + s * 3, .5, .5, .5, n.neon, 1.6);
    }
    // street face: shopfront, storey windows, awning, sign
    const shop = r() < .7, glow = r() < .75, warm = r() < .6 ? 0xffd9a0 : 0xbfe4ff;
    deco(x - 2.4, y + 1.75, face - s * .06, 7.2, 2.5, .12, shop ? warm : 0x2c3338, shop && glow ? .85 : 0);
    deco(x + 4.2, y + 1.35, face - s * .06, 1.9, 2.7, .14, n.trim);
    for (let k = -2; k <= 1; k++) deco(x - .6 + k * 1.8, y + 1.75, face - s * .1, .12, 2.5, .1, n.trim);
    deco(x, y + 3.55, face - s * .95, 12.6, .16, 1.9, r() < .5 ? n.trim : jitter(n.neon, r), 0, { rx: s * .16 });
    { const bx = x - 1 + r() * 2; r(); deco(x, y + 4.3, face - s * .1, 9.5, 1, .16, 0x1c1a22); if (shop) board(bx, y + 4.3, face - s * .2, s > 0 ? Math.PI : 0, 4); else deco(bx, y + 4.3, face - s * .2, 2.4, .08, .05, n.neon, 1); }
    for (let f = 6; f < h - 1; f += 3) {
      const lit = r();
      for (let k = -2; k <= 2; k++) deco(x + k * 2.6, y + f, face - s * .05, 1.4, 1.6, .1, (lit * 97 + k * 31 + f * 7) % 10 < 4 ? warm : 0x27313a, (lit * 97 + k * 31 + f * 7) % 10 < 4 ? .7 : 0);
      if (r() < .4) { deco(x - 2.6, y + f - 1.05, face - s * .6, 5.4, .14, 1.2, n.trim); deco(x - 2.6, y + f - .5, face - s * 1.15, 5.4, 1, .08, 0x3a4147); }
    }
    if (r() < .5) deco(x + 6.4, y + Math.min(h - 2.4, 7), face - s * .7, .3, 4.2, 1.1, n.neon, 1.1);
    // the back of the house, seen from the garden walk and from the air
    for (let f = 3; f < h - 1; f += 3) deco(x, y + f, z + s * (d / 2 + .05), 9, 1.1, .1, r() < .5 ? 0xe2b577 : 0x2a333b, r() < .5 ? .5 : 0);
    // open end walls (towards the plaza, an alley or the cross street) get windows and a painted panel
    const open = i === 0 || i === 2 ? -e : i === 1 || i === 5 ? e : 0;
    if (open) {
      const wx = x + open * 7.05;
      for (let f = 3; f < h - 1; f += 3) for (const wz of [-4, 0, 4]) { const lit = r() < .4; deco(wx, y + f + .4, z + wz, .1, 1.5, 1.5, lit ? warm : 0x27313a, lit ? .7 : 0); }
      if (r() < .6) board(wx + open * .09, y + Math.min(h * .55, 6), z - s * 2, open * Math.PI / 2, 7);
      deco(wx + open * .3, y + h - .6, z, .6, .3, 13, n.trim);
    }
    // lit undercroft windows on the supporting mass, so the row reads as a city block from below
    deco(x, y - 5, face - s * .1, 9, 1, .1, 0xd9a25e, .5, { far: true }); deco(x, y - 8.5, z + s * (d / 2 + .1), 11, .8, .1, 0x7fa8c0, .4, { far: true });
  }
  // deep supports under the plazas
  for (const s of [-1, 1]) { const [x, y, z] = at(0, s * 26); solid(x, y - 7.2, z, 30, 13, 20, 0x3f474d, { far: true }); solid(x, y - 20, z, 12, 13, 10, 0x363d43, { far: true }); }
  // the footbridge over the street, with a lift at each side
  const bx = n.cx + 25, by = bridgeY;
  solid(bx, by - .2, 0, 6, .4, 54, 0x5a5f66, { far: true });
  for (const e of [-1, 1]) { solid(bx - 2.85, by + .55, 0, .3, 1.1, 54, n.trim); solid(bx, by + .55, e * 26.85, 6, 1.1, .3, n.trim); }
  for (const [z0, z1] of [[-ROWS.walk, ROWS.walk]]) solid(bx + 2.85, by + .55, (z0 + z1) / 2, .3, 1.1, z1 - z0, n.trim);
  deco(bx, by - .45, 0, 5.4, .1, 25, n.neon, .7);
  for (const s of [-1, 1]) { deco(bx - 1.9, rowY(bx) + (by - rowY(bx)) / 2, s * 23, .25, by - rowY(bx), .25, 0x46e8ff, .8); deco(bx + 1.9, rowY(bx) + (by - rowY(bx)) / 2, s * 23, .25, by - rowY(bx), .25, 0x46e8ff, .8); }
  const lifts = [-1, 1].map(s => ({ foot: [bx, rowY(bx), s * 23], head: [bx, by, s * 23] }));
  // street furniture: lamps, trees and benches on the walk, clear of the carriageway
  for (const s of [-1, 1]) for (let dx = -112; dx <= 112; dx += 16) {
    if (Math.abs(dx) < 12) continue;
    const [x, y, z] = at(dx, s * 6.6), k = Math.round((dx + 112) / 16) % 2;
    if (k) { solid(x, y + 2, z, .18, 4, .18, 0x33383d); deco(x, y + 4.1, z + s * .5, .5, .2, 1.4, 0x33383d); deco(x, y + 3.95, z + s * .8, .4, .12, .7, 0xffe2b0, 1.8); if (lamps.length < 12) lamps.push([x, y + 3.8, z, 0xffd9a0]); }
    else { solid(x, y + .3, z, 1.7, .6, 1.7, 0x5c554c); r(); grow('tree', q() < .8 ? L.plants[0] : 'plane', x, y + .55, z); for (const [u, v] of [[-.5, .45], [.5, -.45]]) grow('plant', L.plants[1], x + u, y + .58, z + v, .8); }
  }
  // strings of lights over the street
  for (const dx of [-90, -62, -34, 62, 90]) { const [x, y] = at(dx, 0); for (let k = -6; k <= 6; k++) deco(x, y + 7.4 - 1.5 * (1 - (k / 6) ** 2), k * 2, .2, .22, .2, k % 3 ? 0xffd9a0 : n.neon, 1.6); }
  // garden walk behind the houses: planters, seats, washing lines
  for (const s of [-1, 1]) for (const dx of [-104, -76, -42, 42, 76, 104]) {
    const [x, y, z] = at(dx, s * 39);
    solid(x, y + .35, z, 6, .7, 1.8, 0x635a4c); { const kept = r() < .5; for (let k = -2; k <= 2; k++) kept ? grow('shrub', 'box', x + k * 1.1, y + .68, z) : grow('plant', k % 2 ? L.plants[1] : 'marigold', x + k * 1.1, y + .68, z, 1.3); }
    deco(x + 6, y + .5, z, 2.6, .12, .8, 0x7b6248); deco(x + 6, y + .24, z, 2.2, .4, .5, 0x3d3f42);
  }
  // corner kiosks at the cross streets, and the kit's storefront where it can be loaded
  for (const e of [-1, 1]) { const [x, y, z] = at(e * 121, e * 33); solid(x, y + 1.6, z, 5, 3.6, 5, jitter(n.wall[0], r), { slot: 'metro-corner-storefront' }); deco(x, y + 3.6, z, 5.8, .3, 5.8, n.trim, 0, { slot: 'metro-corner-storefront' }); deco(x, y + 1.7, z - e * 2.55, 3.4, 1.4, .1, 0xffd9a0, .9, { slot: 'metro-corner-storefront' }); models.push({ id: 'metro-corner-storefront', at: [x, y - .2, z], ry: e > 0 ? Math.PI : 0, s: .62 }); }
  for (const [dx, s] of [[-59, 1], [59, -1]]) { const [x, y, z] = at(dx, s * 30); models.push({ id: 'metro-sidewalk-service', at: [x + 1.4, y, z], ry: s > 0 ? Math.PI : 0, s: 1 }); }

  // the plaza: a landing pad on the north side, the neighborhood's own landmark and counter on the south
  const pad = at(0, -27);
  for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2, x = pad[0] + Math.cos(t) * 13, z = pad[2] + Math.sin(t) * 13; deco(x, rowY(x) + .12, z, 2.2, .1, .5, n.neon, 1.2, { ry: -t + Math.PI / 2 }); }
  slope(-9, 9, -27, 18, 0x54595f, .09);
  const shop = at(-9, 24), front = at(-9, 21);
  solid(shop[0], shop[1] + .55, shop[2], 7, 1.1, 1.3, 0x6b563f); deco(shop[0], shop[1] + 1.14, shop[2], 7.3, .1, 1.6, 0xa98a5e);
  for (const x of [-3.6, 3.6]) for (const z of [0, 3.6]) solid(shop[0] + x, shop[1] + 1.6, shop[2] + z, .2, 3.4, .2, n.trim);
  deco(shop[0], shop[1] + 3.45, shop[2] + 1.4, 8.4, .22, 5.6, n.neon, 0); deco(shop[0], shop[1] + 3.2, shop[2] - 1.35, 6.4, .5, .1, n.neon, 1.4);
  solid(shop[0], shop[1] + 1.2, shop[2] + 3.6, 7, 2.4, .4, 0x4d4439);
  for (let k = 0; k < 7; k++) deco(shop[0] - 3 + k, shop[1] + 1.35, shop[2], .5, .3 + r() * .25, .5, [0xc9763d, 0x7fae5a, 0xd9c15e, 0x8a5fae][Math.floor(r() * 4)]);
  const mark = at(10, 28), [mx, my, mz] = mark;
  if (n.id === 'rows-tally') { // the tally post: a counting column with one ring for each district the road joins
    solid(mx, my + 1, mz, 4, 2, 4, 0x6d6252); deco(mx, my + 6, mz, 1.2, 9, 1.2, 0x8d7a62, 0, { cyl: .6 });
    for (let k = 0; k < 5; k++) deco(mx, my + 3.4 + k * 1.5, mz, 2.6, .35, 2.6, k === 0 ? 0xffd27a : n.neon, .9 + k * .15, { cyl: 1.3 });
  } else if (n.id === 'rows-kettle') {
    solid(mx, my + .8, mz, 5, 1.6, 5, 0x50423a); deco(mx, my + 3.6, mz, 4.6, 4.2, 4.6, 0xb3663c, 0, { sph: true, smooth: true, surf: SURF.metal }); deco(mx, my + 5.9, mz, 1.8, .6, 1.8, 0x7d432a, 0, { cyl: .9 });
    deco(mx - 2.7, my + 4.3, mz, 2.4, .5, .5, 0xb3663c, 0, { rz: -.6 }); deco(mx, my + 1.7, mz, 3.4, .3, 3.4, 0xff6a2c, 1.8);
  } else if (n.id === 'rows-rivet') {
    for (const e of [-1, 1]) solid(mx + e * 6, my + 4, mz, .7, 8, .7, 0xc08a34); solid(mx, my + 8.2, mz, 13.4, .8, 1.2, 0xc08a34); deco(mx + 2, my + 6.2, mz, .14, 3.4, .14, 0x222222);
    solid(mx + 2, my + 3.9, mz, 2.2, 1.2, 1.6, 0x7a8a92); deco(mx + 2, my + 3.2, mz, 1.6, .2, 1.1, 0x7fd8ff, 1.2); solid(mx - 3, my + .7, mz + 2, 3, 1.4, 2, 0x59636a);
  } else if (n.id === 'rows-lamp') {
    solid(mx, my + .5, mz, 3.4, 1, 3.4, 0x4a4664); deco(mx, my + 5, mz, .5, 9, .5, 0x3b3856, 0, { cyl: .25 });
    for (let k = 0; k < 14; k++) { const t = k * 2.4, q = 1 + (k % 5) * .55, y = my + 4.2 + k * .4; deco(mx + Math.cos(t) * q, y, mz + Math.sin(t) * q, .7, .9, .7, [0xffd27a, 0xff9a5c, 0xb98cff, 0x7fd8ff][k % 4], 1.5, { sph: true }); }
  } else { // Paper Mile: a wall of pigeonholes and a hanging register
    solid(mx, my + 3, mz + 2, 12, 6, 1, 0x7d7566); for (let i = 0; i < 11; i++) for (let j = 0; j < 5; j++) deco(mx - 5 + i, my + .9 + j * 1.1, mz + 1.45, .8, .8, .1, (i * 7 + j * 3) % 5 ? 0x3a352d : 0xf2e6c4, (i * 7 + j * 3) % 5 ? 0 : .7);
    deco(mx, my + 6.4, mz + 2, 13, .5, 2.4, n.trim); deco(mx, my + 7, mz + 2, 5, .8, .2, n.neon, 1.4);
  }
  for (const dx of [-16, 2]) { const [x, y, z] = at(dx, 35); models.push({ id: 'table-set', at: [x, y, z], ry: .4 * dx, s: 1 }); solid(x, y + .4, z, 1.1, .8, 1.1, 0x5f5140, { slot: 'table-set' }); }
  const boxes = pieces.filter(p => p.solid).map(box);
  // the runabout may cross the plaza but not the counter; bays sit off the walk
  return { n, pieces, models, lamps, signs, greens, boxes, lifts, pad: { x: pad[0], y: pad[1], z: pad[2] }, shop: front, keeper: at(-9, 25.6), mark: at(10, 21), bridge: [bx, by, 0], cross: at(HALF - 4, 0) };
}
export const PLANS = NEIGHBORHOODS.map(plan);
export const rowsBoxes = PLANS.flatMap(p => p.boxes);
const buckets = new Map();
for (const b of rowsBoxes) for (let k = Math.floor(b.x0 / 32); k <= Math.floor(b.x1 / 32); k++) { if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(b); }
function near(x, z, r, out) {
  if (x + r < ROWS.x0 - 4 || x - r > ROWS.x1 + 4 || Math.abs(z) - r > ROWS.half + 1) return;
  const k0 = Math.floor((x - r) / 32), k1 = Math.floor((x + r) / 32);
  for (let k = k0; k <= k1; k++) for (const b of buckets.get(k) || []) if (Math.floor(Math.max(b.x0, x - r) / 32) === k && b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) out.push(b);
}
export const rowsClear = (x, z, radius = .45) => {
  if (Math.abs(z) + radius > rowsHalfWidth(x) - .2) return false;
  const y = rowY(x), hit = []; near(x, z, radius, hit);
  return !hit.some(b => b.y0 < y + 2.4 && b.y1 > y + .55);
};

// ---------------------------------------------------------------- the walk graph: both walks, both garden walks, alleys and crossings
function graph(p) {
  const nodes = [], cx = p.n.cx, add = (dx, z) => { const x = cx + dx; if (rowsClear(x, z, .55)) nodes.push([x, rowY(x), z]); };
  for (let dx = -120; dx <= 120; dx += 8) for (const z of [-34, -10.4, 10.4, 34]) add(dx, z);
  for (const e of [-1, 1]) for (const a of ALLEYS) for (const s of [-1, 1]) for (const z of [18, 26]) add(e * a + (a === 25 ? -1.2 : 0), s * z);
  for (const dx of [-121, -59, 0, 59, 121]) for (const z of [-4, 4]) add(dx, z);
  for (const dx of [-16, 0, 16]) add(dx, 18);
  const links = nodes.map(() => []);
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j], dx = b[0] - a[0], dz = b[2] - a[2], D = Math.hypot(dx, dz);
    if (D < .5 || D > 9.6) continue;
    let ok = true; for (let t = 0; ok && t <= D; t += .5) ok = rowsClear(a[0] + dx * t / D, a[2] + dz * t / D, .45);
    if (ok) { links[i].push(j); links[j].push(i); }
  }
  return { nodes, links };
}

// ---------------------------------------------------------------- places and counters
const S = text => text.split(' ').map(t => { const [id, n] = t.split(':'); return [id, +n || 1]; });
const COUNTERS = {
  'rows-tally': { id: 's_rows_tally', name: 'Tally Foot Breakfasts', spec: 'food', faction: 'traders', mul: .97, purse: 260, buys: ['food', 'drink'], stock: S('steam_bun:10 night_coffee:8 bitterleaf:6'), services: ['food'], keeper: 'Bettan Oake' },
  'rows-kettle': { id: 's_rows_kettle', name: 'The Long Kettle', spec: 'food', faction: 'traders', mul: 1, purse: 300, buys: ['food', 'drink'], stock: S('saltroot_stew:8 compass_pie:6 culvert_tea:8 black_fizz:6'), services: ['food'], keeper: 'Mother Ferrin' },
  'rows-rivet': { id: 's_rows_rivet', name: 'Rivet Yard Stores', spec: 'mechanic', faction: 'kindling', mul: 1, purse: 1200, buys: ['material', 'component', 'ship'], stock: S('repair_kit:5 shield_cell:3 dock_resin:6 circuit:4'), services: ['repair', 'craft'], keeper: 'Jorrit Vane-Smith' },
  'rows-lamp': { id: 's_rows_lamp', name: 'Lampwright Annet', spec: 'boutique', faction: 'traders', mul: 1.08, purse: 1500, buys: ['collectible', 'trinket', 'apparel'], stock: S('lucky_chit marks_lens dust_goggles glass_candy:6'), services: [], keeper: 'Annet Lune' },
  'rows-paper': { id: 's_rows_paper', name: 'Paper Mile Sundries', spec: 'general', faction: 'dominion', mul: 1.03, purse: 700, buys: ['utility', 'food', 'drink', 'collectible'], stock: S('medkit:3 cool_gel:4 boost_charge:3 bitterleaf:6 night_coffee:6'), services: [], keeper: 'Clerk Emeritus Pask' },
};
for (const p of PLANS) { const c = COUNTERS[p.n.id]; registerMerchant({ ...c, who: c.id, place: p.n.id, stall: true, spot: p.shop }); }
export const rowsShop = id => COUNTERS[id];
export function buildConcordRows() {
  return PLANS.map(p => {
    const { n } = p, y = rowY(n.cx), g = graph(p);
    const pl = { id: n.id, name: n.name, blurb: n.blurb, zone: 'city', x: n.cx, y, z: 0, pos: V3(n.cx, y, 0), reach: HALF, seed: n.seed, folk: n.folk, ...g, boxes: p.boxes, pads: [p.pad], npcs: [], lamps: p.lamps, parked: [], spots: { spawn: { x: n.cx + 2, y: rowY(n.cx + 2), z: 17 } } };
    // The existing corner-store shells in each row have solid
    // fallback footprints. Record their actual front faces and clear street
    // approach; portal commerce uses this metadata without moving geometry.
    pl.nativeKiosks=p.models.filter(m=>m.id==='metro-corner-storefront').map(m=>{
      const [x,,z]=m.at,y=rowY(x),out=Math.cos(m.ry),point=distance=>({x,y,z:z+out*distance});
      return {side:z<0?'west':'east',front:point(4.15),outer:point(7.5),yaw:m.ry};
    });
    populate(pl);
    const keeper = pl.people[0], [x, ky, z] = p.keeper;
    if (keeper) Object.assign(keeper, { x, y: ky, z, stationary: [x, ky, z], merchant: COUNTERS[n.id].id, name: COUNTERS[n.id].keeper, job: 'shopkeeper', yaw: Math.PI, wait: 0 });
    return pl;
  });
}

// ---------------------------------------------------------------- meshes: full detail near, one merged outline far away
let clear = null, handles = [], far = null, farKey = '';
const live = new Map();
export function ensureConcordRows() { clear ||= addProvider('city', near); }
function draw(k, p, plain = false) {
  const o = { flat: !p.smooth, glow: p.glow || undefined, surf: p.surf, rx: p.rx, ry: p.ry, rz: p.rz };
  if (plain) { k.box(p.x, p.y, p.z, p.w, p.h, p.d, p.c, { flat: true, glow: p.glow || undefined }); return; }
  if (p.cyl) k.cyl(p.x, p.y, p.z, p.cyl, p.cyl, p.h, p.c, { ...o, seg: 10 });
  else if (p.sph) k.sph(p.x, p.y, p.z, p.w, p.h, p.d, p.c, o);
  else if (p.taper) k.taper(p.x, p.y, p.z, p.w, p.h, p.d, ...p.taper, p.c, o);
  else k.box(p.x, p.y, p.z, p.w, p.h, p.d, p.c, o);
}
const dispose = g => { if (!g) return; g.removeFromParent(); g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); const m = g.userData.signs; if (m) { m.material.map?.dispose(); m.material.dispose(); } };
const stands = (p, m) => !(p.slot && m?.has(p.slot));
function build(p, mounted) {
  const k = new Kit(); for (const q of p.pieces) if (stands(q, mounted)) draw(k, q); const g = k.build({ compact: true, cast: false, mat: urbanMaterial(LOOK[p.n.id]) });
  const m = signMesh(LOOK[p.n.id], p.signs); m.name = 'row signs'; g.add(m); g.userData.signs = m; roots.city.add(g); return g;
}
function plant(p, quality) { const set = createNaturalSet('veyra', { quality, seed: p.n.seed }); for (const q of p.greens) set.add(...q); roots.city.add(set.group); return set; }
function buildFar() {
  const key = PLANS.filter(p => !live.has(p.n.id)).map(p => p.n.id).join(); if (key === farKey) return;
  dispose(far); far = null; farKey = key; if (!key) return;
  const k = new Kit(); for (const p of PLANS) if (!live.has(p.n.id)) for (const q of p.pieces) if (q.far) draw(k, q, true);
  far = k.build({ compact: true, cast: false }); roots.city.add(far);
}
// library models, instanced per neighborhood; the drawn stand-ins stay until a model has loaded and return when it goes
let listed = null; const manifest = () => (listed ??= assetManifest().then(a => new Map(a.map(e => [e.id, e]))).catch(() => new Map()));
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), UP = V3(0, 1, 0);
function mount(s, p) {
  if (s.asked || typeof location === 'undefined') return; s.asked = true;
  const ids = [...new Set(p.models.map(m => m.id))];
  manifest().then(async list => {
    for (const id of ids) {
      if (s.dead || !list.has(id)) continue;
      let lease; try { lease = await acquireAsset(id); } catch { continue; }
      if (s.dead) { lease.release(); return; }
      const spots = p.models.filter(m => m.id === id), group = new THREE.Group(); lease.scene.updateMatrixWorld(true);
      lease.scene.traverse(o => { if (!o.isMesh) return; const inst = new THREE.InstancedMesh(o.geometry, o.material, spots.length); spots.forEach((m, i) => inst.setMatrixAt(i, m4.compose(V3(...m.at), q4.setFromAxisAngle(UP, m.ry), V3(m.s, m.s, m.s)).multiply(o.matrixWorld))); inst.computeBoundingSphere(); group.add(inst); });
      roots.city.add(group); s.models.push({ lease, group }); s.mounted.add(id);
    }
    if (!s.dead && s.mounted.size) { dispose(s.group); s.group = build(p, s.mounted); }
  });
}
function unmount(s) { s.dead = true; for (const { lease, group } of s.models) { group.removeFromParent(); group.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); lease.release(); } s.models = []; s.mounted.clear(); }
let epoch = 0;
function ride(to) {
  if (G.mode !== 'foot' || G.zone !== 'city') return; const at = ++epoch, body = G.player.body, from = body.p.clone(); audio.sfx('dock');
  ui.fade(true, .25).then(ok => { if (ok !== false && at === epoch && G.mode === 'foot' && G.zone === 'city' && body.p.distanceTo(from) < 3) G.api.placeAtPoint(...to); ui.fade(false, .4); });
}
function initHandles() {
  if (handles.length || !G.api?.interact) return;
  const on = (pos, r, label, f, more = {}) => handles.push(G.api.interact({ zone: 'city', footOnly: true, pos: V3(...pos), r, label, f, ...more }));
  for (const p of PLANS) {
    const c = COUNTERS[p.n.id]; on(p.shop, 3, `Browse ${c.name}`, () => G.api.shop(c.id));
    for (const l of p.lifts) { on(l.foot, 2.2, `${p.n.name} footbridge: up`, () => ride(l.head), { kind: 'lift', lift: 0x46e8ff, peer: V3(...l.head) }); on(l.head, 2.2, `${p.n.name} footbridge: down to the street`, () => ride(l.foot), { kind: 'lift', lift: 0x46e8ff, peer: V3(...l.foot) }); }
  }
}
export function updateConcordRows(eye, quality = G.quality) {
  ensureConcordRows(); initHandles();
  const reach = quality === 0 ? 300 : 480; let added = false, changed = false;
  for (const p of PLANS) {
    const id = p.n.id, dx = Math.max(0, Math.abs(eye.x - p.n.cx) - HALF), d = Math.hypot(dx, eye.y - rowY(p.n.cx), eye.z), s = live.get(id);
    if (!s && d < reach && !added) { live.set(id, { group: build(p), greens: plant(p, quality), models: [], mounted: new Set() }); added = changed = true; } // one a frame, so arriving never stalls
    else if (s && d > reach + 90) { unmount(s); dispose(s.group); s.greens.dispose(); live.delete(id); changed = true; continue; }
    if (s && quality > 0 && d < 130) mount(s, p); else if (s?.asked && (quality === 0 || d > 220)) { unmount(s); dispose(s.group); live.set(id, { group: build(p), greens: s.greens, models: [], mounted: new Set() }); }
    const now = live.get(id); if (now) { now.greens.setQuality(quality); now.greens.update(eye); }
  }
  const away = Math.hypot(Math.max(0, ROWS.x0 - eye.x, eye.x - ROWS.x1), eye.y - 50, eye.z);
  if (away > 3600) { if (far) { dispose(far); far = null; farKey = ''; } } else if (changed || !far && farKey === '') buildFar();
}
export function releaseConcordRows() { epoch++; for (const s of live.values()) { unmount(s); dispose(s.group); s.greens.dispose(); } live.clear(); dispose(far); far = null; farKey = ''; for (const h of handles) h.remove(); handles = []; clear?.(); clear = null; }
const count = g => { let n = 0; g?.traverse(o => { if (o.isMesh) n += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); }); return Math.round(n); };
export const rowsStats = () => ({ near: [...live.keys()], models: [...live.values()].flatMap(s => [...s.mounted]), triangles: [...live.values()].reduce((a, s) => a + count(s.group) + s.greens.stats().tris + s.models.reduce((b, m) => b + count(m.group), 0), 0), farTriangles: count(far), boxes: rowsBoxes.length });

// ---------------------------------------------------------------- map and directions
const markers = PLANS.flatMap(p => [
  { id: `rows:${p.n.id}:mark`, name: { 'rows-tally': 'The tally post', 'rows-kettle': 'The Row\'s kettle', 'rows-rivet': 'Open yard gantry', 'rows-lamp': 'The lamp tree', 'rows-paper': 'The pigeonhole wall' }[p.n.id], at: p.mark, blurb: `On the plaza in ${p.n.name}.` },
  { id: `rows:${p.n.id}:bridge`, name: `${p.n.name} roof garden`, at: [p.n.cx + 35, p.bridge[1], 18], blurb: 'Take the footbridge lift from the street.', pedestrian: true },
]);
export const rowsMap = layer => markers.map(m => { const p = V3(...m.at); return { id: m.id, name: m.name, x: p.x, y: p.y, z: p.z, p, layer: layer(p.y), kind: 'place', noTaxi: true, blurb: m.blurb, pedestrian: m.pedestrian }; });
export function rowsMapArea(layer) {
  const y = rowY(-609);
  return { id: 'rows:road', name: 'Concord Rows', x: -609, z: 0, y, layer: layer(y), row: false, blurb: 'Five neighborhoods between Halden and the Dominion Quarter.', geo: { decks: [[ROWS.x0, -ROWS.half, ROWS.x1, ROWS.half, 0]], blocks: [], paths: [], pads: [], bounds: [ROWS.x0, -ROWS.half, ROWS.x1, ROWS.half] } };
}
const GAPS = PLANS.flatMap(p => [-125, -59, -25, 0, 25, 59, 125].map(o => p.n.cx + o)).filter(x => x > ROWS.x0 && x < ROWS.x1);
// from anywhere on the Rows to the middle of the road, going round the houses
export function rowsToRoad(q) {
  const s = Math.sign(q.z) || 1, z = Math.abs(q.z);
  if (z <= ROWS.walk) return [[q.x, q.z], [q.x, 0]];
  const inPlaza = PLANS.some(p => Math.abs(q.x - p.n.cx) < PLAZA - 1), x = inPlaza ? q.x : GAPS.reduce((a, b) => Math.abs(b - q.x) < Math.abs(a - q.x) ? b : a);
  if (inPlaza) return [[q.x, q.z], [q.x, 0]];
  return z >= ROWS.back ? [[q.x, q.z], [q.x, s * 34], [x, s * 34], [x, s * 10], [x, 0]] : [[q.x, q.z], [x, q.z], [x, 0]];
}
// route(q) gives the ordinary network directions; this trims them at the right point of the road and adds the last steps
export function rowsDirections(me, q, route) {
  const to = inRows(q) || q.id?.startsWith('rows:') || NEIGHBORHOODS.some(n => n.id === q.id), from = inRows(me);
  if (!to && !from) return null;
  const name = rowsAt(q.x)?.name || 'the Concord Rows', roof = q.pedestrian && /:bridge$/.test(q.id || ''), goal = roof ? { ...q, x: q.x - 10, z: 23 } : q;
  const last = to ? rowsToRoad(goal).reverse() : [], tail = roof ? ['Take the lift to the footbridge and cross to the roof garden.'] : [];
  if (to && from) return { steps: [`Follow the Concord Road ${q.x < me.x ? 'uphill' : 'downhill'} to ${name}.`, ...tail], legs: [{ place: 'rows', pts: [...rowsToRoad(me), ...last] }] };
  if (from) { const p = rowsToRoad(me), next = route({ ...me, x: p.at(-1)[0], y: rowY(p.at(-1)[0]), z: 0, place: null }, q); return next && { steps: ['Walk out to the Concord Road.', ...next.steps], legs: [{ place: 'rows', pts: p }, ...next.legs] }; }
  let best = null;
  for (const end of [{ id: 'halden', x: 87, y: 0, z: 55 }, { id: 'concord', x: -1368, y: 180, z: -975 }]) {
    const r = route(me, end); if (!r) continue; const legs = []; let got = false, dist = 0;
    for (const leg of r.legs) {
      const pts = []; for (const p of leg.pts) { const b = pts.at(-1); if (b && b[1] === 0 && p[1] === 0 && (b[0] - goal.x) * (p[0] - goal.x) <= 0) { pts.push([goal.x, 0]); got = true; break; } pts.push(p); }
      for (let i = 1; i < pts.length; i++) dist += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      legs.push({ ...leg, pts }); if (got) break;
    }
    if (got && (!best || dist < best.dist)) best = { dist, legs };
  }
  return best && { steps: [`Follow the Concord Road to ${name}.`, ...tail], legs: [...best.legs, { place: 'rows', pts: last }] };
}
