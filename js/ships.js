// Vehicles: stats, procedural hulls, traffic instances and the cockpit. All face -Z.
import { THREE, Kit, C, mats, rng } from './core.js';
import { PATTERNS } from './fleet.js';
import {TIER_FLIGHT,TIER_AIRCARS} from './vehicle-tiers.js';
import {mountTierBuilders} from './vehicle-tier-models.js';

const H = Math.PI / 2;
const BK = 0x14151b, GL = 0x17323f, WHITE = 0xf2f0ea, RED = 0xff3b30, LAMP = 0xfff1cc;

// ---------------------------------------------------------------- stats
const V = (name, r, max, boost, accel, turn, hull, shield, cam, rest, guns, engines, o = {}) =>
  ({ name, r, max, boost, accel, turn, hull, shield, guns, engines, cam, rest, space: true, price: 0, desc: '', missiles: 0, seatY: 0, ...o });

export const VEH = {
  kestrel: V('Kestrel', 7, 95, 230, 2.2, 1.6, 120, 100, 21, 1.9,
    [[-2.55, -0.15, -7.9], [2.55, -0.15, -7.9]], [[-2.65, -0.05, 6.15, 0.66], [2.65, -0.05, 6.15, 0.66], [0, 0.15, 5.1, 0.34]],
    { missiles: 8, seatY: 0.35, desc: 'Twin-boom Kindling starfighter. Old, loud and yours.' }),
  stiletto: V('Stiletto', 5.5, 115, 270, 2.8, 1.9, 80, 70, 19, 2.87,
    [[-2.75, 0, -1.3], [2.75, 0, -1.3]], [[0, 0, 6.35, 0.5], [-2.75, 0, 3.4, 0.24], [2.75, 0, 3.4, 0.24]],
    { price: 9000, missiles: 4, seatY: 0.3, desc: 'Needle-nosed ring-wing racer. Fast, sharp, thin-skinned.' }),
  mule: V('Mule', 7.2, 75, 170, 1.3, 1.0, 260, 160, 27, 2.6,
    [[-0.45, 2.75, -2.4], [0.45, 2.75, -2.4], [-1.9, -0.9, -6.6], [1.9, -0.9, -6.6]],
    [[-4.7, -0.1, -1.55, 0.62], [4.7, -0.1, -1.55, 0.62], [-4.7, -0.1, 5.75, 0.72], [4.7, -0.1, 5.75, 0.72]],
    { price: 14000, missiles: 14, seatY: 0.6, twin: 2, hold: 6, desc: 'Armoured hauler gunship with four swivel pods.' }),
  heron: V('Heron', 6.6, 105, 245, 2.4, 1.45, 150, 110, 22, 2.3,
    [[-2.75, -0.05, -5.0], [2.75, -0.05, -5.0]], [[-3.4, -1.35, 5.75, 0.42], [3.4, -1.35, 5.75, 0.42], [0, 0.1, 5.95, 0.3]],
    { price: 11500, missiles: 6, seatY: 0.4, hold: 4, desc: 'Long courier with canard guns and gull-winged engine pods. Goes far, carries a little.' }),
  skycar: V('Skycar', 2.6, 70, 120, 2.2, 1.6, 60, 20, 10, 0.85,
    [], [[-0.55, -0.05, 2.75, 0.24], [0.55, -0.05, 2.75, 0.24]],
    { space: false, seatY: -0.05, desc: 'Open-top two seater for the city lanes.' }),
  wasp: V('Wasp', 1.7, 60, 110, 3.0, 2.2, 40, 10, 7, 0.75,
    [], [[0, 0, 1.75, 0.27]],
    { space: false, seatY: 0.46, desc: 'Hoverbike with a bare turbine and no manners.' }),
  lancet: V('Lancet', 5, 100, 180, 2.4, 1.6, 55, 20, 17, 1.2,
    [[-3.3, 0, -3.5], [3.3, 0, -3.5]], [[-1.5, 0, 4.55, 0.38], [1.5, 0, 4.55, 0.38]],
    { missiles: 2, desc: 'Dominion sickle interceptor.' }),
  halberd: V('Halberd', 9.5, 65, 120, 1.2, 0.8, 320, 160, 32, 3.0,
    [[-4.4, 0, -7.6], [4.4, 0, -7.6], [-2.6, 1.15, -0.9], [2.6, 1.15, -0.9]],
    [[-1.55, 0.1, 9.25, 0.85], [1.55, 0.1, 9.25, 0.85], [0, 1.35, 8.7, 0.5]],
    { missiles: 10, desc: 'Dominion heavy gunship.' }),
  finch: V('Finch', 4, 100, 200, 2.6, 1.8, 60, 40, 14, 1.35,
    [[-2.3, -0.3, -1.9], [2.3, -0.3, -1.9]], [[0, 0, 3.55, 0.62]], { missiles: 2, desc: 'Kindling wingman dart.' }),
  scrapper: V('Scrapper', 6, 85, 160, 1.8, 1.3, 90, 20, 20, 2.1,
    [[-3.6, -0.4, -5.3], [1.6, -0.75, -4.9]], [[-3.1, 0.1, 4.85, 0.75], [1.1, -0.1, 4.6, 0.4]],
    { missiles: 2, desc: 'Pirate salvage job.' }),
  freighter: V('Freighter', 24, 40, 60, 1.0, 0.7, 600, 100, 72, 8,
    [], [[-4, 0, 22.9, 1.9], [4, 0, 22.9, 1.9], [0, 4, 22.9, 1.4]], { desc: 'Container hauler.' }),
  barge: V('Barge', 36, 30, 45, 1.0, 0.7, 900, 100, 105, 9.5,
    [], [[-7, -2, 35.6, 2.4], [7, -2, 35.6, 2.4], [-2.5, -2, 35.6, 1.6], [2.5, -2, 35.6, 1.6]], { desc: 'Ore barge.' }),
  shuttle: V('Shuttle', 10, 55, 100, 1.2, 0.9, 150, 60, 31, 3.4,
    [], [[-2.2, -0.2, 9.3, 0.8], [2.2, -0.2, 9.3, 0.8]], { desc: 'Civil passenger shuttle.' }),
  ...TIER_FLIGHT,
};

export const PAINT = [
  [C.cream, C.teal, C.ember, C.dark],
  [0x8e2a2e, 0x2e303a, C.gold, 0x1d1e25],
  [0x46688c, 0xe6e4dc, 0xf08a2a, 0x222735],
  [0x30323c, 0xc2502a, C.bone, 0x17181e],
  [C.sand, 0x55613c, 0x2f8f8a, 0x2a2823],
];

// ---------------------------------------------------------------- shape helpers
// Closed skin through rings of equal point count; winding is corrected from the signed volume.
function skin(k, rings, c, o) {
  const v = [], tri = (a, b, d) => v.push(...a, ...b, ...d), n = rings[0].length;
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = rings[i][j], b = rings[i][(j + 1) % n], d = rings[i + 1][(j + 1) % n], e = rings[i + 1][j];
    tri(a, b, d); tri(a, d, e);
  }
  const first = rings[0], last = rings[rings.length - 1];
  for (let j = 1; j < n - 1; j++) { tri(first[0], first[j + 1], first[j]); tri(last[0], last[j], last[j + 1]); }
  let vol = 0; const o0 = first[0];
  for (let i = 0; i < v.length; i += 9) {
    const ax = v[i] - o0[0], ay = v[i + 1] - o0[1], az = v[i + 2] - o0[2], bx = v[i + 3] - o0[0], by = v[i + 4] - o0[1], bz = v[i + 5] - o0[2], cx = v[i + 6] - o0[0], cy = v[i + 7] - o0[1], cz = v[i + 8] - o0[2];
    vol += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
  }
  if (vol < 0) for (let i = 0; i < v.length; i += 9) for (let q = 0; q < 3; q++) { const t = v[i + 3 + q]; v[i + 3 + q] = v[i + 6 + q]; v[i + 6 + q] = t; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3));
  k.add(g, c, 0, 0, 0, 1, 1, 1, o);
}
// Chamfered hull through sections [z, halfWidth, top, bottom], centred on x
function hull(k, x, secs, c, o) {
  skin(k, secs.map(([z, w, t, b]) => {
    const dy = (t - b) * 0.28, i = w * 0.58;
    return [[x - i, t, z], [x + i, t, z], [x + w, t - dy, z], [x + w, b + dy, z], [x + i, b, z], [x - i, b, z], [x - w, b + dy, z], [x - w, t - dy, z]];
  }), c, o);
}
function at(secs, z) {
  let i = 0; while (i < secs.length - 2 && z > secs[i + 1][0]) i++;
  const a = secs[i], b = secs[i + 1], f = (z - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => v + (b[j] - v) * f);
}
const cut = (secs, z0, z1) => [at(secs, z0), ...secs.filter(s => s[0] > z0 && s[0] < z1), at(secs, z1)];
// Paint band lying on the top of a hull between x offsets a..b
function topBand(k, x, secs, z0, z1, a, b, c, o) {
  skin(k, cut(secs, z0, z1).map(([z, , t]) => [[x + a, t - 0.03, z], [x + b, t - 0.03, z], [x + b, t + 0.025, z], [x + a, t + 0.025, z]]), c, o);
}
// Paint band on one side face (s = +-1); u,v are 0..1 across the flat side
function sideBand(k, x, secs, z0, z1, s, u, v, c, o) {
  skin(k, cut(secs, z0, z1).map(([z, w, t, b]) => {
    const lo = b + (t - b) * 0.28, hi = t - (t - b) * 0.28, y0 = lo + (hi - lo) * u, y1 = lo + (hi - lo) * v, X = x + s * w;
    return [[X - s * 0.04, y0, z], [X + s * 0.025, y0, z], [X + s * 0.025, y1, z], [X - s * 0.04, y1, z]];
  }), c, o);
}
const rod = (k, x, y, z, r, len, c, o = {}) => k.cyl(x, y, z, r, r, len, c, { rx: H, seg: 8, ...o });
function gun(k, x, y, z, len, r = 0.09, tip = C.steel) {
  rod(k, x, y, z + len / 2, r, len, C.steel); rod(k, x, y, z + len * 0.82, r * 1.9, len * 0.36, C.dark); rod(k, x, y, z + 0.09, r * 1.55, 0.18, tip);
}
// Nozzle whose exit plane is at z
function nozzle(k, x, y, z, r, glow, seg = 14) {
  k.cyl(x, y, z - r * 0.55, r * 1.04, r * 1.22, r * 1.1, C.dark, { rx: H, seg });
  k.tor(x, y, z, r * 0.95, r * 0.13, C.steel, { seg, rs: 5 });
  k.cyl(x, y, z - 0.02, r * 0.8, r * 0.8, 0.08, glow, { rx: H, seg, glow: 1.05 });
  k.cyl(x, y, z + 0.05, r * 0.3, r * 0.3, 0.05, 0xffffff, { rx: H, seg: 8, glow: 1.15 });
}
function vents(k, x, y, z, w, n, step, c = BK) { for (let i = 0; i < n; i++) k.box(x, y, z + i * step, w, 0.05, step * 0.5, c); }
function greeble(k, seed, x0, x1, y, z0, z1, n, cols, s = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const w = (0.15 + r() * 0.35) * s, h = (0.05 + r() * 0.14) * s, d = (0.18 + r() * 0.5) * s;
    k.box(x0 + r() * (x1 - x0), y + h / 2, z0 + r() * (z1 - z0), w, h, d, cols[(r() * cols.length) | 0]);
  }
}
function antenna(k, x, y, z, h, tip) { k.cyl(x, y + h / 2, z, 0.015, 0.035, h, C.steel, { seg: 5 }); if (tip) k.box(x, y + h, z, 0.07, 0.07, 0.07, tip, { glow: 2 }); }
function skid(k, x, y, z, foot, len = 1.1) { k.box(x, (y + foot) / 2, z, 0.16, y - foot, 0.22, C.steel); k.box(x, foot + 0.07, z, 0.38, 0.14, len, C.dark); }

