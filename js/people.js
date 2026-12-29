// Character rigs: lofted people with smoothed normals, one mesh per joint, procedural animation.
import { THREE, G, Kit, V3, clamp, lerp, damp, smooth } from './core.js';
import { indexStaticBatch } from './static-buffers.js';
import { createFigureBufferPool } from './figure-buffer-pool.js';

const PI = Math.PI, TAU = PI * 2;
const THIGH = 0.43, SHIN = 0.40, ANKLE = 0.085, HIP = 0.925, UPPER = 0.29, FORE = 0.31;

// ---------------------------------------------------------------- geometry
// Lofted tube. rings [y, rx, rz, cz=0, cx=0]; e<1 squares the cross-section; turn offsets the first vertex.
function loft(rings, n = 8, e = 1, caps = 3, turn = 0) {
  const R = rings[0][0] > rings[rings.length - 1][0] ? [...rings].reverse() : rings, v = [];
  const pw = t => Math.sign(t) * Math.pow(Math.abs(t), e);
  const P = R.map(([y, rx, rz, cz = 0, cx = 0]) => Array.from({ length: n }, (_, i) => { const a = (i + turn) / n * TAU; return [cx + pw(Math.sin(a)) * rx, y, cz + pw(Math.cos(a)) * rz]; }));
  for (let r = 0; r < P.length - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; v.push(...P[r][i], ...P[r][j], ...P[r + 1][j], ...P[r][i], ...P[r + 1][j], ...P[r + 1][i]); }
  const cap = (ring, [y, , , cz = 0, cx = 0], up) => { for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n]; v.push(cx, y, cz, ...(up ? a : b), ...(up ? b : a)); } };
  if (caps & 1) cap(P[0], R[0], false);
  if (caps & 2) cap(P[P.length - 1], R[R.length - 1], true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); return g;
}
const F = { flat: true };
const L = (k, c, rings, n, e, caps, turn, o = F) => k.add(loft(rings, n, e, caps, turn), c, 0, 0, 0, 1, 1, 1, o);
const B = (k, x, y, z, w, h, d, c, o) => k.box(x, y, z, w, h, d, c, { flat: true, ...o });
const CY = (k, x, y, z, rt, rb, h, c, seg = 6, o) => k.cyl(x, y, z, rt, rb, h, c, { seg, flat: true, ...o });
const GLOW = (k, x, y, z, w, h, d, c, f = 2) => k.box(x, y, z, w, h, d, c, { glow: f });
const shade = (c, f) => new THREE.Color(c).multiplyScalar(f).getHex();

// Detail level: 0 squad enemies, 1 named people, 2 the hero. A sixth ring entry is the lowest level that keeps that ring.
const lvl = lk => lk.hero ? 2 : lk.grunt ? 0 : 1;
const by = (lk, a, b, c) => [a, b, c][lvl(lk)];
const at = (lv, rings) => rings.filter(r => (r[5] || 0) <= lv);
function soup(k, c, v) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); k.add(g, c, 0, 0, 0, 1, 1, 1, F); }
// cross-section of a ring table at height y
function section(rings, y) {
  let i = 0; while (i < rings.length - 2 && rings[i + 1][0] < y) i++;
  const a = rings[i], b = rings[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
  return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3] || 0, b[3] || 0, t)];
}
// z of the front of a lofted surface at (x, y)
const front = (rings, e, x, y) => { const [rx, rz, cz] = section(rings, y); return cz + rz * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / rx), 2 / e)), e / 2); };
// A strip lying on a surface: path [[x,y]...], zf gives the surface depth, dir -1 faces backwards.
function ribbon(k, c, zf, path, wid, lift = 0.004, step = 0.07, dir = 1) {
  const P = [path[0]], v = [];
  for (let i = 1; i < path.length; i++) { const [ax, ay] = path[i - 1], [bx, by_] = path[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by_ - ay) / step)); for (let q = 1; q <= n; q++) P.push([lerp(ax, bx, q / n), lerp(ay, by_, q / n)]); }
  const edge = P.map(([x, y], i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * wid / 2, ny = dx / l * wid / 2;
    return [1, -1].map(s => [x + nx * s, y + ny * s, zf(x + nx * s, y + ny * s) + lift * dir]);
  });
  for (let i = 0; i < P.length - 1; i++) { const [a, b] = edge[i], [d, e] = edge[i + 1]; if (dir > 0) v.push(...a, ...b, ...e, ...a, ...e, ...d); else v.push(...a, ...e, ...b, ...a, ...d, ...e); }
  soup(k, c, v);
}
// flat oval facing yaw
function disc(k, c, x, y, z, rx, ry, n = 6, yaw = 0) {
  const v = [], cs = Math.cos(yaw), sn = Math.sin(yaw), at_ = i => { const a = i / n * TAU, u = Math.cos(a) * rx; return [x + u * cs, y + Math.sin(a) * ry, z - u * sn]; };
  for (let i = 1; i < n - 1; i++) v.push(...at_(0), ...at_(i), ...at_(i + 1));
  soup(k, c, v);
}
// Curved two-sided cloth panel around one side (s) of a limb, hanging from y0 to y1.
function panel(k, c, lining, trim, s, y0, y1, rx, rz, n) {
  const pt = (i, y, f) => { const a = lerp(-0.35, PI + 0.35, i / n), u = Math.sin(a), v = Math.cos(a); return [s * Math.sign(u) * Math.pow(Math.abs(u), 0.7) * rx * f, y, Math.sign(v) * Math.pow(Math.abs(v), 0.7) * rz * f]; };
  const band = (col, ya, fa, yb, fb, flip) => { const v = []; for (let i = 0; i < n; i++) { const a = pt(i, ya, fa), b = pt(i + 1, ya, fa), d = pt(i, yb, fb), e = pt(i + 1, yb, fb); if ((s > 0) !== flip) v.push(...d, ...e, ...b, ...d, ...b, ...a); else v.push(...d, ...b, ...e, ...d, ...a, ...b); } soup(k, col, v); };
  const yt = y1 + 0.028, ft = 1 + 0.12 * (y0 - yt) / (y0 - y1);
  band(c, y0, 0.98, yt, ft, false); band(lining, y0, 0.98, y1, 1.12, true); band(trim, yt, ft, y1, 1.12, false);
}
// Normals averaged across faces that meet at less than about 75 degrees, so curves shade round and boxes stay crisp.
function soften(g) {
  const p = g.attributes.position.array, nm = g.attributes.normal.array, nt = p.length / 9, face = new Float32Array(nt * 3), unit = new Float32Array(nt * 3), at_ = new Map(), keys = [];
  for (let t = 0; t < nt; t++) {
    const o = t * 9, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], b_ = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
    const x = ay * bz - az * b_, y = az * bx - ax * bz, z = ax * b_ - ay * bx, l = Math.hypot(x, y, z);
    face.set([x, y, z], t * 3); if (l > 1e-10) unit.set([x / l, y / l, z / l], t * 3);
    for (let i = 0; i < 3; i++) { const q = o + i * 3, key = Math.round(p[q] * 4000) + ',' + Math.round(p[q + 1] * 4000) + ',' + Math.round(p[q + 2] * 4000); let list = at_.get(key); if (!list) at_.set(key, list = []); list.push(t); keys.push(list); }
  }
  for (let v = 0; v < nt * 3; v++) {
    const t = (v / 3 | 0) * 3; let x = 0, y = 0, z = 0;
    for (const o of keys[v]) { const q = o * 3; if (unit[q] * unit[t] + unit[q + 1] * unit[t + 1] + unit[q + 2] * unit[t + 2] > 0.26) { x += face[q]; y += face[q + 1]; z += face[q + 2]; } }
    const l = Math.hypot(x, y, z);
    if (l > 1e-10) { nm[v * 3] = x / l; nm[v * 3 + 1] = y / l; nm[v * 3 + 2] = z / l; }
  }
  return g;
}

// ---------------------------------------------------------------- material and joints
// Characters only.
export const figureMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0.14 });
// a low-poly ball about a joint pivot, so limbs stay joined however they bend
const joint_ = (k, c, r, n, y = 0) => L(k, c, [[y - r, r * 0.4, r * 0.4], [y - r * 0.55, r * 0.9, r * 0.9], [y + r * 0.55, r * 0.9, r * 0.9], [y + r, r * 0.4, r * 0.4]], n, 1, 0, 0.5);
const ACCENTS = [0xc4562a, 0x2b6e73, 0xd9a441, 0x8f3038, 0x4f8a4c];
// One of three extra shapes in an accent colour, fixed by the look's own colours, so neighbours differ in outline
function accent(k, lk, w) {
  if (lk.hero || lk.trooper || lk.officer || lk.poncho !== undefined) return;
  const h = ((lk.coat >>> 3) ^ (lk.coat2 >>> 7) ^ (lk.coat >>> 13) ^ Math.round(lk.height * 100)) >>> 0, kind = h % 3, n = by(lk, 8, 10, 14);
  let c = lk.accent ?? ACCENTS[h % ACCENTS.length]; if (c === lk.coat) c = ACCENTS[(h + 2) % ACCENTS.length];
  if (kind === 0) L(k, c, [[0.548, 0.097, 0.085, -0.012], [0.628, 0.096, 0.088, -0.024]], n, 1, 0, 0.5); // high collar
  else if (kind === 1) L(k, c, [[0.462, 0.232 * w, 0.132, -0.004], [0.535, 0.19 * w, 0.108, -0.008], [0.586, 0.07, 0.064, -0.008]], n, 0.8, 0, 0.5); // short shoulder cape
  else { B(k, -0.15 * w, 0.03, 0.035, 0.07, 0.12, 0.11, shade(c, 0.85)); B(k, -0.15 * w, 0.085, 0.035, 0.078, 0.028, 0.12, c); ribbon(k, c, (x, y) => 0.1 + 0.018 * Math.sin(PI * y / 0.6), [[-0.14 * w, 0.08], [0.12 * w, 0.5]], 0.028, 0.014, 0.12); } // satchel and strap
}

// ---------------------------------------------------------------- heads (origin at neck base)
// skull and face rings; the sixth entry drops detail for simpler models
function skull(lk, lv) {
  const w = lk.species === 'finned' ? 1.13 : 1, j = lk.jaw ?? 1;
  return at(lv, [[0.064, 0.02 * j, 0.014, 0.067], [0.073, 0.037 * j, 0.034, 0.05, 0, 1], [0.089, 0.056 * j, 0.063, 0.022], [0.11, 0.067 * j, 0.078, 0.01, 0, 2], [0.132, 0.074 * j, 0.084, 0.005], [0.158, 0.081 * w, 0.088, 0.001, 0, 1],
    [0.184, 0.083 * w, 0.09, -0.001], [0.212, 0.084 * w, 0.095, -0.003, 0, 1], [0.24, 0.079 * w, 0.092, -0.007], [0.264, 0.064 * w, 0.076, -0.01, 0, 2], [0.282, 0.042, 0.052, -0.01], [0.293, 0.014, 0.018, -0.01, 0, 1]]);
}
// A cap of hair over the skull, down to a hairline that sits high at the face and low at the nape.
function shell(k, c, rings, n, rows, lift, low = 0, turn = 0) {
  const top = 0.294, col = i => {
    const a = (i + turn) / n * TAU, f = Math.cos(a), y0 = (f > 0 ? lerp(0.19, 0.245, Math.pow(f, 0.6)) : lerp(0.19, 0.115, Math.pow(-f, 0.7))) - low * clamp(0.6 - f, 0, 1);
    return Array.from({ length: rows }, (_, r) => {
      const t = r / rows, y = lerp(y0, top, Math.sin(t * PI / 2)), [rx, rz, cz] = section(rings, y), o = typeof lift === 'function' ? lift(a, t) : lift;
      const pw = v => Math.sign(v) * Math.pow(Math.abs(v), 0.9);
      return [pw(Math.sin(a)) * (rx + o), y + o * t, cz + pw(f) * (rz + o)];
    });
  };
  const P = Array.from({ length: n }, (_, i) => col(i)), apex = [0, top + (typeof lift === 'function' ? lift(0, 1) : lift), -0.012], v = [];
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n];
    for (let r = 0; r < rows - 1; r++) v.push(...a[r], ...b[r], ...b[r + 1], ...a[r], ...b[r + 1], ...a[r + 1]);
    v.push(...a[rows - 1], ...b[rows - 1], ...apex);
  }
  soup(k, c, v);
}
// a lock of hair: a flattened, pointed sweep through three points
function lock(k, c, a, b, d, w, t, n = 6) {
  const m = q => [(a[q] + b[q]) / 2, (b[q] + d[q]) / 2], P = [a, [m(0)[0], m(1)[0], m(2)[0]], b, [m(0)[1], m(1)[1], m(2)[1]], d], S = [0.55, 1, 0.92, 0.6, 0.04], v = [];
  const R = P.map((p, r) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU; return [p[0] + Math.sin(q) * w * S[r], p[1] + Math.cos(q) * t * S[r], p[2] + Math.sin(q) * w * 0.3 * S[r]]; }));
  for (let r = 0; r < R.length - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; v.push(...R[r][i], ...R[r + 1][j], ...R[r][j], ...R[r][i], ...R[r + 1][i], ...R[r + 1][j]); }
  // wind outwards whichever way the sweep runs
  const ax = d[0] - a[0], ay = d[1] - a[1], az = d[2] - a[2], e1 = V3(...R[2][0]).sub(V3(...P[2])), e2 = V3(...R[2][1]).sub(V3(...R[2][0]));
  if (e1.cross(e2).dot(V3(ax, ay, az)) > 0) for (let i = 0; i < v.length; i += 9) for (let q = 0; q < 3; q++) { const x = v[i + 3 + q]; v[i + 3 + q] = v[i + 6 + q]; v[i + 6 + q] = x; }
  soup(k, c, v);
}
function hair(k, lk, lo) {
  const h = lk.hair, s = lk.hairStyle ?? 0, lv = lo ? 0 : lvl(lk);
  if (s < 0) return;
  const rings = skull(lk, lo ? 0 : 2), n = lo ? 8 : lk.worldDetail === 2 ? 26 : lk.worldDetail === 1 ? 22 : by(lk, 10, 13, 18);
  if (lo) { shell(k, h, rings, n, 2, 0.011, 0, 0.5); if (s === 3) B(k, 0, 0.11, -0.085, 0.17, 0.16, 0.05, h); if (s === 2) B(k, 0, 0.25, -0.11, 0.07, 0.07, 0.06, h); return; }
  const lift = s === 1 ? (a, t) => 0.01 + 0.022 * Math.sin(PI * Math.min(1, t * 0.9)) * clamp(0.6 + Math.cos(a), 0, 1.3) : s === 0 ? (a, t) => 0.006 + 0.006 * t : 0.009;
  shell(k, h, rings, n, lk.worldDetail === 2 ? 6 : by(lk, 3, 3, 5), lift, s === 3 ? 0.04 : 0);
  if (s === 1) { // swept, messy top
    const m = lk.worldDetail === 2 ? 7 : lv === 2 ? 6 : 4, hi = shade(h, 1.25);
    lock(k, h, [-0.06, 0.255, 0.078], [-0.018, 0.29, 0.088], [0.066, 0.272, 0.088], 0.022, 0.012, m);
    lock(k, hi, [-0.05, 0.284, 0.035], [0.0, 0.312, 0.052], [0.072, 0.29, 0.056], 0.026, 0.012, m);
    lock(k, h, [-0.035, 0.298, -0.018], [0.022, 0.316, -0.004], [0.08, 0.282, 0.012], 0.025, 0.011, m);
    lock(k, h, [-0.02, 0.286, 0.066], [-0.062, 0.282, 0.062], [-0.086, 0.228, 0.048], 0.018, 0.01, m);
    lock(k, h, [0.03, 0.296, -0.035], [0.0, 0.305, -0.078], [-0.028, 0.265, -0.115], 0.028, 0.011, m);
    lock(k, h, [-0.042, 0.288, -0.02], [-0.07, 0.274, -0.058], [-0.078, 0.222, -0.093], 0.024, 0.01, m);
    lock(k, h, [0.046, 0.276, -0.048], [0.072, 0.25, -0.072], [0.074, 0.188, -0.078], 0.022, 0.01, m);
  } else if (s === 2) { L(k, h, [[0.205, 0.022, 0.022, -0.102], [0.225, 0.043, 0.043, -0.112], [0.252, 0.051, 0.051, -0.117], [0.28, 0.04, 0.04, -0.112], [0.298, 0.014, 0.014, -0.106]], by(lk, 7, 9, 12)); lock(k, h, [-0.05, 0.258, 0.07], [0.012, 0.284, 0.085], [0.072, 0.252, 0.072], 0.028, 0.012); }
  else if (s === 3) {
    L(k, h, [[0.012, 0.05, 0.012, -0.092], [0.035, 0.092, 0.026, -0.084], [0.1, 0.108, 0.042, -0.072], [0.16, 0.103, 0.05, -0.06], [0.21, 0.09, 0.048, -0.05]], by(lk, 8, 10, 14), 0.7);
    for (const x of [-1, 1]) lock(k, h, [x * 0.078, 0.25, 0.04], [x * 0.098, 0.17, 0.03], [x * 0.082, 0.062, 0.022], 0.018, 0.028);
    lock(k, h, [0.06, 0.27, 0.06], [-0.005, 0.282, 0.092], [-0.085, 0.23, 0.066], 0.03, 0.012);
  } else if (s === 4) { L(k, h, [[0.035, 0.008, 0.008, -0.128], [0.08, 0.028, 0.026, -0.136], [0.14, 0.035, 0.032, -0.136], [0.2, 0.028, 0.028, -0.118], [0.232, 0.018, 0.018, -0.095]], by(lk, 6, 8, 10)); CY(k, 0, 0.228, -0.102, 0.027, 0.027, 0.022, lk.coat2, 8, { rx: 0.9 }); lock(k, h, [-0.06, 0.262, 0.062], [0, 0.286, 0.082], [0.07, 0.256, 0.066], 0.022, 0.01); }
  else lock(k, h, [-0.052, 0.262, 0.064], [0.008, 0.284, 0.086], [0.068, 0.262, 0.07], 0.022, 0.01);
}

