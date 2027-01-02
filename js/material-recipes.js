// Original surface recipes, baked at runtime into one shared texture array (see material-library.js).
// Pure arithmetic on a seeded integer hash: no assets, no Math.random, no layout streams. The same
// family, size and source always give the same bytes. Every recipe tiles on both axes.
// Texel channels: R albedo multiplier, G roughness offset, B height, all centred on 128.
function hash(x, y, s) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const wrap = (i, n) => ((i % n) + n) % n;
const fade = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const step = (a, b, v) => fade(Math.min(1, Math.max(0, (v - a) / (b - a))));
// Periodic value noise: nx by ny cells across the tile.
function noise(u, v, nx, ny, s) {
  const x = u * nx, y = v * ny, i = Math.floor(x), j = Math.floor(y), a = fade(x - i), b = fade(y - j);
  const p = (di, dj) => hash(wrap(i + di, nx), wrap(j + dj, ny), s);
  return mix(mix(p(0, 0), p(1, 0), a), mix(p(0, 1), p(1, 1), a), b);
}
const fbm = (u, v, n, s) => noise(u, v, n, n, s) * .57 + noise(u, v, n * 2, n * 2, s + 1) * .29 + noise(u, v, n * 4, n * 4, s + 2) * .14;
// Periodic cells: distance to the nearest and second nearest seed, and the nearest one's id.
function cells(u, v, n, s) {
  const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y);
  let first = 9, second = 9, id = 0;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const cx = wrap(i + di, n), cy = wrap(j + dj, n);
    const d = Math.hypot(i + di + hash(cx, cy, s) - x, j + dj + hash(cx, cy, s + 7) - y);
    if (d < first) { second = first; first = d; id = hash(cx, cy, s + 13); } else if (d < second) second = d;
  }
  return [first, second, id];
}
// Staggered courses: distance from the joint in metres of tile, and a per-block id. rows must be even.
function courses(u, v, cols, rows, s) {
  const y = v * rows, r = Math.floor(y), x = u * cols + (r & 1) * .5, c = Math.floor(x);
  const fx = x - c, fy = y - r;
  return [Math.min(Math.min(fx, 1 - fx) / cols, Math.min(fy, 1 - fy) / rows), hash(wrap(c, cols), wrap(r, rows), s)];
}

// Each returns [albedo, roughness, height] as offsets in -1..1.
export const RECIPES = Object.freeze({
  // Dressed blocks: chipped arrises, recessed mortar, pitted faces.
  masonry(u, v) {
    const w = (noise(u, v, 24, 24, 11) - .5) * .012;
    const [d, id] = courses(u + w, v + w, 3, 6, 12), joint = 1 - step(.006, .013, d);
    const grain = fbm(u, v, 24, 13) - .5, pit = step(.72, .9, noise(u, v, 48, 48, 17));
    return [(id - .5) * .5 + grain * .55 - joint * .5 - pit * .25, joint * .35 + grain * .3, -joint * .9 + grain * .5 - pit * .4];
  },
  // Brushed plate: long streaks, a few bright scratches, soft handling marks.
  metal(u, v) {
    const brush = noise(u, v, 4, 96, 21) * .65 + noise(u, v, 8, 192, 22) * .35 - .5;
    const smear = fbm(u, v, 4, 23) - .5, scratch = step(.82, .95, noise(u + v, v, 5, 80, 24));
    return [brush * .5 + smear * .3 + scratch * .3, smear * .7 - brush * .3 - scratch * .5, brush * .25 - scratch * .2];
  },
  // Pane: faint waviness, run marks and dust. Never applied to lit or unlit glazing (see surface-finish canFinish).
  glass(u, v) {
    const wave = fbm(u, v, 3, 31) - .5, run = step(.62, .9, noise(u, v, 32, 3, 32)), dust = step(.75, .95, noise(u, v, 64, 64, 33));
    return [wave * .2 + dust * .15, run * .25 + dust * .5 - .1, wave * .15];
  },
  // Plain weave with slubs.
  fabric(u, v) {
    const n = 32, x = u * n, y = v * n, over = (Math.floor(x) + Math.floor(y)) & 1;
    const fx = x - Math.floor(x), fy = y - Math.floor(y), t = over ? fx : fy;
    const thread = 4 * t * (1 - t) - .6, slub = noise(u, v, over ? 4 : 32, over ? 32 : 4, 41) - .5, soil = fbm(u, v, 4, 42) - .5;
    return [thread * .3 + slub * .4 + soil * .3, .15 + soil * .2, thread * .6 + slub * .3];
  },
  // Pebbled hide with creases and polished high spots.
  leather(u, v) {
    const [a, b, id] = cells(u, v, 22, 51), groove = 1 - step(.02, .2, b - a);
    const crease = 1 - step(.01, .07, Math.abs(fbm(u, v, 3, 52) - .5)), worn = step(.45, .8, fbm(u, v, 3, 53));
    return [(id - .5) * .18 - groove * .3 - crease * .25 + worn * .3, -worn * .55 + groove * .25, -groove * .6 - crease * .5 + (.5 - a) * .35];
  },
  // Irregular setts with swept grit.
  pavement(u, v) {
    const [a, b, id] = cells(u, v, 6, 61), joint = 1 - step(.03, .12, b - a);
    const grit = noise(u, v, 80, 80, 62) - .5, stain = fbm(u, v, 3, 63) - .5;
    return [(id - .5) * .45 + grit * .4 + stain * .4 - joint * .45, joint * .3 - stain * .4, -joint * .8 + grit * .35];
  },
  // Riveted service plate with chipped paint and weeping grime.
  industrial(u, v) {
    const [d, id] = courses(u, v, 2, 4, 71), seam = 1 - step(.004, .009, d);
    const x = u * 16, y = v * 16, rx = x - Math.floor(x) - .5, ry = y - Math.floor(y) - .5;
    const rivet = d > .013 && d < .04 ? 1 - step(.12, .24, Math.hypot(rx, ry)) : 0;
    const chip = step(.66, .74, fbm(u, v, 10, 72)) * (1 - step(.02, .06, d)), streak = step(.55, .85, noise(u, v, 40, 3, 73));
    const wear = fbm(u, v, 5, 74) - .5;
    return [(id - .5) * .35 + wear * .35 - seam * .55 + rivet * .25 - chip * .45 - streak * .22, chip * .6 + streak * .2 - rivet * .3 + wear * .3, -seam * .8 + rivet * .9 - chip * .3];
  },
});
export const FAMILIES = Object.freeze(Object.keys(RECIPES)); // order is the texture array layer

const byte = v => Math.max(0, Math.min(255, Math.round(128 + v * 127)));
export function bakeLayer(family, size, out = new Uint8Array(size * size * 4), offset = 0) {
  const recipe = RECIPES[family];
  if (!recipe) throw new Error('Unknown material family: ' + family);
  for (let y = 0, k = offset; y < size; y++) for (let x = 0; x < size; x++, k += 4) {
    const [a, r, h] = recipe((x + .5) / size, (y + .5) / size);
    out[k] = byte(a); out[k + 1] = byte(r); out[k + 2] = byte(h); out[k + 3] = 255;
  }
  return out;
}
export function bakeAtlas(size) {
  const data = new Uint8Array(size * size * 4 * FAMILIES.length);
  FAMILIES.forEach((family, i) => bakeLayer(family, size, data, i * size * size * 4));
  return data;
}
