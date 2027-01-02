// Natural-environment generators: trees, shrubs, plants, rocks, formations and ground cover.
// Pure and deterministic: a recipe (data), a seed, a LOD (0 nearest .. 3 farthest) and a quality (0..3) give the
// same flat-shaded, vertex-coloured BufferGeometry every time. No textures, no materials, no game state.
// Regional looks are recipes in natural-habitats.js; placing and drawing them is natural-scatter.js.
import { THREE } from './core.js';
import { SCANS } from './natural-scans.js';

export const FAMILIES = ['tree', 'shrub', 'plant', 'rock', 'formation', 'cover'];
export const LODS = 4;
const QF = [.6, .8, 1, 1.3];                 // quality scales counts and segment numbers
const LF = [1, .62, .34, .14];               // LOD scales them again

// ---- noise: integer-lattice value noise, so a seed gives the same shape in every engine
function ih(a, b, c, s) { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const fade = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
export function vn(x, y, z, s) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
  const c = (i, j, k) => ih(X + i, Y + j, Z + k, s);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
export function stream(seed) { let s = (seed | 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- colour
const cache = new Map(), tmp = new THREE.Color();
const col = hex => { let c = cache.get(hex); if (!c) { tmp.set(hex); cache.set(hex, c = [tmp.r, tmp.g, tmp.b]); } return c; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const ramp = (list, t) => { const n = list.length - 1, f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)); return mix(col(list[i]), col(list[i + 1]), f - i); };

// ---- mesh builder: flat-shaded triangles with a colour at each corner
class Mesh {
  constructor() { this.v = []; this.c = []; this.soft = new Map(); }
  tri(a, b, c, ca, cb = ca, cc = ca) { this.v.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); this.c.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]); }
  quad(a, b, c, d, ca, cb = ca, cc = ca, cd = ca) { this.tri(a, b, c, ca, cb, cc); this.tri(a, c, d, ca, cc, cd); }
  build() {
    const n = this.v.length, pos = new Float32Array(this.v), nor = new Float32Array(n);
    for (let i = 0; i < n; i += 9) {
      const ax = pos[i + 3] - pos[i], ay = pos[i + 4] - pos[i + 1], az = pos[i + 5] - pos[i + 2], bx = pos[i + 6] - pos[i], by = pos[i + 7] - pos[i + 1], bz = pos[i + 8] - pos[i + 2];
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      const soft = this.soft.get(i); if (soft) [x, y, z] = soft;
      for (let k = 0; k < 9; k += 3) { nor[i + k] = x; nor[i + k + 1] = y; nor[i + k + 2] = z; }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
const icoCache = [];
const ico = d => icoCache[d] || (icoCache[d] = new THREE.IcosahedronGeometry(1, d).attributes.position.array);

// An irregular lump. `floor` drops everything below that height (-1..1); `strata` terraces the sides.
function blob(m, o) {
  const { x = 0, y = 0, z = 0, rx = 1, ry = 1, rz = 1, detail = 1, rough = .2, seed = 1, lo, hi, floor = -2, strata = 0, freq = 1.7, yaw = 0, bands } = o, src = ico(Math.max(0, Math.min(3, detail))), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const pt = (i) => {
    const ux = src[i * 3], uy = src[i * 3 + 1], uz = src[i * 3 + 2], d = 1 + rough * (vn(ux * freq + 9, uy * freq + 9, uz * freq + 9, seed) * 2 - 1);
    let py = uy * d * ry; if (strata) { const k = strata / ry, q = Math.round(py * k) / k; py = lerp(py, q, .55); }
    const lx = ux * d * rx, lz = uz * d * rz, t = clamp((uy + 1) / 2 + (vn(ux * 3, uy * 3, uz * 3, seed + 5) - .5) * .3);
    let c = mix(lo, hi, t); if (bands) { const b = Math.floor((py / ry + 1) * bands * .5); c = mix(c, bands2(o, b), .75); }
    return [[x + lx * cy + lz * sy, y + py, z - lx * sy + lz * cy], uy, c];
  };
  const n = src.length / 9;
  for (let t = 0; t < n; t++) { const a = pt(t * 3), b = pt(t * 3 + 1), c = pt(t * 3 + 2); if (a[1] < floor && b[1] < floor && c[1] < floor) continue; m.tri(a[0], b[0], c[0], a[2], b[2], c[2]); }
}
// Leaves over a lump of crown: kite-shaped sprays that break its outline. Each faces out from the lump and takes its
// light from the whole crown rather than from its own flat face, so the mass reads as foliage and not as chips.
function leaves(m, o) {
  const { x, y, z, rx, ry, rz, n, size, seed, lo, hi, droop = .25, out = .75, floor = -.5 } = o, r = stream(seed * 41 + 19);
  for (let i = 0; i < n; i++) {
    const uy = clamp(1 - (i + .5) / n * (1 - floor), floor, 1), a = i * 2.39996 + r() * .5, h = Math.sqrt(1 - uy * uy), d = [Math.cos(a) * h, uy, Math.sin(a) * h];
    const spin = (r() - .5) * 2.4, side = [-Math.sin(a), 0, Math.cos(a)], up = [-Math.cos(a) * uy, h, -Math.sin(a) * uy], cs = Math.cos(spin), sn = Math.sin(spin);
    const along = [0, 1, 2].map(k => side[k] * sn - up[k] * cs * (.5 + droop) + d[k] * out), across = [0, 1, 2].map(k => side[k] * cs + up[k] * sn), L = size * (.75 + r() * .6), W = L * .3;
    const b = [x + d[0] * rx * .9, y + d[1] * ry * .9, z + d[2] * rz * .9], mid = k => b[k] + along[k] * L * .45, A = [0, 1, 2].map(k => mid(k) + across[k] * W), B = [0, 1, 2].map(k => mid(k) - across[k] * W), T = [0, 1, 2].map(k => b[k] + along[k] * L);
    const c = mix(lo, hi, clamp((uy + 1) * .5 + (r() - .45) * .55)), dark = mix(c, lo, .45), ln = Math.hypot(d[0], d[1] + .35, d[2]), nor = [d[0] / ln, (d[1] + .35) / ln, d[2] / ln];
    const e1 = [0, 1, 2].map(k => A[k] - b[k]), e2 = [0, 1, 2].map(k => B[k] - b[k]), face = (e1[1] * e2[2] - e1[2] * e2[1]) * d[0] + (e1[2] * e2[0] - e1[0] * e2[2]) * d[1] + (e1[0] * e2[1] - e1[1] * e2[0]) * d[2], P = face > 0 ? [A, B] : [B, A];
    m.soft.set(m.v.length, nor); m.tri(b, P[0], P[1], dark, c, c); m.soft.set(m.v.length, nor); m.tri(P[0], T, P[1], c, mix(c, hi, .3), c);
  }
}
const bands2 = (o, b) => (b & 1) ? o.bandA : o.bandB;

// A prism or frustum: `sides` around, optional twist, jag and cap. Colour runs from `lo` at the foot to `hi` at the top.
function prism(m, o) {
  const { x = 0, y = 0, z = 0, r0 = 1, r1 = .8, h = 1, sides = 6, twist = 0, jag = .1, seed = 1, lo, hi, cap = true, ox = 0, oz = 0, stretch = 1, strata = 0, tone = 0 } = o;
  const ring = (rr, yy, t, off) => { const out = []; for (let i = 0; i < sides; i++) { const a = i / sides * 6.2832 + twist * t, k = 1 + jag * (ih(i, Math.round(yy * 4), 0, seed) * 2 - 1); out.push([x + off[0] + Math.cos(a) * rr * k, y + yy, z + off[1] + Math.sin(a) * rr * k * stretch]); } return out; };
  const steps = strata > 1 ? strata : 1, rows = [];
  for (let s = 0; s <= steps; s++) { const t = s / steps; rows.push({ p: ring(lerp(r0, r1, t), h * t, t, [ox * t, oz * t]), c: mix(lo, hi, t) }); }
  for (let s = 0; s < steps; s++) { const A = rows[s], B = rows[s + 1], shade = tone ? (s & 1 ? 1 : 1 + tone) : 1; for (let i = 0; i < sides; i++) { const j = (i + 1) % sides, ca = A.c.map(v => v * shade), cb = B.c.map(v => v * shade); m.quad(A.p[i], A.p[j], B.p[j], B.p[i], ca, ca, cb, cb); } }
  if (cap) { const T = rows[steps], c = T.c, mid = [x + ox, y + h, z + oz]; for (let i = 0; i < sides; i++) m.tri(T.p[i], T.p[(i + 1) % sides], mid, c, c, c.map(v => v * 1.08)); }
}

// A bent, tapering tube through points [x,y,z,r].
function tube(m, pts, sides, lo, hi, seed = 1, grain = .06) {
  const rings = pts.map(([x, y, z, r], k) => { const out = []; for (let i = 0; i < sides; i++) { const a = i / sides * 6.2832, w = 1 + grain * (ih(i, k, 3, seed) * 2 - 1); out.push([x + Math.cos(a) * r * w, y, z + Math.sin(a) * r * w]); } return out; });
  for (let k = 0; k < rings.length - 1; k++) { const t0 = k / (rings.length - 1), t1 = (k + 1) / (rings.length - 1), c0 = mix(lo, hi, t0), c1 = mix(lo, hi, t1); for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; m.quad(rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i], c0, c0, c1, c1); } }
}
// A leaf blade, a strip bent along its length. Double sided: the material draws both faces.
function blade(m, o) {
  const { x = 0, y = 0, z = 0, yaw = 0, h = 1, w = .1, bend = .3, segs = 3, lo, hi, taper = 1, lean = .25 } = o, cx = Math.cos(yaw), sx = Math.sin(yaw);
  let prev = null;
  for (let s = 0; s <= segs; s++) {
    const t = s / segs, out = lean * h * t + bend * h * t * t, up = h * (1 - bend * .3 * t * t) * t, half = w * (1 - taper * t * .97) / 2, c = mix(lo, hi, t);
    const px = x + cx * out, pz = z + sx * out, py = y + up, a = [px - sx * half, py, pz + cx * half], b = [px + sx * half, py, pz - cx * half];
    if (prev) { m.quad(prev.a, prev.b, b, a, prev.c, prev.c, c, c); }
    prev = { a, b, c };
  }
}

