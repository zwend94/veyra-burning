// Where the exterior kit (tools/build-fleet-assets.mjs) stands on each hull.
// Plain data: coordinates are metres in the hull's own frame.

// The colours the kit is authored in. Each is swapped for the hull's own
// colour of the same role when the pieces are merged onto it.
export const ROLES = Object.freeze({ hull: 0xc9bda0, plate: 0x8d8475, shadow: 0x3d3936, trim: 0xc4562a, accent: 0x59d8ff, window: 0xffd79a });
const paint = (hull, plate, shadow, trim, accent, window) => Object.freeze({ hull, plate, shadow, trim, accent, window });
export const PAINT = Object.freeze({
  dominion: paint(0x646278, 0x928ea8, 0x34343f, 0xb4aec8, 0xa06bff, 0xcdb8ff),
  kindling: paint(0xb7a58a, 0x978870, 0x55463c, 0xc4562a, 0xffa53d, 0xffd79a),
  sentinel: paint(0x536e75, 0x93a3a4, 0x373e46, 0xb58b54, 0x5ddacd, 0xffcd8b),
  zenith: paint(0x6d678c, 0xa596bd, 0x2a2740, 0xb9a9d0, 0x35d9ef, 0xedeaf7),
});

// One row: [piece, x, y, z, face, scale, turn]. `face` is the direction the
// piece stands out from the hull; turn is in quarter turns about that axis.
const both = f => [-1, 1].flatMap(f);
const meridian = [
  ...[-520, -325, -190].map(z => ['fleet-armour-bay', 0, 60, z, '+y', 3]),
  ...[-520, -325, -190, -60].map(z => ['fleet-armour-bay', 0, -60, z, '-y', 3]),
  ...both(s => [-330, -135, 60, 255, 400].map(z => ['fleet-armour-bay', s * 65, -10, z, s > 0 ? '+x' : '-x', 3])),
  ['fleet-bridge-tower', 0, 60, -385, '+y', 2.6],
  ['zenith-crown-spire', 0, 156, 222, '+y', 2],
  ['zenith-keel', 0, -60, -500, '-y', 2.2], ['zenith-keel', 0, -60, -120, '-y', 2.4],
  ...both(s => [
    ['fleet-dish', s * 46, 15, -340, '+y', 3.4], ['fleet-radiator', s * 46, 15, -150, '+y', 2.6],
    ['fleet-radiator', s * 46, 15, 215, '+y', 2.6], ['fleet-dome', s * 46, 18, 60, '+y', 2.2],
    ['zenith-wing', s * 75, 0, 560, s > 0 ? '+x' : '-x', 3.4],
    ['fleet-sensor-mast', s * 108, 35, -655, '+y', 2.4], ['fleet-dish', s * 108, -35, -655, '-y', 2.2],
    ['fleet-drive-cowl', s * 42, 0, 682, '+z', 1.62],
    ['fleet-gantry', s * 78, 0, 610, s > 0 ? '+x' : '-x', 2.2],
  ]),
];
const frigate = [
  ...both(s => [
    ['fleet-armour-bay', s * 52, 0, -100, s > 0 ? '+x' : '-x', 1.3], ['fleet-armour-bay', s * 52, 0, -42, s > 0 ? '+x' : '-x', 1.3],
    ['fleet-sensor-mast', s * 40, 19.5, -118, '+y', 1.2], ['fleet-dome', s * 40, 19.5, -32, '+y', .9],
    ['zenith-wing', s * 31, 0, 112, s > 0 ? '+x' : '-x', 1.5], ['fleet-dish', s * 36, 18, 30, '+y', 1.15],
    ['fleet-drive-cowl', s * 22, 0, 168, '+z', .5],
  ]),
  ['fleet-drive-cowl', 0, 0, 168, '+z', .55],
  ['zenith-keel', 0, -25, 122, '-y', .9], ['fleet-armour-bay', 0, -18, 25, '-y', 1.5],
];
const carrier = [
  ['fleet-bridge-tower', 0, 113, 268, '+y', 2.1],
  ...both(s => [
    ['fleet-dish', s * 54, 110, 268, '+y', 2.2], ['zenith-wing', s * 71, 60, 268, s > 0 ? '+x' : '-x', 2.6],
    ['fleet-gantry', s * 71, 8, 268, s > 0 ? '+x' : '-x', 2],
    ['fleet-drive-cowl', s * 40, 6, 322, '+z', 1.72], ['fleet-drive-cowl', s * 40, 82, 322, '+z', 1.72],
    ['fleet-dome', s * 64, 0, -262, s > 0 ? '+x' : '-x', 2],
  ]),
  ['fleet-sensor-mast', 0, 45, -112, '+y', 1.8], ['fleet-sensor-mast', 0, 45, -12, '+y', 1.4],
];
const corvette = [
  ...both(s => [
    ['fleet-armour-bay', s * 51.5, 36, -62, s > 0 ? '+x' : '-x', .6], ['fleet-radiator', s * 38, 42.5, -40, '+y', .65],
    ['fleet-dish', s * 38, 42.5, 8, '+y', .6], ['fleet-drive-cowl', s * 38, -13, 50, '+z', .45],
    ['fleet-sensor-mast', s * 38, 42.5, -88, '+y', .45],
  ]),
  ['fleet-dome', 0, 40, 22, '+y', .8],
];
const zenith = [
  ['zenith-crown-spire', 0, 72, -38, '+y', 1],
  ['zenith-keel', 0, -25, -38, '-y', 1.15],
  ...both(s => [
    ['zenith-wing', s * 46, 27, -52, s > 0 ? '+x' : '-x', 1.35], ['zenith-wing', s * 46, 27, 44, s > 0 ? '+x' : '-x', 1],
    ['fleet-dome', s * 24, 28, 64, '+y', 1.05], ['fleet-dish', s * 32, 72, -8, '+y', .8],
    ['fleet-gantry', s * 40, 28, 80, '+y', .7],
    ['fleet-armour-bay', s * 47, 5, -66, s > 0 ? '+x' : '-x', .6],
    ['fleet-armour-bay', s * 47, 13, 52, s > 0 ? '+x' : '-x', .75],
    ['fleet-radiator', s * 28, 28, 34, '+y', .7],
  ]),
  ['fleet-dome', 0, 72, -68, '+y', 1.1],
];

// Keyed by hull type; `split` matches the fore/aft break of the procedural hull
// so a destroyed ship takes its fittings with it.
export const HULLS = Object.freeze({
  dreadnought: { paint: 'dominion', split: 40, rows: meridian },
  frigate: { paint: 'dominion', split: 30, rows: frigate },
  carrier: { paint: 'kindling', split: 20, rows: carrier },
  corvette: { paint: 'sentinel', split: 0, rows: corvette },
  zenith: { paint: 'zenith', split: Infinity, rows: zenith },
});
// The corvette layout is fitted to the Sentinel's shape only (210 m); another
// corvette stays bare until it has rows of its own, so nothing floats.
// The original 345m player-owned Resolute is not the NPC frigate shape.
export const hullFor = cap => cap.ownedHull && cap.ownedHull !== 'sentinel' ? null : cap.id === 'zenith' ? HULLS.zenith :
  cap.type === 'corvette' && cap.length !== 210 ? null : HULLS[cap.type] || null;
