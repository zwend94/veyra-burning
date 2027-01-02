// Free CC0 building parts (tools/fittings) copied onto near facades: air conditioners, ducts, shutters, lamps. They go
// into the district's own two meshes, so they add triangles but no draws. The library's copies are released as soon as
// their triangles are read. Without the kit a district simply stands undressed; docs/URBAN_KIT.md has the rules.
import { THREE } from './core.js';
import { SURF } from './urban.js';
import { acquireAsset } from './asset-library.js';

export const FITTINGS = ['wall-aircon', 'wall-duct', 'wall-pipe', 'wall-shutter', 'wall-shutter-small', 'wall-cabinet', 'wall-lamp'];

// ------------------------------------------------------------ the kit
let kit = null, pending = null;
export const fittings = () => kit;
// Loads once; a failure is forgotten, so the next district to come near tries again.
export function loadFittings(get = acquireAsset) {
  if (kit) return Promise.resolve(kit);
  const loadOne = async id => { const lease = await get(id); try { return [id, read(lease.scene)]; } finally { lease.release(); } };
  const loadAll = async () => { const got = []; for (const id of FITTINGS) got.push(await loadOne(id)); return got; };
  return pending ??= loadAll().then(got => kit = new Map(got), () => null).then(k => { pending = null; return k; });
}
// One model as plain triangles: nine numbers a corner set, a linear colour, and paint, metal or lit glass (0).
function read(scene) {
  const tris = [], v = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3(); scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh) return;
    const { position: p, color: c } = o.geometry.attributes, i = o.geometry.index, mat = o.material, lit = !!mat.isMeshBasicMaterial, surf = lit ? 0 : mat.metalness > .4 ? SURF.metal : SURF.paint;
    for (let k = 0, count = (i || p).count; k < count; k += 3) {
      const at = [], rgb = [0, 0, 0];
      for (let j = 0; j < 3; j++) { const q = i ? i.getX(k + j) : k + j; v.fromBufferAttribute(p, q).applyMatrix4(o.matrixWorld); at.push(v.x, v.y, v.z); if (c) { rgb[0] += c.getX(q) / 3; rgb[1] += c.getY(q) / 3; rgb[2] += c.getZ(q) / 3; } else rgb.fill(1); }
      rgb[0] *= mat.color.r; rgb[1] *= mat.color.g; rgb[2] *= mat.color.b; tris.push({ at, rgb, surf });
    }
  });
  // The library's baked shading leaves wedges across a big flat panel of so few triangles, so each flat panel (triangles
  // that share an edge and face the same way) is given one tone, weighted by area.
  const root = tris.map((_, i) => i), find = i => root[i] === i ? i : root[i] = find(root[i]), edges = new Map(), corner = (t, j) => t.at.slice(j * 3, j * 3 + 3).map(x => Math.round(x * 1e4)).join();
  tris.forEach((t, i) => {
    v.fromArray(t.at, 0); n.fromArray(t.at, 3).sub(v); e.fromArray(t.at, 6).sub(v); n.cross(e); t.area = n.length(); t.n = n.normalize().toArray();
    for (let j = 0; j < 3; j++) {
      const key = [corner(t, j), corner(t, (j + 1) % 3)].sort().join(), other = edges.get(key);
      if (other === undefined) edges.set(key, i); else { const q = tris[other]; if (q.surf === t.surf && n.fromArray(q.n).dot(e.fromArray(t.n)) > .995) root[find(i)] = find(other); n.fromArray(t.n); }
    }
  });
  const panels = tris.map(() => [0, 0, 0, 0]);
  tris.forEach((t, i) => { const a = panels[find(i)]; for (let k = 0; k < 3; k++) a[k] += t.rgb[k] * t.area; a[3] += t.area; });
  let sum = 0, count = 0;
  tris.forEach((t, i) => { const a = panels[find(i)]; if (a[3]) t.rgb = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; if (t.surf) { sum += t.rgb[0] + t.rgb[1] + t.rgb[2]; count += 3; } });
  const at = new Float32Array(tris.length * 9), rgb = new Float32Array(tris.length * 3), surf = new Uint8Array(tris.length);
  tris.forEach((t, i) => { at.set(t.at, i * 9); rgb.set(t.rgb, i * 3); surf[i] = t.surf; });
  return { at, rgb, surf, count: tris.length, mean: Math.max(.02, sum / count) };
}

