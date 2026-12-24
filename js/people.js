// Character rigs: lofted low-poly people, one mesh per joint, procedural animation.
import { THREE, Kit, V3, clamp, lerp, damp, smooth } from './core.js';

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

// ---------------------------------------------------------------- heads (origin at neck base)
function hair(k, lk, lo) {
  const h = lk.hair, s = lk.hairStyle ?? 0, n = lo ? 6 : 8;
  if (s < 0) return;
  // skull cap, set back so the face stays clear
  L(k, h, [[0.208, 0.09, 0.084, -0.026], [0.25, 0.089, 0.1, -0.012], [0.285, 0.064, 0.076, -0.01], [0.3, 0.022, 0.03, -0.008]], n, 1, 2, 0.5);
  L(k, h, [[0.12, 0.062, 0.035, -0.066], [0.17, 0.088, 0.05, -0.056], [0.215, 0.09, 0.07, -0.038]], lo ? 6 : 8, 1, 1);
  if (lo) { if (s === 3) B(k, 0, 0.11, -0.085, 0.17, 0.16, 0.05, h); if (s === 2) B(k, 0, 0.25, -0.11, 0.07, 0.07, 0.06, h); return; }
  if (s === 1) { // messy tufts
    const T = [[-0.05, 0.268, 0.068, 0.5, -0.5, 0.075], [0.005, 0.28, 0.078, 0.75, -0.9, 0.09], [0.05, 0.27, 0.062, 0.4, -0.7, 0.07], [-0.075, 0.262, 0.0, -0.1, 0.8, 0.07], [0.078, 0.258, -0.01, -0.2, -0.9, 0.07],
      [0.01, 0.3, -0.03, -0.7, 0.1, 0.07], [0, 0.265, -0.095, -1.7, 0, 0.07]];
    for (const [x, y, z, rx, rz, l] of T) CY(k, x, y, z, 0.002, 0.03, l, h, 3, { rx, rz });
  } else if (s === 2) { L(k, h, [[0.215, 0.025, 0.025, -0.105], [0.25, 0.048, 0.048, -0.115], [0.292, 0.026, 0.026, -0.105]], 7); B(k, 0.01, 0.268, 0.062, 0.12, 0.028, 0.05, h, { rx: 0.35, rz: 0.12 }); }
  else if (s === 3) {
    L(k, h, [[0.02, 0.085, 0.022, -0.085], [0.1, 0.105, 0.04, -0.074], [0.2, 0.094, 0.05, -0.055]], 8, 0.7);
    for (const x of [-0.087, 0.087]) B(k, x, 0.15, 0.015, 0.022, 0.17, 0.06, h, { rz: x > 0 ? 0.06 : -0.06 });
    B(k, -0.02, 0.262, 0.072, 0.12, 0.026, 0.045, h, { rx: 0.3, rz: -0.18 });
  } else if (s === 4) { L(k, h, [[0.04, 0.012, 0.012, -0.13], [0.14, 0.033, 0.03, -0.135], [0.23, 0.022, 0.022, -0.1]], 6); CY(k, 0, 0.226, -0.103, 0.026, 0.026, 0.022, lk.coat2, 6, { rx: 0.9 }); }
  else B(k, 0.012, 0.268, 0.066, 0.12, 0.022, 0.045, h, { rx: 0.3, rz: 0.08 });
}

function hat(k, lk) {
  const c = lk.hatColor ?? lk.coat2;
  if (lk.hat === 'hood') {
    L(k, c, [[0.04, 0.12, 0.085, -0.04], [0.13, 0.115, 0.09, -0.05], [0.23, 0.108, 0.094, -0.035], [0.305, 0.07, 0.08, -0.03], [0.33, 0.012, 0.02, -0.04]], 9, 1, 0);
    for (const s of [-1, 1]) B(k, s * 0.098, 0.18, 0.045, 0.028, 0.18, 0.05, c, { rz: s * 0.08 });
    B(k, 0, 0.28, 0.06, 0.15, 0.035, 0.06, c, { rx: 0.3 });
  } else if (lk.hat === 'cap') { L(k, c, [[0.232, 0.095, 0.108, -0.004], [0.285, 0.09, 0.1, -0.01], [0.31, 0.05, 0.06, -0.02]], 10, 1, 2); B(k, 0, 0.236, 0.11, 0.11, 0.012, 0.06, shade(c, 0.7), { rx: 0.18 }); }
  else if (lk.hat === 'goggles') { L(k, 0x24262e, [[0.232, 0.092, 0.107, -0.004], [0.258, 0.09, 0.103, -0.006]], 10, 1, 0); for (const x of [-0.033, 0.033]) { CY(k, x, 0.247, 0.102, 0.026, 0.026, 0.018, 0x7d8590, 7, { rx: PI / 2 }); CY(k, x, 0.247, 0.112, 0.018, 0.018, 0.006, lk.lens ?? 0x2b6e73, 7, { rx: PI / 2 }); } }
  else if (lk.hat === 'band') { L(k, c, [[0.214, 0.092, 0.108, -0.004], [0.25, 0.092, 0.106, -0.008], [0.29, 0.06, 0.072, -0.012], [0.302, 0.02, 0.02, -0.012]], 10, 1, 2); B(k, 0.04, 0.2, -0.115, 0.03, 0.09, 0.02, c, { rz: 0.35 }); }
  else if (lk.hat === 'brim') { CY(k, 0, 0.245, -0.005, 0.17, 0.175, 0.012, c, 12); L(k, c, [[0.248, 0.096, 0.11, -0.005], [0.31, 0.078, 0.09, -0.008], [0.318, 0.04, 0.05, -0.008]], 10, 1, 2); CY(k, 0, 0.262, -0.006, 0.101, 0.103, 0.022, shade(c, 0.6), 10); }
}