const sizeOf = (v, r) => Array.isArray(v) ? lerp(v[0], v[1], r()) : v;
const count = (n, lod, q, min = 1) => Math.max(min, Math.round(n * LF[lod] * QF[q]));
const segsOf = (n, lod, q, min = 3) => Math.max(min, Math.round(n * (lod ? LF[lod] * .5 + .5 : 1) * (q < 1 ? .75 : q > 2 ? 1.2 : 1)));
const detailOf = (d, lod, q) => Math.max(0, Math.min(3, d - lod + (q > 2 ? 1 : 0) - (q < 1 ? 1 : 0)));

// ---- families -------------------------------------------------------------------------------------------------------
function crownFor(m, c, r, base, top, size, lod, q, seed) {
  const lo = ramp(c.leaf, 0), hi = ramp(c.leaf, 1), kind = c.kind;
  if (kind === 'lobes' || kind === 'umbrella') {
    const flat = kind === 'umbrella', n = count(c.lobes || 5, lod, q), spread = c.spread * size;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, d = (i ? .45 + r() * .55 : 0) * spread, u = i / Math.max(1, n - 1), rr = (c.lobe || 1) * size * (i ? .7 + r() * .4 : 1.1);
      const lump = { x: top[0] + Math.cos(a) * d, y: top[1] + (flat ? 0 : u * c.h * size * .6) + (r() - .5) * .4 * size, z: top[2] + Math.sin(a) * d, rx: rr * (flat ? 1.5 : 1), ry: rr * (flat ? .42 : .8), rz: rr * (flat ? 1.5 : 1), detail: detailOf(c.detail ?? 1, lod, q), rough: c.rough ?? .25, seed: seed + i, lo, hi, floor: flat ? -.35 : -.6, freq: 1.4 };
      if (lod < 2 && c.leafy !== 0) lump.hi = mix(lo, hi, .55);
      blob(m, lump);
      if (lod < 2) leaves(m, { ...lump, n: c.leafy === 0 ? 0 : count((c.leafy ?? 44) * (i ? 1 : 1.3), lod, q, 1), size: rr * (flat ? .62 : .55), hi, floor: flat ? -.15 : -.55 });
    }
  } else if (kind === 'layers') {
    const n = count(c.layers || 5, lod, q, 2), sides = segsOf(c.sides || 8, lod, q, 4), H = c.h * size, R = c.spread * size;
    for (let i = 0; i < n; i++) {
      const t = i / n, y0 = base[1] + (c.start ?? .25) * H + t * H * (1 - (c.start ?? .25)) * .85, rr = R * (1 - t) * (.9 + r() * .2) + .12 * size, tip = y0 + H * .34 * (1 - t * .3) / (n * .35 + 1) * 3;
      const ring = []; for (let k = 0; k < sides; k++) { const a = k / sides * 6.2832 + i * .5 + seed, j = 1 + .22 * (ih(k, i, 4, seed) * 2 - 1) + (k & 1 ? -.18 : .08); ring.push([top[0] + Math.cos(a) * rr * j, y0 - rr * .34, top[2] + Math.sin(a) * rr * j]); }
      const cl = mix(lo, hi, t), cr = mix(lo, hi, clamp(t - .12)), apex = [top[0], tip, top[2]];
      for (let k = 0; k < sides; k++) m.tri(ring[k], ring[(k + 1) % sides], apex, cr, cr, cl);
    }
  } else if (kind === 'column') {
    const sides = segsOf(c.sides || 7, lod, q, 4), H = c.h * size, R = c.spread * size, steps = count(c.steps || 4, lod, q, 1);
    const prof = []; for (let s = 0; s <= steps; s++) { const t = s / steps, rad = R * Math.sin(Math.PI * clamp(.14 + t * .86)) ** .8 * (t > .88 ? (1 - t) / .12 : 1) + (s === steps ? 0 : .02); prof.push([rad, base[1] + H * t]); }
    for (let s = 0; s < steps; s++) for (let i = 0; i < sides; i++) {
      const a = i / sides * 6.2832, b = (i + 1) / sides * 6.2832, jt = 1 + .1 * (ih(i, s, 7, seed) * 2 - 1), c0 = mix(lo, hi, s / steps), c1 = mix(lo, hi, (s + 1) / steps), A = prof[s], B = prof[s + 1];
      m.quad([top[0] + Math.cos(a) * A[0] * jt, A[1], top[2] + Math.sin(a) * A[0] * jt], [top[0] + Math.cos(b) * A[0] * jt, A[1], top[2] + Math.sin(b) * A[0] * jt], [top[0] + Math.cos(b) * B[0] * jt, B[1], top[2] + Math.sin(b) * B[0] * jt], [top[0] + Math.cos(a) * B[0] * jt, B[1], top[2] + Math.sin(a) * B[0] * jt], c0, c0, c1, c1);
    }
    if (lod < 2) leaves(m, { x: top[0], y: base[1] + H * .46, z: top[2], rx: R * .98, ry: H * .5, rz: R * .98, n: count(c.leafy ?? 150, lod, q, 1), size: R * .62, seed, lo, hi, droop: -1.5, out: .12, floor: -.9 });
  } else if (kind === 'fronds') {
    const n = count(c.fronds || 8, lod, q, 3), len = c.len * size;
    if (c.pinnate && lod < 2) {
      // A palm frond: a drooping midrib with paired leaflets, instead of one flat blade.
      const pairs = count(c.pinnate, lod, q, 4), mid = mix(lo, hi, .5);
      for (let i = 0; i < n; i++) {
        const yaw = i / n * 6.2832 + seed + r() * .3, L = len * (.85 + r() * .3), lift = .35 + .5 * ((i * 5) % 3) / 2, cx = Math.cos(yaw), sx = Math.sin(yaw), at = t => { const o = L * t * (1 - .18 * t), h = L * (lift * t - (c.droop ?? .9) * 1.05 * t * t); return [top[0] + cx * o, top[1] + h, top[2] + sx * o]; };
        let prev = at(0); for (let k = 1; k <= 4; k++) { const p = at(k / 4), w = .05 * size * (1.15 - k / 4); m.quad([prev[0] - sx * w, prev[1], prev[2] + cx * w], [prev[0] + sx * w, prev[1], prev[2] - cx * w], [p[0] + sx * w, p[1], p[2] - cx * w], [p[0] - sx * w, p[1], p[2] + cx * w], lo, lo, mid, mid); prev = p; }
        for (let k = 0; k < pairs; k++) { const t = .14 + .84 * (k + .5) / pairs, p = at(t), q2 = at(Math.min(1, t + .07)), wl = c.width * size * 1.25 * Math.sin(Math.PI * (.16 + .8 * t)) ** .7, cc = mix(lo, hi, .25 + .6 * t + (r() - .5) * .3); for (const e of [-1, 1]) { const tip = [q2[0] + cx * wl * .55 - sx * e * wl, q2[1] - wl * .42, q2[2] + sx * wl * .55 + cx * e * wl]; m.tri(p, q2, tip, mix(cc, lo, .35), cc, cc); } }
      }
      return;
    }
    for (let i = 0; i < n; i++) blade(m, { x: top[0], y: top[1], z: top[2], yaw: i / n * 6.2832 + seed + r() * .3, h: len * (.85 + r() * .3), w: c.width * size, bend: c.droop ?? .9, segs: lod < 2 ? 3 : 2, lo, hi, lean: .85, taper: .75 });
  }
}

