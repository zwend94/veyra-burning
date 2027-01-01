// Pictures of the built kits without a browser: a small software renderer with
// one sun, a sky fill and a shadow map, reading the GLB files that ship. For
// design review. It is not the game's renderer and proves nothing about speed.
// node tools/expansion/preview.mjs sheet FAMILY OUT.png     every model, low beside high
// node tools/expansion/preview.mjs place ENVIRONMENT OUT.png [x,y,z,tx,ty,tz ...]
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { CONTRACTS } from '../../expansions/contracts.js';
import { layout } from '../../expansions/place.js';
import { LOOKS } from './profiles.mjs';
import { rgb } from '../forge/mesh.mjs';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const models = new Map();
// Triangles of one file: positions, normals, colours and material kind.
function model(id, tier) {
  const name = CONTRACTS[id].tiers[tier];
  if (models.has(name)) return models.get(name);
  const b = readFileSync(new URL(`../../expansions/assets/${CONTRACTS[id].family}/${name}.glb`, import.meta.url)), size = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + size)), bin = 28 + size, node = j.nodes[0];
  const out = [];
  for (const p of j.meshes[0].primitives) {
    const at = (i, k) => { const v = j.bufferViews[j.accessors[p.attributes.POSITION].bufferView], o = bin + v.byteOffset + i * v.byteStride; return { p: [0, 1, 2].map(q => b.readInt16LE(o + q * 2) * node.scale[q] + node.translation[q]), n: [0, 1, 2].map(q => b.readInt8(o + 8 + q) / 127), c: [0, 1, 2].map(q => b.readUInt16LE(o + 12 + q * 2) / 65535) }; };
    const count = j.accessors[p.attributes.POSITION].count, v = Array.from({ length: count }, (_, i) => at(i)), a = j.accessors[p.indices], from = bin + j.bufferViews[a.bufferView].byteOffset, kind = j.materials[p.material].name;
    for (let i = 0; i < a.count; i += 3) out.push({ v: [0, 1, 2].map(q => v[b.readUInt16LE(from + (i + q) * 2)]), glow: kind.startsWith('Screen'), metal: kind.startsWith('Brushed') });
  }
  models.set(name, out); return out;
}
const turned = (tris, [x, y, z], turn) => { const c = Math.round(Math.cos(turn * Math.PI / 2)), s = Math.round(Math.sin(turn * Math.PI / 2)), r = p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; return tris.map(t => ({ ...t, v: t.v.map(q => { const p = r(q.p); return { p: [p[0] + x, p[1] + y, p[2] + z], n: r(q.n), c: q.c }; }) })); };

