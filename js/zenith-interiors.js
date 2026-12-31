// What makes each Zenith deck its own place: ceiling structure, wall bays, floor
// pattern, a hung landmark, fitted rooms, category displays behind the merchants
// and overhead signs. One layout per deck feeds both the permanent collision and
// the streamed meshes, so a solid thing is always where it is drawn.
// Zenith-local metres; every height below is above the deck's own floor.
import { Kit, rng } from './core.js';
import { zenithDeckMaterial } from './zenith-visuals.js';
import { ZENITH_PAVILIONS, ZENITH_ROOMS } from './zenith-pavilions.js';
import { RETAIL_BAYS } from './zenith-commercial.js';
import { signAtlas } from './sign-atlas.js';

const FLOOR = { undercurrent: -24, meridian: -12, exchange: 0, crown: 12, grand: 60 };
const DARK = 0x1d1c26, IRON = 0x3a3330, COPPER = 0x9a6438, AMBER = 0xffc870, HAZARD = 0xd9a62e,
  PLUM = 0x3b2a55, MAGENTA = 0xd65ad8, BLUE = 0x4a93ff, IVORY = 0xd9d5bf, JADE = 0x4f7d66,
  LEAF = 0x5f9a58, ROYAL = 0x2c467e, PLATINUM = 0xc9d3e0, CRIMSON = 0xa8364a, WARM = 0xffe6c0;
const GOODS = [0xb8683a, 0x6f8f6a, 0xc7a35a, 0x5f7f9c, 0x9a5668, 0xd8cdb0];
// Wall bays sit between the public exhibits, which stand every ten metres.
const BAYS = [-76, -56, -36, -16, 4];
export const ROOM_NAMES = Object.freeze({
  'market-pack': 'PROVISIONS', 'trade-clerk': 'MARKET LEDGER', 'arcade-table': 'SKYWAY ARCADE',
  'garden-table': 'CIRCUIT GARDEN', 'fleet-bench': 'SHIP FITTING', 'drive-bench': 'GROUND VEHICLES',
  'crown-garden': 'STRATEGY SALON', 'crown-codex': 'GALLERY COLLECTIONS',
  'grand-atlas': 'STAR CHARTS', 'grand-contracts': 'EXPEDITION CONTRACTS',
});
// Heights of the room fronts built by zenith-pavilions.js, by roof style.
const HEADER = { awning: 3.7, stage: 4.3, duct: 4.15, garden: 3.6, ceremonial: 5.95 };
const BACK = { awning: 3.5, stage: 4, duct: 3.9, garden: 2.8, ceremonial: 5.7 };

// A deck's painter. `solid` pieces are also reported to `hit`.
function painter(y0, kit, hit) {
  const report = (x, y, z, w, h, d) => hit?.({ x0: x - w / 2, x1: x + w / 2, y0: y0 + y - h / 2, y1: y0 + y + h / 2, z0: z - d / 2, z1: z + d / 2 });
  return {
    box(x, y, z, w, h, d, c, o) { kit?.box(x, y0 + y, z, w, h, d, c, { flat: true, ...o }); },
    solid(x, y, z, w, h, d, c, o) { this.box(x, y, z, w, h, d, c, o); report(x, y, z, w, h, d); },
    block(x, y, z, w, h, d) { report(x, y, z, w, h, d); },
    glow(x, y, z, w, h, d, c, o) { kit?.box(x, y0 + y, z, w, h, d, c, { glow: 1.4, ...o }); },
    taper(x, y, z, w, h, d, tx, tz, c, o) { kit?.taper(x, y0 + y, z, w, h, d, tx, tz, c, { flat: true, ...o }); },
    ring(x, y, z, R, r, c, o = {}) { kit?.tor(x, y0 + y, z, R, r, c, { rs: 4, seg: 32, ...o }); },
    ball(x, y, z, s, c, o) { kit?.sph(x, y0 + y, z, s, s, s, c, o); },
  };
}

// Rows of goods on a shelf that runs along x (axis 'x') or z.
function goods(p, x, y, z, length, axis, seed) {
  const r = rng(seed), n = Math.max(1, Math.floor(length / .75));
  for (let i = 0; i < n; i++) {
    const at = -length / 2 + (i + .5) * length / n, h = .28 + r() * .32, c = GOODS[Math.floor(r() * GOODS.length)];
    if (axis === 'x') p.box(x + at, y + h / 2, z, .46, h, .34, c); else p.box(x, y + h / 2, z + at, .34, h, .46, c);
  }
}