export function tree(c, seed, lod, q) {
  const r = stream(seed * 7 + 1), m = new Mesh(), size = sizeOf(c.size || [.85, 1.2], r), H = sizeOf(c.trunk.h, r) * size, R0 = c.trunk.r * size, lean = (c.trunk.lean || 0) * (r() - .5) * 2, bark0 = ramp(c.trunk.bark, 0), bark1 = ramp(c.trunk.bark, 1);
  const bendA = r() * 6.2832, segs = lod >= 2 ? 1 : lod === 1 ? 2 : 3, pts = [];
  for (let k = 0; k <= segs; k++) { const t = k / segs; pts.push([Math.cos(bendA) * lean * H * t * t, H * t, Math.sin(bendA) * lean * H * t * t, R0 * (1 - t * (c.trunk.taper ?? .65)) * (k === 0 ? 1.18 : 1)]); }
  const sides = segsOf(c.trunk.sides || 6, lod, q, 3);
  tube(m, pts, sides, bark0, bark1, seed, c.trunk.grain ?? .08);
  const tip = pts[pts.length - 1], top = [tip[0], tip[1], tip[2]];
  const bn = count(c.branches || 0, lod, q, 0) * (lod > 1 ? 0 : 1);
  for (let i = 0; i < bn; i++) {
    const t = .5 + .4 * r(), at = pts[Math.min(segs, Math.round(t * segs))], a = i * 2.39996 + seed, L = H * (.28 + .2 * r()) * (c.branchLen || 1), up = .25 + r() * .3;
    tube(m, [[at[0], at[1], at[2], R0 * .3], [at[0] + Math.cos(a) * L * .55, at[1] + L * up * .6, at[2] + Math.sin(a) * L * .55, R0 * .22], [at[0] + Math.cos(a) * L, at[1] + L * up, at[2] + Math.sin(a) * L, R0 * .08]], Math.max(3, sides - 2), bark0, bark1, seed + i, .05);
  }
  crownFor(m, c.crown, r, [0, H * .3, 0], top, size, lod, q, seed);
  if (c.underlay && lod < 2) for (const u of c.underlay) { const n = count(u.n, lod, q, 1); for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + seed; blob(m, { x: Math.cos(a) * u.d * size, y: u.y * size, z: Math.sin(a) * u.d * size, rx: u.r * size, ry: u.r * size * .6, rz: u.r * size, detail: Math.max(0, 1 - lod), rough: .3, seed: seed + 40 + i, lo: col(u.color), hi: col(u.color).map(v => v * 1.5), floor: -.2 }); } }
  return m.build();
}