function hat(k, lk) {
  const c = lk.hatColor ?? lk.coat2;
  if (lk.hat === 'hood') {
    L(k, c, [[0.04, 0.12, 0.085, -0.04], [0.13, 0.115, 0.09, -0.05], [0.23, 0.108, 0.094, -0.035], [0.305, 0.07, 0.08, -0.03], [0.33, 0.012, 0.02, -0.04]], 9, 1, 0);
    for (const s of [-1, 1]) B(k, s * 0.098, 0.18, 0.045, 0.028, 0.18, 0.05, c, { rz: s * 0.08 });
    B(k, 0, 0.28, 0.06, 0.15, 0.035, 0.06, c, { rx: 0.3 });
  } else if (lk.hat === 'cap') { L(k, c, [[0.232, 0.095, 0.108, -0.004], [0.264, 0.096, 0.108, -0.007], [0.29, 0.082, 0.092, -0.012], [0.31, 0.05, 0.06, -0.02], [0.318, 0.015, 0.02, -0.022]], 12, 1, 2); B(k, 0, 0.236, 0.11, 0.11, 0.012, 0.06, shade(c, 0.7), { rx: 0.18 }); }
  else if (lk.hat === 'goggles') { L(k, 0x24262e, [[0.232, 0.092, 0.107, -0.004], [0.258, 0.09, 0.103, -0.006]], 10, 1, 0); for (const x of [-0.033, 0.033]) { CY(k, x, 0.247, 0.102, 0.026, 0.026, 0.018, 0x7d8590, 7, { rx: PI / 2 }); CY(k, x, 0.247, 0.112, 0.018, 0.018, 0.006, lk.lens ?? 0x2b6e73, 7, { rx: PI / 2 }); } }
  else if (lk.hat === 'band') { L(k, c, [[0.214, 0.092, 0.108, -0.004], [0.25, 0.092, 0.106, -0.008], [0.29, 0.06, 0.072, -0.012], [0.302, 0.02, 0.02, -0.012]], 10, 1, 2); B(k, 0.04, 0.2, -0.115, 0.03, 0.09, 0.02, c, { rz: 0.35 }); }
  else if (lk.hat === 'brim') { CY(k, 0, 0.245, -0.005, 0.17, 0.175, 0.012, c, 12); L(k, c, [[0.248, 0.096, 0.11, -0.005], [0.31, 0.078, 0.09, -0.008], [0.318, 0.04, 0.05, -0.008]], 10, 1, 2); CY(k, 0, 0.262, -0.006, 0.101, 0.103, 0.022, shade(c, 0.6), 10); }
}

function face(k, lk, lo) {
  const sk = lk.skin, sp = lk.species || 'human', finned = sp === 'finned', lv = lo ? 0 : lvl(lk), e = 0.9, rings = skull(lk, lo ? 0 : lv);
  L(k, shade(sk, 0.86), [[-0.03, 0.056, 0.052, -0.008], [0.02, 0.045, 0.045, -0.007], [0.105, 0.043, 0.044, -0.004]].filter((_, i) => !lo && lvl(lk) || i !== 1), lo ? 5 : by(lk, 6, 8, 12), 1, 0);
  L(k, sk, rings, lo ? 8 : lk.worldDetail === 2 ? 28 : lk.worldDetail === 1 ? 22 : by(lk, 8, 11, 18), e, 3, 0);
  const ex = finned ? 0.056 : 0.032, ry = finned ? 0.45 : 0, ez = front(rings, e, ex, 0.172) + 0.0025;
  for (const s of [-1, 1]) {
    if (lo) { disc(k, 0x17151a, s * ex, 0.172, ez + 0.002, 0.016, 0.009, 4, s * ry); continue; }
    const n = lk.worldDetail === 2 ? 14 : lk.worldDetail === 1 ? 12 : by(lk, 6, 7, 10);
    disc(k, finned ? 0xd9a441 : 0xe4ded2, s * ex, 0.171, ez, 0.0152, 0.0078, n, s * ry);
    disc(k, 0x1b1512, s * (ex - 0.001) + Math.sin(s * ry) * 0.0015, 0.171, ez + 0.0014, 0.007, 0.0076, n, s * ry);
    const brow = sp === 'human' ? shade(lk.hair, 0.6) : shade(sk, 0.5), t = lk.stern ? 0.0055 : 0.0015;
    ribbon(k, brow, (x, y) => front(rings, e, x, y), [[s * (ex - 0.017), 0.19 - t], [s * ex, 0.195], [s * (ex + 0.022), 0.19 + t]], 0.012, 0.007, 0.03);
    if (lv) ribbon(k, shade(sk, 0.72), (x, y) => front(rings, e, x, y), [[s * (ex - 0.014), 0.178], [s * ex, 0.1805], [s * (ex + 0.015), 0.177]], 0.004, 0.0035, 0.03);
    if (lk.worldDetail === 2) {
      // Small shaped lower lid and cheek ridge stay on the original face
      // surface and preserve its eye spacing and expression.
      ribbon(k, shade(sk, .83), (x,y)=>front(rings,e,x,y), [[s*(ex-.014),.164],[s*ex,.162],[s*(ex+.015),.167]], .0035,.003,.008);
      ribbon(k, shade(sk,1.045), (x,y)=>front(rings,e,x,y), [[s*.029,.145],[s*.049,.149],[s*.063,.153]], .013,.002,.009);
    }
    if (sp === 'human') L(k, shade(sk, 0.9), [[0.14, 0.006, 0.008, -0.004, s * 0.082], [0.155, 0.01, 0.014, -0.008, s * 0.085], [0.178, 0.011, 0.017, -0.01, s * 0.087], [0.192, 0.006, 0.01, -0.012, s * 0.085]], by(lk, 4, 6, 8));
  }
  if (lo) { // crowd heads: one brow bar and a nose wedge
    B(k, 0, 0.192, ez - 0.002, ex * 2 + 0.034, 0.011, 0.012, shade(sk, 0.55)); B(k, 0, 0.148, 0.09, 0.018, 0.045, 0.022, shade(sk, 0.93), { rx: -0.25 }); return;
  }
  L(k, shade(sk, 0.97), [[0.126, 0.012, 0.008, 0.083], [0.134, 0.017, 0.016, 0.086], [0.145, 0.009, 0.017, 0.087], [0.178, 0.0055, 0.008, 0.085], [0.19, 0.003, 0.004, 0.084]], by(lk, 5, 6, 10), 1, 1);
  ribbon(k, shade(sk, 0.55), (x, y) => front(rings, e, x, y), [[-0.02, 0.109], [0, 0.106], [0.02, 0.109]], 0.0055, 0.003, 0.02);
  if (lv) ribbon(k, shade(sk, 0.82), (x, y) => front(rings, e, x, y), [[-0.013, 0.099], [0, 0.0975], [0.013, 0.099]], 0.006, 0.0025, 0.02);
  if (lk.beard) L(k, lk.hair, [[0.048, 0.016, 0.012, 0.064], [0.062, 0.044, 0.036, 0.051], [0.082, 0.064, 0.069, 0.024], [0.1, 0.072, 0.083, 0.008], [0.116, 0.069, 0.074, -0.004]], by(lk, 8, 10, 14), 0.9, 1);
  if (lk.lens !== undefined && lk.hat !== 'goggles') { B(k, 0.034, 0.174, 0.1, 0.046, 0.036, 0.012, 0x3a3128); GLOW(k, 0.034, 0.174, 0.108, 0.03, 0.02, 0.006, lk.lens, 1.6); B(k, 0.075, 0.176, 0.062, 0.02, 0.014, 0.075, 0x3a3128, { ry: 0.45 }); }
}

// double-sided triangle and thin strut, for membranes
function tri(k, c, a, b, d) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...d, ...a, ...d, ...b]), 3)); k.add(g, c, 0, 0, 0, 1, 1, 1, F); }
function rod(k, c, a, b, t) { const d = V3(...b).sub(V3(...a)), len = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); CY(k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, t * 0.4, t, len, c, 3, { rx: e.x, ry: e.y, rz: e.z }); }

function species(k, lk, lo) {
  const sp = lk.species, sk = lk.skin, bone = lk.bone ?? 0xd8cbb0;
  if (sp === 'horned') {
    for (const s of [-1, 1]) {
      CY(k, s * 0.046, 0.276, 0.048, 0.016, 0.027, 0.075, bone, 5, { rx: -1.15, rz: -s * 0.15 });
      CY(k, s * 0.058, 0.302, -0.028, 0.002, 0.017, 0.11, shade(bone, 0.82), 5, { rx: -1.62, rz: -s * 0.15 });
      if (!lo) CY(k, s * 0.089, 0.222, -0.012, 0.002, 0.018, 0.095, bone, 4, { rx: -1.5, rz: -s * 0.12 });
    }
    if (!lo) B(k, 0, 0.214, 0.092, 0.11, 0.016, 0.016, shade(sk, 0.82));
  } else if (sp === 'crested') {
    if (lk.crest === 'ridge') {
      L(k, bone, [[0.218, .056, .111, -.003], [.271, .042, .092, -.025, -.008], [.308, .026, .06, -.05, -.017], [.337, .004, .019, -.091, -.023]], 8, 1, 2);
      // Off-centre secondary ridges read in profile without a new species.
      B(k, .043, .272, -.025, .025, .051, .103, shade(bone, .79), { rx: -.34, ry: .1 });
      B(k, -.059, .284, -.019, .022, .062, .104, shade(bone, .93), { rx: -.38, ry: -.2 });
    } else L(k, bone, [[0.2, 0.02, 0.135, -0.022], [0.3, 0.018, 0.1, -0.026], [0.385, 0.012, 0.07, -0.062], [0.465, 0.003, 0.016, -0.125]], 6, 1, 2);
    if (!lo && lk.crest !== 'ridge') { B(k, 0, 0.224, 0.094, 0.022, 0.055, 0.012, shade(bone, 0.9), { rx: -0.2 }); for (const s of [-1, 1]) B(k, s * 0.063, 0.138, 0.062, 0.012, 0.012, 0.04, shade(sk, 0.7), { ry: s * 0.6, rx: -0.4 }); }
  } else if (sp === 'finned') {
    const c = lk.fin ?? shade(sk, 0.75);
    for (const s of [-1, 1]) {
      const O = [[0.205, -0.005], [0.27, -0.085], [0.21, -0.078], [0.175, -0.122], [0.145, -0.075], [0.09, -0.095], [0.12, -0.005]].map(([y, z], i) => [s * (i % 6 ? 0.135 : 0.078), y, z]);
      for (let i = 1; i < O.length - 1; i++) tri(k, i % 2 ? c : shade(c, 0.82), O[0], O[i], O[i + 1]);
      if (!lo) for (const i of [1, 3, 5]) { const [x, y, z] = O[i]; rod(k, shade(c, 0.6), O[0], [x, y, z], 0.007); }
    }
    if (!lo) for (let i = 0; i < 3; i++) B(k, 0, 0.29 - i * 0.012, -0.02 - i * 0.033, 0.012, 0.03, 0.028, shade(sk, 0.7), { rx: -0.4 - i * 0.25 });
  }
}

function lantern(k, lk, lo) {
  const m = lk.skin, d = shade(m, 0.45), g = lk.glow ?? 0xffb45a;
  CY(k, 0, 0.04, 0, 0.028, 0.038, 0.1, d, 6);
  CY(k, 0, 0.098, 0, 0.09, 0.055, 0.035, m, 6);
  if (lo) CY(k, 0, 0.18, 0, 0.055, 0.055, 0.13, g, 6); else { CY(k, 0, 0.18, 0, 0.043, 0.043, 0.13, g, 6, { glow: 1.5 }); for (const y of [0.155, 0.205]) CY(k, 0, y, 0, 0.049, 0.049, 0.009, d, 6); }
  for (let i = 0; i < (lo ? 3 : 6); i++) { const a = i / (lo ? 3 : 6) * TAU + PI / 6; B(k, Math.sin(a) * 0.078, 0.18, Math.cos(a) * 0.078, 0.013, 0.14, 0.013, m, { ry: a }); }
  CY(k, 0, 0.262, 0, 0.092, 0.092, 0.025, m, 6); CY(k, 0, 0.292, 0, 0.03, 0.078, 0.04, d, 6);
  if (!lo) k.tor(0, 0.315, 0, 0.032, 0.007, m, { rs: 4, seg: 8, arc: PI, flat: true });
}

function helmet(k) {
  const c = 0x2a2a34, t = 0x3c3a48;
  CY(k, 0, 0.04, 0, 0.055, 0.07, 0.1, 0x1c1c23, 8);
  L(k, c, [[0.062, 0.07, 0.08, 0.012], [0.12, 0.098, 0.105, 0.002], [0.26, 0.104, 0.108, -0.002], [0.306, 0.097, 0.101, -0.008], [0.332, 0.072, 0.076, -0.013], [0.345, 0.03, 0.034, -0.015]], 8, 0.7, 3, 0.5);
  B(k, 0, 0.19, 0.102, 0.135, 0.215, 0.018, t); B(k, 0, 0.19, 0.111, 0.034, 0.17, 0.006, 0x121117);
  GLOW(k, 0, 0.19, 0.115, 0.013, 0.145, 0.004, 0xa06bff, 2.4);
  B(k, 0, 0.318, -0.01, 0.028, 0.035, 0.18, t); B(k, 0, 0.1, -0.085, 0.17, 0.05, 0.05, t, { rx: 0.25 });
  for (const s of [-1, 1]) B(k, s * 0.106, 0.17, -0.005, 0.018, 0.085, 0.07, t);
}