// ---------------------------------------------------------------- designs
const build = {};

build.kestrel = (k, [A, B, E, D]) => {
  const pod = [[-4.4, 0.14, 0.02, -0.28], [-3.2, 0.62, 0.34, -0.55], [-1.6, 0.95, 0.56, -0.72], [1.2, 1.08, 0.68, -0.74], [3.4, 0.86, 0.66, -0.55], [4.7, 0.44, 0.48, -0.22]];
  hull(k, 0, pod, A);
  topBand(k, 0, pod, -4.3, -2.35, -0.07, 0.07, E); topBand(k, 0, pod, 0.9, 4.5, -0.34, -0.12, E); topBand(k, 0, pod, 0.9, 4.5, 0.02, 0.14, B);
  // canopy and frames
  hull(k, 0, [[-2.45, 0.2, 0.5, 0.3], [-1.35, 0.56, 1.08, 0.4], [-0.3, 0.6, 1.2, 0.45], [0.95, 0.4, 0.82, 0.5]], GL);
  for (const [z, w, y] of [[-1.35, 0.35, 1.09], [-0.3, 0.37, 1.21]]) k.box(0, y, z, w * 2, 0.06, 0.09, A);
  k.box(0, 1.17, -0.82, 0.07, 0.05, 1.1, A); k.box(0, 0.98, 0.45, 0.42, 0.14, 1.1, D);
  // jaw: dark mouth with two rows of small teeth
  for (const s of [-1, 1]) {
    sideBand(k, 0, pod, -4.15, -1.55, s, 0, 0.92, 0x5a1620);
    for (const up of [0, 1]) for (let i = 0; i < 5; i++) {
      const z = -3.95 + i * 0.46 + up * 0.23, pt = (zz, f) => { const r = at(pod, zz), h = r[2] - r[3]; return [s * (r[1] + 0.05), r[3] + h * (0.28 + 0.44 * f), zz]; };
      const t = [pt(z, up ? 0.9 : 0.02), pt(z + 0.36, up ? 0.9 : 0.02), pt(z + 0.18, up ? 0.36 : 0.56)];
      skin(k, [t, t.map(([x, y, q]) => [x - s * 0.06, y, q])], WHITE, { flat: true });
    }
    // eye
    k.box(s * 0.66, 0.24, -2.75, 0.06, 0.13, 0.3, C.gold, { ry: s * -0.22 });
    // pod cheek intakes
    k.box(s * 1.04, 0.08, 0.6, 0.3, 0.62, 1.5, B); k.box(s * 1.08, 0.08, -0.17, 0.2, 0.46, 0.08, BK); k.box(s * 1.21, 0.08, 0.7, 0.05, 0.1, 1.2, E);
    // bridge to boom
    k.plate([[s * 0.8, 0.0], [s * 2.3, 0.7], [s * 2.3, 3.6], [s * 0.8, 3.9]], -0.1, 0.26, B);
    k.plate([[s * 0.8, 0.7], [s * 2.3, 1.25], [s * 2.3, 1.7], [s * 0.8, 1.3]], 0.05, 0.06, E);
    rod(k, s * 1.6, -0.3, 1.9, 0.09, 3.0, D, { ry: s * 0.12 });
    // boom
    const x = s * 2.55, boom = [[-6.5, 0.14, 0.02, -0.3], [-4.9, 0.34, 0.2, -0.48], [-1.0, 0.4, 0.34, -0.55], [0.4, 0.54, 0.48, -0.62], [4.2, 0.66, 0.6, -0.68], [5.2, 0.56, 0.48, -0.56]];
    hull(k, x, boom, A);
    topBand(k, x, boom, -6.4, -4.9, -0.06, 0.06, E); sideBand(k, x, boom, -4.6, -1.2, s, 0.2, 0.8, B); sideBand(k, x, boom, -0.9, -0.5, s, 0, 1, E); sideBand(k, x, boom, -0.25, -0.05, s, 0, 1, E); sideBand(k, x, boom, 0.3, 4.6, s, 0.05, 0.95, B);
    // mandible tooth and gun
    skin(k, [[[x - s * 0.2, -0.05, -6.3], [x - s * 0.2, -0.3, -6.3], [x - s * 0.2, -0.18, -5.3]], [[x - s * 0.66, -0.16, -6.0], [x - s * 0.66, -0.2, -6.0], [x - s * 0.66, -0.18, -5.95]]], D);
    gun(k, x, -0.15, -7.9, 1.6, 0.085, E);
    k.box(x, 0.36, -2.6, 0.22, 0.12, 2.2, D); vents(k, x, 0.63, 2.2, 0.66, 5, 0.32);
    k.box(x, 0.66, 1.15, 0.72, 0.36, 1.3, B); k.box(x, 0.66, 0.47, 0.54, 0.22, 0.1, BK);
    nozzle(k, x, -0.05, 6.15, 0.66, C.engine);
    // forward-swept wing, drooped tip
    const w = { x: s * 3.0, rz: -s * 0.06 };
    k.plate([[0, 0.4], [s * 2.5, -1.7], [s * 2.5, 0.2], [0, 3.9]], -0.1, 0.22, A, w);
    k.plate([[s * 0.1, 0.55], [s * 2.4, -1.4], [s * 2.4, -1.05], [s * 0.1, 1.15]], 0.025, 0.05, E, w);
    k.plate([[s * 0.2, 1.9], [s * 1.9, 0.45], [s * 1.9, 0.9], [s * 0.2, 2.7]], 0.025, 0.05, B, w);
    k.plate([[s * 0.3, 2.95], [s * 1.6, 1.65], [s * 1.6, 1.95], [s * 0.3, 3.35]], 0.03, 0.04, D, w);
    const tip = { x: s * 5.45, rz: -s * 0.55 };
    k.plate([[0, -1.73], [s * 1.25, -2.8], [s * 1.25, -1.6], [0, 0.22]], -0.25, 0.16, B, tip);
    k.plate([[s * 0.75, -2.37], [s * 1.0, -2.59], [s * 1.0, -1.25], [s * 0.75, -0.9]], -0.155, 0.04, E, tip);
    k.box(s * 6.52, -0.94, -2.2, 0.16, 0.2, 1.7, D, { rz: -s * 0.55 }); rod(k, s * 6.52, -0.94, -3.4, 0.035, 0.9, C.steel);
    k.box(s * 6.6, -0.94, -1.35, 0.1, 0.1, 0.14, s < 0 ? RED : 0x45ff8a, { glow: 2 });
    skid(k, x, -0.55, 2.6, -1.9, 1.5);
  }
  // single canted dorsal fin
  const F = (pts, c, t = 0.14) => skin(k, [-t / 2, t / 2].map(d => pts.map(([y, z]) => [0.12 + (y - 0.6) * 0.34 + d, y, z])), c);
  F([[0.6, 1.3], [2.75, 3.95], [2.75, 4.85], [0.6, 4.3]], B); F([[2.2, 3.28], [2.55, 3.71], [2.55, 4.72], [2.2, 4.63]], E, 0.18);
  antenna(k, 0.86, 2.73, 4.6, 0.8, RED);
  nozzle(k, 0, 0.15, 5.1, 0.34, C.engine, 10);
  greeble(k, 11, -0.6, 0.6, 0.62, 1.4, 3.3, 9, [D, C.steel, B]);
  antenna(k, -0.55, 0.6, 1.6, 1.0); antenna(k, -0.35, 0.6, 1.9, 0.55);
  k.box(0, -0.8, 0.2, 0.9, 0.22, 2.6, D); rod(k, 0, -0.85, -1.5, 0.12, 1.2, C.steel); skid(k, 0, -0.7, -1.9, -1.9, 0.9);
};

