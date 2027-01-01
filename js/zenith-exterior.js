// Zenith Exchange from outside: one great sphere round the working station, cut by trenches into its five levels.
// Each belt takes its deck's own colours, and each is built a different way, so a pilot can tell them apart at a glance:
//   Undercurrent     ribbed copper hull, tanks, cargo cradles and the keel
//   Meridian         a recessed drum of violet and blue light fins under a lip
//   Exchange         the docking ring on the equator, with berths and guide lights
//   Crown            three ivory setbacks with arched windows and planted terraces
//   Grand Concourse  a tall blue glass belt below the platinum dome
// The shell is outside everything that is walked, bought from or docked at; nothing in the station was moved for it.
// The sections are written against js/megastructure.js, so later parts of the megastructure can reuse them.
import { THREE } from './core.js';
import { createShell } from './megastructure.js';
import { makeNatural } from './natural-kit.js';
import { HABITATS } from './natural-habitats.js';
import { ZENITH_DECK_STYLE } from './zenith-visuals.js';
import { signAtlas } from './sign-atlas.js';

export const SHELL = Object.freeze({ center: [0, 23, -40], R: 104, segments: 48 });
// y0 to y1 is the belt a level shows outside; floor is the deck that is walked inside it.
export const ZENITH_LEVELS = Object.freeze([
  { id: 'undercurrent', name: 'The Undercurrent', floor: -24, y0: -76, y1: -25, hull: 0x6a4a34, dark: 0x3a2a22, lamp: 0xffb45e },
  { id: 'meridian', name: 'The Meridian', floor: -12, y0: -22, y1: -6, hull: 0x3a2c58, dark: 0x1e1834, lamp: 0xc879ff },
  { id: 'exchange', name: 'The Exchange', floor: 0, y0: -4, y1: 11, hull: 0x8c9ba6, dark: 0x3a4750, lamp: 0x6fe6ef },
  { id: 'crown', name: 'The Crown', floor: 12, y0: 13, y1: 52, hull: 0xddd6bf, dark: 0x42685b, lamp: 0xffdca6 },
  { id: 'grand', name: 'The Grand Concourse', floor: 60, y0: 55, y1: 78, hull: 0xb9c3d4, dark: 0x2a3c66, lamp: 0x9cc4ff },
].map(l => Object.freeze({ ...l, accent: ZENITH_DECK_STYLE[l.id].accent })));
const LEVEL = Object.fromEntries(ZENITH_LEVELS.map(l => [l.id, l]));
const TAU = Math.PI * 2, wrap = a => a - TAU * Math.round(a / TAU), DEG = Math.PI / 180;
// Where the shell stands open: the landing bay, the covered walk to the price boards, and the tether's transit ring.
const near = (a, b, mid, half) => Math.abs(wrap((a + b) / 2 - mid)) < half;
const BAY = 37.5 * DEG, bay = (a, b) => near(a, b, 0, BAY), walk = (a, b) => near(a, b, 76 * DEG, 13 * DEG), ring = (a, b) => near(a, b, -74 * DEG, 50 * DEG), hub = (a, b) => near(a, b, -75 * DEG, 24 * DEG);