function face(k, lk, lo) {
  const sk = lk.skin, sp = lk.species || 'human', finned = sp === 'finned', wide = finned ? 1.13 : 1, jaw = lk.jaw ?? 1;
  L(k, shade(sk, 0.86), [[-0.02, 0.05, 0.048, -0.008], [0.1, 0.043, 0.044, -0.004]], lo ? 5 : 7, 1, 0);
  L(k, sk, [[0.066, 0.03 * jaw, 0.024, 0.058], [0.088, 0.058 * jaw, 0.066, 0.02], [0.118, 0.069 * jaw, 0.083, 0.006], [0.152, 0.081 * wide, 0.092], [0.205, 0.084 * wide, 0.097, -0.002], [0.25, 0.076 * wide, 0.09, -0.008], [0.282, 0.042, 0.052, -0.01]], lo ? 7 : 8, 0.9, 3, lo ? 0 : 0.5);
  const ex = finned ? 0.056 : 0.032, ez = finned ? 0.079 : 0.091, ry = finned ? 0.45 : 0;
  for (const s of [-1, 1]) {
    if (lo) { B(k, s * ex, 0.172, ez, 0.022, 0.012, 0.012, 0x17151a, { ry: s * ry }); continue; }
    B(k, s * ex, 0.171, ez, 0.028, 0.013, 0.012, finned ? 0xd9a441 : 0xd8d2c8, { ry: s * ry });
    B(k, s * ex, 0.171, ez + 0.0065, 0.012, 0.013, 0.003, 0x1b1512, { ry: s * ry });
    B(k, s * (ex + 0.002), 0.192, ez + 0.006, 0.042, 0.011, 0.014, sp === 'human' ? shade(lk.hair, 0.8) : shade(sk, 0.62), { rz: s * (lk.stern ? 0.22 : 0.07), ry: s * (ry || 0.18) });
    if (sp === 'human') B(k, s * 0.087, 0.162, -0.008, 0.016, 0.04, 0.026, shade(sk, 0.9), { rz: -s * 0.1 });
  }
  if (lo) return;
  L(k, shade(sk, 0.95), [[0.128, 0.018, 0.02, 0.092], [0.14, 0.012, 0.022, 0.092], [0.18, 0.005, 0.006, 0.092]], 4, 1, 1);
  B(k, 0, 0.108, 0.088, 0.038, 0.008, 0.008, shade(sk, 0.55));
  if (lk.beard) L(k, lk.hair, [[0.052, 0.034, 0.028, 0.056], [0.078, 0.066, 0.07, 0.024], [0.103, 0.072, 0.084, 0.008]], 8, 0.9, 1);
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
    L(k, bone, [[0.2, 0.02, 0.135, -0.022], [0.3, 0.018, 0.1, -0.026], [0.385, 0.012, 0.07, -0.062], [0.465, 0.003, 0.016, -0.125]], 6, 1, 2);
    if (!lo) { B(k, 0, 0.224, 0.094, 0.022, 0.055, 0.012, shade(bone, 0.9), { rx: -0.2 }); for (const s of [-1, 1]) B(k, s * 0.063, 0.138, 0.062, 0.012, 0.012, 0.04, shade(sk, 0.7), { ry: s * 0.6, rx: -0.4 }); }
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
  L(k, c, [[0.062, 0.07, 0.08, 0.012], [0.12, 0.098, 0.105, 0.002], [0.26, 0.104, 0.108, -0.002], [0.325, 0.086, 0.09, -0.012], [0.34, 0.05, 0.055, -0.015]], 8, 0.7, 3, 0.5);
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
  const w = lk.build ?? 1, c = lk.coat, c2 = lk.coat2, dk = shade(c, 0.62);
  if (metal(lk)) {
    L(k, shade(lk.skin, 0.45), [[0.0, 0.085, 0.07], [0.17, 0.065, 0.055]], 6);
    for (const y of [0.05, 0.11]) CY(k, 0, y, 0, 0.09, 0.09, 0.022, lk.skin, 8);
    L(k, c, [[0.17, 0.11 * w, 0.085], [0.3, 0.165 * w, 0.11], [0.46, 0.17 * w, 0.11], [0.54, 0.1, 0.075]], 8, 0.7);
    B(k, 0, 0.38, 0.108, 0.13, 0.15, 0.015, c2); GLOW(k, 0, 0.41, 0.119, 0.05, 0.018, 0.006, lk.glow ?? 0xffb45a, 1.6);
    for (let i = 0; i < 3; i++) B(k, 0, 0.355 - i * 0.022, 0.119, 0.085, 0.008, 0.006, 0x24262e);
    CY(k, 0, 0.56, 0, 0.045, 0.06, 0.05, lk.skin, 8); B(k, 0, 0.36, -0.12, 0.17, 0.2, 0.04, shade(c, 0.75));
    return;
  }
  L(k, c, [[0.0, 0.14 * w, 0.098 * w], [0.12, 0.129 * w, 0.09 * w], [0.29, 0.162 * w, 0.114 * w, 0.006], [0.42, 0.184 * w, 0.116, 0.006], [0.505, 0.176 * w, 0.094, -0.004], [0.55, 0.105, 0.072, -0.006], [0.585, 0.058, 0.054, -0.006]], 8, 0.75, 3, 0.5);
  const fz = y => (y < 0.12 ? 0.09 : y < 0.29 ? lerp(0.09, 0.12, (y - 0.12) / 0.17) : 0.122) * (y < 0.3 ? w : 1) - 0.004;
  if (lk.trooper) {
    L(k, 0x3a3947, [[0.27, 0.15 * w, 0.118, 0.014], [0.36, 0.182 * w, 0.132, 0.012], [0.49, 0.168 * w, 0.112, 0.004]], 8, 0.6, 3, 0.5);
    for (let i = 0; i < 3; i++) B(k, 0, 0.215 - i * 0.055, fz(0.2) + 0.002, 0.19 - i * 0.012, 0.045, 0.02, 0x33323f);
    B(k, 0, 0.4, 0.143, 0.012, 0.14, 0.008, 0x8f8aa0); B(k, -0.085, 0.43, 0.138, 0.05, 0.02, 0.01, 0x6c4aa8);
    L(k, 0x22222b, [[0.52, 0.11, 0.09, -0.004], [0.6, 0.082, 0.078, -0.008]], 10, 0.9, 0);
    B(k, 0, 0.33, -0.135, 0.22, 0.24, 0.07, 0x26262f); for (const x of [-0.06, 0.06]) CY(k, x, 0.36, -0.175, 0.028, 0.028, 0.17, 0x44424f, 6);
    return;
  }
  // shirt, zip and lapels
  B(k, 0, 0.43, 0.108, 0.07, 0.17, 0.015, c2, { rx: -0.08 });
  for (const s of [-1, 1]) B(k, s * 0.052, 0.435, 0.116, 0.04, 0.17, 0.014, dk, { rz: -s * 0.24, rx: -0.08 });
  B(k, 0.0, 0.2, fz(0.22) + 0.002, 0.016, 0.28, 0.012, dk, { rx: 0.1 });
  
  L(k, lk.collar ?? dk, [[0.54, 0.09, 0.08, -0.008], [0.595, 0.068, 0.066, -0.016]], 8, 1, 0);
  if (lk.hero) {
    for (const s of [-1, 1]) { CY(k, s * 0.045, 0.522, 0.104, 0.014, 0.002, 0.05, 0xece3cc, 5, { rz: s * 0.3, rx: -0.15 }); }
    B(k, -0.092, 0.37, 0.118, 0.07, 0.05, 0.012, shade(c, 0.8)); 
  }
  if (lk.scarf !== undefined) {
    const s = lk.scarf;
    L(k, s, [[0.525, 0.095, 0.085, 0.004], [0.56, 0.085, 0.084, 0.002], [0.598, 0.06, 0.06, -0.006]], 6, 1, 0);
    B(k, 0.052, 0.44, 0.122, 0.055, 0.17, 0.018, s, { rz: 0.16, rx: -0.12 }); B(k, 0.035, 0.53, 0.092, 0.06, 0.04, 0.035, shade(s, 0.85));
  }
  if (lk.sash !== undefined) B(k, 0, 0.3, fz(0.32) + 0.004, 0.055, 0.45, 0.012, lk.sash, { rz: -0.66, rx: 0.04 });
  if (lk.officer) for (const s of [-1, 1]) { B(k, s * 0.135, 0.54, -0.005, 0.085, 0.022, 0.07, 0x8f8aa0, { rz: -s * 0.22 }); for (let i = 0; i < 3; i++) B(k, s * 0.04, 0.36 - i * 0.07, 0.122 - i * 0.008, 0.018, 0.018, 0.012, 0xb9b4c8); }
  if (lk.vest !== undefined) for (const s of [-1, 1]) B(k, s * 0.093 * w, 0.31, fz(0.31) - 0.004, 0.09 * w, 0.34, 0.022, lk.vest, { rz: -s * 0.08 });
  if (lk.apron !== undefined) { B(k, 0, 0.23, 0.118 * w, 0.2 * w, 0.36, 0.014, lk.apron, { rx: 0.06 }); for (const s of [-1, 1]) B(k, s * 0.07, 0.47, 0.118, 0.022, 0.16, 0.012, shade(lk.apron, 0.7)); B(k, 0, 0.17, 0.132 * w, 0.11, 0.07, 0.01, shade(lk.apron, 0.8)); }
  if (lk.poncho !== undefined) {
    const p = lk.poncho;
    L(k, p, [[0.19, 0.25, 0.155], [0.36, 0.262, 0.145], [0.5, 0.228, 0.11, -0.004], [0.59, 0.078, 0.072, -0.008]], 10, 0.8, 0);
    L(k, shade(p, 0.55), [[0.165, 0.253, 0.157], [0.195, 0.254, 0.159]], 10, 0.8, 0);
    B(k, 0.11, 0.33, 0.148, 0.08, 0.075, 0.012, 0xc4562a, { rz: 0.15, rx: -0.06 }); B(k, -0.09, 0.25, 0.156, 0.065, 0.055, 0.012, 0xb59a78, { rz: -0.2 }); B(k, -0.03, 0.42, -0.14, 0.11, 0.08, 0.012, 0x6b1f24, { rz: 0.1, rx: 0.08 });
  }
  if (lk.pack) {
    const pc = lk.hero ? 0x4a4e58 : shade(c2, 0.8);
    L(k, pc, [[0.17, 0.085, 0.04, -0.15], [0.24, 0.115, 0.062, -0.158], [0.46, 0.108, 0.058, -0.152], [0.5, 0.075, 0.035, -0.14]], 6, 0.65, 3, 0.5);
    for (const s of [-1, 1]) {
      B(k, s * 0.092, 0.42, 0.108, 0.028, 0.24, 0.016, 0x2e2a28, { rx: -0.12 });
      if (lk.hero) { CY(k, s * 0.085, 0.3, -0.215, 0.038, 0.038, 0.2, 0x7d8590, 5); CY(k, s * 0.085, 0.17, -0.215, 0.028, 0.043, 0.06, 0x24262e, 5); GLOW(k, s * 0.085, 0.137, -0.215, 0.035, 0.008, 0.035, 0x59d8ff, 1.3); }
    }
    B(k, 0, 0.41, -0.222, 0.07, 0.06, 0.02, lk.hero ? 0x2b6e73 : 0x24262e);
  }
}

