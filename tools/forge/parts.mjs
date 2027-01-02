// Reusable detail for every forge generator. A part takes the mesh `k`, the
// profile `c` and the detail level `d` (1 medium, 2 high) through kit(), and
// keeps its outer size the same at both levels.
import { GLOW, METAL, MATTE, add, cross, lerp, mul, rgb, stream, sub, unit } from './mesh.mjs';

const shade = (hex, f) => rgb(hex).map(v => Math.min(1, v * f));
export const cell = (q, u0, u1, v0, v1) => {
  const at = (u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v);
  return [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
};

// Flat patches by extents, corners anticlockwise from the side named.
export const front = (x0, x1, y0, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
export const right = (x, y0, y1, z0, z1) => [[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]];
export const above = (x0, x1, y, z0, z1) => [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
export const below = (x0, x1, y, z0, z1) => [...above(x0, x1, y, z0, z1)].reverse();

export function kit(k, c, d, seed) {
  const rnd = stream(seed), sides = n => d > 1 ? n : Math.max(6, Math.round(n * .5));
  const metal = (x0, x1, y0, y1, z0, z1, colour, o) => k.box(x0, x1, y0, y1, z0, z1, colour, { m: METAL, ...o });
  const lamp = (x0, x1, y0, y1, z0, z1, colour) => k.box(x0, x1, y0, y1, z0, z1, colour, { m: GLOW });

  // Raised plating over a flat patch: dark seams, worn edges, uneven tone.
  function plates(quad, nu, nv, colour, { gap = .025, rise = .022, m, skip = 0, odd = null } = {}) {
    if (d < 2) { nu = Math.max(1, Math.ceil(nu / 2)); nv = Math.max(1, Math.ceil(nv / 2)); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const q = cell(quad, i / nu, (i + 1) / nu, j / nv, (j + 1) / nv), r = rnd(), tone = .9 + rnd() * .16;
      if (r < skip) { k.face(q, colour, { m }); continue; }
      k.inset(q, -rise, gap, shade(odd != null && r > .86 ? odd : colour, tone), { m, frame: c.seam, wall: colour, wear: 1 });
    }
  }
  // Recessed pane with a frame. `lit` panes glow; the rest are dark glass.
  function pane(quad, { border = .07, deep = .06, frame = c.dark, lit = null } = {}) {
    k.inset(quad, deep, border, lit ?? c.glass, { m: lit ? GLOW : METAL, frame, fm: MATTE });
  }
  function louvres(quad, n, colour = c.dark) {
    k.inset(quad, .07, .04, c.rubber, { frame: colour });
    const out = mul(unit(cross(sub(quad[1], quad[0]), sub(quad[3], quad[0]))), .015), count = d > 1 ? n : Math.ceil(n / 2);
    for (let i = 0; i < count; i++) {
      const a = .1 + .8 * i / count, q = cell(quad, .07, .93, a, a + .8 / count * .62);
      k.face([add(q[0], out), add(q[1], out), sub(q[2], mul(out, 3)), sub(q[3], mul(out, 3))], colour, { m: METAL });
    }
  }
  // Drive bell along +Z with a hot throat.
  function thruster(x, y, z0, z1, r) {
    const n = sides(20), l = z1 - z0;
    k.lathe('z', x, y, [[z0, r * .62], [z0 + l * .18, r * .66], [z0 + l * .24, r * .8], [z0 + l * .8, r], [z1, r], [z1, r * .87], [z0 + l * .52, r * .62]], (i) => i >= 4 ? 0x3a3430 : i === 2 ? c.steel : c.iron, { n, m: METAL, caps: [false, false] });
    k.lathe('z', x, y, [[z0 + l * .5, r * .3], [z0 + l * .56, r * .64]], c.cool, { n, m: GLOW, caps: [true, true] });
    if (d > 1) for (let i = 0; i < 8; i++) {
      const a = Math.PI * 2 * (i + .5) / 8, p = t => [x + Math.cos(a) * r * t, y + Math.sin(a) * r * t];
      k.pipe([[...p(.72), z0 + l * .1], [...p(.95), z0 + l * .45], [...p(1.0), z0 + l * .78]], r * .045, c.steel, { n: 4 });
    }
  }
  // Attitude jets: a block with short nozzles up, down, fore and aft.
  function jets(x, y, z, s = .16) {
    k.box(x - s, x + s, y - s, y + s, z - s * 1.4, z + s * 1.4, c.dark, { cut: s * .3 });
    if (d > 1) for (const [axis, dir] of [['y', 1], ['y', -1], ['z', 1], ['z', -1]]) {
      const from = (axis === 'y' ? y : z) + dir * s * (axis === 'y' ? .9 : 1.3), rows = [[from, s * .3], [from + dir * s * .55, s * .5]];
      k.lathe(axis, x, axis === 'y' ? z : y, rows, c.steel, { n: 8, m: METAL });
    }
  }
  function truss(z0, z1, w, y0, y1, bays, r = .07) {
    for (const x of [-w, w]) for (const y of [y0, y1]) k.pipe([[x, y, z0], [x, y, z1]], r, c.steel, { n: sides(8) });
    const step = (z1 - z0) / bays;
    for (let i = 0; i <= bays; i++) {
      const z = z0 + i * step;
      if (d > 1 || i % 2 === 0) for (const y of [y0, y1]) metal(-w, w, y - r * .6, y + r * .6, z - r * .6, z + r * .6, c.iron, { open: ['-x', '+x'] });
      for (const x of [-w, w]) {
        metal(x - r * .6, x + r * .6, y0, y1, z - r * .6, z + r * .6, c.iron, { open: ['-y', '+y'] });
        if (i < bays) k.pipe(i % 2 ? [[x, y0, z], [x, y1, z + step]] : [[x, y1, z], [x, y0, z + step]], r * .6, c.iron, { n: 5 });
      }
    }
  }
  // Freight container, doors at +Z. `out` is the side of X seen from outside.
  function container(x0, x1, y0, y1, z0, z1, colour, { out = 1 } = {}) {
    const f = .1, deep = shade(colour, .8), n = Math.round((z1 - z0) / (d > 1 ? .24 : .7));
    k.box(x0 + .06, x1 - .06, y0 + .06, y1 - .06, z0 + .025, z1 - .06, deep, { open: out > 0 ? ['+x', '+y'] : ['-x', '+y'] });
    for (const x of [x0, x1 - f]) for (const y of [y0, y1 - f]) k.box(x, x + f, y, y + f, z0, z1, colour, { cut: .025, open: ['-z', '+z'] });
    for (const z of [z0, z1 - f]) {
      for (const x of [x0, x1 - f]) k.box(x, x + f, y0 + f, y1 - f, z, z + f, colour, { cut: .025, open: ['-y', '+y'] });
      for (const y of [y0, y1 - f]) k.box(x0 + f, x1 - f, y, y + f, z, z + f, colour, { cut: .025, open: ['-x', '+x'] });
    }
    // Pressed sheet on the outer side and the roof.
    const X = out > 0 ? x1 : x0, wave = (i, a) => i % 2 ? a : 0, len = (z1 - z0 - 2 * f) / n;
    for (let i = 0; i < n; i++) {
      const z = z0 + f + i * len, zb = z + len, a = X - out * (.03 + wave(i, .05)), b = X - out * (.03 + wave(i + 1, .05));
      const wall = [[a, y0 + f, zb - len], [b, y0 + f, zb], [b, y1 - f, zb], [a, y1 - f, zb - len]];
      const roof = [[x0 + f, y1 - .03 - wave(i, .04), z], [x0 + f, y1 - .03 - wave(i + 1, .04), zb], [x1 - f, y1 - .03 - wave(i + 1, .04), zb], [x1 - f, y1 - .03 - wave(i, .04), z]];
      k.face(out > 0 ? [...wall].reverse() : wall, colour); k.face(roof, colour);
    }
    // Door leaves with lock bars, and a pale shipping plate.
    const mid = (x0 + x1) / 2;
    for (const [a, b] of [[x0 + f, mid], [mid, x1 - f]]) {
      k.inset([[a, y0 + f, z1 - .05], [b, y0 + f, z1 - .05], [b, y1 - f, z1 - .05], [a, y1 - f, z1 - .05]], .03, .05, deep, { frame: colour });
      for (const t of d > 1 ? [.3, .7] : [.5]) k.pipe([[a + (b - a) * t, y0 + .08, z1 - .03], [a + (b - a) * t, y1 - .08, z1 - .03]], .022, c.steel, { n: 5 });
    }
    const p = X - out * .02, plate = [[p, y1 - .62, z0 + .3], [p, y1 - .62, z0 + 1.05], [p, y1 - .3, z0 + 1.05], [p, y1 - .3, z0 + .3]];
    k.face(out > 0 ? [...plate].reverse() : plate, c.hull);
    for (const x of [x0 - .015, x1 - .125]) for (const y of [y0 - .015, y1 - .125]) for (const z of [z0 - .015, z1 - .125]) if (d > 1) metal(x + .008, x + .132, y + .008, y + .132, z + .008, z + .132, c.iron);
  }
  function tank(axis, u, w, a0, a1, r, colour, n = sides(16)) {
    const e = r * .55;
    k.lathe(axis, u, w, [[a0, r * .3], [a0 + e * .25, r * .7], [a0 + e, r], [a1 - e, r], [a1 - e * .25, r * .7], [a1, r * .3]], colour, { n, crease: 70 });
    for (const t of [.3, .7]) { const a = a0 + (a1 - a0) * t; k.lathe(axis, u, w, [[a - .04, r * 1.02], [a + .04, r * 1.02]], c.iron, { n, m: METAL, caps: [false, false] }); }
  }
  // Round pressure door on a wall facing X.
  function hatch(x, y, z, r, s = 1, n = sides(20)) {
    const at = t => x + s * t;
    k.lathe('x', y, z, [[at(-.05), r * 1.16], [at(.05), r * 1.16], [at(.075), r * 1.1], [at(.075), r], [at(.02), r * .95]], i => i < 3 ? c.trim : c.iron, { n, caps: [false, false] });
    k.lathe('x', y, z, [[at(.02), r * .95], [at(.05), r * .8], [at(.05), r * .4]], c.hullB, { n, caps: [false, false] });
    k.lathe('x', y, z, [[at(.05), r * .4], [at(.075), r * .36]], c.steel, { n, m: METAL, caps: [false, false] });
    k.lathe('x', y, z, [[at(.055), r * .36], [at(.06), .02]], c.warm, { n, m: GLOW, caps: [false, true] });
    if (d > 1) for (const t of [-1, 1]) k.pipe([[at(.05), y + t * r * .72, z - r * .3], [at(.12), y + t * r * .72, z - r * .2], [at(.12), y + t * r * .72, z + r * .2], [at(.05), y + t * r * .72, z + r * .3]], .018, c.hazard, { n: 5 });
  }
  function rail(points, posts, r = .025, colour = c.hazard) {
    k.pipe(points, r, colour, { n: 5, m: MATTE });
    for (const [p, foot] of posts) k.pipe([p, foot], r * .85, colour, { n: 5, m: MATTE });
  }
  function dish(x, y, z, r, tilt = .5) {
    const n = sides(16), c0 = Math.cos(tilt), s0 = Math.sin(tilt);
    k.within(p => [x + p[0], y + p[1] * c0 - p[2] * s0, z + p[1] * s0 + p[2] * c0], () => {
      k.lathe('y', 0, 0, [[0, r * .12], [r * .1, r * .6], [r * .34, r], [r * .38, r], [r * .2, r * .6], [r * .1, r * .1]], c.hull, { n, crease: 60 });
      k.pipe([[0, r * .1, 0], [0, r * .55, 0]], r * .04, c.steel, { n: 5 });
    });
  }
  // Wall of a round module about Y or Z, one flat patch per side. Patch i is
  // centred on angle i/n of a turn from +X; r0 and r1 are the end radii.
  function drum(axis, u, w, [a0, r0], [a1, r1], n, fn) {
    for (let i = 0; i < n; i++) {
      const p = (t, r, a) => { const q = Math.PI * 2 * t / n, m = u + r * Math.cos(q), o = w + r * Math.sin(q); return axis === 'y' ? [m, a, o] : [m, o, a]; };
      fn(axis === 'y' ? [p(i + .5, r0, a0), p(i - .5, r0, a0), p(i - .5, r1, a1), p(i + .5, r1, a1)] : [p(i - .5, r1, a1), p(i - .5, r0, a0), p(i + .5, r0, a0), p(i + .5, r1, a1)], i);
    }
  }
  // Padded upholstery in rounded channels along X.
  function cushion(x0, x1, y0, y1, z0, z1, colour, channels, along = 'x') {
    const n = d > 1 ? channels : Math.max(1, Math.round(channels / 3)), g = .004;
    const [a, b] = along === 'x' ? [x0, x1] : [z0, z1], s = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const e = [a + i * s + g, a + (i + 1) * s - g], o = { cut: Math.min(.05, s * .3), wear: .35 };
      if (along === 'x') k.box(...e, y0, y1, z0, z1, shade(colour, .95 + rnd() * .1), o); else k.box(x0, x1, y0, y1, ...e, shade(colour, .95 + rnd() * .1), o);
    }
  }
  // Rows of bars standing for writing: an invented script, never real words.
  function glyphs(quad, lines, colour, { fill = .75, odd = null } = {}) {
    for (let j = 0; j < lines; j++) {
      const v0 = 1 - (j + .8) / lines, v1 = 1 - (j + .2) / lines, end = .35 + rnd() * .6;
      for (let u = .03; u < end;) {
        const w = Math.min(end - u, .05 + rnd() * .16); if (w < .02) break;
        k.face(cell(quad, u, u + w, v0, v0 + (v1 - v0) * fill), odd && j === 0 ? odd : colour, { m: GLOW }); u += w + .03;
      }
    }
  }
  // Goods for a shelf: jars, tins and cartons standing on y, facing +Z.
  function goods(x0, x1, y, z0, z1, h, tones) {
    for (let x = x0 + .04; x < x1 - .1;) {
      const w = Math.min(x1 - x - .02, (.13 + rnd() * .2) * (d > 1 ? 1 : 2)), tall = h * (.5 + rnd() * .42), tone = shade(tones[Math.floor(rnd() * tones.length)], .8 + rnd() * .35), kind = rnd();
      if (kind < .4 && d > 1) { const r = Math.min(.09, w / 2), m = (z0 + z1) / 2; k.lathe('y', x + r, m, [[y, r], [y + tall * .72, r], [y + tall, r * .5]], tone, { n: 6, caps: [false, true] }); x += r * 2 + .03; }
      else { k.box(x, x + w, y, y + tall, z0 + .03, z1 - .03 - rnd() * .05, tone, { open: ['-y', '-z'] }); x += w + .03 + rnd() * .05; }
    }
  }
  return { k, c, d, rnd, drum, cushion, glyphs, goods, sides, metal, lamp, plates, pane, louvres, thruster, jets, truss, container, tank, hatch, rail, dish, shade };
}