function undercurrent(p) {
  // Freight hall: steel trusses, service pipes, caged lamps and a slung container.
  for (const z of [-72, -52, -32, -12, 8]) {
    p.box(0, 9.55, z, 86, .3, .45, COPPER); p.box(0, 8.05, z, 86, .22, .34, COPPER);
    for (let x = -40; x <= 40; x += 8) {
      p.box(x, 8.8, z, .2, 1.5, .2, IRON);
      if (x < 40) p.box(x + 4, 8.8, z, 8.1, .14, .14, IRON, { rz: (x / 8) % 2 ? .18 : -.18 });
    }
  }
  for (const [x, c] of [[-20, COPPER], [-18.6, IRON], [20, COPPER], [38, 0x5f7a66]]) p.box(x, 9.25, -36, .55, .55, 96, c);
  for (const x of [-26, -12, 12, 26]) for (const z of [-62, -42, -22, -2]) {
    p.box(x, 8.45, z, .09, 2.3, .09, DARK); p.taper(x, 7.2, z, 1.5, .5, 1.5, .45, .45, IRON); p.glow(x, 6.9, z, .7, .12, .7, AMBER);
  }
  for (const x of [-3, 3]) p.box(x, 9.0, -36, .3, .35, 94, IRON);
  p.box(0, 8.7, -30, 7, .4, 1.6, HAZARD);
  for (const x of [-2, 2]) for (const z of [-30.6, -29.4]) p.box(x, 7.9, z, .08, 1.4, .08, DARK);
  p.box(0, 6.45, -30, 5.2, 1.9, 9, 0x8d4a35);
  for (let z = -34; z <= -26; z += 1.6) for (const s of [-1, 1]) p.box(s * 2.66, 6.45, z, .14, 1.75, .3, 0x6f3a2a);
  p.box(0, 7.45, -30, 5.35, .12, 9.15, COPPER); p.glow(0, 5.47, -30, 3.8, .06, .3, AMBER);
  // Freight racking and shuttered loading doors down both walls.
  BAYS.forEach((z, i) => { for (const s of [-1, 1]) {
    if ((i + (s > 0 ? 1 : 0)) % 2) {
      for (const dz of [-2.5, 0, 2.5]) for (const x of [41.2, 42.7]) p.box(s * x, 2.55, z + dz, .16, 5.1, .16, IRON);
      for (const y of [.35, 1.95, 3.55]) { p.box(s * 41.95, y, z, 1.9, .14, 5.3, COPPER); goods(p, s * 41.9, y + .07, z, 4.8, 'z', 90 + i * 7 + s + y * 10); }
      p.block(s * 41.95, 2.55, z, 1.9, 5.1, 5.3);
    } else {
      p.solid(s * 42.75, 2.4, z, .4, 4.8, 5.4, 0x6c5b4a);
      for (let y = .5; y < 4.4; y += .55) p.box(s * 42.52, y, z, .1, .14, 4.8, 0x8c775c);
      for (let k = 0; k < 6; k++) p.box(s * 42.5, 4.85, z - 2.3 + k * .92, .14, .42, .5, k % 2 ? DARK : HAZARD, { rx: .55 });
      p.glow(s * 42.5, 5.45, z, .1, .14, 2.2, AMBER);
    }
  } });
  // Painted keep-clear outline under the slung load.
  for (let z = -35; z <= -25; z += 2) for (const x of [-4, 4]) p.box(x, .03, z, .3, .025, 1.2, HAZARD);
  for (let x = -3; x <= 3; x += 2) for (const z of [-36.3, -23.7]) p.box(x, .03, z, 1.2, .025, .3, HAZARD);
}