function hipsGeo(k, lk) {
  const w = lk.build ?? 1;
  if (metal(lk)) { L(k, lk.coat2, [[-0.08, 0.075, 0.06], [-0.02, 0.13, 0.09], [0.04, 0.1, 0.075]], 8, 0.7); for (const s of [-1, 1]) CY(k, s * 0.1, -0.01, 0, 0.048, 0.048, 0.05, lk.skin, 8, { rz: PI / 2 }); return; }
  L(k, lk.trousers, [[-0.1, 0.085 * w, 0.072], [-0.035, 0.147 * w, 0.103 * w], [0.05, 0.138 * w, 0.097 * w]], 8, 0.8, 1, 0.5);
  const belt = lk.belt ?? 0x332a24;
  L(k, belt, [[0.015, 0.149 * w, 0.107 * w], [0.068, 0.145 * w, 0.104 * w]], 8, 0.8, 0, 0.5);
  B(k, 0, 0.042, 0.108 * w, 0.05, 0.042, 0.012, lk.trooper || lk.officer ? 0x8f8aa0 : 0xd9a441);
  if (lk.hero || lk.trooper || lk.pouches) for (const [x, z, a] of [[0.1, 0.085, 0.55], [-0.09, -0.098, PI]]) { B(k, x * w, 0.012, z * w, 0.062, 0.075, 0.038, shade(belt, 1.5), { ry: a }); }
  if (lk.hero) { B(k, -0.168, -0.07, 0.005, 0.035, 0.14, 0.075, 0x4b3527, { rx: -0.12 }); B(k, -0.16, 0.015, 0.0, 0.016, 0.07, 0.04, 0x332a24); }
  if (lk.apron !== undefined) B(k, 0, -0.08, 0.115 * w, 0.21 * w, 0.24, 0.014, lk.apron, { rx: -0.06 });
}