function headGeo(k, lk, lo) {
  if (lk.species === 'automaton') return lantern(k, lk, lo);
  if (lk.trooper) return helmet(k);
  face(k, lk, lo);
  if (lk.species === 'human' || !lk.species) { if (lk.hat !== 'hood') hair(k, lk, lo); else if (!lo) B(k, 0, 0.258, 0.068, 0.11, 0.03, 0.035, lk.hair, { rx: 0.3 }); }
  else if (lk.species === 'finned' && lk.hairStyle >= 2 && !lo) hair(k, lk, lo);
  species(k, lk, lo);
  if (lk.hat && !lo) hat(k, lk);
}

// ---------------------------------------------------------------- body
const metal = lk => lk.species === 'automaton';

function torsoGeo(k, lk) {
  const w = lk.build ?? 1, c = lk.coat, c2 = lk.coat2, dk = shade(c, 0.62), lv = lvl(lk), n = by(lk, 8, 10, 18);
  if (metal(lk)) {
    L(k, shade(lk.skin, 0.45), [[0.0, 0.085, 0.07], [0.17, 0.065, 0.055]], 8);
    for (const y of [0.05, 0.11]) CY(k, 0, y, 0, 0.09, 0.09, 0.022, lk.skin, 12);
    L(k, c, [[0.17, 0.11 * w, 0.085], [0.21, 0.142 * w, 0.102], [0.3, 0.165 * w, 0.11], [0.46, 0.17 * w, 0.11], [0.515, 0.145 * w, 0.098], [0.54, 0.1, 0.075]], 12, 0.7);
    B(k, 0, 0.38, 0.108, 0.13, 0.15, 0.015, c2); GLOW(k, 0, 0.41, 0.119, 0.05, 0.018, 0.006, lk.glow ?? 0xffb45a, 1.6);
    for (let i = 0; i < 3; i++) B(k, 0, 0.355 - i * 0.022, 0.119, 0.085, 0.008, 0.006, 0x24262e);
    CY(k, 0, 0.56, 0, 0.045, 0.06, 0.05, lk.skin, 10); B(k, 0, 0.36, -0.12, 0.17, 0.2, 0.04, shade(c, 0.75));
    return;
  }
  const rings = at(lv, [[0.0, 0.14 * w, 0.094 * w], [0.06, 0.131 * w, 0.089 * w, 0, 0, 2], [0.12, 0.119 * w, 0.084 * w], [0.2, 0.135 * w, 0.095 * w, 0.002, 0, 1], [0.29, 0.161 * w, 0.109 * w, 0.006], [0.36, 0.175 * w, 0.112, 0.007, 0, 1],
    [0.42, 0.183 * w, 0.112, 0.006], [0.47, 0.194 * w, 0.106, 0.001, 0, 2], [0.508, 0.184 * w, 0.094, -0.004], [0.536, 0.148 * w, 0.082, -0.006, 0, 1], [0.558, 0.098, 0.07, -0.006], [0.588, 0.056, 0.052, -0.006]]);
  L(k, c, rings, n, 0.75, 3, 0.5);
  const fz = y => (y < 0.12 ? 0.09 : y < 0.29 ? lerp(0.09, 0.12, (y - 0.12) / 0.17) : 0.122) * (y < 0.3 ? w : 1) - 0.004;
  const zf = (x, y) => front(rings, 0.75, x, y), zb = (x, y) => { const [, , cz] = section(rings, y); return 2 * cz - zf(x, y); };
  const strip = (col, path, wid, lift) => ribbon(k, col, zf, path, wid, lift, by(lk, 0.1, 0.075, 0.05));
  if (lk.trooper) {
    L(k, 0x3a3947, [[0.262, 0.135 * w, 0.108, 0.014], [0.285, 0.155 * w, 0.121, 0.014], [0.36, 0.182 * w, 0.132, 0.012], [0.49, 0.168 * w, 0.112, 0.004]], 8, 0.6, 3, 0.5);
    for (let i = 0; i < 3; i++) B(k, 0, 0.215 - i * 0.055, fz(0.2) + 0.002, 0.19 - i * 0.012, 0.045, 0.02, 0x33323f);
    B(k, 0, 0.4, 0.143, 0.012, 0.14, 0.008, 0x8f8aa0); B(k, -0.085, 0.43, 0.138, 0.05, 0.02, 0.01, 0x6c4aa8);
    L(k, 0x22222b, [[0.52, 0.11, 0.09, -0.004], [0.6, 0.082, 0.078, -0.008]], 9, 0.9, 0);
    B(k, 0, 0.33, -0.135, 0.22, 0.24, 0.07, 0x26262f); for (const x of [-0.06, 0.06]) CY(k, x, 0.36, -0.175, 0.028, 0.028, 0.17, 0x44424f, 7);
    return;
  }
  // shirt, zip and lapels, lying on the chest
  strip(c2, [[0, 0.345], [0, 0.55]], 0.066, 0.004);
  for (const s of [-1, 1]) strip(dk, [[s * 0.012, 0.335], [s * 0.052, 0.45], [s * 0.058, 0.548]], 0.034, 0.008);
  strip(dk, [[0, 0.055], [0, 0.34]], 0.013, 0.004);
  if (lv === 2) { // seams, pocket flap and a stitched yoke
    for (const s of [-1, 1]) strip(shade(c, 0.78), [[s * 0.098 * w, 0.07], [s * 0.105 * w, 0.25], [s * 0.13 * w, 0.38], [s * 0.145, 0.47]], 0.008, 0.003);
    ribbon(k, shade(c, 0.72), zb, [[-0.15, 0.47], [0, 0.45], [0.15, 0.47]], 0.012, 0.004, 0.05, -1);
  }
  L(k, lk.collar ?? dk, [[0.535, 0.094, 0.082, -0.008], [0.566, 0.078, 0.073, -0.012], [0.597, 0.068, 0.066, -0.016]], by(lk, 8, 10, 16), 1, 0);
  if (lk.hero) {
    for (const s of [-1, 1]) strip(0xece3cc, [[s * 0.03, 0.548], [s * 0.055, 0.522], [s * 0.074, 0.5]], 0.024, 0.02);
    strip(shade(c, 0.76), [[-0.125, 0.37], [-0.062, 0.37]], 0.048, 0.006);
    strip(0xd9a441, [[-0.122, 0.395], [-0.064, 0.395]], 0.007, 0.009);
  }
  accent(k, lk, w);
  if (lk.scarf !== undefined) {
    const s = lk.scarf;
    L(k, s, [[0.522, 0.09, 0.082, 0.004], [0.54, 0.1, 0.09, 0.004], [0.562, 0.085, 0.082, 0.002], [0.578, 0.082, 0.083, 0], [0.6, 0.058, 0.058, -0.006]], by(lk, 8, 10, 16), 1, 0);
    strip(s, [[0.04, 0.545], [0.052, 0.47], [0.068, 0.37]], 0.05, 0.014); strip(shade(s, 0.82), [[0.014, 0.548], [0.022, 0.47], [0.028, 0.415]], 0.034, 0.011);
  }
  if (lk.sash !== undefined) strip(lk.sash, [[-0.135, 0.13], [0.0, 0.31], [0.14, 0.5]], 0.052, 0.012);
  if (lk.officer) for (const s of [-1, 1]) { L(k, 0x8f8aa0, [[0.522, 0.03, 0.026, -0.005, s * 0.125], [0.54, 0.048, 0.04, -0.005, s * 0.135], [0.556, 0.03, 0.028, -0.005, s * 0.128]], 8, 0.7); for (let i = 0; i < 3; i++) disc(k, 0xb9b4c8, s * 0.045, 0.36 - i * 0.07, zf(s * 0.045, 0.36 - i * 0.07) + 0.008, 0.011, 0.011, 8); }
  if (lk.vest !== undefined) for (const s of [-1, 1]) strip(lk.vest, [[s * 0.082 * w, 0.14], [s * 0.098 * w, 0.32], [s * 0.094 * w, 0.49]], 0.085 * w, 0.01);
  if (lk.apron !== undefined) { strip(lk.apron, [[0, 0.05], [0, 0.41]], 0.2 * w, 0.014); for (const s of [-1, 1]) strip(shade(lk.apron, 0.7), [[s * 0.07, 0.39], [s * 0.066, 0.56]], 0.022, 0.012); strip(shade(lk.apron, 0.8), [[-0.055, 0.17], [0.055, 0.17]], 0.07, 0.019); }
  if (lk.poncho !== undefined) {
    const p = lk.poncho, m = by(lk, 10, 13, 16);
    L(k, p, [[0.19, 0.25, 0.155], [0.28, 0.26, 0.152], [0.36, 0.262, 0.145], [0.45, 0.246, 0.125, -0.002], [0.505, 0.222, 0.108, -0.004], [0.548, 0.16, 0.09, -0.006], [0.59, 0.078, 0.072, -0.008]], m, 0.8, 0);
    L(k, shade(p, 0.55), [[0.165, 0.253, 0.157], [0.195, 0.254, 0.159]], m, 0.8, 0);
    B(k, 0.11, 0.33, 0.148, 0.08, 0.075, 0.012, 0xc4562a, { rz: 0.15, rx: -0.06 }); B(k, -0.09, 0.25, 0.156, 0.065, 0.055, 0.012, 0xb59a78, { rz: -0.2 }); B(k, -0.03, 0.42, -0.14, 0.11, 0.08, 0.012, 0x6b1f24, { rz: 0.1, rx: 0.08 });
  }
  if (lk.pack) {
    const pc = lk.hero ? 0x4a4e58 : shade(c2, 0.8), m = by(lk, 6, 8, 12);
    L(k, pc, [[0.17, 0.085, 0.04, -0.15], [0.195, 0.105, 0.056, -0.155], [0.25, 0.116, 0.064, -0.158], [0.44, 0.11, 0.06, -0.153], [0.485, 0.093, 0.048, -0.146], [0.503, 0.06, 0.028, -0.138]], m, 0.65, 3, 0.5);
    for (const s of [-1, 1]) {
      strip(0x2e2a28, [[s * 0.1, 0.3], [s * 0.094, 0.45], [s * 0.086, 0.54]], 0.027, 0.02);
      if (lk.hero) { L(k, 0x7d8590, [[0.198, 0.031, 0.031, -0.215, s * 0.085], [0.215, 0.039, 0.039, -0.215, s * 0.085], [0.385, 0.039, 0.039, -0.215, s * 0.085], [0.408, 0.028, 0.028, -0.215, s * 0.085], [0.418, 0.008, 0.008, -0.215, s * 0.085]], 12); CY(k, s * 0.085, 0.17, -0.215, 0.028, 0.043, 0.06, 0x24262e, 12); for (const y of [0.245, 0.355]) CY(k, s * 0.085, y, -0.215, 0.0405, 0.0405, 0.012, 0x2b6e73, 12); GLOW(k, s * 0.085, 0.137, -0.215, 0.035, 0.008, 0.035, 0x59d8ff, 1.3); }
    }
    B(k, 0, 0.41, -0.222, 0.07, 0.06, 0.02, lk.hero ? 0x2b6e73 : 0x24262e);
  }
}

// Player-only garment construction authored onto the existing static torso
// template. Medium gains the visible layered service housing and straps;
// High adds its recessed grille, retained cylinder saddles and shaped
// stitched garment panels. These are parts of the established suit/pack,
// not additional equipment items or independent draw submissions.
function worldHeroTorso(k, lk) {
  const q=lk.worldDetail,w=lk.build??1,c=lk.coat;
  if(!q)return;
  const tape=shade(c,.73), welt=shade(c,1.16);
  // Original panel path on the garment's side and back, bounded below
  // shoulder articulation. The loft table matches the existing torso.
  const rings=[[.0,.14*w,.094*w],[.06,.131*w,.089*w],[.12,.119*w,.084*w],[.2,.135*w,.095*w,.002],[.29,.161*w,.109*w,.006],[.36,.175*w,.112,.007],[.42,.183*w,.112,.006],[.47,.194*w,.106,.001],[.508,.184*w,.094,-.004],[.536,.148*w,.082,-.006],[.558,.098,.07,-.006],[.588,.056,.052,-.006]];
  const f=(x,y)=>front(rings,.75,x,y),b=(x,y)=>2*section(rings,y)[2]-f(x,y);
  for(const sign of [-1,1]){
    const x=sign*.135*w;
    ribbon(k,tape,b,[[x*.80,.12],[x,.24],[x*1.06,.36],[x,.47]],.023,.008,.045,-1);
    if(q===2){
      ribbon(k,welt,b,[[x*.85,.13],[x*1.06,.24],[x*1.13,.36],[x*1.07,.46]],.008,.009,.035,-1);
      ribbon(k,tape,f,[[sign*.10*w,.15],[sign*.138*w,.26],[sign*.146*w,.33]],.025,.008,.035);
      ribbon(k,welt,f,[[sign*.104*w,.16],[sign*.141*w,.265],[sign*.148*w,.32]],.007,.010,.03);
    }
  }
  if(!lk.pack)return;
  // Compact backplate within the existing pack and cylinder envelope.
  // The old teal upper housing remains in place and reads as the latch.
  B(k,0,.306,-.219,.091,.144,.020,0x222b32);
  B(k,0,.304,-.232,.077,.122,.010,0x627078);
  B(k,0,.363,-.239,.069,.015,.009,0x2b6e73);
  for(const sign of [-1,1]){
    B(k,sign*.041,.306,-.235,.013,.136,.012,0x8a9298);
    if(q===2){
      // Split collars follow the existing cylindrical form, no additional
      // functional item or effect. The original widest pack radius stays.
      L(k,0x505b60,[[.292,.038,.038,-.215,sign*.085],[.301,.040,.040,-.215,sign*.085],[.311,.038,.038,-.215,sign*.085]],12,1,0,.5);
    }
  }
  if(q===2){
    B(k,0,.306,-.239,.057,.075,.006,0x1b252b);
    for(let i=0;i<5;i++)B(k,0,.278+i*.014,-.244,.049,.006,.006,0x7d8590);
    for(const sign of [-1,1]){
      B(k,sign*.025,.248,-.237,.014,.018,.010,0xc9c2b4);
      B(k,sign*.027,.341,-.240,.009,.013,.007,0x737d80);
    }
  }
}

