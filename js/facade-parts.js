// Geometry for the near facades: flat-shaded pieces placed by wall, not by world axis. Used by district-facades.js
// (towers and halls) and district-works.js (everything else); docs/URBAN_KIT.md explains the coordinates.
import { THREE } from './core.js';

const PI = Math.PI, H = PI / 2;

// ------------------------------------------------------------ geometry
// Flat-shaded quads and triangles with shared corners, in the attributes urbanMaterial reads.
const c3 = new THREE.Color();
export function batch() {
  const pos = [], nor = [], col = [], sur = [], idx = [];
  return {
    tris: () => idx.length / 3,
    // corners in order round the face, seen from outside
    face(pts, hex, surf, k = 1) {
      const [a, b] = pts, c = pts[2], n = pos.length / 3;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l < 1e-7) return;
      x /= l; y /= l; z /= l; c3.set(hex);
      for (const p of pts) { pos.push(p[0], p[1], p[2]); nor.push(x, y, z); col.push(c3.r * k, c3.g * k, c3.b * k); sur.push(surf); }
      for (let i = 1; i < pts.length - 1; i++) idx.push(n, n + i, n + i + 1);
    },
    packed: () => ({ position: Float32Array.from(pos), normal: Int8Array.from(nor, v => Math.round(v * 127)), color: Uint16Array.from(col, v => Math.round(Math.min(1, v) * 65535)), surf: Uint8Array.from(sur), index: idx }),
  };
}

// Finished buildings of one district, kept packed and joined once at the end.
export function pile() {
  const parts = []; let verts = 0, corners = 0;
  return {
    tris: () => corners / 3,
    add(b) { const p = b.packed(); if (!p.index.length) return; p.at = verts; verts += p.surf.length; corners += p.index.length; parts.push(p); },
    geometry() {
      if (!corners) return null;
      const g = new THREE.BufferGeometry(), put = (name, size, Type, norm) => { const a = new Type(verts * size); for (const p of parts) a.set(p[name], p.at * size); g.setAttribute(name, new THREE.BufferAttribute(a, size, norm)); };
      put('position', 3, Float32Array, false); put('normal', 3, Int8Array, true); put('color', 3, Uint16Array, true); put('surf', 1, Uint8Array, false);
      const index = verts > 65535 ? new Uint32Array(corners) : new Uint16Array(corners); let k = 0; for (const p of parts) for (const i of p.index) index[k++] = i + p.at;
      g.setIndex(new THREE.BufferAttribute(index, 1)); g.computeBoundingSphere(); return g;
    },
  };
}