function meridian(p) {
  // Entertainment hall: hung neon rings over a tiled floor, screen walls, cabinets.
  for (const [R, y, c] of [[4, 7.4, MAGENTA], [7.5, 8.2, BLUE], [11, 9, MAGENTA]]) {
    p.ring(0, y, -24, R, .16, c, { rx: Math.PI / 2, glow: 1.4 });
    p.ring(0, y + .3, -24, R, .26, PLUM, { rx: Math.PI / 2 });
    for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.box(x * R, (y + 10) / 2 + .1, -24 + z * R, .09, 10 - y, .09, DARK);
  }
  p.ball(0, 7.6, -24, 1.6, 0xb7a6e8); p.glow(0, 6.75, -24, .5, .08, .5, WARM);
  // Coffer beams under the dark slab, so the hall reads as a room.
  for (let z = -78; z <= 8; z += 14.5) p.box(0, 9.86, z, 86, .24, .4, 0x584275);
  for (const x of [-30, -15, 15, 30]) p.box(x, 9.9, -36, .4, .18, 96, 0x584275);
  for (const s of [-1, 1]) for (let z = -76, i = 0; z <= 8; z += 12, i++) {
    p.box(s * 24, 9.75, z, 14, .18, .5, PLUM, { ry: s * (i % 2 ? .5 : -.5) });
    p.glow(s * 24, 9.6, z, 12, .06, .16, i % 2 ? BLUE : MAGENTA, { ry: s * (i % 2 ? .5 : -.5) });
  }
  for (let x = -7; x <= 7; x += 2) for (let z = -33; z <= -15; z += 2)
    if (((x + 7) / 2 + (z + 33) / 2) % 2 === 0) p.box(x, .028, z, 1.9, .02, 1.9, (x + z) % 3 ? 0x6b3f86 : 0x35528c);
  BAYS.forEach((z, i) => { for (const s of [-1, 1]) {
    p.box(s * 42.85, 3.9, z, .2, 4.6, 6.2, DARK);
    p.glow(s * 42.7, 6.3, z, .06, .12, 6.2, i % 2 ? BLUE : MAGENTA);
    const r = rng(300 + i * 5 + s);
    for (let k = 0; k < 9; k++) {
      const h = .5 + r() * 2.8;
      p.glow(s * 42.72, 1.9 + h / 2, z - 2.6 + k * .65, .05, h, .4, k % 3 === 0 ? MAGENTA : k % 3 === 1 ? BLUE : 0x7d5fd0);
    }
    // Two upright play cabinets under each screen.
    for (const dz of [-1.4, 1.4]) {
      p.solid(s * 41.75, 1.05, z + dz, 1.3, 2.1, 1.5, PLUM);
      p.taper(s * 41.75, 2.3, z + dz, 1.3, .4, 1.5, .7, .9, 0x6d4a96);
      p.glow(s * 41.07, 1.45, z + dz, .05, .7, 1.1, dz < 0 ? BLUE : MAGENTA);
      p.box(s * 40.98, .95, z + dz, .34, .14, 1.2, DARK);
      p.glow(s * 40.95, 1.04, z + dz - .25, .09, .05, .09, AMBER);
    }
  } });
}