// ---------------------------------------------------------------- the hero's coat tails: cloth inside the hip mesh
const HEM = [0, 0.3, 0.62, 0.9, 1], COLS = 7, TAIL = [[0.94, 2.93], [3.35, 5.34]];
const clothRest = (a, t) => [Math.sin(a) * lerp(0.157, 0.19, t), lerp(0.035, -0.285 - 0.075 * Math.max(0, -Math.cos(a)), t), Math.cos(a) * lerp(0.125, 0.155, t)];
function coatTails(k, lk) {
  const rest = [], ang = [], depth = [], tri = [], R = HEM.length;
  for (const [a0, a1] of TAIL) for (let c = 0; c < COLS; c++) for (const t of HEM) { const a = lerp(a0, a1, c / (COLS - 1)); ang.push(a); depth.push(t); rest.push(...clothRest(a, t)); }
  const start = k.l.reduce((n, e) => n + e.p.length / 3, 0);
  const strip = (col, r0, r1, side) => {
    const v = [];
    for (let p = 0; p < 2; p++) for (let c = 0; c < COLS - 1; c++) for (let r = r0; r < r1; r++) {
      const i = (p * COLS + c) * R + r, q = side > 0 ? [i, i + 1, i + R + 1, i, i + R + 1, i + R] : [i, i + R + 1, i + 1, i, i + R, i + R + 1];
      for (const id of q) { tri.push(id * 2 + (side > 0 ? 0 : 1)); v.push(...rest.slice(id * 3, id * 3 + 3)); }
    }
    soup(k, col, v);
  };
  strip(lk.coat, 0, R - 2, 1); strip(shade(lk.coat, 0.55), R - 2, R - 1, 1); strip(shade(lk.coat, 0.42), 0, R - 1, -1);
  return { start, rest, ang, depth, tri };
}
const cq = new THREE.Quaternion(), th = [V3(), V3()];
function drape(cl, j, st, dt, fall) {
  const { rest, ang, depth, tri, start, off, pos, nor, attr } = cl, R = HEM.length, v = clamp(st.v, -3, 7.5), air = st.air, seat = Math.max(st.sit, st.ride);
  const k = dt > 0 ? 1 - Math.exp(-9 * dt) : 1;
  th[0].set(0, -1, 0).applyQuaternion(j.legL.quaternion); th[1].set(0, -1, 0).applyQuaternion(j.legR.quaternion);
  for (let i = 0; i < ang.length; i++) {
    const a = ang[i], t = depth[i], ux = Math.sin(a), uz = Math.cos(a), o = i * 3, w = Math.pow(t, 1.4);
    const stir = Math.min(1, Math.abs(v) / 4 + air), flap = Math.sin(st.t * 11 + a * 2.6 + t * 2) * 0.016 * w * stir;
    const out = (air * 0.075 + Math.abs(v) * 0.004) * w + flap;
    const tx = ux * out, ty = (air * 0.085 + Math.max(0, v) * 0.008 * Math.max(0, -uz) + seat * 0.16) * w + flap * 0.6, tz = uz * out - v * 0.019 * w * (1 - fall) - seat * 0.04 * w;
    off[o] += (tx - off[o]) * k; off[o + 1] += (ty - off[o + 1]) * k; off[o + 2] += (tz - off[o + 2]) * k;
    let x = rest[o] + off[o], y = rest[o + 1] + off[o + 1], z = rest[o + 2] + off[o + 2];
    if (t > 0) for (let l = 0; l < 2; l++) { // never inside a thigh
      const d = th[l], leg = l ? j.legR : j.legL, along = clamp((leg.position.y - y) / Math.max(-d.y, 0.4), 0, THIGH);
      const qx = leg.position.x + d.x * along, qz = leg.position.z + d.z * along, r = lerp(0.097, 0.078, along / THIGH), lat = Math.abs(qx * uz - qz * ux);
      if (lat >= r) continue;
      const push = qx * ux + qz * uz + Math.sqrt(r * r - lat * lat) + 0.012 - (x * ux + z * uz);
      if (push > 0) { x += ux * push; z += uz * push; }
    }
    pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
  }
  for (let i = 0; i < ang.length; i++) {
    const c = (i / R | 0) % COLS, r = i % R, a = (c > 0 ? i - R : i) * 3, b = (c < COLS - 1 ? i + R : i) * 3, u_ = (r > 0 ? i - 1 : i) * 3, d = (r < R - 1 ? i + 1 : i) * 3;
    const ax = pos[b] - pos[a], ay = pos[b + 1] - pos[a + 1], az = pos[b + 2] - pos[a + 2], bx = pos[d] - pos[u_], by_ = pos[d + 1] - pos[u_ + 1], bz = pos[d + 2] - pos[u_ + 2];
    const x = by_ * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by_ * ax, l = Math.hypot(x, y, z) || 1;
    nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
  }
  const p = attr.position.array, nm = attr.normal.array;
  for (let n = 0; n < tri.length; n++) {
    const id = tri[n] >> 1, s = tri[n] & 1 ? -1 : 1, q = (start + n) * 3, o = id * 3;
    p[q] = pos[o]; p[q + 1] = pos[o + 1]; p[q + 2] = pos[o + 2]; nm[q] = nor[o] * s; nm[q + 1] = nor[o + 1] * s; nm[q + 2] = nor[o + 2] * s;
  }
  attr.position.needsUpdate = attr.normal.needsUpdate = true;
}

function hipsGeo(k, lk) {
  const w = lk.build ?? 1, n = by(lk, 8, 11, 18), lv = lvl(lk);
  if (metal(lk)) { L(k, lk.coat2, [[-0.08, 0.075, 0.06], [-0.055, 0.115, 0.082], [-0.02, 0.13, 0.09], [0.04, 0.1, 0.075]], 12, 0.7); for (const s of [-1, 1]) CY(k, s * 0.1, -0.01, 0, 0.048, 0.048, 0.05, lk.skin, 12, { rz: PI / 2 }); return; }
  L(k, lk.trousers, at(lv, [[-0.118, 0.045 * w, 0.045], [-0.098, 0.1 * w, 0.078, 0, 0, 1], [-0.036, 0.146 * w, 0.101 * w], [0.012, 0.145 * w, 0.101 * w, 0, 0, 2], [0.05, 0.137 * w, 0.096 * w]]), n, 0.8, 1, 0.5);
  const belt = lk.belt ?? 0x332a24;
  L(k, belt, [[0.014, 0.149 * w, 0.106 * w], [0.022, 0.152 * w, 0.109 * w, 0, 0, 2], [0.06, 0.149 * w, 0.107 * w, 0, 0, 2], [0.069, 0.144 * w, 0.102 * w]].filter(r => (r[5] || 0) <= lv), n, 0.8, 0, 0.5);
  // jacket hem standing off the belt
  if (!lk.hero && !lk.trooper && !lk.robe && lk.poncho === undefined) L(k, shade(lk.coat, 0.82), [[-0.045, 0.172 * w, 0.126 * w], [0.064, 0.154 * w, 0.111 * w]], n, 0.8, 0, 0.5);
  B(k, 0, 0.042, 0.128 * w, 0.05, 0.042, 0.012, lk.trooper || lk.officer ? 0x8f8aa0 : 0xd9a441);
  if (lk.hero || lk.trooper || lk.pouches) for (const [x, z, a] of [[0.1, 0.085, 0.55], [-0.09, -0.098, PI]]) { B(k, x * w, 0.012, z * w, 0.062, 0.075, 0.038, shade(belt, 1.5), { ry: a }); B(k, x * w, 0.04, z * w, 0.068, 0.022, 0.044, shade(belt, 1.15), { ry: a }); }
  if (lk.hero) { L(k, 0x4b3527, [[-0.142, 0.012, 0.022, -0.012, -0.168], [-0.125, 0.018, 0.033, -0.008, -0.17], [-0.06, 0.021, 0.04, 0.002, -0.17], [-0.002, 0.018, 0.038, 0.012, -0.166]], 10, 0.6); B(k, -0.16, 0.015, 0.0, 0.016, 0.07, 0.04, 0x332a24); }
  if (lk.apron !== undefined) B(k, 0, -0.08, 0.115 * w, 0.21 * w, 0.24, 0.014, lk.apron, { rx: -0.06 });
  if (lk.hero) return coatTails(k, lk);
}

function thighGeo(k, lk, s) {
  const w = lk.build ?? 1, lv = lvl(lk), n = by(lk, 6, 8, 14);
  if (metal(lk)) { CY(k, 0, -0.2, 0, 0.04, 0.032, 0.36, lk.skin, 10); L(k, lk.coat, [[-0.285, 0.022, 0.008, 0.03], [-0.25, 0.035, 0.015, 0.03], [-0.09, 0.035, 0.015, 0.03], [-0.055, 0.022, 0.008, 0.03]], 8, 0.6); CY(k, 0, -THIGH, 0, 0.042, 0.042, 0.085, shade(lk.skin, 0.45), 10, { rz: PI / 2 }); return; }
  L(k, lk.trousers, at(lv, [[0.05, 0.03 * w, 0.035, 0, 0, 1], [0.03, 0.068 * w, 0.075 * w], [-0.04, 0.084 * w, 0.089 * w, 0, s * 0.003], [-0.12, 0.084 * w, 0.087 * w, 0, s * 0.004, 1], [-0.28, 0.069 * w, 0.072 * w], [-0.38, 0.059, 0.063, 0, 0, 1], [-THIGH - 0.008, 0.053, 0.056], [-THIGH - 0.036, 0.03, 0.033, 0, 0, 1]]), n, 0.9, 3, 0.5);
  joint_(k, lk.trousers, 0.079 * w, by(lk, 6, 8, 14));
  if (lk.trooper || lk.robe || lk.tails) { // coat panels travel with the leg
    const c = lk.trooper ? 0x2e2e39 : lk.coat, len = lk.trooper ? -0.4 : lk.robe ? -0.45 : -0.24;
    panel(k, c, shade(c, 0.55), lk.trooper ? 0x6c4aa8 : shade(c, 0.65), s, 0.025, len, 0.094 * w, 0.099 * w, by(lk, 6, 9, 12));
  } else if (lk.pouches) L(k, shade(lk.trousers, 1.25), [[-0.272, 0.008, 0.022, 0, s * 0.072 * w], [-0.255, 0.015, 0.037, 0, s * 0.075 * w], [-0.185, 0.015, 0.037, 0, s * 0.081 * w], [-0.17, 0.008, 0.025, 0, s * 0.08 * w]], 8, 0.5);
}

function shinGeo(k, lk, s) {
  const lv = lvl(lk), n = by(lk, 6, 8, 14);
  if (metal(lk)) { CY(k, 0, -0.2, 0, 0.033, 0.026, 0.34, lk.skin, 10); L(k, lk.coat, [[-0.33, 0.046, 0.05, 0.006], [-0.22, 0.047, 0.052, 0.009], [-0.12, 0.042, 0.046, 0.01], [-0.08, 0.028, 0.03, 0.01]], 10, 0.8); CY(k, 0, -SHIN, 0, 0.03, 0.03, 0.07, shade(lk.skin, 0.45), 10, { rz: PI / 2 }); return; }
  const boot = lk.boot ?? 0x2e2623;
  joint_(k, lk.trousers, 0.058, n);
  L(k, lk.trousers, at(lv, [[0.045, 0.028, 0.03, 0, 0, 1], [0.022, 0.056, 0.06], [-0.035, 0.06, 0.065, -0.001, 0, 1], [-0.1, 0.064, 0.072, -0.007], [-0.16, 0.059, 0.066, -0.005, 0, 2], [-0.23, 0.05, 0.055]]), n, 0.9, 1, 0.5);
  L(k, boot, at(lv, [[-SHIN - 0.025, 0.046, 0.052], [-0.37, 0.042, 0.048, 0, 0, 1], [-0.31, 0.047, 0.055], [-0.25, 0.058, 0.066, -0.004, 0, 2], [-0.19, 0.066, 0.074, -0.004]]), n, 0.85, 3, 0.5);
  L(k, shade(boot, 1.45), [[-0.218, 0.066, 0.074, -0.004], [-0.2, 0.072, 0.081, -0.004, 0, 1], [-0.18, 0.069, 0.077, -0.004]].filter(r => (r[5] || 0) <= lv), n, 0.85, 0, 0.5);
  if (lk.trooper && !lv) { B(k, 0, -0.16, 0.063, 0.075, 0.2, 0.025, 0x3a3947, { rx: -0.05 }); B(k, 0, -0.035, 0.064, 0.085, 0.07, 0.035, 0x46445a); }
  else if (lk.trooper) { L(k, 0x3a3947, [[-0.27, 0.026, 0.008, 0.062], [-0.22, 0.04, 0.016, 0.062], [-0.09, 0.044, 0.018, 0.062], [-0.06, 0.03, 0.01, 0.06]], 7, 0.6); L(k, 0x46445a, [[-0.078, 0.028, 0.012, 0.06], [-0.045, 0.048, 0.028, 0.056], [-0.002, 0.038, 0.022, 0.054], [0.018, 0.016, 0.01, 0.052]], 7, 0.8); }
  else L(k, 0x8d8f96, [[-0.31, 0.052, 0.06], [-0.29, 0.052, 0.06]], n, 0.85, 0, 0.5);
}

function footGeo(k, lk) {
  const c = metal(lk) ? shade(lk.skin, 0.6) : lk.boot ?? 0x2e2623, n = by(lk, 6, 9, 16);
  L(k, c, at(lvl(lk), [[-0.066, 0.055, 0.117, 0.045], [-0.04, 0.057, 0.114, 0.042, 0, 1], [-0.02, 0.054, 0.094, 0.028, 0, 1], [-0.002, 0.049, 0.064, 0.002], [0.02, 0.044, 0.05, -0.006, 0, 1]]), n, 0.75, 2, 0.5);
  L(k, shade(c, 0.55), [[-ANKLE, 0.057, 0.12, 0.046], [-ANKLE + 0.008, 0.062, 0.127, 0.046, 0, 1], [-0.062, 0.06, 0.124, 0.046]].filter(r => (r[5] || 0) <= lvl(lk)), n, 0.7, 3, 0.5);
}

function upperGeo(k, lk, s) {
  const w = lk.build ?? 1, lv = lvl(lk), n = by(lk, 6, 8, 14);
  if (metal(lk)) { CY(k, 0, 0, 0, 0.055, 0.055, 0.075, lk.coat, 12, { rz: PI / 2 }); CY(k, 0, -0.14, 0, 0.033, 0.028, 0.25, lk.skin, 10); CY(k, 0, -UPPER, 0, 0.036, 0.036, 0.07, shade(lk.skin, 0.45), 10, { rz: PI / 2 }); return; }
  const c = lk.sleeve ?? lk.coat;
  L(k, c, at(lv, [[0.058, 0.014 * w, 0.017, 0, -s * 0.022, 1], [0.045, 0.042 * w, 0.047 * w, 0, -s * 0.014], [0.018, 0.06 * w, 0.065 * w, 0, -s * 0.006], [-0.03, 0.062 * w, 0.065 * w, 0, 0, 1], [-0.1, 0.055 * w, 0.058 * w], [-0.2, 0.047, 0.05, 0, 0, 1], [-UPPER - 0.006, 0.039, 0.041], [-UPPER - 0.028, 0.02, 0.022, 0, 0, 1]]), n, 0.9, 3, 0.5);
  const cap = (col, rx, rz, cx, m) => L(k, col, at(lv, [[-0.096, rx * 0.86, rz * 0.9, 0, s * cx], [-0.04, rx, rz, 0, s * cx, 1], [0.02, rx * 0.95, rz * 0.96, 0, s * cx * 0.7], [0.058, rx * 0.7, rz * 0.74, 0, s * cx * 0.2], [0.078, rx * 0.25, rz * 0.3, 0, -s * 0.008]]), m, 0.85, 2, 0.5);
  joint_(k, c, 0.062 * w, n);
  if (lk.trooper) { cap(0x3a3947, 0.078, 0.083, 0.012, by(lk, 7, 9, 12)); B(k, s * 0.089, -0.052, 0, 0.012, 0.022, 0.1, 0x8f8aa0); }
  else if (lk.hero && s > 0) { cap(0x2b6e73, 0.075, 0.084, 0.018, 14); L(k, 0xc9c2b4, [[-0.066, 0.008, 0.05, 0, 0.09], [-0.048, 0.008, 0.062, 0, 0.09]], 10, 0.7); }
  else if (lk.pad !== undefined && (s > 0) === (lk.padSide !== 'R')) cap(lk.pad, 0.073, 0.079, 0.014, by(lk, 7, 9, 12));
  else if (lk.patch !== undefined) B(k, s * 0.058 * w, -0.11, 0, 0.012, 0.06, 0.05, lk.patch);
}

// A relaxed hand hanging below the wrist, palm towards the body, fingers curled.
function handGeo(k, lk, s, hand) {
  const lv = lvl(lk), curl = -s, dk = shade(hand, 0.92);
  if (!lv) { // squad enemies: one mitten and a thumb
    L(k, hand, [[-0.388, 0.008, 0.024, 0.004, curl * 0.02], [-0.33, 0.018, 0.037, 0.003, curl * 0.002], [-0.253, 0.017, 0.024, 0]], 6, 0.8);
    B(k, curl * 0.012, -0.3, 0.043, 0.022, 0.06, 0.024, hand, { rx: -0.35 }); return;
  }
  L(k, hand, at(lv, [[-0.338, 0.013, 0.034, 0.003, curl * 0.004], [-0.305, 0.019, 0.038, 0.003], [-0.275, 0.019, 0.031, 0.002, 0, 1], [-0.252, 0.017, 0.023, 0]]), by(lk, 6, 8, 12), 0.8);
  if (lv < 2) L(k, dk, at(lv, [[-0.392, 0.007, 0.022, 0.004, curl * 0.024], [-0.372, 0.011, 0.03, 0.004, curl * 0.013, 1], [-0.345, 0.0125, 0.033, 0.003, curl * 0.004], [-0.325, 0.012, 0.031, 0.003]]), by(lk, 6, 8, 8), 0.7);
  else for (let i = 0; i < 4; i++) {
    const z = -0.0235 + i * 0.0168, len = [0.84, 0.97, 1, 0.9][i];
    L(k, i % 2 ? hand : dk, [[-0.33 - 0.066 * len, 0.004, 0.0045, z, curl * 0.026], [-0.33 - 0.058 * len, 0.0074, 0.0078, z, curl * 0.022], [-0.33 - 0.034 * len, 0.0088, 0.0083, z, curl * 0.01], [-0.318, 0.01, 0.0088, z, curl * 0.001]], 7, 1);
  }
  L(k, hand, at(lv, [[-0.344, 0.007, 0.008, 0.052, curl * 0.022], [-0.318, 0.011, 0.012, 0.045, curl * 0.016, 1], [-0.29, 0.013, 0.015, 0.031, curl * 0.006], [-0.268, 0.012, 0.014, 0.016]]), by(lk, 4, 6, 8), 1);
}

