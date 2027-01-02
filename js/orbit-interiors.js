// Interiors for the orbital facilities that share one docking hull. Every such hull has the same
// hangar, corridor and back room, so each station's purpose is authored here instead: its name
// over the hangar, banners, corridor walls, ceiling, end wall and the two empty side bays of the
// back room. One painter describes both the solid boxes and the meshes, so they cannot drift.
//
// Coordinates are local to the dock: x from the bay centre line, y from the deck, z from the bay
// centre (the dock mouth is at z +35, the back room spans z -115..-75).
import { THREE, Kit, mats } from './core.js';
import { signAtlas } from './sign-atlas.js';

const TAU = Math.PI * 2, HALF = Math.PI / 2;
const DARK = 0x3a3b40, STEEL = 0x77807f, PALE = 0xc7bfa8, WOOD = 0x7a5a3a;

// base: large surfaces. accent: frames and trim. light: lit strips and lamps.
export const ORBIT_THEMES = Object.freeze({
  water: { base: 0x2f6e73, accent: 0xc9b48a, light: 0x8ff0e0 },
  ledger: { base: 0x6e4a34, accent: 0xd09a52, light: 0xffd08a },
  sun: { base: 0x8a4a2a, accent: 0xe8b86a, light: 0xffb45a },
  tide: { base: 0x1f4a66, accent: 0x9fd0dc, light: 0x59d8ff },
  archive: { base: 0x4a3f5c, accent: 0xc9bfa0, light: 0xd8c8ff },
  passage: { base: 0x35506a, accent: 0xd9c9a0, light: 0xbfe4ff },
  sail: { base: 0x7a3b30, accent: 0xe8d8b0, light: 0xffc48a },
  palace: { base: 0x2f6b5c, accent: 0xe4d3a8, light: 0x9ff0c8 },
  lamp: { base: 0x51482f, accent: 0xf0d089, light: 0xffe29a },
  crown: { base: 0x5a2f3a, accent: 0xd9b257, light: 0xffd36a },
  freight: { base: 0x7a3b2c, accent: 0xf0c24a, light: 0xffb347 },
  salt: { base: 0x6e6a5c, accent: 0xf2eee0, light: 0xcfe8f0 },
  court: { base: 0x8a5a2c, accent: 0xf0dcb0, light: 0xffd27a },
  orchard: { base: 0x2f4d38, accent: 0xd8a04a, light: 0xc8f08a },
});

// The stations on tender, lighter and yard hulls. left/right name a fitting for that side bay;
// null leaves a bay that another module already furnishes. ceiling is null and mural false where
// the station already hangs its own. Sundial's refinery hull has a bar in place of the tank blocks.
const fit = (title, purpose, theme, left, right, ceiling, mural = true) =>
  Object.freeze({ title, purpose, theme, left, right, ceiling, mural });
export const ORBIT_FIT = Object.freeze({
  'dry-measure': fit('DRY MEASURE', 'WATER DISPATCH HALL', 'water', 'tanks', 'racks', 'pipes'),
  'copper-ledger': fit('COPPER LEDGER', 'WATER RECORD EXCHANGE', 'ledger', 'cabinets', 'scales', 'lattice'),
  'sundial-works': Object.freeze({ ...fit('SUNDIAL WORKS', 'ORE AND WATER TRANSFER', 'sun', null, null, 'gantry'), tanks: false }),
  'open-water-station': fit('OPEN WATER', 'OCEAN OBSERVATORY', 'tide', null, 'gauges', 'rings'),
  'chart-assembly': fit('CHART ASSEMBLY', 'PUBLIC ARCHIVE', 'archive', 'cabinets', 'chart', 'slats'),
  'chandra-parallax': fit('PARALLAX', 'PASSENGER TERMINAL', 'passage', null, 'benches', null, false),
  'chandra-commonwater-observatory': fit('COMMONWATER', 'RESEARCH OBSERVATORY', 'archive', 'chart', null, null, false),
  'chandra-kite-harbour': fit('KITE HARBOUR', 'SAIL LOFT AND REGATTA', 'sail', 'sails', 'benches', null, false),
  'marrowlight-exchange': fit('MARROWLIGHT EXCHANGE', 'ARRIVAL HALL', 'palace', 'benches', 'display', 'banners'),
  'threadneedle-light': fit('THREADNEEDLE LIGHT', 'ARRIVAL SUPPLY AND SURVEY', 'lamp', 'lens', 'racks', 'rings', false),
  'habes-ceremonial-yacht': fit('THE AMBER SILL', 'PUBLIC GALLERY', 'court', 'display', 'benches', 'banners'),
  'crown-ledger': fit('CROWN LEDGER', 'YARD OFFICE', 'crown', 'vault', 'workbench', 'gantry'),
  'tallow-transfer': fit('TALLOW REACH', 'FREIGHT TRANSFER', 'freight', 'racks', 'scales', 'gantry'),
  'saltwright-mooring': fit('SALTWRIGHT MOORING', 'HAULER REPAIR', 'salt', 'workbench', 'columns', 'pipes'),
  'tidegauge-watch': fit('TIDEGAUGE WATCH', 'OCEAN WEATHER WATCH', 'tide', 'gauges', 'chart', 'rings'),
  'almonry-court': fit('ALMONRY COURT', 'PASSENGER WAITING COURT', 'court', 'benches', 'stall', 'banners'),
  'orchard-moorings': fit('ORCHARD MOORINGS', 'SEED AND FRUIT CARRIERS', 'orchard', 'planters', 'stall', 'slats'),
});

