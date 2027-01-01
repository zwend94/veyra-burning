import { freeBuffer, freeReplaced, indexStaticBatch, markStaticGeometry } from './static-buffers.js';
// Shared kernel: global state, maths, procedural mesh kit, materials.
import * as THREE from 'three';
export { THREE, freeBuffer };

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angDelta = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length) % arr.length];
export const rand = (a, b) => a + Math.random() * (b - a);
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash2 = (x, y) => (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ 0x5bd1e995) >>> 0;

// Palette shared by every module
export const C = {
  cream: 0xe8dcc0, ember: 0xe0622d, teal: 0x2b6e73, dark: 0x24262e, steel: 0x7d8590, rust: 0x8a4a32,
  sand: 0xb59a78, plum: 0x4a2f48, bone: 0xc9c2b4, oxblood: 0x6b1f24, gold: 0xd9a441,
  domHull: 0x2b2b35, domTrim: 0x8f8aa0, domGlow: 0xa06bff,   // the Dominion: charcoal + violet
  kinHull: 0xb7a58a, kinTrim: 0xc4562a, kinGlow: 0xffa53d,   // the Kindling: worn cream/rust + amber
  engine: 0x59d8ff, window: 0xffd79a, leaf: 0x4f8a4c,
};

// Global mutable state (see CONTRACT.md)
export const G = {
  zone: 'city', mode: 'title', time: 0, dt: 0, paused: true,
  ents: [], vehicles: [], places: [], talk: {}, npcs: {},
  credits: 0, heat: 0, rep: 0, story: 0, joined: false, flags: {},
  upgrades: { laser: 0, shield: 0, engine: 0, missile: 0, blaster: 0, pack: 0 },
  cargo: {}, owned: ['kestrel'], ship: 'kestrel', paint: 0,
  player: null, veh: null, waypoint: null, quality: 2, sens: 1, invert: false, volume: 0.7,
};