build.stiletto = (k, [A, B, E, D]) => {
  const body = [[-7.2, 0.03, 0.03, -0.03], [-4.6, 0.3, 0.24, -0.26], [-1.6, 0.66, 0.55, -0.55], [1.6, 0.74, 0.62, -0.62], [4.4, 0.62, 0.55, -0.55], [5.6, 0.45, 0.4, -0.4]];
  hull(k, 0, body, A);
  topBand(k, 0, body, -6.9, -2.7, -0.05, 0.05, E); topBand(k, 0, body, 1.1, 5.4, -0.2, 0.2, B);
  hull(k, 0, [[-2.6, 0.1, 0.46, 0.3], [-1.3, 0.42, 0.94, 0.4], [-0.2, 0.43, 0.98, 0.45], [1.1, 0.22, 0.7, 0.5]], GL);
  k.box(0, 0.98, -0.75, 0.52, 0.05, 0.08, D);
  rod(k, 0, 0, -7.5, 0.025, 0.9, C.steel);
  for (const s of [-1, 1]) {
    sideBand(k, 0, body, -5.6, 1.0, s, 0.25, 0.75, B); sideBand(k, 0, body, 1.2, 1.6, s, 0, 1, E);
    k.box(s * 0.72, -0.05, 2.6, 0.24, 0.5, 1.9, D); k.box(s * 0.72, -0.05, 1.62, 0.16, 0.36, 0.08, BK);
    k.plate([[s * 0.4, -3.9], [s * 1.5, -2.8], [s * 1.5, -2.45], [s * 0.45, -2.7]], -0.1, 0.08, E);
    // gun pods on the ring
    const x = s * 2.75;
    hull(k, x, [[-0.2, 0.06, 0.06, -0.06], [0.7, 0.27, 0.27, -0.27], [2.6, 0.32, 0.32, -0.32], [3.1, 0.24, 0.24, -0.24]], B);
    sideBand(k, x, [[0.7, 0.27, 0.27, -0.27], [2.6, 0.32, 0.32, -0.32]], 0.9, 2.4, s, 0.2, 0.8, E);
    gun(k, x, 0, -1.3, 1.6, 0.06, E); nozzle(k, x, 0, 3.4, 0.24, C.engine, 10);
    k.box(s * 0.55, -2.79, 1.6, 0.3, 0.16, 1.5, D);
  }
  // ring wing: aerofoil section revolved round the hull
  const ring = (pts, c) => k.add(new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 36).toNonIndexed(), c, 0, 0, 1.6, 1, 1, 1, { rx: H });
  ring([[2.62, -0.85], [2.84, -0.45], [2.8, 0.75], [2.68, 0.95], [2.6, 0.75], [2.54, -0.45], [2.62, -0.85]], A);
  ring([[2.86, -0.2], [2.875, 0.2], [2.82, 0.2], [2.82, -0.2], [2.86, -0.2]], E);
  ring([[2.64, -0.92], [2.72, -0.8], [2.62, -0.72], [2.55, -0.82], [2.64, -0.92]], B);
  for (const a of [0, Math.PI * 2 / 3, -Math.PI * 2 / 3]) {
    const X = Math.sin(a), Y = Math.cos(a);
    k.box(X * 1.6, Y * 1.6, 2.0, 0.14, 2.1, 0.9, B, { rz: -a });
    k.box(X * 1.7, Y * 1.7, 1.5, 0.18, 1.3, 0.12, E, { rz: -a });
    k.box(X * 2.9, Y * 2.9, 1.9, 0.3, 0.14, 0.9, D, { rz: -a });
  }
  k.box(0, 3.12, 2.1, 0.08, 0.4, 0.5, E); antenna(k, 0, 3.3, 2.3, 0.45, RED);
  vents(k, 0, 0.63, 2.4, 0.5, 6, 0.28); greeble(k, 23, -0.3, 0.3, -0.72, -0.5, 3, 6, [D, C.steel]);
  nozzle(k, 0, 0, 6.35, 0.5, C.engine);
  skid(k, 0, -0.4, -2.4, -2.85, 0.8);
};

build.heron = (k, [A, B, E, D]) => {
  const body = [[-6.6, 0.05, 0.1, -0.1], [-5.2, 0.38, 0.4, -0.32], [-2.6, 0.7, 0.72, -0.6], [1.0, 0.78, 0.8, -0.7], [4.2, 0.66, 0.7, -0.6], [5.9, 0.4, 0.44, -0.38]];
  hull(k, 0, body, A);
  topBand(k, 0, body, -6.3, -3.8, -0.06, 0.06, E);
  hull(k, 0, [[-3.7, 0.1, 0.5, 0.4], [-2.6, 0.42, 1.08, 0.48], [-1.3, 0.45, 1.18, 0.55], [0.1, 0.25, 0.88, 0.6]], GL);
  k.box(0, 1.19, -1.9, 0.05, 0.05, 1.4, D);
  // dorsal spine and tail fin
  const spine = [[-0.4, 0.08, 0.88, 0.7], [0.8, 0.27, 1.3, 0.74], [3.9, 0.3, 1.26, 0.68], [5.3, 0.14, 0.98, 0.6]];
  hull(k, 0, spine, B); topBand(k, 0, spine, 1.0, 3.7, -0.08, 0.08, E);
  k.plate([[0, 3.7], [1.4, 4.9], [1.4, 5.5], [0, 5.5]], 1.2, 0.12, B, { rz: H });
  k.plate([[1.05, 4.6], [1.4, 4.95], [1.4, 5.5], [1.05, 5.5]], 1.2, 0.15, E, { rz: H });
  greeble(k, 23, -0.2, 0.2, 1.3, 1.2, 3.4, 6, [D, C.steel, A]);
  antenna(k, 0, 2.6, 5.3, 0.6, RED);
  // belly pannier
  k.box(0, -0.86, 1.3, 1.15, 0.36, 3.8, D); k.box(0, -0.86, 1.3, 1.2, 0.1, 3.4, B);
  for (const s of [-1, 1]) {
    sideBand(k, 0, body, -4.9, 3.9, s, 0.3, 0.62, B); sideBand(k, 0, body, -2.2, -1.9, s, 0, 1, E);
    k.box(s * 0.72, 0.05, -0.6, 0.12, 0.34, 1.2, BK);
    // canards and their guns
    k.plate([[s * 0.5, -4.5], [s * 2.6, -3.7], [s * 2.6, -3.1], [s * 0.5, -2.7]], -0.05, 0.12, B);
    k.plate([[s * 1.9, -3.95], [s * 2.6, -3.7], [s * 2.6, -3.4], [s * 1.9, -3.55]], 0.02, 0.05, E);
    gun(k, s * 2.75, -0.05, -5.0, 1.9, 0.07, E);
    // gull wing: the inner panel drops to the engine pod, the outer one lifts again
    const w = { x: s * 0.55, rz: -s * 0.42 };
    k.plate([[0, 0.6], [s * 3.0, 2.0], [s * 3.0, 4.6], [0, 4.8]], -0.1, 0.16, A, w);
    k.plate([[s * 0.4, 1.3], [s * 2.7, 2.35], [s * 2.7, 2.75], [s * 0.4, 1.8]], -0.02, 0.05, E, w);
    k.plate([[0, 2.2], [s * 1.6, 2.9], [s * 1.6, 4.2], [0, 4.4]], -1.22, 0.12, B, { x: s * 3.55, rz: s * 0.3 });
    const x = s * 3.4, pod = [[1.4, 0.08, -1.27, -1.43], [2.3, 0.38, -0.98, -1.72], [4.6, 0.44, -0.9, -1.8], [5.5, 0.38, -0.98, -1.72]];
    hull(k, x, pod, D); sideBand(k, x, pod, 2.6, 4.4, s, 0.25, 0.75, B);
    nozzle(k, x, -1.35, 5.75, 0.42, C.engine);
    k.box(x, -1.35, 1.25, 0.1, 0.1, 0.14, s < 0 ? RED : 0x45ff8a, { glow: 2 });
    skid(k, x, -1.8, 3.6, -2.3, 1.2);
  }
  nozzle(k, 0, 0.1, 5.95, 0.3, C.engine, 10);
  skid(k, 0, -1.04, -2.9, -2.3, 0.9);
};

build.mule = (k, [A, B, E, D]) => {
  const body = [[-4.6, 1.7, 0.9, -1.2], [-3.2, 2.5, 1.65, -1.5], [4.2, 2.5, 1.65, -1.5], [5.4, 2.0, 1.3, -1.1]];
  hull(k, 0, body, A);
  const nose = [[-6.3, 0.9, -0.2, -0.95], [-5.6, 1.35, 0.25, -1.1], [-4.6, 1.7, 0.9, -1.2]];
  hull(k, 0, nose, B); topBand(k, 0, nose, -6.2, -4.7, -0.5, -0.2, E); topBand(k, 0, nose, -6.2, -4.7, 0.2, 0.5, E);
  // wheelhouse
  hull(k, 0, [[-4.9, 0.9, 0.95, 0.5], [-4.1, 1.35, 2.15, 0.9], [-2.4, 1.35, 2.2, 1.3], [-1.8, 1.0, 1.7, 1.4]], B);
  for (const x of [-0.5, 0.5]) k.box(x, 1.62, -4.43, 0.82, 0.62, 0.08, C.window, { rx: -0.57, glow: 1.1 });
  for (const s of [-1, 1]) {
    k.box(s * 1.33, 1.75, -3.3, 0.06, 0.36, 1.1, C.window, { glow: 1.1 });
    sideBand(k, 0, body, -3.0, 4.0, s, 0.62, 0.92, B); sideBand(k, 0, body, -3.0, 4.0, s, 0.05, 0.18, E);
    for (let i = 0; i < 4; i++) k.box(s * 2.56, 0.05, -2.3 + i * 1.6, 0.12, 0.85, 1.25, i % 2 ? A : C.bone);
    for (let i = 0; i < 5; i++) k.box(s * 2.62, -0.62, -1.0 + i * 0.42, 0.04, 0.5, 0.16, i % 2 ? BK : C.gold, { rx: 0.6 });
    rod(k, s * 2.65, 0.75, 1.0, 0.1, 5.6, C.steel);
    // chin guns
    k.box(s * 1.9, -0.95, -4.2, 0.6, 0.55, 1.6, D); gun(k, s * 1.9, -0.9, -6.6, 1.8, 0.1, E);
    // swivel pods
    for (const [z, r, len] of [[-3.3, 0.62, 3.0], [3.7, 0.72, 3.3]]) {
      const x = s * 4.7, cz = z + (z < 0 ? 0.25 : 0.4);
      k.box(s * 3.3, 0.1, cz, 1.7, 0.45, 1.1, D); rod(k, s * 3.65, 0.1, cz, 0.45, 0.45, C.steel, { rx: 0, rz: H, seg: 10 });
      const end = z < 0 ? -1.55 : 5.75, mid = end - r * 1.1 - len / 2 + 0.2;
      k.cyl(x, -0.1, mid, r * 1.3, r * 1.3, len * 0.8, A, { rx: H, seg: 12 });
      k.cyl(x, -0.1, mid - len * 0.48, r * 1.12, r * 1.3, len * 0.16, B, { rx: H, seg: 12 });
      rod(k, x, -0.1, mid - len * 0.57, r * 0.92, 0.12, BK, { seg: 12 }); k.sph(x, -0.1, mid - len * 0.56, r * 0.7, r * 0.7, r * 0.9, C.steel);
      k.tor(x, -0.1, mid - len * 0.56, r * 1.05, r * 0.11, C.steel, { seg: 14, rs: 5 });
      rod(k, x, -0.1, mid - len * 0.18, r * 1.34, 0.35, E, { seg: 12 });
      k.box(x, r * 1.25, mid, 0.5, 0.16, len * 0.55, D); vents(k, x, r * 1.34 + 0.01, mid - 0.5, 0.36, 4, 0.3, C.steel);
      nozzle(k, x, -0.1, end, r, C.engine, 12);
    }
    skid(k, s * 1.8, -1.3, -3.0, -2.6, 1.4); skid(k, s * 1.8, -1.3, 3.4, -2.6, 1.4);
    nozzle(k, s * 0.9, 0.1, 5.75, 0.36, C.engine, 8);
    antenna(k, s * 1.9, 1.6, 3.9, 1.5, s > 0 ? RED : 0);
  }
  // dorsal turret
  k.cyl(0, 1.85, 0, 1.05, 1.2, 0.45, D, { seg: 14 }); k.sph(0, 2.15, 0, 1.6, 1.3, 1.6, B); k.box(0, 2.7, -0.1, 1.3, 0.42, 1.0, B);
  for (const s of [-1, 1]) gun(k, s * 0.45, 2.75, -2.4, 2.0, 0.085, E);
  k.box(0, 2.93, 0.15, 0.3, 0.08, 0.3, C.kinGlow, { glow: 1.5 });
  // strapped cargo
  [[-1.1, 2.1, E], [0.1, 3.5, B], [1.15, 2.2, C.rust]].forEach(([x, z, c]) => {
    k.box(x, 2.0, z, 1.0, 0.7, 1.2, c); for (const d of [-0.35, 0.35]) k.box(x, 2.0, z + d, 1.04, 0.74, 0.08, D);
  });
  greeble(k, 41, -1.3, 1.3, 1.63, -1.6, -1.0, 7, [D, C.steel]);
  vents(k, 0, 1.67, 4.4, 1.8, 3, 0.25);
  k.box(0, -1.55, 0.6, 2.8, 0.2, 5.5, D);
};