// ---------------------------------------------------------------- emblems
// Drawn once in a unit square (-1..1) and placed on any flat surface by `mark`.
const EMBLEMS = {
  water(mark, t) { for (const [u, v, s] of [[0, .15, .55], [-.55, -.45, .3], [.55, -.45, .3]]) { mark(u, v - s * .2, s, s, t.light, 1.2, .78); mark(u, v + s * .35, s * .5, s * .5, t.light, 1.2, .78); } mark(0, -.88, 1.7, .1, t.accent); },
  ledger(mark, t) { for (const u of [-.5, .5]) { mark(u, -.05, .7, .1, t.accent); mark(u, .22, .05, .5, t.accent); } mark(0, .5, 1.3, .12, t.accent); mark(0, -.1, .12, 1.3, t.accent); mark(0, -.8, .8, .14, t.light, 1.1); },
  sun(mark, t) { mark(0, 0, .7, .7, t.light, 1.3); mark(0, 0, .7, .7, t.light, 1.3, .78); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mark(Math.cos(a) * .78, Math.sin(a) * .78, .32, .09, t.accent, 0, a); } },
  tide(mark, t) { for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) mark(-.6 + i * .4, -.45 + r * .45, .46, .11, r === 1 ? t.light : t.accent, r === 1 ? 1.1 : 0, i % 2 ? -.4 : .4); },
  archive(mark, t) { for (let i = 0; i < 5; i++) mark(-.62 + i * .31, -.1 + (i % 2) * .1, .22, 1.2 - (i % 3) * .2, i % 2 ? t.accent : t.light, i % 2 ? 0 : .9); mark(0, -.8, 1.7, .12, t.accent); },
  passage(mark, t) { for (const u of [-.45, .05, .55]) { mark(u - .14, .2, .5, .14, t.accent, 0, -.78); mark(u - .14, -.2, .5, .14, t.accent, 0, .78); } mark(0, -.75, 1.6, .08, t.light, 1.2); },
  sail(mark, t) { for (let i = 0; i < 5; i++) mark(-.15 - i * .1, .6 - i * .28, .2 + i * .2, .26, t.accent); mark(.12, 0, .09, 1.7, t.light, 1.1); mark(0, -.82, 1.5, .14, t.accent); },
  palace(mark, t) { for (const q of [-.6, 0, .6]) mark(q, -.25, .16, .9, t.accent); for (const q of [-1, 1]) mark(q * .3, .42, .82, .14, t.accent, 0, -q * .45); mark(0, .68, .24, .24, t.light, 1.3, .78); mark(0, -.78, 1.7, .14, t.accent); },
  lamp(mark, t) { mark(0, -.15, .36, 1.1, t.accent); mark(0, .55, .5, .36, t.light, 1.6); for (const q of [-1, 1]) for (const v of [.3, .55, .8]) mark(q * .65, v + (v - .55) * .3, .5, .07, t.light, 1.1, q * (v - .55) * .8); mark(0, -.8, .9, .16, t.accent); },
  crown(mark, t) { mark(0, -.35, 1.3, .34, t.accent); for (const u of [-.52, 0, .52]) { mark(u, .15, .28, .66, t.accent); mark(u, .62, .24, .24, t.light, 1.2, .78); } },
  freight(mark, t) { for (const [u, v] of [[-.45, -.4], [.45, -.4], [0, .35]]) { mark(u, v, .72, .66, t.accent); mark(u, v, .76, .1, DARK); } mark(0, -.86, 1.8, .1, t.light, 1.1); },
  salt(mark, t) { for (const [u, v, s] of [[-.4, -.15, .7], [.3, .28, .46], [.48, -.42, .36]]) { mark(u, v, s, s, t.accent, 0, .78); mark(u, v, s * .42, s * .42, t.light, 1.1, .78); } },
  court(mark, t) { for (const q of [-.45, .45]) mark(q, -.2, .12, 1.1, t.accent); for (const q of [-1, 1]) mark(q * .24, .45, .62, .12, t.accent, 0, -q * .55); mark(0, .02, .3, .38, t.light, 1.5); mark(0, -.82, 1.4, .12, t.accent); },
  orchard(mark, t) { mark(0, -.2, .12, 1.4, WOOD); for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1; mark(s * .36, -.4 + (i >> 1) * .32, .56, .2, 0x6f8f45, 0, s * .5); } for (const [u, v] of [[-.6, .62], [.62, .5], [.14, .82]]) mark(u, v, .24, .24, t.accent, .8, .78); },
};