export function shrub(c, seed, lod, q) {
  const r = stream(seed * 11 + 3), m = new Mesh(), size = sizeOf(c.size || [.8, 1.2], r), lo = ramp(c.leaf, 0), hi = ramp(c.leaf, 1);
  if (c.kind === 'thorn') {
    const n = count(c.stems || 18, lod, q, 4), H = c.h * size;
    for (let i = 0; i < n; i++) { const a = r() * 6.2832, h = H * (.5 + r() * .6); blade(m, { x: Math.cos(a) * .08 * size, z: Math.sin(a) * .08 * size, yaw: a, h, w: .05 * size * (1 + (i & 1)), bend: .2 + r() * .35, segs: lod < 2 ? 3 : 2, lo: ramp(c.leaf, 0), hi: ramp(c.leaf, 1), lean: .3 + r() * .5, taper: .9 }); if (lod < 2 && i % 3 === 0) blade(m, { x: Math.cos(a) * h * .3, y: h * .55, z: Math.sin(a) * h * .3, yaw: a + .7, h: h * .35, w: .035 * size, bend: .1, segs: 1, lo: hi, hi, lean: .7, taper: .9 }); }
    return m.build();
  }
  if (c.kind === 'vines') {
    // One bay of a trellis: a post, a gnarled stem, leaves hung along the wires, grapes under them.
    const w = c.w * size, h = c.h * size, wood = col(c.post), fruit = col(c.fruit);
    tube(m, [[-w * .46, -.1, 0, .05], [-w * .46, h * 1.12, 0, .045]], lod < 2 ? 5 : 3, wood, wood, seed);
    if (lod < 3) tube(m, [[0, -.05, 0, .06], [.07, h * .3, .03, .045], [-.05, h * .55, -.02, .035]], lod < 2 ? 5 : 3, mix(wood, lo, .4), wood, seed + 1);
    for (let i = 0; i < 3; i++) { const lump = { x: (i - 1) * w * .31, y: h * (.68 + (i & 1) * .1), z: 0, rx: w * .2, ry: h * .24, rz: .24 * size, detail: detailOf(1, lod, q), rough: .3, seed: seed + i, lo, hi: lod < 2 ? mix(lo, hi, .5) : hi, floor: -.5 }; blob(m, lump); if (lod < 2) leaves(m, { ...lump, n: count(c.leafy ?? 22, lod, q, 1), size: .3 * size, hi, seed: seed + i }); }
    if (lod < 2) for (let i = 0; i < 4; i++) blob(m, { x: (i - 1.5) * w * .24, y: h * .42, z: (i & 1 ? .16 : -.16) * size, rx: .07, ry: .13, rz: .07, detail: 0, rough: .2, seed: i, lo: fruit, hi: mix(fruit, [1, 1, 1], .2) });
    return m.build();
  }
  if (c.kind === 'hedge') {
    const w = c.w * size, h = c.h * size; prism(m, { r0: w * .72, r1: w * .66, h: h * .85, sides: segsOf(4, lod, q, 4), jag: .04, seed, lo, hi: mix(lo, hi, .5), cap: false, twist: .785 });
    blob(m, { y: h * .6, rx: w * .78, ry: h * .34, rz: w * .78, detail: Math.max(0, 1 - lod), rough: .1, seed, lo: mix(lo, hi, .4), hi, floor: -.1 });
    return m.build();
  }
  const n = count(c.lobes || 5, lod, q, 1), R = c.r * size;
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + seed, d = i ? R * (.35 + r() * .45) : 0, rr = R * (i ? .5 + r() * .35 : .8), lump = { x: Math.cos(a) * d, y: rr * .55 + (i ? r() * R * .25 : 0), z: Math.sin(a) * d, rx: rr, ry: rr * (c.squat ?? .75), rz: rr, detail: detailOf(c.detail ?? 1, lod, q), rough: c.rough ?? .25, seed: seed + i, lo, hi: lod < 2 ? mix(lo, hi, .55) : hi, floor: -.5 }; blob(m, lump); if (lod < 2) leaves(m, { ...lump, n: count(c.leafy ?? 26, lod, q, 1), size: rr * .6, hi, floor: -.35 }); }
  if (c.bloom && lod < 2) { const nb = count(c.bloom.n, lod, q, 2), bc = col(c.bloom.color); for (let i = 0; i < nb; i++) { const a = r() * 6.2832, e = .3 + r() * .6; blob(m, { x: Math.cos(a) * R * .8 * e, y: R * (.55 + e * .6), z: Math.sin(a) * R * .8 * e, rx: .09 * size, ry: .09 * size, rz: .09 * size, detail: 0, rough: .1, seed: i, lo: bc, hi: mix(bc, [1, 1, 1], .35) }); } }
  return m.build();
}

