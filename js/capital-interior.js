// The fit-out of your own capital ship: wall architecture, ceilings, floors, signs and approved props
// for every room and passage of its deck plan. One kit serves all fifteen hulls; the plan, the room kind
// and the hull's palette decide what each metre looks like. Sections are built as the player nears them.
// Coordinates are the berth's own (metres from the ship), so everything rides with cap.group.
import { THREE, Kit, mats, rng, scratchKits, textTexture } from './core.js';
import { acquireAsset } from './asset-library.js';
import { deckPlan } from './capital-minimap.js';
import { captainHelmLayout } from './capital-viewport.js';
import { ATTACK_CAPITAL_DEFS } from './attack-capital-definitions.js';

const BAND = 5.2, MODULE = 4, DARK = 0x34312f, PALE = 0xb5ab97, STEEL = 0x8c949c, DECKPLATE = 0x57534e, SPACE = 0x0c1c30;
const CRATES = [0x9a5438, 0x2f6b75, 0xc0a878, 0x6e4f66, 0x7a2f2f, 0x6f7784], LEAF = [0x4f7a4a, 0x6f8f45, 0x3f6b56, 0x8a9a52];
// What a room's walls are made of, and the colour that marks it (also worn by the passage leading to it).
export const THEMES = Object.freeze({
  quarterdeck: { tint: null, mods: ['panel', 'screen', 'alcove', 'locker', 'vent', 'art'] },
  bridge: { tint: 0x46597a, mods: ['screen', 'window', 'panel', 'rack', 'window'] },
  quarters: { tint: 0x8c6848, mods: ['locker', 'alcove', 'window', 'art', 'panel'] },
  galley: { tint: 0xa57c46, mods: ['shelf', 'panel', 'window', 'vent', 'art'] },
  medbay: { tint: 0xc4d4cd, mods: ['medical', 'screen', 'panel', 'window'] },
  workshop: { tint: 0x8f7a3f, mods: ['tools', 'pipes', 'shelf', 'vent', 'rack'] },
  cargo: { tint: 0x7d6a4c, mods: ['shelf', 'pipes', 'vent', 'panel', 'tools'] },
  market: { tint: 0x84505c, mods: ['shelf', 'art', 'alcove', 'screen'] },
  lounge: { tint: 0x66507c, mods: ['window', 'alcove', 'art', 'plants', 'panel'] },
  garden: { tint: 0x4f7048, mods: ['plants', 'window', 'panel', 'plants', 'alcove'] },
  observatory: { tint: 0x364a72, mods: ['window', 'screen', 'window', 'panel'] },
  operations: { tint: 0x3d605f, mods: ['rack', 'screen', 'panel', 'screen', 'vent'] },
  shuttlebay: { tint: 0x626a78, mods: ['pipes', 'panel', 'tools', 'window', 'vent'] },
  reactor: { tint: 0x7a4330, mods: ['pipes', 'rack', 'vent', 'screen'] },
});

const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const hash = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

// A wall as a surface: u runs along it, v up from the deck, w out into the room.
const sideWall = (K, s, face, fy) => (u, v, w, du, dv, dw, c, o) => K.box(face - s * w, fy + v, u, dw, dv, du, c, o);
const endWall = (K, dir, face, fy) => (u, v, w, du, dv, dw, c, o) => K.box(u, fy + v, face + dir * w, du, dv, dw, c, o);