function exchange() {
  // Silver concourse: a category display inside every merchant booth. The shelf
  // heights match the licensed booth model's own, at 1.12 and 1.94 m.
  const shelves = (p, side, z, seed, ys = [1.14, 1.96]) => {
    for (const y of ys) { p.box(side * 42.35, y, z, .5, .08, 9.4, 0xb9c6cc); goods(p, side * 42.3, y + .04, z, 9, 'z', seed + y * 8); }
  };
  const rail = (p, side, z, y, c) => p.box(side * 42.35, y, z, .12, .12, 9.4, c);
  const fit = {
    provisions: (p, s, z) => shelves(p, s, z, 11),
    market0: (p, s, z) => { // pantry: preserving jars and hung produce
      shelves(p, s, z, 23); rail(p, s, z, 3.5, COPPER);
      for (let i = 0; i < 9; i++) p.ball(s * 42.3, 3.1 - (i % 3) * .1, z - 4 + i, .42, [0xb8683a, 0x8aa05a, 0xc94f4f][i % 3]);
    },
    market1: (p, s, z) => { // clinic: separate cabinet doors on a dark frame, a lit cross, a lamp bar
      p.box(s * 42.5, 2.15, z, .2, 2.5, 9.4, 0x2b3a44);
      for (const i of [-2, -1, 1, 2]) {
        p.box(s * 42.36, 2.15, z + i * 1.85, .2, 2.2, 1.5, 0x8fa6ac);
        p.box(s * 42.24, 2.15, z + i * 1.85 - Math.sign(i) * .5, .06, .6, .1, 0x22303a);
      }
      p.glow(s * 42.34, 2.2, z, .06, 1.3, .44, 0x45d6a8); p.glow(s * 42.34, 2.2, z, .06, .44, 1.3, 0x45d6a8);
      p.glow(s * 42.3, 3.55, z, .12, .14, 8.6, 0xbdf6ee);
    },
    market2: (p, s, z) => { // fabrication: tool board with hung tools
      p.box(s * 42.5, 2.35, z, .2, 2.4, 9.4, 0x4d5a60);
      for (let i = 0; i < 11; i++) { const h = .5 + (i * 7 % 5) * .22; p.box(s * 42.3, 3.3 - h / 2, z - 4.2 + i * .84, .1, h, .13, 0xc7ced2); p.box(s * 42.3, 3.3 - h, z - 4.2 + i * .84, .14, .16, .42, i % 2 ? HAZARD : 0x71868f); }
    },
    market3: (p, s, z) => { // chandlery: cable coils and spare actuator tubes
      for (let i = -3; i <= 3; i++) p.ring(s * 42.35, 2.9, z + i * 1.3, .5, .11, i % 2 ? 0x2b2f36 : COPPER, { ry: Math.PI / 2, seg: 14 });
      for (let i = -4; i <= 4; i++) p.box(s * 42.35, 1.75, z + i, .26, 1.1, .26, i % 2 ? 0x8fa6b4 : 0xd0d8dc);
    },
    market4: (p, s, z) => { // motor gallery: wheels and aerofoil vanes on show
      for (let i = -1; i <= 1; i++) {
        p.ring(s * 42.3, 2.15, z + i * 3, .72, .24, 0x22242b, { ry: Math.PI / 2, seg: 18 });
        p.box(s * 42.3, 2.15, z + i * 3, .18, .22, 1.05, 0xd0d8dc); p.box(s * 42.3, 2.15, z + i * 3, .18, 1.05, .22, 0xd0d8dc);
      }
      for (const dz of [-1.5, 1.5]) p.box(s * 42.3, 3.3, z + dz, .14, .28, 2.3, 0x792ce8, { rx: dz * .12 });
    },
    market5: (p, s, z) => { // collectibles: lit cabinets, one curio each
      for (let i = -2; i <= 2; i++) {
        p.box(s * 42.4, 2.3, z + i * 1.9, .34, 2.2, 1.5, 0x252233); p.glow(s * 42.2, 3.35, z + i * 1.9, .05, .05, 1.2, 0xc9a8ff);
        p.taper(s * 42.15, 2.05, z + i * 1.9, .3, .65, .5, i % 2 ? .25 : 1, i % 2 ? .25 : 1, GOODS[(i + 2) % GOODS.length]);
        p.box(s * 42.15, 1.65, z + i * 1.9, .35, .1, .9, PLATINUM);
      }
    },
    dining: (p, s, z) => { // table: crockery shelf, hanging lamps, menu panel
      shelves(p, s, z, 41, [1.14]); p.box(s * 42.45, 3, z, .12, 1.4, 4.4, DARK);
      for (let i = 0; i < 5; i++) p.glow(s * 42.35, 3.5 - i * .25, z, .03, .06, 3.6 - (i % 3) * .7, WARM);
      for (const dz of [-3.6, 3.6]) { p.box(s * 41.4, 4.1, z + dz, .05, 1, .05, DARK); p.taper(s * 41.4, 3.5, z + dz, .7, .35, .7, .4, .4, COPPER); p.glow(s * 41.4, 3.3, z + dz, .3, .06, .3, AMBER); }
    },
    outfitter: (p, s, z) => { // hung coats on a rail, folded stock above
      rail(p, s, z, 3.2, PLATINUM);
      for (let i = 0; i < 10; i++) { const c = [0x6b4d8f, 0x3f6a72, 0x8f4a4a, 0x55606e][i % 4]; p.taper(s * 42.3, 2.4, z - 4.3 + i * .95, .35, 1.5, .62, .75, .55, c); p.box(s * 42.3, 3.15, z - 4.3 + i * .95, .06, .1, .5, 0x22242b); }
      p.box(s * 42.35, 3.65, z, .5, .08, 9.4, 0xb9c6cc); goods(p, s * 42.3, 3.69, z, 9, 'z', 52);
    },
    salvage: (p, s, z) => { // bins of sorted plate and pipe
      const r = rng(61);
      for (let i = -2; i <= 2; i++) { p.box(s * 42.3, 1.65, z + i * 1.9, .6, .7, 1.7, 0x5d5648); for (let k = 0; k < 5; k++) p.box(s * 42.25, 2.05 + r() * .25, z + i * 1.9 - .6 + k * .3, .4, .12, .5, r() > .5 ? 0x9a6438 : 0x8b959a, { rx: r() - .5, ry: r() - .5 }); }
      for (let i = 0; i < 6; i++) p.box(s * 42.35, 2.9 + (i % 2) * .35, z - 3 + i * 1.2, .16, .16, 2.4, i % 2 ? 0x8b959a : COPPER, { rx: i % 3 * .12 - .12 });
    },
    atelier: (p, s, z) => { // bolts of cloth and two display forms
      for (let y = 0; y < 3; y++) for (let i = 0; i < 6; i++) p.box(s * 42.35, 2 + y * .5, z - 1.6 + i * .65, .5, .36, .5, [0x8c5fb3, 0xd8a5c0, 0x5f7f9c, 0xd9d5bf, 0x6f8f6a, 0xb8683a][(i + y) % 6]);
      for (const dz of [-3.4, 3.4]) { p.box(s * 42.3, 1.7, z + dz, .1, .8, .1, PLATINUM); p.taper(s * 42.3, 2.65, z + dz, .45, 1.15, .8, .7, .6, dz < 0 ? 0x792ce8 : 0xd9d5bf); p.ball(s * 42.3, 3.45, z + dz, .34, IVORY); }
    },
  };
  return fit;
}