// A flower head: a ring of cupped petals round a small eye, tipped toward its stem's lean. Far off, one facet per petal pair.
function head(m, x, y, z, s, yaw, colour, lod, r) {
  const n = lod ? (lod > 1 ? 3 : 4) : 6, deep = colour.map(v => v * .62), pale = mix(colour, [1, 1, 1], .35), eye = mix(colour, [.9, .62, .12], .8), tx = Math.cos(yaw) * .3, tz = Math.sin(yaw) * .3, lift = .18 + r() * .25;
  const at = (a, d, h) => { const px = Math.cos(a) * d, pz = Math.sin(a) * d; return [x + px + tx * h, y + h - (px * tx + pz * tz), z + pz + tz * h]; };
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + yaw, w = 3.1 / n, c = at(a, s * .12, 0), L = at(a - w * .8, s * .68, s * lift), R = at(a + w * .8, s * .68, s * lift), T = at(a, s, s * lift * .8); m.tri(c, R, L, deep, colour, colour); if (lod < 2) m.tri(L, R, T, colour, colour, pale); }
  if (lod < 2) { const top = at(0, 0, s * .22); for (let i = 0; i < 4; i++) m.tri(at(i * 1.5708, s * .2, s * .06), top, at((i + 1) * 1.5708, s * .2, s * .06), eye, eye, eye); }
}
export function plant(c, seed, lod, q) {
  const r = stream(seed * 13 + 5), m = new Mesh(), size = sizeOf(c.size || [.8, 1.2], r), lo = ramp(c.leaf, 0), hi = ramp(c.leaf, 1), H = c.h * size;
  if (c.kind === 'flower') {
    const n = count(c.stems || 5, lod, q, 1), hc = col(c.bloom);
    for (let i = 0; i < n; i++) { const a = r() * 6.2832, d = r() * .25 * size, x = Math.cos(a) * d, z = Math.sin(a) * d, h = H * (.7 + r() * .5); tube(m, [[x, 0, z, .018 * size], [x + Math.cos(a) * .06 * size, h, z + Math.sin(a) * .06 * size, .012 * size]], 3, lo, hi, seed + i); head(m, x + Math.cos(a) * .06 * size, h, z + Math.sin(a) * .06 * size, .15 * size, a, hc, lod, r); if (lod < 2) blade(m, { x, z, y: h * .1, yaw: a + 1.4, h: h * .45, w: .08 * size, bend: .5, segs: 2, lo, hi, lean: .8 }); }
    return m.build();
  }
  const n = count(c.blades || 9, lod, q, 3), ring = c.kind === 'rosette';
  for (let i = 0; i < n; i++) { const a = ring ? i / n * 6.2832 + r() * .3 : r() * 6.2832, d = ring ? 0 : r() * (c.spread ?? .22) * size; blade(m, { x: Math.cos(a) * d, z: Math.sin(a) * d, yaw: a, h: H * (ring ? .75 + r() * .4 : .6 + r() * .6), w: (c.width || .09) * size, bend: ring ? .25 + r() * .2 : .15 + r() * .45, segs: lod < 2 ? 3 : 2, lo, hi, lean: ring ? .35 + .5 * (i % 2) : .2 + r() * .3, taper: .92 }); }
  return m.build();
}