// Each module fills one bay of the human-height band. B draws on the wall, m is the bay's centre.
const MODULES = {
  panel(B, m, S) {
    B(m, 3, .1, 3.3, 3.2, .06, S.panel);
    for (const u of [-1.2, 0, 1.2]) B(m + u, 3, .15, .14, 3.2, .06, S.shade);
    B(m, 4.2, .17, 3.3, .2, .08, S.trim); B(m, 1.9, .17, 3.3, .12, .08, S.shade);
    for (let i = 0; i < 3; i++) B(m - 1.3 + i * .28, 4.55, .16, .14, .1, .04, i === S.pick(3) ? S.accent : 0x7dff9a, { glow: 1.5 });
  },
  screen(B, m, S) {
    B(m, 3.1, .12, 3.4, 2.5, .12, DARK); B(m, 3.1, .2, 3.05, 2.15, .04, 0x10283c, { glow: 1 });
    for (let i = 0; i < 6; i++) B(m - 1.2 + S.rand() * .5 + .25, 3.95 - i * .34, .23, .4 + S.rand() * 1.5, .07, .02, i % 3 ? 0x59d8ff : S.accent, { glow: 1.6 });
    for (let i = 0; i < 4; i++) B(m + .45 + i * .24, 2.35 + (.1 + S.rand() * .5), .23, .14, .2 + S.rand() * 1, .02, 0x7dff9a, { glow: 1.3 });
    B(m, 1.62, .3, 3.2, .14, .34, S.trim); for (let i = 0; i < 8; i++) B(m - 1.35 + i * .38, 1.71, .32, .2, .05, .16, i % 3 ? PALE : S.accent, i % 3 ? undefined : { glow: 1.4 });
  },
  window(B, m, S) {
    B(m, 3.1, .08, 3.2, 3, .04, SPACE, { glow: .9 });
    for (let i = 0; i < 11; i++) B(m + (S.rand() - .5) * 2.8, 1.85 + S.rand() * 2.5, .11, .05, .05, .02, 0xdfefff, { glow: 1.9 });
    for (const u of [-1.75, 1.75]) B(m + u, 3.1, .2, .3, 3.4, .28, S.trim);
    for (const v of [1.5, 4.7]) B(m, v, .2, 3.8, .26, .3, S.trim);
    B(m, 3.1, .14, .1, 3, .1, S.shade); B(m, 1.3, .24, 3.4, .1, .36, PALE);
  },
  locker(B, m, S) {
    for (const u of [-1.2, 0, 1.2]) {
      B(m + u, 2.8, .14, 1.1, 2.9, .2, S.panel); B(m + u, 2.8, .25, .94, 2.7, .02, mix(S.panel, PALE, .25));
      for (let i = 0; i < 3; i++) B(m + u, 3.8 - i * .16, .27, .5, .05, .02, DARK);
      B(m + u + .32, 2.6, .28, .07, .34, .06, PALE); B(m + u, 3.2, .27, .4, .16, .02, S.accent, { glow: 1.2 });
    }
    B(m, 4.5, .18, 3.6, .24, .3, S.trim);
  },
  rack(B, m, S) {
    for (const u of [-1, 1]) {
      B(m + u, 2.95, .16, 1.6, 3.4, .28, DARK);
      for (let v = 1.5; v < 4.5; v += .42) {
        B(m + u, v, .31, 1.4, .3, .03, mix(DARK, STEEL, .35));
        for (let i = 0; i < 4; i++) if (S.rand() < .7) B(m + u - .5 + i * .2, v, .34, .08, .07, .02, [0x7dff9a, 0x59d8ff, S.accent][S.pick(3)], { glow: 1.8 });
        B(m + u + .42, v, .34, .36, .05, .02, PALE);
      }
      B(m + u, 4.72, .2, 1.7, .12, .36, S.trim);
    }
  },
  pipes(B, m, S) {
    B(m, 3.1, .07, 3.4, 3.6, .02, S.shade);
    for (let i = 0; i < 4; i++) {
      const u = m - 1.2 + i * .8, c = [STEEL, 0x9a5a38, S.trim, STEEL][(i + S.pick(4)) % 4];
      B(u, 3, .24, .24, 3.8, .24, c);
      for (const v of [1.6, 3, 4.4]) B(u, v, .24, .34, .12, .32, DARK);
    }
    B(m, 2.3, .34, 3.3, .18, .14, 0x9a5a38); B(m + .4, 2.3, .44, .5, .5, .06, 0xc4562a); B(m + .4, 2.3, .48, .16, .16, .04, PALE);
    B(m - 1.2, 4.1, .4, .3, .2, .04, S.accent, { glow: 1.6 });
  },
  shelf(B, m, S) {
    B(m, 2.9, .06, 3.5, 3.4, .04, DARK);
    for (const u of [-1.75, 1.75]) B(m + u, 2.9, .22, .14, 3.4, .36, STEEL);
    for (const v of [1.4, 2.55, 3.7, 4.55]) B(m, v, .22, 3.5, .1, .36, PALE);
    for (const v of [1.45, 2.6, 3.75]) for (let u = -1.55; u < 1.3;) {
      const w = .35 + S.rand() * .6, h = .35 + S.rand() * .55; if (S.rand() < .82) B(m + u + w / 2, v + h / 2, .22, w - .08, h, .26, CRATES[S.pick(CRATES.length)]); u += w;
    }
  },
  vent(B, m, S) {
    B(m, 3.2, .12, 3, 2.6, .14, S.shade);
    for (let i = 0; i < 9; i++) B(m, 2.15 + i * .26, .2, 2.6, .09, .08, STEEL);
    for (const u of [-1.4, 1.4]) for (const v of [2, 4.4]) B(m + u, v, .22, .14, .14, .06, PALE);
    B(m, 4.75, .16, 1.6, .28, .08, 0xd8a32f); for (let i = 0; i < 4; i++) B(m - .6 + i * .4, 4.75, .21, .16, .28, .02, DARK);
  },
  alcove(B, m, S) {
    B(m, 3, .06, 3.2, 3.3, .04, mix(S.panel, DARK, .5));
    for (const u of [-1.7, 1.7]) B(m + u, 3, .2, .34, 3.5, .34, S.panel);
    B(m, 4.7, .2, 3.7, .26, .34, S.panel); B(m, 4.5, .24, 2.8, .07, .2, 0xffd9a0, { glow: 1.5 });
    B(m, 1.75, .28, 3, .2, .4, S.trim); for (const u of [-.75, .75]) { B(m + u, 1.93, .28, 1.35, .14, .36, S.soft); B(m + u, 2.55, .12, 1.35, .9, .12, S.soft); }
    B(m, 3.6, .12, 1.2, .8, .08, PALE); B(m, 3.6, .17, 1, .6, .02, mix(S.accent, SPACE, .6), { glow: 1.1 });
  },
  plants(B, m, S) {
    B(m, 3, .07, 3.4, 3.4, .03, mix(S.shade, 0x1f2a1c, .5));
    B(m, 4.62, .28, 3.2, .14, .4, STEEL); B(m, 4.52, .3, 2.9, .05, .3, 0xd8f0ff, { glow: 1.7 });
    for (const v of [1.5, 2.95]) {
      B(m, v, .26, 3.3, .28, .42, 0x6b5a48); B(m, v + .16, .26, 3.1, .06, .34, 0x3b2f27);
      for (let i = 0; i < 9; i++) {
        const u = m - 1.4 + i * .35, h = .25 + S.rand() * .7, c = LEAF[S.pick(4)];
        B(u, v + .18 + h / 2, .24, .06, h, .06, c);
        for (let k = 0; k < 3; k++) B(u + (S.rand() - .5) * .3, v + .25 + h * (.4 + k * .3), .24 + (S.rand() - .5) * .16, .34, .07, .18, LEAF[S.pick(4)], { rz: (S.rand() - .5) * 1.1 });
        if (S.rand() < .18) B(u, v + .3 + h, .3, .1, .1, .1, [0xffb04a, 0xff9ac0][S.pick(2)], { glow: 1.1 });
      }
    }
  },
  art(B, m, S) {
    B(m, 3.05, .1, 2.9, 2.5, .08, PALE); B(m, 3.05, .16, 2.65, 2.25, .04, mix(S.panel, SPACE, .55));
    for (let i = 0; i < 6; i++) B(m + (S.rand() - .5) * 1.7, 3.05 + (S.rand() - .5) * 1.4, .19 + i * .006, .3 + S.rand() * .9, .15 + S.rand() * .6, .02, [0xd8a32f, 0xc4562a, 0x3f8f8a, 0xece7da, S.soft][S.pick(5)]);
    B(m, 4.55, .34, 1.1, .1, .18, DARK); B(m, 4.48, .36, .9, .05, .14, 0xfff0d8, { glow: 1.6 });
    for (const u of [-1.75, 1.75]) { B(m + u, 3, .14, .12, 3.4, .14, S.trim); }
  },
  tools(B, m, S) {
    B(m, 3.2, .1, 3.4, 2.7, .1, mix(S.panel, DARK, .35));
    for (let u = -1.45; u <= 1.5; u += .36) {
      const h = .4 + S.rand() * .8; B(m + u, 3.95 - h / 2, .19, .1, h, .08, STEEL); B(m + u, 3.95, .2, .24, .18, .1, S.rand() < .4 ? 0xc4562a : DARK);
      if (S.rand() < .6) B(m + u, 2.45 + S.rand() * .2, .2, .26, .34, .14, CRATES[S.pick(CRATES.length)]);
    }
    B(m, 1.75, .3, 3.5, .16, .42, PALE); for (const u of [-1.4, -.4, .6, 1.4]) B(m + u, 1.98, .28, .4 + S.rand() * .4, .26, .3, [STEEL, 0x9a5438, DARK][S.pick(3)]);
  },
  medical(B, m, S) {
    B(m, 3, .1, 3.3, 3.2, .1, 0xd8ded8);
    for (const u of [-1.05, 1.05]) { B(m + u, 2.3, .2, 1.1, 1.6, .06, 0xc4d0ca); B(m + u, 2.3, .25, .06, .5, .04, STEEL); B(m + u, 3.75, .2, 1.1, .9, .04, 0x1d4d5a, { glow: .9 }); for (let i = 0; i < 4; i++) B(m + u - .36 + i * .24, 3.55 + S.rand() * .3, .23, .13, .24, .02, [0x4fe0c0, 0xece7da, 0xff8a7a][S.pick(3)], { glow: 1.2 }); }
    B(m, 3.2, .18, .26, .9, .03, 0x3fae8f, { glow: 1.4 }); B(m, 3.2, .18, .9, .26, .03, 0x3fae8f, { glow: 1.4 });
  },
};
export const MODULE_KINDS = Object.freeze(Object.keys(MODULES));