export function buildZenithExterior() {
  const S = createShell({ center: SHELL.center, segments: SHELL.segments, seed: 77 }), R = SHELL.R, rad = y => S.round(R, y), r = S.random, { step } = S, trees = [];
  // A trench between two belts: soffit, set-back wall with its lamp line, floor.
  const trench = (y0, y1, lamp, keep) => S.each((a, b) => { const ra = rad(y0), rb = rad(y1), in_ = Math.min(ra, rb) - 7; S.floor(a, b, in_, ra, y0, 0x2c2f3a); S.wall(a, b, in_, y0, in_, y1, 0x191b24); S.floor(a, b, in_, rb, y1, 0x20222c, false); S.lamp(a, b, in_, y0 + (y1 - y0) * .4, in_, y0 + (y1 - y0) * .6, lamp, 1.5); }, keep);
  const sphereRow = (a, b, y0, y1, colour, k = 1) => S.wall(a, b, rad(y0), y0, rad(y1), y1, colour, k);

  // ---- The Undercurrent: a heavy works hull
  { const L = LEVEL.undercurrent, rows = [-76, -66, -56, -46, -36, -25];
    S.each((a, b, i) => { for (let j = 0; j < 5; j++) { const y0 = rows[j], y1 = rows[j + 1]; sphereRow(a, b, y0, y1, (i + j) % 3 ? L.hull : L.dark, .8);
      if (r() < .62) S.plate(a, b, rad(y0), y0, rad(y1), y1, .6 + r() * 1.3, r() < .2 ? 0x8a6038 : L.hull, .8 + r() * .35); else if (r() < .7) S.lamp(a + step * .2, b - step * .2, rad(y0 + 4), y0 + 4, rad(y0 + 5.2), y0 + 5.2, L.lamp, 1.1 + r() * .5, true); }
      if (i % 4 === 0) for (let j = 0; j < 5; j++) { const y = (rows[j] + rows[j + 1]) / 2; S.block(a, rad(y) - 2, y, 3.4, rows[j + 1] - rows[j] + .6, 5.4, 0x7d5a3e, { k: .9 }); } });
    // Cargo cradles and tanks hang under the ring, on the lit side and away from the tether.
    for (let n = 0; n < 12; n++) { const a = n * TAU / 12 + step; if (hub(a, a)) continue; const y = -40, q = rad(y); S.block(a, q, y - 7, 13, 1.2, 9, 0x4a4038); S.block(a, q, y + 6, 13, 1.2, 9, 0x4a4038); S.solid(a - .07, a + .07, q - 2, q + 10, y - 8, y + 7);
      if (n % 2) for (let k = 0; k < 3; k++) S.block(a + (k - 1) * .042, q + 1, y - 3.6 + (n + k) % 2 * 2.2, 3.7, 5.2, 6.4, [0x8a5a2c, 0x5d6a5a, 0x7a3f2c, 0x4d5a6a][(n + k) % 4]); else for (let k = 0; k < 2; k++) { const at = a + (k - .5) * .06; for (let m = 0; m < 3; m++) S.block(at, q + 1.2 + (m === 1 ? .9 : 0), y - .5, 5.4, m === 1 ? 10 : 7.6, m === 1 ? 4.6 : 5.6, 0xa39a86, { k: .8 + m * .08 }); S.lamp(at - .02, at + .02, q + 6.9, y - .4, q + 6.9, y + .2, L.lamp, 1.4, true); }
      S.block(a - .075, q + 8.4, y + 7, .9, .9, .9, L.lamp, { lamp: 2 }); S.block(a + .075, q + 8.4, y + 7, .9, .9, .9, L.lamp, { lamp: 2 }); }
    // The keel: a stepped drum and a ring of landing lamps.
    S.each((a, b, i) => { const q = rad(-76); S.floor(a, b, q - 9, q, -76, 0x2a211d, false); S.wall(a, b, 21, -96, q - 9, -76, i % 2 ? 0x4c382b : 0x3c2d25, .9); S.floor(a, b, 12, 21, -96, 0x2a211d, false); S.wall(a, b, 7, -112, 12, -96, 0x5a4434); S.floor(a, b, 0, 7, -112, 0x2a211d, false); if (i % 2) S.lamp(a + step * .2, b - step * .2, q - 9.2, -76.8, q - 9.2, -76.2, L.lamp, 2); if (i % 6 === 0) S.lamp(a, a + step * .5, 20.2, -95.2, 21.6, -94, L.lamp, 1.6, true); });
  }
  trench(-25, -22, LEVEL.undercurrent.lamp);

  // ---- The Meridian: light fins standing in a drum, a lip above and below
  { const L = LEVEL.meridian, q0 = rad(-22), q1 = rad(-6), drum = q0 - 5; S.each((a, b, i) => {
      S.floor(a, b, drum, q0, -22, L.hull); S.wall(a, b, drum, -22, drum, -7.6, L.dark); S.floor(a, b, drum, q1, -7.6, L.hull, false); S.wall(a, b, q1, -7.6, q1, -6, L.hull); S.wall(a, b, q0, -23, q0, -22, L.hull); S.lamp(a, b, q1, -7.2, q1, -6.7, i % 8 < 4 ? 0x4f9dff : L.lamp, 1.6);
      for (let n = 0; n < 4; n++) { const u = a + step * (n + .5) / 4, h = 3.2 + 8.4 * (.5 + .5 * Math.sin(i * .9 + n * 1.7) * Math.cos(i * .37 + n * .6)); S.block(u, drum, -21.6 + h / 2, .5, h, 1.1, [L.lamp, 0x4f9dff, 0xff6ad8, L.lamp][(i + n) % 4], { lamp: 1.5 }); }
      if (i % 6 === 0) S.block(a, drum, -14.8, 2.2, 14.6, 5.6, 0x56457e, { top: .8 }); }); }
  trench(-6, -4, 0x4f9dff);

  // ---- The Exchange: the docking ring
  { const L = LEVEL.exchange, q = R + 5, body = (a, b) => !bay(a, b) && !walk(a, b); S.each((a, b, i) => {
      S.floor(a, b, rad(-4), q, -4, L.dark, false); S.wall(a, b, q, -4, q, 0, L.hull); S.wall(a, b, q, 0, q - 1.6, 0, L.dark); S.wall(a, b, q - 1.6, 0, q - 1.6, 5, 0x1d2830); S.wall(a, b, q - 1.6, 5, q, 5, L.dark); S.wall(a, b, q, 5, q, 9, L.hull); S.floor(a, b, rad(11), q, 9, L.hull); S.wall(a, b, rad(11), 9, rad(11), 11, L.dark);
      S.lamp(a, b, q, -.9, q, -.4, L.lamp, 1.6); S.lamp(a, b, q, 5.4, q, 5.9, L.lamp, 1.6); for (let n = 0; n < 4; n++) S.lamp(a + step * (n + .14) / 4, a + step * (n + .82) / 4, q - 1.6, 1, q - 1.6, 4, r() < .78 ? 0xd9f4f6 : 0x4d8a92, .9, true);
      if (r() < .5) S.plate(a, b, q, 6.2, q, 8.8, .7, 0xa9b6bf, .95); if (r() < .5) S.plate(a, b, q, -3.8, q, -1.2, .7, 0x76858f, .95); }, body);
    // Berths: a collar with a lit mouth, clamps, and a runway of guide lamps leading a pilot in.
    for (let n = 0; n < 12; n++) { const a = (n + .5) * TAU / 12; if (bay(a, a) || walk(a - .2, a + .2) || walk(a, a) || hub(a, a)) continue; S.block(a, q, 2.5, 15, 13, 7, 0xa4b0ba); S.block(a, q + 7, 2.5, 10.5, 9, .5, 0x10181d); for (const s of [-1, 1]) { S.block(a + s * 5.6 / q, q + 7, 2.5, .5, 9.4, .8, L.lamp, { lamp: 2 }); S.block(a + s * 8.6 / q, q + 2, 2.5, 2, 9, 13, 0x6d7a85, { top: .7 }); S.block(a + s * 8.6 / q, q + 14.6, 2.5, .8, .8, .8, 0xffb45e, { lamp: 2.2 }); }
      S.block(a, q + 7, 7.4, 10.5, .5, .8, L.lamp, { lamp: 2 }); S.block(a, q + 7, -2.4, 10.5, .5, .8, L.lamp, { lamp: 2 }); S.block(a, q + 2, -6.2, 6, 1.2, 15, 0x6d7a85); for (let k = 0; k < 4; k++) S.block(a, q + 4 + k * 3.4, -5.5, 2.6 - k * .4, .2, .6, 0xe6fbff, { lamp: 1.8 }); S.solid(a - .09, a + .09, q - 2, q + 16, -7, 9.5); }
  }
  trench(11, 13, LEVEL.exchange.lamp, (a, b) => !bay(a, b) && !walk(a, b));

  // ---- The Crown: setbacks with arches, pilasters and gardens
  { const L = LEVEL.crown, tiers = [[13, 26, 100], [26, 39, 95], [39, 52, 90]]; tiers.forEach(([y0, y1, q], t) => { const open = (a, b) => !(t < 2 && bay(a, b)) && !(t < 2 && ring(a, b));
      S.each((a, b, i) => { S.wall(a, b, q, y0, q, y1, L.hull, .6 + (i % 2) * .05); S.block(a, q - .4, (y0 + y1) / 2, 1.5, y1 - y0, 1.9, 0xf1ead4); S.wall(a, b, q + 1.5, y1 - .4, q + 1.5, y1 + 1, 0xf1ead4); S.floor(a, b, q - 5.5, q + 1.5, y1 + 1, L.dark); S.floor(a, b, q, q + 1.5, y1 - .4, 0xb8b09a, false); S.lamp(a, b, q + 1.5, y1 - .1, q + 1.5, y1 + .2, L.lamp, 1.3);
        for (const u of [.29, .71]) { S.arch(a + step * u, q - .1, y0 + 2.3, 5, 8.9, L.dark, .75, S.lit); S.arch(a + step * u, q, y0 + 2.6, 3.7, 7.8, r() < .8 ? 0xffc27a : 0x6a5334, .85 + r() * .4, S.glow); } S.plate(a, b, q, y0 + .2, q, y0 + 2.2, .8, 0x9db8a4, 1);
        if (t < 2 || i % 2) trees.push([a + step * .5, q - 1.6, y1 + 1, .62 + r() * .3, r() * 6, i % 3]); }, open); }); }
  S.each((a, b) => { S.floor(a, b, 84.5, rad(55), 55, 0xa9b3c6, false); S.wall(a, b, 84.5, 53, 84.5, 55, 0x1a2338); S.lamp(a, b, 84.5, 53.7, 84.5, 54.4, LEVEL.grand.lamp, 1.5); });

  // ---- The Grand Concourse: a glass belt two storeys high, lit from behind
  { const L = LEVEL.grand, back = rad(78) - 9; S.each((a, b, i) => { const q0 = rad(57), q1 = rad(75); S.wall(a, b, rad(55), 55, q0, 57, L.hull); S.wall(a, b, q1, 75, rad(78), 78, L.hull); S.lamp(a, b, back - .3, 57, back - .3, 66, i % 2 ? 0x2c4784 : 0x27407a, .85); S.lamp(a, b, back - .3, 66, back - .3, 75, i % 2 ? 0x22376a : 0x1f3262, .85); S.floor(a, b, back, q0, 57, 0x5a78b8, true, .5, S.glow); S.floor(a, b, back, rad(66), 66, 0x6484c4, true, .45, S.glow); S.floor(a, b, back, q1, 75, 0x1d2a48, false);
      for (const u of [.18, .5, .82]) { S.lamp(a + step * (u - .1), a + step * (u + .1), back, 59, back, 64.4, (i + u * 50 | 0) % 4 ? 0xffe2b8 : 0x9cc4ff, .95); S.lamp(a + step * (u - .1), a + step * (u + .1), back, 68, back, 73.4, (i + u * 30 | 0) % 3 ? 0xbcd6ff : 0xffe2b8, .8); } S.pane(a, b, q0 - .3, 57, rad(66) - .3, 66); S.pane(a, b, rad(66) - .3, 66, q1 - .3, 75); S.block(a, rad(61.5) - 1.4, 61.5, .7, 9.4, 1.9, 0xe6ebf2); S.block(a, rad(70.5) - 2.2, 70.5, .7, 9.4, 2.4, 0xe6ebf2); S.block(a + step / 2, rad(66) - .8, 66, step * rad(66), .7, 1.5, 0xe6ebf2); S.lamp(a, b, rad(77.2), 77.2, rad(77.7), 77.7, L.lamp, 1.6);
      if (i % 3 === 0) S.block(a + step / 2, back, 59.6, 2.6, 4.6, 3, [0xac3a4d, 0x2f4a86, 0xc8b070][i % 9 / 3]); }); }
  // ---- The dome: platinum panels in rings, blue inlay, and the seat of the crown spire (fleet-detail-data.js)
  { const rows = [78, 88, 98, 107, 115, 121.5, 125.6]; S.each((a, b, i) => { for (let j = 0; j < rows.length - 1; j++) { const y0 = rows[j], y1 = rows[j + 1], inlay = j === 2; sphereRow(a, b, y0, y1, inlay ? 0x2b3f70 : 0xc3cad6, .9 + ((i * 7 + j * 5) % 5) * .035); if (!inlay && j < 5 && r() < .55) S.plate(a, b, rad(y0), y0, rad(y1), y1, .5 + r() * .8, 0xd3d9e2, .9 + r() * .15); if (j < 4 && r() < .32) S.lamp(a + step * .25, b - step * .25, rad((y0 + y1) / 2) + .9, (y0 + y1) / 2, rad((y0 + y1) / 2 + .9) + .9, (y0 + y1) / 2 + .9, r() < .7 ? 0xffe6c0 : 0x9cc4ff, 1.1, true); }
      S.floor(a, b, 0, rad(125.6), 125.6, 0x8f99aa); if (i % 2) S.lamp(a, b, rad(98.4), 98.4, rad(98.9), 98.9, 0x9cc4ff, 1.5); if (i % 6 === 0) for (let j = 0; j < 5; j++) { const y = (rows[j] + rows[j + 1]) / 2; S.wall(a - .016, a + .016, rad(rows[j]) + 1.3, rows[j], rad(rows[j + 1]) + 1.3, rows[j + 1], 0xeef1f6); } });
    S.each((a, b) => { S.wall(a, b, 12, 125.6, 9, 134, 0xb9c3d4); S.floor(a, b, 0, 9, 134, 0x8f99aa); S.lamp(a, b, 10.6, 129.6, 10.3, 130.4, 0x9cc4ff, 1.7); }); }

  // ---- The landing bay's prow: the shell narrows to the mouth that ships already use
  { const x0 = 63.3, z0 = 42.6, x1 = 48.6, z1 = 86, sill = -6, top0 = 39, top1 = 29.5;
    for (const s of [-1, 1]) { const P = (x, y, z) => [s * x, y, z], side = (a, b, c, d, colour, k, to) => s > 0 ? S.quad(a, b, c, d, colour, k, to) : S.quad(b, a, d, c, colour, k, to);
      side(P(x1, sill, z1), P(x0, sill, z0), P(x0, top0, z0), P(x1, top1, z1), 0x98a5b0); side(P(x1 - 1.6, sill, z1), P(x1, sill, z1), P(x1, top1, z1), P(x1 - 1.6, top1, z1), 0x46545e);
      for (let n = 0; n < 7; n++) { const t = (n + .5) / 7, x = x0 + (x1 - x0) * t + .15, z = z0 + (z1 - z0) * t, d = .9, dx = d * (x1 - x0) / (z1 - z0); for (const [y, c] of [[2, 0x6fe6ef], [top0 - 3.4 + (top1 - top0) * t, 0xffdca6]]) side(P(x + dx, y, z + d), P(x - dx, y, z - d), P(x - dx, y + .7, z - d), P(x + dx, y + .7, z + d), c, 1.9, S.glow); } }
    S.quad([-x1, top1, z1], [x1, top1, z1], [x0, top0, z0], [-x0, top0, z0], 0xa9b6c0); S.quad([-x0, sill, z0], [x0, sill, z0], [x1, sill, z1], [-x1, sill, z1], 0x4c5962); S.quad([-x1, 28, z1], [x1, 28, z1], [x1, top1, z1], [-x1, top1, z1], 0x46545e);
    // The jambs where the docking ring and the Crown's two lower setbacks stop.
    for (const s of [-1, 1]) for (const [y0, y1, q0, q1] of [[-4, 11, 92, 109], [11, 26, 92, 101.5], [26, 40, 88, 96.5]]) { const a = S.at(s * BAY, q0, y0), b = S.at(s * BAY, q1, y0), c = [b[0], y1, b[2]], d = [a[0], y1, a[2]]; if (s > 0) S.quad(b, a, d, c, 0x5f6d77); else S.quad(a, b, c, d, 0x5f6d77); }
    S.boxes.push({ x0: -62, x1: 62, y0: top1, y1: top0 + 1, z0: 44, z1: 66 }, { x0: -50, x1: 50, y0: 28, y1: top1 + 1, z0: 66, z1: 86 });
    for (const s of [-1, 1]) S.boxes.push({ x0: Math.min(s * 48, s * 63), x1: Math.max(s * 48, s * 63), y0: sill, y1: 36, z0: 42, z1: 62 }, { x0: Math.min(s * 47.2, s * 56), x1: Math.max(s * 47.2, s * 56), y0: sill, y1: 31, z0: 62, z1: 86 }); }

  // ---- What a ship meets: arcs of each belt
  const arc = (r0, r1, y0, y1, keep) => { for (let i = 0; i < 24; i++) { const a = i * TAU / 24, b = a + TAU / 24; if (!keep || keep(a, b)) S.solid(a, b, r0, r1, y0, y1); } };
  for (const [y0, y1] of [[-76, -56], [-56, -40], [-40, -22]]) arc(rad(y0) - 5, rad(y1), y0, y1); arc(20, 60, -96, -76);
  // The closed, stepped keel is real exterior mass beneath the walkable
  // Undercurrent. Match its authored 7→12m lower drum and 21m upper step.
  for(const [r,y0,y1] of [[9.5,-112,-104],[12,-104,-96],[21,-96,-76]]) S.boxes.push({x0:-r,x1:r,y0,y1,z0:SHELL.center[2]-r,z1:SHELL.center[2]+r});
  arc(84, 97, -22, -4); { const open = (a, b) => !near(a, b, 0, BAY + 2 * DEG) && !near(a, b, 76 * DEG, 20 * DEG); arc(98, 109, -4, 11, (a, b) => open(a, b) && !hub(a, b)); arc(95, 103, -4, 11, (a, b) => open(a, b) && hub(a, b)); }
  arc(92, 101, 11, 26, (a, b) => !near(a, b, 0, BAY) && !near(a, b, 76 * DEG, 20 * DEG) && !ring(a, b)); arc(88, 96, 26, 39, (a, b) => !near(a, b, 0, BAY) && !ring(a, b)); arc(84, 92, 39, 52); arc(82, 99, 52, 78); arc(66, 88, 78, 98); arc(36, 74, 98, 115); S.boxes.push({ x0: -40, x1: 40, y0: 112, y1: 127, z0: -80, z1: 0 }, { x0: -11, x1: 11, y0: 125, y1: 135, z0: -51, z1: -29 }, { x0: -2, x1: 2, y0: 134, y1: 178, z0: -42, z1: -38 });

  const glassMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x6f9be0, transparent: true, opacity: .16, roughness: .1, metalness: .5, depthWrite: false });
  const built = S.build({ glassMaterial }), group = new THREE.Group(); group.name = 'Zenith exterior'; group.add(built.far, built.near);
  // The Crown's gardens: real trees from the shared plant kit, one draw.
  const gardens = [0, 1, 2].map(k => { const list = trees.filter(t => t[5] === k), name = ['cypress', 'broad', 'blossom'][k], g = makeNatural('tree', HABITATS.habes.tree[name], 5 + k, 2, 2), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3();
    list.forEach(([a, d, y, z, turn], i) => { s.setScalar(z); M.compose(new THREE.Vector3(...S.at(a, d, y)), q.setFromAxisAngle(up, turn), s); m.setMatrixAt(i, M); }); m.name = 'Crown terrace ' + name; m.castShadow = false; m.receiveShadow = false; m.userData.noShadow = true; m.computeBoundingSphere(); built.near.add(m); return m; });
  // Words outside are for pilots on approach: which level is which, and the clearance at the mouth.
  const board = (y, q, text, w, h, color) => ({ at: [0, y, SHELL.center[2] + q], text, w, h, back: false, color });
  const signs = signAtlas([board(-33, rad(-33) + 3.4, '1  THE UNDERCURRENT  •  FREIGHT CRADLES', 40, 2.5, '#ffb45e'), board(-15, rad(-22) + .6, '2  THE MERIDIAN', 26, 2.6, '#c879ff'),
    { ...board(33.9, 110, '3  THE EXCHANGE  •  BERTHS 1 AND 2  •  CLEARANCE 24 M', 52, 3.2, '#6fe6ef') }, board(49.6, 93, '4  THE CROWN', 22, 2.2, '#ffdca6'), board(76.6, rad(76.6) + 1.2, '5  THE GRAND CONCOURSE', 34, 2.2, '#9cc4ff')]);
  built.near.add(signs);
  const counts = { far: built.tris.far, near: built.tris.near + gardens.reduce((n, m) => n + m.count * (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3, 0) };
  return { group, near: built.near, far: built.far, boxes: S.boxes, tris: counts, update(eye, quality = 2) { // eye in station metres
    const d = Math.hypot(eye.x - SHELL.center[0], eye.y - SHELL.center[1], eye.z - SHELL.center[2]);
    // Its plates face outward: from the decks inside nothing of it can be seen, so nothing of it is drawn.
    group.visible = d > R - 12 && !(Math.abs(eye.x) < 47 && eye.y > -3 && eye.y < 28 && eye.z < 87 && eye.z > 0);
    built.near.visible = d < [700, 1100, 1700, 2600][Math.max(0, Math.min(3, quality | 0))];
  } };
}
