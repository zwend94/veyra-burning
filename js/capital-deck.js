// Walkable rooms behind the shared capital hangar (buildDock kind 'owned-deck' in capitals.js).
// A plan is a list of rooms along the ship's axis, each joined to the last by a corridor. Every room
// keeps a clear centre aisle and a clear lane from the aisle to its service spot, so one route walks the
// whole ship. Spot names begin 'brief' so no station NPC spawns on them (see orbit-facilities.js).
import { C, rng } from './core.js';

const WALL = 0x8d8475, DECK = 0x5d574f, DARK = 0x3d3936, PALE = 0xb5ab97, SCREEN = 0x193749;
const LEAF = [0x4f7a4a, 0x6f8f45, 0x3f6b56, 0x8a9a52];
const BOOKS = [0x8f3f34, 0x2f6b75, 0xc59a4a, 0xd7c9a8, 0x4f5f7a];

// The first room buildDock makes, and where the chain starts behind it (metres from the bay centre).
export const QUARTERDECK = Object.freeze({ z0: -115, z1: -72, half: 22, height: 14 });
const CHAIN_START = -118;

// Room sizes by kind: half width, length, ceiling height.
export const ROOMS = Object.freeze({
  bridge: [24, 62, 14], quarters: [20, 48, 10], galley: [22, 46, 11], medbay: [18, 40, 10],
  workshop: [24, 50, 15], cargo: [28, 56, 18], market: [28, 64, 16], lounge: [24, 52, 14],
  garden: [28, 62, 20], observatory: [24, 48, 18], operations: [22, 46, 12],
  shuttlebay: [34, 72, 18], reactor: [24, 56, 22],
});
export const SERVICE = Object.freeze({
  quarters: 'Bunk', galley: 'Galley', medbay: 'Medbay', workshop: 'Workshop', cargo: 'Warehouse',
  market: 'Stores', lounge: 'Lounge', garden: 'Garden', observatory: 'Survey',
  operations: 'Ops', shuttlebay: 'Shuttle', reactor: 'Engineering',
});

// Where a room's service spot stands: left or right of the aisle, about half way to the wall.
const serviceX = (side, half) => side * Math.round(half * .5);