// Base plate, skirting and rail: the frame every bay sits in. Then the module itself.
function bayOf(B, m, width, kind, S) {
  B(m, BAND / 2, .03, width, BAND, .02, S.wall);
  B(m, .45, .12, width, .9, .14, S.shade); B(m, .96, .2, width, .12, .1, S.trim); B(m, .2, .2, width - .3, .08, .06, S.accent, { glow: .9 });
  if (kind) MODULES[kind](B, m, S);
  B(m, BAND, .22, width, .22, .24, S.trim); B(m, BAND - .16, .2, width - .5, .05, .12, 0xfff0d8, { glow: .9 });
}
// Walk a run of wall in bays, never using the same module twice in a row.
function run(B, from, to, mods, S) {
  const n = Math.max(1, Math.floor((to - from) / MODULE)), width = (to - from) / n;
  for (let i = 0; i < n; i++) {
    let kind = mods[S.pick(mods.length)];
    if (kind === S.last) kind = mods[(mods.indexOf(kind) + 1) % mods.length];
    S.last = kind; S.used.add(kind);
    bayOf(B, from + width * (i + .5), width, width >= 3.7 ? kind : null, S);
  }
}

// Original native, batched furniture. Its centre instrument is the existing
// licensed station-helm asset; surrounding panels, command chair and framing
// belong to the same hull palette and become more elaborate with ship tier.
export function dressCaptainHelm(K, h, S) {
  const { x, floor: fy, consoleZ: z, seatZ: sz, width: w, tier } = h;
  const box = (u, y, v, dx, dy, dz, c, o) => K.box(x + u, fy + y, z + v, dx, dy, dz, c, o);
  const glow = (u, y, v, dx, dy, dz, c = S.accent) => box(u, y, v, dx, dy, dz, c, { glow: 1.5 });
  const metal = S.rib, shell = S.trim, soft = mix(S.shade, S.panel, .58), frame = S.upper;
  // A purpose-built command bank rather than a desk in the aisle: swept
  // support pylons, two instrument wings and an isolated central flight display.
  for (const sign of [-1, 1]) {
    const u = sign * (w * .34), wing = (w - 1.62) * .5;
    box(u, .10, 0, wing + .14, .2, 1.18, metal);
    box(u, .57, -.08, wing * .82, .89, .76, soft, { rz: sign * -.12 });
    box(u, 1.01, 0, wing, .18, 1.08, shell);
    box(u, 1.16, .01, wing * .93, .16, .93, DARK, { rx: -.25 });
    // The slanted screens face the seated player. Distinct panels read as
    // shield, weapons/energy and formation/sensor information, not idle neon.
    const n = 2 + tier, pitch = wing * .82 / n;
    for (let i = 0; i < n; i++) {
      const a = u + (i - (n - 1) / 2) * pitch;
      box(a, 1.22, .19, pitch * .9, .36, .2, frame, { rx: -.53 });
      box(a, 1.24, .286, pitch * .8, .25, .04, 0x142b3a, { rx: -.53 });
      for (let k = 0; k < 3; k++) glow(a - pitch * .22 + k * pitch * .22, 1.22 + k * .035, .32, pitch * .13, .04, .018, i === 0 ? 0x7dffae : i === n - 1 ? 0xe8be79 : S.accent);
    }
    for (let i = 0; i < 4 + tier; i++) glow(u + (i - (3 + tier) / 2) * wing * .12, 1.055, .49, .07, .035, .065, i === 0 ? 0xe8be79 : S.accent);
    glow(u, .35, .307, wing * .7, .045, .035);
    // Large ships have additional braced trim, not a larger human seat.
    if (tier > 1) {
      box(sign * (w / 2 - .12), .58, .01, .22, 1.06, 1.16, metal);
      glow(sign * (w / 2 - .12), 1.14, .19, .085, .055, .51);
    }
  }
  box(0, .11, 0, 1.7, .22, 1.25, metal);
  // Seated at the conn: mechanical swivel pedestal, plump cushion at .78 m,
  // generous side bolsters, armrests, sculpted back and a lit rank-scale crest.
  const v = sz - z, tall = 1.52 + tier * .07;
  K.cyl(x, fy + .12, sz, .55, .61, .24, metal, { seg: 12 });
  K.cyl(x, fy + .39, sz, .29, .37, .42, shell, { seg: 10 });
  box(0, .61, v, 1.08, .16, 1.07, metal);
  box(0, .705, v - .02, .91, .15, .93, soft);
  for (const sign of [-1, 1]) {
    box(sign * .49, .88, v, .16, .36, .82, shell);
    box(sign * .49, 1.065, v - .06, .21, .115, .78, soft);
    glow(sign * .54, .87, v + .35, .05, .08, .12);
    box(sign * .42, 1.25, v + .35, .15, .75, .2, shell, { rz: sign * -.14 });
  }
  box(0, 1.18, v + .43, .98, .88, .18, metal, { rx: -.08 });
  box(0, 1.2, v + .31, .82, .76, .15, soft, { rx: -.08 });
  box(0, tall + .1, v + .42, .68, .3 + tier * .03, .22, shell);
  box(0, tall + .08, v + .275, .53, .22, .13, soft);
  glow(0, tall + .16, v + .55, .46, .045, .025);
  for (let i = 0; i <= tier; i++) glow((i - tier / 2) * .12, 1.3, v + .535, .07, .14, .025, 0xe8be79);
  // Flush insignia floor plate leaves the walkway fully collision-free.
  box(0, .035, v + 1.45, w * .85, .045, 1.95, DARK);
  for (const sign of [-1, 1]) glow(sign * w * .40, .065, v + 1.43, .09, .03, 1.75);
  // Two hooded screens stand on the desk's wings, turned to the seat; capital-displays.js lights their glass.
  for (const sign of [-1, 1]) { const o = { ry: -sign * .34, flat: true }; box(sign * 1.136, 1.63, .17, .74, .44, .045, metal, o); box(sign * 1.136, 1.86, .19, .76, .025, .12, shell, o); box(sign * 1.136, 1.36, .15, .07, .3, .07, metal, o); }
}