// ------------------------------------------------------------ one copy on a wall
// `lay` turns the model: 'up' stands its depth upright (a duct climbing), 'along' lays it down the wall (a duct running).
const LAY = { flat: (x, y, z) => [x, y, z], up: (x, y, z) => [x, z, -y], along: (x, y, z) => [z, y, -x] };
const tint = new THREE.Color(), out = new THREE.Color();
// (u, y): middle of its foot on wall g. o: where its back stands. size: [width, height, depth], each kept when left out.
// col: the district colour it is painted towards, by k. light: the colour of its lamp glass.
function copy(lit, glow, model, g, u, y, { o = 0, size = [], lay = 'flat', col = 0x808080, k = .7, light = 0xffc890, surf } = {}) {
  const turn = LAY[lay], pts = Array.from({ length: model.count }, (_, t) => {
    const at = t * 9;
    return [0, 3, 6].map(i => turn(model.at[at + i], model.at[at + i + 1], model.at[at + i + 2]));
  }), lo = [0, 1, 2].map(i => Math.min(...pts.flat().map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...pts.flat().map(p => p[i])));
  const s = [0, 1, 2].map(i => size[i] ? size[i] / (hi[i] - lo[i]) : 1), mid = (lo[0] + hi[0]) / 2;
  for (let i = 0; i < model.count; i++) {
    const face = pts[i].map(p => g.at(u + (p[0] - mid) * s[0], y + (p[1] - lo[1]) * s[1], o + (p[2] - lo[2]) * s[2]));
    if (!model.surf[i]) { glow.face(face, light, 0, 1.2); continue; }
    const r = i * 3, rgb = model.rgb;
    const tone = Math.min(1.8, Math.max(.35, (rgb[r] + rgb[r + 1] + rgb[r + 2]) / 3 / model.mean)); tint.set(col).multiplyScalar(tone);
    lit.face(face, out.setRGB(rgb[r], rgb[r + 1], rgb[r + 2], THREE.LinearSRGBColorSpace).lerp(tint, k), surf || model.surf[i]);
  }
}

// ------------------------------------------------------------ where they go
// Windows of a tower wall in a random order, lowest storeys first, that nothing else built on the wall covers.
function windows(g, R, m, rows = 4) {
  const list = []; g.rows.slice(0, rows).forEach((y, r) => { for (let i = 0; i < g.bays; i++) list.push({ u: g.x(i), y, order: r + R() * 2.5 }); });
  return list.sort((a, b) => a.order - b.order).filter(w => clear(g, m, w.u, 2.2, w.y - 1.2, w.y + 2.4));
}
function clear(g, m, u, w, y0, y1, over = false) { // over: deep enough to pass in front of the ledges
  if (Math.abs(u) + w / 2 > g.w / 2 - 1.1) return false; // the corner piers and the riser beside them
  if (m.ledge && !over) for (let y = 5 + m.ledge; y < m.low; y += m.ledge) if (y1 > y && y0 < y + .3) return false;
  return !g.busy.some(([a, b, c, d]) => Math.abs(u - a) < (w + b) / 2 && y1 > c && y0 < d);
}
const pick = (R, a) => a[Math.floor(R() * a.length)];