function crown(p) {
  // Salon: coffered ivory ceiling, lanterns, a tiered chandelier, garden walls.
  for (let z = -80; z <= 16; z += 16) p.box(0, 13.6, z, 90, .5, .9, IVORY);
  for (const x of [-30, -15, 0, 15, 30]) p.box(x, 13.75, -35, .7, .45, 104, IVORY);
  for (const x of [-37.5, -22.5, -7.5, 7.5, 22.5, 37.5]) for (let z = -72; z <= 8; z += 16) {
    p.box(x, 13.9, z, 8, .08, 8, JADE, { ry: Math.PI / 4 }); p.glow(x, 13.83, z, 1.6, .04, 1.6, WARM, { ry: Math.PI / 4 });
  }
  for (const x of [-15, 15]) for (const z of [-64, -48, -16, 0]) {
    p.box(x, 11.3, z, .07, 4.4, .07, DARK); p.taper(x, 8.85, z, .9, .7, .9, .5, .5, IVORY); p.glow(x, 8.45, z, .55, .14, .55, WARM); p.taper(x, 8.2, z, .5, .35, .5, 1.9, 1.9, COPPER);
  }
  for (const [R, y] of [[3.2, 9.2], [2.1, 10], [1.1, 10.8]]) {
    p.ring(0, y, -24, R, .12, 0xc7a35a, { rx: Math.PI / 2 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; p.glow(Math.cos(a) * R, y - .35, -24 + Math.sin(a) * R, .12, .45, .12, WARM); }
  }
  p.box(0, 12.3, -24, .1, 3, .1, 0xc7a35a);
  // Planted bays and framed gallery pieces between the window piers.
  for (const [i, z] of [-75.5, -54.5, -36.5].entries()) for (const s of [-1, 1]) {
    p.solid(s * 44.1, .5, z, 1.3, 1, 7, IVORY); p.box(s * 44.1, 1.03, z, 1.1, .1, 6.6, 0x4a3a2a);
    const r = rng(500 + i * 3 + s);
    for (let k = 0; k < 7; k++) { const h = .7 + r() * 1.5; p.taper(s * 44.1, 1.05 + h / 2, z - 2.7 + k * .9, .75, h, .75, .2, .2, k % 2 ? LEAF : JADE); }
  }
  for (const [i, z] of [-75.5, -54.5, -33.5, -12.5].entries()) for (const s of [-1, 1]) {
    p.box(s * 44.9, 11.6, z, .15, 2.8, 4.6, 0xc7a35a); p.box(s * 44.8, 11.6, z, .1, 2.4, 4.2, [0x40625a, 0x6a4f72, 0x3f5a7a, 0x7a5a42][i]);
    p.glow(s * 44.72, 11.2, z + (i - 1.5) * .5, .03, .07, 3, WARM); p.box(s * 44.7, 11.9, z - (i - 1.5) * .4, .03, .9, .9, IVORY, { rx: Math.PI / 4 });
  }
  // Ivory and jade floor lozenges mark the walk to the salons.
  for (let z = -52; z <= -8; z += 11) for (const x of [-9, 9]) p.box(x, .03, z, 1.7, .02, 1.7, IVORY, { ry: Math.PI / 4 });
}

function grand(p) {
  // Observation hall: vaulted ribs, a star ceiling, a hung orrery and banners.
  for (const z of [-80, -65, -50, -35, -20, -5, 10]) for (const s of [-1, 1]) {
    p.box(s * 36, 9.25, z, 14.6, .5, .7, PLATINUM, { rz: -s * .09 });
    p.box(s * 22, 10.25, z, 14.4, .45, .7, PLATINUM, { rz: -s * .05 });
    p.box(s * 7.6, 10.7, z, 15, .4, .7, PLATINUM, { rz: -s * .012 });
    p.glow(s * 22, 9.99, z, 13, .06, .2, 0x9cc4ff, { rz: -s * .05 });
  }
  const stars = rng(77);
  for (let i = 0; i < 110; i++) { const x = (stars() - .5) * 74, z = -82 + stars() * 90, s = .12 + stars() * .24; p.glow(x, 10.96, z, s, .03, s, stars() > .8 ? 0xffd9a0 : 0xbfd8ff, { ry: .78 }); }
  p.box(0, 10, -24, .14, 2, .14, PLATINUM); p.glow(0, 8.6, -24, .9, .9, .9, 0xffd488, { ry: .78, rx: .6 });
  p.ball(0, 8.6, -24, 1.5, 0xe0b76a);
  for (const [R, rx, rz, size, c] of [[2.4, 1.45, .2, .55, 0x7aa7d9], [3.8, 1.72, -.16, .85, 0xb8a0d0], [5.4, 1.53, .1, .65, 0xc96d55]]) {
    p.ring(0, 8.6, -24, R, .05, PLATINUM, { rx, rz, seg: 36 }); p.ball(R * Math.cos(rz), 8.6 + R * Math.sin(rz), -24, size, c);
  }
  for (const z of [-70, -60, -50, -40, -30, -20, -10, 0]) for (const s of [-1, 1]) {
    p.solid(s * 42.75, 5.5, z, .5, 11, .8, PLATINUM); p.glow(s * 42.45, 5, z, .06, 6.4, .12, 0x9cc4ff);
    if (z % 20) continue;
    p.box(s * 42.4, 8.9, z + 2.4, .08, 3.2, 2.2, ROYAL); p.box(s * 42.33, 9.2, z + 2.4, .03, .85, .85, PLATINUM, { rx: Math.PI / 4 });
    p.box(s * 42.34, 7.5, z + 2.4, .03, .18, 2.2, CRIMSON);
  }
  // Compass rose set into the floor at the lift end.
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, long = i % 2 ? 2.4 : 4.4;
    p.box(Math.sin(a) * long / 2, .034 + i % 2 * .002, -62 + Math.cos(a) * long / 2, .42, .02, long, i % 2 ? CRIMSON : PLATINUM, { ry: a });
  }
}