// A rock taken from a CC0 Poly Haven scan (natural-scans.js, made by tools/natural/polyhaven-scans.py): its own shape and
// baked colour at four LODs, graded toward the habitat's `tone` ramp so each world keeps its palette.
const b64 = (s, T) => { const b = Uint8Array.from(atob(s), ch => ch.charCodeAt(0)); return new T(b.buffer, 0, b.length / T.BYTES_PER_ELEMENT); };
const decoded = new Map();
function scanData(id, lod) {
  const k = id + ':' + lod; let d = decoded.get(k); if (d) return d;
  const sc = SCANS[id]; if (!sc) throw new Error('natural scan ' + id); const L = sc.lods[lod];
  decoded.set(k, d = { P: b64(L.p, Int16Array), C: b64(L.c, Uint8Array), I: b64(L.i, Uint16Array), scale: sc.scale }); return d;
}
function scanGeo(c, seed, lod, q) {
  const r = stream(seed * 29 + 13), m = new Mesh(), size = sizeOf(c.size || [.8, 1.3], r), yaw = r() * 6.2832, d = scanData(c.scan, Math.max(0, Math.min(3, lod + (q < 1 ? 1 : 0)))), k = d.scale / 32767 * size, cy = Math.cos(yaw), sy = Math.sin(yaw), grade = c.grade ?? .55;
  const v = i => { const x = d.P[i * 3] * k, y = d.P[i * 3 + 1] * k, z = d.P[i * 3 + 2] * k; return [x * cy + z * sy, y - .04 * size, -x * sy + z * cy]; };
  const colour = i => { const sr = d.C[i * 3] / 255, sg = d.C[i * 3 + 1] / 255, sb = d.C[i * 3 + 2] / 255, lum = .2126 * sr + .7152 * sg + .0722 * sb, own = [sr ** 2.2, sg ** 2.2, sb ** 2.2]; return mix(own, ramp(c.tone, clamp(lum * 1.7)), grade); };
  for (let t = 0; t < d.I.length; t += 3) { const a = d.I[t], b = d.I[t + 1], e = d.I[t + 2]; m.tri(v(a), v(b), v(e), colour(a), colour(b), colour(e)); }
  return m.build();
}
export function rock(c, seed, lod, q) {
  if (c.scan) return scanGeo(c, seed, lod, q);
  const r = stream(seed * 17 + 7), m = new Mesh(), size = sizeOf(c.size || [.8, 1.3], r), lo = ramp(c.tone, 0), hi = ramp(c.tone, 1), bandA = ramp(c.tone, .12), bandB = ramp(c.tone, .88), d = detailOf(c.detail ?? 2, lod, q);
  const one = (x, z, rr, s, flat) => blob(m, { x, z, y: rr * .12, rx: rr * (1 + r() * .3), ry: rr * (c.squash ?? .7) * flat, rz: rr * (1 + r() * .3), detail: d, rough: c.rough ?? .28, seed: seed + s, lo, hi, strata: c.strata ? c.strata : 0, bands: c.strata ? c.strata : 0, bandA, bandB, yaw: r() * 6.2832, floor: -.55, freq: c.freq || 1.7 });
  one(0, 0, size, 1, 1);
  if (c.cluster && lod < 3) for (let i = 0; i < count(c.cluster, lod, q, 1); i++) { const a = i * 2.2 + seed; one(Math.cos(a) * size * 1.15, Math.sin(a) * size * 1.15, size * (.28 + r() * .26), 2 + i, .9); }
  if (c.cap && lod < 2) blob(m, { y: size * .55, rx: size * .55, ry: size * .12, rz: size * .55, detail: Math.max(0, d - 1), rough: .2, seed: seed + 9, lo: ramp(c.cap, 0), hi: ramp(c.cap, 1), floor: -.2 });
  return m.build();
}