const PLACES = {
  // closed windows, cooling and extraction on the tenements
  sump: { tower(m, { part, faces, R, fine }) {
    const rust = 0x8a4a28, tin = [0x6a7a6a, 0x66737a, 0x55625a, 0x7a8074], // shutters are steel: brown ones read as wooden hatches
      street = faces.filter(g => !g.upper), first = Math.floor(R() * 4), kind = R();
    street.forEach((g, i) => {
      const main = i === first, free = windows(g, R, m), wide = g.pitch * .45, small = pick(R, tin), side = R() < .5 ? -1 : 1, big = pick(R, tin), beside = R() < .5 ? -1 : 1;
      if (fine || main) { const w = free.shift(); if (w) part('wall-shutter-small', g, w.u, w.y + .2, { size: [wide + .3, 2.05, .2], o: .09, col: small }); }
      if (main || fine && i === (first + 2) % 4) part('wall-shutter', g, g.door + side * 5, 1.2, { size: [3.3, 2.15, .2], o: .09, col: big });
      if (!main || !fine && i & 1) return;
      if (kind < .45) { const w = free.shift(); if (w) part('wall-aircon', g, w.u, w.y - 1.14, { size: [1.15, 1.12, .5], col: 0x9a9a80, k: .6 }); }
      else if (kind < .75) {
        if (!fine) return; // plant for the higher tiers: Low leaves the wall as it is rather than put something else there
        for (let k = 0; k < g.bays - 1; k++) { const u = g.x(k) + g.pitch / 2; if (clear(g, m, u, .8, 5.2, g.top - 1, true)) { const n = Math.max(1, Math.round((g.top - 6.2) / 4.6)), h = (g.top - 6.2) / n; for (let j = 0; j < n; j++) part('wall-duct', g, u, 5.2 + j * h, { lay: 'up', size: [.8, h, .56], col: 0x8c8e80, surf: SURF.paint }); break; } }
      } else part('wall-lamp', g, g.door + beside * 2.75, 2.35, { size: [.4, .62, .2], col: rust, light: 0xb8ff8a });
    });
  } },

  // painted shutters and cooling between the bay windows. The Anchorage's street, the heaviest view, looks into this district
  glass: { tower(m, { part, faces, R, fine }) {
    const teal = 0x3f8a90, rose = 0xc8628e, street = faces.filter(g => !g.upper), first = Math.floor(R() * 4), kind = R();
    street.forEach((g, i) => {
      const main = i === first, free = windows(g, R, m, 3), wide = g.pitch * .62, deal = free.slice(0, 3), cols = [R() < .5 ? teal : rose, R() < .5 ? teal : rose], side = R() < .5 ? -1 : 1;
      for (let k = 0; k < (fine ? 2 : +main); k++) { const w = deal[k]; if (w) part('wall-shutter', g, w.u, w.y + .2, { size: [wide + .15, 2.05, .26], o: .09, col: cols[k] }); }
      if (main && kind < (fine ? .7 : .5) && deal[2]) part('wall-aircon', g, deal[2].u, deal[2].y - 1.5, { size: [1.3, 1.36, .55], col: 0xd8d8d0, k: .5 });
      if (fine && i === (first + 1) % 4) part('wall-shutter', g, g.door + side * 5, 1.2, { size: [3.2, 2.1, .2], o: .09, col: teal });
    });
  } },

  keelside: { shack(m, { part, wall, R, fine }) {
    const F = m.face > 0 ? 0 : 2, s = F ? -1 : 1, a = R(), b = R(), side = wall(R() < .5 ? 1 : 3), col = pick(R, [0x747c80, 0x55686a, 0x6a7468]), along = R() - .5;
    if (a < (fine ? .4 : .2)) part('wall-shutter-small', wall(F), s * m.w * .22, m.y + 1.24, { size: [1.72, 1.42, .18], o: .1, col });
    if (b < (fine ? .25 : .1)) part('wall-aircon', side, along * (side.w - 3), m.y + 1.5, { size: [1.15, 1.2, .38], o: -.09, col: 0xa89a88, k: .6 });
  } },

  // plant along the mill's outer walls, which stand half a metre inside its outline
  foundry: { mill(m, { part, wall, fine }) {
    const tin = 0x9a968c, rust = 0x7a4a30, ochre = 0xb0802a; // the ducts are galvanised: dark iron read as a girder on this wall
    for (const f of [1, 3]) {
      const g = wall(f), e = f === 1 ? 1 : -1, bay = i => e * (33 - i * 11); // the middle of a hot panel; brackets stand 5.5 m either side
      for (let i = 0; i < 8; i++) {
        const u = bay(i); for (let k = 0, n = 1 + fine; k < n; k++) if (i > 0 && i < 7) part('wall-duct', g, u + 11 * ((k + .5) / n - .5), 4.7, { lay: 'along', size: [11 / n, .75, .85], o: -.45, col: tin, surf: SURF.paint });
        if (i % 3 === 1) { for (let k = 0; k < (fine ? 2 : 1); k++) for (let j = 0; j < 3; j++) part('wall-pipe', g, u + e * (3.9 + k * .5), j * 3.4, { size: [.34, 3.4, .34], o: -.42, col: k ? ochre : rust }); part('wall-cabinet', g, u - e * 1.2, 0, { size: [1.3, 1.6], o: -.42, col: ochre, k: .5 }); }
      }
    }
  }, office(m, { part, wall }) { const g = wall(1); for (const s of [-1, 1]) part('wall-lamp', g, s * 1.8, 2.3, { size: [.36, .56, .19], col: 0x4a4442, light: 0xffb050 }); } },

  // kept small: this district's street is the heaviest view that has facades
  anchorage: { terminal(m, { part, wall, fine }) {
    for (const s of [-1, 1]) if (fine || s > 0) part('wall-lamp', wall(0), s * 2.1, 2.5, { size: [.3, .48, .16], col: 0x5a666e, light: 0xffd9a0 });
    part('wall-aircon', wall(1), 1.6, 3.3, { size: [1.3, 1.36, .5], col: 0xd8d4c4, k: .6 }); if (fine) part('wall-cabinet', wall(3), -1.6, 0, { size: [1.2, 1.5], o: -.14, col: 0x2f8f8a });
  }, hangar(m, { part, wall, fine }) {
    const g = wall(1); part('wall-cabinet', g, -2.9, 0, { size: [1.2, 1.5], o: -.14, col: 0xd9861f }); if (fine) part('wall-lamp', g, -2.9, 3.1, { size: [.34, .54, .18], col: 0x5a666e, light: 0xffd9a0 });
  } },

  // Halden Terrace: warm port shutters, aircon units, utility cabinets and brass-hooded wall lamps
  halden: { tower(m, { part, faces, R, fine }) {
    const rust = 0x8a4a28, teal = 0x2b6e73, street = faces.filter(g => !g.upper), first = Math.floor(R() * 4), kind = R();
    street.forEach((g, i) => {
      const main = i === first, free = windows(g, R, m), wide = g.pitch * .45, side = R() < .5 ? -1 : 1, beside = R() < .5 ? -1 : 1;
      if (fine || main) { const w = free.shift(); if (w) part('wall-shutter-small', g, w.u, w.y + .2, { size: [wide + .3, 2.05, .2], o: .09, col: i & 1 ? teal : rust }); }
      if (main || fine && i === (first + 2) % 4) part('wall-shutter', g, g.door + side * 5, 1.2, { size: [3.3, 2.15, .2], o: .09, col: 0x5a4a40 });
      if (!main || !fine && i & 1) return;
      if (kind < .5) { const w = free.shift(); if (w) part('wall-aircon', g, w.u, w.y - 1.14, { size: [1.15, 1.12, .5], col: 0x9c8c78, k: .6 }); }
      else part('wall-lamp', g, g.door + beside * 2.75, 2.35, { size: [.4, .62, .2], col: rust, light: 0xffb45e });
    });
  } },

  // caged lamps down the yard side of the outer wall and on the ends of the cell blocks
  ward: { wall(m, { part, wall, fine }) {
    for (let f = 0; f < 4; f++) {
      const g = wall(f), [x, , z] = g.at(0, 0, 0), [a, , b] = g.at(0, 0, 1); if (g.w < 20 || Math.hypot(a, b) > Math.hypot(x, z)) continue;
      const n = Math.round(g.w / 14), p = (g.w - 2) / n; for (let i = 0; i < n; i += fine ? 3 : 6) part('wall-lamp', g, -g.w / 2 + 1 + p * (i + 1.5 - (i + 1 >= n)), 3.6, { size: [.5, .78, .26], col: 0x33323f, light: 0xc9b0ff });
    }
  }, block(m, { part, wall }) { for (const f of [1, 3]) part('wall-lamp', wall(f), 0, 3.4, { o: -.25, size: [.44, .68, .23], col: 0x33323f, light: 0xc9b0ff }); } },
};
export const hasFittings = id => !!PLACES[id];
// Puts one building's parts into `lit` and `glow`. ctx: { faces } for a tower or { wall } for the rest, R, fine, and
// note(name, back, front, how), told where each part stands (tests and close pictures).
export function fit(id, m, lit, glow, ctx) {
  PLACES[id]?.[m.kind]?.(m, { ...ctx, part: (name, g, u, y, how = {}) => { ctx.note?.(name, g.at(u, y, how.o ?? 0), g.at(u, y, (how.o ?? 0) + 1), how); copy(lit, glow, kit.get(name), g, u, y, how); } });
}