// ---------------------------------------------------------------- mesh kit
const prim = {
  box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(),
  sph: new THREE.IcosahedronGeometry(0.5, 2),
  sphLo: new THREE.IcosahedronGeometry(0.5, 1),
  tor: {}, cyl: {},
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V3(), _s = V3(), _c = new THREE.Color();
// Tint jitter: the rng(7) stream with its state exposed. Deferred scenery can
// step over the draws it used to make at boot and replay them when it mounts,
// so neither it nor anything built after it changes colour.
const TINT_STEP = 0x6D2B79F5;
let tint = 7;
const jit = () => { tint = (tint + TINT_STEP) >>> 0; let t = tint; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const tints = Object.freeze({
  mark: () => tint,
  skip(draws) { tint = (tint + Math.imul(draws, TINT_STEP)) >>> 0; },
  replay(mark, build) { const now = tint; tint = mark; try { return build(); } finally { tint = now; } },
});

// Every primitive is written to its own array and merged once. Building a fleet
// that way leaves tens of megabytes to collect, so inside scratchKits() they
// share blocks that are reused by the next build and dropped after the load.
// Only for a build that merges all its kits before it returns.
const BLOCK = 1 << 18;
let blocks = null, block = -1, filled = 0;
export function scratchKits(build) {
  if (block >= 0) return build();
  if (!blocks) { blocks = []; queueMicrotask(() => { for (const b of blocks) freeBuffer(b.buffer); blocks = null; }); }
  block = 0; filled = 0;
  try { return build(); } finally { block = -1; }
}
function vertices(n) {
  if (block < 0 || n > BLOCK) return new Float32Array(n);
  if (filled + n > BLOCK) { block++; filled = 0; }
  const all = blocks[block] ??= new Float32Array(BLOCK);
  return all.subarray(filled, filled += n);
}

// computeVertexNormals for loose triangles, straight to 8 bits: the same values
// (its float32 steps included) without the four times larger array it would leave behind.
function flatNormals8(p) {
  const out = new Int8Array(p.length), f = Math.fround;
  for (let i = 0; i < p.length; i += 9) {
    const bx = p[i + 3], by = p[i + 4], bz = p[i + 5], ax = p[i + 6] - bx, ay = p[i + 7] - by, az = p[i + 8] - bz, cx = p[i] - bx, cy = p[i + 1] - by, cz = p[i + 2] - bz;
    const x = f(ay * cz - az * cy), y = f(az * cx - ax * cz), z = f(ax * cy - ay * cx), k = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
    out[i] = out[i + 3] = out[i + 6] = Math.round(f(x * k) * 127); out[i + 1] = out[i + 4] = out[i + 7] = Math.round(f(y * k) * 127); out[i + 2] = out[i + 5] = out[i + 8] = Math.round(f(z * k) * 127);
  }
  return out;
}
export class Kit {
  constructor() { this.l = []; this.g = []; }
  // o: {rx,ry,rz, glow:number (emissive, 1-4), flat:true to disable tint jitter}
  add(geo, c, x, y, z, sx, sy, sz, o = {}) {
    const source = geo.index && (geo.attributes.position.isInterleavedBufferAttribute || geo.attributes.position.itemSize !== 3) ? geo.toNonIndexed() : geo;
    const a = source.attributes.position.array, index = source.index?.array, n = index ? index.length * 3 : a.length;
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set(sx, sy, sz));
    const out = vertices(n), e = _m.elements, neg = sx * sy * sz < 0;
    for (let i = 0; i < n; i += 3) {
      const j = index ? index[i / 3] * 3 : i;
      const X = a[j], Y = a[j + 1], Z = a[j + 2];
      let k = i; if (neg) { const r = (i / 3) % 3; k = i + (r === 1 ? 3 : r === 2 ? -3 : 0); }
      out[k] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; out[k + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; out[k + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14];
    }
    _c.set(c); let f = o.glow || (o.flat ? 1 : 0.94 + jit() * 0.12);
    (o.glow ? this.g : this.l).push({ p: out, r: _c.r * f, g: _c.g * f, b: _c.b * f, s: o.surf }); // surf: surface family, read by urban.js
    return this;
  }
  box(x, y, z, w, h, d, c, o) { return this.add(prim.box, c, x, y, z, w, h, d, o); }
  sph(x, y, z, w, h, d, c, o) { return this.add(w > 3 ? prim.sph : prim.sphLo, c, x, y, z, w, h, d, o); }
  // Cylinder along Y; use rx:Math.PI/2 to lay it along Z. rt/rb = top/bottom radius
  cyl(x, y, z, rt, rb, h, c, o = {}) {
    const seg = o.seg || 12, key = rt.toFixed(3) + '|' + rb.toFixed(3) + '|' + seg;
    const g = prim.cyl[key] || (prim.cyl[key] = new THREE.CylinderGeometry(rt, rb, 1, seg).toNonIndexed());
    return this.add(g, c, x, y, z, 1, h, 1, o);
  }
  // Torus in the XY plane; arc in radians
  tor(x, y, z, R, r, c, o = {}) {
    const g = new THREE.TorusGeometry(R, r, o.rs || 8, o.seg || 40, o.arc || Math.PI * 2).toNonIndexed();
    return this.add(g, c, x, y, z, 1, 1, 1, o);
  }
  // Box whose TOP face is scaled by tx,tz
  taper(x, y, z, w, h, d, tx, tz, c, o) {
    const g = prim.box.clone(), a = g.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) if (a[i + 1] > 0) { a[i] *= tx; a[i + 2] *= tz; }
    return this.add(g, c, x, y, z, w, h, d, o);
  }
  // Box whose FRONT (-Z) face is scaled by fx,fy (noses, hull segments); dy shifts the front face (fraction of h)
  wedge(x, y, z, w, h, d, fx, fy, c, o = {}) {
    const g = prim.box.clone(), a = g.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) if (a[i + 2] < 0) { a[i] *= fx; a[i + 1] = a[i + 1] * fy + (o.dy || 0); }
    return this.add(g, c, x, y, z, w, h, d, o);
  }
  // Extruded convex polygon in the XZ plane: pts [[x,z],...], centred on height y, thickness th (wings, fins, decks)
  plate(pts, y, th, c, o = {}) {
    let A = 0; for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [d, e] = pts[(i + 1) % pts.length]; A += a * e - d * b; }
    const P = A > 0 ? pts : [...pts].reverse(), t = 0.5, v = [];
    for (let i = 1; i < P.length - 1; i++) {
      v.push(P[0][0], t, P[0][1], P[i + 1][0], t, P[i + 1][1], P[i][0], t, P[i][1]);
      v.push(P[0][0], -t, P[0][1], P[i][0], -t, P[i][1], P[i + 1][0], -t, P[i + 1][1]);
    }
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      v.push(a[0], -t, a[1], a[0], t, a[1], b[0], t, b[1], a[0], -t, a[1], b[0], t, b[1], b[0], -t, b[1]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3));
    return this.add(g, c, o.x || 0, y, o.z || 0, 1, th, 1, o);
  }
  // compact: colour in 16 bits and normals in 8, to save memory where a district carries a lot of detail
  static merge(list, compact, normals = true) {
    let n = 0; for (const e of list) n += e.p.length;
    const pos = new Float32Array(n), col = compact ? new Uint16Array(n) : new Float32Array(n);
    const encode = compact ? value => Math.round(Math.min(1, Math.fround(value)) * 65535) : value => value;
    let k = 0;
    for (const e of list) {
      pos.set(e.p, k);
      const r = encode(e.r), g = encode(e.g), b = encode(e.b);
      const end = k + e.p.length;
      for (; k < end; k += 3) { col[k] = r; col[k + 1] = g; col[k + 2] = b; }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3, !!compact));
    if (compact) g.setAttribute('normal', new THREE.BufferAttribute(flatNormals8(pos), 3, true));
    else if (normals) g.computeVertexNormals();
    if (list.some(e => e.s)) { const s = new Uint8Array(n / 3); let j = 0; for (const e of list) { s.fill(e.s || 0, j, j += e.p.length / 3); } g.setAttribute('surf', new THREE.BufferAttribute(s, 1)); }
    return g;
  }
  litGeo() { return Kit.merge(this.l); }
  glowGeo() { return Kit.merge(this.g); }
  // -> THREE.Group holding up to two meshes (lit + glow)
  // split: metres. Primitives whose largest bounding-box side is below it go to grp.userData.detail (own lit + glow meshes)
  build(o = {}) {
    const grp = new THREE.Group();
    let L = this.l, Gl = this.g, dL = null, dG = null;
    if (o.split) {
      const small = p => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9, e = 1e9, f = -1e9; for (let i = 0; i < p.length; i += 3) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); d = Math.max(d, p[i + 1]); e = Math.min(e, p[i + 2]); f = Math.max(f, p[i + 2]); } return Math.max(b - a, d - c, f - e) < o.split; };
      L = []; Gl = []; dL = []; dG = [];
      for (const q of this.l) (small(q.p) ? dL : L).push(q);
      for (const q of this.g) (small(q.p) ? dG : Gl).push(q);
    }
    const finish = geo => { freeReplaced(geo, () => { if (o.staticBuffers) indexStaticBatch(geo); if (o.pack) packSurface(geo, o.pack === 'color'); }); return o.staticBuffers || o.pack ? markStaticGeometry(geo) : geo; };
    const fill = (g, lit, glow) => {
      if (lit.length) { const geo = finish(Kit.merge(lit, o.compact)); const m = new THREE.Mesh(geo, o.mat || mats.lit); m.castShadow = o.cast !== false && !(o.compact && g !== grp); m.receiveShadow = o.receive !== false; g.add(m); g.userData.lit = m; }
      if (glow.length) {
        const mat = o.glow || mats.glow;
        // Static unlit meshes never use vertex normals (no environment map,
        // animation or collision raycast). Keep normals for every other caller.
        const normals = !(o.staticBuffers && mat.isMeshBasicMaterial && !mat.envMap);
        const geo = finish(Kit.merge(glow, false, normals));
        const m = new THREE.Mesh(geo, mat); g.add(m); g.userData.glow = m;
      }
    };
    fill(grp, L, Gl);
    if (dL) { const det = new THREE.Group(); fill(det, dL, dG); grp.add(det); grp.userData.detail = det; }
    return grp;
  }
}