build.skycar = (k, [A, B, E, D]) => {
  const low = [[-2.75, 0.45, -0.12, -0.36], [-2.0, 0.95, 0.06, -0.55], [1.6, 1.08, 0.02, -0.55], [2.45, 0.9, 0.05, -0.38]];
  hull(k, 0, low, B);
  const hood = [[-2.65, 0.4, -0.05, -0.2], [-1.9, 0.82, 0.3, -0.05], [-0.75, 0.98, 0.42, -0.02]];
  hull(k, 0, hood, A); topBand(k, 0, hood, -2.6, -0.8, -0.14, 0.14, E);
  const tail = [[0.95, 1.05, 0.42, -0.02], [1.9, 0.98, 0.52, -0.02], [2.5, 0.75, 0.34, -0.02]];
  hull(k, 0, tail, A); topBand(k, 0, tail, 1.0, 2.4, -0.14, 0.14, E);
  k.box(0, -0.02, 0.1, 1.62, 0.08, 1.8, BK);
  for (const s of [-1, 1]) {
    hull(k, s * 0.95, [[-0.85, 0.14, 0.42, -0.05], [0.1, 0.17, 0.28, -0.05], [1.05, 0.14, 0.42, -0.05]], A);
    sideBand(k, 0, low, -1.9, 1.9, s, 0.55, 0.95, E);
    // seats
    k.box(s * 0.42, 0.06, 0.35, 0.6, 0.14, 0.65, C.rust); k.box(s * 0.42, 0.42, 0.75, 0.6, 0.68, 0.16, C.rust, { rx: 0.2 });
    k.box(s * 0.42, 0.85, 0.84, 0.34, 0.2, 0.14, D);
    // side lift pods
    hull(k, s * 1.22, [[-1.9, 0.08, -0.2, -0.36], [-1.2, 0.26, -0.08, -0.52], [1.6, 0.3, -0.04, -0.54], [2.3, 0.22, -0.1, -0.44]], A);
    k.box(s * 1.22, -0.55, -0.9, 0.3, 0.06, 0.7, C.engine, { glow: 1.8 }); k.box(s * 1.22, -0.56, 1.3, 0.34, 0.06, 0.8, C.engine, { glow: 1.8 });
    k.box(s * 1.5, -0.3, 0.2, 0.06, 0.14, 1.2, BK); vents(k, s * 1.22, -0.03, 0.9, 0.3, 4, 0.18);
    k.box(s * 0.55, 0.0, -2.55, 0.34, 0.11, 0.1, LAMP, { glow: 2.2, rx: -0.3 });
    k.box(s * 0.6, 0.2, 2.5, 0.36, 0.1, 0.06, RED, { glow: 2 });
    k.plate([[s * 0.72, 1.55], [s * 0.82, 2.45], [s * 0.82, 2.75], [s * 0.72, 2.6]], 0.58, 0.28, B);
    nozzle(k, s * 0.55, -0.05, 2.75, 0.24, C.engine, 10);
    k.box(s * 0.82, 0.62, -0.62, 0.05, 0.46, 0.05, C.steel, { rx: 0.5 });
    k.box(s * 1.13, 0.44, -0.55, 0.22, 0.12, 0.12, D);
  }
  k.box(0, 0.63, -0.68, 1.6, 0.42, 0.04, 0x3f7f92, { rx: 0.5 }); k.box(0, 0.83, -0.57, 1.7, 0.05, 0.05, C.steel);
  k.box(0, 0.27, -0.62, 1.7, 0.22, 0.34, D); k.box(-0.42, 0.4, -0.52, 0.4, 0.05, 0.14, C.kinGlow, { glow: 1.4 });
  k.tor(0.42, 0.36, -0.27, 0.17, 0.028, BK, { rs: 5, seg: 12 }); rod(k, 0.42, 0.33, -0.42, 0.035, 0.34, C.steel);
  k.box(0, 0.12, 0.2, 0.18, 0.24, 1.3, D); k.box(0, 0.27, 0.1, 0.05, 0.12, 0.05, E);
  antenna(k, -0.82, 0.45, 2.0, 0.7, RED);
  k.box(0, -0.6, 0, 0.9, 0.1, 3.0, D);
};

build.wasp = (k, [A, B, E, D], paint) => {
  const Y = paint ? A : 0xe8b42c, K = paint ? D : 0x202128;
  hull(k, 0, [[-1.5, 0.07, 0.3, 0.14], [-0.95, 0.26, 0.55, 0.05], [-0.4, 0.24, 0.48, 0.02], [0.3, 0.2, 0.32, 0.0]], Y);
  topBand(k, 0, [[-1.5, 0.07, 0.3, 0.14], [-0.95, 0.26, 0.55, 0.05]], -1.45, -1.0, -0.035, 0.035, K);
  topBand(k, 0, [[-0.95, 0.26, 0.55, 0.05], [-0.4, 0.24, 0.48, 0.02]], -0.8, -0.62, -0.15, 0.15, K);
  // saddle
  hull(k, 0, [[-0.35, 0.12, 0.45, 0.3], [0.1, 0.22, 0.42, 0.26], [0.75, 0.25, 0.46, 0.28], [1.05, 0.18, 0.66, 0.34]], 0x6a3b24);
  k.box(0, 0.46, 0.3, 0.44, 0.02, 0.05, C.sand); k.box(0, 0.47, 0.55, 0.47, 0.02, 0.05, C.sand);
  // exposed turbine
  rod(k, 0, 0, 0.35, 0.27, 1.9, C.steel, { seg: 12 });
  for (let i = 0; i < 7; i++) k.tor(0, 0, -0.15 + i * 0.18, 0.3, 0.035, i % 3 ? D : C.gold, { rs: 4, seg: 12 });
  k.cyl(0, 0, -0.72, 0.3, 0.36, 0.34, Y, { rx: -H, seg: 14 }); rod(k, 0, 0, -0.9, 0.3, 0.02, BK, { seg: 14 });
  for (let i = 0; i < 6; i++) k.box(0, 0, -0.93, 0.055, 0.56, 0.03, C.steel, { rz: i * Math.PI / 6 });
  k.sph(0, 0, -0.95, 0.17, 0.17, 0.24, E);
  nozzle(k, 0, 0, 1.75, 0.27, C.engine, 12);
  for (const s of [-1, 1]) {
    rod(k, s * 0.3, -0.12, 0.5, 0.055, 1.7, D); rod(k, s * 0.33, 0.13, 0.9, 0.035, 0.9, E);
    k.box(s * 0.33, 0.02, -0.3, 0.08, 0.3, 0.55, K); k.box(s * 0.36, 0.02, -0.3, 0.05, 0.2, 0.2, Y);
    // bars, footpegs, fairing
    rod(k, s * 0.3, 0.82, -0.5, 0.03, 0.56, C.steel, { rx: 0, rz: H });
    rod(k, s * 0.56, 0.82, -0.5, 0.048, 0.2, BK, { rx: 0, rz: H });
    k.box(s * 0.5, 0.93, -0.55, 0.03, 0.18, 0.03, C.steel, { rz: -s * 0.4 }); k.box(s * 0.54, 1.03, -0.55, 0.14, 0.09, 0.05, K);
    k.box(s * 0.33, -0.36, 0.05, 0.3, 0.05, 0.2, C.steel); k.box(s * 0.22, -0.22, 0.05, 0.05, 0.32, 0.08, D);
    k.plate([[s * 0.2, -1.05], [s * 0.6, -0.55], [s * 0.6, -0.3], [s * 0.22, -0.45]], 0.2, 0.05, Y);
    k.plate([[s * 0.2, 1.05], [s * 0.55, 1.55], [s * 0.55, 1.75], [s * 0.2, 1.55]], 0.12, 0.05, K);
    k.box(s * 0.34, -0.45, 0.75, 0.06, 0.56, 0.08, C.steel, { rz: s * 0.25 }); k.box(s * 0.41, -0.72, 0.75, 0.14, 0.06, 0.32, D);
  }
  rod(k, 0, 0.66, -0.55, 0.05, 0.42, D, { rx: 0.35 }); k.box(0, 0.64, -0.68, 0.3, 0.16, 0.2, K); k.box(0, 0.73, -0.64, 0.14, 0.02, 0.1, C.kinGlow, { glow: 1.6 });
  k.box(0, 0.62, -0.8, 0.17, 0.09, 0.04, LAMP, { glow: 2.4 });
  for (const z of [-0.95, 1.2]) { k.cyl(0, -0.36, z, 0.24, 0.3, 0.16, D, { seg: 12 }); k.cyl(0, -0.46, z, 0.2, 0.2, 0.04, C.engine, { seg: 12, glow: 2 }); k.box(0, -0.18, z, 0.14, 0.34, 0.24, K); }
  k.box(0, 0.62, 1.02, 0.2, 0.07, 0.05, RED, { glow: 2 }); antenna(k, -0.16, 0.45, 1.0, 0.55, E);
};