// The ten rooms: a fitted back wall behind the counter, stock along the open
// side of each room, a rug and a back-wall light. The centre line stays clear.
function room(p, r, spec) {
  const a = ZENITH_PAVILIONS.find(q => q.id === r.pavilion), cx = (r.left + r.right) / 2, w = r.right - r.left;
  const back = r.back + .46, high = Math.min(2.35, BACK[r.roof] - .5), lit = r.roof === 'garden' ? 2.45 : BACK[r.roof] - .3;
  const sides = [r.left + .72, r.right - .72], deep = a.z - .9, long = Math.min(2.6, r.front - .7 - deep), mid = deep + long / 2;
  p.box(cx, .022, (r.back + r.front) / 2 + 1, w - 2.4, .016, r.front - r.back - 3, spec.rug);
  p.glow(cx, lit, r.back + .2, w - 1.4, .08, .05, spec.light);
  p.block(cx, high / 2, back, w - .8, high, .56);
  spec.back(p, cx, back, w - .8, high);
  sides.forEach((x, i) => { p.block(x, .7, mid, .9, 1.4, long); spec.side(p, x, mid, long, i ? -1 : 1); });
}
const rack = (frame, seed) => (p, x, z, w, h) => {
  for (const dx of [-w / 2, 0, w / 2]) p.box(x + dx, h / 2, z, .12, h, .55, frame);
  for (const y of [.5, 1.15, 1.8].filter(y => y < h - .2)) { p.box(x, y, z, w, .07, .55, frame); goods(p, x, y + .035, z, w - .4, 'x', seed + y * 9); }
};
const screen = (frame, inks) => (p, x, z, w, h) => {
  p.box(x, h / 2, z - .12, w, h, .2, frame);
  const r = rng(Math.round(x * 31 + z));
  for (let i = 0; i < 30; i++) p.glow(x + (r() - .5) * (w - .6), .5 + r() * (h - .75), z + .01, .18 + r() * .7, .09, .02, inks[i % inks.length]);
};
const crates = (c, seed) => (p, x, z, long) => {
  const r = rng(seed);
  for (let i = 0; i < 3; i++) { const dz = -long / 2 + .45 + i * (long - .9) / 2, h = .55 + r() * .3; p.box(x, h / 2, z + dz, .82, h, .8, c); p.box(x, h + .03, z + dz, .86, .06, .84, IRON); if (r() > .4) p.box(x, h + .3, z + dz, .55, .45, .55, GOODS[i]); }
};
const bench = (seat, top) => (p, x, z, long, inward) => {
  p.box(x, .28, z, .8, .56, long, seat); p.box(x - inward * .32, .9, z, .18, .72, long, top);
};
const planter = (p, x, z, long) => {
  p.box(x, .35, z, .85, .7, long, IVORY);
  for (let i = 0; i < 3; i++) p.taper(x, 1.2 + i % 2 * .25, z - long / 2 + .45 + i * (long - .9) / 2, .7, 1.05 + i % 2 * .5, .7, .18, .18, i % 2 ? LEAF : JADE);
};
const cabinet = (body, ink) => (p, x, z, long, inward) => {
  for (const dz of [-long / 4, long / 4]) { p.box(x, .9, z + dz, .8, 1.8, long / 2 - .2, body); p.glow(x + inward * .42, 1.25, z + dz, .03, .6, long / 2 - .55, ink); p.box(x + inward * .48, .8, z + dz, .18, .08, long / 2 - .45, DARK); }
};
const cases = (p, x, z, long) => {
  for (let i = 0; i < 2; i++) { const dz = -long / 4 + i * long / 2; p.box(x, .45, z + dz, .8, .9, .9, 0x2f3b4a); p.box(x, .93, z + dz, .86, .06, .96, PLATINUM); p.taper(x, 1.22, z + dz, .34, .52, .34, .2, .2, i ? 0xc7a35a : 0x7aa7d9); p.glow(x, .98, z + dz, .5, .02, .5, WARM); }
};
const ROOM_FIT = {
  'market-pack': { rug: 0x6b3d2a, light: AMBER, back: rack(COPPER, 3), side: crates(0x80603c, 5) },
  'trade-clerk': { rug: 0x4d3a2c, light: AMBER, back: screen(DARK, [AMBER, 0x9fe0a0, 0xffe6c0]), side: bench(COPPER, IRON) },
  'arcade-table': { rug: 0x6b3f86, light: MAGENTA, back: screen(PLUM, [MAGENTA, BLUE, AMBER]), side: cabinet(PLUM, BLUE) },
  'garden-table': { rug: 0x35528c, light: BLUE, back: screen(DARK, [0x9fe0a0, BLUE]), side: bench(PLUM, 0x6d4a96) },
  'fleet-bench': { rug: 0x54646c, light: 0xbfe8f0, back: rack(0x8fa5aa, 13), side: crates(0x6b8590, 17) },
  'drive-bench': { rug: 0x54646c, light: 0xbfe8f0, back: screen(0x2c3a42, [0x87dce1, PLATINUM]), side: (p, x, z, long) => {
    for (const dz of [-long / 4, long / 4]) for (let y = .14; y < 1.1; y += .28) p.box(x, y, z + dz, .78, .24, .78, 0x22242b, { ry: y * 2 });
  } },
  'crown-garden': { rug: 0x40625a, light: WARM, back: (p, x, z, w) => planter2(p, x, z, w), side: planter },
  'crown-codex': { rug: 0x5a4668, light: WARM, back: rack(IVORY, 29), side: cases },
  'grand-atlas': { rug: ROYAL, light: 0x9cc4ff, back: screen(0x16233f, [0xbfd8ff, AMBER, 0x9cc4ff]), side: cases },
  'grand-contracts': { rug: CRIMSON, light: 0x9cc4ff, back: screen(ROYAL, [PLATINUM, 0x9cc4ff]), side: bench(ROYAL, PLATINUM) },
};
function planter2(p, x, z, w) {
  p.box(x, .4, z, w, .8, .55, IVORY);
  for (let i = 0; i < 7; i++) p.taper(x - w / 2 + .6 + i * (w - 1.2) / 6, 1.35, z, .7, 1.1 + i % 3 * .3, .5, .2, .2, i % 2 ? LEAF : JADE);
}