export function formation(c, seed, lod, q) {
  const r = stream(seed * 19 + 9), m = new Mesh(), size = sizeOf(c.size || [.85, 1.2], r), lo = ramp(c.tone, 0), hi = ramp(c.tone, 1), sides = segsOf(c.sides || 7, lod, q, 4), H = c.h * size, R = c.r * size;
  if (c.kind === 'spire') {
    const tiers = count(c.tiers || 4, lod, q, 2); let y = 0, ox = 0, oz = 0;
    for (let i = 0; i < tiers; i++) { const t = i / tiers, rr = R * (1 - t * .5) * (i === 1 || i === 2 ? .72 : 1) * (.9 + r() * .2), hh = H / tiers * (i === tiers - 1 ? 1.4 : 1); prism(m, { x: ox, y, z: oz, r0: rr, r1: rr * (i === tiers - 1 ? .4 : .88), h: hh, sides, twist: .3, jag: .12, seed: seed + i, lo: mix(lo, hi, t), hi: mix(lo, hi, t + 1 / tiers), cap: true, strata: lod < 2 ? 2 : 1, tone: .08 }); y += hh * .98; ox += (r() - .5) * .25 * R; oz += (r() - .5) * .25 * R; }
  } else if (c.kind === 'column') {
    const n = count(c.cols || 7, lod, q, 3);
    for (let i = 0; i < n; i++) { const a = i ? i / n * 6.2832 + seed : 0, d = i ? R * (.9 + r() * .6) : 0, hh = H * (i ? .45 + r() * .5 : 1); prism(m, { x: Math.cos(a) * d, z: Math.sin(a) * d, r0: R * .55, r1: R * .5, h: hh, sides: 6, jag: .05, seed: seed + i, lo, hi, cap: true, twist: .1 * i }); }
  } else if (c.kind === 'terrace') {
    const n = count(c.tiers || 4, lod, q, 2);
    for (let i = 0; i < n; i++) { const t = i / n; prism(m, { x: (r() - .5) * R * .2, z: (r() - .5) * R * .2, y: H * t, r0: R * (1 - t * .55), r1: R * (1 - (t + .8 / n) * .55), h: H / n, sides, jag: .1, seed: seed + i, lo: mix(lo, hi, t), hi: mix(lo, hi, t + .2), stretch: c.stretch || 1, cap: true, strata: lod < 1 ? 2 : 1, tone: .06 }); }
  } else if (c.kind === 'arch') {
    const gap = R * .9; for (const s of [-1, 1]) prism(m, { x: s * gap, r0: R * .45, r1: R * .38, h: H, sides: 5, jag: .1, seed: seed + s, lo, hi, cap: true });
    prism(m, { x: 0, y: H * .96, r0: R * 1.1, r1: R * .95, h: H * .2, sides: 6, jag: .08, seed: seed + 3, lo: hi, hi: mix(hi, [1, 1, 1], .12), stretch: .45, cap: true });
  }
  return m.build();
}