build.lancet = (k) => {
  const A = C.domHull, T = C.domTrim, G = C.domGlow, R = 4.7, N = 22, end = 2.5, cz = 0;
  const P = (a, r, y) => [Math.sin(a) * r, y, cz + Math.cos(a) * r];
  const arc = (from, to, fn, c, o) => { const rs = []; for (let i = 0; i <= N; i++) { const a = from + (to - from) * i / N, f = Math.max(0, Math.cos(a / end * H)); rs.push(fn(a, Math.pow(f, 0.6))); } skin(k, rs, c, o); };
  // blade: sharp outer and inner edges, thick spine
  arc(-end, end, (a, f) => { const w = 0.08 + 1.75 * f, h = 0.04 + 0.34 * f; return [P(a, R, 0), P(a, R - w * 0.4, h), P(a, R - w, 0), P(a, R - w * 0.4, -h)]; }, A);
  arc(-end * 0.93, end * 0.93, (a, f) => { const w = 0.08 + 1.75 * f, h = 0.04 + 0.34 * f; return [P(a, R - w * 0.3, h * 0.9), P(a, R - w * 0.4, h + 0.05), P(a, R - w * 0.52, h * 0.9)]; }, T);
  arc(-end * 0.88, end * 0.88, (a, f) => { const r = R - 0.08 - 1.75 * f; return [P(a, r + 0.04, 0.07), P(a, r - 0.04, 0), P(a, r + 0.04, -0.07)]; }, G, { glow: 1.8 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const a = s * (0.55 + i * 0.3), p = P(a, R - 0.55 + i * 0.1, 0.36 - i * 0.045); k.box(p[0], p[1], p[2], 0.55 - i * 0.07, 0.07, 0.14, BK, { ry: a }); }
    gun(k, s * 3.3, 0, -3.5, 2.2, 0.075, G);
    k.box(s * 3.05, 0, -1.9, 0.3, 0.3, 1.6, A, { ry: s * 0.25 });
    // engine housings
    hull(k, s * 1.5, [[2.4, 0.3, 0.3, -0.3], [3.4, 0.55, 0.5, -0.5], [4.2, 0.48, 0.44, -0.44]], A);
    k.box(s * 1.5, 0.52, 3.55, 0.3, 0.1, 0.8, T); nozzle(k, s * 1.5, 0, 4.55, 0.38, G, 10);
    k.box(s * 1.3, 0, 1.5, 0.22, 0.26, 3.2, T, { ry: s * 0.45 });
    skid(k, s * 1.5, -0.25, 3.0, -1.2, 0.8);
  }
  // one-eyed pod
  hull(k, 0, [[-1.6, 0.6, 0.6, -0.6], [-0.9, 1.05, 0.95, -0.95], [0.5, 1.05, 0.95, -0.95], [1.5, 0.5, 0.5, -0.5]], A);
  k.tor(0, 0, -1.65, 0.55, 0.13, T, { rs: 6, seg: 18 }); rod(k, 0, 0, -1.62, 0.46, 0.1, BK, { seg: 16 });
  k.sph(0, 0, -1.65, 0.6, 0.6, 0.34, G, { glow: 2.4 }); k.box(0, 0, -1.84, 0.09, 0.36, 0.03, 0xffffff, { glow: 2 });
  hull(k, 0, [[-1.75, 0.45, 0.82, 0.62], [-0.7, 0.8, 1.12, 0.7], [0.6, 0.5, 1.02, 0.7]], T);
  k.box(0, 0, 2.4, 0.4, 0.4, 2.3, A); vents(k, 0, 0.21, 1.8, 0.32, 4, 0.3, T);
  antenna(k, 0, 0.9, 0.5, 1.0, G); skid(k, 0, -0.7, -0.6, -1.2, 0.8);
};

build.halberd = (k) => {
  const A = C.domHull, T = C.domTrim, G = C.domGlow, D = 0x1b1b23;
  // axe-head prow
  for (const s of [-1, 1]) {
    const edge = [[1.0, -7.9], [2.6, -8.5], [4.2, -8.3], [5.6, -7.0], [6.3, -5.2]];
    const inner = [[1.0, -4.4], [1.7, -5.0], [2.6, -5.3], [3.8, -5.0], [6.3, -5.2]];
    skin(k, edge.map(([x, z], i) => { const [a, b] = inner[i], mx = (x + a) / 2, mz = (z + b) / 2, h = [0.8, 0.62, 0.48, 0.34, 0.03][i];
      return [[s * x, 0, z], [s * mx, h, mz], [s * a, 0, b], [s * mx, -h, mz]]; }), A);
    skin(k, edge.map(([x, z]) => [[s * x, 0.03, z - 0.05], [s * x, 0.11, z + 0.45], [s * x, -0.11, z + 0.45], [s * x, -0.03, z - 0.05]]), T);
    skin(k, edge.slice(0, 4).map(([x, z]) => [[s * x, 0.19, z + 0.75], [s * x, 0.6 - x * 0.04, z + 0.95], [s * x, 0.19, z + 1.1]]), G, { glow: 1.6 });
    gun(k, s * 4.4, 0, -7.6 - 1.4, 2.8, 0.12, G);
    k.box(s * 4.4, 0, -6.2, 0.55, 0.75, 1.6, D);
    rod(k, s * 2.2, 0, -3.6, 0.2, 3.4, T, { ry: -s * 0.35 });
    // turrets on sponsons
    k.box(s * 2.0, 0.2, 1.0, 1.8, 0.7, 2.6, D); k.sph(s * 2.6, 0.85, 1.0, 1.5, 1.1, 1.5, T); k.box(s * 2.6, 1.15, 0.6, 0.8, 0.45, 1.1, A);
    gun(k, s * 2.6, 1.15, -0.9, 1.6, 0.1, G);
    // rear blades
    k.plate([[s * 1.9, 4.6], [s * 4.4, 7.4], [s * 4.4, 8.9], [s * 1.9, 8.2]], 0, 0.34, A);
    k.plate([[s * 2.2, 5.3], [s * 4.2, 7.5], [s * 4.2, 7.9], [s * 2.2, 5.9]], 0.19, 0.05, T);
    k.box(s * 4.4, 0, 8.15, 0.14, 0.14, 1.3, G, { glow: 1.8 });
    nozzle(k, s * 1.55, 0.1, 9.25, 0.85, G);
    skid(k, s * 1.6, -1.2, 4.4, -3.0, 2.0);
  }
  const spine = [[-9.6, 0.05, 0.05, -0.05], [-7.2, 0.6, 0.65, -0.6], [-4.4, 1.15, 1.0, -0.9], [-2.0, 0.9, 0.9, -0.8], [0.0, 1.5, 1.2, -1.2], [3.6, 1.8, 1.4, -1.35], [5.0, 2.45, 1.55, -1.45], [7.6, 2.45, 1.4, -1.3], [8.4, 2.0, 1.1, -1.0]];
  hull(k, 0, spine, A);
  topBand(k, 0, spine, -7.0, -2.2, -0.2, 0.2, T);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) sideBand(k, 0, spine, 0.4 + i * 0.5, 0.62 + i * 0.5, s, 0.55, 0.75, G, { glow: 1.6 });
    sideBand(k, 0, spine, 5.2, 7.5, s, 0.1, 0.9, D); for (let i = 0; i < 4; i++) k.box(s * 2.5, 0.05, 5.6 + i * 0.5, 0.08, 1.1, 0.18, T);
  }
  // bridge with slit visor
  hull(k, 0, [[1.0, 0.45, 1.5, 1.0], [2.2, 1.0, 2.35, 1.2], [4.2, 1.0, 2.45, 1.2], [5.0, 0.6, 1.9, 1.3]], T);
  k.box(0, 2.0, 1.68, 1.05, 0.18, 0.1, G, { rx: -0.9, glow: 2 });
  hull(k, 0, [[6.2, 0.5, 1.7, 1.2], [7.0, 0.72, 2.05, 1.0], [8.0, 0.66, 1.9, 0.9]], D); nozzle(k, 0, 1.35, 8.7, 0.5, G, 10);
  k.plate([[-0.08, 3.0], [-0.08, 5.0], [0.08, 5.0], [0.08, 3.0]], 2.9, 0.9, A); antenna(k, 0, 3.3, 4.6, 1.6, G); antenna(k, 0.6, 2.4, 3.8, 1.0);
  greeble(k, 66, -0.8, 0.8, 1.4, 5.1, 6.1, 9, [D, T, A], 1.5); greeble(k, 67, -0.6, 0.6, 1.02, -4.2, -2.4, 6, [D, T], 1.2);
  k.box(0, -1.45, 3.0, 2.0, 0.4, 6.0, D); skid(k, 0, -0.8, -5.0, -3.0, 1.6);
};

build.finch = (k) => {
  const A = C.kinHull, T = C.kinTrim, D = C.dark;
  const body = [[-3.5, 0.08, -0.02, -0.2], [-2.3, 0.6, 0.38, -0.52], [-0.6, 0.95, 0.7, -0.75], [1.4, 1.05, 0.75, -0.78], [2.7, 0.8, 0.65, -0.65]];
  hull(k, 0, body, A);
  topBand(k, 0, body, -3.4, -2.0, -0.08, 0.08, T); topBand(k, 0, body, 0.9, 2.65, -0.45, 0.45, T);
  hull(k, 0, [[-1.95, 0.18, 0.5, 0.3], [-1.0, 0.52, 1.08, 0.5], [0.1, 0.52, 1.14, 0.6], [0.9, 0.3, 0.88, 0.62]], GL);
  k.box(0, 1.14, -0.45, 0.62, 0.06, 0.1, A);
  for (const s of [-1, 1]) {
    sideBand(k, 0, body, -2.6, -2.0, s, 0, 1, D); sideBand(k, 0, body, -1.8, 2.4, s, 0.1, 0.35, T);
    k.plate([[s * 0.8, -0.5], [s * 2.7, 0.6], [s * 2.8, 1.8], [s * 0.85, 2.0]], -0.3, 0.18, A);
    k.plate([[s * 1.6, 0.02], [s * 2.05, 0.28], [s * 2.1, 1.86], [s * 1.65, 1.91]], -0.19, 0.04, T);
    k.box(s * 2.78, -0.1, 1.2, 0.14, 0.62, 1.2, T); k.box(s * 2.8, 0.26, 1.65, 0.09, 0.09, 0.14, C.kinGlow, { glow: 2 });
    gun(k, s * 2.3, -0.3, -1.9, 2.3, 0.075, T);
    k.box(s * 1.0, 0.05, 0.9, 0.3, 0.55, 1.3, D); k.box(s * 1.04, 0.05, 0.23, 0.2, 0.4, 0.08, BK);
    skid(k, s * 0.75, -0.6, 1.3, -1.35, 0.9);
  }
  k.plate([[-0.07, 0.9], [-0.07, 2.6], [0.07, 2.6], [0.07, 0.9]], 0.9, 0.3, T);
  skin(k, [-0.07, 0.07].map(x => [[x, 0.7, 1.1], [x, 1.85, 2.3], [x, 1.85, 2.95], [x, 0.7, 2.7]]), T);
  vents(k, 0, 0.73, 1.5, 0.5, 4, 0.24, D); antenna(k, -0.4, 0.72, 1.7, 0.8, C.kinGlow);
  nozzle(k, 0, 0, 3.55, 0.62, C.kinGlow);
  greeble(k, 5, -0.5, 0.5, -0.88, -0.6, 1.8, 5, [D, C.steel]); skid(k, 0, -0.5, -1.7, -1.35, 0.7);
};

