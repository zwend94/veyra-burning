import {inGreenReserve} from './khgreen-data.js';
// Verdant Wells: the spring-fed terrace country east of Ashwater. Pure drawing data: the caller turns the kits into meshes.
// Round limewashed houses with clay caps, a stepped flume down the terraces, windpumps, date palms, crop rows. Nothing here
// shares a rng stream with Ashwater, and nothing is placed until buildScene asks.
import { THREE, Kit, sign } from './core.js';
import { height, SITES, WELLS, SPRING, greenness, roadDist, noise, mulberry } from './khland.js';

export const WC = { lime: 0xe6dcc4, lime2: 0xd2c4a0, terra: 0xb9663e, sage: 0x5e8a80, indigo: 0x35507a, mint: 0x86b69c, saffron: 0xdca43a, wood: 0x6a4a30, wood2: 0x8c6a44, stone: 0xa89a80, stone2: 0x867a66, iron: 0x6e6a64, dark: 0x2a1c16, water: 0x3a9aa6, cream: 0xefe4c8, rust: 0x8a4a30, red: 0xa8432c, wheat: 0xc9a85a, reed: 0x9ab04a };
const LEAF = [0x6c9c3a, 0x82b048, 0x5a8c34, 0x90bc50];

// The flume's spine: the spring, and the foot of the terraces where it falls into the Great Well
export const FLUME = { x0: SPRING.x - 14, z0: SPRING.z + 2, x1: WELLS.x + 12, z1: WELLS.z + 1 };
const flumeZ = x => FLUME.z1 + (x - FLUME.x1) * (FLUME.z0 - FLUME.z1) / (FLUME.x0 - FLUME.x1);
// the north canal, from the Great Well to the weir the outlaws have tapped
const CANAL = [[WELLS.x - 2, WELLS.z - 8], [WELLS.x + 6, WELLS.z - 60], [WELLS.x + 6, WELLS.z - 130], [WELLS.x + 2, WELLS.z - 220], [WELLS.x - 8, WELLS.z - 330], [SITES.tap.x + 6, SITES.tap.z + 14]];

// a thin oriented bar from a to b: for trestles, lattices and rails, where Kit's boxes only turn about one axis at a time
function strut(K, a, b, th, c) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1; d[0] /= L; d[1] /= L; d[2] /= L;
  let u = [-d[2], 0, d[0]], ul = Math.hypot(...u); if (ul < 1e-3) { u = [1, 0, 0]; ul = 1; } u = u.map(q => q / ul);
  const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
  const P = [], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  for (const e of [a, b]) for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) P.push([0, 1, 2].map(k => e[k] + (u[k] * s1 + v[k] * s2) * th / 2));
  const quads = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], out = [];
  for (const q of quads) for (const tri of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
    const [p, r, s] = tri.map(i => P[i]), n = [(r[1] - p[1]) * (s[2] - p[2]) - (r[2] - p[2]) * (s[1] - p[1]), (r[2] - p[2]) * (s[0] - p[0]) - (r[0] - p[0]) * (s[2] - p[2]), (r[0] - p[0]) * (s[1] - p[1]) - (r[1] - p[1]) * (s[0] - p[0])];
    const cx = (p[0] + r[0] + s[0]) / 3 - mid[0], cy = (p[1] + r[1] + s[1]) / 3 - mid[1], cz = (p[2] + r[2] + s[2]) / 3 - mid[2];
    out.push(...p, ...(n[0] * cx + n[1] * cy + n[2] * cz < 0 ? [...s, ...r] : [...r, ...s]));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(out), 3)); K.add(g, c, 0, 0, 0, 1, 1, 1, { flat: true });
}
// a palm frond: a bent leaf along +x, drawn once and turned about y
let frondG = null;
const frond = () => frondG ||= (() => {
  const v = [0, 0, 0, 1.5, .7, -.5, 1.5, .7, .5, 1.5, .7, -.5, 3.3, .1, 0, 1.5, .7, .5];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); return g;
})();