export function buildDeck(S, dock, plan, P) {
  const fy = dock.floorY, oz = dock.mouth[2] - 35, r = rng(plan.seed);
  const accent = P.g, areas = [], nodes = [], lamps = [], rooms = [];
  const solid = (x0, x1, y0, y1, z0, z1, c, o) => S.solid((x0 + x1) / 2, fy + (y0 + y1) / 2, oz + (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c, o);
  const vis = (x, y, z, w, h, d, c, o) => S.box(x, fy + y, oz + z, w, h, d, c, o);
  const glow = (x, y, z, w, h, d, c, g = 1.5) => vis(x, y, z, w, h, d, c, { glow: g });
  const cyl = (x, y, z, rt, rb, h, c, o) => S.cyl(x, fy + y, oz + z, rt, rb, h, c, o);
  const spots = dock.spots, spot = (n, x, z, yaw) => { spots[n] = [x, fy, oz + z, yaw]; };
  const pick = a => a[Math.floor(r() * a.length)];
  const node = (x, z) => nodes.push([x, z + oz]);
  const area = (x0, x1, z0, z1, h) => areas.push({ x0, x1, z0: z0 + oz, z1: z1 + oz, y0: fy, y1: fy + h });
  const lamp = (x, y, z) => lamps.push([x, fy + y, oz + z, accent]);
  const tile = (x0, x1, z0, z1, s) => {
    for (let x = x0; x < x1 - 1; x += s) for (let z = z0; z < z1 - 1; z += s)
      vis(x + s / 2, .01, z + s / 2, Math.min(s, x1 - x) - .25, .04, Math.min(s, z1 - z) - .25, pick([0x67615a, 0x5f5a53, 0x6d665c, 0x57534e]));
  };
  const console_ = (x, z, w, d) => {
    solid(x - w / 2, x + w / 2, 0, 1.1, z - d / 2, z + d / 2, DARK); vis(x, 1.16, z, w * .96, .12, d * .96, PALE);
    for (let i = 0; i < 8; i++) glow(x + (r() - .5) * w * .8, 1.24, z + (r() - .5) * d * .8, .3, .05, .22, pick([0x59d8ff, accent, C.gold, 0x7dff9a]), 1.8);
    glow(x, .6, z + d / 2 + .03, w * .7, .08, .04, accent);
  };
  const seat = (x, z, c) => { cyl(x, .45, z, .45, .3, .9, DARK, { seg: 8 }); cyl(x, .95, z, .55, .55, .15, c, { seg: 10 }); };
  const table = (x, z, w, d) => { solid(x - w / 2, x + w / 2, 0, .95, z - d / 2, z + d / 2, P.c); vis(x, 1.02, z, w * 1.05, .14, d * 1.05, P.b); };
  const bunk = (x, z, c) => {
    solid(x - 2, x + 2, 0, .68, z - 3, z + 3, P.c); vis(x, .82, z, 3.8, .28, 5.8, c); vis(x, 1.0, z - 2.2, 2.6, .2, 1, C.cream);
    vis(x + Math.sign(x) * 1.8, 1.7, z, .35, 1.6, 5.8, P.t);
  };
  const crate = (x, z, w, h, d, y = 0) => {
    const c = pick([C.rust, C.teal, C.sand, C.plum, C.oxblood, C.steel]);
    solid(x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, c);
    for (const s of [-1, 1]) vis(x, y + h / 2 + s * (h / 2 - .14), z, w + .1, .26, d + .1, DARK);
    glow(x, y + h * .6, z + d / 2 + .06, .7, .25, .04, accent, 1.3);
  };
  const shelf = (x, z, w, d, cols) => {
    solid(x - w / 2, x + w / 2, 0, 4.5, z - d / 2, z + d / 2, DARK);
    for (let y = 1; y < 5; y += 1.3) {
      vis(x, y, z, w + .3, .15, d + .3, PALE);
      for (let u = -.4; u <= .41; u += .2) vis(x, y + .45, z + u * d, Math.min(w, 1.3) * 1.05, .5 + r() * .3, d * .16, pick(cols));
    }
  };
  // a civilian craft standing on the deck: hull, canopy, two pods and skids
  const parked = (x, z, body, trim) => {
    solid(x - 5, x + 5, 1.1, 4.4, z - 8, z + 8, body);
    S.taper(x, fy + 2.75, oz + z - 11, 9, 3, 6, .45, .5, body); S.col(x, fy + 2.75, oz + z - 11, 8, 3, 6);
    glow(x, 4.5, z - 6, 4.2, .5, 3, 0x2a5a78, 1.1); vis(x, 4.6, z + 3, 7, .4, 7, trim);
    for (const s of [-1, 1]) {
      cyl(x + s * 6.6, 2.4, z + 3, 1.3, 1.3, 2.6, trim, { seg: 10 }); vis(x + s * 3.4, .45, z, .5, .5, 13, DARK);
      vis(x + s * 3.4, .85, z - 4, .3, .9, .3, PALE); vis(x + s * 3.4, .85, z + 4, .3, .9, .3, PALE);
      glow(x + s * 3, 2.6, z + 8.1, 1.6, .9, .2, accent, 2);
    }
  };

  const FURNISH = {
    bridge({ half, a, b }) {
      // forward window on the end wall, helm and navigation either side of the command dais
      glow(0, 7, a + .3, half * 1.6, 7, .2, SCREEN, 1.15);
      for (let x = -half * .75; x <= half * .75; x += 4.5) { vis(x, 7, a + .45, .25, 7.1, .3, P.t); glow(x + 2, 4.4, a + .6, 1.4, .16, .14, accent); }
      for (let i = 0; i < 30; i++) glow((r() - .5) * half * 1.5, 4.6 + r() * 4.6, a + .45, .12, .12, .06, 0xdfefff, 1.8);
      for (const s of [-1, 1]) {
        console_(s * 13.6, a + 15, 3, 6); console_(s * (half - 4), a + 6, 6, 2.6); console_(s * (half - 4), a + 28, 3, 7);
        seat(s * (half - 7), a + 6, P.t); seat(s * (half - 7), a + 28, P.t); seat(s * 7, a + 9, P.a);
        for (const z of [a + 6, a + 28, b - 10]) { vis(s * (half - .3), 7, z, .35, 4, 7, DARK); glow(s * (half - .55), 7, z, .1, 3.1, 6.1, 0x183c50, 1.05); }
      }
      solid(-4, 4, 0, .5, a + 3, a + 10, P.c); seat(0, a + 6.5, C.gold); vis(0, 1.5, a + 5.4, 1.4, 1.6, .3, P.t);
      S.tor(0, fy + 9, oz + a + 14, 5, .12, accent, { rx: Math.PI / 2, rs: 4, seg: 30, glow: 1.6 });
      spot('briefCapitalNav', 10.2, a + 15, -Math.PI / 2);
      spot('briefCapitalHelm', -10.2, a + 15, Math.PI / 2);
      spot('briefCapitalTransitFore', 6, b - 6, 0);
    },
    quarters({ half, a, b, cz }) {
      for (const z of [cz - 15, cz + 15]) if (z - 3.5 > a && z + 3.5 < b) for (const s of [-1, 1]) bunk(s * (half - 2.5), z, pick([P.b, C.teal, C.sand, C.oxblood]));
      bunk(-(half - 2.5), cz, C.teal);
      shelf(half - 1.6, cz, 2, 7, [C.steel, C.teal, P.a, C.sand]);
      for (const z of [cz - 8, cz + 8]) vis(0, .06, z, 5, .05, 6, C.plum);
      spot('briefCapitalBunk', -(half - 6.5), cz, Math.PI / 2);
      spot('briefCapitalLocker', half - 5, cz, -Math.PI / 2);
    },
    galley({ half, a, b, cz }) {
      for (const z of [cz - 12, cz + 12]) if (z - 3 > a && z + 3 < b) for (const s of [-1, 1]) {
        table(s * half * .55, z, 8, 3);
        for (const dx of [-3, 0, 3]) { seat(s * half * .55 + dx, z - 2.6, P.a); seat(s * half * .55 + dx, z + 2.6, P.a); }
      }
      const x = serviceX(1, half);
      solid(x + 3, x + 5, 0, 1.15, cz - 6, cz + 6, P.c); vis(x + 4, 1.22, cz, 2.6, .14, 12.4, C.gold);
      shelf(half - 1.4, cz, 1.6, 12, [C.teal, C.gold, C.oxblood, C.ember, 0x6fb3a0]);
      for (let z = cz - 4; z <= cz + 4; z += 2) cyl(x + 3.6, 1.55, z, .18, .24, .6, pick([0x59d8ff, C.gold, 0xff7ab0]), { seg: 8, glow: 1.3 });
      spot('briefCapitalGalley', x, cz, -Math.PI / 2);
    },
    medbay({ half, a, b, cz }) {
      for (const z of [cz - 11, cz, cz + 11]) if (z - 3 > a && z + 3 < b) {
        solid(-half + 1, -half + 7, 0, .8, z - 1.6, z + 1.6, PALE); vis(-half + 4, .95, z, 5.6, .24, 2.8, 0xd8ded8);
        glow(-half + .3, 3, z, .1, 1.4, 2.4, 0x4fe0c0, 1.4); vis(-half + 2, 3.4, z - 2.4, 4, 2.6, .12, 0x9fc4c0);
      }
      const x = serviceX(1, half);
      console_(x + 3.4, cz, 2.2, 5); shelf(half - 1.4, cz - 10, 1.6, 7, [0xd8ded8, 0x4fe0c0, C.oxblood]);
      vis(0, .06, cz, 5, .05, b - a - 8, 0x9fc4c0);
      spot('briefCapitalMedbay', x, cz, -Math.PI / 2);
    },
    workshop({ half, a, b, cz, h }) {
      for (const z of [cz - 13, cz + 13]) if (z - 4 > a && z + 4 < b) for (const s of [-1, 1]) {
        table(s * half * .6, z, 9, 4);
        for (let i = 0; i < 7; i++) vis(s * half * .6 + (r() - .5) * 7, 1.3, z + (r() - .5) * 2.6, .4 + r(), .2 + r() * .5, .3 + r() * .6, pick([C.steel, C.rust, C.gold, DARK]));
        shelf(s * (half - 1.4), z, 1.6, 8, [C.rust, C.steel, C.sand, P.a]);
      }
      vis(0, h - 1.6, cz, half * 2 - 1, .7, 1.4, C.gold); vis(half * .4, h - 3.6, cz - 6, .5, 3.6, .5, DARK); vis(half * .4, h - 5.6, cz - 6, 2.4, .5, 1.4, P.t);
      vis(half * .4, h - 1.6, cz - 3, 1, .5, 6, C.gold);
      const x = serviceX(-1, half);
      console_(x - 3.4, cz, 2.2, 5);
      spot('briefCapitalWorkshop', x, cz, Math.PI / 2);
    },
    cargo({ half, a, b, cz }) {
      for (let z = a + 6; z < b - 5; z += 7) {
        if (Math.abs(z - cz) < 6) continue;
        for (const s of [-1, 1]) for (const x of [half - 4, half - 10]) {
          crate(s * x, z, 4.5, 3, 4.5);
          if (r() < .55) crate(s * x, z, 3.6, 2.6, 3.6, 3);
        }
      }
      for (const s of [-1, 1]) { vis(s * 6, .05, cz, .3, .05, b - a - 4, C.gold); vis(s * (half - .5), 9, cz, .6, .8, b - a - 2, P.t); }
      const x = serviceX(1, half);
      console_(x + 3.4, cz, 2.2, 5);
      spot('briefCapitalWarehouse', x, cz, -Math.PI / 2);
    },
    market({ half, a, b, cz }) {
      for (let z = a + 9; z < b - 8; z += 15) {
        if (Math.abs(z - cz) < 7) continue;
        for (const s of [-1, 1]) {
          solid(Math.min(s * (half - 9), s * (half - 7)), Math.max(s * (half - 9), s * (half - 7)), 0, 1.15, z - 4, z + 4, pick([C.teal, C.oxblood, C.plum]));
          vis(s * (half - 8), 1.22, z, 2.4, .14, 8.4, PALE); shelf(s * (half - 1.6), z, 1.6, 8, [C.rust, C.sand, C.teal, C.gold]);
          for (let u = -4; u <= 4; u += 1.4) vis(s * (half - 8), 4.6, z + u, 6, .22, 1.2, (u + 4) % 2.8 < 1.4 ? C.ember : C.cream);
          for (let i = 0; i < 6; i++) vis(s * (half - 8), 1.5, z - 3 + i * 1.2, .6 + r() * .6, .4 + r() * .3, .6, pick(BOOKS));
          glow(s * (half - .4), 6.6, z, .15, 1.2, 7, pick([0xff7ab0, 0x59d8ff, C.gold]), 1.8);
        }
      }
      const x = serviceX(1, half);
      solid(x + 3, x + 5, 0, 1.15, cz - 4, cz + 4, C.teal); vis(x + 4, 1.22, cz, 2.4, .14, 8.4, PALE); shelf(half - 1.6, cz, 1.6, 9, BOOKS);
      spot('briefCapitalStores', x, cz, -Math.PI / 2);
    },
    lounge({ half, a, b, cz, h }) {
      for (const z of [cz - 13, cz + 13]) if (z - 4 > a && z + 4 < b) for (const s of [-1, 1]) {
        const x = s * half * .55;
        solid(x - 4, x + 4, 0, .8, z - 4, z - 2.6, P.a); vis(x, 1.35, z - 3.9, 8, 1.1, .5, P.t);
        solid(x - 4, x + 4, 0, .8, z + 2.6, z + 4, P.a); vis(x, 1.35, z + 3.9, 8, 1.1, .5, P.t);
        table(x, z, 3.4, 1.8); cyl(x, 1.4, z, .25, .35, .5, C.gold, { seg: 8, glow: 1.2 });
      }
      for (const s of [-1, 1]) for (let z = a + 6; z < b - 4; z += 9) { glow(s * (half - .3), 6, z, .12, 5.5, 6, SCREEN, 1.1); vis(s * (half - .5), 6, z + 3.6, .4, 6, .5, P.t); }
      for (const z of [cz - 10, cz + 10]) S.tor(0, fy + h - 2.4, oz + z, 3.4, .18, C.gold, { rx: Math.PI / 2, rs: 5, seg: 30, glow: 1.5 });
      const x = serviceX(1, half);
      table(x + 3.4, cz, 2, 4);
      spot('briefCapitalLounge', x, cz, -Math.PI / 2);
    },
    garden({ half, a, b, cz, h }) {
      for (let z = a + 9; z < b - 8; z += 13) {
        if (Math.abs(z - cz) < 7) continue;
        for (const s of [-1, 1]) {
          const x = s * half * .6;
          solid(x - 5, x + 5, 0, .9, z - 4, z + 4, 0x6b5a48); vis(x, .98, z, 9, .16, 7, 0x3b2f27);
          for (let i = 0; i < 7; i++) {
            const px = x + (r() - .5) * 8, pz = z + (r() - .5) * 6, hh = .8 + r() * 2.6;
            cyl(px, .9 + hh / 2, pz, .08, .16, hh, 0x5a4632, { seg: 5 });
            S.sph(px, fy + 1 + hh, oz + pz, 1 + r() * 1.6, .8 + r() * 1.4, 1 + r() * 1.6, pick(LEAF));
          }
        }
      }
      for (const s of [-1, 1]) { glow(s * 5, .06, cz, .8, .05, b - a - 6, 0x3fa7c4, .9); vis(s * 5.7, .1, cz, .3, .2, b - a - 6, PALE); vis(s * (half - .5), h * .5, cz, .6, .5, b - a - 2, P.t); }
      for (let z = a + 5; z < b - 3; z += 8) { vis(0, h - .5, z, half * 2, .4, .5, PALE); glow(0, h - .2, z + 4, half * 1.5, .1, 5, 0xbfe9ff, .7); }
      const x = serviceX(-1, half);
      solid(x - 4.6, x - 3, 0, .8, cz - 3, cz + 3, 0x8a6f4e);
      spot('briefCapitalGarden', x, cz, Math.PI / 2);
    },
    observatory({ half, a, b, cz, h }) {
      const x = serviceX(-1, half);
      cyl(half * .5, .5, cz, 4.4, 4.8, 1, P.c, { seg: 16 }); S.col(half * .5, fy + .5, oz + cz, 8.8, 1, 8.8);
      S.sph(half * .5, fy + 5, oz + cz, 3.4, 3.4, 3.4, 0x2f6b75, { glow: .9 });
      for (let i = 0; i < 3; i++) S.tor(half * .5, fy + 5, oz + cz, 3 + i * 1.1, .07, i % 2 ? C.gold : accent, { rx: Math.PI / 2 + i * .35, rs: 4, seg: 30, glow: 1.6 });
      console_(x - 3.4, cz, 2.2, 5);
      if (cz - 14 > a + 4) { solid(-half * .6 - 2, -half * .6 + 2, 0, 2, cz - 16, cz - 12, P.c); S.zcyl(-half * .6, fy + 4.4, oz + cz - 14, 1, 1.6, 9, P.t, { seg: 10 }); }
      for (const s of [-1, 1]) for (let z = a + 6; z < b - 4; z += 8) { glow(s * (half - .3), h * .55, z, .12, h * .55, 5, 0x10283c, 1.1); for (let i = 0; i < 5; i++) glow(s * (half - .45), h * .3 + r() * h * .5, z - 2 + r() * 4, .06, .14, .14, 0xdfefff, 2); }
      spot('briefCapitalSurvey', x, cz, Math.PI / 2);
    },
    operations({ half, a, b, cz }) {
      for (const s of [-1, 1]) for (let z = a + 7; z < b - 5; z += 11) if (Math.abs(z - cz) > 6) { console_(s * (half - 4), z, 3, 6); seat(s * (half - 7), z, P.a); }
      const x = serviceX(1, half);
      console_(x + 3.6, cz, 2.6, 7);
      for (let i = 0; i < 24; i++) glow(x + 3.6 + (r() - .5) * 2, 1.5 + r() * 1.2, cz + (r() - .5) * 6, .12, .12, .12, pick([0x59d8ff, accent, C.gold]), 1.8);
      glow(0, 6.4, a + .3, half * 1.2, 4.6, .2, 0x132c40, 1);
      for (let i = 0; i < 36; i++) glow((r() - .5) * half, 4.6 + r() * 3.6, a + .45, .3 + r() * 2, .12, .06, pick([0x59d8ff, accent, C.gold]));
      spot('briefCapitalOps', x, cz, -Math.PI / 2);
    },
    shuttlebay({ half, a, b, cz, h }) {
      for (const z of [cz - 21, cz + 21]) if (z - 14 > a && z + 9 < b) for (const s of [-1, 1]) {
        parked(s * (half - 12), z, pick([0xc9bda0, 0x8a9f9e, 0x9b8a72, 0x7f8aa0]), pick([P.t, P.a, C.gold]));
        for (const u of [-1, 1]) vis(s * (half - 12) + u * 9, .06, z, .35, .05, 20, C.gold);
      }
      for (const s of [-1, 1]) { vis(s * 6, .05, cz, .3, .05, b - a - 4, C.gold); for (let z = a + 6; z < b - 3; z += 10) glow(s * (half - .4), h - 4, z, .2, 1, 5, accent); }
      const x = serviceX(1, half);
      console_(x + 3.4, cz, 2.2, 5);
      spot('briefCapitalShuttle', x, cz, -Math.PI / 2);
    },
    reactor({ half, a, b, cz, h }) {
      const rx = half * .55;
      solid(rx - 5, rx + 5, 0, 1.2, cz - 14, cz - 4, P.c);
      cyl(rx, h / 2, cz - 9, 2.2, 2.2, h - 2.4, accent, { seg: 14, glow: 1.6 }); S.col(rx, fy + h / 2, oz + cz - 9, 5, h - 2.4, 5);
      for (let y = 2.4; y < h - 1; y += 2.6) S.tor(rx, fy + y, oz + cz - 9, 3.3, .3, y % 5.2 < 2.6 ? P.t : P.b, { rx: Math.PI / 2, rs: 5, seg: 22 });
      for (const s of [-1, 1]) for (const y of [h - 4, h - 7]) S.zcyl(s * (half - 1.6), fy + y, oz + cz, .5, .5, b - a - 4, y % 2 ? C.rust : C.steel, { seg: 8 });
      for (const z of [cz - 16, cz + 14]) if (z - 3 > a && z + 3 < b) console_(-half * .6, z, 7, 2.4);
      const x = serviceX(-1, half);
      console_(x - 3.4, cz, 2.2, 5);
      spot('briefCapitalEngineering', x, cz, Math.PI / 2);
    },
  };

  // Fittings every room shares. The aisle and the lane to the service spot (at cz) stay open.
  const dress = (kind, { half, h, a, b, cz }) => {
    const len = b - a;
    for (const s of [-1, 1]) {
      glow(s * (half - .45), 1.15, cz, .1, .14, len - 2, accent, 1.1);
      vis(s * (half - .5), h - 2.4, cz, .5, .5, len - 1, P.t);
      S.zcyl(s * (half - 2.6), fy + h - 1.1, oz + cz, .45, .45, len - 1, s < 0 ? C.rust : C.steel, { seg: 8 });
      vis(s * 4.3, .035, cz, .22, .05, len - 2, P.t);
    }
    vis(0, .02, cz, 7.4, .04, len - 2, 0x4a4640);
    if (kind === 'bridge') return;
    // corner fittings: a locker bank forward, a planted tub aft
    for (const s of [-1, 1]) {
      const x = s * (half - 2);
      solid(x - 1.2, x + 1.2, 0, 3.4, a, a + 2.4, DARK);
      for (const u of [-.6, .6]) { vis(x + u, 1.75, a + 2.45, 1, 3, .08, P.a); glow(x + u, 2.4, a + 2.52, .3, .1, .04, accent, 1.4); }
      solid(x - 1.2, x + 1.2, 0, 1, b - 2.4, b, P.c);
      S.sph(x, fy + 1.8, oz + b - 1.2, 2.2, 1.8, 2.2, pick(LEAF));
    }
    if (!['medbay', 'operations', 'lounge', 'quarters', 'observatory'].includes(kind)) return;
    // working tables with stools between the walls and the aisle, at both ends
    for (const q of [a + 7, b - 7]) for (const s of [-1, 1]) {
      const x = s * Math.min(half * .42, half - 9);
      table(x, q, 3.6, 1.8); seat(x - 2.6, q, P.a); seat(x + 2.6, q, P.a);
      glow(x, 1.16, q, 1.2, .08, .8, accent, 1.2);
    }
  };

  // Lane from the corridor mouth of buildDock's first room to the chain.
  for (const z of [-112, -116]) node(0, z);
  area(-4, 4, -119, -114, 6);
  let z = CHAIN_START;
  plan.rooms.forEach((kind, i) => {
    const size = ROOMS[kind];
    if (!size) throw new Error('unknown capital room ' + kind);
    const [half, len, h] = size, gap = plan.gap ?? 24, last = i === plan.rooms.length - 1;
    // corridor
    const c0 = z - gap;
    solid(-7, 7, -3, 0, c0, z, DECK); solid(-7, 7, 6, 9, c0, z, DARK);
    solid(-7, -4, 0, 6, c0, z, WALL); solid(4, 7, 0, 6, c0, z, WALL);
    tile(-4, 4, c0, z, 4);
    for (let q = z - 4; q > c0 + 2; q -= 6) { vis(0, 5.7, q, 7.6, .5, .7, PALE); glow(0, 5.82, q - 2, 2, .12, 3.5, 0xfff0d8, 1.2); for (const x of [-3.5, 3.5]) glow(x, .06, q, .2, .04, 3.4, accent, 1.2); }
    for (let q = c0; q <= z; q += 12) node(0, q);
    area(-4, 4, c0 - 3, z + 3, 6);
    // room shell: interior runs from a to b
    const b = c0, a0 = b - len, a = a0 + 3, bIn = b - 3, cz = (a + bIn) / 2;
    solid(-half - 3, half + 3, -3, 0, a0, b, DECK); solid(-half - 3, half + 3, h, h + 3, a0, b, DARK);
    solid(-half - 3, -half, 0, h, a0, b, WALL); solid(half, half + 3, 0, h, a0, b, WALL);
    const door = (z0, z1) => { solid(-half, -3, 0, h, z0, z1, WALL); solid(3, half, 0, h, z0, z1, WALL); solid(-3, 3, 5, h, z0, z1, WALL); };
    door(bIn, b);
    if (last) solid(-half, half, 0, h, a0, a, WALL); else door(a0, a);
    for (const q of [b + .2, b - 3.2, ...(last ? [] : [a0 + 3.2, a0 - .2])]) {
      for (const x of [-3.5, 3.5]) { vis(x, 2.6, q, .7, 5.2, .4, P.t); glow(x, 2.6, q, .12, 4.3, .44, accent, 1.6); }
      vis(0, 5.5, q, 7.4, .8, .4, P.t); glow(0, 5.95, q, 5, .16, .4, accent);
    }
    tile(-half, half, a, bIn, half > 24 ? 8 : 6.5);
    for (let q = a + 5; q < bIn - 3; q += 14) {
      vis(0, h - .3, q, half * 2 - 1, .6, 1.1, PALE);
      for (const x of [-half * .55, half * .55]) { vis(x, h - .14, q + 5, 7, .24, 4, DARK); glow(x, h - .34, q + 5, 5.8, .14, 3.1, 0xfff0d8, 1.1); }
    }
    for (const x of [-1, 1]) for (let q = a + 4; q < bIn - 2; q += 10) { vis(x * (half - .4), h / 2, q, .8, h, .8, PALE); glow(x * (half - .86), Math.min(8, h - 3), q, .14, Math.min(6, h - 6), .3, accent, 1.4); }
    FURNISH[kind]({ half, h, a, b: bIn, cz });
    dress(kind, { half, h, a, b: bIn, cz });
    for (let q = bIn - 3; q > a + 2; q -= 11) node(0, q);
    node(0, a + 2);
    // one pair of walkers' nodes each side of the service lane, clear of furniture
    node(-4.5, cz); node(4.5, cz);
    area(-half, half, a0, b, h);
    lamp(0, Math.min(10, h - 2), cz - len / 4); lamp(0, Math.min(10, h - 2), cz + len / 4);
    rooms.push({ kind, half, h, z0: a + oz, z1: bIn + oz, cz: cz + oz });
    z = a0;
  });
  // The quarterdeck furnishings shared by every planned ship.
  console_(-13, -95, 5, 2.4);
  for (const q of [-106, -82]) shelf(-20, q, 2.2, 5, [C.steel, C.teal, P.a, C.sand]);
  solid(15, 21, 0, .75, -108, -102, P.c); vis(18, .9, -105, 5.8, .28, 5.8, P.b);
  console_(14, -84, 5, 2.4);
  glow(0, .045, -94, 2, .03, 36, accent, 1.1);
  spot('briefCapitalHangar', -9.2, -95, Math.PI / 2);
  spot('briefCapitalTransitAft', 9, -100, -Math.PI / 2);
  dock.nodes.push(...nodes);
  dock.lamps = [[0, 10, -92, accent], [0, 4, -130, accent]].map(([x, y, q, c]) => [x, fy + y, q + oz, c]).concat(lamps);
  // hangar bay, its corridor and the first room, then everything built above
  const { z0: q0, z1: q1, half: qw, height: qh } = QUARTERDECK;
  dock.areas = [[-45, 45, -35, 35, 26], [-4, 4, -75, -35, 6], [-qw, qw, q0, q1, qh]]
    .map(([x0, x1, z0, z1, h]) => ({ x0, x1, z0: z0 + oz, z1: z1 + oz, y0: fy, y1: fy + h })).concat(areas);
  dock.bounds = { ...dock.bounds, z0: oz + z, x0: -48, x1: 48 };
  dock.rooms = rooms;
  return dock;
}