build.scrapper = (k) => {
  const A = 0x6f6a5e, R = C.rust, O = 0x56613f, M = C.steel, D = C.dark, Y = C.gold;
  const body = [[-3.6, 0.8, 0.5, -0.8], [-2.4, 1.6, 1.0, -1.05], [2.2, 1.6, 1.0, -1.05], [3.4, 1.1, 0.7, -0.8]];
  hull(k, 0, body, A);
  // mismatched patches
  const r = rng(91);
  for (let i = 0; i < 13; i++) k.box(-0.8 + r() * 1.5, 1.0 + i * 0.004, -2.2 + r() * 4.2, 0.4 + r() * 0.7, 0.05, 0.3 + r() * 0.8, [R, O, M, C.bone, D][i % 5], { ry: (r() - 0.5) * 0.3 });
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; k.box(s * (1.61 + i * 0.002), -0.3 + r() * 0.6, -2.0 + r() * 3.8, 0.05, 0.3 + r() * 0.5, 0.3 + r() * 0.8, [R, O, M, C.bone, D][(i + 2) % 5], { rx: (r() - 0.5) * 0.25 }); }
  // offset cab
  hull(k, 1.55, [[-4.6, 0.25, -0.05, -0.45], [-3.5, 0.75, 0.75, -0.6], [-2.0, 0.75, 0.85, -0.6], [-1.2, 0.55, 0.6, -0.5]], R);
  k.box(1.55, 0.6, -3.88, 0.7, 0.55, 0.08, C.window, { rx: -0.9, glow: 1 }); k.box(1.55, 0.62, -3.92, 0.05, 0.62, 0.1, D, { rx: -0.9 });
  k.box(2.3, 0.3, -2.8, 0.05, 0.3, 0.8, C.window, { glow: 1 });
  gun(k, 1.6, -0.75, -4.9, 2.2, 0.09);
  // oversized scavenged engine, port side
  k.cyl(-3.1, 0.1, 1.8, 1.05, 1.05, 3.6, O, { rx: H, seg: 12 }); k.cyl(-3.1, 0.1, -0.35, 0.75, 1.05, 0.7, R, { rx: H, seg: 12 });
  rod(k, -3.1, 0.1, -0.72, 0.62, 0.08, BK, { seg: 12 }); k.sph(-3.1, 0.1, -0.72, 0.5, 0.5, 0.7, M);
  for (const z of [0.5, 2.2, 3.1]) k.tor(-3.1, 0.1, z, 1.08, 0.09, z > 2 ? D : Y, { rs: 5, seg: 16 });
  nozzle(k, -3.1, 0.1, 4.85, 0.75, C.kinGlow, 12);
  k.box(-1.9, 0.1, 0.6, 1.2, 0.35, 0.6, M); k.box(-1.9, 0.1, 2.8, 1.2, 0.35, 0.6, M);
  k.box(-3.1, 1.2, 1.3, 0.8, 0.25, 1.4, R); vents(k, -3.1, 1.34, 0.85, 0.6, 4, 0.3);
  // welded spar gun
  k.box(-3.6, -0.4, -1.8, 0.3, 0.3, 4.6, D); gun(k, -3.6, -0.4, -5.3, 2.0, 0.11, R); k.box(-3.6, -0.4, -2.7, 0.6, 0.55, 1.1, A); k.box(-3.3, -0.25, -0.2, 0.25, 0.8, 0.3, M, { rz: -0.5 });
  // salvage crane and claw, starboard
  k.box(2.2, 0.9, 1.4, 1.3, 0.35, 0.8, D); k.box(3.2, 1.55, 0.9, 0.28, 1.6, 0.28, Y, { rz: -0.8, rx: -0.3 });
  k.box(3.8, 1.8, -0.9, 0.22, 0.22, 3.4, Y, { rx: -0.18 }); k.sph(3.8, 2.1, 0.75, 0.5, 0.5, 0.5, M);
  for (const s of [-1, 1]) { k.box(3.8 + s * 0.3, 1.45, -2.75, 0.12, 0.14, 0.8, M, { ry: s * -0.45 }); k.box(3.8 + s * 0.36, 1.45, -3.3, 0.1, 0.12, 0.55, M, { ry: s * 0.6 }); }
  k.box(3.8, 1.45, -2.4, 0.4, 0.4, 0.4, D);
  // salvaged tank, container, pipes
  rod(k, 2.15, -0.45, 1.2, 0.55, 2.4, C.bone, { seg: 10 }); for (const z of [0.5, 1.9]) rod(k, 2.15, -0.45, z, 0.59, 0.16, R, { seg: 10 });
  k.box(-0.35, 1.45, 1.4, 1.5, 0.85, 1.7, O, { ry: 0.12 }); for (const d of [-0.5, 0.5]) k.box(-0.35, 1.46, 1.4 + d, 1.56, 0.9, 0.1, D, { ry: 0.12 });
  rod(k, 0.8, 1.15, 0.2, 0.09, 5.0, M); rod(k, 0.98, 1.1, 0.5, 0.06, 4.2, R); rod(k, -1.5, 0.9, -0.6, 0.11, 3.4, D);
  nozzle(k, 1.1, -0.1, 4.6, 0.4, C.kinGlow, 10); k.box(1.1, -0.1, 3.6, 0.8, 0.8, 1.0, D);
  k.tor(-0.7, 1.55, -1.3, 0.55, 0.05, M, { rs: 4, seg: 14, rx: -1.1 }); antenna(k, -0.7, 1.0, -1.3, 0.55, RED); antenna(k, -0.2, 1.0, 2.9, 1.9); antenna(k, 0.3, 1.0, 3.0, 1.1, Y);
  k.box(0, -0.4, -3.65, 1.3, 0.25, 0.1, Y); for (let i = 0; i < 4; i++) k.box(-0.48 + i * 0.32, -0.4, -3.72, 0.13, 0.27, 0.03, BK, { rz: 0.6 });
  greeble(k, 92, -1.0, 0.4, -1.3, -1.5, 2.0, 8, [D, M, R], 1.4);
  for (const [x, z] of [[-1.2, -2.2], [1.2, -2.2], [-1.2, 2.2], [1.2, 2.2]]) skid(k, x, -0.9, z, -2.1, 1.0);
};

build.freighter = (k) => {
  const A = 0xaeb2b0, D = C.dark, M = C.steel, E = C.ember, r = rng(314);
  k.box(0, -0.5, 1, 3.2, 2.6, 30, D);
  for (let z = -11; z <= 13; z += 6) { k.box(0, -0.5, z, 4.2, 3.6, 0.6, M); k.box(0, 0.9, z, 11, 0.4, 0.5, M); }
  // container stacks
  const cols = [E, C.teal, C.sand, C.rust, 0x56613f, C.bone, 0x46688c];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) for (let j = 0; j < 2; j++) {
    if (i === 2 && s === 1 && j === 1) continue;
    const x = s * 3.9, y = -1.9 + j * 4.3, z = -8 + i * 6, c = cols[(r() * cols.length) | 0];
    k.box(x, y, z, 4.4, 4, 5.2, c);
    for (let q = -2; q <= 2; q++) k.box(x + s * 2.22, y, z + q * 1.0, 0.1, 3.6, 0.25, c);
    for (const d of [-2.62, 2.62]) k.box(x, y, z + d, 4.5, 4.1, 0.12, D);
    k.box(x + s * 2.3, y + 1.1, z, 0.05, 0.5, 1.6, C.bone);
  }
  // bridge section
  const head = [[-22.5, 1.6, 0.6, -2.0], [-19, 4.2, 2.6, -3.0], [-13.5, 4.2, 2.6, -3.0], [-12, 2.5, 1.6, -2.0]];
  hull(k, 0, head, A); for (const s of [-1, 1]) { sideBand(k, 0, head, -19, -13.6, s, 0.55, 0.85, E); for (let i = 0; i < 5; i++) k.box(s * 4.23, -0.9, -18 + i * 0.95, 0.08, 0.45, 0.5, C.window, { glow: 1.4 }); }
  hull(k, 0, [[-20, 1.6, 3.0, 2.2], [-18.4, 2.6, 4.9, 2.4], [-15, 2.6, 4.9, 2.4], [-14, 2.0, 4.0, 2.4]], A);
  k.box(0, 4.0, -19.42, 4.0, 0.75, 0.15, C.window, { rx: -0.7, glow: 1.3 }); for (const x of [-1.2, 0, 1.2]) k.box(x, 4.0, -19.5, 0.14, 0.95, 0.15, D, { rx: -0.7 });
  antenna(k, -1.6, 4.9, -15, 3.2, RED); antenna(k, 1.8, 4.9, -16, 2.0);
  k.tor(1.2, 5.7, -15.2, 1.1, 0.12, M, { rx: -1.1, rs: 5, seg: 18 }); k.cyl(1.2, 5.3, -15, 0.12, 0.12, 0.9, M, { seg: 6 });
  k.box(0, -0.6, -22.45, 2.4, 0.5, 0.2, LAMP, { glow: 2 });
  // engine block
  const aft = [[13.5, 3, 2.5, -2.5], [15.5, 6.2, 3.2, -3.2], [19.5, 6.2, 3.2, -3.2], [21, 5.5, 2.4, -2.4]];
  hull(k, 0, aft, A);
  for (const s of [-1, 1]) {
    sideBand(k, 0, aft, 15.6, 19.4, s, 0.1, 0.3, E); for (let i = 0; i < 6; i++) k.box(s * 6.25, 0.6, 16 + i * 0.62, 0.15, 2.0, 0.3, D);
    nozzle(k, s * 4, 0, 22.9, 1.9, C.kinGlow);
    rod(k, s * 2.2, 2.0, 1, 0.35, 29, M, { seg: 8 });
    k.box(s * 6.4, -3, 17, 0.4, 0.4, 0.4, s < 0 ? RED : 0x45ff8a, { glow: 2.5 });
  }
  hull(k, 0, [[15.5, 2, 4.2, 3], [17, 2.4, 5.6, 3], [20, 2.0, 5.4, 2.8]], D); nozzle(k, 0, 4, 22.9, 1.4, C.kinGlow, 12);
  rod(k, 0, 4, 20.5, 1.5, 1.8, M, { seg: 12 });
  greeble(k, 315, -3.5, 3.5, 3.2, 15.5, 19.5, 18, [D, M, A], 2.4); greeble(k, 316, -3, 3, 2.6, -18.5, -14.5, 8, [D, M], 1.6);
  greeble(k, 317, -0.9, 0.9, 0.8, -10, 12, 16, [M, E, A], 1.8);
};