const DECKS = { undercurrent, meridian, crown, grand };
// Category displays are drawn on a plane at |x| 42.3, 9.4 m wide, then fitted
// inside the booth model: just proud of its rear panel (|x| 41.06), within 8 m.
function booth(p, side, z) {
  const x = v => v - side * 1.5, along = v => z + (v - z) * .82, wide = d => d > 5 ? d * .82 : d;
  return {
    box: (a, y, b, w, h, d, c, o) => p.box(x(a), y, along(b), w, h, wide(d), c, o),
    glow: (a, y, b, w, h, d, c, o) => p.glow(x(a), y, along(b), w, h, wide(d), c, o),
    taper: (a, y, b, w, h, d, tx, tz, c, o) => p.taper(x(a), y, along(b), w, h, wide(d), tx, tz, c, o),
    ring: (a, y, b, R, r, c, o) => p.ring(x(a), y, along(b), R, r, c, o),
    ball: (a, y, b, size, c, o) => p.ball(x(a), y, along(b), size, c, o),
  };
}
export function layoutDeck(deck, p) {
  if (deck === 'exchange') {
    const fit = exchange();
    for (const b of RETAIL_BAYS) if (fit[b.point]) fit[b.point](booth(p, b.side, b.z), b.side, b.z);
  } else DECKS[deck]?.(p);
  for (const r of ZENITH_ROOMS) if (ZENITH_PAVILIONS.find(a => a.id === r.pavilion).deck === deck) room(p, r, ROOM_FIT[r.pavilion]);
}