function foreGeo(k, lk, s) {
  if (metal(lk)) {
    CY(k, 0, -0.12, 0, 0.04, 0.027, 0.2, lk.coat, 10); CY(k, 0, -0.245, 0, 0.022, 0.022, 0.06, shade(lk.skin, 0.45), 8);
    B(k, 0, -0.295, 0, 0.038, 0.05, 0.065, lk.skin); for (const z of [-0.022, 0.022]) B(k, 0, -0.35, z, 0.018, 0.07, 0.016, lk.skin, { rx: z * 4 }); return;
  }
  const c = lk.sleeve ?? lk.coat, hand = lk.glove ?? lk.skin, bare = lk.bare, lv = lvl(lk), n = by(lk, 5, 7, 14);
  L(k, bare ? lk.skin : c, at(lv, [[0.04, 0.022, 0.024, 0, 0, 1], [0.022, 0.041, 0.043], [-0.02, 0.047, 0.049], [-0.08, 0.047, 0.05, 0, 0, 1], [-0.17, 0.04, 0.043, 0, 0, 2], [-0.262, bare ? 0.027 : 0.033, bare ? 0.031 : 0.037]]), n);
  joint_(k, bare ? lk.skin : c, 0.046, by(lk, 6, 8, 12));
  // gloves get a flared gauntlet cuff in their own colour
  L(k, lk.glove ?? (bare || lk.cuff !== undefined ? lk.cuff ?? 0x332a24 : shade(c, 0.7)), [[-0.264, 0.035, 0.039], [-0.252, 0.039, 0.044], [-0.215, 0.044, 0.049], [-0.204, lk.glove === undefined ? 0.039 : 0.05, lk.glove === undefined ? 0.044 : 0.056]].filter((_, i) => lv || i % 2 === 0), n, 1, 0);
  handGeo(k, lk, s, hand);
}

function gunGeo(k, lk) {
  const a = 0x2b2d34, b = 0x6f747e;
  if (lk.gun === 'carbine' || lk.trooper) {
    B(k, 0, 0.03, 0.1, 0.05, 0.085, 0.3, a); B(k, 0, 0.042, 0.34, 0.034, 0.042, 0.2, b); CY(k, 0, 0.042, 0.47, 0.015, 0.015, 0.09, a, 6, { rx: PI / 2 });
    B(k, 0, -0.035, -0.005, 0.03, 0.085, 0.04, a, { rx: 0.25 }); B(k, 0, -0.03, 0.16, 0.028, 0.09, 0.055, b, { rx: -0.15 }); B(k, 0, 0.015, -0.11, 0.038, 0.075, 0.14, a, { rx: -0.12 });
    B(k, 0, 0.09, 0.08, 0.025, 0.028, 0.1, b); GLOW(k, 0.027, 0.035, 0.12, 0.004, 0.012, 0.12, lk.trooper ? 0xa06bff : 0xffa53d, 1.4);
  } else {
    B(k, 0, -0.025, -0.005, 0.028, 0.085, 0.042, 0x4b3527, { rx: 0.22 }); B(k, 0, 0.038, 0.06, 0.038, 0.052, 0.18, a); B(k, 0, 0.01, 0.045, 0.014, 0.022, 0.05, a);
    CY(k, 0, 0.042, 0.175, 0.015, 0.018, 0.07, b, 6, { rx: PI / 2 }); B(k, 0, 0.072, 0.04, 0.014, 0.018, 0.09, b); GLOW(k, 0.021, 0.04, 0.06, 0.004, 0.01, 0.08, 0xffa53d, 1.4);
  }
}

// ---------------------------------------------------------------- stillblade
// Origin at the grip, blade along +Z, ribbon flat in the YZ plane (edges at +-Y), same axes as the gun pivot.
const BLADE_Z = 0.1, bladeCache = new Map();
const additive = { vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false };
const haloMat = new THREE.MeshBasicMaterial(additive), bladeMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
// Flat strips along +Z. rows: [z, mid y, half width]; cols: across positions -1..1 with a colour each; plane 'x' stands them in XZ.
function sheets(rows, cols, plane) {
  const p = [], c = [], at_ = (r, i) => { const [z, y, h] = rows[r], v = y + cols[i][0] * h; return plane === 'x' ? [cols[i][0] * h * 0.45, y, z] : [0, v, z]; };
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < cols.length - 1; i++) for (const [rr, ii] of [[r, i], [r, i + 1], [r + 1, i + 1], [r, i], [r + 1, i + 1], [r + 1, i]]) { p.push(...at_(rr, ii)); c.push(...cols[ii][1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); g.computeVertexNormals(); return g;
}
function bladeParts(color, len, shape = {}) {
  const type = shape.type || 'standard', width = shape.width ?? 1, curve = shape.curve ?? 0;
  const key = color + '|' + len + (type === 'standard' ? '' : '|' + type + '|' + width + '|' + curve); let c = bladeCache.get(key); if (c) return c;
  const m = 0x8a8f99, col = new THREE.Color(color), hot = col.clone().lerp(new THREE.Color(0xffffff), 0.6);
  const grip = new Kit(), stone = new Kit();
  CY(grip, 0, 0, -0.02, 0.017, 0.019, 0.18, 0x2a2622, 6, { rx: PI / 2 }); B(grip, 0, 0, -0.045, 0.041, 0.041, 0.014, 0x6f4a34); B(grip, 0, 0, -0.118, 0.03, 0.03, 0.022, m);
  B(grip, 0, 0, 0.075, 0.022, 0.076, 0.016, m); for (const y of [-0.031, 0.031]) B(grip, 0, y, 0.098, 0.014, 0.012, 0.04, m);
  GLOW(grip, 0, 0, 0.088, 0.008, 0.03, 0.008, color, 1.6);
  if (type === 'dual') {
    B(grip, 0, .012, -.082, .052, .026, .036, 0xb28655); B(grip, 0, -.012, -.045, .052, .022, .025, 0x42484b);
  } else if (type === 'staff') {
    CY(grip, 0, 0, -.18, .022, .022, .25, 0x353b42, 8, { rx: PI / 2 });
    B(grip, 0, 0, -.29, .058, .054, .036, 0x93735b); B(grip, 0, 0, -.09, .055, .038, .027, m);
  } else if (type === 'bracket') {
    // Offset ceramic braces differ from a symmetrical straight crossbar.
    B(grip, 0, .055, .032, .055, .034, .102, 0xb8a38c, { rx: .24 }); B(grip, 0, -.045, -.015, .056, .035, .104, 0x7c8585, { rx: -.24 });
    B(grip, 0, .075, .065, .043, .027, .027, 0x5d686e);
  } else if (type === 'cant') {
    B(grip, 0, -.016, -.094, .046, .042, .091, 0x6c5548, { rx: -.36 }); B(grip, 0, -.045, -.15, .043, .039, .063, 0x9a8e78, { rx: -.53 });
    GLOW(grip, 0, .028, .06, .008, .032, .009, color, 1.3);
  } else if (type === 'slab') {
    B(grip, 0, 0, -.13, .077, .062, .11, 0x545b60); B(grip, 0, 0, -.02, .064, .053, .08, 0x89745a);
    for (const y of [-.047, .047]) B(grip, 0, y, .055, .038, .023, .065, m);
  }

  // a broad ribbon with a slight sweep: [z, mid y, half width] as fractions of its length
  const rows = [[0, 0, 0.026], [0.14, 0.004, 0.044], [0.4, 0.012, 0.052], [0.66, 0.016, 0.05], [0.86, 0.012, 0.038], [1, -0.004, 0.002]].map(([z, y, h]) => [z * len, y + curve * z * z, h * width]);
  const k = (q, f) => [q.r * f, q.g * f, q.b * f];
  const body = sheets(rows, [[-1, k(hot, 2)], [-0.62, k(col, 1.5)], [0, k(col, 0.7)], [0.62, k(col, 1.5)], [1, k(hot, 2)]]);
  // soft light around it, and a narrow cross sheet so it never vanishes edge on
  const wide = rows.map(([z, y, h]) => [z, y, h * 2.4 + 0.012]), none = [0, 0, 0], soft = k(col, 0.34);
  const halo = [sheets(wide, [[-1, none], [-0.4, soft], [0.4, soft], [1, none]]), sheets(wide, [[-1, none], [0, soft], [1, none]], 'x')];
  const merged = new THREE.BufferGeometry();
  for (const n of ['position', 'color', 'normal']) { const a = halo.map(g => g.attributes[n].array), out = new Float32Array(a[0].length + a[1].length); out.set(a[0]); out.set(a[1], a[0].length); merged.setAttribute(n, new THREE.BufferAttribute(out, 3)); }
  CY(stone, 0, 0, 0.03, 0, 0.028, 0.06, shade(hot.getHex(), 0.8), 4, { rx: PI / 2 }); stone.cyl(0, 0, -0.02, 0.028, 0, 0.04, hot.getHex(), { seg: 4, rx: PI / 2, glow: 1.5 });
  c = { grip: grip.build(), body, halo: merged, col, stone: stone.build() };
  bladeCache.set(key, c); return c;
}
// The swing trail: recent positions of the ribbon's outer part in the world, drawn as a fading sheet.
const TRAIL = 12, SUB = 4, LIFE = 0.16, tA = V3(), tB = V3(), tInv = new THREE.Matrix4();
function swingTrail(owner, color, len) {
  const n = (TRAIL - 1) * SUB * 6, geo = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3), col = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute('position', pos); geo.setAttribute('color', col); geo.setDrawRange(0, 0);
  const mesh = new THREE.Mesh(geo, haloMat), hist = [], c = new THREE.Color(color);
  mesh.frustumCulled = false; mesh.visible = false; mesh.userData.ownedBladeTrail = true;
  // free the GPU buffers whenever the trail is dark, so a removed blade carrier leaves nothing behind
  const show = v => { if (mesh.visible && !v) geo.dispose(); mesh.visible = v; };
  // world matrices are refreshed once before each frame is drawn, which is when the blade has its final pose
  mesh.updateMatrixWorld = function (force) {
    THREE.Object3D.prototype.updateMatrixWorld.call(this, force);
    const now = G.time, on = owner.userData.on || 0, last = hist[hist.length - 1];
    if (!owner.visible || on < 0.5) { hist.length = 0; show(false); return; }
    if (last && now === last.t) return;
    const m = this.matrixWorld, base = V3(0, 0, BLADE_Z + len * 0.25).applyMatrix4(m), tip = V3(0, 0, BLADE_Z + len * on).applyMatrix4(m), dir = tip.clone().sub(base).normalize();
    if (last && (now < last.t || now - last.t > 0.2 || last.base.distanceTo(base) > 3)) hist.length = 0;
    const prev = hist[hist.length - 1];
    // only a turning blade leaves light behind: carrying it while running or flying does not
    const k = prev ? smooth(3.5, 9, prev.dir.angleTo(dir) / (now - prev.t)) : 0;
    hist.push({ t: now, base, tip, dir, k }); while (hist.length > TRAIL || now - hist[0].t > LIFE) hist.shift();
    if (hist.length < 2) { show(false); return; }
    tInv.copy(m).invert();
    let v = 0, lit = 0;
    const point = (a, b, u, outer) => {
      tA.lerpVectors(a.base, b.base, u); tB.lerpVectors(a.dir, b.dir, u).normalize();
      if (outer) tA.addScaledVector(tB, lerp(a.tip.distanceTo(a.base), b.tip.distanceTo(b.base), u));
      const fade = Math.max(0, 1 - (now - lerp(a.t, b.t, u)) / LIFE), I = fade * fade * lerp(a.k, b.k, u) * (outer ? 1.5 : 0.2);
      tA.applyMatrix4(tInv); pos.setXYZ(v, tA.x, tA.y, tA.z); col.setXYZ(v, c.r * I, c.g * I, c.b * I); v++; lit = Math.max(lit, I);
    };
    for (let i = 0; i < hist.length - 1; i++) for (let q = 0; q < SUB; q++) {
      const a = hist[i], b = hist[i + 1], u0 = q / SUB, u1 = (q + 1) / SUB;
      point(a, b, u0, false); point(a, b, u0, true); point(a, b, u1, true); point(a, b, u0, false); point(a, b, u1, true); point(a, b, u1, false);
    }
    geo.setDrawRange(0, v); pos.needsUpdate = col.needsUpdate = true; show(lit > 0.01);
  };
  return mesh;
}
export function buildBlade(opt = {}) {
  const shape = opt.shape || {}, type = shape.type || 'standard';
  const len = opt.len ?? shape.len ?? 1.1, color = opt.color ?? 0xffb347, src = bladeParts(color, len, shape), g = new THREE.Group(), ud = g.userData;
  const part = n => { const o = new THREE.Group(); for (const m of src[n].children) { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = m.castShadow; c.receiveShadow = m.receiveShadow; o.add(c); } g.add(o); return o; };
  if (!opt.noGrip) part('grip');
  const rib = new THREE.Group(); g.add(rib); const stone = part('stone'); rib.position.z = BLADE_Z;
  rib.add(new THREE.Mesh(src.body, bladeMat), new THREE.Mesh(src.halo, haloMat));
  if (opt.trail !== false) g.add(swingTrail(g, color, len));
  const branches = [];
  const branch = (l, y, z, angle, curve, trail = false) => {
    const b = buildBlade({ len:l, color, shape:{type:'branch', width:.72, curve}, noGrip:true, trail });
    b.position.set(0, y, z); b.rotation.x = angle; g.add(b); branches.push(b);
  };
  if (type === 'staff') {
    const rear = buildBlade({ len:shape.rearLen ?? .72, color, shape:{type:'branch', width:.9, curve:-.02}, noGrip:true });
    rear.position.z = -.28; rear.rotation.y = PI; g.add(rear); branches.push(rear);
  }
  if (type === 'bracket') {
    branch(.14, .045, -.025, -PI * .39, .025);
    branch(.12, -.035, -.063, PI * .35, -.022);
  }
  ud.len = len;
  ud.setOn = k => { k = clamp(+k || 0, 0, 1); ud.on = k; rib.visible = k > 0.001; rib.scale.z = Math.max(k, 0.001); stone.position.z = BLADE_Z + len * k + lerp(0.02, 0.075, k); ud.tip = stone.position.z + 0.06; for (const b of branches) { b.visible = k > 0.001; b.userData.setOn(k); } };
  ud.setOn(1);
  return g;
}