// ---------------------------------------------------------------- side bay fittings
// `b` mirrors u (distance from the centre line, 10.8..20.8) to the bay's own side and takes z
// relative to the bay middle (-94). Nothing may reach inside u 10.8: the crowd walks u 9.
// Chart Assembly uses the original wall panel; one shared live page sits just forward of it.
export const CHART_ARCHIVE_PANEL=Object.freeze({at:Object.freeze([20.39,3.4,-94]),w:6.2,h:3.9,yaw:-HALF,reach:18});
const FITTINGS = {
  tanks(b, t) {
    for (const z of [-3, 0, 3]) {
      b.block(19, z, 2.5, 2.5, 4.2); b.cyl(19, 2.1, z, 1.2, 1.25, 4.2, t.base); b.cyl(19, 4.3, z, .9, 1.2, .3, DARK);
      for (const y of [.9, 3.1]) b.ring(19, y, z, 1.26, .08, t.accent);
      b.glow(17.72, 2, z, .06, 2.6, .18, t.light, 1.5); for (let y = .9; y < 3.4; y += .5) b.box(17.7, y, z + .26, .08, .05, .3, PALE);
    }
    b.zcyl(19, 4.9, 0, .2, 8.6, STEEL); for (const z of [-3, 0, 3]) b.box(19, 4.65, z, .28, .5, .28, STEEL);
    b.solid(13, .4, 0, 2.2, .8, 6, DARK); b.glow(13, .83, 0, 1.8, .05, 5.6, t.base, 1.6);
    for (const z of [-2, 2]) b.glow(13, .87, z, 1.2, .03, .14, t.light, 1.4);
  },
  racks(b, t) {
    for (const z of [-2.2, 2.2]) {
      b.block(18.9, z, 2.6, 3.4, 4.6);
      for (const u of [17.7, 20.1]) for (const w of [-1.6, 1.6]) b.box(u, 2.3, z + w, .16, 4.6, .16, t.accent);
      for (const y of [.35, 1.9, 3.45]) {
        b.box(18.9, y, z, 2.55, .12, 3.4, DARK);
        for (let i = 0; i < 3; i++) { const h = .7 + ((i + y * 2) % 3) * .18; b.box(18.9, y + .06 + h / 2, z - 1.1 + i * 1.1, 1.9, h, .92, [t.base, STEEL, WOOD][(i + Math.round(y)) % 3]); }
      }
    }
    b.solid(12.4, .12, 2.6, 2.2, .24, 2.4, WOOD);
    for (const [u, z, h, c] of [[11.95, 2.1, 1.1, t.base], [12.9, 3.1, .8, WOOD], [12.9, 2, .7, STEEL]]) { b.block(u, z, .85, .95, h + .24); b.box(u, .24 + h / 2, z, .85, h, .95, c); b.box(u, .24 + h / 2, z, .88, .09, .98, DARK); }
  },
  columns(b, t) {
    for (const z of [-3, 0, 3]) {
      b.block(18.8, z, 1.8, 1.8, 6.4); b.cyl(18.8, 3, z, .7, .8, 6, t.base); b.cyl(18.8, 6.2, z, .3, .7, .4, t.accent);
      for (let y = 1; y < 6; y += 1.6) b.ring(18.8, y, z, .82, .09, t.accent);
      b.glow(17.93, 3, z, .05, 3.4, .12, t.light, 1.4); b.cyl(18.8, .2, z, 1, 1.05, .4, DARK);
    }
    b.zcyl(18.8, 6.6, 0, .16, 7, STEEL);
    for (const z of [-2.3, 2.3]) {
      b.solid(12.6, .45, z, 2.2, .9, 3, DARK);
      for (let i = 0; i < 9; i++) { const s = .34 + (i % 3) * .14; b.box(12.0 + (i % 3) * .6, .9 + s / 3, z - 1 + Math.floor(i / 3) * 1, s, s, s, t.accent, { flat: true, ry: i * .7, rz: .6 }); }
    }
  },
  gauges(b, t) {
    b.solid(18.6, .5, 0, 3, 1, 8, DARK); b.glow(18.6, 1.04, 0, 2.6, .06, 7.6, t.base, 1.7);
    for (let i = 0; i < 10; i++) b.glow(18.6 + (i % 2 ? .4 : -.4), 1.1, -3.4 + i * .75, 1.2, .05, .16, t.light, 1.3);
    for (const z of [-3, 0, 3]) {
      b.box(16.7, 2, z, .2, 4, .2, PALE); for (let y = .5; y < 4; y += .35) b.box(16.55, y, z, .14, .05, y % 1.4 < .36 ? .7 : .4, PALE);
      b.glow(16.7, 1.4 + (z + 3) * .3, z, .4, .26, .4, t.light, 1.8);
    }
    b.solid(12, .55, 0, 1.4, 1.1, 3.6, t.base); b.box(12, 1.16, 0, 1.6, .1, 3.8, t.accent);
    for (let i = 0; i < 8; i++) b.glow(11.8 + (i % 2) * .5, 1.23, -1.4 + i * .4, .3, .04, .22, t.light, 1.5);
  },
  benches(b, t) {
    for (const u of [12.4, 15.8]) {
      b.solid(u, .3, -.4, 1.1, .6, 7, DARK); b.box(u, .66, -.4, 1.2, .14, 7.1, t.base);
      b.solid(u + .65, 1.05, -.4, .22, 1.5, 7, t.base); b.box(u + .65, 1.84, -.4, .3, .1, 7.1, t.accent);
      for (let z = -3.9; z <= 3.2; z += 1.75) b.box(u, .82, z, 1.15, .22, .14, t.accent);
    }
    for (const [u, z, s] of [[12.6, 3.95, .8], [15.9, 3.9, .7]]) { b.block(u, z, s + .2, .6, s); b.box(u, s / 2, z, s + .2, s, .6, WOOD); b.box(u, s + .06, z, .3, .12, .1, DARK); }
    b.box(20.55, 3.9, 0, .3, 3.2, 7.4, DARK); b.glow(20.36, 5.25, 0, .06, .26, 6.6, t.light, 1.7);
    for (let y = 2.7; y < 4.9; y += .55) { b.glow(20.36, y, -1.4, .06, .22, 3.6, PALE, 1.1); b.glow(20.36, y, 2.3, .06, .22, 1.7, t.light, 1.2); }
  },
  planters(b, t) {
    for (const z of [-3.1, 0, 3.1]) {
      b.solid(16, .42, z, 8, .84, 1.8, WOOD); b.box(16, .86, z, 7.7, .08, 1.5, 0x3a2a1c);
      for (let i = 0; i < 9; i++) {
        const u = 12.6 + i * .86, s = .5 + (i % 3) * .2;
        b.sph(u, .9 + s / 2, z + (i % 2 ? .25 : -.25), s, s * 1.2, s, i % 2 ? 0x5f8a45 : 0x7a9a52);
        if (i % 3 === 1) b.glow(u + .2, 1.2 + s / 2, z, .2, .2, .2, t.accent, .9);
      }
      for (const u of [12.2, 19.8]) b.box(u, 2.1, z, .12, 2.6, .12, STEEL);
      b.box(16, 3.45, z, 7.8, .14, .5, DARK); b.glow(16, 3.35, z, 7.4, .06, .3, 0xffa0d8, 1.3);
    }
  },
  cabinets(b, t) {
    for (const z of [-2.25, 2.25]) {
      b.solid(19.5, 2.1, z, 1.8, 4.2, 4.2, t.base); b.box(19.5, 4.28, z, 2, .16, 4.35, t.accent);
      for (let y = .5; y < 4; y += .66) for (let w = -1.35; w <= 1.4; w += .9) { b.box(18.56, y, z + w, .08, .54, .78, (w + y) % 2 > 1 ? WOOD : DARK); b.box(18.48, y, z + w, .06, .07, .28, t.accent); }
    }
    b.solid(13, .95, 0, 1.8, .12, 4.4, WOOD); for (const z of [-2, 2]) b.solid(13, .45, z, 1.6, .9, .14, DARK);
    for (const z of [-1.3, 0, 1.3]) { b.box(13, 1.06, z, .9, .07, .7, PALE); b.box(13.1, 1.12, z + .05, .7, .05, .5, t.accent); }
    b.box(13.6, 1.45, 0, .08, .9, .08, STEEL); b.glow(13.35, 1.9, 0, .5, .14, .9, t.light, 1.6);
  },
  chart(b, t, publicArchive = false) {
    b.block(15.6, 0, 5, 5, 1.1); b.cyl(15.6, .5, 0, 1.1, 1.5, 1, DARK, { seg: 14 }); b.cyl(15.6, 1.05, 0, 2.5, 2.5, .14, t.accent, { seg: 24 });
    b.cyl(15.6, 1.14, 0, 2.2, 2.2, .05, t.base, { seg: 24 });
    for (let i = 0; i < 18; i++) { const a = i * 2.4, r = .25 + (i % 6) * .34; b.glow(15.6 + Math.cos(a) * r, 1.19, Math.sin(a) * r, .14, .04, .14, t.light, 1.7); }
    b.glow(15.6, 3.2, 0, .9, .9, .9, t.light, 1.2);
    for (const [R, y, tilt] of [[1.6, 3.2, .25], [2.3, 3.2, -.4], [2.9, 3.2, .12]]) { b.ring(15.6, y, 0, R, .05, t.accent, tilt); b.glow(15.6 + R * Math.cos(R), y + Math.sin(R) * R * tilt, R * Math.sin(R), .28, .28, .28, PALE, 1.1); }
    b.box(15.6, 8.8, 0, .1, 9.4, .1, STEEL);
    for (const z of [-3.9, 3.9]) { b.block(15.6, z, 1, 1, .7); b.cyl(15.6, .35, z, .45, .5, .7, t.base); }
    b.box(20.55, 3.4, 0, .2, 4.2, 6.4, DARK); if (!publicArchive) for (let i = 0; i < 24; i++) b.glow(20.42, 1.8 + (i * 7 % 17) * .2, -2.8 + (i * 5 % 23) * .25, .05, .07, .07, PALE, 1.5);
  },
  scales(b, t) {
    b.solid(18.4, .55, 0, 1.6, 1.1, 6.6, t.base); b.box(18.4, 1.16, 0, 1.8, .12, 6.8, t.accent);
    for (const z of [-1.9, 1.9]) {
      b.box(18.4, 1.75, z, .14, 1.1, .14, t.accent); b.box(18.4, 2.32, z, .1, .08, 2, t.accent);
      for (const w of [-.9, .9]) { b.box(18.4, 2 + w * .06, z + w, .04, .62, .04, STEEL); b.cyl(18.4, 1.68 + w * .06, z + w, .42, .3, .08, t.accent, { seg: 14 }); }
      b.glow(18.4, 1.78 + .05, z - .9, .26, .2, .26, t.light, 1.2);
    }
    for (const [u, z, n] of [[12.2, -2.6, 3], [12.2, 2.4, 2], [14, 2.8, 4]]) {
      b.block(u, z, 1.5, 1.1, n * .26 + .14); b.box(u, .07, z, 1.6, .14, 1.2, WOOD);
      for (let k = 0; k < n; k++) for (const w of [-.3, .3]) b.box(u, .26 + k * .26, z + w, 1.3 - k * .14, .22, .48, k % 2 ? 0xb87a3e : 0xd09a52);
    }
  },
  lens(b, t) {
    b.block(15.4, 0, 3.4, 3.4, 6); b.cyl(15.4, .6, 0, 1.5, 1.7, 1.2, t.base, { seg: 16 });
    b.cyl(15.4, 1.3, 0, 1.2, 1.3, .2, t.accent, { seg: 16 });
    b.glowCyl(15.4, 3.1, 0, .62, 3.2, t.light, 1.5);
    for (let y = 1.8; y < 4.8; y += .5) b.ring(15.4, y, 0, 1.15 - Math.abs(y - 3.2) * .18, .08, t.accent);
    b.cyl(15.4, 5.1, 0, .1, 1.3, .8, t.base, { seg: 16 }); b.box(15.4, 5.7, 0, .14, .6, .14, t.accent);
    for (const z of [-2.8, 0, 2.8]) { b.solid(19.6, .7, z, 1.6, 1.4, 1.8, WOOD); b.glow(19.6, 1.55, z, .5, .3, .5, t.light, 1.1); b.ring(19.6, 1.55, z, .55, .06, STEEL); }
  },
  sails(b, t) {
    b.block(19, 0, 1.8, 8.4, 4.4);
    for (const z of [-4, 0, 4]) b.box(19.4, 2.2, z, .16, 4.4, .16, WOOD);
    [t.accent, t.base, 0x3f7373, 0xd8a04a, PALE, t.accent].forEach((c, i) => {
      const y = .9 + (i % 3) * 1.35, z = i < 3 ? -2 : 2;
      b.zcyl(18.8, y, z, .34, 3.7, c); for (const w of [-1.2, 0, 1.2]) b.ring(18.8, y, z + w, .36, .04, DARK, 0, true);
    });
    b.solid(13.2, .9, 0, 2.4, .14, 5.4, WOOD); for (const z of [-2.4, 2.4]) b.solid(13.2, .42, z, 2, .84, .16, DARK);
    b.box(13.2, .99, -.6, 1.9, .03, 3.6, t.accent, { flat: true, ry: .12 }); b.cyl(13, 1.14, 1.9, .2, .2, .34, t.base);
  },
  workbench(b, t) {
    b.solid(19.4, .55, 0, 1.8, 1.1, 8, DARK); b.box(19.4, 1.16, 0, 2, .12, 8.2, STEEL);
    b.box(20.5, 2.7, 0, .2, 2.6, 8, t.base);
    for (let i = 0; i < 9; i++) { const z = -3.5 + i * .86; b.box(20.34, 2.6 + (i % 3) * .34, z, .08, 1 - (i % 3) * .2, .12, PALE); b.box(20.32, 3.1 + (i % 2) * .2, z, .08, .2, .4, t.accent); }
    for (const z of [-2.6, .2, 2.7]) b.box(19.1, 1.4, z, .9, .36, .9, z ? STEEL : t.accent, { flat: true, ry: z });
    b.solid(13.4, .25, 0, 2.6, .5, 2.6, DARK);
    b.block(13.4, 0, 2, 2, 1.7); b.box(13.4, 1.05, 0, 1.8, 1.1, 1.6, t.base);
    for (const z of [-.45, .45]) b.cyl(13.4, 1.8, z, .34, .34, .4, STEEL);
    b.box(17.4, 2.8, 3.8, .24, 5.6, .24, t.accent); b.box(15.4, 5.6, 1.9, .2, .2, .2, t.accent);
    b.box(15.4, 5.55, 3.8, 4.2, .22, .22, t.accent); b.box(13.4, 4, 3.8, .05, 3, .05, DARK); b.box(13.4, 2.4, 3.8, .36, .3, .2, t.light, { flat: true });
  },
  stall(b, t) {
    b.solid(13.4, .52, 0, 1.5, 1.04, 6, WOOD); b.box(13.4, 1.1, 0, 1.8, .12, 6.3, t.accent);
    for (let i = 0; i < 6; i++) {
      const z = -2.5 + i; b.box(13.4, 1.28, z, 1.2, .24, .82, DARK);
      for (const [u, w] of [[13.1, -.18], [13.6, .14], [13.3, .2]]) b.sph(u, 1.48, z + w, .34, .34, .34, [0xe0832f, 0xb8472f, 0x8a9a52][i % 3]);
    }
    for (const z of [-3.3, 3.3]) { b.box(12.6, 1.8, z, .14, 3.6, .14, STEEL); b.box(15.6, 1.8, z, .14, 3.6, .14, STEEL); }
    for (let i = 0; i < 7; i++) b.box(14.1, 3.7, -3 + i, 3.6, .14, 1, i % 2 ? t.base : t.accent, { flat: true, rz: .12 });
    for (const [z, h] of [[-2.6, 2.4], [0, 1.6], [2.6, 2]]) {
      b.block(19.4, z, 1.8, 2, h);
      for (let y = 0; y < h - .1; y += .8) { b.box(19.4, y + .4, z, 1.8, .76, 2, y % 1.6 ? t.base : WOOD); b.box(18.48, y + .4, z, .04, .5, 1.5, t.accent); }
    }
  },
  vault(b, t) {
    b.solid(20.2, 2.8, 0, 1, 5.6, 6.6, DARK);
    b.disc(19.55, 2.8, 0, 2.5, .4, STEEL); b.disc(19.25, 2.8, 0, 2, .3, t.base); b.disc(19.05, 2.8, 0, .55, .3, t.accent);
    for (let i = 0; i < 4; i++) b.box(18.95, 2.8, 0, .12, .16, 2.8, t.accent, { flat: true, rx: i * Math.PI / 4 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.glow(19.3, 2.8 + Math.sin(a) * 2.3, Math.cos(a) * 2.3, .16, .16, .16, t.light, 1.4); }
    for (const z of [-3, 3]) {
      b.solid(13.4, .5, z, 2.2, 1, 1.8, t.base); b.box(13.4, 1.06, z, 2.3, .12, 1.9, t.accent);
      for (let i = 0; i < 8; i++) b.cyl(12.6 + (i % 4) * .52, 1.2 + (i % 3) * .06, z - .4 + Math.floor(i / 4) * .8, .17, .17, .2 + (i % 3) * .12, 0xd9b257);
    }
  },
  display(b, t) {
    for (const u of [13, 17.8]) for (const z of [-2.8, 2.8]) {
      b.solid(u, .55, z, 1.5, 1.1, 1.5, t.base); b.box(u, 1.16, z, 1.7, .12, 1.7, t.accent); b.glow(u, 1.24, z, 1.1, .04, 1.1, t.light, .8);
      const k = (u > 15 ? 2 : 0) + (z > 0 ? 1 : 0);
      if (k === 0) b.sph(u, 1.95, z, 1, 1.2, 1, t.accent);
      else if (k === 1) for (const [y, R] of [[1.8, .55], [2.2, .4], [2.55, .24]]) b.ring(u, y, z, R, .09, t.accent);
      else if (k === 2) { b.cyl(u, 2, z, .04, .42, 1.5, t.accent, { seg: 6 }); b.cyl(u, 2.9, z, .2, .04, .3, PALE, { seg: 6 }); }
      else { b.zcyl(u, 1.85, z, .26, 1.2, STEEL); b.box(u, 1.85, z + .1, 1.2, .08, .4, t.accent); b.glow(u, 1.85, z + .66, .24, .24, .08, t.light, 1.8); }
    }
    b.box(20.55, 3.6, 0, .24, 3.8, 7, t.base);
    for (const z of [-2.2, 0, 2.2]) { b.box(20.38, 3.6, z, .1, 2.8, 1.7, t.accent); b.box(20.3, 3.6, z, .06, 2.3, 1.3, DARK); b.glow(20.24, 3.2 + z * .2, z, .04, .5, .7, t.light, .9); }
  },
};

// ---------------------------------------------------------------- ceilings (all above head height)
const CEILINGS = {
  pipes(p, t) { for (const [x, r] of [[-9, .55], [-7.4, .3], [8.2, .7]]) p.zcyl(x, 12.5, -95, r, 36, r > .5 ? t.base : STEEL); for (let z = -108; z <= -82; z += 6.5) for (const x of [-8.3, 8.2]) p.box(x, 13.2, z, 2.6, .5, .4, DARK); },
  lattice(p, t) { for (let z = -108; z <= -82; z += 8.6) for (const q of [-1, 1]) p.box(0, 12.2, z, 40, .22, .22, t.accent, { flat: true, ry: q * .2 }); for (const x of [-13, 0, 13]) p.box(x, 12.45, -95, .24, .24, 30, t.base); },
  gantry(p, t) { for (const x of [-9.5, 9.5]) p.box(x, 11.4, -95, .5, .5, 36, t.accent); p.box(0, 11, -94, 19.6, .7, 1, DARK); p.box(3, 10.2, -94, 1.6, .9, 1.4, t.base); p.box(3, 8.9, -94, .1, 2, .1, STEEL); p.box(3, 7.6, -94, 2.2, 1, 1.8, WOOD); for (let x = -8; x <= 8; x += 2) p.box(x, 11, -93.45, .9, .5, .08, t.accent, { flat: true, rz: .6 }); },
  rings(p, t) { for (const [z, R] of [[-86, 5.5], [-104, 4.5]]) { p.flatRing(0, 11.6, z, R, .28, t.base); p.glowRing(0, 11.35, z, R - .5, .09, t.light); for (const q of [-1, 1]) p.box(q * R, 12.6, z, .12, 2, .12, STEEL); } },
  slats(p, t) { for (let z = -110; z <= -80; z += 3) { p.box(0, 11.9, z, 34, .3, .7, WOOD); if (Math.round(z / 3) % 3 === 0) p.glow(0, 11.66, z, 22, .06, .2, t.light, 1.1); } for (const x of [-16.6, 16.6]) p.box(x, 12.3, -95, .5, .5, 31, t.accent); },
  banners(p, t) { for (const z of [-84, -96, -108]) for (const x of [-11, 11]) { p.box(x, 13.2, z, 3, .16, .16, STEEL); p.box(x, 11.2, z, 2.6, 3.8, .08, t.base); p.box(x, 9.4, z, 2.6, .24, .1, t.accent); p.glow(x, 11.4, z + .07, .7, .7, .04, t.light, 1); p.glow(x, 11.4, z - .07, .7, .7, .04, t.light, 1); } },
};

// ---------------------------------------------------------------- one station
function paint(id, p) {
  const spec = ORBIT_FIT[id], t = ORBIT_THEMES[spec.theme], emblem = EMBLEMS[spec.theme];
  // hangar: banners either side of the control gallery, with the station's mark
  for (const s of [-1, 1]) {
    p.box(s * 31, 12.4, -34.1, 4.6, 13, .12, t.base); p.box(s * 31, 19.1, -34, 5.2, .3, .26, t.accent); p.box(s * 31, 5.8, -34, 4.6, .4, .2, t.accent);
    emblem((u, v, w, h, c, g, rz) => p.box(s * 31 + u * 1.8, 13 + v * 1.8, -33.96, w * 1.8, h * 1.8, .1, c, { flat: true, rz: rz || 0, glow: g || undefined }), t);
    p.glow(s * 8.6, 3, -34.2, .5, 6, .2, t.light, 1.3); p.box(s * 8.6, 6.3, -34.2, 1, .5, .4, t.accent);
  }
  p.box(0, 20.6, -33.7, 21, 3.3, .2, t.base);
  // corridor: a wainscot and a band in the station's colours, its mark between the ribs
  for (const s of [-1, 1]) {
    p.box(s * 3.94, 1.05, -55, .08, 2.1, 33.6, t.base); p.box(s * 3.9, 2.14, -55, .1, .1, 33.6, t.accent);
    p.glow(s * 3.93, 3.3, -55, .06, .12, 33.6, t.light, .9);
  }
  for (let i = 0; i < 3; i++) {
    const s = i % 2 ? -1 : 1, z = -64.75 + i * 13;
    p.box(s * 3.93, 4.35, z, .08, 1.9, 2.2, DARK);
    emblem((u, v, w, h, c, g, rz) => p.box(s * 3.85, 4.35 + v * .85, z - s * u * .85, .06, h * .85, w * .85, c, { flat: true, rx: s * (rz || 0), glow: g || undefined }), t);
  }
  p.box(0, 7.6, -75.35, 9, 1.5, .1, t.base);
  // Every tender and lighter hull has the same four tank blocks in this room (x ±13..19). Lids and a
  // skirt in the station's colours; the hull already makes them solid.
  if (spec.tanks !== false) for (const s of [-1, 1]) for (const z of [-103, -85]) {
    p.box(s * 16, 3.38, z, 5.3, .16, 7.3, t.base); p.box(s * 16, 3.5, z, 4.2, .08, 6.2, t.accent);
    p.box(s * 12.94, .75, z, .1, 1.1, 8.1, t.base); p.box(s * 12.9, 1.34, z, .12, .1, 8.1, t.accent);
  }
  // back room floor border: purely visual, a few centimetres proud of the deck plates
  for (const s of [-1, 1]) { p.glow(s * 4.6, .06, -95, .14, .03, 38, t.light, .8); p.box(s * 15.8, .045, -94, 10, .03, 9.2, t.base); }
  if (spec.mural) {
    p.box(0, 7.6, -114.42, 32, 7.8, .16, t.base); for (const y of [3.6, 11.6]) p.box(0, y, -114.3, 32.6, .3, .2, t.accent);
    emblem((u, v, w, h, c, g, rz) => p.box(u * 3.1, 7.2 + v * 3.1, -114.26, w * 3.1, h * 3.1, .14, c, { flat: true, rz: rz || 0, glow: g || undefined }), t);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.box(s * (6 + i * 2.6), 7.4, -114.28, 1.1, 5.6 - i * .9, .1, i % 2 ? t.accent : DARK);
  }
  for (const [side, kind] of [[-1, spec.left], [1, spec.right]]) if (kind) FITTINGS[kind](p.bay(side), t, id === 'chart-assembly' && kind === 'chart');
  if (spec.ceiling) CEILINGS[spec.ceiling](p, t);
}

// Turns the painter's calls into boxes, meshes, or both.
function painter(kit, boxes) {
  const block = (x, z, w, d, h) => boxes?.push({ x0: x - w / 2, x1: x + w / 2, y0: 0, y1: h, z0: z - d / 2, z1: z + d / 2 });
  const box = (x, y, z, w, h, d, c, o) => kit?.box(x, y, z, w, h, d, c, o || { flat: true });
  const glow = (x, y, z, w, h, d, c, g = 1.4) => kit?.box(x, y, z, w, h, d, c, { glow: g });
  const p = {
    box, glow, block,
    solid(x, y, z, w, h, d, c) { box(x, y, z, w, h, d, c); boxes?.push({ x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2, z0: z - d / 2, z1: z + d / 2 }); },
    cyl: (x, y, z, rt, rb, h, c, o) => kit?.cyl(x, y, z, rt, rb, h, c, { seg: 10, flat: true, ...o }),
    glowCyl: (x, y, z, r, h, c, g) => kit?.cyl(x, y, z, r, r, h, c, { seg: 14, glow: g }),
    zcyl: (x, y, z, r, len, c) => kit?.cyl(x, y, z, r, r, len, c, { seg: 8, rx: HALF, flat: true }),
    sph: (x, y, z, w, h, d, c) => kit?.sph(x, y, z, w, h, d, c, { flat: true }),
    flatRing: (x, y, z, R, r, c) => kit?.tor(x, y, z, R, r, c, { rx: HALF, rs: 4, seg: 24, flat: true }),
    glowRing: (x, y, z, R, r, c) => kit?.tor(x, y, z, R, r, c, { rx: HALF, rs: 4, seg: 24, glow: 1.6 }),
    // a disc facing along x, for wall fittings
    disc: (x, y, z, r, thick, c) => kit?.cyl(x, y, z, r, r, thick, c, { seg: 20, rz: HALF, flat: true }),
    bay(side) {
      const X = u => side * u, Z = z => z - 94;
      return {
        solid: (u, y, z, w, h, d, c) => p.solid(X(u), y, Z(z), w, h, d, c),
        block: (u, z, w, d, h) => block(X(u), Z(z), w, d, h),
        box: (u, y, z, w, h, d, c, o) => box(X(u), y, Z(z), w, h, d, c, o && o.rz ? { ...o, rz: side * o.rz } : o),
        glow: (u, y, z, w, h, d, c, g) => glow(X(u), y, Z(z), w, h, d, c, g),
        cyl: (u, y, z, rt, rb, h, c, o) => p.cyl(X(u), y, Z(z), rt, rb, h, c, o),
        glowCyl: (u, y, z, r, h, c, g) => p.glowCyl(X(u), y, Z(z), r, h, c, g),
        zcyl: (u, y, z, r, len, c) => p.zcyl(X(u), y, Z(z), r, len, c),
        sph: (u, y, z, w, h, d, c) => p.sph(X(u), y, Z(z), w, h, d, c),
        disc: (u, y, z, r, thick, c) => p.disc(X(u), y, Z(z), r, thick, c),
        // a ring lying flat, tilted by `tilt`, or standing across z when `upright`
        ring: (u, y, z, R, r, c, tilt = 0, upright = false) => kit?.tor(X(u), y, Z(z), R, r, c, { rx: upright ? 0 : HALF + tilt, rs: 4, seg: 16, flat: true }),
      };
    },
  };
  return p;
}

// Solid fittings in the dock's own coordinates.
export function orbitInteriorLayout(id) {
  const boxes = [];
  if (Object.hasOwn(ORBIT_FIT, id)) paint(id, painter(null, boxes));
  return boxes;
}

// Where those coordinates sit in the world for a registered facility place.
export const orbitOrigin = pl => [pl.mouth.x, pl.y, pl.mouth.z - 35];

export function orbitSigns(id) {
  const { title, purpose, theme } = ORBIT_FIT[id], color = '#' + ORBIT_THEMES[theme].light.toString(16).padStart(6, '0');
  return [
    { at: [0, 21.15, -33.55], text: title, w: 18, h: 1.5, color, back: false },
    { at: [0, 19.75, -33.55], text: purpose, w: 13, h: 1.05, color, back: false },
    { at: [0, 7.65, -34.3], text: purpose + ' →', w: 8.4, h: 1.05, color, back: false },
    // two-sided: the back face is the one read from inside the room
    { at: [0, 7.6, -75.42], text: title, w: 8, h: 1.1, color },
    ...(id === 'chart-assembly' ? [{at:[20.43,3.4,-94],text:'PUBLIC ARCHIVE · ASK AT DESK',w:6,h:.7,color,side:1,back:false}] : []),
    ...(ORBIT_FIT[id].mural ? [{ at: [0, 10.95, -114.2], text: title, w: 14, h: 1.1, color, back: false }] : []),
  ];
}

export function buildOrbitInterior(id) {
  const kit = new Kit();
  paint(id, painter(kit, null));
  const group = kit.build({ compact: true, cast: false, receive: false, mat: mats.hull });
  group.name = `Orbital interior · ${id}`;
  group.add(signAtlas(orbitSigns(id)));
  group.traverse(o => { o.castShadow = false; o.userData.noShadow = true; });
  return group;
}

// Collision is registered once, before play, so a mesh that is late or released can never strand
// anyone. The place shares its box array with the facility's collision provider.
export function furnishOrbitPlaces(places) {
  let count = 0;
  for (const pl of places) {
    if (!pl.cap || pl.furnished || !Object.hasOwn(ORBIT_FIT, pl.id)) continue;
    const [ox, oy, oz] = orbitOrigin(pl);
    for (const b of orbitInteriorLayout(pl.id)) { pl.boxes.push({ x0: ox + b.x0, x1: ox + b.x1, y0: oy + b.y0, y1: oy + b.y1, z0: oz + b.z0, z1: oz + b.z1 }); count++; }
    // One light over each furnished bay. There are only three live light slots, so these sit deep in
    // the back room, where they cannot take one from the hangar or the corridor.
    const spec = ORBIT_FIT[pl.id];
    for (const [s, kind] of [[-1, spec.left], [1, spec.right]]) if (kind) pl.lamps.push([ox + s * 14.5, oy + 6, oz - 94, ORBIT_THEMES[spec.theme].light]);
    pl.furnished = true;
  }
  return count;
}

// Only the facility the camera is near holds meshes. NEAR is past the landing approach, so the
// station's name reads from outside the mouth.
const NEAR = 320, FAR = 420;
// The tender/lighter back room has opaque deck, roof, side and rear walls,
// and only the 6 x 5m corridor doorway at its front. Cull *other* distant
// orbital facilities only when the render eye is inside this exact room and
// its frustum cannot intersect an intentionally conservative doorway box.
// Never cull through the entrance, during flight or for exterior photographs.
const frustum = new THREE.Frustum(), clipMatrix = new THREE.Matrix4(), portal = new THREE.Box3();
export function enclosedOrbitRoomView(pl, camera) {
  if (!pl?.cap?.alive || !['tender', 'lighter'].includes(pl.cap.type) || !Object.hasOwn(ORBIT_FIT, pl.id)) return false;
  const [x, y, z] = orbitOrigin(pl), eye = camera.position;
  if (Math.abs(eye.x - x) >= 21.5 || eye.y - y <= .5 || eye.y - y >= 13.5 || eye.z - z <= -114.5 || eye.z - z >= -76) return false;
  camera.updateMatrixWorld();
  clipMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(clipMatrix);
  portal.min.set(x - 3.5, y - .35, z - 75.5);
  portal.max.set(x + 3.5, y + 5.5, z - 71.5);
  return !frustum.intersectsBox(portal);
}
export function createOrbitInteriorDressing() {
  let current = null, group = null, mouth = new THREE.Vector3();
  function clear() {
    if (!group) return;
    group.removeFromParent();
    group.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } });
    group = current = null;
  }
  return {
    clear,
    update(places, zone, camera) {
      if (current) {
        if (current.zone === zone && current.cap.alive && mouth.copy(current.mouth).distanceTo(camera) < FAR) return;
        clear();
      }
      const pl = places.find(k => k.zone === zone && k.cap?.alive && Object.hasOwn(ORBIT_FIT, k.id) && k.mouth.distanceTo(camera) < NEAR);
      if (!pl) return;
      const [ox, oy, oz] = orbitOrigin(pl), at = pl.cap.group.position;
      group = buildOrbitInterior(pl.id); group.position.set(ox - at.x, oy - at.y, oz - at.z);
      pl.cap.group.add(group); current = pl; mouth.copy(pl.mouth);
    },
    render(places, zone, mode, camera, draw) {
      if (mode !== 'foot' || current?.zone !== zone || !enclosedOrbitRoomView(current, camera)) return draw();
      // Outside hulls cannot appear through any pixel of this opaque room.
      // Keep nearby groups, the current hull, and any already-hidden state;
      // visibility is restored even if WebGL throws. No simulation or save
      // state, collision, shadows of the current room or streaming changes.
      const hidden = [];
      for (const pl of places) {
        const cap = pl.cap;
        if (pl.zone !== zone || cap === current.cap || !cap?.group?.visible ||
            !cap.pos || !Number.isFinite(cap.r) ||
            cap.pos.distanceTo(camera.position) <= Math.max(cap.r, 500) + 200) continue;
        hidden.push(cap.group); cap.group.visible = false;
      }
      try { return draw(); } finally { for (const o of hidden) o.visible = true; }
    },
    stats() {
      let draws = 0, triangles = 0;
      group?.traverse(o => { if (o.isMesh) { draws++; triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; } });
      return { id: current?.id || null, draws, triangles };
    },
  };
}
