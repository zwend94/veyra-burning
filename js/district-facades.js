// Architecture for Veyra's towers and halls: what turns a district's plain boxes into its own kind of building.
// Built when the camera comes near a district, one wall a frame, and freed when it leaves, so the permanent
// district meshes, their memory and every distant view stay as they were. Visual only: no colliders, walk nodes or
// layout random numbers. Below 3 m nothing stands more than 0.3 m from its wall. Each district costs two draws.
// The buildings to dress come from buildDistrict (`masses`); docs/URBAN_KIT.md says how to add a style.
import { THREE, G, rng } from './core.js';
import { LOOKS } from './looks.js';
import { urbanMaterial, glazing, SURF } from './urban.js';

const PI = Math.PI, H = PI / 2;
// By quality: how far from a district's centre its buildings are dressed, and the most triangles it may spend.
export const REACH = [250, 330, 420, 420], CAP = [20000, 40000, 40000, 40000];

// ------------------------------------------------------------ geometry
// Flat-shaded quads and triangles with shared corners, in the attributes urbanMaterial reads.
const c3 = new THREE.Color();
function batch() {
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
function pile() {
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
function wallOf(lit, glow, m, f, half) {
  const yaw = m.yaw + f * H, c = Math.round(Math.cos(yaw)), s = Math.round(Math.sin(yaw));
  const at = (u, y, o) => { const z = half + o; return [m.x + u * c + z * s, y, m.z - u * s + z * c]; };
  const W = {
    at,
    // box standing on the wall, without the face that touches it. parts: f front, s sides, t top, b underside
    box(u, w, o0, o1, y0, y1, col, surf = 1, parts = 'fstb') {
      const a = u - w / 2, b = u + w / 2;
      if (parts.includes('f')) lit.face([at(a, y0, o1), at(b, y0, o1), at(b, y1, o1), at(a, y1, o1)], col, surf);
      if (parts.includes('s')) { lit.face([at(b, y0, o1), at(b, y0, o0), at(b, y1, o0), at(b, y1, o1)], col, surf); lit.face([at(a, y0, o0), at(a, y0, o1), at(a, y1, o1), at(a, y1, o0)], col, surf); }
      if (parts.includes('t')) lit.face([at(a, y1, o1), at(b, y1, o1), at(b, y1, o0), at(a, y1, o0)], col, surf);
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

const shade = (hex, k) => [16, 8, 0].reduce((a, b) => a | Math.min(255, Math.round(((hex >> b) & 255) * k)) << b, 0);
const half = (r, n, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = PI - PI * i / n; return [Math.cos(a) * r, Math.sin(a) * r * k]; }); // half a round column

// ------------------------------------------------------------ the building's own numbers
// The window grid is the one districts.js draws: bays of about 3.6 m, storeys of 3.8 or 4.4 m, sills 0.25 or 0.1 m above the floor line.
function faces(id, m, lit, glow) {
  const step = id === 'court' ? 5 : id === 'glass' || id === 'canopy' ? 4.4 : 3.8, winH = id === 'canopy' ? 2.6 : 1.9, out = [];
  for (let f = 0; f < 4; f++) for (const upper of [false, true]) {
    const w = f & 1 ? (upper ? m.d2 : m.d) : (upper ? m.w2 : m.w), depth = f & 1 ? (upper ? m.w2 : m.w) : (upper ? m.d2 : m.d), y0 = upper ? m.low + 1.5 : 6, y1 = (upper ? m.h : m.low) - 1.5;
    const bays = Math.floor((w - 2) / 3.6), pitch = (w - 2) / bays, rows = []; for (let y = y0; y < y1 - 1.8; y += step) rows.push(y);
    out.push({ ...wallOf(lit, glow, m, f, depth / 2), f, upper, w, bays, pitch, step, winH, rows, x: i => -w / 2 + 1 + pitch * (i + .5), y0, y1, top: upper ? m.h : m.low, foot: upper ? m.low + .6 : 4.9, door: m.doors[f] });
  }
  return out;
}
const { masonry: MA, paint: PA, metal: ME, glass: GL, cloth: CL, foliage: FO, wood: WO } = SURF;
// piers between the bays, a sill line under every row of windows: the relief every style starts from
function grid(g, col, { depth = .3, width = .5, sill = .2, sillCol = col, plan = null, from = g.foot, to = g.top - .3, each = 1, surf = MA } = {}) {
  const shape = plan || [[-width / 2, 0], [-width / 2, depth], [width / 2, depth], [width / 2, 0]];
  for (let i = 0; i <= g.bays; i += each) g.post(g.x(i - .5), shape, from, to, col, surf);
  if (sill) for (const y of g.rows) g.run(0, g.w - 1.2, [[0, y - .12], [sill, y + .04], [sill, y + .16], [0, y + .24]], sillCol, surf);
}
// what stands round the door at street level, kept within the 0.3 m the pavement allows
function plinth(g, col, h = .9) { g.run(0, g.w, [[.29, 0], [.29, h - .14], [.16, h]], col, MA, { mitre: true }); }

// ------------------------------------------------------------ styles: one per district, each its own way of building
const STYLES = {
  // Glass Market: glazed prow fins, stacks of bay windows lit from inside, a coved cornice and a glasshouse on the roof
  glass(m, F, R, look, fine) {
    const tile = shade(m.wall, 1.18), pale = 0x8fd8d4, rose = 0xe07aa4, frame = 0x24424c;
    for (const g of F) {
      if (!g.upper) plinth(g, shade(m.wall, .62));
      grid(g, tile, { plan: [[-.3, 0], [0, .5], [.3, 0]], sill: .16, sillCol: g.upper ? rose : pale, surf: PA });
      const stacks = g.upper ? [Math.floor(g.bays / 2)] : g.bays > 5 ? [1, g.bays - 2] : [Math.floor(g.bays / 2)];
      if (fine > 0 || !g.upper) for (const i of stacks) {
        const u = g.x(i), a = g.pitch / 2 - .12, plan = [[-a, 0], [-a * .55, 1.05], [a * .55, 1.05], [a, 0]], foot = g.rows[0] - .5, head = g.rows.at(-1) + 3;
        g.post(u, [[-a, 0], [-a * .55, 1.05], [a * .55, 1.05], [a, 0]].map(([x, o]) => [x * .3, o * .3]), foot - 1.3, foot - 1.29, frame, ME);
        for (let k = 0; k < 3; k++) { const p = plan[k], q = plan[k + 1]; g.post(u, [[p[0] * .3, p[1] * .3], [q[0] * .3, q[1] * .3]], foot - 1.3, foot, shade(rose, .8), PA, { taper: 1 / .3 }); }
        for (const y of g.rows) {
          g.post(u, plan, y - .5, y + .55, tile, PA); const lit = R() < .62, tint = lit ? [0x9ff5ee, 0xffd1e6, 0xfff0a8][Math.floor(R() * 3)] : 0x2a4a58;
          g.post(u, plan.map(([x, o]) => [x * .96, o * .96]), y + .55, y + g.step - .5, tint, lit ? 0 : GL, lit ? { list: g.glow, k: .8 } : {});
          if (fine > 0) for (const [x, o] of plan.slice(1, 3)) g.box(u + x, .12, o - .1, o + .05, y + .55, y + g.step - .5, frame, ME, 'fs');
        }
        g.post(u, plan.map(([x, o]) => [x * 1.08, o * 1.12]), head + .9, head + 1.15, rose, PA, { top: true, under: true });
      }
      g.run(0, g.w, [[.1, g.top - 1.5], [.28, g.top - 1.2], [.75, g.top - .5], [1.15, g.top], [1.15, g.top + .7], [.4, g.top + .82]], g.upper ? rose : pale, PA, { mitre: true });
      if (!g.upper) for (const e of [-1, 1]) { g.post(e * (g.w / 2 - .3), half(.29, 4), 0, 4.9, tile, PA); g.post(e * (g.w / 2 - .02), half(.62, 5), 4.9, g.top - 1.3, tile, PA, { under: true }); }
    }
    // a glasshouse along the roof: ribs, ridge and lit panes
    const g = F.find(q => q.f === 0 && q.upper); if (!g) return;
    const y = m.h + .8, w = m.w2 * .4, d = m.d2 * .36, o = g.out;
    for (const s of [-1, 1]) {
      const A = (u, h, z) => g.at(u, h, z * s - o), P = (a, b, c, e) => s > 0 ? [a, b, c, e] : [b, a, e, c];
      for (let i = 0; i < 5; i++) {
        const a = -w + i * w * .4, b = a + w * .4; g.lit.face(P(A(a, y, d), A(b, y, d), A(b, y + 1.1, d), A(a, y + 1.1, d)), frame, ME);
        g.glow.face(P(A(a + .1, y + 1.1, d), A(b - .1, y + 1.1, d), A(b - .1, y + 2.5, d), A(a + .1, y + 2.5, d)), 0xbff5dc, 0, .85); g.glow.face(P(A(a + .1, y + 2.5, d), A(b - .1, y + 2.5, d), A(b - .1, y + 4.6, 0), A(a + .1, y + 4.6, 0)), 0x9fe6d8, 0, .6);
      }
      g.lit.face(s > 0 ? [A(w, y, d), A(w, y, 0), A(w, y + 4.6, 0), A(w, y + 2.5, d)] : [A(w, y, 0), A(w, y, d), A(w, y + 2.5, d), A(w, y + 4.6, 0)], 0x3a6a70, GL); g.lit.face(s > 0 ? [A(-w, y, 0), A(-w, y, d), A(-w, y + 2.5, d), A(-w, y + 4.6, 0)] : [A(-w, y, d), A(-w, y, 0), A(-w, y + 4.6, 0), A(-w, y + 2.5, d)], 0x3a6a70, GL);
    }
  },

  // Sovereign Court: battered buttresses in stages, a lit prow up the middle, pointed doorways and corner pinnacles
  court(m, F, R, look, fine) {
    const stone = shade(m.wall, 1.35), dark = shade(m.wall, .8), glowing = 0xa06bff;
    for (const g of F) {
      if (!g.upper) plinth(g, dark, 1.5);
      const top = g.top, stages = g.upper ? [[g.foot, top + 1.6, 1.0]] : [[0, 4.4, .29], [4.4, top * .42, 1.5], [top * .42, top * .74, 1.1], [top * .74, top + 2.6, .7]];
      for (const e of [-1, 1]) stages.forEach(([a, b, o], i) => { const next = stages[i + 1]?.[2] ?? .1; g.run(e * (g.w / 2 - 1.05), 2.1, next < o ? [[0, a], [o, a], [o, b - 1.2], [next, b], [0, b]] : [[o, a], [o, b]], stone, MA); });
      for (let y = g.upper ? top - 9 : 17; y < top - 6; y += g.upper ? 99 : 14) g.run(0, g.w - 4.2, [[0, y - .5], [.85, y], [.85, y + .4], [0, y + .75]], stone, MA);
      // corbels under a heavy cornice
      if (fine > 0) for (let i = 0, n = Math.floor((g.w - 4) / 1.9); i <= n; i++) g.run(-g.w / 2 + 2 + i * (g.w - 4) / n, .6, [[0, top - 2.6], [.8, top - 1.5], [.8, top - 1.1]], dark, MA);
      g.run(0, g.w, [[.5, top - 1.2], [1.1, top - .7], [1.1, top + .7], [.6, top + 1.1]], stone, MA, { mitre: true });
      // the prow: a blade of stone with light down both sides
      if (!g.upper) {
        const y0 = 22 < top - 12 ? 22 : 12; for (const s of [-1, 1]) g.lamp(s * 1.15, .14, 0, .75, y0 + 1, top - 3, glowing, 1.5);
        g.post(0, [[-1, 0], [0, 1.7], [1, 0]], y0, top + 5, stone, MA); g.post(0, [[-1, 0], [0, 1.7], [1, 0]], top + 5, top + 8, stone, MA, { taper: .02 }); g.post(0, [[-1, 0], [0, 1.7], [1, 0]].map(([x, o]) => [x * .1, o * .05]), y0 - 3, y0, dark, MA, { taper: 1 });
        // doorway: orders stepping in to the shutter
        const u = g.door; for (const [w, t, o] of [[4.5, .5, .29], [3.9, .32, .2]]) { for (const s of [-1, 1]) g.box(u + s * (w / 2 + t / 2), t, 0, o, 0, 4.4, stone, MA, 'fs'); g.arch(u, w, 4.4, t, 0, o + (o > .25 ? .5 : .2), stone, MA, 6, 1.35); }
        g.lamp(u, .5, .1, .5, 6.5, 7.6, glowing, 1.6);
      }
      // pinnacles where two walls meet
      const e = g.w / 2 - .9, py = top + (g.upper ? .8 : 2.4); g.post(e, [[-.8, -1.7], [-.8, -.1], [.8, -.1], [.8, -1.7], [-.8, -1.7]], top, py + 2.2, stone, MA); g.post(e, [[-.8, -.8], [-.8, .8], [.8, .8], [.8, -.8], [-.8, -.8]].map(([x, o]) => [x, o - .9]), py + 2.2, py + 2.21, stone, MA);
      const tip = g.at(e, py + 7.5, -.9), c = [[-.95, -1.85], [-.95, .05], [.95, .05], [.95, -1.85], [-.95, -1.85]]; for (let i = 0; i < 4; i++) g.lit.face([g.at(e + c[i][0], py + 2.2, c[i][1]), g.at(e + c[i + 1][0], py + 2.2, c[i + 1][1]), tip], dark, MA);
    }
  },

  // Canopy Gardens: an arcade at the street, arched windows, tiled eaves and hanging gardens on railed terraces
  canopy(m, F, R, look, fine) {
    const plaster = shade(m.wall, 1.06), green = 0x4f9a82, tileC = 0x3f8f78, white = 0xf6efdc, leaf = () => look.leaf[Math.floor(R() * look.leaf.length)];
    // trailing plants: pointed sprays of uneven length, dark behind and light in front
    const trail = (g, u, w, o, y, drop) => { for (const back of fine > 0 ? [1, 0] : [0]) { const n = Math.max(3, Math.round(w / (back ? 1.5 : 1.1))), p = w / n; for (let i = 0; i < n; i++) {
      const a = u - w / 2 + p * (i - .12), b = a + p * 1.24, z = o + (back ? -.12 : .06) + R() * .12, l = drop * (.3 + R() * .8) * (back ? 1.15 : 1), k = back ? .55 : .8 + R() * .3, col = shade(leaf(), k), tip = a + (b - a) * (.3 + R() * .4);
      g.lit.face([g.at(a, y - l * .35, z), g.at(tip, y - l, z + .06), g.at(b, y - l * .45, z), g.at(b, y + .25, z - .1), g.at(a, y + .25, z - .1)], col, FO);
    } } };
    for (const g of F) {
      grid(g, plaster, { depth: .22, width: .62, sill: .24, sillCol: white });
      const arched = g.rows.length > 2 ? [g.rows[0], g.rows.at(-1)] : [g.rows.at(-1)];
      if (fine > 0) for (const y of arched) for (let i = 0; i < g.bays; i++) g.arch(g.x(i), g.pitch * .66, y + 2.35, .3, 0, .34, white, MA, 4);
      if (!g.upper) {
        plinth(g, 0xb8a888, .6);
        // arcade: engaged columns and round arches, broken for the door
        const n = Math.floor(g.w / 3.4), p = g.w / n; for (let i = 0; i <= n; i++) { const u = -g.w / 2 + i * p; if (Math.abs(u - g.door) < 2 || Math.abs(u - g.door) > 3.4 && Math.abs(u - g.door) < 6.6) continue; g.post(u, half(.29, 4), .6, 3.1, white, MA); g.box(u, .82, 0, .3, 3.1, 3.38, white, MA); }
        g.run(0, g.w, [[.05, 3.38], [.42, 3.5], [.42, 3.82], [.05, 4]], white, MA, { mitre: true });
        for (const s of [-1, 1]) g.box(g.door + s * 2.05, .5, 0, .29, 0, 3.4, white, MA, 'fs'); g.run(g.door, 5.2, [[0, 4], [1.5, 4.02], [1.5, 4.14], [0, 5.3]], tileC, PA); for (const s of [-1, 1]) g.run(g.door + s * 2.1, .26, [[0, 3.3], [.2, 3.35], [1.3, 3.95], [0, 4]], green, WO);
        // rails and gardens on the terraces the tower already has
        for (let y = 9; y < m.low; y += 14) { const w = g.w * .7; g.box(0, w, 1.12, 1.2, y + 1.36, y + 1.46, green, ME, 'ftb'); for (let i = 0, k = Math.round(w / (fine > 0 ? 1.6 : 3.2)); i <= k; i++) g.box(-w / 2 + .04 + i * (w - .08) / k, .07, 1.13, 1.19, y + .4, y + 1.36, green, ME, 'f'); g.run(0, w, [[0, y - .75], [1.05, y - .02]], white, MA); trail(g, 0, w * .94, 1.24, y + .35, 2.1); }
      }
      // eaves: a skirt of green tile on brackets
      const t = g.top; g.run(0, g.w, [[.15, t - 1.1], [.35, t - .75], [1.45, t - .28], [1.45, t - .1]], white, MA, { mitre: true }); g.run(0, g.w, [[1.6, t - .12], [1.6, t + .08], [.1, t + 1.55], [-.5, t + 1.6]], tileC, PA, { mitre: true });
      if (fine > 0) for (let i = 0; i <= g.bays; i++) g.run(g.x(i - .5), .34, [[0, t - 2.5], [.28, t - 2.2], [1.25, t - .5]], green, WO);
      if (g.upper) trail(g, 0, g.w * .86, .55, m.low + 1.7, 1.2); else if (R() < .7) trail(g, (R() - .5) * g.w * .4, g.w * .4, 1.62, t + .1, 4.5);
    }
  },

  // The Sump: pipe bundles, sheds hung off the wall on struts, fire stairs and sheet-metal patches
  sump(m, F, R, look, fine) {
    const rust = 0x8a4a28, iron = 0x3a3630, brass = 0x9a7a38, sheet = [0x6a7a4a, 0x7a4a30, 0x55625a, 0x8a6a34], pick = a => a[Math.floor(R() * a.length)], light = [0x9dff62, 0xff4fa8, 0x46e8ff, 0xffa53d];
    for (const g of F) {
      if (!g.upper) plinth(g, 0x2c2a20, 1.1);
      for (const y of fine > 0 ? g.rows : g.upper ? [] : g.rows.slice(0, 2)) for (let i = 0; i < g.bays; i++) { const u = g.x(i), w = g.pitch * .45; g.run(u, w + .5, [[0, y + 2.2], [.42, y + 2.28], [.42, y + 2.4], [0, y + 2.62]], iron, ME, { ends: false }); if (fine > 0) g.box(u, w + .3, 0, .22, y + .02, y + .2, 0x5a4a34, MA, 'ft'); }
      for (const e of [-1, 1]) g.box(e * (g.w / 2 - .3), .75, 0, .28, g.foot, g.top - .4, 0x4a4030, MA, 'fs');
      // a bundle of pipes turning in to the wall at the top, with collars
      const side = R() < .5 ? -1 : 1, bu = side * (g.w / 2 - 3.1); for (let k = 0; k < 2 + fine; k++) { const u = bu - side * k * .95, r = .42 - k * .08, top = g.top - 1.6 - k * 2.6, y0 = g.upper ? g.foot : 3.2, line = half(r, 3).map(([x, o]) => [x, o + .42]); g.post(u, line, y0, top, [rust, 0x6a6a5a, brass][k], ME, { top: true, under: true }); for (let y = y0 + 1.5 + k; y < top; y += 11) g.post(u, half(r + .1, 3).map(([x, o]) => [x, o + .42]), y, y + .3, iron, ME, { top: true }); }
      if (g.upper) { for (let i = 0; i < 2; i++) g.box((R() - .5) * g.w * .6, 1.8 + R() * 2, 0, .16, g.y0 + R() * 3, g.y0 + 2.4 + R() * 4, pick(sheet), ME, 'fst'); }
      else {
        // sheds: a lean-to roof, a lit window and two struts
        for (let k = 0, n = 1 + Math.floor(R() * 2.4); k < n; k++) {
          const row = g.rows[1 + Math.floor(R() * Math.max(1, g.rows.length - 2))] ?? g.rows[0], u = -side * g.w * (.08 + .3 * k) * (k ? 1 : .6), w = 3.4 + R() * 1.8, o = 1.5, y = row - .35, c = pick(sheet);
          g.run(u, w, [[0, y], [o, y], [o, y + 2.3], [0, y + 2.9]], c, ME); g.run(u, w + .5, [[0, y + 2.92], [o + .4, y + 2.22], [o + .4, y + 2.34], [0, y + 3.06]], rust, ME); g.pane(u + (R() - .5) * w * .3, 1.2, o + .03, y + .9, y + 1.8, pick(light), .9);
          for (const e of [-1, 1]) g.run(u + e * (w / 2 - .2), .14, [[0, y - 1.7], [.14, y - 1.8], [o - .1, y - .1], [o - .3, y]], iron, ME);
          g.box(u, w, o - .02, o + .08, y - .14, y + .06, iron, ME, 'ftb');
        }
        // fire stairs: landings joined by slanting flights
        if (R() < .6 && fine > 0) { const u = -side * (g.w / 2 - 3.4), n = Math.min(4, g.rows.length); for (let k = 0; k < n; k++) { const y = g.rows[k] - .1; g.box(u, 3.8, 0, 1.15, y, y + .1, iron, ME); g.box(u, 3.8, 1.1, 1.16, y + 1, y + 1.07, rust, ME, 'ft'); for (const e of [-1, 0, 1]) g.box(u + e * 1.85, .07, 1.1, 1.16, y + .1, y + 1, rust, ME, 'fs'); if (k < n - 1) { const s = k & 1 ? -1 : 1, a = u - s * 1.5, b = u + s * 1.5, yb = g.rows[k + 1] - .1, L = s > 0 ? [a, b] : [b, a], Y = s > 0 ? [y, yb] : [yb, y]; for (const o of [1.02, .45]) g.lit.face([g.at(L[0], Y[0], o), g.at(L[1], Y[1], o), g.at(L[1], Y[1] + .3, o), g.at(L[0], Y[0] + .3, o)], iron, ME); g.lit.face([g.at(L[0], Y[0] + .2, 1), g.at(L[1], Y[1] + .2, 1), g.at(L[1], Y[1] + .2, .45), g.at(L[0], Y[0] + .2, .45)], rust, ME); } } }
        for (const s of [-1, 1]) g.box(g.door + s * 1.95, .42, 0, .28, 0, 3.4, rust, ME, 'fs');
        for (let i = 0; i < 2; i++) { const w = 2 + R() * 2.4, y = 6 + R() * (g.top - 12); g.box((R() - .5) * g.w * .7, w, 0, .12, y, y + 1.6 + R() * 1.6, pick(sheet), ME, 'fst'); }
      }
      g.run(0, g.w, [[0, g.top - .9], [.5, g.top - .7], [.62, g.top], [.62, g.top + .85], [.2, g.top + .85]], rust, ME, { mitre: true });
    }
  },

  // The Collegium: giant pilasters, pediments over the windows, dentils, a balustrade and a skirt of roof tile
  collegium(m, F, R, look, fine) {
    const stone = 0xe6d6b0, warm = shade(m.wall, 1.12), tileC = 0x3f8a7a, gold = 0xd9a441;
    const pediment = (g, u, w, y, o, col) => { const a = w / 2, h = w * .24; g.lit.face([g.at(u - a, y, o), g.at(u + a, y, o), g.at(u, y + h, o)], col, MA); g.lit.face([g.at(u + a, y, o), g.at(u + a, y, 0), g.at(u, y + h, 0), g.at(u, y + h, o)], col, MA); g.lit.face([g.at(u, y + h, o), g.at(u, y + h, 0), g.at(u - a, y, 0), g.at(u - a, y, o)], col, MA); g.box(u, w, 0, o, y - .16, y, col, MA, 'fsb'); };
    for (const g of F) {
      if (!g.upper) { plinth(g, shade(m.wall, .7), 1.2); }
      grid(g, warm, { depth: .16, width: .4, sill: .2, sillCol: stone });
      // giant order on every second pier, with base and capital
      const cap = g.top - 2.1; for (let i = 0; i <= g.bays; i += g.upper ? g.bays : 2) { const u = Math.max(-g.w / 2 + .5, Math.min(g.w / 2 - .5, g.x(i - .5))); g.box(u, .95, 0, .5, g.foot + .7, cap, stone, MA, 'fs'); g.box(u, 1.25, 0, .68, g.foot, g.foot + .7, stone, MA, 'fst'); g.run(u, 1.3, [[.5, cap], [.85, cap + .5], [.85, cap + .75]], stone, MA); }
      if (fine > 0) g.rows.forEach((y, r) => { for (let i = 0; i < g.bays; i++) if (r === 0 && !g.upper) pediment(g, g.x(i), g.pitch * .74, y + 2.42, .42, stone); else g.run(g.x(i), g.pitch * .7, [[0, y + 2.2], [.3, y + 2.36], [.3, y + 2.5], [0, y + 2.56]], stone, MA); });
      const t = g.top; g.run(0, g.w, [[.2, t - 1.35], [.35, t - 1.2], [.35, t - .75], [1.15, t - .4], [1.15, t - .1]], stone, MA, { mitre: true });
      if (fine > 0) for (let i = 0, n = Math.floor(g.w / 1.15); i <= n; i++) g.box(-g.w / 2 + i * g.w / n, .42, .35, .74, t - 1.1, t - .72, stone, MA, 'fsb');
      if (g.upper) { g.run(0, g.w, [[1.35, t - .12], [1.35, t + .1], [-2.2, t + 2.7]], tileC, PA, { mitre: true }); g.run(0, g.w, [[-2.1, t + 2.6], [-2.1, t + 2.95], [-2.5, t + 2.95]], gold, ME, { mitre: true }); }
      else { // balustrade round the terrace, and an aedicule at the door
        const o = .25; g.box(0, g.w + .5, o - .3, o, t + 1.45, t + 1.62, stone, MA, 'ftb'); for (let i = 0, n = Math.round(g.w / .95); i <= n; i++) g.box(-g.w / 2 + i * g.w / n, i % 5 ? .24 : .55, o - .26, o - .03, t + .6, t + 1.45, stone, MA, 'fs');
        const u = g.door; for (const s of [-1, 1]) g.post(u + s * 2.15, half(.29, 5), 0, 3.5, stone, MA); g.box(u, 5.3, 0, .62, 4.95, 5.35, stone, MA); pediment(g, u, 5.5, 5.35, .7, stone);
      }
    }
  },
};

// Halls (the walk-in places): each style's cornice and corner piers, at a height nobody can walk into.
function hall(id, m, lit, glow, look, R, fine) {
  const col = { glass: 0x8fd8d4, court: 0x4a4954, canopy: 0xf6efdc, sump: 0x8a4a28, collegium: 0xe6d6b0 }[id], surf = id === 'sump' ? ME : id === 'glass' ? PA : MA, top = m.h + .6;
  for (let f = 0; f < 4; f++) {
    const w = f & 1 ? m.d : m.w, g = wallOf(lit, glow, m, f, (f & 1 ? m.w : m.d) / 2);
    const line = { glass: [[.1, 6], [.3, 6.2], [1, top], [1, top + .5], [.4, top + .6]], court: [[.2, 5.9], [.8, 6.4], [.8, top + .3], [.2, top + 1.2]], canopy: [[1.3, top - .5], [1.3, top - .3], [-.3, top + 1]], sump: [[0, 6.3], [.5, 6.5], [.5, top + .4], [.1, top + .4]], collegium: [[.2, 6], [.35, 6.2], [.35, 6.6], [1, 6.9], [1, top + .2], [.2, top + .5]] }[id];
    const c = id === 'canopy' ? 0x3f8f78 : col, sf = id === 'canopy' ? PA : surf;
    if (f) g.run(0, w, line, c, sf, { mitre: true }); else for (const e of [-1, 1]) g.run(e * (w / 4 + 2.8), w / 2 - 5.6, line, c, sf, { mitre: e, ends: true }); // the name board hangs in the middle
    for (const e of [-1, 1]) g.box(e * (w / 2 - .4), 1.1, 0, .28, 0, 6.2, col, surf, 'fs');
    if (f && fine > 0) for (const e of f & 1 ? [-1, 0, 1] : [-1, 1]) { const u = e * 8, y = 3.75; if (id === 'canopy') g.arch(u, 3.2, y - .1, .3, 0, .28, col, surf, 6); else if (id === 'court') g.arch(u, 3.2, y - .1, .3, 0, .4, col, surf, 6, 1.3); else for (const s of [-1, 1]) g.box(u + s * 1.75, .3, 0, .26, 1.4, 4, col, surf, 'fs'); }
  }
}

// ------------------------------------------------------------ one district's worth, a wall at a time
export const hasFacades = id => !!STYLES[id];
export function* buildFacades(id, masses, quality) {
  const look = LOOKS[id], lit = pile(), glow = pile(), limit = CAP[quality], fine = quality > 0 ? 1 : 0; let left = 0;
  for (const [i, m] of masses.entries()) {
    // a building that would pass the limit is left plain, so the total can be trusted
    const L = batch(), E = batch(), R = rng(look.seed * 31 + i * 977);
    if (m.kind === 'hall') { if (!m.open) hall(id, m, L, E, look, R, fine); }
    else for (const face of faces(id, m, L, E).map(g => Object.assign(g, { lit: L, glow: E, out: (g.f & 1 ? g.upper ? m.w2 : m.w : g.upper ? m.d2 : m.d) / 2 }))) { STYLES[id](m, [face], R, look, fine); yield; }
    if (lit.tris() + glow.tris() + L.tris() + E.tris() > limit) left++; else { lit.add(L); glow.add(E); }
    yield;
  }
  return { lit: lit.geometry(), glow: glow.geometry(), tris: lit.tris() + glow.tris(), left };
}

// ------------------------------------------------------------ streaming
const live = new Map(); // place id -> { group, quality } once drawn, { job, quality } while building
export const facadeStats = () => [...live].map(([id, e]) => ({ id, quality: e.quality, building: !!e.job, tris: e.tris || 0, left: e.left || 0 }));
function drop(id) { const e = live.get(id); live.delete(id); if (!e?.group) return; e.group.removeFromParent(); for (const m of e.group.children) m.geometry.dispose(); }
export function releaseFacades() { for (const id of [...live.keys()]) drop(id); }
export function updateFacades(eye, now = false) {
  const q = Math.min(3, G.quality), reach = REACH[q];
  for (const pl of G.places) {
    if (pl.zone !== 'city' || !pl.masses?.length || !STYLES[pl.id]) continue;
    const d = Math.hypot(pl.x - eye.x, (pl.y - eye.y) * 1.4, pl.z - eye.z), e = live.get(pl.id);
    if (e && (d > reach + 50 || e.quality !== q)) { drop(pl.id); continue; }
    if (!e && d < reach) live.set(pl.id, { quality: q, job: buildFacades(pl.id, pl.masses, q), pl });
  }
  for (const [id, e] of live) {
    if (!e.job) continue;
    let r; do r = e.job.next(); while (now && !r.done);
    if (!r.done) return; // one wall a frame
    const g = e.group = new THREE.Group(), v = r.value; e.job = null; e.tris = v.tris; e.left = v.left; g.name = 'District facades ' + id;
    for (const [geo, mat] of [[v.lit, urbanMaterial(LOOKS[id])], [v.glow, glazing()]]) if (geo) { const m = new THREE.Mesh(geo, mat); m.receiveShadow = mat !== glazing(); m.castShadow = m.receiveShadow && e.quality > 1; m.matrixAutoUpdate = false; g.add(m); }
    e.pl.group.add(g); if (!now) return;
  }
}