// Only per-instance trail buffers are disposable. Cached blade/hilt geometry
// remains shared by every rig and bounded to the finite form/palette choices.
export function disposeHeroBlade(rig) {
  const j = rig?.userData?.j; if (!j) return;
  for (const b of [j.blade, j.bladeOff]) if (b) {
    b.traverse(m => { if (m.userData?.ownedBladeTrail) m.geometry.dispose(); }); b.removeFromParent();
  }
  j.blade = j.bladeOff = null; delete rig.userData.bladeAppearance;
}
export function setHeroBlade(rig, form, color) {
  const j = rig?.userData?.j; if (!j || !j.foreR || !j.foreL) return;
  const key = form.id + '|' + color;
  if (rig.userData.bladeAppearance === key) return;
  // The untouched standard hero already has the same model, no rebuild.
  if (!rig.userData.bladeAppearance && form.id === 'standard' && color === 0xffb347 && j.blade) { rig.userData.bladeAppearance = key; rig.userData.bladeForm = form.id; return; }
  disposeHeroBlade(rig);
  const fit = (fore, shape) => { const b = buildBlade({ color, shape }); b.position.set(0, -.305, .012); b.rotation.x = PI / 2; b.visible = false; fore.add(b); return b; };
  j.blade = fit(j.foreR, form.shape);
  if (form.id === 'duet') j.bladeOff = fit(j.foreL, form.shape);
  rig.userData.bladeAppearance = key; rig.userData.bladeForm = form.id;
}


// ---------------------------------------------------------------- rig
const cache = new Map(), figureBuffers=createFigureBufferPool();
function geos(lk) {
  const key = JSON.stringify(lk); let c = cache.get(key); if (c) return c;
  let cloth = null;
  const mk = (fn, ...a) => { const k = new Kit(); const r = fn(k, lk, ...a); if (fn === hipsGeo) cloth = r; return k; };
  const parts = { hips: mk(hipsGeo), torso: mk(torsoGeo), head: mk(headGeo), armL: mk(upperGeo, 1), armR: mk(upperGeo, -1), foreL: mk(foreGeo, 1), foreR: mk(foreGeo, -1), legL: mk(thighGeo, 1), legR: mk(thighGeo, -1), shinL: mk(shinGeo, 1), shinR: mk(shinGeo, -1), footL: mk(footGeo), footR: mk(footGeo), gun: mk(gunGeo) };
  if (lk.hero) { const k = new Kit(); B(k, -0.172, 0.04, -0.012, 0.03, 0.075, 0.042, 0x6f4a34, { rx: -0.3 }); parts.holstered = k; }
  c = {};
  for (const n in parts) {
    c[n] = parts[n].build({ mat: figureMat });
    const meta = c[n].userData;
    if (meta.lit) soften(meta.lit.geometry);
    // All template attributes are immutable after normals are authored.
    // The hero's animated hip mesh is cloned below before its first write.
    // Sharing only backing arrays retains independently owned GPU objects.
    if(meta.lit)figureBuffers.intern(meta.lit.geometry);
    if(meta.glow)figureBuffers.intern(meta.glow.geometry);
    // Kit exposes convenience references to its child meshes. Rig templates are
    // cloned: Object3D.copy JSON-serializes userData, including the entire geometry
    // of each referenced mesh. Discard these temporary references, not the children.
    // Each rig still shares the cached geometry and material (except moving cloth).
    delete meta.lit; delete meta.glow;
  }
  c.cloth = cloth;
  cache.set(key, c); return c;
}

export function makePerson(look = LOOKS.hero) {
  const lk = { species: 'human', skin: 0xc48a64, hair: 0x231a16, hairStyle: 0, coat: 0x6a6258, coat2: 0xb59a78, trousers: 0x34343c, height: 1.8, ...look };
  const src = geos(lk), g = new THREE.Group(), root = new THREE.Group(), j = {};
  root.scale.setScalar(lk.height / 1.8); g.add(root);
  const joint = (name, parent, x, y, z) => { const p = src[name].clone(); p.position.set(x, y, z); parent.add(p); j[name] = p; return p; };
  const w = lk.build ?? 1, sw = 0.198 * (metal(lk) ? Math.max(w, 1.02) : w);
  const hips = joint('hips', root, 0, HIP, 0), torso = joint('torso', hips, 0, 0, 0);
  joint('head', torso, 0, 0.565, -0.004);
  for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
    const arm = joint('arm' + S, torso, s * sw, 0.478, -0.006); joint('fore' + S, arm, 0, -UPPER, 0);
    const leg = joint('leg' + S, hips, s * 0.088 * Math.sqrt(w), -0.01, 0), shin = joint('shin' + S, leg, 0, -THIGH, 0);
    joint('foot' + S, shin, 0, -SHIN, 0);
  }
  const gun = joint('gun', j.foreR, 0, -0.305, 0.012); gun.rotation.x = PI / 2; gun.visible = !!lk.gun;
  if (lk.blade) { const b = buildBlade({ color: lk.blade === true ? undefined : lk.blade }); b.position.set(0, -0.305, 0.012); b.rotation.x = PI / 2; b.visible = false; j.foreR.add(b); j.blade = b; }
  if (src.cloth) { // its own copy of the hip mesh, since the coat moves
    const mesh = hips.children[0], geo = mesh.geometry.clone(); mesh.geometry = geo;
    geo.computeBoundingSphere(); geo.boundingSphere.radius += 0.25;
    const n = src.cloth.ang.length * 3;
    g.userData.cloth = { ...src.cloth, attr: geo.attributes, off: new Float32Array(n), pos: new Float32Array(n), nor: new Float32Array(n) };
  }
  if (src.holstered) { const h = src.holstered.clone(); hips.add(h); g.userData.holstered = h; h.visible = !gun.visible; }
  g.userData.j = j; g.userData.look = lk;
  animatePerson(g, {}, 0);
  return g;
}

// The normal hero only, invoked by player.js. Avoid makePerson/cache changes:
// cinematic/preview/crowd actors never enter this path. Keep the mesh object,
// joint hierarchy, moving coat buffers, equipment and animation state intact.
const worldHeroTiers=new WeakMap();
const heroStaticParts=['head','torso'];
const byteCost=g=>Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(g.index?.array.byteLength||0);
const triangleCost=g=>(g.index?.count??g.attributes.position.count)/3;
export const WORLD_HERO_DETAIL_LIMITS=Object.freeze({extraTriangles:900,ownedBytes:160*1024});
export function releaseWorldHeroDetail(rig) {
  const live=worldHeroTiers.get(rig);if(!live)return;
  for(const r of live.parts){if(r.mesh.geometry===r.owned)r.mesh.geometry=r.base;r.owned?.dispose();}
  worldHeroTiers.delete(rig);
}
export function setWorldHeroDetail(rig, quality) {
  if(!rig)return false;
  const lk=rig.userData.look;
  if(!lk?.hero||lk.species!=='human'||lk.trooper||!(quality===1||quality===2)){
    releaseWorldHeroDetail(rig);return quality===0;
  }
  const old=worldHeroTiers.get(rig);if(old?.quality===quality)return old.ok;
  const parts=heroStaticParts.map(name=>{
    const mesh=rig.userData.j[name].children.find(m=>m.isMesh&&m.material===figureMat);
    return {name,mesh,base:old?.parts.find(p=>p.name===name)?.base??mesh?.geometry};
  });
  if(parts.some(p=>!p.base))return false;
  // Build candidate replacements before changing visibility. Use the exact
  // existing static indexing path to reduce both upload and owned CPU bytes.
  for(const r of parts){
    const k=new Kit(),look={...lk,worldDetail:quality};
    if(r.name==='head')headGeo(k,look);else{torsoGeo(k,look);worldHeroTorso(k,look);}
    r.owned=indexStaticBatch(soften(k.litGeo()));
    r.owned.computeBoundingBox();r.owned.computeBoundingSphere();r.base.computeBoundingBox();
  }
  const extra=parts.reduce((n,r)=>n+triangleCost(r.owned)-triangleCost(r.base),0), bytes=parts.reduce((n,r)=>n+byteCost(r.owned),0);
  const valid=extra>0&&extra<=WORLD_HERO_DETAIL_LIMITS.extraTriangles&&bytes<=WORLD_HERO_DETAIL_LIMITS.ownedBytes&&parts.every(r=>{
    const a=r.base.boundingBox,b=r.owned.boundingBox;
    return b.min.distanceTo(a.min)<.018&&b.max.distanceTo(a.max)<.018;
  });
  if(!valid){for(const r of parts)r.owned.dispose();releaseWorldHeroDetail(rig);worldHeroTiers.set(rig,{quality,ok:false,parts:[]});return false;}
  releaseWorldHeroDetail(rig);
  for(const r of parts)r.mesh.geometry=r.owned;
  worldHeroTiers.set(rig,{quality,ok:true,parts});
  return true;
}

// ---------------------------------------------------------------- animation
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), eu = new THREE.Euler();
const bP = V3(), bD = V3(), bH = V3(), bA = V3(), bX = V3(), bY = V3(), bZ = V3(), bC = V3(), bQ = new THREE.Quaternion(), bQ2 = new THREE.Quaternion();
const u = V3(), v = V3(), X = V3(), Y = V3(), Z = V3(), T = V3(), E = V3(), S = V3(), pole = V3(), dir = V3(), hR = V3(), hL = V3(), qT = new THREE.Quaternion();

// Two-bone IK in the parent's space. s=-1 arm (elbow to pole), s=+1 leg (knee to pole). Blends by w over the current pose.
function ik(up, low, target, pl, a, b, s, w) {
  if (w <= 0.001) return;
  u.copy(target).sub(up.position);
  const d = clamp(u.length(), Math.abs(a - b) + 0.01, a + b - 0.002); u.normalize();
  v.copy(pl).addScaledVector(u, -pl.dot(u)).normalize();
  const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
  E.copy(u).multiplyScalar(a * ca).addScaledVector(v, a * sa);
  Y.copy(E).normalize().negate();
  T.copy(u).multiplyScalar(d).sub(E).normalize();
  const bend = Math.acos(clamp(-T.dot(Y), -1, 1));
  Z.copy(v).multiplyScalar(s); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z);
  q1.setFromRotationMatrix(m4.makeBasis(X, Y, Z));
  up.quaternion.slerp(q1, w); q2.setFromEuler(eu.set(s * bend, 0, 0)); low.quaternion.slerp(q2, w);
}

// Swings: hand yaw, elevation at start and end; blade yaw, elevation at start and end; reach; end of wind-up; end of strike; lean.
// Yaw 0 is forward, positive to the left.
const SWINGS = {
  0: [1.0, 0.25, -1.3, -0.3, 1.9, 0.35, -2.0, -0.25, 0.4, 0.2, 0.5, 0.06],
  1: [-1.3, -0.25, 1.0, 0.3, -2.0, -0.2, 1.9, 0.4, 0.4, 0.2, 0.5, 0.06],
  2: [-0.15, 1.35, 0, -0.7, 0, 2.2, 0, -0.45, 0.42, 0.24, 0.52, 0.3],
  heavy: [-0.7, 1.0, 0.7, -0.75, -2.3, 0.9, 1.6, -0.5, 0.44, 0.38, 0.62, 0.38],
};
// Distinct animation families use the same captured skeletal IK and ribbon
// transforms. Standard remains byte-for-byte on the original pose arrays.
const FORM_POSES = {
  counterpoise: { 0: [1.2,.05,-1.45,.2,1.6,.1,-1.9,.1,.4,.2,.5,.11], 1: [-1.4,.14,1.3,.02,-1.9,.1,1.7,.1,.4,.2,.5,.11], 2: [-1, .15,1.2,-.15,-1.8,.15,1.7,-.15,.43,.24,.52,.17], heavy: [-1.45,.3,1.45,-.15,-2.4,.35,2.4,-.25,.43,.38,.62,.23] },
  cant: { 0: [-.3,.05,0,.05,-.38,.15,.05,.08,.48,.2,.5,.22], 1: [.18,.12,-.15,-.04,.42,.16,-.12,.02,.48,.2,.5,.18], 2: [-.15,.65,0,-.3,-.15,1.1,0,-.25,.49,.24,.52,.3], heavy: [-.3,.72,.05,-.2,-.45,1.2,.1,-.2,.48,.38,.62,.3] },
  bolster: { 0: [.75,.5,-1.05,-.15,1.5,.65,-1.7,-.15,.39,.2,.5,.08], 1: [-.9,.05,.9,.55,-1.3,.08,1.8,.62,.39,.2,.5,.08], 2: [-.24,1.1,0,-.3,-.4,2,0,-.34,.4,.24,.52,.2], heavy: [-.7,.9,.7,-.65,-1.8,.8,1.5,-.5,.4,.38,.62,.35] },
  ballast: { 0: [.9,.65,-1.5,-.5,1.8,.7,-2.3,-.4,.43,.2,.5,.2], 1: [-1.5,-.3,1,.55,-2.3,-.4,1.8,.6,.43,.2,.5,.22], 2: [-.2,1.45,0,-.9,0,2.4,0,-.65,.47,.24,.52,.42], heavy: [-1,1.25,1,-.9,-2.65,1.1,2.2,-.65,.47,.38,.62,.5] },
};
const polar = (o, a, e) => o.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
// Orientation with +Z along z and +Y as close to hint as it can be.
function faceQ(q, z, hint) {
  bZ.copy(z).normalize(); bX.crossVectors(hint, bZ); if (bX.lengthSq() < 1e-8) bX.set(1, 0, 0);
  bX.normalize(); bY.crossVectors(bZ, bX); return q.setFromRotationMatrix(m4.makeBasis(bX, bY, bZ));
}