function dressRoom(K, room, S, doors) {
  const { x0, x1, z0, z1 } = room, fy = S.fy, h = room.h, x = (x0 + x1) / 2, half = (x1 - x0) / 2, len = z1 - z0;
  const mods = S.theme.mods, tall = h >= 11, quarterdeck = room.kind === 'quarterdeck';
  for (const s of [-1, 1]) {
    const B = sideWall(K, s, x + s * half, fy);
    // The quarterdeck already has its pilasters every 7.5 m: fit the bays between them.
    if (quarterdeck) {
      const posts = []; for (let z = z0 + 5; z <= z1 - 4; z += 7.5) posts.push(z);
      const stops = [z0, ...posts.flatMap(z => [z - .5, z + .5]), z1];
      for (let i = 0; i < stops.length; i += 2) {
        const w = stops[i + 1] - stops[i], m = stops[i] + w / 2;
        if (w <= 1.2) continue;
        run(B, stops[i] + .05, stops[i + 1] - .05, mods, { ...S, last: null });
        // Between the band and the ship's own screens: a slatted service panel; above them, a cornice.
        B(m, 6.5, .06, w - .3, 2, .08, S.upper); for (let v = 0; v < 4; v++) B(m, 5.9 + v * .4, .12, w - 1, .09, .06, S.shade);
        B(m, 7.65, .14, w - .2, .14, .16, S.trim); B(m, h - 1, .1, w - .2, 1.1, .14, S.upper); B(m, h - 1.55, .2, w - .6, .08, .1, S.accent, { glow: .9 });
      }
      continue;
    }
    run(B, z0 + .4, z1 - .4, mods, S);
    // Pilasters with a footing and a capital carry the ceiling down to the deck.
    const n = Math.max(1, Math.round((len - .8) / (MODULE * 2))), step = (len - .8) / n;
    for (let i = 0; i <= n; i++) {
      const u = z0 + .4 + step * i;
      B(u, h / 2, .24, .5, h, .44, S.rib); B(u, .5, .34, .9, 1, .62, S.shade); B(u, BAND, .34, .8, .4, .62, S.trim);
      B(u, 3, .48, .08, 2.4, .04, S.accent, { glow: 1.2 }); B(u, h - 1.1, .55, .55, .5, 1.1, S.rib);
    }
    // Above head height: a walkway gallery in the tall halls, deep coffered panels elsewhere.
    for (let i = 0; i < n; i++) {
      const m = z0 + .4 + step * (i + .5), w = step - .7, top = h - 1.6;
      if (tall) {
        B(m, BAND + .5, .7, step, .18, 1.35, DARK); B(m, BAND + .42, 1.4, step, .08, .08, S.accent, { glow: 1.1 });
        B(m, BAND + 1.55, 1.34, step, .08, .08, PALE); for (let p = -w / 2; p <= w / 2 + .01; p += w / 3) B(m + p, BAND + 1.05, 1.34, .08, 1, .08, STEEL);
        B(m, BAND + .1, .5, .3, .7, .9, S.rib);
      }
      const base = tall ? BAND + 2 : BAND + .4;
      if (top - base < 1.2) continue;
      const mid = (base + top) / 2, ph = top - base;
      B(m, mid, .05, w, ph, .06, S.upper);
      if ((i + (s > 0 ? 1 : 0)) % 2 === 0) {
        const gh = Math.min(3, ph - .7);
        B(m, mid, .1, w * .7, gh, .04, SPACE, { glow: .9 }); for (let k = 0; k < 8; k++) B(m + (S.rand() - .5) * w * .66, mid + (S.rand() - .5) * gh * .9, .13, .07, .07, .02, 0xdfefff, { glow: 1.8 });
        for (const d of [-1, 0, 1]) B(m + d * w * .35, mid, .18, .18, gh + .2, .18, S.trim); for (const d of [-1, 1]) B(m, mid + d * gh / 2, .18, w * .72, .18, .2, S.trim);
      } else {
        B(m, mid, .12, w * .8, ph * .6, .08, S.wall); for (let v = -2; v <= 2; v++) B(m, mid + v * ph * .1, .18, w * .7, .07, .04, S.shade);
        B(m, mid + ph * .36, .16, w * .5, .12, .08, S.accent, { glow: 1.1 });
      }
    }
    // The sloped shoulder between wall and ceiling takes the hard corner out of the box.
    K.box(x + s * (half - .75), fy + h - .75, (z0 + z1) / 2, 2.1, .22, len - .2, S.shade, { rz: -s * Math.PI / 4 });
    K.box(x + s * (half - 1.55), fy + h - .12, (z0 + z1) / 2, .18, .14, len - .2, S.accent, { glow: .9 });
  }
  if (!quarterdeck) for (let z = z0 + 4; z < z1 - 3; z += 8) {
    K.box(x, fy + h - .45, z, half * 2 - 3, .14, .35, S.rib);
    for (let u = -half + 2.5; u < half - 2.5; u += 3) K.box(x + u, fy + h - .24, z, .14, .42, .25, S.shade, { rz: u % 6 ? .7 : -.7 });
    for (const u of [-.18, .18]) K.box(x + u * half, fy + h - .2, z + 4, .5, .12, 7.4, STEEL);
  }
  // End walls, leaving each doorway clear.
  for (const [face, dir, door] of [[z0, 1, doors.fore], [z1, -1, doors.aft]]) {
    const B = endWall(K, dir, face, fy), inner = half - 2.2;
    const helmWall = !door && dir === 1 && S.helm;
    if (helmWall) {
      // Frame the lowered live aperture on the room side of its stencil plane.
      // Omitting other forward-wall decoration here avoids opaque modules in
      // front of the seated pilot's direct sightline.
      const g = S.helm.glass, low = g.y - fy - g.h / 2, high = low + g.h;
      for (const v of [low - .12, high + .12]) B(g.x, v, .77, g.w + .35, .3, .36, S.rib);
      for (const u of [-.5, -.34, -.17, .17, .34, .5]) {
        B(g.x + u * g.w, low + g.h / 2, .76, .28, g.h + .24, .34, S.rib);
        B(g.x + u * g.w, low + g.h / 2, .96, .055, g.h - .3, .04, S.accent, { glow: .9 });
      }
      B(g.x, low * .35, .8, g.w + .35, low * .65, .18, S.panel);
      const reveal = Math.max(.5, h - high - .45);
      B(g.x, high + .3 + reveal / 2, .7, g.w + .35, reveal, .2, S.upper);
      for (const sign of [-1, 1]) {
        const outside = (half * 2 - g.w) / 2;
        B(g.x + sign * (g.w / 2 + outside / 2), h / 2, .66, outside - .35, h - .2, .16, S.panel);
      }
    } else if (door) { run(B, x + 4.3, x + inner, mods, S); run(B, x - inner, x - 4.3, mods, S); }
    else if (!quarterdeck) run(B, x - inner, x + inner, mods, S);
    for (const s of [-1, 1]) {
      if (door) { B(x + s * 4, 3.2, .34, .55, 6.4, .5, S.rib); B(x + s * 3.62, 2.7, .42, .1, 5, .34, S.accent, { glow: 1.6 }); B(x + s * 3.55, 5.75, .34, 1.3, .3, .5, S.rib, { rz: -s * .7 }); }
      B(x + s * (half - 1.1), h / 2, .2, 1.8, h, .36, S.rib); B(x + s * (half - 1.1), h / 2, .4, .1, h - 3, .04, S.accent, { glow: 1.1 });
    }
    if (door) B(x, 6.3, .34, 8.6, .4, .5, S.rib);
    // Upper wall: tall fins and a clerestory, so no end wall is one flat colour.
    for (let u = x - half + 5, i = 0; u < x + half - 4; u += 3.4, i++) {
      if (helmWall || quarterdeck && !door) break;
      const base = door && Math.abs(u - x) < 4.5 ? 8.2 : BAND + .5, ph = h - 1.6 - base;
      if (ph < 1) continue;
      B(u, base + ph / 2, .06, 3, ph, .06, i % 2 ? S.upper : S.wall); B(u - 1.6, base + ph / 2, .18, .2, ph, .3, S.rib);
      if (i % 2) B(u, base + ph / 2, .11, 1.8, Math.max(.5, ph * .45), .03, SPACE, { glow: .9 });
      else for (let v = 0; v < 3; v++) B(u, base + ph * (.3 + v * .2), .14, 2.2, .1, .06, S.shade);
    }
  }
  if (quarterdeck) return;
  // Deck: a runway in the room's colour with chevrons, plating either side, grilles by the walls.
  for (let z = z0; z < z1 - .5; z += 4) {
    const d = Math.min(4, z1 - z) - .16, m = z + d / 2;
    K.box(x, fy + .01, m, 6.6, .03, d, S.runway);
    for (const s of [-1, 1]) {
      for (let u = 3.5; u < half - 2.4; u += 4) { const w = Math.min(4, half - 2.4 - u) - .16; if (w > .4) K.box(x + s * (u + w / 2), fy + .005, m, w, .02, d, (Math.round(z / 4) + Math.round(u / 4)) % 2 ? DECKPLATE : mix(DECKPLATE, DARK, .35)); }
      for (let k = 0; k < 7; k++) K.box(x + s * (half - 1.45), fy + .03, z + .3 + k * .5, 1.5, .02, .16, STEEL);
      K.box(x + s * 3.45, fy + .032, m, .14, .02, d, S.accent, { glow: .8 });
      K.box(x + s * .55, fy + .035, m, 1.5, .012, .28, S.trim, { ry: s * .62 });
    }
  }
  // Marked working bays break up the wide deck either side of the runway.
  for (let z = z0 + 3; z < z1 - 9; z += 12) for (const s of [-1, 1]) {
    const inner = 7, outer = half - 3.2, m = x + s * (inner + outer) / 2, w = outer - inner;
    for (const e of [z, z + 9]) K.box(m, fy + .03, e, w, .016, .18, S.trim);
    for (const e of [inner, outer]) K.box(x + s * e, fy + .03, z + 4.5, .18, .016, 9, S.trim);
    for (const e of [z + .7, z + 8.3]) for (const d of [inner + .7, outer - .7]) K.box(x + s * d, fy + .034, e, .9, .016, .9, S.accent, { glow: .55 });
  }
}