function thighGeo(k, lk, s) {
  const w = lk.build ?? 1;
  if (metal(lk)) { CY(k, 0, -0.2, 0, 0.04, 0.032, 0.36, lk.skin, 7); B(k, 0, -0.17, 0.03, 0.065, 0.22, 0.025, lk.coat); CY(k, 0, -THIGH, 0, 0.042, 0.042, 0.085, shade(lk.skin, 0.45), 7, { rz: PI / 2 }); return; }
  L(k, lk.trousers, [[0.03, 0.072 * w, 0.078 * w], [-0.08, 0.087 * w, 0.09 * w, 0, s * 0.004], [-0.28, 0.07 * w, 0.073 * w], [-THIGH - 0.01, 0.059, 0.063]], 6, 0.85, 3, 0.5);
  if (lk.trooper || lk.robe || lk.tails) { // coat panels travel with the leg
    const c = lk.trooper ? 0x2e2e39 : lk.coat, len = lk.trooper ? -0.4 : lk.robe ? -0.45 : -0.24;
    for (const [z, rx] of [[0.092, -0.035], [-0.096, 0.06]]) B(k, s * 0.008, (len + 0.02) / 2, z * w, 0.14 * w, -len + 0.02, 0.022, c, { rx });
    B(k, s * 0.087 * w, (len + 0.02) / 2, 0, 0.022, -len + 0.02, 0.19 * w, c, { rz: s * 0.04 });
    B(k, s * 0.09 * w, len + 0.012, 0, 0.028, 0.022, 0.2 * w, lk.trooper ? 0x6c4aa8 : shade(c, 0.65));
  } else if (lk.pouches) B(k, s * 0.076 * w, -0.22, 0, 0.022, 0.1, 0.07, shade(lk.trousers, 1.25));
}