export function wells(boxes, lamps, rr) {
  const S = new Kit(), M = new Kit(), T = new Kit(), L = new Kit(), A = new Kit(), Wt = new Kit(), cloths = [], signs = [], rotors = [], fields = [];
  const _c = new THREE.Color(), Cx = WELLS.x, Cz = WELLS.z;
  const gy = (x, z) => height(x, z);
  const block = (x, z, w, d, h, y0 = 0) => boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y0 - .3, y1: y0 + h, z0: z - d / 2, z1: z + d / 2 });
  const jar = (x, z, s, y = 0) => { T.cyl(x, y + s * .45, z, s * .34, s * .22, s * .9, WC.terra, { seg: 9 }); T.cyl(x, y + s * .98, z, s * .2, s * .34, s * .16, WC.terra, { seg: 9 }); };
  const crate = (x, z, s, y = 0, ry = 0) => { T.box(x, y + s / 2, z, s, s, s, WC.wood2, { ry }); T.box(x, y + s / 2, z, s * 1.04, s * .1, s * 1.04, WC.wood, { ry }); if (!y) block(x, z, s, s, s); };
  const barrel = (x, z, c = WC.rust) => { M.cyl(x, .55, z, .42, .42, 1.1, c, { seg: 10 }); for (const y of [.25, .85]) M.cyl(x, y, z, .45, .45, .08, WC.iron, { seg: 10 }); block(x, z, .8, .8, 1.1); };
  const post = (x, z, h = 4.4) => { const y = gy(x, z); T.cyl(x, y + h / 2, z, .08, .13, h, WC.wood, { seg: 7 }); T.box(x, y + h, z, .8, .1, .1, WC.iron); M.cyl(x + .36, y + h - .34, z, .22, .2, .4, WC.iron, { seg: 8 }); L.box(x + .36, y + h - .34, z, .32, .28, .32, 0xffd090, { glow: 2.2 }); lamps.push([x + .36, y + h - .5, z, 0xffc078]); block(x, z, .3, .3, h); };
  const awning = (x, z, w, d, y, back, a, b, sag = .3) => {
    const nu = 8, nv = 6, p = (i, j) => { const u = i / nu, v = j / nv; return [x - w / 2 + u * w, y + back * (1 - v) - Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * sag - Math.sin(u * Math.PI) * .1, z - d / 2 + v * d, Math.sin(u * Math.PI) * Math.sin(v * Math.PI) + (j === nv ? .5 : 0)]; };
    for (let i = 0; i < nu; i++) { _c.set(i % 2 ? a : b); for (let j = 0; j < nv; j++) for (const v of [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i, j), p(i + 1, j + 1), p(i + 1, j)]) cloths.push(v[0], v[1], v[2], _c.r, _c.g, _c.b, v[3]); }
    for (const [sx, sz, hh] of [[-1, -1, y + back], [1, -1, y + back], [-1, 1, y], [1, 1, y]]) { T.cyl(x + sx * w / 2, hh / 2, z + sz * d / 2, .07, .09, hh, WC.wood, { seg: 6 }); block(x + sx * w / 2, z + sz * d / 2, .24, .24, hh); }
  };
  // a round limewashed house with a clay cap on its dome; `f` is the way the door looks
  const dome = (x, z, r, h, f, c = WC.lime, trim = WC.sage) => {
    const y = gy(x, z), sx = Math.sin(f), cz = Math.cos(f);
    S.cyl(x, y + h / 2, z, r * .96, r, h, c, { seg: 16, flat: true }); S.cyl(x, y + h - .2, z, r * 1.04, r * 1.04, .32, WC.lime2, { seg: 16, flat: true });
    S.sph(x, y + h, z, r * 2.04, r * 1.36, r * 2.04, c, { flat: true }); T.cyl(x, y + h + r * .66, z, .26, .46, .5, WC.terra, { seg: 8 });
    T.box(x + sx * (r + .02), y + 1.08, z + cz * (r + .02), 1.1, 2.16, .14, trim, { ry: f }); T.box(x + sx * (r - .04), y + 1.12, z + cz * (r - .04), 1.4, 2.4, .1, WC.dark, { ry: f, flat: true });
    for (const o of [-1.05, 1.05]) { const a = f + o, wx = x + Math.sin(a) * (r + .01), wz = z + Math.cos(a) * (r + .01); T.box(wx, y + h * .62, wz, .62, .72, .1, WC.dark, { ry: a, flat: true }); L.box(wx, y + h * .62, wz, .5, .6, .06, 0xffbe70, { glow: 1.2, ry: a }); T.box(wx, y + h * .62 - .45, wz, .86, .1, .22, WC.wood, { ry: a }); }
    for (const o of [-.6, .6]) { const a = f + Math.PI + o, px = x + Math.sin(a) * r * .72, pz = z + Math.cos(a) * r * .72; T.cyl(px, y + h + r * .55, pz, .06, .08, 1.2, WC.wood, { seg: 5 }); }
    block(x, z, r * 1.7, r * 1.7, h + 1);
    return y;
  };
  const palm = (x, z, h = 6 + rr() * 3) => {
    const y = gy(x, z), lean = (rr() - .5) * .9, lz = (rr() - .5) * .9;
    for (let k = 0; k < 5; k++) { const t0 = k / 5, t1 = (k + 1) / 5; strut(T, [x + lean * t0 * t0 * h * .22, y + t0 * h, z + lz * t0 * t0 * h * .22], [x + lean * t1 * t1 * h * .22, y + t1 * h, z + lz * t1 * t1 * h * .22], .42 - t0 * .16, k % 2 ? WC.wood2 : WC.wood); }
    const tx = x + lean * h * .22, tz = z + lz * h * .22;
    for (let i = 0; i < 9; i++) A.add(frond(), LEAF[i % 4], tx, y + h, tz, 1 + rr() * .3, 1, 1 + rr() * .2, { ry: i / 9 * 6.283 + rr() * .3 });
    A.sph(tx, y + h - .1, tz, .7, .55, .7, WC.wood2, { flat: true }); block(x, z, .6, .6, h);
  };

  // ---- the gate on the west road, where travellers from Ashwater arrive
  { const gx = Cx - 66, gz = 296;
    for (const s of [-1, 1]) { const z = gz + s * 6.4; S.taper(gx, 3.4, z, 2.4, 6.8, 2.4, .8, .8, WC.lime, { flat: true }); S.cyl(gx, 7.2, z, 1.5, 1.2, .9, WC.terra, { seg: 10 }); block(gx, z, 2.4, 2.4, 7); T.box(gx, 1.4, z + s * 1.3, .9, 2, .9, WC.lime2, { flat: true }); post(gx + 3, z + s * 3.2); }
    for (let i = 0; i < 8; i++) { const a = i / 7 * Math.PI, zz = gz + Math.cos(a) * 5.5; S.box(gx, 6.4 + Math.sin(a) * 2.2, zz, 1.2, .9, 1.7, WC.lime, { rx: 0, flat: true }); }
    const sg = sign('VERDANT WELLS', 7.6, '#ffefc0', { ratio: 4.8, bg: '#2f4a44' }); sg.material.color.setScalar(.95); sg.position.set(gx - 1.4, 5.1, gz); sg.rotation.y = -Math.PI / 2; signs.push(sg);
    const sg2 = sign('PAY AT THE RECKONING', 6.4, '#ffd79a', { ratio: 5, bg: '#3a2a1e' }); sg2.material.color.setScalar(.9); sg2.position.set(gx + 1.4, 5.1, gz); sg2.rotation.y = Math.PI / 2; signs.push(sg2);
  }
  // ---- the landing apron, west of the village
  { const x = SITES.wpad.x, z = SITES.wpad.z;
    M.cyl(x, .02, z, 11, 11.4, .3, 0x6a5e56, { seg: 24 }); M.tor(x, .19, z, 9.4, .16, WC.mint, { rx: Math.PI / 2, rs: 4, seg: 40 }); for (let i = 0; i < 4; i++) M.box(x, .18, z, 7, .04, .5, WC.cream, { ry: i * Math.PI / 4 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39; M.box(x + Math.cos(a) * 10.6, .28, z + Math.sin(a) * 10.6, .34, .36, .34, WC.iron); L.box(x + Math.cos(a) * 10.6, .5, z + Math.sin(a) * 10.6, .22, .1, .22, 0xa0ffd8, { glow: 2.2 }); }
    boxes.push({ x0: x - 7.8, x1: x + 7.8, y0: -1, y1: .17, z0: z - 7.8, z1: z + 7.8 });
    post(x + 9, z - 12); post(x + 9, z + 12); crate(x + 6, z + 14, 1.1); barrel(x + 4.6, z + 14.2, WC.sage);
    S.cyl(x - 8, 1.6, z - 14, 1.6, 1.6, 3.2, WC.lime, { seg: 12 }); S.sph(x - 8, 3.2, z - 14, 3.2, 1.8, 3.2, WC.lime, { flat: true }); block(x - 8, z - 14, 3.4, 3.4, 4);
  }
  // ---- the Great Well and its fountain: where the flume lands
  { const x = Cx, z = Cz;
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; S.box(x + Math.cos(a) * 5.2, .55, z + Math.sin(a) * 5.2, 1.6, 1.1, .7, i % 2 ? WC.stone : WC.stone2, { ry: -a + Math.PI / 2 }); }
    S.cyl(x, .5, z, 5.5, 5.5, .2, WC.stone2, { seg: 24 }); Wt.cyl(x, .86, z, 4.55, 4.55, .08, WC.water, { seg: 24 });
    S.cyl(x, 1.4, z, .7, 1.0, 2.8, WC.lime, { seg: 10, flat: true }); S.cyl(x, 2.9, z, 1.5, .7, .3, WC.stone, { seg: 12 }); Wt.cyl(x, 3.1, z, 1.3, 1.3, .06, WC.water, { seg: 12 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; Wt.cyl(x + Math.cos(a) * 1.1, 2.0, z + Math.sin(a) * 1.1, .05, .05, 2, WC.water, { seg: 5 }); }
    block(x, z, 10.4, 10.4, 1.1);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .3, d = 7.4; S.box(x + Math.cos(a) * d, .16, z + Math.sin(a) * d, 2.4, .12, 2.4, i % 2 ? WC.lime2 : WC.stone, { ry: a }); }
    for (const a of [.6, 2.4, 4.2, 5.6]) post(x + Math.cos(a) * 15, z + Math.sin(a) * 15);
  }
  // ---- the windpump over the well, and two more on the terraces
  const pump = (x, z, h, spin = 1) => {
    const y = gy(x, z), w0 = 1.7, w1 = .45;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) strut(M, [x + sx * w0, y, z + sz * w0], [x + sx * w1, y + h, z + sz * w1], .16, WC.iron);
    for (let k = 1; k < 5; k++) { const t = k / 5, w = w0 + (w1 - w0) * t, yy = y + h * t; for (const s of [-1, 1]) { strut(M, [x - w, yy, z + s * w], [x + w, yy, z + s * w], .08, WC.iron); strut(M, [x + s * w, yy, z - w], [x + s * w, yy, z + w], .08, WC.iron); } strut(M, [x - w, yy, z - w], [x + w, yy + h / 5, z + w], .07, WC.rust); }
    M.cyl(x - .4, y + h + .3, z, .4, .5, .6, WC.rust, { seg: 8 }); M.box(x - 1.3, y + h + .35, z, 2.4, .12, .12, WC.iron); strut(M, [x + .2, y + h + .35, z], [x + 4, y + h + .8, z], .1, WC.iron); M.box(x + 4.4, y + h + .8, z, .1, 1.4, 1.6, WC.red);
    M.cyl(x, y + h / 2, z + .1, .06, .06, h, WC.dark, { seg: 4 }); block(x, z, 3.6, 3.6, h);
    rotors.push({ x: x - 1.5, y: y + h + .5, z, spin });
  };
  pump(Cx - 12, Cz - 9, 13); pump(SPRING.x - 30, SPRING.z + 30, 11, -1); pump(Cx + 96, Cz - 62, 10, .8); pump(Cx + 210, Cz + 130, 11, -.9);
  // ---- the Reckoning House: where the water is counted
  { const x = Cx + 2, z = Cz + 29, w = 24, d = 9, h = 5.4;
    S.taper(x, h / 2, z, w, h, d, .97, .97, WC.lime, { flat: true }); S.box(x, h + .3, z, w - .2, .6, d - .2, WC.lime2, { flat: true }); block(x, z, w, d, h + .4);
    for (let i = 0; i < 3; i++) { const dx = (i - 1) * 7.2; S.sph(x + dx, h + .5, z, 6, 3.2, 6, WC.lime, { flat: true }); T.cyl(x + dx, h + 2.2, z, .24, .4, .5, WC.terra, { seg: 8 }); }
    S.box(x, 3.9, z - d / 2 - 1.5, w - 1, .36, 3.4, WC.terra, { flat: true });
    for (let i = 0; i < 7; i++) { const cx = x - w / 2 + 1.5 + i * (w - 3) / 6; S.cyl(cx, 1.9, z - d / 2 - 2.8, .4, .46, 3.8, WC.lime, { seg: 10, flat: true }); block(cx, z - d / 2 - 2.8, .9, .9, 3.8); }
    T.box(x, 1.4, z - d / 2 - .04, 1.9, 2.8, .16, WC.sage); T.box(x, 1.45, z - d / 2 - .1, 2.4, 3.1, .1, WC.dark, { flat: true });
    for (const s of [-1, 1]) for (const dx of [5, 9.5]) { T.box(x + s * dx, 2.3, z - d / 2 - .04, 1.1, 1.3, .12, WC.dark, { flat: true }); L.box(x + s * dx, 2.3, z - d / 2 - .1, .9, 1.1, .06, 0xffbe70, { glow: 1.2 }); }
    const sg = sign('THE RECKONING', 7.6, '#ffefc0', { ratio: 5, bg: '#2f4a44' }); sg.material.color.setScalar(.95); sg.position.set(x, 4.9, z - d / 2 - 3.25); sg.rotation.y = Math.PI; signs.push(sg);
    // the ledger board and the measures on the arcade floor
    T.box(x - 8.4, 1.2, z - d / 2 - 1.6, 2.6, 2.1, .14, WC.dark, { flat: true }); T.box(x - 8.4, .5, z - d / 2 - 1.6, 2.8, .12, .3, WC.wood);
    for (let i = 0; i < 4; i++) T.box(x - 9.3 + i * .6, 1.5, z - d / 2 - 1.52, .5, .08, .02, WC.cream, { flat: true });
    for (let i = 0; i < 5; i++) { const jx = x + 7.4 + i * .7; T.cyl(jx, .36, z - d / 2 - 1.8, .26, .3, .72, WC.sage, { seg: 8 }); }
    for (const s of [-1, 1]) { M.cyl(x + s * (w / 2 + 1.8), 1.4, z + 1, 1.3, 1.3, 2.8, WC.stone, { seg: 12 }); Wt.cyl(x + s * (w / 2 + 1.8), 2.76, z + 1, 1.12, 1.12, .06, WC.water, { seg: 12 }); block(x + s * (w / 2 + 1.8), z + 1, 2.6, 2.6, 2.8); }
  }
  // ---- Sera Quillon's counter, on the north side of the square: the stall faces the well, her shelves are behind her
  { const x = Cx - 15, z = Cz - 21;
    awning(x, z - 2.4, 8, 5, 3, .9, WC.indigo, WC.cream);
    T.box(x, .55, z, 6.4, 1.1, .9, WC.wood2); T.box(x, 1.14, z, 6.7, .1, 1.1, WC.wood); block(x, z, 6.5, 1, 1.15);
    for (let i = 0; i < 8; i++) { const sx = x - 2.6 + i * .75; if (i % 3 === 0) crate(sx, z, .38, 1.19, rr()); else T.cyl(sx, 1.36, z, .1 + rr() * .1, .14, .34, [WC.terra, WC.sage, WC.saffron, WC.indigo][i % 4], { seg: 8 }); }
    for (let i = 0; i < 4; i++) T.box(x - 3.4, 1.1 + i * .7, z - 4.6, .1, .1, .1, WC.wood); T.box(x, 1.9, z - 4.7, 7, .1, .6, WC.wood2); T.box(x, 1.1, z - 4.7, 7, .1, .6, WC.wood2);
    for (let i = 0; i < 16; i++) { jar(x - 3.2 + (i % 8) * .85, z - 4.7, .34, i < 8 ? 1.1 : 1.9); }
    barrel(x + 4.6, z - 1.6, WC.sage); barrel(x + 5.3, z - 2.2, WC.sage); crate(x - 4.7, z - 1.4, .9); crate(x - 4.8, z - 2.6, .7);
  }
  // ---- Pike Hollin's sluice: the gate where the north canal leaves the well
  { const x = Cx + 7, z = Cz - 22;
    for (const s of [-1, 1]) { S.box(x + s * 1.6, .7, z, .7, 1.4, 3.4, WC.stone, { flat: true }); T.cyl(x + s * 1.6, 2.1, z, .1, .12, 1.4, WC.wood, { seg: 6 }); }
    T.box(x, 2.8, z, 3.8, .16, .16, WC.wood); T.box(x, 1.5, z, 2.6, .12, .08, WC.iron); M.tor(x, 2.5, z + .2, .5, .06, WC.iron, { rs: 5, seg: 14 }); block(x - 1.6, z, .9, 3.5, 1.5); block(x + 1.6, z, .9, 3.5, 1.5);
    T.box(x + 6, .6, z - 1, 1.5, 1.2, 1, WC.wood2); T.box(x + 6.6, .2, z - 1, .4, .4, .4, WC.dark, { flat: true }); jar(x + 5.7, z - 1, .6, 1.2); crate(x + 8, z + 1.5, .9);
  }
  // ---- the village of round houses, each turned to the square
  for (const [dx, dz, r, h] of [[-32, -8, 3.6, 3.6], [-35, 12, 4, 4], [-27, 26, 3.3, 3.2], [-8, -40, 3.8, 3.8], [18, -38, 3.5, 3.4], [-38, -32, 3.2, 3.4], [36, -28, 4, 4.2], [38, 12, 3.8, 3.6], [34, 30, 3.5, 3.4], [-26, 40, 3.6, 3.8], [-52, 14, 3.3, 3.3], [-50, -14, 3.5, 3.5], [42, -6, 3.4, 3.4], [-22, -60, 3.2, 3.2], [24, -62, 3.6, 3.6], [-6, 56, 3.4, 3.4], [22, 54, 3.8, 3.8]]) {
    const x = Cx + dx, z = Cz + dz, f = Math.atan2(Cx - x, Cz - z) + (rr() - .5) * .5;
    dome(x, z, r, h, f, rr() < .3 ? WC.lime2 : WC.lime, [WC.sage, WC.indigo, WC.mint][Math.floor(rr() * 3)]);
    if (rr() < .55) awning(x + Math.sin(f) * (r + 1.7), z + Math.cos(f) * (r + 1.7), 3.4, 2.6, 2.5, .5, [WC.indigo, WC.saffron, WC.mint][Math.floor(rr() * 3)], WC.cream, .2);
    if (rr() < .6) jar(x + Math.sin(f + .9) * (r + .7), z + Math.cos(f + .9) * (r + .7), .9);
  }
  // granaries: tall thatched silos beside the first terraces
  for (const [dx, dz] of [[58, -22], [64, 10], [56, 36]]) { const x = Cx + dx, z = Cz + dz; S.cyl(x, 3.2, z, 2.5, 2.7, 6.4, WC.lime2, { seg: 12, flat: true }); T.cyl(x, 7.4, z, .3, 3.1, 2.4, WC.wheat, { seg: 12 }); T.box(x, 1.2, z - 2.7, 1.1, 2.1, .1, WC.dark, { flat: true }); block(x, z, 5.2, 5.2, 8); }
  // lamps along the lanes
  for (const [dx, dz] of [[-24, 0], [-20, 22], [24, -18], [22, 10], [0, -30], [-44, -2]]) post(Cx + dx, Cz + dz);
  // washing, benches, water jars
  for (const [x, y, z, w] of [[Cx - 40, 3.6, Cz + 4, 7], [Cx + 30, 3.8, Cz - 40, 8]]) { T.box(x, y, z, w, .03, .03, WC.dark); for (let i = 0; i < 4; i++) { _c.set([WC.cream, WC.mint, WC.indigo, WC.saffron][i]); const cx = x - w / 2 + .9 + i * w / 4.4, dw = .5 + rr() * .5, dh = .6 + rr() * .7; for (const v of [[0, 0, 0], [0, -dh, 1], [dw, -dh, 1], [0, 0, 0], [dw, -dh, 1], [dw, 0, 0]]) cloths.push(cx + v[0], y + v[1], z, _c.r, _c.g, _c.b, v[2]); } }
  for (const [dx, dz] of [[-6, 14], [10, 16]]) { const x = Cx + dx, z = Cz + dz; T.box(x, .5, z, 2.4, .12, .55, WC.wood2); for (const s of [-1, 1]) T.box(x + s, .24, z, .12, .48, .5, WC.wood); block(x, z, 2.4, .6, .55); }

  // ---- the flume: a trestle trough down the terraces from the spring, falling into the Great Well
  { const n = 50, pts = [], dxs = (FLUME.x1 - FLUME.x0) / n; let yPrev = 1e9;
    for (let i = 0; i <= n; i++) { const x = FLUME.x0 + dxs * i, z = flumeZ(x); pts.push([x, z]); }
    for (let i = 0; i < n; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, len = Math.hypot(x1 - x0, z1 - z0) + .15, ry = Math.atan2(x1 - x0, z1 - z0), g = gy(mx, mz);
      const y = Math.min(yPrev, i === n - 1 ? 3.6 : g + 2.3); const drop = isFinite(yPrev) && yPrev < 1e8 ? yPrev - y : 0; yPrev = y;
      const sx = Math.cos(ry) * .78, sz = -Math.sin(ry) * .78;
      T.box(mx, y, mz, 1.6, .2, len, WC.wood2, { ry }); T.box(mx + sx, y + .3, mz + sz, .12, .5, len, WC.wood, { ry }); T.box(mx - sx, y + .3, mz - sz, .12, .5, len, WC.wood, { ry });
      Wt.box(mx, y + .14, mz, 1.4, .16, len + .05, WC.water, { ry });
      if (drop > .8) { Wt.box(x0 - .3, y + drop / 2, z0, .5, drop, .8, WC.water, { ry: Math.PI / 2, flat: true }); T.box(x0 - .3, y + drop / 2, z0 + 1.2, 1.2, drop + .3, .16, WC.wood, { ry: Math.PI / 2 }); }
      if (i % 2 === 0 && y - g > .4) { for (const s of [-1, 1]) strut(T, [mx + sx * s * 1.1, g - .2, mz + sz * s * 1.1], [mx + sx * s * .8, y - .1, mz + sz * s * .8], .26, WC.wood); T.box(mx, y - .2, mz, 2.4, .2, .26, WC.wood, { ry: ry + Math.PI / 2 }); if (y - g > 2.6) strut(T, [mx - sx * 1.1, g, mz - sz * 1.1], [mx + sx * 1.1, y - .2, mz + sz * 1.1], .14, WC.wood2); block(mx, mz, 1.5, 1.5, y - g); }
    }
    // the spout into the well
    Wt.box(Cx + 7.4, 2.2, Cz + 1, 1.2, 2.6, .6, WC.water, { flat: true }); T.box(Cx + 8.4, 2.4, Cz + 1, .16, 3, 1.6, WC.wood);
  }
  // ---- the spring on the hill's crown: a stone-ringed pool, a pump house, a grove
  { const x = SPRING.x, z = SPRING.z, y = gy(x, z);
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; S.box(x + Math.cos(a) * 14, y + .5, z + Math.sin(a) * 14, 3.5, 1.1, .8, i % 2 ? WC.stone : WC.stone2, { ry: -a + Math.PI / 2 }); }
    Wt.cyl(x, y + .62, z, 13.5, 13.5, .1, WC.water, { seg: 28 }); S.cyl(x, y + .12, z, 14.4, 14.4, .3, WC.stone2, { seg: 28 });
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + rr() * .1, d = 15.5 + rr() * 5; A.box(x + Math.cos(a) * d, y + .9, z + Math.sin(a) * d, .12, 1.2 + rr() * 1.4, .12, WC.reed, { rz: (rr() - .5) * .4, flat: true }); }
    dome(x - 24, z - 6, 4.2, 4.2, Math.PI / 2, WC.lime, WC.indigo);
    for (let i = 0; i < 10; i++) { const a = rr() * 6.283, d = 20 + rr() * 16; palm(x + Math.cos(a) * d, z + Math.sin(a) * d, 5.5 + rr() * 3); }
    boxes.push({ x0: x - 15, x1: x + 15, y0: y - 1, y1: y + 1.1, z0: z - 15, z1: z + 15 });
  }
  // ---- date palms: round the square, down the canal, beside the flume's foot
  for (const [dx, dz] of [[-14, -16], [14, -14], [-18, 12], [16, 18], [-44, 30], [-40, -22], [26, -48], [40, -14], [46, 22], [-12, 34], [30, 50], [-30, 54], [-44, -48], [8, -66], [-12, 70], [50, 44], [-60, 2], [-56, 30]]) palm(Cx + dx + (rr() - .5) * 3, Cz + dz + (rr() - .5) * 3);
  // ---- the north canal, to the weir at the tap
  { for (let k = 0; k < CANAL.length - 1; k++) {
      const [ax, az] = CANAL[k], [bx, bz] = CANAL[k + 1], n = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 9)), ry = Math.atan2(bx - ax, bz - az), len = Math.hypot(bx - ax, bz - az) / n + .4;
      for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = Math.max(0, gy(x, z)), sx = Math.cos(ry) * 1.2, sz = -Math.sin(ry) * 1.2;
        S.box(x + sx, y + .28, z + sz, .5, .7, len, WC.stone, { ry, flat: true }); S.box(x - sx, y + .28, z - sz, .5, .7, len, WC.stone2, { ry, flat: true }); Wt.box(x, y + .3, z, 1.9, .12, len, WC.water, { ry }); if (k > 0 && i % 5 === 2) palm(x + sx * 3.4, z + sz * 3.4, 5 + rr() * 2.5); }
    }
  }
  // ---- the weir at the tap, and what the outlaws have done to it
  { const x = SITES.tap.x, z = SITES.tap.z;
    S.box(x, .6, z, 6.4, 1.6, 2.4, WC.stone, { flat: true }); block(x, z, 6.6, 2.6, 1.7); for (const s of [-1, 1]) { S.box(x + s * 3.9, 1.1, z, 1.4, 2.5, 3, WC.stone2, { flat: true }); block(x + s * 3.9, z, 1.4, 3, 2.5); }
    T.box(x, 2.4, z - 1.4, 8.4, .2, .3, WC.wood); M.tor(x + 1.2, 2.2, z - 1.6, .6, .07, WC.iron, { rs: 5, seg: 14 }); T.box(x + 1.2, 1.6, z - 1.5, .1, 1.6, .1, WC.iron);
    // the illegal pipe, a hose to the tanker, a tent, a fire
    M.cyl(x - 4, .8, z - 4, .3, .3, 9, WC.iron, { rx: Math.PI / 2, ry: .2, seg: 8 }); for (let k = 0; k < 4; k++) M.tor(x - 4.4 + k * .15, .8, z - 6 + k * 2.4, .36, .06, WC.rust, { rx: 0, ry: Math.PI / 2, rs: 5, seg: 10 });
    M.cyl(x - 12, 1.9, z - 11, 1.7, 1.7, 7, WC.rust, { rz: Math.PI / 2, seg: 14 }); for (const s of [-1, 1]) for (const dx of [-2, 2]) M.cyl(x - 12 + dx, .8, z - 11 + s * 1.6, .8, .8, .5, 0x2c2422, { rx: Math.PI / 2, seg: 10 }); M.box(x - 12, 1, z - 11, 6, .4, 3.2, WC.iron); block(x - 12, z - 11, 7.2, 3.8, 3.6);
    for (const [dx, dz, c] of [[-20, 4, WC.red], [-17, -3, 0x2b2b35]]) { T.taper(x + dx, 1.2, z + dz, 4.2, 2.4, 3.8, .06, 1, c, { flat: true, ry: .3 }); block(x + dx, z + dz, 4, 3.6, 2.4); }
    T.cyl(x - 14, .2, z + 2, .9, 1, .35, 0x4a3a30, { seg: 10 }); L.sph(x - 14, .5, z + 2, .7, .5, .7, 0xff8a30, { glow: 2.6 }); lamps.push([x - 14, 1.4, z + 2, 0xff8a40]);
    crate(x - 16, z - 6, .9); crate(x - 15.2, z - 6.6, .7); barrel(x - 19, z - 8, WC.sage); barrel(x - 8, z - 4, WC.sage); barrel(x - 7.2, z - 3.4);
    T.cyl(x - 22, 3.2, z - 1, .05, .06, 6.4, WC.wood, { seg: 5 }); cloths.push(x - 22, 6.2, z - 1, .66, .16, .1, 0, x - 22 - 2.2, 6.0, z - 1, .66, .16, .1, 1, x - 22, 5.0, z - 1, .66, .16, .1, 0);
  }

  // ---- crop rows on the terraces and beside the village, as instance data
  { const r = mulberry(7311), cut = (x, z) => { for (const p of CANAL) if (Math.hypot(x - p[0], z - p[1]) < 14) return true; return false; };
    for (let x = Cx + 62; x < SPRING.x + 300 && fields.length < 3300; x += 3.1) for (let z = SPRING.z - 330; z < SPRING.z + 330 && fields.length < 3300; z += 3.7) {
      const px = x + (r() - .5) * 1.2, pz = z + (r() - .5) * 1.4, g = greenness(px, pz);
      if (inGreenReserve(px,pz,3) || g < .52 || Math.floor((px - Cx) / 3.1) % 3 === 2 || r() < .12) continue;
      if (Math.hypot(px - SPRING.x, pz - SPRING.z) < 24 || Math.abs(pz - flumeZ(px)) < 5 && px < FLUME.x0 && px > FLUME.x1 || roadDist(px, pz) < 5 || cut(px, pz)) continue;
      const h = gy(px, pz); if (Math.abs(gy(px + 1.6, pz) - h) > .3 || Math.abs(gy(px, pz + 1.6) - h) > .3) continue;
      const grain = noise(px / 50, pz / 50) > -.05, c = grain ? new THREE.Color(0xb0b24a).lerp(new THREE.Color(WC.wheat), r() * .8) : new THREE.Color(0x3f7a3a).lerp(new THREE.Color(0x5e9a40), r());
      fields.push({ x: px, y: h, z: pz, s: grain ? .85 + r() * .5 : .7 + r() * .5, sy: grain ? 1 : .55, yaw: r() * 6.283, c });
    }
  }
  return { S, M, T, L, A, Wt, cloths, signs, rotors, fields, rotorGeo: rotorGeo() };
}

// one rotor: twelve slatted blades and a hub, turning about x
function rotorGeo() {
  const K = new Kit();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; K.box(0, Math.cos(a) * 1.7, Math.sin(a) * 1.7, .06, 2.1, .62, i % 2 ? WC.iron : WC.cream, { rx: a, flat: true }); }
  K.tor(0, 0, 0, 2.3, .06, WC.iron, { ry: Math.PI / 2, rs: 4, seg: 24, flat: true }); K.cyl(0, 0, 0, .26, .26, .5, WC.rust, { rz: Math.PI / 2, seg: 8 });
  return K.litGeo();
}

// the crop bunch: three thin cones; colour comes from the instance
export function cropGeo() {
  const K = new Kit(), g = new THREE.ConeGeometry(.2, 1.2, 4, 1, true);
  for (const [x, z, s] of [[0, 0, 1], [.28, .12, .8], [-.2, .24, .9]]) K.add(g, 0xffffff, x, .6 * s, z, 1, s, 1, { flat: true });
  return K.litGeo();
}