// Manufacturer-specific structural portal profiles within the existing 8 m
// clear corridor. All additions are above human height; preserve doors, spots,
// routes, collision and the one batched Kit mesh per section.
function regionalPortal(K,x,fy,z,S) {
  const box=(u,y,w,h,c,o)=>K.box(x+u,fy+y,z,w,h,.44,c,o);
  const lit=(u,y,w,h)=>box(u,y,w,h,S.accent,{glow:1.2});
  const bar=(u,y,v,Y,w,c)=>K.box(x+(u+v)/2,fy+(y+Y)/2,z,Math.hypot(v-u,Y-y),w,.44,c,{rz:Math.atan2(Y-y,v-u)});
  for(const sign of [-1,1]) {
    const U=u=>sign*u;
    switch(S.region) {
      case 'stepped':
        box(U(3.25),5.06,1.1,.68,S.rib);box(U(2.65),5.47,1.2,.48,S.trim);lit(U(2.48),5.73,.9,.09);
        break;
      case 'ribbed':
        box(U(3.1),5.08,1.34,.42,S.shade,{rz:-sign*.6});box(U(2.75),5.46,.9,.56,S.rib);box(U(2.15),5.72,.8,.28,STEEL);
        lit(U(2.22),5.5,.56,.09);break;
      case 'arched':
        bar(U(3.48),4.7,U(2.91),5.37,.34,S.rib);bar(U(2.91),5.37,U(1.93),5.72,.31,S.trim);lit(U(1.83),5.58,.66,.08);
        break;
      case 'lattice':
        bar(U(3.48),4.72,U(1.95),5.78,.23,S.rib);bar(U(3.48),5.78,U(2.5),5.12,.18,S.trim);lit(U(2.36),5.67,.26,.14);
        break;
      case 'crescent':
        bar(U(3.54),4.68,U(3.18),5.12,.4,S.trim);bar(U(3.18),5.12,U(2.57),5.5,.4,S.rib);bar(U(2.57),5.5,U(1.8),5.78,.34,S.trim);lit(U(2.23),5.41,.54,.09);
        break;
    }
    if(S.quality>=1)box(U(3.58),4.6,.28,.48,S.trim);
    if(S.quality>=2)lit(U(3.44),4.61,.09,.24);
  }
  box(0,5.78,3.6,.27,S.rib);
}

