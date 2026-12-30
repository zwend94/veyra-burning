// Geometry kernel for the forge generators: hard-surface pieces with bevels that
// shade smoothly, lofted hulls, tubes and turned parts. Metres, Y up, plain
// arrays and no renderer. Every piece belongs to a smoothing group; normals are
// weighted by face area, so a bevel blends between the flat faces beside it.
import { MATTE, GLOW, METAL } from '../asset-profile.mjs';
export { MATTE, GLOW, METAL };

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const linear = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
export const rgb = hex => [hex >> 16 & 255, hex >> 8 & 255, hex & 255].map(v => linear(v / 255));

// One seeded stream per model: the same id always gives the same bytes.
export function stream(seed) {
  let s = 2166136261;
  for (const ch of String(seed)) s = Math.imul(s ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// face: { p:[points], c:[r,g,b], m:bucket, g:group, soft, wear, ao }
// `minCut`: bevels narrower than this are left square, `coarse` thins round
// parts; both are how a medium variant drops cost without losing a part.
export function createMesh({ minCut = 0, coarse = false } = {}) {
  const faces = [], frames = [];
  let group = 0;
  const place = p => { for (let i = frames.length - 1; i >= 0; i--) p = frames[i](p); return p; };
  // A mirror turns the winding round; the sign is read off the frame itself.
  const mirrored = () => {
    const o = place([0, 0, 0]);
    return dot(cross(sub(place([1, 0, 0]), o), sub(place([0, 1, 0]), o)), sub(place([0, 0, 1]), o)) < 0;
  };
  function within(frame, build) { frames.push(frame); try { build(); } finally { frames.pop(); } }
  const at = (x, y, z, turn = 0) => {
    const c = Math.cos(turn), s = Math.sin(turn);
    return p => [x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c];
  };
  const mirrorX = p => [-p[0], p[1], p[2]];
  const both = build => { build(1); within(mirrorX, () => build(-1)); };

  function face(points, colour, { m = MATTE, g = ++group, crease = 40, soft = false, wear = 0, ao = true } = {}) {
    let p = points.map(place);
    if (mirrored()) p = p.reverse();
    const c = typeof colour === 'number' ? rgb(colour) : colour;
    faces.push({ p, c, m, g, crease, soft, wear, ao: ao && m !== GLOW });
  }
  // Orients a convex piece's faces away from its middle.
  function outward(list, mid) {
    return list.map(f => {
      const n = cross(sub(f[1], f[0]), sub(f[2], f[0]));
      return dot(n, sub(f[0], mid)) < 0 ? [...f].reverse() : f;
    });
  }
  // Box by extents. `open` names faces nobody sees. `cut` is the bevel width,
  // `round` its steps: 1 is a chamfer, 2 a rounded edge.
  function box(x0, x1, y0, y1, z0, z1, colour, { cut = 0, open = [], m, wear = .5, ao } = {}) {
    const lo = [x0, y0, z0], hi = [x1, y1, z1], g = ++group;
    const b = cut < minCut ? 0 : Math.min(cut, (x1 - x0) / 2.2, (y1 - y0) / 2.2, (z1 - z0) / 2.2);
    const shut = (k, q) => open.includes((q ? '+' : '-') + 'xyz'[k]), flat = [], edge = [];
    // Sides run right up to an open face instead of stopping at its bevel.
    const v = (s, axis) => s.map((q, k) => (q ? hi[k] : lo[k]) + (k === axis || shut(k, q) ? 0 : q ? -b : b));
    for (let a = 0; a < 3; a++) {
      const [u, w] = [0, 1, 2].filter(k => k !== a);
      for (const q of [0, 1]) {
        if (shut(a, q)) continue;
        flat.push([[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => { const s = []; s[a] = q; s[u] = i; s[w] = j; return v(s, a); }));
      }
      if (b > 0) for (const i of [0, 1]) for (const j of [0, 1]) {
        if (shut(u, i) || shut(w, j)) continue;
        const s = k => { const c = []; c[a] = k; c[u] = i; c[w] = j; return c; };
        edge.push([v(s(0), u), v(s(1), u), v(s(1), w), v(s(0), w)]);
      }
    }
    if (b > 0) for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1])
      if (!shut(0, i) && !shut(1, j) && !shut(2, k)) edge.push([v([i, j, k], 0), v([i, j, k], 1), v([i, j, k], 2)]);
    const mid = lerp(lo, hi, .5);
    for (const f of outward(flat, mid)) face(f, colour, { m, g, crease: 180, ao });
    for (const f of outward(edge, mid)) face(f, colour, { m, g, crease: 180, soft: true, wear, ao });
  }
  // Skin over cross-sections, each a ring of points in the same order.
  // Rings run anticlockwise seen from +Z and are listed from -Z to +Z.
  // `paint(ring, side, middle)` gives colour, or null to leave the panel out.
  function loft(rings, colour, { m, crease = 40, caps = [true, true], closed = true, wear = 0, flip = false } = {}) {
    const g = ++group, n = rings[0].length, sides = closed ? n : n - 1;
    const middle = r => mul(r.reduce(add, [0, 0, 0]), 1 / r.length);
    const paint = typeof colour === 'function' ? colour : () => colour;
    const turn = list => flip ? [...list].reverse() : list;
    for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < sides; i++) {
      const j = (i + 1) % n, quad = [rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]];
      const c = paint(r, i, middle(quad));
      if (c == null) continue;
      face(turn(quad), c.colour ?? c, { m: c.m ?? m, g, crease, wear: c.wear ?? wear });
    }
    const end = (ring, r, start) => { const c = paint(r, -1, middle(ring)); if (c != null) face(turn(start ? [...ring].reverse() : ring), c.colour ?? c, { m: c.m ?? m }); };
    if (caps[0]) end(rings[0], -1, true);
    if (caps[1]) end(rings.at(-1), rings.length, false);
  }
  // Turned part about an axis through (u,w): rows of [distance along, radius].
  // `bore` turns it to face the axis, for a recess listed from the mouth inward.
  function lathe(axis, u, w, rows, colour, { n = 12, turn = .5, m, crease = 50, caps = [true, true], wear, bore = false } = {}) {
    const k = 'xyz'.indexOf(axis);
    const rings = rows.map(([a, r]) => Array.from({ length: n }, (_, i) => {
      const t = Math.PI * 2 * (i + turn) / n, q = [u + r * Math.cos(t), w + r * Math.sin(t)];
      q.splice(k, 0, a); return q;
    }));
    const rising = rows.at(-1)[0] >= rows[0][0];
    loft(rings, colour, { m, crease, caps, wear, flip: (k === 1) === rising !== bore });
  }
  // Round pipe through points; the ends stay open because they meet a wall.
  function pipe(points, r, colour, { n = 6, m = METAL } = {}) {
    if (coarse) n = Math.max(3, Math.ceil(n / 2));
    const g = ++group;
    const rings = points.map((p, i) => {
      const d = unit(sub(points[Math.min(points.length - 1, i + 1)], points[Math.max(0, i - 1)]));
      const s = unit(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), t = cross(s, d);
      return Array.from({ length: n }, (_, k) => { const a = Math.PI * 2 * k / n; return add(p, add(mul(s, r * Math.cos(a)), mul(t, r * Math.sin(a)))); });
    });
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) {
      const j = (k + 1) % n;
      face([rings[i][k], rings[i + 1][k], rings[i + 1][j], rings[i][j]], colour, { m, g, crease: 80 });
    }
  }
  // Panel on a flat four-corner patch (a,b,c,d anticlockwise from outside):
  // a frame, a step in or out, and the panel itself.
  function inset(patch, depth, border, colour, { m, frame = colour, fm, wall = frame, wear = .6 } = {}) {
    const n = unit(cross(sub(patch[1], patch[0]), sub(patch[3], patch[0])));
    const mid = mul(patch.reduce(add, [0, 0, 0]), .25);
    const rim = patch.map((p, i) => {
      const u = unit(sub(patch[(i + 1) % 4], p)), v = unit(sub(patch[(i + 3) % 4], p));
      return add(p, mul(add(u, v), Math.min(border, Math.hypot(...sub(mid, p)) * .6)));
    });
    const floor = rim.map(p => add(p, mul(n, -depth))), g = ++group;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      if (border > 0) face([patch[i], patch[j], rim[j], rim[i]], frame, { m: fm ?? m, g });
      face([rim[i], rim[j], floor[j], floor[i]], wall, { m: fm ?? m, wear });
    }
    face(floor, colour, { m });
  }
  return { faces, face, box, loft, lathe, pipe, inset, within, both, at };
}

// Closed cross-section in x,y with rounded shoulders: half width, bottom, top,
// and how far each corner is cut. Anticlockwise from
// the right. With one step the sides are: 0 and 2 shoulders, 1 top, 3 left,
// 4 and 6 lower corners, 5 bottom, 7 right.
export function section(z, w, y0, y1, { low = .3, high = .3, steps = 1, x = 0 } = {}) {
  const out = [], corner = (cx, cy, r, from) => {
    for (let i = 0; i <= steps; i++) { const a = from + Math.PI / 2 * i / steps; out.push([x + cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
  };
  corner(w - high, y1 - high, high, 0); corner(-w + high, y1 - high, high, Math.PI / 2);
  corner(-w + low, y0 + low, low, Math.PI); corner(w - low, y0 + low, low, Math.PI * 1.5);
  return out;
}
