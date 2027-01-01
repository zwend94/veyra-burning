// What stands on a stall and what stacks on a quay, drawn with a place's own builder so it costs no draw of its own. `b` is
// that builder's box: b(x, z, width, depth, y0, y1, colour). Nothing here collides, and nothing here takes a random number:
// a place keeps its stream, and the variety comes from where a thing stands.
import { THREE } from './core.js';
const c = new THREE.Color(), shade = (hex, k) => c.setHex(hex).multiplyScalar(k).getHex(), turn = (x, z) => Math.abs(Math.round(x * 7.3 + z * 11.9));

// A packing case: boards between corner posts, a rim at head and foot, two bands, and a lid that sits proud.
export function drawCrate(b, x, z, w, d, y0, y1, col) {
  const h = y1 - y0, t = Math.min(w, d) * .09, dark = shade(col, .55), pale = shade(col, 1.18);
  b(x, z, w - t, d - t, y0 + .02, y1 - .02, col);
  for (const i of [-1, 1]) for (const j of [-1, 1]) b(x + i * (w - t) / 2, z + j * (d - t) / 2, t, t, y0, y1, dark);
  for (const y of [y0, y1 - t]) { for (const j of [-1, 1]) b(x, z + j * (d - t * .7) / 2, w, t * .72, y, y + t, dark); for (const i of [-1, 1]) b(x + i * (w - t * .7) / 2, z, t * .72, d, y, y + t, dark); }
  for (const k of [.36, .66]) b(x, z, w - t * .55, d - t * .55, y0 + h * k, y0 + h * k + t * .45, pale);
  const s = h * .2, side = turn(x, z) & 1 ? 1 : -1; b(x, z + side * (d / 2 - t * .28), w * .42, t * .5, y1 - t - s * 1.25, y1 - t - s * .25, 0xe8dcc0);
}

// One pitch's worth of goods on a counter whose top is at y: produce in a tray, lidded jars, bolts of cloth or a small case.
export function drawGoods(B, x, z, w, d, y, h, col) {
  const { K, b } = B, o = { flat: true, seg: 7 }, kind = turn(x, z) % 4;
  if (kind === 3) return drawCrate(b, x, z, w * .8, d * .8, y, y + Math.min(h, .7), col);
  if (kind === 2) { const n = Math.max(2, Math.floor(d / .26)), r = Math.min(.13, d / n / 2); for (let i = 0; i < n; i++) K.cyl(x, y + r + .02, z - d / 2 + r + i * r * 2, r, r, w * .95, [col, 0x2b6e73, 0xe8dcc0, 0x8a3a30][i % 4], { ...o, rz: Math.PI / 2 }); K.cyl(x, y + r * 2.7, z, r, r, w * .95, shade(col, 1.25), { ...o, rz: Math.PI / 2 }); return; }
  b(x, z, w, d, y, y + .05, 0x5a4230); for (const j of [-1, 1]) b(x, z + j * d / 2, w, .05, y, y + .16, 0x6a4a34); for (const i of [-1, 1]) b(x + i * w / 2, z, .05, d, y, y + .16, 0x6a4a34);
  const nx = Math.max(2, Math.floor(w / .3)), nz = Math.max(2, Math.floor(d / .3)), sx = w / nx, sz = d / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const px = x - w / 2 + (i + .5) * sx, pz = z - d / 2 + (j + .5) * sz;
    if (kind === 1) { K.cyl(px, y + .2, pz, .09, .1, .3, (i + j) & 1 ? col : 0x9fc8c8, o); K.cyl(px, y + .37, pz, .1, .1, .05, 0x3a3230, o); }
    else K.sph(px, y + .15 + ((i * 3 + j) % 3) * .025, pz, .13, .11, .13, (i + j) % 3 ? col : shade(col, 1.3), { ...o, seg: 6 });
  }
}