// A plain loop: a callback boxes every number, megabytes of garbage per hull.
function above(a, limit) { for (let i = 0; i < a.length; i++) if (a[i] > limit) return true; return false; }

// Lossless to the eye and less than half the bytes: normals in 8 bits, colour in 16. A batch with boosted colours (past 1)
// uses half floats so nothing clips. Only for finished scenery: code that later reads these arrays as floats must use getX.
// keepNormals: capital hulls pack their colour here; the streamed fleet packs its normals in buildCapital.
export function packSurface(geo, keepNormals = false) {
  const n = keepNormals ? null : geo.attributes.normal, c = geo.attributes.color;
  if (n?.array instanceof Float32Array) {
    const a = new Int8Array(n.array.length); for (let i = 0; i < a.length; i++) a[i] = Math.round(n.array[i] * 127);
    geo.setAttribute('normal', new THREE.BufferAttribute(a, 3, true));
  }
  if (c?.array instanceof Float32Array) {
    const from = c.array, a = new Uint16Array(from.length), boosted = above(from, 1);
    for (let i = 0; i < a.length; i++) a[i] = boosted ? THREE.DataUtils.toHalfFloat(from[i]) : Math.round(Math.max(0, from[i]) * 65535);
    geo.setAttribute('color', boosted ? new THREE.Float16BufferAttribute(a, 3) : new THREE.BufferAttribute(a, 3, true));
  }
  return geo;
}