function dressPassage(K, room, S) {
  const x = (room.x0 + room.x1) / 2, fy = S.fy, z0 = room.z0 + 3.2, z1 = room.z1 - 3.2, len = z1 - z0;
  if (len < 3) return;
  const mods = ['panel', 'vent', ...S.theme.mods], n = Math.max(1, Math.round(len / MODULE)), step = len / n;
  for (const s of [-1, 1]) {
    const B = sideWall(K, s, x + s * 4, fy);
    run(B, z0, z1, mods, { ...S, last: null });
    // Sloped service shoulder with a coloured duct run.
    K.box(x + s * 3.55, fy + 5.55, (z0 + z1) / 2, 1.1, .16, len, S.shade, { rz: -s * Math.PI / 4 });
    K.box(x + s * 2.8, fy + 5.82, (z0 + z1) / 2, .34, .28, len, s < 0 ? 0x9a5a38 : STEEL);
  }
  // Portal frames give the passage depth and a rhythm; the deck between them is grated.
  for (let i = 0; i <= n; i++) {
    const z = Math.min(z1 - .25, Math.max(z0 + .25, z0 + step * i));
    for (const s of [-1, 1]) {
      K.box(x + s * 3.72, fy + 2.5, z, .56, 5, .44, S.rib); K.box(x + s * 3.42, fy + 2.5, z, .05, 3.6, .12, S.accent, { glow: 1.5 });
      if(!S.region) K.box(x + s * 3.25, fy + 5.2, z, 1.35, .42, .44, S.rib, { rz: -s * Math.PI / 4 }); K.box(x + s * 3.6, fy + .3, z, .8, .6, .6, S.shade);
    }
    if(S.region)regionalPortal(K,x,fy,z,S); else K.box(x, fy + 5.72, z, 5.4, .36, .44, S.rib);
    if (i < n) K.box(x, fy + 5.86, z + step / 2, 1.6, .08, step * .55, 0xfff0d8, { glow: 1.15 });
  }
  if(S.region && room.z1-room.z0>=7)for(const side of [-1,1]){
    const mid=(room.z0+room.z1)/2;
    // Wall-mounted housing behind the atlas face at ±2.98 m.
    K.box(x+side*3.19,fy+2.975,mid,.32,1.08,4.08,S.rib);
    K.box(x+side*3.035,fy+2.37,mid,.15,.13,3.85,S.trim);
  }
  for (let z = z0; z < z1 - .2; z += 1.1) K.box(x, fy + .012, z + .45, 4.6, .024, .8, mix(S.runway, DARK, .25));
  for (const s of [-1, 1]) { K.box(x + s * 2.5, fy + .032, (z0 + z1) / 2, .16, .02, len, S.accent, { glow: .9 }); K.box(x + s * 3.05, fy + .02, (z0 + z1) / 2, .7, .02, len, STEEL); }
  for (const z of [z0 + .5, z1 - .5]) for (let i = 0; i < 9; i++) K.box(x - 2.2 + i * .55, fy + .045, z, .28, .014, .7, i % 2 ? DARK : 0xd8a32f);
}