export function animatePerson(g, s, dt) {
  const ud = g.userData, j = ud.j, lk = ud.look, root = g.children[0];
  const st = ud.a || (ud.a = { ph: 0, t: Math.random() * 20, v: 0, move: 0, air: 0, aim: 0, talk: 0, sit: 0, ride: 0, dead: 0, land: 0, hipY: HIP - 0.012, pitch: 0, blade: 0, block: 0, stag: 0, cast: 0, sw: 0, two: 0, first: true });
  dt = Math.min(dt || 0, 0.1);
  const ease = (k, target, rate) => { st[k] = st.first && dt === 0 ? target : damp(st[k], target, rate, dt); };
  const speed = s.speed || 0, wasAir = st.air;
  ease('v', speed, 8); ease('move', smooth(0.05, 0.6, Math.abs(speed)), 9); ease('air', s.air ? 1 : 0, 10); ease('aim', clamp(+s.aim || 0, 0, 1), 14);
  ease('talk', s.talk ? 1 : 0, 6); ease('sit', s.sit ? 1 : 0, 7); ease('ride', s.ride ? 1 : 0, 7); ease('dead', clamp(+s.dead || 0, 0, 1), 9); ease('pitch', clamp(s.pitch || 0, -1.2, 1.2), 18);
  ease('blade', clamp(+s.blade || 0, 0, 1), 10); ease('block', clamp(+s.block || 0, 0, 1), 16); ease('stag', clamp(+s.stagger || 0, 0, 1), 12); ease('cast', clamp(+s.cast || 0, 0, 1), 14);
  if (s.swing) { st.sk = s.swing.kind; st.sT = clamp(+s.swing.t || 0, 0, 1); }
  ease('sw', s.swing ? 1 : 0, 22); ease('two', (s.blade && (ud.bladeForm === 'counterpoise' || ud.bladeForm === 'ballast')) || (s.swing && s.swing.kind === 'heavy' && ud.bladeForm !== 'duet') ? 1 : 0, 14);
  st.first = false;
  if (wasAir > 0.5 && !s.air) st.land = 1;
  st.land = damp(st.land, 0, 7, dt); st.t += dt;
  const av = Math.abs(st.v), run = smooth(2.2, 4.8, av), sc = root.scale.x;
  const cycle = clamp(0.95 + av * 0.27, 1.05, 2.7), beta = lerp(0.6, 0.3, run);
  st.ph = (st.ph + dt * st.v / (cycle * sc) + 1) % 1;
  const sit = st.sit, ride = st.ride, ground = (1 - sit) * (1 - ride), air = st.air * ground, move = st.move * ground * (1 - air), aim = st.aim;
  const dead = st.dead, buckle = smooth(0, 0.45, dead), fall = Math.pow(smooth(0.22, 1, dead), 1.6), alive = 1 - smooth(0, 0.3, dead);
  const ph = st.ph * TAU, br = Math.sin(st.t * 1.7), sway = Math.sin(st.t * 0.55);

  // feet: stance slides back at ground speed, swing arcs forward
  const half = Math.min(beta * cycle / 2, 0.42), feet = [];
  let hipMax = HIP - lerp(0.012, 0.035 + 0.02 * run, move);
  for (const [side, off] of [[1, 0], [-1, 0.5]]) {
    const p = (st.ph + off) % 1; let z, y = 0, pitch = 0;
    if (p < beta) {
      const k = p / beta; z = half * (1 - 2 * k);
      pitch = -0.26 * (1 - smooth(0, 0.18, k)) * (1 - run) + smooth(0.68, 1, k) * (0.5 + 0.2 * run);
    } else {
      const k = (p - beta) / (1 - beta); z = -half + 2 * half * smooth(0, 1, k) - run * 0.16 * Math.sin(PI * k) * (1 - k);
      y = Math.sin(PI * Math.pow(k, lerp(1, 0.7, run))) * lerp(0.085, 0.3, run);
      pitch = lerp(0.62 + 0.55 * run, -0.26 * (1 - run), smooth(0.0, 0.9, k));
    }
    z = z * move + 0.03 * run * move + (1 - move) * (side > 0 ? 0.035 : -0.02); y *= move; pitch *= move;
    const x = side * lerp(0.108 + (aim > 0 ? 0.03 * aim : 0), 0.078, move);
    z += (1 - move) * aim * side * 0.13;
    // lift the ankle so a tipped sole never goes through the floor
    const lift = Math.max(0, pitch > 0 ? 0.17 * Math.sin(pitch) + ANKLE * (Math.cos(pitch) - 1) : -0.08 * Math.sin(pitch) + ANKLE * (Math.cos(pitch) - 1));
    y += ANKLE + lift;
    if (p < beta || move < 0.5) hipMax = Math.min(hipMax, y + 0.01 + Math.sqrt(Math.max(0.2, (THIGH + SHIN - 0.004) ** 2 - z * z)));
    feet.push({ side, x, y, z, pitch });
  }
  // hips
  let hy = hipMax + run * move * 0.035 * Math.abs(Math.sin(ph)) - st.land * 0.14 * ground - aim * 0.045 * ground;
  hy = lerp(hy, HIP, air); hy = lerp(hy, 0.53, sit); hy = lerp(hy, 0.62, ride); hy -= buckle * 0.3 * (1 - fall); hy = lerp(hy, HIP - 0.02, fall);
  const hx = (Math.sin(ph) * 0.028 * (1 - run * 0.6) * move + sway * 0.012 * (1 - move) * (1 - aim)) * ground * alive;
  const yaw = -Math.cos(ph) * (0.09 + 0.05 * run) * move * (1 - aim * 0.7);
  j.hips.position.set(hx, hy, -sit * 0.1 - ride * 0.08);
  j.hips.rotation.set(0, yaw, Math.sin(ph) * 0.045 * move - sway * 0.015 * (1 - move) * ground);

  const lean = (0.035 + av * 0.012 + run * 0.14) * move + air * 0.08 + st.land * 0.2;
  j.torso.rotation.set(
    lean * (1 - aim * 0.5) + br * 0.012 + ride * 0.55 + sit * -0.04 - aim * st.pitch * 0.25 + st.talk * 0.02 * Math.sin(st.t * 2.3) + buckle * 0.45 * (1 - fall),
    -yaw * 2.1 - aim * 0.24 * ground, -j.hips.rotation.z * 0.8);
  j.torso.position.y = br * 0.003 * (1 - move);
  j.head.rotation.set(
    -j.torso.rotation.x * 0.7 - aim * st.pitch * 0.55 + st.talk * Math.sin(st.t * 3.1) * 0.06 + buckle * 0.3 * (1 - fall) - fall * 0.15,
    yaw * 1.1 + aim * 0.22 + (1 - move) * (1 - aim) * Math.sin(st.t * 0.31) * Math.sin(st.t * 0.17) * 0.45 * alive + st.talk * Math.sin(st.t * 1.3) * 0.12,
    st.talk * Math.sin(st.t * 1.9) * 0.05 + fall * 0.35);

  // arms, free swing
  const swing = Math.cos(ph) * (0.34 + run * 0.55) * move;
  for (const [side, S_] of [[1, 'L'], [-1, 'R']]) {
    const arm = j['arm' + S_], fore = j['fore' + S_], sw = swing * side;
    let ax = sw + br * 0.012 + 0.02, az = side * (0.105 + br * 0.008 + run * 0.05), ex = -0.17 - run * 1.15 * move - Math.max(0, -sw) * 0.45;
    if (side < 0 && j.gun.visible) { ax = lerp(ax, -0.18 + sw * 0.35, 0.8); ex = lerp(ex, lk.trooper || lk.gun === 'carbine' ? -0.95 : -0.35, 0.85); }
    const tk = st.talk * (side < 0 ? 1 : 0.55) * (1 - move * 0.6), gest = Math.sin(st.t * (side < 0 ? 2.6 : 1.7) + side);
    ax += tk * (-0.32 - 0.18 * gest); ex += tk * (-0.95 - 0.4 * Math.sin(st.t * 3.3 + side * 2)); az += tk * side * 0.08;
    ax = lerp(ax, -0.35, air); az = lerp(az, side * 0.6, air); ex = lerp(ex, -0.7, air);
    ax = lerp(ax, -0.38, sit); ex = lerp(ex, -0.85, sit); az = lerp(az, side * 0.04, sit);
    ax = lerp(ax, 0.25 * side, buckle * (1 - fall)); ax = lerp(ax, -0.1, fall); az = lerp(az, side * (side > 0 ? 1.25 : 0.7), fall); ex = lerp(ex, side > 0 ? -0.7 : -0.25, buckle);
    arm.rotation.set(ax, 0, az); fore.rotation.set(ex, 0, 0);
  }

  // melee: stance, twist and knock-back over the free pose
  const bl = st.blade * alive, blk = st.block * alive, stag = st.stag * alive, cast = st.cast * alive, mel = Math.max(bl, blk, st.sw * alive);
  let SW = null, sK = 0, sW = 0;
  if (mel > 0.001 || stag > 0.001 || cast > 0.001) {
    let ty = bl * 0.2 * (1 - move * 0.5) * (1 - blk * 0.5), tx = 0, punch = 0;
    if (st.sw > 0.001) {
      SW = FORM_POSES[ud.bladeForm]?.[st.sk] || SWINGS[st.sk] || SWINGS[0]; const t = st.sT, strike = smooth(SW[9], SW[10], t), wind = smooth(0, SW[9], t) * (1 - smooth(SW[9], SW[9] + 0.1, t));
      sK = strike - 0.1 * wind; sW = st.sw * alive * (1 - smooth(0.72, 1, t)); punch = strike * sW;
      ty = lerp(ty, lerp(SW[0], SW[2], sK) * 0.5, sW); tx = SW[11] * (punch - 0.5 * wind * sW);
    }
    ty -= cast * 0.3; ty += stag * 0.2; tx -= stag * 0.38;
    j.torso.rotation.x += tx; j.torso.rotation.y += ty * 0.75; j.hips.rotation.y += ty * 0.25;
    j.head.rotation.x -= tx * 0.5 + stag * 0.22; j.head.rotation.y -= ty * 0.6;
    j.hips.position.y -= 0.03 * bl * (1 - move) + 0.03 * punch + 0.06 * stag; j.hips.position.z += 0.07 * punch - 0.1 * stag;
    for (const f of feet) { f.z -= f.side * 0.09 * bl * (1 - move); f.x += f.side * 0.025 * bl * (1 - move); }
    const gl = bl * (1 - move * 0.6) * 0.7;
    j.armL.rotation.x = lerp(j.armL.rotation.x, -0.3, gl); j.armL.rotation.z = lerp(j.armL.rotation.z, 0.28, gl); j.foreL.rotation.x = lerp(j.foreL.rotation.x, -1, gl);
    if (stag > 0.001) for (const [side, S_] of [[1, 'L'], [-1, 'R']]) {
      const arm = j['arm' + S_], fore = j['fore' + S_];
      arm.rotation.x = lerp(arm.rotation.x, -0.55, stag); arm.rotation.z = lerp(arm.rotation.z, side * 0.85, stag); fore.rotation.x = lerp(fore.rotation.x, -0.5, stag);
    }
  }

  // aiming and handlebars
  const armed = aim * alive, long = lk.trooper || lk.gun === 'carbine';
  qT.copy(j.hips.quaternion).multiply(j.torso.quaternion); q3.copy(qT).invert();
  const toTorso = p => p.sub(j.hips.position).applyQuaternion(q2.copy(j.hips.quaternion).invert()).sub(j.torso.position).applyQuaternion(q2.copy(j.torso.quaternion).invert());
  if (ride > 0.001) for (const side of [1, -1]) {
    const S_ = side > 0 ? 'L' : 'R';
    T.set(side * 0.24, 0.9, 0.46); toTorso(T); hR.copy(T);
    ik(j['arm' + S_], j['fore' + S_], hR, pole.set(side, -0.4, -0.5), UPPER, FORE, -1, ride * alive);
  }
  dir.set(0, Math.sin(st.pitch), Math.cos(st.pitch));
  if (armed > 0.001) {
    S.set(0, 0.45, 0).applyQuaternion(j.torso.quaternion).applyQuaternion(j.hips.quaternion).add(j.hips.position);
    hR.copy(S).addScaledVector(dir, long ? 0.31 : 0.48); hR.x -= long ? 0.11 : 0.055; hR.y -= long ? 0.06 : 0;
    hL.copy(hR).addScaledVector(dir, long ? 0.19 : -0.02); hL.x += long ? 0.05 : 0.052; hL.y -= long ? 0.01 : 0.02;
    toTorso(hR); toTorso(hL);
    ik(j.armR, j.foreR, hR, pole.set(-0.8, -0.7, -0.15), UPPER, FORE, -1, armed);
    ik(j.armL, j.foreL, hL, pole.set(0.8, -0.8, 0), UPPER, FORE, -1, armed);
  }
  // muzzle follows the aim direction exactly
  j.gun.rotation.set(PI / 2, 0, 0);
  if (armed > 0.001) {
    q1.copy(qT).multiply(j.armR.quaternion).multiply(j.foreR.quaternion).invert();
    q2.setFromEuler(eu.set(-st.pitch, 0, 0)); j.gun.quaternion.slerp(q1.multiply(q2), armed);
  }
  if (ud.holstered) ud.holstered.visible = !j.gun.visible;

  // blade hand: guard, block and swings are a hand position and a blade direction in root space, eased, then solved
  if (j.blade) j.blade.rotation.set(PI / 2, 0, 0); if (j.bladeOff) j.bladeOff.rotation.set(PI / 2, 0, 0);
  if (mel > 0.001 || cast > 0.001) bC.set(0, 0.45, 0).applyQuaternion(j.torso.quaternion).applyQuaternion(j.hips.quaternion).add(j.hips.position);
  if (mel > 0.001) {
    const car = run * move;
    bP.set(lerp(-0.12, -0.3, car), lerp(-0.22, -0.4, car), lerp(0.34, 0.08, car));
    faceQ(bQ, bD.set(lerp(0.2, -0.15, car), lerp(0.7, -0.45, car), lerp(0.7, -0.85, car)), bH.set(0.8, 0.5 * car, 0.6 * (1 - car))); // the flat is turned to show from behind
    if (blk > 0.001) { bP.lerp(bA.set(-0.3, 0.02, 0.36), blk); bQ.slerp(faceQ(bQ2, bD.set(0.75, 0.6, 0.22), bH.set(0, 1, 0)), blk); }
    if (sW > 0.001) {
      polar(bA, lerp(SW[0], SW[2], sK), lerp(SW[1], SW[3], sK)).multiplyScalar(SW[8]); bA.x -= 0.08; bA.y -= 0.06; bA.z += 0.02; bP.lerp(bA, sW);
      const k2 = sK + 0.03; polar(bD, lerp(SW[4], SW[6], sK), lerp(SW[5], SW[7], sK)); polar(bH, lerp(SW[4], SW[6], k2), lerp(SW[5], SW[7], k2)).sub(bD);
      bQ.slerp(faceQ(bQ2, bD, bH), sW);
    }
    if (!st.bp) { st.bp = V3(); st.bq = new THREE.Quaternion(); }
    const kf = !(st.mw > 0.01) || dt === 0 ? 1 : 1 - Math.exp(-60 * dt);
    st.bp.lerp(bP, kf); st.bq.slerp(bQ, kf);
    const wR = mel * (1 - stag * 0.75), wL = st.two * wR * (1 - cast);
    hR.copy(bC).add(st.bp); toTorso(hR);
    ik(j.armR, j.foreR, hR, pole.set(-0.8, -0.7, -0.15), UPPER, FORE, -1, wR);
    if (wL > 0.001) { hL.set(0, 0, -0.085).applyQuaternion(st.bq).add(st.bp).add(bC); toTorso(hL); ik(j.armL, j.foreL, hL, pole.set(0.8, -0.8, 0), UPPER, FORE, -1, wL); }
    if (j.blade) { q1.copy(qT).multiply(j.armR.quaternion).multiply(j.foreR.quaternion).invert(); j.blade.quaternion.slerp(q1.multiply(st.bq), wR); }
    if (j.bladeOff) {
      const separate = wR * (1 - cast), beat = sW > .001 ? sK : 0;
      // Offhand keeps a separate arc with an opposite, offset beat, not a
      // second blade clipped into the same hand.
      hL.set(lerp(.23,.38,beat), lerp(-.22,.11,blk), lerp(.24,.36,beat)).add(bC); toTorso(hL);
      ik(j.armL,j.foreL,hL,pole.set(.8,-.65,.05),UPPER,FORE,-1,separate);
      const turn = st.sk === 1 ? lerp(-1.15,1.2,beat) : lerp(.95,-.75,beat);
      polar(bD, turn, .38 + .18 * blk); faceQ(bQ2,bD,bH.set(.6,1,.1));
      q1.copy(qT).multiply(j.armL.quaternion).multiply(j.foreL.quaternion).invert(); j.bladeOff.quaternion.slerp(q1.multiply(bQ2),separate);
    }
  }
  st.mw = mel;
  // off hand thrust out along the look direction
  if (cast > 0.001) {
    hL.copy(bC).addScaledVector(dir, 0.5); hL.x += 0.13; hL.y -= 0.04; toTorso(hL);
    ik(j.armL, j.foreL, hL, pole.set(0.5, -1, -0.2), UPPER, FORE, -1, cast);
  }

  // legs
  for (const f of feet) {
    const S_ = f.side > 0 ? 'L' : 'R', leg = j['leg' + S_], shin = j['shin' + S_], foot = j['foot' + S_];
    let { x, y, z, pitch } = f;
    x = lerp(x, f.side * 0.11, air); y = lerp(y, f.side > 0 ? 0.36 : 0.2, air); z = lerp(z, f.side > 0 ? 0.2 : -0.17, air); pitch = lerp(pitch, f.side > 0 ? 0.15 : 0.55, air);
    x = lerp(x, f.side * 0.14, sit); y = lerp(y, ANKLE, sit); z = lerp(z, f.side > 0 ? 0.36 : 0.3, sit); pitch *= 1 - sit;
    x = lerp(x, f.side * 0.19, ride); y = lerp(y, 0.24, ride); z = lerp(z, 0.27, ride); pitch = lerp(pitch, 0.1, ride);
    x = lerp(x, f.side * 0.17, fall); y = lerp(y, f.side > 0 ? 0.075 : 0.13, fall); z = lerp(z, f.side > 0 ? -0.01 : 0.03, fall); pitch = lerp(pitch, 0.5, fall);
    T.set(x, y, z).sub(j.hips.position).applyQuaternion(q2.copy(j.hips.quaternion).invert()); hR.copy(T);
    leg.quaternion.identity(); shin.quaternion.identity();
    ik(leg, shin, hR, pole.set(f.side * (0.06 + sit * 0.1 + ride * 0.45), 0, 1), THIGH, SHIN, 1, 1);
    q1.copy(j.hips.quaternion).multiply(leg.quaternion).multiply(shin.quaternion).invert();
    foot.quaternion.copy(q1).multiply(q2.setFromEuler(eu.set(pitch, f.side * (0.1 * (1 - move) + 0.3 * fall), 0)));
  }

  root.rotation.x = -fall * PI / 2;
  root.position.y = fall * (lk.pack ? 0.25 : 0.14) * sc;
  if (ud.cloth) drape(ud.cloth, j, st, dt, fall);
}

