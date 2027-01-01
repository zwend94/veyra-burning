// Building blocks for very large round structures: stations, future megastructure sections, domes.
// Everything is placed by azimuth, radius and height round one axis, and ends up in three batches
// (lit hull, lamps, glass), however large the structure. Azimuth 0 faces +z and grows toward +x.
import { THREE, mats, rng } from './core.js';

const _c = new THREE.Color();
export function createShell({ center = [0, 0, 0], segments = 48, seed = 1 } = {}) {
  const [cx, cy, cz] = center, lit = { p: [], c: [] }, glow = { p: [], c: [] }, glass = { p: [], c: [] }, fine = { p: [], c: [] }, fineGlow = { p: [], c: [] }, boxes = [];
  const r = rng(seed), step = Math.PI * 2 / segments;
  const at = (a, rad, y) => [cx + Math.sin(a) * rad, y, cz + Math.cos(a) * rad];
  const face = (to, a, b, c, d, colour, k = 1) => { _c.set(colour).multiplyScalar(k); to.p.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) to.c.push(_c.r, _c.g, _c.b); };
  const S = {
    center, segments, step, at, boxes, random: r, lit, glow,
    // Radius of a sphere round the centre at height y.
    round: (R, y) => Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)),
    // Run fn(azimuth start, azimuth end, index) for every segment the structure keeps.
    each(fn, keep = null) { for (let i = 0; i < segments; i++) { const a = i * step; if (!keep || keep(a, a + step, i)) fn(a, a + step, i); } },
    // An outward wall from (r0, y0) up to (r1, y1).
    wall(a0, a1, r0, y0, r1, y1, colour, k = 1, to = lit) { face(to, at(a0, r0, y0), at(a1, r0, y0), at(a1, r1, y1), at(a0, r1, y1), colour, k); },
    // A level ring of floor (up) or soffit (down) between two radii.
    floor(a0, a1, r0, r1, y, colour, up = true, k = 1, to = lit) { const q = [at(a0, r0, y), at(a0, r1, y), at(a1, r1, y), at(a1, r0, y)]; if (!up) q.reverse(); face(to, ...q, colour, k); },
    // A plate standing proud of a wall, with its four returns, so seams read as depth and not as lines.
    plate(a0, a1, r0, y0, r1, y1, out, colour, k = 1, gap = .45, to = fine) {
      const da = gap / Math.max(r0, r1), t = gap / Math.max(.1, Math.hypot(y1 - y0, r1 - r0)), A = a0 + da, B = a1 - da, ya = y0 + (y1 - y0) * t, yb = y1 - (y1 - y0) * t, ra = r0 + (r1 - r0) * t, rb = r1 - (r1 - r0) * t;
      const i = [at(A, ra, ya), at(B, ra, ya), at(B, rb, yb), at(A, rb, yb)], b = out / 90, o = [at(A + b * .4, ra + out, ya + out * .3), at(B - b * .4, ra + out, ya + out * .3), at(B - b * .4, rb + out, yb - out * .3), at(A + b * .4, rb + out, yb - out * .3)];
      face(to, ...o, colour, k); for (let j = 0; j < 4; j++) face(to, i[j], i[(j + 1) % 4], o[(j + 1) % 4], o[j], colour, k * .72);
    },
    // A block on the hull: w along the ring, d outward, h up. Its inner face is never seen and is left out.
    block(a, rad, y, w, h, d, colour, { k = 1, lamp = 0, top = 1, to } = {}) {
      to ??= lamp ? glow : lit; const v = (s, q, u) => { const ww = u > 0 ? w * top : w, p = at(a, rad + q * d, y + u * h / 2); return [p[0] + Math.cos(a) * s * ww / 2, p[1], p[2] - Math.sin(a) * s * ww / 2]; }, m = lamp || k;
      face(to, v(-1, 1, -1), v(1, 1, -1), v(1, 1, 1), v(-1, 1, 1), colour, m);
      face(to, v(1, 1, -1), v(1, 0, -1), v(1, 0, 1), v(1, 1, 1), colour, m * (lamp ? 1 : .85)); face(to, v(-1, 0, -1), v(-1, 1, -1), v(-1, 1, 1), v(-1, 0, 1), colour, m * (lamp ? 1 : .85));
      face(to, v(-1, 1, 1), v(1, 1, 1), v(1, 0, 1), v(-1, 0, 1), colour, m); face(to, v(-1, 0, -1), v(1, 0, -1), v(1, 1, -1), v(-1, 1, -1), colour, m * (lamp ? 1 : .7));
    },
    // Lamps and windows lie a hand's breadth off the surface behind them.
    lamp(a0, a1, r0, y0, r1, y1, colour, k = 1.3, near = false) { S.wall(a0, a1, r0 + .2, y0, r1 + .2, y1, colour, k, near ? fineGlow : glow); },
    pane(a0, a1, r0, y0, r1, y1, colour = 0xffffff) { S.wall(a0, a1, r0, y0, r1, y1, colour, 1, glass); },
    // A tall window with a round head, in strips: lit glass as seen from outside.
    arch(a, rad, y, w, h, colour, k = 1.2, to = fineGlow) {
      const half = w / 2 / rad, spring = h - w / 2, n = 5; S.wall(a - half, a + half, rad + .25, y, rad + .25, y + spring, colour, k, to);
      for (let i = 0; i < n; i++) { const t0 = Math.PI * i / n, t1 = Math.PI * (i + 1) / n, c = at(a, rad + .25, y + spring); _c.set(colour).multiplyScalar(k);
        to.p.push(...c, ...at(a + Math.cos(t0) * half, rad + .25, y + spring + Math.sin(t0) * w / 2), ...at(a + Math.cos(t1) * half, rad + .25, y + spring + Math.sin(t1) * w / 2)); for (let j = 0; j < 3; j++) to.c.push(_c.r, _c.g, _c.b); }
    },
    // Solid part of a ring, for ships. Arcs are boxed a few segments at a time.
    solid(a0, a1, r0, r1, y0, y1) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i <= 4; i++) for (const q of [r0, r1]) { const [x, , z] = at(a0 + (a1 - a0) * i / 4, q, 0); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } boxes.push({ x0, x1, y0, y1, z0, z1 }); },
    // A free face, for the few parts that do not follow the ring.
    quad(a, b, c, d, colour, k = 1, to = lit) { face(to, a, b, c, d, colour, k); },
    // Two meshes that are always there (hull, lamps), one of glass, and a near pair with the plates, sills and windows.
    build({ glassMaterial }) {
      const geo = (l, normals) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(l.p), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(l.c), 3)); if (normals) g.computeVertexNormals(); return g; };
      const mesh = (l, mat, name) => { const m = new THREE.Mesh(geo(l, mat !== mats.glow), mat); m.name = name; m.castShadow = m.receiveShadow = false; m.userData.noShadow = true; return m; };
      const far = new THREE.Group(), near = new THREE.Group(); far.add(mesh(lit, mats.hull, 'shell hull'), mesh(glow, mats.glow, 'shell lamps'));
      if (glass.p.length) far.add(mesh(glass, glassMaterial, 'shell glass')); near.add(mesh(fine, mats.hull, 'shell plating'), mesh(fineGlow, mats.glow, 'shell windows'));
      return { far, near, boxes, tris: { far: (lit.p.length + glow.p.length + glass.p.length) / 9, near: (fine.p.length + fineGlow.p.length) / 9 } };
    },
  };
  return S;
}
