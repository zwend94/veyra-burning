// The eleven planned capital hulls: one exterior silhouette and one deck plan each. The hangar bay and
// first room are the shared walkable dock (buildDock kind 'owned-deck'); capital-deck.js adds the rooms.
// Ship and buildDock are passed in by capitals.js so this module never imports it back.
import { C } from './core.js';
import { buildDeck } from './capital-deck.js';
import { capitalDefinition } from './capital-catalog.js';

const TAU = Math.PI * 2, HALF = Math.PI / 2;
const pal = (a, b, c, t, g, w) => Object.freeze({ a, b, c, t, g, win: w });
const CARGO = [0x9a5438, 0x2f6b75, 0xc0a878, 0x6e4f66, 0x7a2f2f, 0x6f7784];

export const PLANS = Object.freeze({
  pathfinder: { seed: 901, gap: 12, rooms: ['observatory', 'quarters', 'bridge'],
    P: pal(0x6c7f6a, 0xd8d2bb, 0x3a4340, 0xc7903f, 0x7de0a8, [0xdcf6e4, 0xffe2a8]) },
  aegis: { seed: 902, gap: 12, rooms: ['quarters', 'operations', 'bridge'],
    P: pal(0x8c6f78, 0xd9cfd1, 0x42384a, 0xb9555a, 0x8fc7ff, [0xe4f0ff, 0xffd2b0]) },
  horizon: { seed: 903, rooms: ['market', 'lounge', 'quarters', 'medbay', 'bridge'],
    P: pal(0xaeb6c4, 0xece7da, 0x4a5264, 0x5f79b8, 0x86b8ff, [0xfff2d4, 0xcfe4ff]) },
  ascendant: { seed: 904, rooms: ['garden', 'lounge', 'galley', 'quarters', 'bridge'],
    P: pal(0x3f7b74, 0xe7d9b0, 0x2d3d3f, 0xd2a548, 0xffd27a, [0xffe6b0, 0xfff4d8]) },
  imperium: { seed: 905, rooms: ['cargo', 'workshop', 'quarters', 'bridge'],
    P: pal(0x7e5a44, 0xa89882, 0x3b3330, 0xd8922f, 0xffab5e, [0xffd59a, 0xc7d8e0]) },
  sanctuary: { seed: 906, rooms: ['shuttlebay', 'observatory', 'galley', 'quarters', 'medbay', 'bridge'],
    P: pal(0x5d7d72, 0xcfd9cf, 0x34423f, 0x64a886, 0x6ff0c8, [0xd8fff0, 0xffe7b8]) },
  ark: { seed: 907, rooms: ['cargo', 'cargo', 'workshop', 'market', 'quarters', 'bridge'],
    P: pal(0x9b7a52, 0xc9b38a, 0x4c4034, 0x2f8f8a, 0xffc86a, [0xffdca0, 0xbfe9ff]) },
  citadel: { seed: 908, rooms: ['market', 'shuttlebay', 'galley', 'medbay', 'quarters', 'operations', 'bridge'],
    P: pal(0x77809a, 0xcdd1de, 0x3a3f52, 0xc86f52, 0x9ad0ff, [0xe8f1ff, 0xffd9a6]) },
  colossus: { seed: 909, rooms: ['workshop', 'reactor', 'cargo', 'galley', 'medbay', 'quarters', 'bridge'],
    P: pal(0x6b6a66, 0x93897a, 0x2f2e2d, 0xc4562a, 0xff9a4a, [0xffc890, 0xd8e0e4]) },
  dominion: { seed: 910, rooms: ['operations', 'quarters', 'galley', 'lounge', 'garden', 'workshop', 'medbay', 'bridge'],
    P: pal(0x5c5578, 0xc3bdd4, 0x2c2a3e, 0xa98ee0, 0xb78bff, [0xdccfff, 0xfff0d0]) },
  eternity: { seed: 911, rooms: ['lounge', 'garden', 'observatory', 'shuttlebay', 'market', 'galley', 'medbay', 'quarters', 'bridge'],
    P: pal(0xb9a27a, 0xf0ead8, 0x4d4a45, 0x6fa37a, 0xffe29a, [0xfff0c4, 0xd6f4e6]) },
});
export const PLANNED_HULLS = Object.freeze(Object.keys(PLANS));
export const builderName = id => 'owned' + id[0].toUpperCase() + id.slice(1);

