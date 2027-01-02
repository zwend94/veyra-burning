// Occlusion, edge wear and grime baked into vertex colour. No packages needed, so
// previews and geometry tests can run without the GLB writer's dependencies.
import { GLOW, add, cross, dot, lerp, mul, stream, sub, unit } from './mesh.mjs';

const normalOf = p => {
  // Newell: right for quads that are not quite flat and for repeated corners.
  const n = [0, 0, 0];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); });
  return n;
};

// Any-hit rays against a bounding-volume tree over the model's own triangles.
function occluder(tris) {
  const boxes = tris.map(t => [0, 1, 2].map(k => [Math.min(t[0][k], t[1][k], t[2][k]), Math.max(t[0][k], t[1][k], t[2][k])]));
  function build(ids) {
    const b = [0, 1, 2].map(k => ids.reduce((r, i) => [Math.min(r[0], boxes[i][k][0]), Math.max(r[1], boxes[i][k][1])], [Infinity, -Infinity]));
    if (ids.length <= 4) return { b, ids };
    const k = [0, 1, 2].sort((i, j) => (b[j][1] - b[j][0]) - (b[i][1] - b[i][0]))[0];
    const order = [...ids].sort((i, j) => boxes[i][k][0] + boxes[i][k][1] - boxes[j][k][0] - boxes[j][k][1] || i - j), half = order.length >> 1;
    return { b, left: build(order.slice(0, half)), right: build(order.slice(half)) };
  }
  const root = build(tris.map((_, i) => i));
  const hits = (t, o, d, reach) => {
    const e = sub(t[1], t[0]), f = sub(t[2], t[0]), h = cross(d, f), a = dot(e, h);
    if (Math.abs(a) < 1e-9) return false;
    const s = sub(o, t[0]), u = dot(s, h) / a; if (u < 0 || u > 1) return false;
    const q = cross(s, e), v = dot(d, q) / a; if (v < 0 || u + v > 1) return false;
    const l = dot(f, q) / a; return l > 1e-4 && l < reach;
  };
  return (o, d, reach) => {
    const stack = [root];
    while (stack.length) {
      const n = stack.pop();
      let near = 0, far = reach;
      for (let k = 0; k < 3 && near <= far; k++) {
        const i = 1 / (d[k] || 1e-12), a = (n.b[k][0] - o[k]) * i, b = (n.b[k][1] - o[k]) * i;
        near = Math.max(near, Math.min(a, b)); far = Math.min(far, Math.max(a, b));
      }
      if (near > far) continue;
      if (n.ids) { for (const i of n.ids) if (hits(tris[i], o, d, reach)) return true; } else stack.push(n.left, n.right);
    }
    return false;
  };
}
const RAYS = Array.from({ length: 40 }, (_, i) => {
  const r = Math.sqrt((i + .5) / 40), a = i * 2.399963;
  return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)];
});

// Colour, normal and occlusion for every corner. `reach` is how far, in metres,
// a neighbouring part still darkens a surface.
// `shared` reuses one occlusion sample for corners at the same place facing the
// same way, which dense imported meshes are full of. Forge recipes leave it off.
export function bake(mesh, { reach = 1.6, grime = .22, floor = null, seed = 'forge', shared = false } = {}) {
  const faces = mesh.faces.map(f => {
    const raw = normalOf(f.p), size = Math.hypot(...raw);
    return size > 1e-9 ? { ...f, n: mul(raw, 1 / size), w: size * (f.soft ? 1e-4 : 1) } : null;
  }).filter(Boolean);
  const key = p => p.map(v => Math.round(v * 5e3)).join();
  const near = new Map();
  for (const f of faces) for (const p of f.p) { const k = f.g + ':' + key(p); if (!near.has(k)) near.set(k, []); near.get(k).push(f); }
  const blocked = occluder(faces.filter(f => f.m !== GLOW).flatMap(f => f.p.slice(2).map((_, i) => [f.p[0], f.p[i + 1], f.p[i + 2]])));
  const ys = faces.flatMap(f => f.p.map(p => p[1])), low = floor ?? Math.min(...ys), tall = Math.max(...ys) - low || 1;
  const rnd = stream(seed), panels = new Map(), sampled = new Map();
  for (const f of faces) {
    if (!panels.has(f.g)) panels.set(f.g, .955 + rnd() * .09);
    const mid = mul(f.p.reduce(add, [0, 0, 0]), 1 / f.p.length), limit = Math.cos(f.crease * Math.PI / 180) - 1e-6;
    // `cc` is a colour per corner, for imported models sampled from a texture.
    f.v = f.p.map((p, corner) => {
      const paint = f.cc?.[corner] ?? f.c;
      const beside = near.get(f.g + ':' + key(p)).filter(o => o === f || dot(o.n, f.n) >= limit);
      const n = unit(beside.reduce((s, o) => add(s, mul(o.n, o.w)), [0, 0, 0]));
      if (!f.ao) return { p, n, c: paint };
      const s = unit(cross(n, Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), t = cross(n, s);
      // Start a little inside the face, so a part standing on the corner
      // darkens it instead of blacking it out.
      const from = shared ? add(p, mul(n, .006)) : add(lerp(p, mid, .12), mul(f.n, .006));
      const spot = shared && key(p) + ':' + n.map(v => Math.round(v * 8)).join();
      let open = shared ? sampled.get(spot) : undefined;
      if (open === undefined) {
        open = 0;
        for (const [x, y, z] of RAYS) if (!blocked(from, add(add(mul(s, x), mul(t, y)), mul(n, z)), reach)) open++;
        if (shared) sampled.set(spot, open);
      }
      const light = .42 + .58 * (open / RAYS.length) ** .8;
      const dirt = 1 - grime * (1 - Math.min(1, (p[1] - low) / tall * 1.8)) * (n[1] < -.4 ? 1.2 : .8);
      const lift = 1 + .22 * f.wear;
      return { p, n, c: paint.map(v => Math.min(1, v * light * dirt * lift * panels.get(f.g) + .02 * f.wear)) };
    });
  }
  return faces;
}