function shinGeo(k, lk, s) {
  if (metal(lk)) { CY(k, 0, -0.2, 0, 0.033, 0.026, 0.34, lk.skin, 7); L(k, lk.coat, [[-0.33, 0.046, 0.05, 0.006], [-0.14, 0.044, 0.048, 0.01], [-0.08, 0.028, 0.03, 0.01]], 6, 0.8); CY(k, 0, -SHIN, 0, 0.03, 0.03, 0.07, shade(lk.skin, 0.45), 7, { rz: PI / 2 }); return; }
  const boot = lk.boot ?? 0x2e2623;
  L(k, lk.trousers, [[0.015, 0.06, 0.065], [-0.09, 0.064, 0.072, -0.006], [-0.23, 0.05, 0.055]], 6, 0.85, 1, 0.5);
  L(k, boot, [[-SHIN - 0.02, 0.048, 0.054], [-0.31, 0.047, 0.055], [-0.19, 0.066, 0.074, -0.004]], 6, 0.85, 3, 0.5);
  L(k, shade(boot, 1.45), [[-0.215, 0.067, 0.075, -0.004], [-0.182, 0.072, 0.08, -0.004]], 6, 0.85, 0, 0.5);
  if (lk.trooper) { B(k, 0, -0.16, 0.063, 0.075, 0.2, 0.025, 0x3a3947, { rx: -0.05 }); B(k, 0, -0.035, 0.064, 0.085, 0.07, 0.035, 0x46445a); }
  else B(k, 0, -0.3, 0.056, 0.082, 0.018, 0.012, 0x8d8f96);
}

function footGeo(k, lk) {
  const c = metal(lk) ? shade(lk.skin, 0.6) : lk.boot ?? 0x2e2623;
  L(k, c, [[-0.065, 0.056, 0.118, 0.045], [-0.03, 0.056, 0.11, 0.038], [0.012, 0.047, 0.06, -0.004]], 6, 0.6, 2, 0.5);
  L(k, shade(c, 0.55), [[-ANKLE, 0.058, 0.122, 0.046], [-0.063, 0.062, 0.127, 0.046]], 6, 0.6, 3, 0.5);
}

function upperGeo(k, lk, s) {
  const w = lk.build ?? 1;
  if (metal(lk)) { CY(k, 0, 0, 0, 0.055, 0.055, 0.075, lk.coat, 8, { rz: PI / 2 }); CY(k, 0, -0.14, 0, 0.033, 0.028, 0.25, lk.skin, 7); CY(k, 0, -UPPER, 0, 0.036, 0.036, 0.07, shade(lk.skin, 0.45), 7, { rz: PI / 2 }); return; }
  const c = lk.sleeve ?? lk.coat;
  L(k, c, [[0.048, 0.03 * w, 0.035, 0, -s * 0.018], [0.008, 0.062 * w, 0.066 * w, 0, -s * 0.004], [-0.09, 0.057 * w, 0.06 * w], [-UPPER - 0.01, 0.044, 0.047]], 6, 0.85, 3, 0.5);
  if (lk.trooper) { L(k, 0x3a3947, [[-0.085, 0.078, 0.082, 0, s * 0.012], [0.02, 0.08, 0.084, 0, s * 0.008], [0.072, 0.04, 0.052]], 8, 0.7, 2, 0.5); B(k, s * 0.092, -0.06, 0, 0.012, 0.022, 0.1, 0x8f8aa0); }
  else if (lk.hero && s > 0) { L(k, 0x2b6e73, [[-0.095, 0.072, 0.082, 0, 0.018], [0.01, 0.082, 0.086, 0, 0.012], [0.072, 0.045, 0.055]], 7, 0.75, 2, 0.5); B(k, 0.096, -0.055, 0, 0.014, 0.018, 0.13, 0xc9c2b4); }
  else if (lk.pad !== undefined && (s > 0) === (lk.padSide !== 'R')) L(k, lk.pad, [[-0.07, 0.07, 0.078, 0, s * 0.014], [0.02, 0.076, 0.08, 0, s * 0.008], [0.066, 0.04, 0.05]], 7, 0.75, 2, 0.5);
  else if (lk.patch !== undefined) B(k, s * 0.058 * w, -0.11, 0, 0.012, 0.06, 0.05, lk.patch);
}