// ---------------------------------------------------------------- materials
export const mats = {
  lit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0.18 }),
  hull: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.22 }), // adds procedural plating
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
};
// Triplanar-ish hull plating: tinted panels, seams and wear, computed in object space so it is resolution independent.
mats.hull.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position; vON=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOP; varying vec3 vON;
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
// Joint width comes from the coordinate before rows are staggered: across a row edge the staggered one jumps, its derivative
// explodes and the joint breaks into dashes.
float plate(vec2 u,float s,out float seam){u/=s;vec2 du=fwidth(u);float r=floor(u.y);u.x+=hh(vec2(r,3.))*4.;vec2 k=vec2(1.7+hh(vec2(r,9.))*1.6,1.);vec2 g=vec2(u.x/k.x,u.y);vec2 f=fract(g);vec2 w=du/k+1e-5;vec2 e=min(f,1.-f)*k;float ww=max(w.x*k.x,w.y);float fade=1.-smoothstep(.12,.6,ww);seam=(1.-smoothstep(.018,.018+ww*1.3,min(e.x,e.y)))*fade;return mix(.5,hh(floor(g)),fade);}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 a=abs(vON);vec2 u=a.y>.6?vOP.xz:(a.x>a.z?vOP.zy:vOP.xy);float s1,s2;float p=plate(u,3.,s1),q=plate(u+37.,14.,s2);
diffuseColor.rgb*=(.84+.2*p)*(.88+.22*q)*(1.-.45*s1)*(1.-.5*s2);
if(vON.y>.6){vec2 w=vOP.xz;float near=1.-smoothstep(.04,.3,max(fwidth(w.x),fwidth(w.y)));
float grime=vn2(w*.23)*.65+vn2(w*.91+17.)*.35;diffuseColor.rgb*=mix(1.,.7+.52*grime,.85);
diffuseColor.rgb*=1.+near*(.22*(vn2(w*6.)-.5)-.16*smoothstep(.62,.9,vn2(vec2(w.x*.6,w.y*7.)+31.)));
vec2 j=abs(fract(w/1.5)-.5);diffuseColor.rgb*=1.-.22*near*smoothstep(.47,.495,max(j.x,j.y));}}`);
};

// ---------------------------------------------------------------- text signs
export function textTexture(text, o = {}) {
  const w = o.w || 512, h = o.h || 128, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d'); x.fillStyle = o.bg || '#0d0f16'; x.fillRect(0, 0, w, h);
  x.strokeStyle = o.color || '#ffb060'; x.lineWidth = 5; if (o.frame !== false) x.strokeRect(9, 9, w - 18, h - 18);
  const lines = text.split('\n'); let fs = Math.floor((h * 0.62) / lines.length);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = o.color || '#ffb060';
  const font = s => `800 ${s}px "Saira Condensed","Arial Narrow",sans-serif`; x.font = font(fs);
  const mw = Math.max(...lines.map(l => x.measureText(l).width)); if (mw > w * 0.86) { fs *= (w * 0.86) / mw; x.font = font(fs); }
  x.shadowColor = o.color || '#ffb060'; x.shadowBlur = h * 0.12;
  lines.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.08));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// Glowing sign plane facing +Z, width w metres. Position/rotate the returned mesh yourself.
export function sign(text, w, color = '#ffb060', o = {}) {
  const ratio = o.ratio || 4, t = textTexture(text, { color, bg: o.bg, w: 512, h: Math.round(512 / ratio), frame: o.frame });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / ratio), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); m.material.color.setScalar(o.boost || 1.5); return m;
}
