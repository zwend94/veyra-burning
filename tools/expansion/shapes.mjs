// Shapes the expansion recipes share, on top of the forge kit: arches, columns,
// domes, coursed stone, limbs, rock. Detail `d` is 0 low, 1 medium, 2 high. Every
// tier keeps the same outline; only what is inside it changes.
import { GLOW, MATTE, METAL, add, cross, mul, sub, unit } from '../forge/mesh.mjs';
import { above, below, cell, front, kit, right } from '../forge/parts.mjs';
export { GLOW, MATTE, METAL, above, below, cell, front, right };

export function shapes(k, c, d, seed) {
  const t = kit(k, c, Math.max(1, d), seed), { rnd } = t, shade = (col, f) => Array.isArray(col) ? col.map(v => Math.min(1, v * f)) : t.shade(col, f), n = (low, medium, high) => [low, medium, high][d];
  const quarter = (i, build) => k.within(k.at(0, 0, 0, Math.PI / 2 * i), build);
  const all4 = build => { for (let i = 0; i < 4; i++) quarter(i, () => build(i)); };
  const tone = (hex, spread = .1) => shade(hex, 1 - spread / 2 + rnd() * spread);
  // Soft leafy or mossy mass, wider than it is tall, smooth at every tier.
  function clump(x, y, z, r, colour, { flat = .66, sides = [7, 9, 13], rows = [4, 5, 7], under = .62 } = {}) {
    const s = sides[d], m = rows[d], a0 = rnd() * 6.28, a1 = rnd() * 6.28;
    const rings = Array.from({ length: m + 1 }, (_, j) => { const v = Math.PI * (j === 0 ? .03 : j === m ? .97 : j / m); return Array.from({ length: s }, (_, q) => { const a = Math.PI * 2 * q / s, w = 1 + .13 * Math.sin(a * 3 + a0 + j * 1.3) + .08 * Math.sin(a * 5 + a1 - j); return [x + Math.cos(a) * Math.sin(v) * r * w, y - Math.cos(v) * r * flat * (v < Math.PI / 2 ? .55 : 1), z + Math.sin(a) * Math.sin(v) * r * w]; }); });
    k.loft(rings, j => tone(j < m * .45 ? shade(colour, under) : colour, .18), { crease: 75, flip: true });
  }

  // Turned post with a foot and a head. `flute` cuts grooves at high detail.
  function column(x, z, y0, y1, r, colour, { foot = 1.35, head = 1.35, taper = .9, sides = [6, 10, 16], flute = false, cap = colour } = {}) {
    const h = y1 - y0, s = sides[d], e = Math.min(h * .09, r * .9);
    k.lathe('y', x, z, [[y0, r * foot], [y0 + e * .7, r * foot], [y0 + e, r]], cap, { n: s, caps: [false, false], crease: 30 });
    if (flute && d > 1) {
      const ring = (y, q) => Array.from({ length: s * 2 }, (_, i) => { const a = Math.PI * 2 * i / (s * 2), v = q * (i % 2 ? .9 : 1); return [x + Math.cos(a) * v, y, z + Math.sin(a) * v]; });
      k.loft([ring(y0 + e, r), ring(y1 - e, r * taper)], colour, { caps: [false, false], crease: 20, flip: true });
    } else k.lathe('y', x, z, [[y0 + e, r], [y0 + h * .45, r * (1 + taper) / 2 * 1.02], [y1 - e, r * taper]], colour, { n: s, caps: [false, false], crease: 60 });
    k.lathe('y', x, z, [[y1 - e, r * taper], [y1 - e * .55, r * head], [y1, r * head]], cap, { n: s, caps: [false, true], crease: 30 });
  }
  // Half-round or flatter shell on a ring. `ribs` colours every other gore.
  function dome(x, y, z, r, h, colour, { sides = [10, 16, 28], rows = [3, 5, 8], rib = null, ...o } = {}) {
    const s = sides[d], m = rows[d], list = Array.from({ length: m + 1 }, (_, i) => { const a = Math.PI / 2 * i / m; return [y + Math.sin(a) * h, Math.max(.004, Math.cos(a) * r)]; });
    k.lathe('y', x, z, list, rib ? (row, i) => i % 4 === 0 ? rib : colour : colour, { n: s, caps: [false, false], crease: 70, ...o });
  }
  // Points of an arch from the left springing to the right one.
  const archLine = (w, spring, top, seg, point) => Array.from({ length: seg + 1 }, (_, i) => {
    const u = i / seg * 2 - 1, rise = top - spring;
    return [u * w / 2, spring + rise * (point ? 1 - Math.abs(u) ** 1.5 : Math.sqrt(Math.max(0, 1 - u * u)))];
  });
  // Wall with an arched way through along Z, centred on x = mid.
  function archWall(x0, x1, y0, y1, z0, z1, w, spring, top, colour, { mid = (x0 + x1) / 2, point = false, seg = [5, 8, 14], band = null, sole = true } = {}) {
    const line = archLine(w, spring, top, seg[d], point).map(([x, y]) => [x + mid, y]), a = mid - w / 2, b = mid + w / 2, g = { crease: 20 };
    for (const [z, s] of [[z1, 1], [z0, -1]]) {
      const f = (p, col = colour, o = g) => k.face((s > 0 ? p : [...p].reverse()).map(([x, y]) => [x, y, z]), col, o);
      if (a > x0) f([[x0, y0], [a, y0], [a, spring], [a, y1], [x0, y1]]);
      if (x1 > b) f([[b, y0], [x1, y0], [x1, y1], [b, y1], [b, spring]]);
      for (let i = 0; i + 1 < line.length; i++) f([line[i], line[i + 1], [line[i + 1][0], y1], [line[i][0], y1]]);
      if (band != null) {
        const q = Math.min(.5, w * .1), out = ([x, y]) => [mid + (x - mid) * (1 + 2 * q / w), y + q * Math.max(0, (y - spring) / (top - spring || 1))], e = z + s * .03;
        const r = (p, col) => k.face((s > 0 ? p : [...p].reverse()).map(([x, y]) => [x, y, e]), col);
        for (let i = 0; i + 1 < line.length; i++) r([line[i], line[i + 1], out(line[i + 1]), out(line[i])], tone(band, .18));
        r([[a - q, y0], [a, y0], [a, spring], [a - q, spring]], band); r([[b, y0], [b + q, y0], [b + q, spring], [b, spring]], band);
      }
    }
    const soffit = [[a, y0], ...line, [b, y0]];
    for (let i = 0; i + 1 < soffit.length; i++) { const [p, q] = [soffit[i], soffit[i + 1]]; k.face([[p[0], p[1], z1], [p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1]], shade(colour, .86), { crease: 50 }); }
    k.face(right(x1, y0, y1, z0, z1), colour); k.face([...right(x0, y0, y1, z0, z1)].reverse(), colour);
    if (sole) k.face(above(x0, x1, y1, z0, z1), colour);
  }
  // Coursed blocks over a flat patch. Low lays plain tone changes instead.
  function courses(quad, rows, cols, colour, { rise = .03, gap = .012, seam = null, spread = .2, m, odd = null, skip = 0 } = {}) {
    const nv = Math.max(1, Math.round(rows * n(.5, .7, 1))), nu = Math.max(1, Math.round(cols * n(.5, .7, 1)));
    k.face(quad, seam ?? shade(colour, .55), { m });
    const out = mul(unit(cross(sub(quad[1], quad[0]), sub(quad[3], quad[0]))), rise);
    for (let j = 0; j < nv; j++) for (let i = 0; i <= nu; i++) {
      const s = j % 2 ? .5 : 0, u0 = Math.max(0, (i - s) / nu), u1 = Math.min(1, (i + 1 - s) / nu);
      if (u1 - u0 < .02) continue;
      const q = cell(quad, u0 + gap * (u0 > 0), u1 - gap * (u1 < 1), (j + gap * (j > 0) * 2) / nv, (j + 1 - gap * 2 * (j + 1 < nv)) / nv), col = tone(odd != null && rnd() > .85 ? odd : colour, spread);
      if (rnd() < skip) continue;
      if (d < 2) k.face(q.map(p => add(p, out)), col, { m }); else k.inset(q, -rise * (.6 + rnd() * .5), 0, col, { m, wear: .6 });
    }
  }
  // Pane standing just proud of a solid wall: a raised frame with the glass sunk
  // back to the wall, so nothing disappears behind it.
  function pane(quad, { border = .07, deep = .06, frame = c.dark, lit = null } = {}) {
    const [a, b, , e] = quad, u = b.map((v, i) => v - a[i]), w = e.map((v, i) => v - a[i]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m);
    const out = quad.map(p => p.map((v, i) => v + m[i] / l * (deep + .006)));
    k.inset(out, deep, border, lit ?? c.glass, { m: lit ? GLOW : METAL, frame, fm: 0 });
    if (deep > .02) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.face([quad[i], quad[j], out[j], out[i]], frame); }
  }
  // Grid of windows over a flat patch; `lit` is the share with somebody home.
  function windows(quad, nu, nv, { lit = .55, border = .06, deep = .07, frame = c.trim, mx = .16, my = .18, glow = c.warm } = {}) {
    const out = mul(unit(cross(sub(quad[1], quad[0]), sub(quad[3], quad[0]))), .012);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const q = cell(quad, (i + mx) / nu, (i + 1 - mx) / nu, (j + my) / nv, (j + 1 - my) / nv), on = rnd() < lit, col = on ? shade(rnd() > .8 ? c.pale : glow, .6 + rnd() * .5) : c.glass;
      if (d < 1) { k.face(q.map(p => add(p, out)), frame); k.face(cell(q, .12, .88, .1, .9).map(p => add(p, mul(out, 2))), col, { m: on ? GLOW : METAL }); continue; }
      pane(q, { border, deep, frame, lit: on ? col : null });
      if (d > 1) { const s = cell(q, .46, .54, .06, .94).map(p => sub(p, mul(out, 1.5))); k.face(s, frame); }
    }
  }
  // Tapering limb through points: roots, trunks, ribs, horns.
  function limb(points, radii, colour, { sides = [5, 7, 11], m = MATTE, caps = true, twist = 0, crease = 80 } = {}) {
    const s = sides[d], list = d ? smooth(points, radii, d > 1 ? 3 : 2) : points.map((p, i) => [p, radii[i]]), g = undefined;
    let side = null;  // carried along the limb, so a bend past upright does not pinch it
    const rings = list.map(([p, r], i) => {
      const dir = unit(sub(list[Math.min(list.length - 1, i + 1)][0], list[Math.max(0, i - 1)][0])), u = unit(side ? sub(side, mul(dir, dir.reduce((q, w, k) => q + w * side[k], 0))) : cross(dir, Math.abs(dir[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = cross(dir, u); side = u;
      return Array.from({ length: s }, (_, q) => { const a = Math.PI * 2 * q / s + twist * i; return add(p, add(mul(u, r * Math.cos(a)), mul(v, r * Math.sin(a)))); });
    });
    k.loft(rings.map(r => [...r].reverse()), colour, { m, crease, caps: caps ? [true, true] : [false, false], flip: true, g });
  }
  function smooth(points, radii, per) {
    const out = [], at = (l, i) => l[Math.max(0, Math.min(l.length - 1, i))];
    for (let i = 0; i + 1 < points.length; i++) for (let s = 0; s < per; s++) {
      const q = s / per, [a, b, e, f] = [at(points, i - 1), points[i], points[i + 1], at(points, i + 2)];
      out.push([b.map((_, x) => .5 * (2 * b[x] + (e[x] - a[x]) * q + (2 * a[x] - 5 * b[x] + 4 * e[x] - f[x]) * q * q + (3 * b[x] - a[x] - 3 * e[x] + f[x]) * q ** 3)), radii[i] + (radii[i + 1] - radii[i]) * q]);
    }
    out.push([points.at(-1), radii.at(-1)]); return out;
  }
  // Weathered boulder or cliff piece: squashed rings with seeded knocks. Sits on y.
  function rock(x, y, z, rx, h, rz, colour, { rough = .22, rows = [3, 5, 8], sides = [7, 11, 18], top = .45, strata = null } = {}) {
    const s = sides[d], m = rows[d], waves = Array.from({ length: 5 }, () => [1 + Math.floor(rnd() * 4), rnd() * 6.3, rnd() * 6.3]);
    const knock = (a, v) => 1 + rough * waves.reduce((q, [f, p, r]) => q + Math.sin(a * f + p + v * r) / 5, 0) * 1.6;
    const rings = Array.from({ length: m + 1 }, (_, j) => { const v = j / m, w = (1 - v ** 2.2 * (1 - top)); return Array.from({ length: s }, (_, i) => { const a = Math.PI * 2 * i / s, q = w * knock(a, v); return [x + Math.cos(a) * rx * q, y + h * v, z + Math.sin(a) * rz * q]; }); });
    k.loft(rings, strata ? r => tone(strata[Math.max(0, r) % strata.length], .1) : () => tone(colour, .14), { crease: 34, flip: true, caps: [false, true] });
  }
  // Solid steps rising toward -Z, from z1 at the foot to z0 at the head.
  function steps(x0, x1, y0, y1, z0, z1, count, colour, { nose = null } = {}) {
    for (let i = 0; i < count; i++) {
      const a = z1 - (z1 - z0) * i / count, b = z1 - (z1 - z0) * (i + 1) / count, h0 = y0 + (y1 - y0) * i / count, h1 = y0 + (y1 - y0) * (i + 1) / count, col = tone(colour, .1);
      k.face(front(x0, x1, h0, h1, a), shade(colour, .84)); k.face(above(x0, x1, h1, b, a), col);
      if (nose != null && d) k.face(above(x0, x1, h1 + .004, a - .07, a - .005), nose);
      for (const [x, s] of [[x1, 1], [x0, -1]]) { const p = right(x, y0, h1, b, a); k.face(s > 0 ? p : [...p].reverse(), colour); }
    }
    k.face([...front(x0, x1, y0, y1, z0)].reverse(), colour);
  }
  // Panel on any wall, as a box stood off it: signs, hatches, tags.
  const slab = (x0, x1, y0, y1, z, out, colour, o) => k.box(x0, x1, y0, y1, z, z + out, colour, { cut: .02, open: ['-z'], ...o });
  const strip = (x0, x1, y0, y1, z0, z1, colour = c.warm) => k.box(x0, x1, y0, y1, z0, z1, colour, { m: GLOW });
  const turnedGlow = (x, z, rows, colour = c.warm, s = [6, 8, 14]) => k.lathe('y', x, z, rows, colour, { n: s[d], m: GLOW });
  return { ...t, shade, d, n, quarter, all4, tone, column, dome, clump, archLine, archWall, courses, windows, pane, limb, rock, steps, slab, strip, turnedGlow };
}