function foreGeo(k, lk, s) {
  if (metal(lk)) {
    CY(k, 0, -0.12, 0, 0.04, 0.027, 0.2, lk.coat, 7); CY(k, 0, -0.245, 0, 0.022, 0.022, 0.06, shade(lk.skin, 0.45), 6);
    B(k, 0, -0.295, 0, 0.038, 0.05, 0.065, lk.skin); for (const z of [-0.022, 0.022]) B(k, 0, -0.35, z, 0.018, 0.07, 0.016, lk.skin, { rx: z * 4 }); return;
  }
  const c = lk.sleeve ?? lk.coat, hand = lk.glove ?? lk.skin, bare = lk.bare;
  L(k, bare ? lk.skin : c, [[0.012, 0.045, 0.047], [-0.07, 0.048, 0.05], [-0.255, bare ? 0.028 : 0.034, bare ? 0.033 : 0.038]], 5);
  L(k, bare || lk.cuff !== undefined ? lk.cuff ?? 0x332a24 : shade(c, 0.7), [[-0.262, 0.037, 0.042], [-0.205, 0.041, 0.046]], 5, 1, 0);
  B(k, 0, -0.295, 0.002, 0.036, 0.07, 0.068, hand);
  B(k, -s * 0.006, -0.355, 0.004, 0.028, 0.062, 0.064, shade(hand, 0.92), { rz: -s * 0.18 });
  B(k, -s * 0.014, -0.298, 0.047, 0.024, 0.062, 0.026, hand, { rx: -0.35 });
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
function bladeParts(color, len) {
  const key = color + '|' + len; let c = bladeCache.get(key); if (c) return c;
  const m = 0x8a8f99, hot = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.45).getHex();
  const grip = new Kit(), rib = new Kit(), stone = new Kit();
  CY(grip, 0, 0, -0.02, 0.017, 0.019, 0.18, 0x2a2622, 6, { rx: PI / 2 }); B(grip, 0, 0, -0.045, 0.041, 0.041, 0.014, 0x6f4a34); B(grip, 0, 0, -0.118, 0.03, 0.03, 0.022, m);
  B(grip, 0, 0, 0.075, 0.022, 0.076, 0.016, m); for (const y of [-0.031, 0.031]) B(grip, 0, y, 0.098, 0.014, 0.012, 0.04, m);
  GLOW(grip, 0, 0, 0.088, 0.008, 0.03, 0.008, color, 1.6);
  rib.box(0, 0, len * 0.42, 0.005, 0.05, len * 0.84, color, { glow: 2.4 });
  rib.taper(0, 0, len * 0.92, 0.005, len * 0.16, 0.05, 1, 0.35, hot, { rx: PI / 2, glow: 2.4 });
  B(rib, 0, 0, len / 2, 0.011, 0.007, len, 0x15131a);
  CY(stone, 0, 0, 0.03, 0, 0.028, 0.06, shade(hot, 0.8), 4, { rx: PI / 2 }); stone.cyl(0, 0, -0.02, 0.028, 0, 0.04, hot, { seg: 4, rx: PI / 2, glow: 1.5 });
  c = { grip: grip.build(), rib: rib.build({ cast: false }), stone: stone.build() };
  bladeCache.set(key, c); return c;
}
export function buildBlade(opt = {}) {
  const len = opt.len ?? 1.1, src = bladeParts(opt.color ?? 0xffb347, len), g = new THREE.Group(), ud = g.userData;
  const part = n => { const o = new THREE.Group(); for (const m of src[n].children) { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = m.castShadow; c.receiveShadow = m.receiveShadow; o.add(c); } g.add(o); return o; };
  part('grip'); const rib = part('rib'), stone = part('stone'); rib.position.z = BLADE_Z;
  ud.len = len;
  ud.setOn = k => { k = clamp(+k || 0, 0, 1); ud.on = k; rib.visible = k > 0.001; rib.scale.z = Math.max(k, 0.001); stone.position.z = BLADE_Z + len * k + lerp(0.02, 0.075, k); ud.tip = stone.position.z + 0.06; };
  ud.setOn(1);
  return g;
}