// ---------------------------------------------------------------- crowd (instanced; near-white so instance colour tints)
export function crowdParts() {
  const W = 0xe6e6e6, D = 0xa8a8a8, K = 0x55555a;
  const one = fn => { const k = new Kit(); fn(k); return soften(Kit.merge([...k.l, ...k.g])); };
  const head = sp => one(k => headGeo(k, { species: sp, skin: { human: 0xc48a64, horned: 0xa8664c, crested: 0x8d9478, finned: 0x6f98a0, automaton: 0xa9a293 }[sp], hair: 0x2a1f1a, hairStyle: sp === 'human' ? 0 : -1, coat2: W, grunt: true }, true));
  return {
    torso: one(k => {
      const R = [[0, 0.14, 0.096], [0.13, 0.116, 0.084], [0.36, 0.182, 0.118], [0.5, 0.214, 0.108], [0.565, 0.19, 0.09], [0.632, 0.055, 0.05]], zf = (x, y) => front(R, 0.8, x, y);
      L(k, W, R, 8, 0.8, 3, 0.5);
      L(k, K, [[-0.08, 0.09, 0.066], [-0.045, 0.137, 0.096], [0.06, 0.145, 0.104]], 8, 0.8, 3, 0.5);
      ribbon(k, D, zf, [[0, 0.07], [0, 0.5]], 0.018, 0.005, 0.2); for (const s of [-1, 1]) ribbon(k, D, zf, [[s * 0.02, 0.45], [s * 0.065, 0.59]], 0.032, 0.008, 0.2);
        L(k, D, [[0.6, 0.07, 0.066], [0.665, 0.062, 0.06]], 8, 1, 0); // collar
        L(k, K, [[0.045, 0.15, 0.108], [0.085, 0.14, 0.1]], 8, 0.8, 0, 0.5); // belt
        L(k, W, [[-0.075, 0.168, 0.12], [0.046, 0.147, 0.106]], 8, 0.8, 0, 0.5); // coat hem
    }),
    robe: one(k => {
      L(k, W, [[-0.56, 0.22, 0.17], [-0.2, 0.17, 0.125], [0.1, 0.14, 0.1], [0.34, 0.178, 0.12], [0.53, 0.205, 0.105], [0.63, 0.06, 0.058]], 9, 0.85);
      L(k, D, [[0.06, 0.149, 0.11], [0.12, 0.147, 0.108]], 9, 0.85, 0); B(k, 0, -0.24, 0.158, 0.02, 0.62, 0.012, D, { rx: -0.11 });
    }),
    head: { human: head('human'), horned: head('horned'), crested: head('crested'), finned: head('finned'), automaton: head('automaton') },
    arm: one(k => { L(k, W, [[0.055, 0.042, 0.046], [0.008, 0.068, 0.07], [-0.3, 0.05, 0.052], [-0.5, 0.032, 0.035]], 6); L(k, D, [[-0.51, 0.046, 0.05], [-0.45, 0.044, 0.048]], 6, 1, 0); B(k, 0, -0.56, 0, 0.038, 0.12, 0.064, D); }),
    leg: one(k => { L(k, W, [[0.04, 0.05, 0.055], [-0.02, 0.082, 0.086], [-0.42, 0.062, 0.066], [-0.74, 0.042, 0.046]], 6); B(k, 0, -0.74, 0.004, 0.1, 0.12, 0.12, K); B(k, 0, -0.82, 0.05, 0.108, 0.06, 0.22, K); }),
  };
}

// ---------------------------------------------------------------- looks
const base = (o) => ({ species: 'human', skin: 0xc48a64, hair: 0x231a16, hairStyle: 0, coat: 0x6a6258, coat2: 0xb59a78, trousers: 0x34343c, armor: 0, pack: false, gun: false, height: 1.8, ...o });
export const LOOKS = {
  hero: base({ hero: true, hairStyle: 1, coat: 0xa63f27, coat2: 0x3b3a40, trousers: 0x3a3d47, boot: 0x3d2c22, scarf: 0xd8c9a6, glove: 0x3a2a22, pack: true, armor: 1, collar: 0x7c2f20 }),
  trooper: base({ trooper: true, grunt: true, coat: 0x2b2b35, coat2: 0x3a3947, trousers: 0x24242d, boot: 0x1d1c22, glove: 0x1f1e26, armor: 2, gun: true, height: 1.88, build: 1.06 }),
  officer: base({ officer: true, grunt: true, tails: true, stern: true, coat: 0x2b2b35, coat2: 0x8f8aa0, trousers: 0x23232b, sash: 0x6c4aa8, glove: 0x18171d, boot: 0x17161b, hair: 0x55504c, armor: 1, height: 1.84 }),
  rebel: base({ grunt: true, skin: 0x9a6748, hairStyle: 4, coat: 0x7a6a52, coat2: 0x8a4a32, trousers: 0x4a453a, poncho: 0xb7a58a, lens: 0xffa53d, glove: 0x4b3527, gun: 'carbine', pouches: true, height: 1.77 }),
  thug: base({ grunt: true, skin: 0xb27855, hairStyle: -1, coat: 0x45423f, coat2: 0x6b1f24, vest: 0x2a2420, bare: true, sleeve: 0x45423f, trousers: 0x3b3730, hat: 'band', hatColor: 0x6b1f24, beard: true, stern: true, build: 1.16, jaw: 1.15, gun: true, height: 1.86, pad: 0x55565c }),
  hookman: base({ grunt: true, species: 'horned', skin: 0x8a5a48, bone: 0xd8ccb4, coat: 0x6b1f24, coat2: 0x2a2420, vest: 0x2a2420, trousers: 0x2c2a2a, glove: 0x1c1a1c, pad: 0xc4392c, padSide: 'L', hairStyle: -1, stern: true, build: 1.2, jaw: 1.15, height: 1.96 }),
  odessa: base({ skin: 0x7a4a34, hair: 0xb9b2a8, hairStyle: 2, coat: 0x2b6e73, coat2: 0xe8dcc0, trousers: 0x2f333a, scarf: 0xc4562a, tails: true, height: 1.72, build: 0.94 }),
  'ressa-race': base({species:'human',skin:0x966953,hair:0x252529,hairStyle:2,coat:0x526d6c,coat2:0xd99464,hat:'goggles',trousers:0x3c3534,height:1.71,build:.96}),
  brannik: base({ species: 'horned', skin: 0x9c5a44, coat: 0x5c4a36, coat2: 0x2f2b28, apron: 0x6e5a40, bare: true, trousers: 0x3c3830, build: 1.22, jaw: 1.2, height: 1.9, hairStyle: -1 }),
  tamsin: base({ skin: 0xe0ab85, hair: 0x9a3f22, hairStyle: 4, coat: 0x44606a, coat2: 0xd9a441, trousers: 0x2d2f38, hat: 'goggles', pouches: true, glove: 0x4b3527, height: 1.68, build: 0.92 }),
  fennimore: base({ species: 'crested', skin: 0x8d9478, coat: 0x4a2f48, coat2: 0xd9a441, robe: true, sash: 0xd9a441, trousers: 0x32253a, height: 1.86, build: 0.95 }),
  quill: base({ species: 'finned', skin: 0x6f98a0, fin: 0xd08a5a, coat: 0x8a4a32, coat2: 0xe8dcc0, vest: 0x3a3430, trousers: 0x383640, hairStyle: -1, height: 1.7, build: 0.9, pouches: true }),
  ledger: base({ species: 'automaton', skin: 0xb3aa96, coat: 0x2b6e73, coat2: 0xd9a441, glow: 0xffb45a, height: 1.76 }),
  sable: base({ skin: 0xd9a582, hair: 0x14131a, hairStyle: 3, coat: 0x1f2028, coat2: 0x6b1f24, trousers: 0x1c1c22, tails: true, glove: 0x15141a, sash: 0x6b1f24, height: 1.78, build: 0.93 }),
  ngozi: base({ skin: 0x6b4030, hair: 0x17110e, hairStyle: 2, coat: 0xe8dcc0, coat2: 0x2b6e73, trousers: 0x4a4e58, sash: 0x2b6e73, hat: 'band', hatColor: 0xd9a441, height: 1.74 }),
  cassius: base({ species: 'crested', skin: 0xa59a86, bone: 0xe4d9bd, coat: 0x6b1f24, coat2: 0xd9a441, officer: false, tails: true, trousers: 0x2a2228, scarf: 0xe8dcc0, height: 1.88 }),
  pim: base({ skin: 0xd59a72, hair: 0x6a4426, hairStyle: 1, coat: 0x6f7a46, coat2: 0xd9a441, trousers: 0x4a4038, hat: 'cap', hatColor: 0x8a4a32, patch: 0xd9a441, height: 1.52, build: 0.88 }),
  marsh: base({ skin: 0xc99470, hair: 0x8d8882, hairStyle: 0, beard: true, coat: 0x4d5a44, coat2: 0x9b8a6a, trousers: 0x3a3830, hat: 'brim', hatColor: 0x5a4a34, tails: true, height: 1.82 }),
  jinx: base({ species: 'horned', skin: 0xc08a58, bone: 0x3a2f30, coat: 0x2f2b3c, coat2: 0xe0622d, trousers: 0x2b2d36, vest: 0xe0622d, scarf: 0x2b6e73, pouches: true, hairStyle: -1, height: 1.66, build: 0.9 }),
  anwe: base({ officer: true, stern: true, skin: 0xb98562, hair: 0x1c1816, coat: 0x2e3140, coat2: 0x8f8aa0, trousers: 0x23232b, sash: 0xc4304a, height: 1.74 }),
  sarrow: base({ species: 'crested', robe: true, skin: 0x8fb0a0, bone: 0xe4d9bd, coat: 0x45217a, coat2: 0x8f8aa0, trousers: 0x23232b, sash: 0xa06bff, height: 1.92 }),
  ilse: base({ robe: true, skin: 0xd8b098, hair: 0xc9c6c0, hairStyle: 1, coat: 0x3a4a5a, coat2: 0x6fb8b0, trousers: 0x2a3038, height: 1.66 }),
  quellan: base({ species: 'finned', tails: true, skin: 0x5b7fa0, coat: 0x23252e, coat2: 0x46e8ff, trousers: 0x23232b, sash: 0xc4304a, height: 1.82 }),
  hale: base({ officer: true, robe: true, stern: true, skin: 0xe2bfa4, hair: 0xc9c6c0, coat: 0x34303f, coat2: 0x8f8aa0, trousers: 0x23232b, sash: 0xa06bff, collar: 0x8f8aa0, glove: 0x2b2b35, height: 1.87, build: 0.96 }),
  moth: base({ species: 'finned', skin: 0x9a8fb0, fin: 0xd8cbe0, coat: 0x55545e, coat2: 0x3a3944, trousers: 0x33323a, hat: 'hood', hatColor: 0x6a6470, poncho: 0x6a6470, height: 1.69, build: 0.92, hairStyle: -1 }),
  grist: base({ species: 'horned', skin: 0x7d5648, coat: 0x4a4440, coat2: 0x8a4a32, vest: 0x5a3a2a, pad: 0x7d8590, padSide: 'R', trousers: 0x34302c, beard: true, hair: 0x1c1614, stern: true, build: 1.18, height: 1.93, hairStyle: -1 }),
  varro: base({ skin: 0xa9714f, hair: 0x9d9890, hairStyle: 0, beard: true, coat: 0xb7a58a, coat2: 0xc4562a, trousers: 0x40424a, sash: 0xc4562a, pad: 0xc4562a, padSide: 'R', tails: true, glove: 0x4b3527, height: 1.86, build: 1.05 }),
  deke: base({ skin: 0xd8a47c, hair: 0x4a2f1c, hairStyle: 1, coat: 0xc4762f, coat2: 0xe8dcc0, trousers: 0xb06a2c, hat: 'goggles', lens: 0xffa53d, scarf: 0x2b6e73, patch: 0xe8dcc0, pouches: true, glove: 0x332a24, height: 1.8 }),
  quartermaster: base({ species: 'crested', skin: 0x9c8468, coat: 0x8b7a5c, coat2: 0xc4562a, apron: 0x45484f, trousers: 0x3c3a36, pouches: true, build: 1.1, height: 1.78 }),
  hob: base({ species: 'horned', skin: 0xb8785a, coat: 0x8a4a32, coat2: 0xe8dcc0, apron: 0xd8d0bc, bare: true, trousers: 0x3a3634, hairStyle: -1, build: 1.2, height: 1.66 }),
  trader: base({ species: 'crested', skin: 0x7e8f86, coat: 0x2f5a48, coat2: 0xd9a441, robe: true, scarf: 0xd9a441, trousers: 0x2c3330, pouches: true, height: 1.8 }),
  bar: base({ species: 'finned', skin: 0x5f8f86, fin: 0xe0a060, coat: 0x2c2a33, coat2: 0xe8dcc0, vest: 0x6b1f24, sleeve: 0xd8d2c4, trousers: 0x25242b, hairStyle: -1, height: 1.76 }),
  oriel: base({ species: 'crested', skin: 0x8fa494, bone: 0xe4d9bd, coat: 0x2f4f58, coat2: 0xc9973f, robe: true, sash: 0xc9973f, trousers: 0x2c3338, height: 1.84 }),
  wenna: base({ species: 'finned', skin: 0x8a9ab8, fin: 0xd8b060, coat: 0x6a3a48, coat2: 0xe8dcc0, robe: true, scarf: 0x3f8a7a, trousers: 0x34303a, height: 1.66, build: 0.9, hairStyle: -1 }),
  tobin: base({ skin: 0xc08a62, hair: 0x2a1c12, hairStyle: 1, coat: 0x3f8a7a, coat2: 0xe8dcc0, trousers: 0x40404c, scarf: 0xd9a441, pack: true, height: 1.76, build: 0.9 }),
  ossel: base({ officer: true, stern: true, tails: true, skin: 0xd8b098, hair: 0x8d8882, hairStyle: 0, coat: 0x25252e, coat2: 0x8f8aa0, trousers: 0x1f1f27, sash: 0xa06bff, glove: 0x18171d, height: 1.8, build: 1.1 }),
  rusk: base({ species: 'horned', skin: 0x96604c, coat: 0xc98a3a, coat2: 0x6a5a3a, trousers: 0xa86a2c, beard: true, hair: 0x6a625c, hairStyle: -1, height: 1.79, build: 1.05 }),
  mirel: base({ skin: 0x8a5a42, hair: 0x17110e, hairStyle: 3, coat: 0x5a5060, coat2: 0x9a8a70, trousers: 0x33323a, hat: 'hood', hatColor: 0x6a5a68, poncho: 0x6a5a68, height: 1.69, build: 0.92 }),
  brisk: base({ species: 'horned', skin: 0xb07058, coat: 0x6a4a58, coat2: 0xd9a441, apron: 0xd8cfb8, bare: true, trousers: 0x3c3430, hairStyle: -1, build: 1.2, height: 1.65 }),
  cobb: base({ skin: 0xc49070, hair: 0xb9b2a8, hairStyle: 0, beard: true, coat: 0x7a4a30, coat2: 0x55585e, trousers: 0x38342e, hat: 'goggles', lens: 0xffa53d, pouches: true, glove: 0x332a24, height: 1.74, build: 1.08 }),
  ames: base({ species: 'automaton', skin: 0xc8bfa4, coat: 0x8a3a30, coat2: 0xc9973f, glow: 0x7ad8c0, height: 1.8 }),
  contact: base({ skin: 0xb07c5c, hair: 0x1a1412, coat: 0x3d4650, coat2: 0x59606a, trousers: 0x2c3038, hat: 'hood', hatColor: 0x4a5560, scarf: 0x8a4a32, tails: true, glove: 0x23242a, height: 1.75 }),
};