// Clear, metric directional directories from the actual native deck, not
// hardcoded labels. Both faces use the same atlas entry and share one mesh.
export function capitalHallDirectory(plan) {
  const chain=[...plan.rooms].sort((a,b)=>b.z1-a.z1);
  const bridge=chain.find(r=>r.kind==='bridge'),bay=chain.find(r=>r.kind==='bay');
  if(!bridge||!bay)return [];
  const center=r=>(r.z0+r.z1)/2;
  return chain.flatMap((r,i)=>{
    if(!r.corridor||r.z1-r.z0<7)return [];
    const fore=chain.slice(i+1).find(q=>!q.corridor),aft=chain.slice(0,i).reverse().find(q=>!q.corridor);
    if(!fore||!aft)return [];
    const z=center(r),x=(r.x0+r.x1)/2;
    const f=Math.round(Math.abs(z-center(bridge))),a=Math.round(Math.abs(z-center(bay)));
    const text=[`FORE: ${fore.label} | BRIDGE ${f} m`,`AFT: ${aft.label} | HANGAR ${a} m`].join('\n');
    return [-1,1].map(side=>({text,x:x+side*2.98,z,ry:-side*Math.PI/2,y:2.5,w:3.8,h:.95,passage:r.id,fore:fore.id,aft:aft.id,bridgeDistance:f,hangarDistance:a}));
  });
}
// One atlas and one mesh carry every wayfinding sign aboard.
function signBoards(plan, fy, color, directories=[]) {
  if (typeof document === 'undefined') return null;
  const chain = [...plan.rooms].filter(r => !r.corridor).sort((a, b) => b.z1 - a.z1), boards = [];
  for (let i = 0; i + 1 < chain.length; i++) {
    // Over each doorway, on both faces, the name of what lies through it.
    boards.push({ text: chain[i + 1].label, x: (chain[i].x0 + chain[i].x1) / 2, z: (i === 0 ? chain[0].z0 : chain[i].z0) + .66, ry: 0 });
    boards.push({ text: chain[i].label, x: (chain[i + 1].x0 + chain[i + 1].x1) / 2, z: (chain[i + 1].kind === 'quarterdeck' ? chain[i + 1].z1 - 3 : chain[i + 1].z1) - .66, ry: Math.PI });
  }
  boards.push(...directories);
  if (!boards.length) return null;
  const names = [...new Set(boards.map(b => b.text))], canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 64 * names.length;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  names.forEach((name, i) => {
    ctx.fillStyle = '#10141d'; ctx.fillRect(0, i * 64, 512, 64);
    ctx.fillStyle = color; ctx.fillRect(0, i * 64 + 58, 512, 4);
    ctx.fillStyle = '#f2ede0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '800 40px "Saira Condensed","Arial Narrow",sans-serif';
    if(name.includes('\n')) { ctx.font='800 23px "Saira Condensed","Arial Narrow",sans-serif'; name.toUpperCase().split('\n').forEach((line,n)=>ctx.fillText(line,256,i*64+17+n*26,470)); }
    else ctx.fillText(name.toUpperCase(), 256, i * 64 + 31, 470);
  });
  const position = [], uv = [];
  for (const b of boards) {
    const i = names.indexOf(b.text), top = 1 - i / names.length, bottom = 1 - (i + 1) / names.length, c = Math.cos(b.ry), sin=Math.sin(b.ry), w=(b.w??5.2)/2,h=b.h??.65;
    const q = [[-w, 0, 0, bottom], [w, 0, 1, bottom], [w,h,1,top], [-w,0,0,bottom], [w,h,1,top], [-w,h,0,top]];
    for (const [u, v, s, t] of q) { position.push(b.x + u * c, fy + (b.y??6.55) + v, b.z-u*sin); uv.push(s, t); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map })); mesh.name='capital wayfinding atlas';
  return { mesh, boards, dispose() { geometry.dispose(); mesh.material.dispose(); map.dispose(); } };
}

// Where the approved props stand. The deck builder lists what replaces its furniture (dock.props);
// every hull adds the helm station, and the older corvettes a plot table on the quarterdeck.
export function propRows(berth) {
  const { cap, pl, id } = berth, dock = cap.dock, fy = dock.floorY, oz = dock.mouth[2] - 35;
  const rows = [...(dock.props || [])];
  const helm = captainHelmLayout(berth);
  if (helm) rows.push({ id: 'station-helm', x: helm.x, y: fy + .12, z: helm.consoleZ, yaw: 0 });
  const station = (model, x, z, yaw) => rows.push({ id: model, x, y: fy, z: oz + z, yaw, solid: Math.abs(Math.sin(yaw)) > .5 ? [.4, 1.4, .72] : [.72, 1.4, .4] });
  if (!dock.rooms) {
    // The older hulls' plain console blocks become the desks behind real crew stations.
    station('command-console', -10.2, -95, Math.PI / 2);
    station('command-console', 11.1, id === 'resolute' ? -91 : -96, -Math.PI / 2);
    if (id === 'resolute') station('command-console', 12.1, -193, -Math.PI / 2);
    else for (const bank of [-15, -5, 5, 15]) for (const [i, q] of [-1.7, 0, 1.7].entries()) station(i === 1 ? 'station-twin' : 'command-console', bank + q, -111.15, 0);
    for (const s of [-1, 1]) station('deck-lamp', s * 20.6, -77, 0);
    if (id !== 'resolute') for (const s of [-1, 1]) rows.push({ id: 'command-chair', x: s * 10, y: fy, z: oz - 109.6, yaw: Math.PI });
  }
  // Lamp standards pace out the long rooms, clear of the service lane.
  for (const room of dock.rooms || []) {
    if (room.kind === 'garden' || room.kind === 'shuttlebay') continue;
    for (let z = room.z0 + 9; z < room.z1 - 7; z += 14) if (Math.abs(z - room.cz) > 5) for (const s of [-1, 1]) rows.push({ id: 'deck-lamp', x: s * 6, y: fy, z, yaw: 0, solid: [.25, 2.5, .25] });
  }
  return rows;
}