// ---------------------------------------------------------------- rig
const cache = new Map();
function geos(lk) {
  const key = JSON.stringify(lk); let c = cache.get(key); if (c) return c;
  const mk = (fn, ...a) => { const k = new Kit(); fn(k, lk, ...a); return k; };
  const parts = { hips: mk(hipsGeo), torso: mk(torsoGeo), head: mk(headGeo), armL: mk(upperGeo, 1), armR: mk(upperGeo, -1), foreL: mk(foreGeo, 1), foreR: mk(foreGeo, -1), legL: mk(thighGeo, 1), legR: mk(thighGeo, -1), shinL: mk(shinGeo, 1), shinR: mk(shinGeo, -1), footL: mk(footGeo), footR: mk(footGeo), gun: mk(gunGeo) };
  if (lk.hero) { const k = new Kit(); B(k, -0.172, 0.04, -0.012, 0.03, 0.075, 0.042, 0x6f4a34, { rx: -0.3 }); parts.holstered = k; }
  c = {};
  for (const n in parts) c[n] = parts[n].build();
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
  if (src.holstered) { const h = src.holstered.clone(); hips.add(h); g.userData.holstered = h; h.visible = !gun.visible; }
  g.userData.j = j; g.userData.look = lk;
  animatePerson(g, {}, 0);
  return g;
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
  ease('sw', s.swing ? 1 : 0, 22); ease('two', s.swing && s.swing.kind === 'heavy' ? 1 : 0, 14);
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
      SW = SWINGS[st.sk] || SWINGS[0]; const t = st.sT, strike = smooth(SW[9], SW[10], t), wind = smooth(0, SW[9], t) * (1 - smooth(SW[9], SW[9] + 0.1, t));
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
  if (j.blade) j.blade.rotation.set(PI / 2, 0, 0);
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
}

// ---------------------------------------------------------------- crowd (instanced; near-white so instance colour tints)
export function crowdParts() {
  const W = 0xe6e6e6, D = 0xa8a8a8, K = 0x55555a;
  const one = fn => { const k = new Kit(); fn(k); return Kit.merge([...k.l, ...k.g]); };
  const head = sp => one(k => headGeo(k, { species: sp, skin: { human: 0xc48a64, horned: 0xa8664c, crested: 0x8d9478, finned: 0x6f98a0, automaton: 0xa9a293 }[sp], hair: 0x2a1f1a, hairStyle: sp === 'human' ? 0 : -1, coat2: W }, true));
  return {
    torso: one(k => {
      L(k, W, [[0, 0.14, 0.098], [0.13, 0.128, 0.09], [0.34, 0.175, 0.118], [0.53, 0.19, 0.095], [0.6, 0.11, 0.07], [0.63, 0.055, 0.05]], 8, 0.8, 3, 0.5);
      L(k, K, [[-0.06, 0.135, 0.095], [0.06, 0.145, 0.104]], 8, 0.8, 3, 0.5);
      B(k, 0, 0.3, 0.11, 0.018, 0.46, 0.014, D); for (const s of [-1, 1]) B(k, s * 0.045, 0.52, 0.105, 0.035, 0.13, 0.014, D, { rz: -s * 0.3 });
    }),
    robe: one(k => {
      L(k, W, [[-0.56, 0.22, 0.17], [-0.2, 0.17, 0.125], [0.1, 0.14, 0.1], [0.34, 0.178, 0.12], [0.53, 0.205, 0.105], [0.63, 0.06, 0.058]], 9, 0.85);
      L(k, D, [[0.06, 0.149, 0.11], [0.12, 0.147, 0.108]], 9, 0.85, 0); B(k, 0, -0.24, 0.158, 0.02, 0.62, 0.012, D, { rx: -0.11 });
    }),
    head: { human: head('human'), horned: head('horned'), crested: head('crested'), finned: head('finned'), automaton: head('automaton') },
    arm: one(k => { L(k, W, [[0.04, 0.03, 0.035], [0, 0.062, 0.062], [-0.3, 0.043, 0.045], [-0.5, 0.033, 0.036]], 6); B(k, 0, -0.56, 0, 0.038, 0.12, 0.064, D); }),
    leg: one(k => { L(k, W, [[0.02, 0.072, 0.078], [-0.42, 0.055, 0.06], [-0.74, 0.042, 0.046]], 6); B(k, 0, -0.74, 0.004, 0.1, 0.12, 0.12, K); B(k, 0, -0.82, 0.05, 0.108, 0.06, 0.22, K); }),
  };
}