// One wall seen from the street: u runs along it, y up, o out of it. `half` is the distance from the building's centre.
export function wallOf(lit, glow, m, f, half) {
  const yaw = m.yaw + f * H, c = Math.round(Math.cos(yaw)), s = Math.round(Math.sin(yaw));
  const at = (u, y, o) => { const z = half + o; return [m.x + u * c + z * s, y, m.z - u * s + z * c]; };
  const W = {
    at,
    // box standing on the wall, without the face that touches it. parts: f front, s sides, t top, b underside, r rear
    box(u, w, o0, o1, y0, y1, col, surf = 1, parts = 'fstb') {
      const a = u - w / 2, b = u + w / 2;
      if (parts.includes('f')) lit.face([at(a, y0, o1), at(b, y0, o1), at(b, y1, o1), at(a, y1, o1)], col, surf);
      if (parts.includes('s')) { lit.face([at(b, y0, o1), at(b, y0, o0), at(b, y1, o0), at(b, y1, o1)], col, surf); lit.face([at(a, y0, o0), at(a, y0, o1), at(a, y1, o1), at(a, y1, o0)], col, surf); }
      if (parts.includes('t')) lit.face([at(a, y1, o1), at(b, y1, o1), at(b, y1, o0), at(a, y1, o0)], col, surf);
      if (parts.includes('r')) lit.face([at(b, y0, o0), at(a, y0, o0), at(a, y1, o0), at(b, y1, o0)], col, surf);
      if (parts.includes('b')) lit.face([at(a, y0, o0), at(b, y0, o0), at(b, y0, o1), at(a, y0, o1)], col, surf);
    },
    // outline [out, y] from bottom to top, drawn along the wall. mitre: runs on round the corner to meet the next wall's (-1 or 1: at that end only)
    run(u, w, line, col, surf = 1, { mitre = false, ends = !mitre } = {}) {
      for (let i = 0; i < line.length - 1; i++) {
        const [o, y] = line[i], [q, z] = line[i + 1], a = mitre === true || mitre === -1 ? 1 : 0, b = mitre === true || mitre === 1 ? 1 : 0;
        lit.face([at(u - w / 2 - o * a, y, o), at(u + w / 2 + o * b, y, o), at(u + w / 2 + q * b, z, q), at(u - w / 2 - q * a, z, q)], col, surf);
      }
      if (ends && line.length > 2) for (const s of [-1, 1]) { const p = line.map(([o, y]) => at(u + s * w / 2, y, o)); lit.face(s > 0 ? p : p.reverse(), col, surf); }
    },
    // plan [along, out] from left to right, standing from y0 to y1
    post(u, plan, y0, y1, col, surf = 1, { top = false, under = false, list = lit, k = 1, taper = 1 } = {}) {
      for (let i = 0; i < plan.length - 1; i++) { const [a, o] = plan[i], [b, q] = plan[i + 1]; list.face([at(u + a, y0, o), at(u + b, y0, q), at(u + b * taper, y1, q * taper), at(u + a * taper, y1, o * taper)], col, surf, k); }
      if (top) list.face(plan.map(([a, o]) => at(u + a * taper, y1, o * taper)), col, surf, k);
      if (under) list.face([...plan].reverse().map(([a, o]) => at(u + a, y0, o)), col, surf, k);
    },
    // arch of n stones over an opening of width w whose curve springs at y; rise 1 is round, more is pointed
    arch(u, w, y, t, o0, o1, col, surf = 1, n = 6, rise = 1, back = false) {
      const r = w / 2, p = (k, R) => { const a = PI - PI * k / n, x = Math.cos(a), q = Math.sin(a); return [u + x * R, y + (rise > 1 ? (1 - Math.abs(x) ** 1.35) * R * rise : q * R)]; };
      for (let i = 0; i < n; i++) {
        const a = p(i, r), b = p(i + 1, r), c = p(i, r + t), d = p(i + 1, r + t);
        lit.face([at(a[0], a[1], o1), at(b[0], b[1], o1), at(d[0], d[1], o1), at(c[0], c[1], o1)], col, surf);
        lit.face([at(a[0], a[1], o0), at(b[0], b[1], o0), at(b[0], b[1], o1), at(a[0], a[1], o1)], col, surf);
        if (back) lit.face([at(c[0], c[1], o1), at(d[0], d[1], o1), at(d[0], d[1], o0), at(c[0], c[1], o0)], col, surf);
      }
    },
    pane(u, w, o, y0, y1, col, k = 1) { glow.face([at(u - w / 2, y0, o), at(u + w / 2, y0, o), at(u + w / 2, y1, o), at(u - w / 2, y1, o)], col, 0, k); },
    lamp(u, w, o0, o1, y0, y1, col, k = 1.2) {
      const a = u - w / 2, b = u + w / 2, q = (...p) => glow.face(p, col, 0, k);
      q(at(a, y0, o1), at(b, y0, o1), at(b, y1, o1), at(a, y1, o1)); q(at(b, y0, o1), at(b, y0, o0), at(b, y1, o0), at(b, y1, o1)); q(at(a, y0, o0), at(a, y0, o1), at(a, y1, o1), at(a, y1, o0));
    },
  };
  return W;
}

export const shade = (hex, k) => [16, 8, 0].reduce((a, b) => a | Math.min(255, Math.round(((hex >> b) & 255) * k)) << b, 0);
export const half = (r, n, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = PI - PI * i / n; return [Math.cos(a) * r, Math.sin(a) * r * k]; }); // half a round column


// Free-standing shapes about a building's centre. bar: a square beam between two points. ring: an outline [radius, y] from bottom to top, turned round (x, z).
export function shapes(lit, glow, m) {
  return {
    bar(a, b, t, col, surf = 1, list = lit, k = 1) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), flat = Math.hypot(d[0], d[2]), h = t / 2;
      const p = flat < L * .01 ? [h, 0, 0] : [d[2] / flat * h, 0, -d[0] / flat * h], q = [(p[1] * d[2] - p[2] * d[1]) / L, (p[2] * d[0] - p[0] * d[2]) / L, (p[0] * d[1] - p[1] * d[0]) / L];
      const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, j]) => [0, 1, 2].map(n => p[n] * i + q[n] * j)), on = (e, v) => [e[0] + v[0], e[1] + v[1], e[2] + v[2]];
      for (let i = 0; i < 4; i++) { const u = c[i], v = c[(i + 1) % 4]; list.face([on(a, u), on(a, v), on(b, v), on(b, u)], col, surf, k); }
    },
    ring(dx, dz, line, n, col, surf = 1, list = lit, k = 1) {
      const c = Math.round(Math.cos(m.yaw)), s = Math.round(Math.sin(m.yaw)), x = m.x + dx * c + dz * s, z = m.z - dx * s + dz * c, at = (i, [r, y]) => { const a = i * PI * 2 / n; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; };
      for (let j = 0; j < line.length - 1; j++) for (let i = 0; i < n; i++) list.face([at(i + 1, line[j]), at(i, line[j]), at(i, line[j + 1]), at(i + 1, line[j + 1])], col, surf, k);
    },
  };
}