export function render(tris, eye, target, W, H, { fov = 34, sky = [.30, .42, .55], low = [.62, .58, .50], sun = [-.55, .9, .45], fog = 0 } = {}) {
  const SS = 2, w = W * SS, h = H * SS, depth = new Float32Array(w * h).fill(Infinity), img = new Float32Array(w * h * 3), L = unit(sun);
  for (let y = 0; y < h; y++) { const u = Math.min(1, y / h * 1.5); for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) img[(y * w + x) * 3 + k] = sky[k] * (1 - u) + low[k] * u; }
  const camera = (from, to, size, ortho) => { const F = unit(sub(to, from)), R = unit(cross(F, [0, 1, 0])), U = cross(R, F); return p => { const q = sub(p, from), d = dot(q, F), s = ortho ? size : size / d; return [dot(q, R) * s, -dot(q, U) * s, d]; }; };
  // Sun depth map over the casters.
  const N = 1400, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const t of tris) if (!t.ground) for (const { p } of t.v) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
  const mid = lo.map((v, k) => (v + hi[k]) / 2), span = Math.hypot(...sub(hi, lo)), from = mid.map((v, k) => v + L[k] * span), cell = N / span, light = camera(from, mid, cell, true), shade = new Float32Array(N * N).fill(Infinity);
  const fill = (A, B, C, W2, H2, each) => { const ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(ar) < 1e-9) return; const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(W2 - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(H2 - 1, Math.ceil(Math.max(A[1], B[1], C[1]))); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + .5, Y = y + .5, u = ((B[0] - X) * (C[1] - Y) - (B[1] - Y) * (C[0] - X)) / ar, v = ((C[0] - X) * (A[1] - Y) - (C[1] - Y) * (A[0] - X)) / ar, s = 1 - u - v; if (u >= 0 && v >= 0 && s >= 0) each(y * W2 + x, u, v, s); } };
  const lit = p => { const q = light(p); return [q[0] + N / 2, q[1] + N / 2, q[2]]; };
  for (const t of tris) if (!t.ground && !t.glow) { const [A, B, C] = t.v.map(v => lit(v.p)); fill(A, B, C, N, N, (i, u, v, s) => { const d = u * A[2] + v * B[2] + s * C[2]; if (d < shade[i]) shade[i] = d; }); }
  const cam = camera(eye, target, h / 2 / Math.tan(fov * Math.PI / 360), false), bias = 2.2 / cell;
  const seen = (A, B, C) => (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0, NEAR = .15;
  for (const t of tris) {
    // Clip against the near plane, then draw the fan.
    const V = t.v.map(v => ({ ...v, d: dot(sub(v.p, eye), unit(sub(target, eye))) })), poly = [];
    V.forEach((a, i) => { const b = V[(i + 1) % 3], mix = q => ({ p: a.p.map((x, k) => x + (b.p[k] - x) * q), n: a.n.map((x, k) => x + (b.n[k] - x) * q), c: a.c.map((x, k) => x + (b.c[k] - x) * q) }); if (a.d > NEAR) poly.push(a); if (a.d > NEAR !== b.d > NEAR) poly.push(mix((NEAR - a.d) / (b.d - a.d))); });
    for (let f = 1; f + 1 < poly.length; f++) {
      const v3 = [poly[0], poly[f], poly[f + 1]], [A, B, C] = v3.map(v => { const q = cam(v.p); return [q[0] + w / 2, q[1] + h / 2, q[2]]; }); if (!seen(A, B, C)) continue;
      fill(A, B, C, w, h, (i, a, b, c) => {
        const wa = a / A[2], wb = b / B[2], wc = c / C[2], z = 1 / (wa + wb + wc); if (z >= depth[i]) return; depth[i] = z;
        const m = key => [0, 1, 2].map(k => (v3[0][key][k] * wa + v3[1][key][k] * wb + v3[2][key][k] * wc) * z), col = m('c'); let out;
        if (t.glow) out = col.map(x => x * 1.25);
        else { const p = m('p'), n = unit(m('n')), view = unit(sub(eye, p)), nl = Math.max(0, dot(n, L)); let open = 0; if (nl > 0) { const q = lit(p); for (const [dx, dy] of [[0, 0], [.7, .4], [-.5, .7]]) { const X = Math.floor(q[0] + dx), Y = Math.floor(q[1] + dy); open += X < 0 || Y < 0 || X >= N || Y >= N || q[2] - bias * (1 + 2 * (1 - nl)) < shade[Y * N + X] ? 1 / 3 : 0; } }
          const half = unit(L.map((x, k) => x + view[k])), spec = Math.max(0, dot(n, half)) ** (t.metal ? 28 : 12) * (t.metal ? .5 : .05) * open, up = .5 + .5 * n[1]; out = col.map((x, k) => x * (nl * open * [2.0, 1.82, 1.55][k] + [.36, .44, .56][k] * up + [.30, .25, .19][k] * (1 - up)) + spec); }
        const haze = fog ? 1 - Math.exp(-z * fog) : 0; for (let k = 0; k < 3; k++) img[i * 3 + k] = out[k] * (1 - haze) + low[k] * haze;
      });
    }
  }
  const out = Buffer.alloc(W * H * 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) { let s = 0; for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) s += img[((y * SS + a) * w + x * SS + b) * 3 + k]; s = s / (SS * SS) * .9; s = s * (2.51 * s + .03) / (s * (2.43 * s + .59) + .14); out[(y * W + x) * 3 + k] = Math.max(0, Math.min(255, 255 * s ** (1 / 2.2))); }
  return out;
}
export function savePng(file, W, H, cells, columns) {
  const rows = Math.ceil(cells.length / columns), w = W * columns, h = H * rows, raw = Buffer.alloc((w * 3 + 1) * h, 24); for (let y = 0; y < h; y++) raw[y * (w * 3 + 1)] = 0;
  cells.forEach((c, i) => { for (let y = 0; y < H; y++) c.copy(raw, ((Math.floor(i / columns) * H + y) * (w * 3 + 1)) + 1 + (i % columns) * W * 3, y * W * 3, (y + 1) * W * 3); });
  const chunk = (t, d) => { const l = Buffer.alloc(4), e = Buffer.alloc(4), b = Buffer.concat([Buffer.from(t), d]); l.writeUInt32BE(d.length); e.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, e]); }, head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
const plane = (reach, hex) => { const c = rgb(hex), v = (x, z) => ({ p: [x, -.01, z], n: [0, 1, 0], c }), q = reach, out = [], m = 8; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const [a, b, e, f] = [-q + 2 * q * i / m, -q + 2 * q * (i + 1) / m, -q + 2 * q * j / m, -q + 2 * q * (j + 1) / m]; out.push({ ground: true, v: [v(a, f), v(b, f), v(b, e)] }, { ground: true, v: [v(a, f), v(b, e), v(a, e)] }); } return out; };

const [mode, what, file, ...views] = process.argv.slice(2);
if (mode === 'sheet') {
  const W = 400, H = 300, cells = [];
  for (const [id, c] of Object.entries(CONTRACTS)) if (c.family === what) for (const tier of [0, 2]) {
    const [lo, hi] = c.bounds, mid = lo.map((v, k) => (v + hi[k]) / 2), size = Math.hypot(...sub(hi, lo)), dir = unit([.72, .42, c.facing === '-Z' ? -1 : 1]);
    cells.push(render([...model(id, tier), ...plane(size * 3, LOOKS[c.family].ground ?? 0x6f6a60)], mid.map((v, k) => v + dir[k] * size * 1.75), mid, W, H, { sun: [dir[0] - 1.1, 1.15, dir[2]] }));
  }
  savePng(file, W, H, cells, 4);
} else if (mode === 'place') {
  const { environment } = await import(`../../expansions/environments/${what}.js`), look = environment.preview ?? {};
  const tris = [...layout(environment.rows).flatMap(r => turned(model(r.id, 2), r.at, r.turn)), ...plane(260, look.ground ?? 0x6f6a60)], cams = views.length ? views.map(v => v.split(',').map(Number)) : look.views;
  savePng(file, 960, 540, cams.map(v => render(tris, v.slice(0, 3), v.slice(3), 960, 540, { fov: 50, fog: .0035, ...look })), cams.length > 1 ? 2 : 1);
}