export function cover(c, seed, lod, q) {
  const r = stream(seed * 23 + 11), m = new Mesh(), size = sizeOf(c.size || [.8, 1.2], r), lo = ramp(c.leaf || c.tone, 0), hi = ramp(c.leaf || c.tone, 1);
  if (c.kind === 'pebbles') { const n = count(c.n || 9, lod, q, 3); for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, d = r() * .9 * size, rr = (.05 + r() * .09) * size; blob(m, { x: Math.cos(a) * d, y: rr * .2, z: Math.sin(a) * d, rx: rr * 1.3, ry: rr * .6, rz: rr, detail: 0, rough: .3, seed: i, lo, hi, floor: -.3 }); } return m.build(); }
  if (c.kind === 'moss') { const n = count(c.n || 5, lod, q, 2); for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, d = i ? r() * .55 * size : 0; blob(m, { x: Math.cos(a) * d, y: .02, z: Math.sin(a) * d, rx: (.28 + r() * .2) * size, ry: .1 * size, rz: (.28 + r() * .2) * size, detail: Math.max(0, 1 - lod), rough: .25, seed: i, lo, hi, floor: -.1 }); } return m.build(); }
  const n = count(c.blades || 16, lod, q, 3), H = c.h * size;
  for (let i = 0; i < n; i++) { const a = r() * 6.2832, d = Math.sqrt(r()) * .3 * size; blade(m, { x: Math.cos(a) * d, z: Math.sin(a) * d, yaw: a + (r() - .5), h: H * (.5 + r() * .6), w: (c.width || .05) * size, bend: .3 + r() * .5, segs: lod < 2 ? 2 : 1, lo, hi, lean: .2 + r() * .35, taper: .9 }); }
  return m.build();
}

const MAKE = { tree, shrub, plant, rock, formation, cover };
// recipe is { family, kind, ... }; the lookup lives in natural-habitats.js
export function makeNatural(family, recipe, seed, lod = 0, quality = 2) {
  const f = MAKE[family]; if (!f) throw new Error('natural family ' + family);
  return f(recipe, seed | 0, Math.max(0, Math.min(LODS - 1, lod | 0)), Math.max(0, Math.min(3, quality | 0)));
}
export const triangles = g => (g.attributes.position.count / 3) | 0;
