// Walkable rooms behind the shared capital hangar (buildDock kind 'owned-deck' in capitals.js).
// A plan is a list of rooms along the ship's axis, each joined to the last by a corridor. Every room
// keeps a clear centre aisle and a clear lane from the aisle to its service spot, so one route walks the
// whole ship. Spot names begin 'brief' so no station NPC spawns on them (see orbit-facilities.js).
import { C, rng, tints } from './core.js';

const WALL = 0x8d8475, DECK = 0x5d574f, DARK = 0x3d3936, PALE = 0xb5ab97, SCREEN = 0x193749;
const LEAF = [0x4f7a4a, 0x6f8f45, 0x3f6b56, 0x8a9a52];
const BOOKS = [0x8f3f34, 0x2f6b75, 0xc59a4a, 0xd7c9a8, 0x4f5f7a];

// The first room buildDock makes, and where the chain starts behind it (metres from the bay centre).
export const QUARTERDECK = Object.freeze({ z0: -115, z1: -72, half: 22, height: 14 });
const CHAIN_START = -118;

// Room sizes by kind: half width, length, ceiling height.
export const ROOMS = Object.freeze({
  bridge: [24, 62, 12], quarters: [20, 48, 10], galley: [22, 46, 10], medbay: [18, 40, 10],
  workshop: [23, 50, 12], cargo: [26, 56, 13], market: [25, 64, 12], lounge: [23, 52, 11],
  garden: [26, 62, 14], observatory: [23, 48, 14], operations: [21, 46, 11],
  shuttlebay: [34, 72, 14], reactor: [23, 56, 16],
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
  const hit = (x0, x1, y0, y1, z0, z1) => S.col((x0 + x1) / 2, fy + (y0 + y1) / 2, oz + (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
  const node = (x, z) => nodes.push([x, z + oz]);
  const area = (x0, x1, z0, z1, h) => areas.push({ x0, x1, z0: z0 + oz, z1: z1 + oz, y0: fy, y1: fy + h });
  const lamp = (x, y, z) => lamps.push([x, fy + y, oz + z, 0xf4ead8]);
  // A removed interior box must not shift the tint stream of the original exterior.
  // Ship.box emits two Kit primitives when it crosses the fore/aft split.
  const skipLegacyBoxTint = (z, d) => {
    const centre = oz + z;
    tints.skip(centre - d / 2 < S.split - .01 && centre + d / 2 > S.split + .01 ? 2 : 1);
  };
  // long leaves from one crown: n blades of length len, tipped up by lift; droop adds a falling end to each
  const fronds = (x, y, z, len, n, c, lift, droop) => {
    for (let i = 0; i < n; i++) {
      const a = (i + r() * .5) * Math.PI * 2 / n, t = lift + (r() - .5) * .3, out = Math.cos(t) * len * .5;
      vis(x + Math.cos(a) * out, y + Math.sin(t) * len * .5, z + Math.sin(a) * out, len, .05, len * .2, c, { ry: -a, rz: t });
      if (droop) vis(x + Math.cos(a) * len * Math.cos(t), y + Math.sin(t) * len - len * .1, z + Math.sin(a) * len * Math.cos(t), len * .42, .05, len * .13, c, { ry: -a, rz: t - .75 });
    }
  };
  // Consoles and chairs are approved models (capital-interior.js mounts dock.props): the builder keeps their
  // collision and a low plinth, and lays stations side by side along the footprint, facing the aisle or aft.
  const props = dock.props ||= [], prop = (id, x, z, yaw, y = 0) => props.push({ id, x, y: fy + y, z: oz + z, yaw });
  const console_ = (x, z, w, d) => {
    hit(x - w / 2, x + w / 2, 0, 1.1, z - d / 2, z + d / 2);
    vis(x, .09, z, w, .18, d, DARK); glow(x, .2, z, w * .9, .04, d * .9, accent, .8);
    const long = d > w, n = Math.max(1, Math.floor((long ? d : w) / 1.5)), pitch = (long ? d : w) / n;
    for (let i = 0; i < n; i++) {
      const q = -((long ? d : w) / 2) + pitch * (i + .5);
      prop(i % 2 ? 'station-twin' : 'command-console', long ? x : x + q, long ? z + q : z, long ? (x < 0 ? Math.PI / 2 : -Math.PI / 2) : 0, .18);
    }
  };
  // yaw 0 faces aft (+z); the default turns to the wall the chair's station is on.
  const seat = (x, z, c, yaw = x < 0 ? -Math.PI / 2 : Math.PI / 2) => { prop('command-chair', x, z, yaw); vis(x, .02, z, .9, .04, .9, c); };
  const table = (x, z, w, d) => {
    hit(x - w / 2, x + w / 2, 0, .95, z - d / 2, z + d / 2);
    vis(x, 1.02, z, w * 1.05, .14, d * 1.05, P.b); vis(x, .9, z, w * .9, .1, d * .8, DARK);
    for (const u of [-1, 1]) { vis(x + u * w * .36, .45, z, .22, .84, d * .5, P.c); vis(x + u * w * .36, .05, z, .4, .1, d * .85, DARK); }
    vis(x, .35, z, w * .72, .1, .14, P.c);
    for (let u = -w * .3; u <= w * .31; u += 2.4) {
      cyl(x + u, 1.11, z + (r() - .5) * d * .4, .28, .28, .04, PALE, { seg: 10 });
      cyl(x + u + .45, 1.22, z + (r() - .5) * d * .5, .09, .08, .26, pick([C.teal, C.oxblood, C.gold, C.steel]), { seg: 7 });
    }
  };
  const bunk = (x, z, c) => {
    hit(x - 2, x + 2, 0, .96, z - 3, z + 3);
    for (const u of [-1.8, 1.8]) for (const w of [-2.8, 2.8]) vis(x + u, .3, z + w, .22, .6, .22, DARK);
    vis(x, .62, z, 4, .18, 6, P.c); vis(x, .82, z, 3.7, .26, 5.7, PALE);
    vis(x, .98, z + .9, 3.76, .14, 3.9, c); vis(x, 1.06, z - 1.1, 3.78, .06, .5, C.cream);
    vis(x, 1.08, z - 2.2, 2.4, .24, .9, C.cream); vis(x, 1.35, z - 2.95, 4.1, 1.3, .18, P.t); vis(x, .95, z + 2.95, 4.1, .5, .18, P.t);
    vis(x + Math.sign(x) * 1.95, 1.9, z, .18, 1.3, 5.8, P.t); glow(x + Math.sign(x) * 1.83, 2.2, z - 2, .04, .12, .9, accent, 1.5);
    vis(x + Math.sign(x) * 1.7, 2.6, z + 1.2, .5, .1, 2, DARK);
    for (let i = 0; i < 4; i++) vis(x + Math.sign(x) * 1.7, 2.86, z + .5 + i * .42, .34, .42, .28, pick(BOOKS));
  };
  // a ribbed freight container: corner posts, corrugated sides, a stencil plate and two latches
  const crate = (x, z, w, h, d, y = 0) => {
    const c = pick([C.rust, C.teal, C.sand, C.plum, C.oxblood, C.steel]), top = y + h;
    solid(x - w / 2, x + w / 2, y, top, z - d / 2, z + d / 2, c);
    for (const u of [-1, 1]) for (const v of [-1, 1]) vis(x + u * w / 2, y + h / 2, z + v * d / 2, .28, h + .04, .28, DARK);
    for (const q of [y + .12, top - .12]) { for (const v of [-1, 1]) vis(x, q, z + v * d / 2, w, .22, .16, DARK); for (const u of [-1, 1]) vis(x + u * w / 2, q, z, .16, .22, d, DARK); }
    for (const t of [-.3, -.1, .1, .3]) { for (const v of [-1, 1]) vis(x + t * w, y + h / 2, z + v * (d / 2 + .04), .16, h - .5, .08, c); for (const u of [-1, 1]) vis(x + u * (w / 2 + .04), y + h / 2, z + t * d, .08, h - .5, .16, c); }
    vis(x - w * .18, y + h * .6, z + d / 2 + .12, w * .32, h * .22, .04, C.cream); vis(x - w * .18, y + h * .6, z + d / 2 + .15, w * .24, h * .05, .02, DARK);
    for (const u of [.18, .3]) vis(x + u * w, y + h * .45, z + d / 2 + .12, .16, .5, .08, PALE);
    glow(x + w * .24, y + h * .72, z + d / 2 + .12, .34, .14, .04, accent, 1.3);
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
    glow(x, 3.95, z - 10.4, 4.6, .16, 2.4, 0x2a5a78, 1.3); vis(x, 4.04, z - 10.4, .16, .14, 2.5, DARK); vis(x, 4.1, z - 8.9, 5.6, .24, .3, trim);
    vis(x, 2.7, z - 14.1, 3.6, 1.1, .5, DARK); for (const s of [-1, 1]) { vis(x + s * 3.3, 3.2, z - 11, .16, .3, 5.4, trim); glow(x + s * 1.2, 2.7, z - 14.4, .6, .3, .1, 0xfff0c8, 1.8); }
    for (const u of [-2.3, 0, 2.3]) vis(x + u, 4.66, z - 6, .18, .34, 3.2, DARK);
    vis(x, 4.9, z + 5.5, .3, 1.2, 3, trim); glow(x, 5.6, z + 6.6, .2, .2, .2, 0xff5a4a, 2.2);
    for (const s of [-1, 1]) {
      const q = x + s * 5.04;
      vis(q, 3.5, z, .1, .45, 16, trim); vis(q, 2.2, z - 1.5, .12, 2.2, 1.8, DARK); vis(q + s * .03, 2.2, z - 1.5, .1, 1.9, 1.5, PALE);
      for (const w of [-5.5, -3.8, 2.2, 3.9, 5.6]) glow(q, 2.9, z + w, .08, .6, 1, 0x2a5a78, 1.2);
      for (const w of [-6.8, -.1, 6.8]) vis(q, 2.4, z + w, .06, 2.4, .1, DARK);
      for (const w of [-4, 4]) vis(x + s * 3.4, .1, z + w, 1.4, .2, 1.8, DARK);
    }
    for (const s of [-1, 1]) {
      cyl(x + s * 6.6, 2.4, z + 3, 1.3, 1.3, 2.6, trim, { seg: 10 }); vis(x + s * 3.4, .45, z, .5, .5, 13, DARK);
      vis(x + s * 3.4, .85, z - 4, .3, .9, .3, PALE); vis(x + s * 3.4, .85, z + 4, .3, .9, .3, PALE);
      glow(x + s * 3, 2.6, z + 8.1, 1.6, .9, .2, accent, 2);
    }
  };

  const FURNISH = {
    bridge({ half, h, a, b }) {
      // forward window on the end wall, helm and navigation either side of the command dais
      // The fit-out now supplies the low-sill live aperture and its complete
      // structural frame. Keep a dark glass fallback behind its stencil plane,
      // not floating legacy mullions or strips in front of the new window.
      glow(0, 5.3, a + .3, half * 1.6, 8.4, .2, SCREEN, 1.15);
      // Preserve both legacy decoration streams, without emitting the old mullions.
      for (let x = -half * .75; x <= half * .75; x += 4.5) skipLegacyBoxTint(a + .45, .3);
      // Preserve the seeded decoration stream used by the rest of the room.
      for (let i = 0; i < 30; i++) { r(); r(); }
      for (const s of [-1, 1]) {
        console_(s * 13.6, a + 15, 3, 6); console_(s * (half - 4), a + 6, 6, 2.6); console_(s * (half - 4), a + 28, 3, 7);
        seat(s * (half - 7), a + 6, P.t); seat(s * (half - 7), a + 28, P.t); seat(s * 7, a + 9, P.a);
        for (const z of [a + 6, a + 28, b - 10]) { vis(s * (half - .3), 7, z, .35, 4, 7, DARK); glow(s * (half - .55), 7, z, .1, 3.1, 6.1, 0x183c50, 1.05); }
      }
      for (const s of [-1, 1]) {
        for (let z = a + 40; z < b - 7; z += 11) {
          console_(s * (half - 4), z, 3, 5); seat(s * (half - 7), z, P.t);
          vis(s * (half - 2.6), 2.3, z, .2, 1.3, 3.6, DARK); glow(s * (half - 2.73), 2.3, z, .04, 1.05, 3.3, pick([0x1d4d66, 0x2a5a48]), 1.3);
        }
        // a lit plot table with a held projection of the orbit
        const x = s * 13, z = a + 30;
        hit(x - 2.6, x + 2.6, 0, 1.15, z - 2.6, z + 2.6);
        vis(x, .03, z, 5.2, .06, 5.2, DARK); prop('holo-table', x, z, 0);
        for (const [R, q] of [[1.9, 2.4], [1.3, 2.8], [.7, 3.2]]) S.tor(x, fy + q, oz + z, R, .035, accent, { rx: Math.PI / 2, rs: 3, seg: 28, glow: 1.7 });
        glow(x, 3.2, z, .5, .5, .5, C.gold, 1.6);
        for (let i = 0; i < 6; i++) glow(x + (r() - .5) * 3, 2.4 + r(), z + (r() - .5) * 3, .14, .14, .14, pick([0x59d8ff, 0x7dff9a, C.gold]), 1.8);
      }
      // The captain's real centreline chair and console are authored by the shared helm fit-out.
      // Keep this space clear for the ship-class-scaled station and its approach lane.
      // The discarded opaque dais, seat base and console each consumed a tint.
      skipLegacyBoxTint(a + 6.5, 7);
      skipLegacyBoxTint(a + 6.5, .9);
      skipLegacyBoxTint(a + 5.4, .3);
      S.tor(0, fy + 9, oz + a + 14, 5, .12, accent, { rx: Math.PI / 2, rs: 4, seg: 30, glow: 1.6 });
      // Only the strategic carrier opts into the grand bridge. Existing
      // fifteen ship plans retain their exact tint/geometry/service layout.
      if (plan.grandBridge) {
        // Monumental roof braces and a continuous upper cornice, clear of
        // crew workstations, camera aperture and captain approach.
        for (const q of [a + 10, a + 24, a + 40, b - 9]) {
          vis(0, h - 1.05, q, half * 1.92, 1.2, 2.6, P.c);
          vis(0, h - 1.74, q, half * 1.88, .22, 2.1, P.b);
          for (const s of [-1, 1]) {
            vis(s * half * .5, h - 1.91, q, half * .7, .12, 1.2, DARK);
            glow(s * half * .5, h - 2.0, q, half * .63, .08, .26, accent, 1.05);
          }
        }
        for (const s of [-1, 1]) {
          vis(s * (half - .62), h - 3.1, (a + b) / 2, .6, 2.6, b - a - 4, P.c);
          glow(s * (half - 1), h - 2.6, (a + b) / 2, .14, .22, b - a - 9, accent, 1.15);
          for (const q of [a + 9, a + 28, a + 47, b - 8]) {
            vis(s * (half - .45), 7.1, q, .56, 13.5, 1.6, P.b);
            vis(s * (half - .79), 7.1, q, .12, 12.4, 1.1, P.t);
          }
          // Raised rank frieze flanks, rather than obscures, the live viewport.
          vis(s * half * .39, 11.4, a + .42, half * .63, 2.7, .55, P.c);
          for (let i=0;i<6;i++)glow(s * (half * .19 + i * 1.3), 11.4, a + .75, .42, .9, .12, accent, 1.35);
        }
        vis(0, 14, a + .45, half * 1.6, .64, .6, P.b);
      }
      spot('briefCapitalNav', 10.2, a + 15, -Math.PI / 2);
      spot('briefCapitalHelm', 0, a + 11.26, Math.PI);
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
      for (const z of [cz - 12, cz + 12]) if (z - 3 > a && z + 3 < b) for (const s of z > cz ? [-1] : [-1, 1]) {
        table(s * half * .55, z, 8, 3);
        for (const dx of [-3, 0, 3]) { seat(s * half * .55 + dx, z - 2.6, P.a, 0); seat(s * half * .55 + dx, z + 2.6, P.a, Math.PI); }
      }
      const x = serviceX(1, half);
      solid(x + 3, x + 5, 0, 1.15, cz - 6, cz + 6, P.c); vis(x + 4, 1.22, cz, 2.6, .14, 12.4, C.gold);
      shelf(half - 1.4, cz, 1.6, 12, [C.teal, C.gold, C.oxblood, C.ember, 0x6fb3a0]);
      for (let z = cz - 4; z <= cz + 4; z += 2) cyl(x + 3.6, 1.55, z, .18, .24, .6, pick([0x59d8ff, C.gold, 0xff7ab0]), { seg: 8, glow: 1.3 });
      spot('briefCapitalGalley', x, cz, -Math.PI / 2);
    },
    medbay({ half, a, b, cz }) {
      for (const z of [cz - 11, cz, cz + 11]) if (z - 3 > a && z + 3 < b) {
        hit(-half + 1, -half + 7, 0, 1.1, z - 1.6, z + 1.6);
        for (const u of [1.3, 6.7]) for (const w of [-1.4, 1.4]) { vis(-half + u, .35, z + w, .18, .7, .18, DARK); cyl(-half + u, .1, z + w, .16, .16, .2, DARK, { seg: 8 }); }
        vis(-half + 4, .74, z, 6, .16, 3.1, PALE); vis(-half + 4, .95, z, 5.6, .24, 2.8, 0xd8ded8); vis(-half + 5, 1.1, z, 3, .1, 2.84, 0x7fb4ae);
        vis(-half + 1.9, 1.16, z, 1, .22, 1.8, 0xf0f2ee); vis(-half + 1.05, 1.4, z, .16, 1.1, 3.1, PALE);
        for (const w of [-1.55, 1.55]) { vis(-half + 4.6, 1.42, z + w, 3, .08, .08, DARK); for (const u of [3.2, 4.6, 6]) vis(-half + u, 1.22, z + w, .08, .4, .08, DARK); }
        vis(-half + 1.6, 2.1, z + 2.1, .12, 2.4, .12, DARK); vis(-half + 1.6, 3.2, z + 1.7, .9, .7, .14, DARK); glow(-half + 1.6, 3.2, z + 1.62, .74, .52, .02, 0x4fe0c0, 1.3);
        glow(-half + .3, 3, z, .1, 1.4, 2.4, 0x4fe0c0, 1.4); vis(-half + 2, 3.4, z - 2.4, 4, 2.6, .12, 0x9fc4c0);
      }
      const x = serviceX(1, half);
      console_(x + 3.4, cz, 2.2, 5); shelf(half - 1.4, cz - 10, 1.6, 7, [0xd8ded8, 0x4fe0c0, C.oxblood]);
      vis(0, .06, cz, 5, .05, b - a - 8, 0x9fc4c0);
      spot('briefCapitalMedbay', x, cz, -Math.PI / 2);
    },
    workshop({ half, a, b, cz, h }) {
      for (const z of [cz - 13, cz + 13]) if (z - 4 > a && z + 4 < b) for (const s of z > cz ? [1] : [-1, 1]) {
        table(s * half * .6, z, 9, 4);
        for (let i = 0; i < 7; i++) vis(s * half * .6 + (r() - .5) * 7, 1.3, z + (r() - .5) * 2.6, .4 + r(), .2 + r() * .5, .3 + r() * .6, pick([C.steel, C.rust, C.gold, DARK]));
        shelf(s * (half - 1.4), z, 1.6, 8, [C.rust, C.steel, C.sand, P.a]);
      }
      // an engine pod up on its jig, panels off
      { const x = half * .38, z = cz - 6;
        hit(x - 2.4, x + 2.4, 0, 3.6, z - 3.6, z + 3.6);
        for (const u of [-1.7, 1.7]) for (const w of [-2.4, 2.4]) { vis(x + u, .9, z + w, .35, 1.8, .35, C.gold); vis(x + u, .1, z + w, 1, .2, 1, DARK); }
        vis(x, 1.75, z, 3.8, .2, 5.4, DARK);
        S.zcyl(x, fy + 2.9, oz + z, 1.3, 1.5, 5.6, C.steel, { seg: 12 }); S.zcyl(x, fy + 2.9, oz + z + 3.1, 1.05, .7, 1, DARK, { seg: 12 });
        for (const w of [-2, -.4, 1.2]) S.zcyl(x, fy + 2.9, oz + z + w, 1.58, 1.58, .22, C.rust, { seg: 12 });
        glow(x, 2.9, z - 2.86, 1.2, 1.2, .08, accent, 1.5); vis(x - 2.1, .5, z + 3, .9, 1, 1.4, C.oxblood); }
      vis(0, h - 1.6, cz, half * 2 - 1, .7, 1.4, C.gold); vis(half * .4, h - 3.6, cz - 6, .5, 3.6, .5, DARK); vis(half * .4, h - 5.6, cz - 6, 2.4, .5, 1.4, P.t);
      vis(half * .4, h - 1.6, cz - 3, 1, .5, 6, C.gold);
      const x = serviceX(-1, half);
      console_(x - 3.4, cz, 2.2, 5);
      spot('briefCapitalWorkshop', x, cz, Math.PI / 2);
    },
    cargo({ half, a, b, cz }) {
      for (let z = a + 6; z < b - 5; z += 7) {
        if (Math.abs(z - cz) < 6) continue;
        for (const s of [-1, 1]) for (const x of z > cz && s > 0 ? [half - 4] : [half - 4, half - 10]) {
          crate(s * x, z, 4.5, 3, 4.5);
          if (r() < .55) crate(s * x, z, 3.6, 2.6, 3.6, 3);
        }
      }
      for (const s of [-1, 1]) vis(s * 6, .05, cz, .3, .05, b - a - 4, C.gold);
      const x = serviceX(1, half);
      console_(x + 3.4, cz, 2.2, 5);
      spot('briefCapitalWarehouse', x, cz, -Math.PI / 2);
    },
    market({ half, a, b, cz }) {
      for (let z = a + 9; z < b - 8; z += 15) {
        if (Math.abs(z - cz) < 7) continue;
        for (const s of z > cz ? [-1] : [-1, 1]) {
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
      for (const z of [cz - 13, cz + 13]) if (z - 4 > a && z + 4 < b) for (const s of z > cz ? [-1] : [-1, 1]) {
        const x = s * half * .55;
        for (const v of [-1, 1]) {
          const q = z + v * 3.3;
          hit(x - 4, x + 4, 0, .95, q - .7, q + .7);
          vis(x, .34, q, 7.6, .36, 1.3, DARK); for (const u of [-3.6, 3.6]) for (const w of [-.5, .5]) vis(x + u, .08, q + w, .2, .16, .2, C.gold);
          for (const u of [-2.45, 0, 2.45]) { vis(x + u, .7, q - v * .1, 2.36, .38, 1.34, P.a); vis(x + u, 1.42, q + v * .55, 2.36, 1.02, .34, P.t, { rx: v * .16 }); }
          vis(x, 1.0, q + v * .78, 7.7, 1.5, .16, P.c);
          for (const u of [-3.85, 3.85]) { vis(x + u, .82, q, .34, .8, 1.5, P.c); vis(x + u, 1.27, q, .44, .12, 1.6, PALE); }
          vis(x - 2.9 * v, 1.14, q + v * .2, .9, .7, .22, pick([C.gold, C.ember, C.teal, C.cream]), { rz: .25 });
        }
        table(x, z, 3.4, 1.8); cyl(x, 1.4, z, .25, .35, .5, C.gold, { seg: 8, glow: 1.2 });
      }
      for (const z of [cz - 10, cz + 10]) S.tor(0, fy + h - 2.4, oz + z, 3.4, .18, C.gold, { rx: Math.PI / 2, rs: 5, seg: 30, glow: 1.5 });
      const x = serviceX(1, half);
      table(x + 3.4, cz, 2, 4);
      spot('briefCapitalLounge', x, cz, -Math.PI / 2);
    },
    garden({ half, a, b, cz, h }) {
      for (let z = a + 9; z < b - 8; z += 13) {
        if (Math.abs(z - cz) < 7) continue;
        for (const s of z > cz ? [1] : [-1, 1]) {
          const x = s * half * .6;
          solid(x - 5, x + 5, 0, .9, z - 4, z + 4, 0x6b5a48); vis(x, .98, z, 9, .16, 7, 0x3b2f27);
          for (const [dx, dz] of [[-2.8, -1.8], [.2, 1.6], [2.9, -1.2]]) {
            // a slim trunk with two whorls of long leaves
            const px = x + dx + (r() - .5), pz = z + dz + (r() - .5), hh = 1.6 + r() * 2.2, c = pick(LEAF);
            cyl(px, .9 + hh / 2, pz, .1, .18, hh, 0x5a4632, { seg: 6 });
            fronds(px, .9 + hh, pz, 1.5 + r() * .7, 7, c, .35, true); fronds(px, 1.15 + hh, pz, 1.1, 4, pick(LEAF), .9);
          }
          for (let i = 0; i < 6; i++) {
            const px = x + (i % 3 - 1) * 2.9 + (r() - .5), pz = z + (i < 3 ? -2.7 : 2.9) * (.7 + r() * .3);
            fronds(px, 1.05, pz, .6 + r() * .35, 5, pick(LEAF), .7);
            if (i % 2 === 0) glow(px, 1.4 + r() * .3, pz, .16, .16, .16, pick([C.gold, C.ember, 0xff9ac0]), 1.2);
          }
        }
      }
      for (const s of [-1, 1]) { glow(s * 5, .06, cz, .8, .05, b - a - 6, 0x3fa7c4, .9); vis(s * 5.7, .1, cz, .3, .2, b - a - 6, PALE); }
      for (let z = a + 5; z < b - 3; z += 8) { vis(0, h - .5, z, half * 2, .4, .5, PALE); glow(0, h - .2, z + 4, half * 1.5, .1, 5, 0xbfe9ff, .7); }
      const x = serviceX(-1, half);
      solid(x - 4.6, x - 3, 0, .8, cz - 3, cz + 3, 0x8a6f4e);
      spot('briefCapitalGarden', x, cz, Math.PI / 2);
    },
    observatory({ half, a, b, cz, h }) {
      const x = serviceX(-1, half);
      const gx = half * .5, ring = (y, R, t, c, o) => S.tor(gx, fy + y, oz + cz, R, t, c, { rs: 4, seg: 28, glow: 1.5, ...o });
      cyl(gx, .5, cz, 4.4, 4.8, 1, P.c, { seg: 16 }); S.col(gx, fy + .5, oz + cz, 8.8, 1, 8.8);
      cyl(gx, 1.7, cz, .5, 1.3, 1.5, DARK, { seg: 10 }); cyl(gx, 2.5, cz, 1.6, .5, .4, P.t, { seg: 12 });
      S.sph(gx, fy + 5.4, oz + cz, 6, 6, 6, 0x2f6b75, { glow: .35 });
      for (const dy of [-1.8, 0, 1.8]) ring(5.4 + dy, Math.sqrt(9.3 - dy * dy), .09, dy ? P.b : accent, { rx: Math.PI / 2 });
      for (const ry of [0, Math.PI / 2]) ring(5.4, 3.05, .07, P.b, { ry });
      ring(5.4, 4.5, .2, C.gold, { rx: Math.PI / 2 + .42 });
      S.sph(gx + 4.5, fy + 5.4, oz + cz, 1.1, 1.1, 1.1, C.cream, { glow: .8 }); S.sph(gx - 2.6, fy + 7.4, oz + cz + 1.6, .7, .7, .7, C.ember, { glow: 1.2 });
      console_(x - 3.4, cz, 2.2, 5);
      if (cz - 14 > a + 2) {
        // a long glass tipped toward the side ports, on a pier with a yoke
        const tx = -half * .55, tz = cz - 14, tilt = .95, along = (t, r0, r1, len, c, o) => cyl(tx - Math.sin(tilt) * t, 4.6 + Math.cos(tilt) * t, tz, r0, r1, len, c, { seg: 10, rz: tilt, ...o });
        hit(tx - 2, tx + 2, 0, 2.4, tz - 2, tz + 2);
        cyl(tx, .3, tz, 2, 2.2, .6, DARK, { seg: 12 }); cyl(tx, 2.2, tz, .6, 1, 3.6, P.c, { seg: 10 });
        for (const s of [-1, 1]) vis(tx, 4.3, tz + s * 1.15, .7, 1.9, .3, P.t);
        along(1.2, .95, .95, 6, P.b); along(-2.6, .6, .6, 1.8, P.t); along(4.4, 1.2, 1.2, .9, C.gold); along(-1.6, 1.15, 1.15, .5, P.t);
        along(4.9, .9, .9, .12, 0x59d8ff, { glow: 1.6 }); along(-3.8, .3, .3, .8, DARK);
      }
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
      for (const z of [cz - 18, cz + 21]) if (z - 14 > a && z + 9 < b) for (const s of z > cz ? [-1] : [-1, 1]) {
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
      // coolant tanks with gauges across from the core
      for (const z of [cz - 7, cz - 13]) if (z - 3 > a) {
        const x = -half * .36;
        hit(x - 2, x + 2, 0, 6, z - 2, z + 2);
        cyl(x, .3, z, 2.1, 2.1, .6, DARK, { seg: 12 }); cyl(x, 3, z, 1.7, 1.7, 4.8, C.steel, { seg: 12 }); cyl(x, 5.6, z, .6, 1.7, .5, C.steel, { seg: 12 });
        for (const y of [1.5, 4.4]) cyl(x, y, z, 1.8, 1.8, .24, C.rust, { seg: 12 });
        glow(x, 2.9, z + 1.73, .3, 2.2, .08, accent, 1.5); vis(x + 1, 3.6, z + 1.5, .7, .7, .2, PALE);
      }
      for (const s of [-1, 1]) for (const y of [h - 4, h - 7]) S.zcyl(s * (half - 1.6), fy + y, oz + cz, .5, .5, b - a - 4, y % 2 ? C.rust : C.steel, { seg: 8 });
      if (cz - 19 > a) console_(-half * .6, cz - 16, 7, 2.4);
      const x = serviceX(-1, half);
      console_(x - 3.4, cz, 2.2, 5);
      spot('briefCapitalEngineering', x, cz, Math.PI / 2);
    },
  };

  // Fittings every room shares. The aisle and the lane to the service spot (at cz) stay open.
  const dress = (kind, { half, h, a, b, cz }) => {
    const len = b - a;
    for (const s of [-1, 1]) {
      S.zcyl(s * (half - 2.6), fy + h - 1.1, oz + cz, .45, .45, len - 1, s < 0 ? C.rust : C.steel, { seg: 8 });
    }
    if (kind === 'bridge') return;
    // corner fittings: a locker bank forward, a planted tub aft
    for (const s of [-1, 1]) {
      const x = s * (half - 2);
      solid(x - 1.2, x + 1.2, 0, 3.4, a, a + 2.4, DARK);
      for (const u of [-.6, .6]) { vis(x + u, 1.75, a + 2.45, 1, 3, .08, P.a); glow(x + u, 2.4, a + 2.52, .3, .1, .04, accent, 1.4); }
      solid(x - 1.2, x + 1.2, 0, 1, b - 2.4, b, P.c);
      vis(x, 1.03, b - 1.2, 2.1, .08, 2.1, 0x3b2f27); glow(x - s * 1.22, .62, b - 1.2, .04, .1, 1.8, accent, 1.2);
      fronds(x, 1.05, b - 1.2, 1.3, 6, pick(LEAF), 1); fronds(x, 1.1, b - 1.2, 1.1, 4, pick(LEAF), .45);
    }
    if (!['medbay', 'operations', 'lounge', 'quarters', 'observatory'].includes(kind)) return;
    // working tables with stools between the walls and the aisle, at both ends
    for (const q of [a + 7]) for (const s of [-1, 1]) {
      const x = s * Math.min(half * .42, half - 9);
      table(x, q, 3.6, 1.8); seat(x - 2.6, q, P.a, Math.PI / 2); seat(x + 2.6, q, P.a, -Math.PI / 2);
      glow(x, 1.16, q, 1.2, .08, .8, accent, 1.2);
    }
  };

  // Lane from the corridor mouth of buildDock's first room to the chain.
  for (const z of [-112, -116]) node(0, z);
  area(-4, 4, -119, -114, 6);
  let z = CHAIN_START;
  plan.rooms.forEach((kind, i) => {
    const baseSize = ROOMS[kind];
    if (!baseSize) throw new Error('unknown capital room ' + kind);
    // Additive opt-in room dimensions: no changes for the established fleet.
    const size = plan.roomSizes?.[kind] ?? baseSize;
    if (size !== baseSize && (!Array.isArray(size) || size.length !== 3 ||
        size.some((v,i)=>!Number.isInteger(v)||v<baseSize[i]||v>[48,100,20][i]))) {
      throw new Error('invalid capital room override ' + kind);
    }
    const [half, len, h] = size, gap = plan.gap ?? 24, last = i === plan.rooms.length - 1;
    // corridor
    const c0 = z - gap;
    solid(-7, 7, -3, 0, c0, z, DECK); solid(-7, 7, 6, 9, c0, z, DARK);
    solid(-7, -4, 0, 6, c0, z, WALL); solid(4, 7, 0, 6, c0, z, WALL);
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
    for (let q = a + 5; q < bIn - 3; q += 14) {
      vis(0, h - .3, q, half * 2 - 1, .6, 1.1, PALE);
      for (const x of [-half * .55, half * .55]) { vis(x, h - .14, q + 5, 7, .24, 4, DARK); glow(x, h - .34, q + 5, 5.8, .14, 3.1, 0xfff0d8, 1.1); }
    }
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