export function createCapitalInterior({ berth, quality = () => 1, acquire = acquireAsset }) {
  const { cap, pl, id } = berth, dock = cap.dock, fy = dock.floorY, plan = deckPlan(berth), palette = berth.palette;
  const group = new THREE.Group(); group.name = 'capital fit-out'; cap.group.add(group);
  const accent = palette.g, region=ATTACK_CAPITAL_DEFS[id]?.style;
  const directories=region?capitalHallDirectory(plan):[];
  const chain = [...plan.rooms].sort((a, b) => b.z1 - a.z1);
  const rooms = chain.filter(r => r.kind !== 'bay');
  const rows = propRows(berth), helm = captainHelmLayout(berth);
  for (const p of rows) if (p.solid) cap.boxes.push({ x0: cap.pos.x + p.x - p.solid[0], x1: cap.pos.x + p.x + p.solid[0], y0: cap.pos.y + p.y, y1: cap.pos.y + p.y + p.solid[1], z0: cap.pos.z + p.z - p.solid[2], z1: cap.pos.z + p.z + p.solid[2], foot: true });

  // The theme of a passage is that of the room it leads to, going forward.
  const themeOf = room => {
    let kind = room.kind;
    if (kind === 'corridor') kind = chain.slice(chain.indexOf(room) + 1).find(r => !r.corridor)?.kind || 'quarterdeck';
    return { kind, theme: THEMES[kind] || THEMES.quarterdeck };
  };
  function styleOf(room, index) {
    const r = rng(hash(id + ':' + index)), { theme } = themeOf(room), tint = theme.tint == null ? palette.a : mix(theme.tint, palette.a, .22);
    return { fy, theme, region, quality:quality(), last: null, used: new Set(), rand: r, pick: n => Math.floor(r() * n),
      accent, panel: tint, soft: mix(tint, 0xece7da, .2), wall: mix(palette.b, tint, .45), upper: mix(palette.c, tint, .55),
      shade: mix(palette.c, DARK, .35), rib: mix(mix(palette.b, PALE, .4), DARK, .22), trim: palette.t, runway: mix(tint, DECKPLATE, .55) };
  }

  const sections = rooms.map((room, index) => ({ room, index, group: null, meshes: [], built: false, modules: null, glass: [] }));
  function build(section) {
    const { room, index } = section, S = styleOf(room, index), holder = new THREE.Group(); holder.name = room.id;
    if (helm && helm.glass.z >= room.z0 && helm.glass.z < room.z1) S.helm = helm;
    scratchKits(() => {
      const K = new Kit(rng(hash(id + room.id)));
      // Every pane of dark glass is noted, so capital-viewport.js can open it on the real orbit.
      const box = K.box.bind(K);
      K.box = (x, y, z, dx, dy, dz, colour, o) => {
        if (colour === SPACE) { const side = dx < dz; section.glass.push({ x, y, z, w: side ? dz : dx, h: dy, side, face: side ? Math.sign((room.x0 + room.x1) / 2 - x) : Math.sign((room.z0 + room.z1) / 2 - z) }); }
        return box(x, y, z, dx, dy, dz, colour, o);
      };
      if (room.corridor) dressPassage(K, room, S);
      else {
        const i = chain.indexOf(room), quarterdeck = room.kind === 'quarterdeck';
        const interior = quarterdeck ? { ...room, z1: room.z1 - 3 } : room;
        dressRoom(K, interior, S, { aft: i > 0, fore: i < chain.length - 1 });
        if (S.helm) dressCaptainHelm(K, S.helm, S);
      }
      const built = K.build({ mat: mats.hull, compact: true, cast: false });
      for (const mesh of built.children) { mesh.receiveShadow = false; section.meshes.push(mesh); }
      holder.add(...built.children);
    });
    section.group = holder; section.built = true; section.modules = S.used; group.add(holder);
  }

  // Props: one lease per model, instanced over every place it stands, so a model costs its own draws once.
  const leases = [], instanced = []; let disposed = false;
  const loading = [...new Set(rows.map(p => p.id))].map(async model => {
    let lease;
    try { lease = await acquire(model); } catch { return; }
    if (disposed) return lease.release();
    leases.push(lease);
    const places = rows.filter(p => p.id === model), at = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    lease.scene.updateMatrixWorld(true);
    // Split by section so that each set of copies hides with its room.
    for (const section of sections) {
      const here = places.filter(p => p.x >= section.room.x0 - 1 && p.x <= section.room.x1 + 1 && p.z >= section.room.z0 && p.z < section.room.z1);
      if (!here.length) continue;
      lease.scene.traverse(source => {
        if (!source.isMesh) return;
        const copies = new THREE.InstancedMesh(source.geometry, source.material, here.length);
        here.forEach((p, i) => copies.setMatrixAt(i, at.compose(new THREE.Vector3(p.x, p.y, p.z), turn.setFromAxisAngle(up, p.yaw), one).multiply(source.matrixWorld)));
        copies.computeBoundingSphere(); copies.userData.section = section; copies.visible = section.group?.visible ?? false;
        instanced.push(copies); group.add(copies);
      });
    }
  });

  const signs = signBoards(plan, fy, '#' + new THREE.Color(accent).getHexString(),directories);
  if (signs) group.add(signs.mesh);

  const local = new THREE.Vector3();
  // eye: world position of whatever is looking. Far sections are hidden, and not built until needed.
  function update(eye) {
    if (disposed) return;
    cap.group.updateWorldMatrix(true, false); cap.group.worldToLocal(local.copy(eye));
    const range = quality() > 0 ? 62 : 36, high = Math.abs(local.y - fy - 8) > 40;
    let any = false, next = null, nearest = Infinity;
    for (const section of sections) {
      const r = section.room, d = high ? Infinity : Math.hypot(Math.max(r.x0 - local.x, 0, local.x - r.x1), Math.max(r.z0 - local.z, 0, local.z - r.z1));
      const show = d < range;
      // Keep the one-new-section-per-frame streaming budget, but prioritize
      // the eye's own room over a nearby passage. A direct helm interaction
      // or berth recovery must not show the opaque hull before its live pane.
      if (!section.built && d < range + 18 && d < nearest) { next = section; nearest = d; }
      if (section.group) section.group.visible = show;
      section.visible = show; any ||= show;
    }
    if (next) { build(next); next.group.visible = next.visible; }
    for (const copies of instanced) copies.visible = !!copies.userData.section.visible;
    if (signs) signs.mesh.visible = any;
  }
  return {
    group, sections, rows, plan, update, directories,
    get ready() { return Promise.all(loading); },
    dispose() {
      if (disposed) return;
      disposed = true; group.removeFromParent();
      for (const section of sections) for (const mesh of section.meshes) mesh.geometry.dispose();
      for (const copies of instanced) copies.dispose();
      for (const lease of leases) lease.release();
      signs?.dispose();
    },
  };
}