// ---------------------------------------------------------------- looks
const base = (o) => ({ species: 'human', skin: 0xc48a64, hair: 0x231a16, hairStyle: 0, coat: 0x6a6258, coat2: 0xb59a78, trousers: 0x34343c, armor: 0, pack: false, gun: false, height: 1.8, ...o });
export const LOOKS = {
  hero: base({ hero: true, hairStyle: 1, coat: 0xa63f27, coat2: 0x3b3a40, trousers: 0x3a3d47, boot: 0x3d2c22, scarf: 0xd8c9a6, glove: 0x3a2a22, pack: true, armor: 1, collar: 0x7c2f20 }),
  trooper: base({ trooper: true, coat: 0x2b2b35, coat2: 0x3a3947, trousers: 0x24242d, boot: 0x1d1c22, glove: 0x1f1e26, armor: 2, gun: true, height: 1.88, build: 1.06 }),
  officer: base({ officer: true, tails: true, stern: true, coat: 0x2b2b35, coat2: 0x8f8aa0, trousers: 0x23232b, sash: 0x6c4aa8, glove: 0x18171d, boot: 0x17161b, hair: 0x55504c, armor: 1, height: 1.84 }),
  rebel: base({ skin: 0x9a6748, hairStyle: 4, coat: 0x7a6a52, coat2: 0x8a4a32, trousers: 0x4a453a, poncho: 0xb7a58a, lens: 0xffa53d, glove: 0x4b3527, gun: 'carbine', pouches: true, height: 1.77 }),
  thug: base({ skin: 0xb27855, hairStyle: -1, coat: 0x45423f, coat2: 0x6b1f24, vest: 0x2a2420, bare: true, sleeve: 0x45423f, trousers: 0x3b3730, hat: 'band', hatColor: 0x6b1f24, beard: true, stern: true, build: 1.16, jaw: 1.15, gun: true, height: 1.86, pad: 0x55565c }),
  odessa: base({ skin: 0x7a4a34, hair: 0xb9b2a8, hairStyle: 2, coat: 0x2b6e73, coat2: 0xe8dcc0, trousers: 0x2f333a, scarf: 0xc4562a, tails: true, height: 1.72, build: 0.94 }),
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
  hale: base({ officer: true, robe: true, stern: true, skin: 0xe2bfa4, hair: 0xc9c6c0, coat: 0x34303f, coat2: 0x8f8aa0, trousers: 0x23232b, sash: 0xa06bff, collar: 0x8f8aa0, glove: 0x2b2b35, height: 1.87, build: 0.96 }),
  moth: base({ species: 'finned', skin: 0x9a8fb0, fin: 0xd8cbe0, coat: 0x55545e, coat2: 0x3a3944, trousers: 0x33323a, hat: 'hood', hatColor: 0x6a6470, poncho: 0x6a6470, height: 1.69, build: 0.92, hairStyle: -1 }),
  grist: base({ species: 'horned', skin: 0x7d5648, coat: 0x4a4440, coat2: 0x8a4a32, vest: 0x5a3a2a, pad: 0x7d8590, padSide: 'R', trousers: 0x34302c, beard: true, hair: 0x1c1614, stern: true, build: 1.18, height: 1.93, hairStyle: -1 }),
  varro: base({ skin: 0xa9714f, hair: 0x9d9890, hairStyle: 0, beard: true, coat: 0xb7a58a, coat2: 0xc4562a, trousers: 0x40424a, sash: 0xc4562a, pad: 0xc4562a, padSide: 'R', tails: true, glove: 0x4b3527, height: 1.86, build: 1.05 }),
  deke: base({ skin: 0xd8a47c, hair: 0x4a2f1c, hairStyle: 1, coat: 0xc4762f, coat2: 0xe8dcc0, trousers: 0xb06a2c, hat: 'goggles', lens: 0xffa53d, scarf: 0x2b6e73, patch: 0xe8dcc0, pouches: true, glove: 0x332a24, height: 1.8 }),
  quartermaster: base({ species: 'crested', skin: 0x9c8468, coat: 0x8b7a5c, coat2: 0xc4562a, apron: 0x45484f, trousers: 0x3c3a36, pouches: true, build: 1.1, height: 1.78 }),
  hob: base({ species: 'horned', skin: 0xb8785a, coat: 0x8a4a32, coat2: 0xe8dcc0, apron: 0xd8d0bc, bare: true, trousers: 0x3a3634, hairStyle: -1, build: 1.2, height: 1.66 }),
  trader: base({ species: 'crested', skin: 0x7e8f86, coat: 0x2f5a48, coat2: 0xd9a441, robe: true, scarf: 0xd9a441, trousers: 0x2c3330, pouches: true, height: 1.8 }),
  bar: base({ species: 'finned', skin: 0x5f8f86, fin: 0xe0a060, coat: 0x2c2a33, coat2: 0xe8dcc0, vest: 0x6b1f24, sleeve: 0xd8d2c4, trousers: 0x25242b, hairStyle: -1, height: 1.76 }),
  contact: base({ skin: 0xb07c5c, hair: 0x1a1412, coat: 0x3d4650, coat2: 0x59606a, trousers: 0x2c3038, hat: 'hood', hatColor: 0x4a5560, scarf: 0x8a4a32, tails: true, glove: 0x23242a, height: 1.75 }),
};