build.barge = (k) => {
  const A = 0x9a8a6c, D = C.dark, M = C.steel, R = C.rust, Y = C.gold, r = rng(555);
  const keel = [[-35, 4, -2, -6], [-30, 10, 0, -7], [26, 10, 0, -7], [30, 8, -0.5, -6]];
  hull(k, 0, keel, A);
  for (const s of [-1, 1]) {
    sideBand(k, 0, keel, -29, 26, s, 0.72, 0.95, R);
    for (let i = 0; i < 9; i++) k.box(s * 10.1, -3.6, -25 + i * 6, 0.35, 3.4, 0.9, D);
    // hold walls with ribs
    k.box(s * 8.8, 1.6, -4, 1.0, 3.4, 48, A); k.box(s * 8.8, 3.45, -4, 1.5, 0.4, 48.4, Y);
    for (let i = 0; i < 9; i++) k.box(s * 9.45, 1.6, -27 + i * 5.75, 0.5, 3.6, 0.8, M);
    rod(k, s * 9.6, -1.0, -3, 0.5, 52, R);
    for (let i = 0; i < 6; i++) k.box(s * 10.15, -1.5, -24 + i * 9, 0.15, 0.5, 1.6, C.window, { glow: 1.5 });
    nozzle(k, s * 7, -2, 35.6, 2.4, C.kinGlow); nozzle(k, s * 2.5, -2, 35.6, 1.6, C.kinGlow, 10);
    k.box(s * 7, -2, 31, 5, 5, 5, D);
  }
  for (const z of [-28, -12, 4, 20]) { k.box(0, 1.6, z, 17, 3.4, 0.9, M); k.box(0, 3.5, z, 17.4, 0.5, 1.2, D); }
  // ore heaps
  const rock = new THREE.IcosahedronGeometry(0.5, 0);
  for (let i = 0; i < 150; i++) {
    const x = -6.8 + r() * 13.6, z = -26 + r() * 44, sz = 1.6 + r() * 2.8;
    k.add(rock, [0x5b4a40, 0x74604c, 0x45403f, R][(r() * 4) | 0], x, 0.3 + r() * 1.7 * (1 - Math.abs(x) / 9), z, sz, sz * 0.7, sz, { rx: r() * 3, ry: r() * 3 });
  }
  // aft tug house
  const house = [[21, 5, 6, 0], [24, 7, 9, 0], [31, 7, 9, 0], [33, 5.5, 7, -1]];
  hull(k, 0, house, A); for (const s of [-1, 1]) { sideBand(k, 0, house, 24, 31, s, 0.2, 0.35, R); for (let i = 0; i < 6; i++) k.box(s * 7.04, 5.2, 24.8 + i * 1.1, 0.1, 0.7, 0.7, C.window, { glow: 1.4 }); }
  hull(k, 0, [[23, 3, 11.4, 8.8], [25, 4.6, 13, 8.8], [29, 4.6, 13, 8.8], [30.5, 3.5, 11.8, 8.8]], D);
  k.box(0, 11.5, 23.85, 6.4, 1.2, 0.25, C.window, { rx: -0.9, glow: 1.3 });
  antenna(k, -3, 13, 28, 6, RED); antenna(k, 2, 13, 27, 3.5, Y); greeble(k, 556, -3, 3, 13, 25, 29, 10, [M, A, D], 2.6);
  // prow crane and lamps
  k.box(0, 1.5, -31, 7, 3.2, 3, D); k.box(0, 4.0, -31, 1.2, 3, 1.2, Y); k.box(0, 5.6, -27.5, 0.9, 0.9, 8, Y); k.box(0, 4.4, -24, 0.15, 2, 0.15, D); k.box(0, 3.3, -24, 1.2, 0.4, 1.2, M);
  for (const s of [-1, 1]) { k.box(s * 3, -3.4, -34.2, 1.4, 0.9, 1.0, LAMP, { glow: 2 }); k.box(s * 8.8, 4, -28, 0.6, 0.6, 0.6, s < 0 ? RED : 0x45ff8a, { glow: 2.5 }); }
};

build.shuttle = (k) => {
  const A = 0xd8d6cc, B = 0x3f6f9a, D = C.dark, M = C.steel, E = C.ember;
  const body = [[-9, 0.6, -0.4, -1.2], [-7.4, 1.9, 0.9, -1.8], [-4.8, 2.5, 2.2, -2.1], [4.6, 2.5, 2.2, -2.1], [7.2, 1.9, 1.7, -1.5]];
  hull(k, 0, body, A);
  hull(k, 0, [[-7.6, 1.0, 0.8, 0.4], [-6.0, 1.7, 1.85, 0.6], [-4.4, 1.5, 2.3, 1.2]], GL);
  k.box(0, 1.5, -6.5, 0.12, 0.1, 2.2, A, { rx: 0.55 });
  topBand(k, 0, body, -4.2, 6.8, -0.5, 0.5, B);
  for (const s of [-1, 1]) {
    sideBand(k, 0, body, -7.2, 7.0, s, 0.08, 0.26, E); sideBand(k, 0, body, -4.8, 5.4, s, 0.5, 0.95, B);
    for (let i = 0; i < 9; i++) k.box(s * 2.54, 0.7, -4.1 + i * 0.95, 0.08, 0.6, 0.55, C.window, { glow: 1.3 });
    k.box(s * 2.53, -0.55, -4.9, 0.06, 2.0, 1.0, M); k.box(s * 2.56, -0.55, -4.9, 0.04, 1.8, 0.8, A);
    k.plate([[s * 2.2, -0.5], [s * 6.0, 2.8], [s * 6.0, 4.4], [s * 2.2, 4.8]], -1.2, 0.3, A);
    k.plate([[s * 3.9, 1.0], [s * 4.7, 1.7], [s * 4.7, 4.52], [s * 3.9, 4.6]], -1.02, 0.07, B);
    k.box(s * 6.05, -1.0, 3.7, 0.25, 0.7, 2.0, E); k.box(s * 6.1, -0.55, 4.5, 0.18, 0.2, 0.2, s < 0 ? RED : 0x45ff8a, { glow: 2.5 });
    hull(k, s * 2.2, [[2.6, 0.6, 0.45, -0.85], [4.2, 1.15, 0.95, -1.35], [7.6, 1.15, 0.95, -1.35], [8.6, 0.95, 0.75, -1.15]], B);
    rod(k, s * 2.2, -0.2, 2.62, 0.45, 0.1, BK, { seg: 10 }); vents(k, s * 2.2, 0.96, 5.0, 1.0, 6, 0.4);
    nozzle(k, s * 2.2, -0.2, 9.3, 0.8, C.engine);
    skid(k, s * 2.6, -1.4, 3.0, -3.4, 2.0);
  }
  skin(k, [-0.16, 0.16].map(x => [[x, 2.0, 3.0], [x, 4.6, 6.0], [x, 4.6, 7.4], [x, 1.7, 7.0]]), B); k.box(0, 4.0, 6.3, 0.36, 0.35, 1.8, E);
  antenna(k, 0, 4.6, 7.2, 0.9, RED); greeble(k, 77, -1.2, 1.2, 2.2, -2.5, 2.5, 7, [A, M, D], 1.6);
  k.box(0, -2.2, 0, 2.6, 0.3, 8, D); k.box(0, -1.6, -8.2, 0.9, 0.3, 0.3, LAMP, { glow: 2 }); skid(k, 0, -1.4, -5.6, -3.4, 1.4);
};

mountTierBuilders(build,{hull,nozzle,skid,GL,BK,LAMP,C});

// ---------------------------------------------------------------- build
const cache = new Map();
const BIG = { freighter: 1, barge: 1 };
const PLAYER = { kestrel: 1, stiletto: 1, mule: 1, heron: 1, skycar: 1, wasp: 1, ...Object.fromEntries(Object.keys(TIER_FLIGHT).map(k=>[k,1])) };

// opt.paint picks a preset scheme; opt.colors ([primary, secondary, accent]) and opt.pattern (fleet.js PATTERNS) repaint it.
// Custom schemes are cached too, the least recently used dropped past CUSTOM.
const CUSTOM = 16;
export function buildShip(type, opt = {}) {
  if (!build[type]) type = 'kestrel';
  const own = PLAYER[type], paint = own ? (((opt.paint | 0) % PAINT.length) + PAINT.length) % PAINT.length : 0, perm = own && PATTERNS[opt.pattern | 0]?.[1];
  const custom = own && (opt.colors || (opt.pattern | 0) > 0), cols = custom ? (base => perm.map(i => base[i]))(opt.colors ? [...opt.colors, PAINT[paint][3]] : PAINT[paint]) : PAINT[paint];
  const key = custom ? type + ':' + cols.join(',') : type + paint;
  let geo = cache.get(key);
  if (geo && custom) { cache.delete(key); cache.set(key, geo); }
  if (!geo) {
    const k = new Kit(); build[type](k, cols, custom ? 1 : paint);
    geo = { lit: k.litGeo(), glow: k.glowGeo(), custom }; cache.set(key, geo);
    if (custom) { const c = [...cache].filter(([, g]) => g.custom); if (c.length > CUSTOM) { const [k0, g0] = c[0]; cache.delete(k0); g0.lit.dispose(); g0.glow.dispose(); } }
  }
  const g = new THREE.Group(), lit = new THREE.Mesh(geo.lit, BIG[type] ? mats.hull : mats.lit), glow = new THREE.Mesh(geo.glow, mats.glow);
  lit.castShadow = lit.receiveShadow = true; g.add(lit, glow); g.userData = { type, paint, lit, glow };
  return g;
}