// Parts shared by every silhouette. All of them stay clear of the hangar mouth, the bay (|x| < 50,
// y -4..31 aft of the first room) and the rooms (|x| < 37, y -3..25).
function kit(S, P, L, distanceDetail) {
  const fy = 0, mouth = 65, aft = mouth + 8, bow = aft - L;
  const colGap = Math.max(4.5, L / 130);
  // A bare box reads as a shipping crate. A raised cap along the top and corner posts at the
  // four verticals turn it into a framed hull panel instead, at a bounded, fixed triangle cost
  // regardless of the block's own size. Purely cosmetic: no new collision, same footprint.
  const mass = (x, y, z0, z1, w, h, c) => {
    const yc = fy + y, d = z1 - z0, zc = (z0 + z1) / 2;
    S.solid(x, yc, zc, w, h, d, c);
    if (Math.min(w, d) < 10 || h < 6) return;
    const capT = Math.min(2.4, Math.max(.8, Math.min(w, d) * .05));
    S.box(x, yc + h / 2 - capT / 2, zc, w + .6, capT, d + .6, P.t);
    const postT = Math.min(1.7, Math.max(.55, Math.min(w, h) * .075)), postH = Math.max(0, h - capT * 2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      S.box(x + sx * (w / 2 - postT / 2), yc - capT / 2, zc + sz * (d / 2 - postT / 2), postT, postH, postT, P.t);
  };
  // a tapered nose running from zBase toward -z
  const prow = (x, y, zBase, len, w, h, c, tx = .22, ty = .35) => {
    S.taper(x, fy + y, zBase - len / 2, w, h, len, tx, ty, c);
    S.col(x, fy + y, zBase - len * .3, w * .72, h * .7, len * .6);
  };
  const engine = (x, y, r, len = r * 2.2) => {
    S.zcyl(x, fy + y, aft - len - r * 1.6, r * 1.12, r * 1.12, r * 1.6, P.c, { seg: 14 });
    S.col(x, fy + y, aft - len - r * .8, r * 2, r * 2, r * 1.6);
    S.nozzle(x, fy + y, aft - len, r, len, P);
    S.col(x, fy + y, aft - len / 2, r * 1.7, r * 1.7, len);
    S.tor(x, fy + y, aft + r * .06, r * .93, r * .09, P.g, { seg: 18, rs: 4, glow: 1.7 });
  };
  // lit window rows along a side wall at |x| = at
  const lights = (at, z0, z1, y0, y1, rows = 6) => {
    for (const s of [-1, 1]) S.windows(s < 0 ? '-x' : 'x', s * at, z0, z1, fy + y0, fy + y1, rows, colGap, .7, P.win, colGap * .42, 1.2);
  };
  const skin = (x, y0, y1, z0, z1, c) => { for (const s of [-1, 1]) mass(s * x, (y0 + y1) / 2, z0, z1, 3, y1 - y0, c); };
  // Running lights at the nose: red to port, green to starboard, the way a real hull would carry
  // them. One glowing box each, fixed size, no new collision.
  const navLights = (span, y, z) => { S.box(-span, fy + y, z, .9, .9, .9, 0xff3030, { glow: 2.8 }); S.box(span, fy + y, z, .9, .9, .9, 0x30ff60, { glow: 2.8 }); };
  const deckGreeble = (y, z0, z1, x0, x1, n, size, up = true) => {
    const foreStart = S.F.l.length, aftStart = S.A.l.length;
    S.greeble(up ? 'y' : '-y', fy + y, z0, z1, x0, x1, n, size, size * .28, [P.a, P.b, P.c]);
    for (let i = foreStart + 1; i < S.F.l.length; i += 2) distanceDetail.add(S.F.l[i]);
    for (let i = aftStart + 1; i < S.A.l.length; i += 2) distanceDetail.add(S.A.l[i]);
  };
  return { fy, mouth, aft, bow, colGap, mass, prow, engine, lights, skin, deckGreeble, navLights };
}

const EXTERIOR = {
  // slender survey frame: a low keel, two forward booms and a sensor arch over the bow
  pathfinder(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    skin(41, -6, 20, -250, -40, P.a); lights(42.5, -245, -45, 3, 15);
    mass(0, -12, -270, 20, 34, 14, P.c); prow(0, -12, -270, -270 - bow, 34, 14, P.a); navLights(3, -12, bow + 3);
    mass(0, 30, -250, -60, 30, 8, P.b); deckGreeble(34, -245, -65, -14, 14, 26, 5);
    for (const s of [-1, 1]) {
      mass(s * 58, 8, -210, 30, 12, 10, P.b); prow(s * 58, 8, -210, -210 - bow, 12, 10, P.b, .2, .3);
      for (const z of [-180, -110, -30]) S.bar([s * 58, 8, z], [s * 40, 8, z], 3, P.c);
      mass(s * 68, 2, -5, 45, 20, 20, P.a); engine(s * 68, 2, 9.5);
      for (const z of [-160, -100]) { S.cyl(s * 58, 16, z, 8, 5, 2.4, P.b, { seg: 16 }); S.mast(s * 58, 17, z, 10, 1, P.g); }
    }
    for (const z of [-285, -255]) S.tor(0, 14, z, 58, 2.2, z < -270 ? P.t : P.b, { seg: 48, rs: 6 });
    S.tor(0, 14, -270, 58, .7, P.g, { seg: 48, rs: 4, glow: 1.8 });
    S.mast(0, 34, -120, 24, 1, P.g);
  },
  // two prows side by side, joined across the top: a convoy marshal
  aegis(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    skin(41, -8, 22, -255, -40, P.c);
    for (const s of [-1, 1]) {
      mass(s * 56, 6, -230, 30, 22, 26, P.a); prow(s * 56, 6, -230, -230 - bow, 22, 26, P.b); if (s < 0) navLights(56, 6, bow + 3);
      lights(67.6, -220, 20, -2, 16); deckGreeble(19.4, -220, 20, s * 56 - 9, s * 56 + 9, 22, 5);
      mass(s * 56, 22, -130, -40, 12, 6, P.t);
      engine(s * 66, -6, 9); engine(s * 44, -22, 7);
      mass(s * 66, -6, -20, 30, 16, 16, P.a); mass(s * 44, -22, -20, 40, 14, 12, P.c);
    }
    for (const z of [-200, -140, -80]) { mass(0, 31, z - 7, z + 7, 100, 5, P.b); S.bar([-48, 33.8, z], [48, 33.8, z], .8, P.g, { glow: 1.4 }); }
    S.box(0, 31.8, -140, 9, 2, 134, P.t); // a central spine catwalk joins the three cross-beams into one deck
    mass(0, 37, -130, -70, 32, 8, P.a); S.windows('-z', -130, -14, 14, 35, 40, 3, 4, .9, P.win, 2.4, 1.2);
    S.mast(0, 41, -100, 20, 1, P.g);
  },
  // stepped terraces with long promenade windows and an observation dome
  horizon(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    skin(42, -10, 26, -490, -40, P.b); lights(43.8, -480, -48, -2, 20, 5);
    mass(0, -13, -500, 20, 70, 16, P.c); prow(0, 2, -505, -505 - bow, 86, 40, P.b, .18, .3); navLights(3, 2, bow + 3);
    const tiers = [[30, 78, -480, -60], [39, 58, -440, -110], [48, 40, -390, -160]];
    for (const [y, w, z0, z1] of tiers) {
      mass(0, y, z0, z1, w, 8, P.a); mass(0, y + 4.4, z0, z1, w + 3, 1, P.t);
      lights(w / 2, z0 + 6, z1 - 6, y - 1, y + 1, 4);
    }
    S.sph(0, 56, -300, 34, 16, 34, 0x2f5572, { glow: .55 }); S.tor(0, 54, -300, 18, 1.2, P.t, { rx: HALF, seg: 36, rs: 5 });
    deckGreeble(27, -480, -60, -36, 36, 40, 7);
    for (const s of [-1, 1]) {
      mass(s * 66, -4, -90, 30, 30, 30, P.a); engine(s * 66, -4, 13);
      mass(s * 58, 14, -300, -150, 16, 8, P.a); S.bar([s * 66, 14, -150], [s * 44, 24, -120], 3, P.t);
      S.bar([s * 58, 14, -150], [s * 66, 10, -97], 2.2, P.a); // ties the side spar to the engine pod it leads to
    }
    S.mast(0, 52, -200, 30, 1, P.g);
  },
  // crescent wings sweeping forward from the stern, garden domes along the spine
  ascendant(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    skin(42, -8, 24, -500, -40, P.a); lights(43.8, -490, -50, 0, 18, 6);
    mass(0, -12, -500, 20, 60, 14, P.c); prow(0, 4, -500, -500 - bow, 60, 30, P.a, .1, .25); navLights(3, 4, bow + 3);
    for (const s of [-1, 1]) {
      let px = s * 62, pz = 30;
      for (let i = 1; i <= 8; i++) {
        const t = i / 8, x = s * (62 + Math.sin(t * Math.PI) * 62), z = 30 - t * 450;
        S.bar([px, 6, pz], [x, 6, z], 15 - i, i % 2 ? P.b : P.a);
        S.col((px + x) / 2, 6, (pz + z) / 2, Math.max(8, Math.abs(px - x)), 10, Math.abs(pz - z));
        S.bar([px, 13 - i * .4, pz], [x, 13 - i * .4, z], .9, P.g, { glow: 1.5 });
        if (i % 2 === 0) S.bar([x, 6, z], [s * 42, 4, z], 2.4, P.t);
        px = x; pz = z;
      }
      mass(s * 68, -6, -40, 30, 24, 22, P.a); engine(s * 68, -6, 11);
    }
    let gardenAft = null;
    for (const [z, r] of [[-130, 17], [-230, 21], [-340, 15]]) {
      mass(0, 29, z - r, z + r, r * 2.4, 4, P.c);
      S.sph(0, 31, z, r * 2, r * 1.2, r * 2, 0x3f7a5a, { glow: .5 }); S.tor(0, 31, z, r, .9, P.t, { rx: HALF, seg: 32, rs: 5 });
      S.tor(0, 31, z, r, .5, P.t, { seg: 32, rs: 4, arc: Math.PI }); // upper half only: the rooms are below
      // A garden walk links each dome to the next, so they read as one spine instead of three
      // platforms adrift along the hull.
      if (gardenAft !== null) S.box(0, 29.6, (gardenAft + (z + r)) / 2, 8, 1.6, gardenAft - (z + r), P.t);
      gardenAft = z - r;
    }
    deckGreeble(-19, -480, 0, -28, 28, 30, 7, false);
    S.mast(0, 40, -440, 26, 1, P.g);
  },
  // stacked industrial blocks, ore tanks and two deck cranes
  imperium(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    skin(42, -10, 24, -430, -40, P.c);
    mass(0, -20, -450, 20, 96, 30, P.a); prow(0, -12, -450, -450 - bow, 96, 46, P.c, .45, .5); navLights(3, -12, bow + 3);
    const blocks = [[-430, -350, 80, 26, P.b], [-335, -240, 66, 40, P.a], [-225, -150, 84, 22, P.t], [-135, -60, 60, 34, P.b]];
    for (const [z0, z1, w, h, c] of blocks) {
      mass(0, 27 + h / 2, z0, z1, w, h, c);
      deckGreeble(27 + h, z0 + 4, z1 - 4, -w / 2 + 4, w / 2 - 4, 16, 9);
      lights(w / 2, z0 + 6, z1 - 6, 32, 24 + h, 7);
    }
    // Catwalks and conduit runs bridge the gaps between blocks, so the industrial spine reads as
    // one connected plant instead of separate crates set on an open deck.
    for (let i = 0; i < blocks.length - 1; i++) {
      const [, z1, w0, h0] = blocks[i], [z0n, , w1, h1] = blocks[i + 1], gap = z0n - z1; if (gap < 2) continue;
      S.box(0, 27 + .8, (z1 + z0n) / 2, 17, 1.6, gap + 1, P.c);
      for (const s of [-1, 1]) { S.bar([s * 8, 28.4, z1], [s * 8, 28.4, z0n], .5, P.t); S.bar([s * (w0 / 2 - 5), 27 + h0 * .42, z1], [s * (w1 / 2 - 5), 27 + h1 * .42, z0n], 1.3, P.b); }
    }
    for (const s of [-1, 1]) {
      for (const z of [-380, -300, -220, -140]) {
        S.zcyl(s * 62, -8, z, 16, 16, 66, P.b, { seg: 14 }); S.col(s * 62, -8, z, 30, 30, 66);
        S.tor(s * 62, -8, z - 20, 16.4, 1, P.t, { seg: 20, rs: 4 }); S.tor(s * 62, -8, z + 20, 16.4, 1, P.t, { seg: 20, rs: 4 });
      }
      mass(s * 50, 32, -250, -235, 6, 30, P.c); S.bar([s * 50, 46, -242], [s * 86, 60, -300], 3, C.gold); S.bar([s * 86, 60, -300], [s * 86, 30, -300], .7, P.c);
      mass(s * 70, -4, -60, 30, 36, 36, P.c); engine(s * 70, -4, 15);
    }
    engine(0, -26, 13);
    S.mast(0, 68, -290, 26, 1, P.g);
  },
  // open truss frame hung with research pods
  sanctuary(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    const z0 = bow + 150;
    skin(42, -8, 26, -600, -40, P.a); lights(43.8, -590, -50, 0, 20, 8);
    mass(0, -14, z0, 20, 56, 12, P.c);
    for (const [x, y] of [[-72, 44], [72, 44], [-72, -40], [72, -40]]) { S.bar([x, y, 30], [x, y, z0], 5, P.b); S.col(x, y, (30 + z0) / 2, 5, 5, 30 - z0); }
    for (let z = 20; z > z0; z -= 62) {
      for (const [a, b] of [[[-72, 44], [72, 44]], [[-72, -40], [72, -40]], [[-72, -40], [-72, 44]], [[72, -40], [72, 44]]]) S.bar([a[0], a[1], z], [b[0], b[1], z], 3.2, P.b);
      for (const s of [-1, 1]) { S.bar([s * 72, -40, z], [s * 72, 44, z - 62], 1.6, P.t); S.bar([0, 44, z], [s * 72, 44, z], 1, P.g, { glow: 1.2 }); }
    }
    for (let z = -40; z > z0 + 40; z -= 124) for (const s of [-1, 1]) {
      S.zcyl(s * 92, 2, z - 20, 17, 17, 70, P.a, { seg: 16 }); S.col(s * 92, 2, z - 20, 32, 32, 70);
      for (const dz of [-30, 30]) S.tor(s * 92, 2, z - 20 + dz, 17.4, 1.4, P.t, { seg: 22, rs: 5 });
      S.windows(s < 0 ? '-x' : 'x', s * 108.6, z - 45, z + 5, -2, 6, 6, 8, .85, P.win, 3, 1.2);
    }
    mass(0, 40, -380, -260, 52, 16, P.b); S.windows('-z', -380, -22, 22, 36, 44, 5, 5, .9, P.win, 3, 1.4);
    prow(0, 0, z0, z0 - bow, 120, 66, P.a, .12, .2); navLights(3, 0, bow + 3);
    for (const s of [-1, 1]) { mass(s * 72, 2, -30, 40, 30, 36, P.c); engine(s * 72, 2, 15); engine(s * 72, -40, 8); }
    S.mast(0, 50, -320, 44, 1, P.g);
    deckGreeble(48, -370, -270, -24, 24, 24, 6);
  },
  // two long freight hulls carrying rows of containers, bridged over the deck
  ark(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    const z0 = bow + 170;
    skin(42, -10, 24, -620, -40, P.c);
    for (const s of [-1, 1]) {
      mass(s * 92, -8, z0, 20, 54, 34, P.a); prow(s * 92, -8, z0, z0 - bow, 54, 34, P.b, .35, .4); if (s < 0) navLights(92, -8, bow + 3);
      lights(119, z0 + 10, 0, -18, 2, 8); deckGreeble(9, z0 + 8, 10, s * 92 - 24, s * 92 + 24, 30, 10);
      let k = s > 0 ? 0 : 3, zLast = -20;
      for (let z = -20; z > z0 + 30; z -= 46) for (const dx of [-13, 13]) {
        const tall = (k++ % 3) + 1;
        for (let i = 0; i < tall; i++) mass(s * 92 + dx, 17 + i * 14, z - 40, z, 22, 13, CARGO[(k + i) % CARGO.length]);
        zLast = z - 40;
      }
      // A crane gantry track along the container stacks reads as cargo-handling machinery, not a
      // loose pile of boxes left on an open deck.
      const gy = 17 + 3 * 14 + 4;
      for (const dx of [-13, 13]) S.bar([s * 92 + dx, gy, -14], [s * 92 + dx, gy, zLast], 1.1, P.t);
      for (let z = -20; z > zLast; z -= 92) S.bar([s * 92 - 13, gy, z], [s * 92 + 13, gy, z], .9, P.b);
      mass(s * 92, -8, -10, 40, 40, 30, P.c); engine(s * 108, -8, 14); engine(s * 76, -8, 14);
    }
    for (let z = -80; z > z0 + 40; z -= 140) { mass(0, 34, z - 9, z + 9, 134, 8, P.t); mass(0, -30, z - 9, z + 9, 134, 10, P.c); }
    mass(0, 46, -330, -240, 44, 18, P.b); S.windows('-z', -330, -18, 18, 42, 52, 5, 5, .9, P.win, 3, 1.4);
    mass(0, -18, z0 + 60, 10, 40, 12, P.c);
    S.mast(0, 55, -290, 40, 1, P.g);
  },
  // three stacked flight decks under a control tower
  citadel(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    const z0 = bow + 190;
    skin(43, -10, 28, -660, -40, P.a); lights(44.8, -650, -50, 0, 22, 7);
    const decks = [[34, 210, z0 + 40], [68, 170, z0 + 110], [-34, 190, z0 + 80]];
    for (const [y, w, front] of decks) {
      mass(0, y, front, -30, w, 7, P.c); mass(0, y + 4, front, -30, w - 6, 1, P.b);
      for (const s of [-1, 1]) {
        mass(s * (w / 2 - 2), y + 8, front + 30, -60, 3, 10, P.a);
        S.bar([s * (w / 2 - 14), y + 4.8, front + 10], [s * (w / 2 - 14), y + 4.8, -40], 1.1, P.g, { glow: 1.6 });
        lights(w / 2 + .2, front + 10, -40, y - 1, y + 1, 4);
      }
      for (let z = -90; z > front + 40; z -= 95) for (const s of [-1, 1]) { mass(s * w * .28, y + 7, z - 22, z, 16, 5, P.a); S.wedge(s * w * .28, y + 7, z - 29, 14, 4, 14, .3, .1, P.t); }
    }
    for (const x of [-60, 60]) for (let z = -100; z > z0 + 140; z -= 160) { mass(x, 17, z - 6, z + 6, 8, 100, P.a); }
    mass(58, 104, -190, -120, 30, 64, P.b); lights(73.2, -184, -126, 80, 130, 8); S.windows('-z', -190, 46, 70, 82, 130, 8, 6, .9, P.win, 3, 1.4);
    prow(0, -2, z0 + 40, z0 + 40 - bow, 150, 56, P.a, .14, .25); navLights(3, -2, bow + 3);
    for (const s of [-1, 1]) for (const x of [66, 104]) { mass(s * x, -6, -20, 40, 30, 30, P.c); engine(s * x, -6, 13); }
    S.mast(58, 136, -155, 40, 1, P.g);
    deckGreeble(136, -186, -124, 45, 71, 24, 5);
  },
  // a massive refinery spine above the decks, radiator fins and six drives
  colossus(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    const z0 = bow + 300;
    skin(44, -14, 26, -680, -40, P.c);
    mass(0, 62, z0, 20, 96, 66, P.a); lights(48.2, z0 + 10, 10, 34, 88, 12);
    mass(0, -34, z0 + 120, 20, 120, 40, P.c);
    deckGreeble(95, z0 + 10, 10, -44, 44, 110, 22);
    deckGreeble(-54, z0 + 130, 10, -56, 56, 60, 20, false);
    let spineZ = null;
    for (let z = -100; z > z0 + 60; z -= 150) {
      for (const s of [-1, 1]) {
        S.zcyl(s * 92, 24, z - 40, 30, 30, 112, P.b, { seg: 16 }); S.col(s * 92, 24, z - 40, 56, 56, 112);
        for (const dz of [-48, 0, 48]) S.tor(s * 92, 24, z - 40 + dz, 30.6, 2, P.t, { seg: 26, rs: 5 });
        mass(s * 62, 24, z - 48, z - 32, 20, 10, P.c);
        mass(s * 170, -30, z - 100, z - 20, 96, 3, P.c); S.bar([s * 120, -28.4, z - 60], [s * 218, -28.4, z - 60], 2, P.g, { glow: 1.3 });
        S.bar([s * 60, -30, z - 60], [s * 122, -30, z - 60], 6, P.a);
        // Radiator fins at each engineering ring are tied to the next by a strut, instead of each
        // standing alone off the hull.
        if (spineZ !== null) S.bar([s * 170, -30, spineZ], [s * 170, -30, z - 60], 1.4, P.c);
      }
      mass(0, 101, z - 58, z - 22, 40, 14, P.t);
      if (spineZ !== null) S.box(0, 101.6, (spineZ + z - 40) / 2, 10, 2, spineZ - (z - 40), P.t);
      spineZ = z - 60;
    }
    mass(0, 122, -300, -200, 46, 30, P.b); S.windows('-z', -300, -20, 20, 114, 132, 7, 6, .9, P.win, 3.4, 1.6);
    prow(0, 20, z0, z0 - bow, 160, 130, P.a, .3, .35); navLights(3, 20, bow + 3);
    for (const s of [-1, 1]) { mass(s * 92, -20, -40, 30, 64, 92, P.a); engine(s * 92, 4, 26); engine(s * 92, -52, 17); }
    engine(0, 70, 30); engine(0, -38, 19);
    S.mast(0, 137, -250, 60, 1, P.g);
  },
  // terraced modules climbing toward a command tower at the stern
  dominion(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    const z0 = bow + 340;
    skin(44, -10, 28, -760, -40, P.a); lights(45.8, -750, -50, 0, 22, 7);
    mass(0, -30, z0, 20, 130, 32, P.c);
    const steps = 6, span = (30 - z0) / steps;
    let prevSide = null, prevB = null;
    for (let i = 0; i < steps; i++) {
      const a = z0 + i * span, b = a + span - 14, h = 14 + i * 13, w = 150 - i * 12;
      mass(0, 32 + h / 2, a, b, w - 30, h, i % 2 ? P.b : P.a); mass(0, 33 + h, a, b, w - 24, 2, P.t);
      lights(w / 2 - 14.8, a + 8, b - 8, 38, 30 + h, 9);
      const side = Math.max(w / 2 + 6, 69); // stays clear of the bay and rooms inside
      for (const s of [-1, 1]) {
        mass(s * side, 6, a + 10, b - 10, 36, 26, i % 2 ? P.a : P.b); lights(side + 18.2, a + 14, b - 14, -2, 16, 8);
        // Each step's side pod is strutted to the one before it, so the terrace reads as a built
        // structure climbing the hull instead of separate pods set beside it.
        if (prevSide !== null) S.bar([s * prevSide, 6, prevB], [s * side, 6, a + 10], 2, P.t);
      }
      deckGreeble(34 + h, a + 6, b - 6, -(w / 2 - 22), w / 2 - 22, 16, 12);
      prevSide = side; prevB = b - 10;
    }
    mass(0, 152, -130, -50, 44, 76, P.b); mass(0, 198, -150, -40, 86, 18, P.a);
    S.windows('-z', -150, -38, 38, 193, 204, 6, 6, .95, P.win, 4, 1.8);
    S.tor(0, 224, -95, 34, 2.4, P.g, { rx: HALF, seg: 48, rs: 6, glow: 1.5 });
    prow(0, -6, z0, z0 - bow, 150, 80, P.a, .16, .2); navLights(3, -6, bow + 3);
    for (const s of [-1, 1]) { for (const x of [68, 118]) { mass(s * x, -12, -30, 30, 40, 44, P.c); engine(s * x, -12, 19); } }
    engine(0, -52, 18);
    S.mast(0, 207, -95, 70, 1, P.g);
  },
  // an open garden frame: dome gardens and ring habitats along a slender bow
  eternity(S, P, H) {
    const { mass, prow, engine, lights, skin, deckGreeble, bow, navLights } = H;
    const z0 = bow + 420;
    skin(44, -10, 28, -860, -40, P.b); lights(45.8, -850, -50, 0, 22, 7);
    mass(0, -24, z0, 20, 74, 24, P.a); mass(0, -40, z0 + 80, -20, 26, 14, P.c);
    for (let z = -110; z > z0 + 60; z -= 190) {
      mass(0, 34, z - 46, z + 46, 100, 8, P.a);
      // habitats ride above the deck ceilings, their upright ribs ending at the dome's waist
      S.sph(0, 50, z, 82, 52, 82, 0x3f7a58, { glow: .45 });
      S.tor(0, 50, z, 41, 1.8, P.t, { rx: HALF, seg: 32, rs: 4 }); S.tor(0, 50, z, 41, 1.2, P.t, { seg: 24, rs: 4, arc: Math.PI }); S.tor(0, 50, z, 41, 1.2, P.t, { ry: HALF, seg: 24, rs: 4, arc: Math.PI });
      S.tor(0, 6, z - 95, 120, 7, P.b, { seg: 36, rs: 5 }); S.tor(0, 6, z - 95, 120, 1.4, P.g, { seg: 36, rs: 3, glow: 1.7 });
      for (let i = 0; i < 4; i++) { const t = i / 4 * TAU + .79; S.bar([Math.cos(t) * 52, 6 + Math.sin(t) * 52, z - 95], [Math.cos(t) * 113, 6 + Math.sin(t) * 113, z - 95], 4, P.c); }
    }
    for (const s of [-1, 1]) { S.bar([s * 56, -20, 20], [s * 30, -20, z0], 8, P.b); S.col(s * 43, -20, (20 + z0) / 2, 30, 10, 20 - z0); }
    deckGreeble(-12, z0 + 20, -880, -30, 30, 16, 14);
    prow(0, -4, z0, z0 - bow, 92, 62, P.b, .04, .12); navLights(3, -4, bow + 3);
    mass(0, 48, -70, -44, 30, 28, P.a); S.windows('-z', -70, -12, 12, 42, 58, 6, 5, .95, P.win, 3, 1.6);
    for (const s of [-1, 1]) { mass(s * 76, -8, -40, 30, 40, 40, P.a); engine(s * 76, -8, 19); engine(s * 76, -46, 12); }
    S.mast(0, 62, -57, 56, 1, P.g);
  },
};

// Red to port, green to starboard, white astern (ART_BIBLE §9): set just outside the drawn hull.
function runningLights(S, L) {
  let port = [Infinity], star = [-Infinity], stern = [-Infinity];
  for (const k of [S.F, S.A]) for (const part of [...k.l, ...k.g]) for (let i = 0, p = part.p; i < p.length; i += 3) {
    if (p[i] < port[0]) port = [p[i], p[i + 1], p[i + 2]];
    if (p[i] > star[0]) star = [p[i], p[i + 1], p[i + 2]];
    if (p[i + 2] > stern[0]) stern = [p[i + 2], p[i], p[i + 1]];
  }
  const d = Math.max(4, L / 75);
  S.box(port[0] - d / 2, port[1], port[2], d, d, d, 0xff3b30, { glow: 1.7 });
  S.box(star[0] + d / 2, star[1], star[2], d, d, d, 0x39ff6a, { glow: 1.5 });
  S.box(stern[1], stern[2], stern[0] + d / 2, d, d, d, 0xffffff, { glow: 2.2 });
}

// Lets a test watch what the exterior draws: rings and domes carry no collision box to check.
export const hullProbe = { exterior: null };

export function plannedHull(id, Ship, buildDock) {
  const plan = PLANS[id], L = capitalDefinition(id).length, P = plan.P;
  const S = new Ship(plan.seed, -Math.round(L * .28));
  // Long hulls spread the same detail budget over more surface.
  S.dens = Math.min(.55, 210 / L);
  const dock = buildDeck(S, buildDock(S, 0, 30, P, 'owned-deck'), plan, P);
  const hullFrom = S.boxes.length;
  hullProbe.exterior?.(S, dock);
  const distanceDetail = new Set();
  EXTERIOR[id](S, P, kit(S, P, L, distanceDetail));
  runningLights(S, L);
  // Keep silhouettes, interior meshes and lights in the base draw range. Only
  // alternate non-colliding surface ornaments move to the tail of each batch.
  const baseCounts = [S.F, S.A].map(part => {
    const base = part.l.filter(piece => !distanceDetail.has(piece));
    part.l = [...base, ...part.l.filter(piece => distanceDetail.has(piece))];
    return base.reduce((count, piece) => count + piece.p.length / 3, 0);
  });
  dock.hullFrom = hullFrom;
  const model = S.out(L, dock);
  model.distanceDetail = [model.fore, model.aft].flatMap((group, i) => {
    const geometry = group.userData.lit.geometry;
    return geometry.attributes.position.count > baseCounts[i] ? [{ geometry, baseCount: baseCounts[i] }] : [];
  });
  model.palette = P;
  return model;
}