let solids = null;
// Built on first call, so importing this module reads nothing from its neighbours.
export function zenithInteriorBoxes() {
  if (!solids) {
    solids = [];
    for (const deck in FLOOR) layoutDeck(deck, painter(FLOOR[deck], null, b => solids.push(Object.freeze(b))));
  }
  return solids;
}
const SIGN_INK = { undercurrent: '#ffc870', meridian: '#d65ad8', exchange: '#87dce1', crown: '#9cd0ac', grand: '#94b9ed' };
// Directory lines name only what a visitor can use on that deck.
const DIRECTORY = {
  undercurrent: ['THE UNDERCURRENT  ·  PROVISIONS  ·  FABRICATION  ·  LOADOUT', -66, 6.2],
  meridian: ['THE MERIDIAN  ·  GAMES  ·  CONTRACTS  ·  RECORDS', -66, 6.2],
  exchange: ['THE EXCHANGE  ·  SHOPS  ·  WORKSHOPS  ·  HANGAR', -38, 7.6],
  crown: ['THE CROWN  ·  SALONS  ·  COLLECTIONS  ·  PRIVATE BERTH', -52, 7],
  grand: ['THE GRAND CONCOURSE  ·  CONTRACTS  ·  STAR CHARTS', -66, 6.2],
};
export function deckSigns(deck) {
  const y0 = FLOOR[deck], color = SIGN_INK[deck], [text, z, y] = DIRECTORY[deck];
  const name = deck === 'grand' ? 'GRAND CONCOURSE' : deck.toUpperCase();
  const out = [{ at: [0, y0 + y, z], text: 'EXPRESS LIFT  ·  ALL DECKS AND HANGAR', back: text, w: 17, h: 1.5, color },
    { at: [0, y0 + 4.8, -80.3], text: name + ' · EXPRESS LIFT', back: false, w: 12, h: 1.4, color }];
  if (deck === 'exchange') out.push({ at: [0, y0 + 5, -65], text: 'ZENITH • GALLERY LIFT →', w: 12, h: 1.4, color });
  if (deck === 'exchange') out.push({ at: [0, y0 + 7.2, -2], w: 17, h: 1.4, color,
    text: '← CLINIC · CHANDLERY · DINING      SALVAGE · MOTORS · ATELIER →',
    back: '← SALVAGE · MOTORS · ATELIER      CLINIC · CHANDLERY · DINING →' });
  for (const r of ZENITH_ROOMS) {
    const a = ZENITH_PAVILIONS.find(q => q.id === r.pavilion); if (a.deck !== deck) continue;
    out.push({ at: [(r.left + r.right) / 2, y0 + HEADER[r.roof], r.front + .28], text: ROOM_NAMES[r.pavilion], back: false, w: Math.min(7.4, r.right - r.left - 1), h: .9, color });
  }
  return out;
}

export function buildZenithInteriorDeck(deck) {
  const k = new Kit();
  layoutDeck(deck, painter(FLOOR[deck], k, null));
  const group = k.build({ mat: zenithDeckMaterial, compact: true, cast: false, receive: false });
  group.add(signAtlas(deckSigns(deck)));
  group.name = 'Zenith deck interior ' + deck;
  return group;
}

// Only the deck being walked is resident; leaving it frees its buffers and signs.
export function createZenithInteriorDressing(parent) {
  let current = null, group = null;
  function clear() {
    if (!group) return;
    group.removeFromParent();
    group.traverse(o => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      if (o.material.map) { o.material.map.dispose(); o.material.dispose(); }
    });
    group = null; current = null;
  }
  function update(pos) {
    const deck = Math.abs(pos.x) < 46 && pos.z > -88 && pos.z < 88 ? Object.keys(FLOOR).find(id => Math.abs(pos.y - FLOOR[id]) < 5) : null;
    if (deck === current) return;
    clear(); if (!deck) return;
    group = buildZenithInteriorDeck(deck); parent.add(group); current = deck;
  }
  const meshes = () => group?.children.filter(o => o.isMesh) || [];
  return { update, clear, stats: () => ({ deck: current, draws: meshes().length, triangles: meshes().reduce((n, o) => n + (o.geometry.index || o.geometry.attributes.position).count / 3, 0) }) };
}