// ---------------------------------------------------------------- traffic
// A hijacked traffic craft as a vehicle of its own. Specs follow the order of trafficGeos().
const CAR_SCALE = 1.3, carMats = {};
const CARS = [['sedan', 2.0, 2.4, -.55, 70, 120, 60], ['van', 2.2, 2.7, -.75, 60, 100, 80], ['bus', 2.6, 4.8, -1.0, 45, 75, 140], ['truck', 2.4, 4.2, -.95, 50, 80, 120], ['coupe', 2.1, 2.5, -.45, 85, 145, 50]];
export function carSpec(model) {
  const tier=TIER_AIRCARS[model-CARS.length];if(tier)return {...VEH[tier]};
  const [name, w, half, floor, max, boost, hull] = CARS[model], l = half * CAR_SCALE, rest = -floor * CAR_SCALE + .1, x = w * .27 * CAR_SCALE;
  return { ...VEH.skycar, name: name[0].toUpperCase() + name.slice(1), r: Math.max(2.6, l), max, boost, hull, cam: 6 + l * 1.6, rest, half: [w * .55 * CAR_SCALE, l], engines: [[-x, -.1, l, .24], [x, -.1, l, .24]] };
}
export function buildCar(model, color) {
  const tier=TIER_AIRCARS[model-CARS.length];if(tier)return buildShip(tier,{colors:[color,0x46505c,0xc7d5bd]});
  const g = new THREE.Group(), body = new THREE.Group(), geo = trafficGeos()[model];
  const mat = carMats[color] || (carMats[color] = mats.lit.clone()); mat.color.setHex(color);
  const lit = new THREE.Mesh(geo.lit, mat), glow = new THREE.Mesh(geo.glow, mats.glow); lit.castShadow = lit.receiveShadow = true;
  body.add(lit, glow); body.scale.setScalar(CAR_SCALE); g.add(body); return g;
}
let traffic = null;
export function trafficGeos() {
  if (traffic) return traffic;
  const W = 0xf4f3ef, S = 0xc9cbd0, D = 0x2a2d36, glass = 0x25384a;
  const make = (w, halfLen, floor, fn) => {
    const k = new Kit(); fn(k);
    for (const s of [-1, 1]) {
      k.box(s * w * 0.3, -0.05, -halfLen - 0.02, w * 0.2, 0.14, 0.06, LAMP, { glow: 2.4 });
      k.box(s * w * 0.32, 0.02, halfLen + 0.02, w * 0.18, 0.13, 0.06, RED, { glow: 2.2 });
    }
    k.box(0, floor, 0, w * 0.5, 0.05, halfLen * 1.1, C.engine, { glow: 1.3 });
    return { lit: k.litGeo(), glow: k.glowGeo() };
  };
  const pods = (k, x, z, y, l) => { for (const d of [-z, z]) k.box(0, y, d, x * 2 + 0.35, 0.3, l, D); };
  traffic = [
    // sedan
    make(2.0, 2.4, -0.55, k => {
      hull(k, 0, [[-2.4, 0.7, 0.05, -0.3], [-1.5, 1.0, 0.25, -0.45], [1.7, 1.0, 0.3, -0.45], [2.4, 0.82, 0.2, -0.3]], W);
      hull(k, 0, [[-1.0, 0.7, 0.3, 0.2], [-0.35, 0.82, 0.85, 0.2], [0.9, 0.82, 0.85, 0.2], [1.6, 0.7, 0.35, 0.2]], glass);
      k.box(0, 0.88, 0.28, 1.0, 0.08, 1.2, W); pods(k, 0.95, 1.4, -0.4, 1.0);
    }),
    // van
    make(2.2, 2.7, -0.75, k => {
      hull(k, 0, [[-2.7, 0.85, 0.2, -0.5], [-1.9, 1.1, 1.3, -0.65], [2.5, 1.1, 1.3, -0.65], [2.7, 1.0, 1.15, -0.55]], W);
      k.box(0, 0.78, -2.32, 1.3, 0.62, 0.06, glass, { rx: -0.75 });
      for (const s of [-1, 1]) { k.box(s * 1.11, 0.62, -1.3, 0.04, 0.5, 0.8, glass); k.box(s * 1.11, 0.0, 0.5, 0.04, 0.12, 3.2, D); }
      k.box(0, 1.38, 0.6, 1.4, 0.14, 2.2, S); pods(k, 1.0, 1.6, -0.6, 1.1);
    }),
    // bus
    make(2.6, 4.8, -1.0, k => {
      hull(k, 0, [[-4.8, 1.0, 0.9, -0.7], [-4.0, 1.3, 1.6, -0.85], [4.4, 1.3, 1.6, -0.85], [4.8, 1.15, 1.45, -0.75]], W);
      for (const s of [-1, 1]) { k.box(s * 1.31, 0.65, 0.2, 0.04, 0.7, 7.6, glass); for (const z of [-1.3, 1.6]) k.box(s * 1.33, 0.65, z, 0.04, 0.74, 0.18, W); }
      k.box(0, 0.95, -4.55, 1.8, 0.7, 0.08, glass, { rx: -0.65 }); 
      k.box(0, 1.45, -4.45, 1.2, 0.2, 0.06, C.kinGlow, { glow: 1.6 }); pods(k, 1.15, 3.0, -0.8, 1.5);
    }),
    // truck
    make(2.4, 4.2, -0.95, k => {
      hull(k, 0, [[-4.2, 0.95, 0.2, -0.55], [-3.4, 1.15, 1.2, -0.65], [-2.0, 1.15, 1.2, -0.65]], W);
      k.box(0, 0.75, -3.9, 1.6, 0.55, 0.08, glass, { rx: -0.67 });
      k.box(0, 0.65, -2.8, 2.32, 0.5, 0.9, glass);
      k.box(0, -0.45, 0.2, 1.4, 0.4, 7.6, D); k.box(0, 0.55, 1.25, 2.4, 1.8, 5.6, S);
      for (const z of [0, 2.4]) k.box(0, 0.55, z, 2.46, 1.84, 0.16, W);
      pods(k, 1.05, 2.8, -0.65, 1.3);
    }),
    // sport
    make(2.1, 2.5, -0.45, k => {
      hull(k, 0, [[-2.5, 0.45, -0.1, -0.3], [-1.2, 1.05, 0.14, -0.36], [1.4, 1.1, 0.3, -0.36], [2.5, 0.9, 0.3, -0.22]], W);
      hull(k, 0, [[-0.8, 0.45, 0.2, 0.1], [0.15, 0.62, 0.66, 0.1], [1.3, 0.45, 0.35, 0.1]], glass);
      k.box(0, 0.62, 2.2, 2.1, 0.07, 0.45, W); for (const s of [-1, 1]) { k.box(s * 0.8, 0.45, 2.2, 0.08, 0.32, 0.3, D); k.box(s * 1.08, -0.15, 0.7, 0.14, 0.22, 1.6, D); }
      k.box(0, 0.19, -1.5, 0.3, 0.04, 1.2, D, { rx: -0.18 });
    }),
  ];
  return traffic;
}

// ---------------------------------------------------------------- cockpit
let cab = null;
export function cockpit() {
  if (!cab) {
    const k = new Kit(), A = 0x343844, D = 0x1c1e26, M = C.steel, T = C.teal, E = C.ember;
    // coaming and dash, below the central view
    k.box(0, -0.5, -1.06, 1.2, 0.09, 0.3, A, { rx: 0.25 }); k.box(0, -0.47, -1.18, 1.1, 0.03, 0.05, E);
    k.box(0, -0.65, -0.98, 1.24, 0.26, 0.1, D, { rx: -0.35 });
    const screen = (x, w, c, seed) => {
      const r = rng(seed);
      k.box(x, -0.59, -0.918, w + 0.04, 0.17, 0.02, M, { rx: -0.35 }); k.box(x, -0.59, -0.905, w, 0.14, 0.01, 0x08222a, { rx: -0.35 });
      for (let i = 0; i < 5; i++) { const l = w * (0.3 + r() * 0.6), dy = 0.05 - i * 0.025; k.box(x - (w - l) / 2 + 0.008, -0.59 + dy * 0.94, -0.897 - dy * 0.34, l - 0.02, 0.006, 0.004, c, { rx: -0.35, glow: 1.2 }); }
    };
    screen(-0.34, 0.26, C.engine, 3); screen(0, 0.3, C.kinGlow, 4); screen(0.34, 0.26, C.engine, 5);
    for (let i = 0; i < 12; i++) k.box(-0.33 + i * 0.06, -0.49, -1.0, 0.025, 0.02, 0.03, [C.kinGlow, C.engine, M, E][i % 4], { glow: i % 4 === 2 ? 0 : 1.3, rx: 0.25 });
    for (const s of [-1, 1]) {
      // side consoles
      k.box(s * 0.78, -0.52, -0.85, 0.3, 0.12, 0.75, A, { rz: s * 0.18, ry: s * 0.22 }); k.box(s * 0.75, -0.452, -0.85, 0.2, 0.012, 0.55, D, { rz: s * 0.18, ry: s * 0.22 });
      for (let i = 0; i < 4; i++) { k.box(s * (0.74 - i * 0.01), -0.435, -0.98 + i * 0.1, 0.03, 0.035, 0.03, M); k.box(s * (0.82 - i * 0.01), -0.425, -0.96 + i * 0.1, 0.022, 0.01, 0.022, i % 2 ? E : C.engine, { glow: 1.3 }); }
      // canopy struts
      const beam = (a, b, t, c) => {
        const p = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(p), len = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
        p.addScaledVector(d, len / 2); k.box(p.x, p.y, p.z, t, len, t, c, { rx: e.x, ry: e.y, rz: e.z });
      };
      beam([s * 0.86, -0.5, -1.08], [s * 0.8, 0.02, -0.98], 0.055, A);
      beam([s * 0.8, 0.02, -0.98], [s * 0.52, 0.56, -0.76], 0.055, A);
      beam([s * 0.83, -0.5, -1.06], [s * 0.775, 0.02, -0.965], 0.015, T);
      beam([s * 0.86, -0.5, -1.08], [s * 0.66, -0.5, -0.5], 0.06, D);
    }
    k.box(0, 0.56, -0.76, 1.06, 0.05, 0.06, A); k.box(0, 0.53, -0.75, 0.16, 0.025, 0.04, D); k.box(0.05, 0.515, -0.745, 0.02, 0.012, 0.012, C.kinGlow, { glow: 1.5 });
    // stick
    k.cyl(0, -0.53, -0.72, 0.018, 0.028, 0.18, M, { seg: 8, rx: -0.25 }); k.box(0, -0.44, -0.745, 0.055, 0.09, 0.055, D, { rx: -0.25 }); k.box(0, -0.39, -0.73, 0.02, 0.014, 0.02, E, { glow: 1.4 });
    cab = { lit: k.litGeo(), glow: k.glowGeo() };
  }
  const g = new THREE.Group(); g.add(new THREE.Mesh(cab.lit, mats.lit), new THREE.Mesh(cab.glow, mats.glow));
  return g;
}
