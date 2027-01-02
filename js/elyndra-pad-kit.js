// Elyndra's public landing decks. Every pad keeps the same surveyed 34 m support
// collider; the finished surface above it is one of three constructions chosen by
// what the settlement does: a civic court of concentric stone, a modular service
// deck with drained aprons, or a demountable timber survey deck.
//
// A deck is a single tessellated surface. Each panel is inset and its margin dips
// into the joint, so there are no stacked layers to shimmer and markings are
// inlaid panels rather than painted strips.
import { THREE } from './core.js';
import { elyndraPadFamily } from './elyndra-pad-family.js';
export { elyndraPadFamily };

const HALF = 17, PLAZA = 16, PLAZA_Z = 15, TOP = .01, JOINT = -.02, GAP = .035;
const TONES = Object.freeze({
  civic: {field:[0xb9b8a6, 0xadae9f, 0xc4c1ad], band:[0x4d767a, 0x56807f], outer:[0x8b978c, 0x839086, 0x94a094], mark:0xe4dfc8, joint:0x5d6c66, far:0xa9ab9b},
  service: {field:[0x6f8484, 0x677b7c, 0x778c8a], band:[0x35494d, 0x3c5155], outer:[0xa9a897, 0x9c9d8e, 0xb3b09d], mark:0xdfb36c, joint:0x394b4e, far:0x7e8e8b},
  survey: {field:[0x8f755a, 0x816a53, 0x9b8165, 0x877360], band:[0x5f6f66, 0x66776c], outer:[0xa7a894, 0x9a9d8b], mark:0xe2dcc2, joint:0x41392f, far:0x8d7861},
});
export const elyndraPadFarTone = kind => TONES[elyndraPadFamily(kind)].far;

const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const pick = (list, a, b) => list[Math.floor(hash(a, b) * list.length)];

class Deck {
  constructor() { this.faces = new Map(); }
  quad(color, a, b, c, d) {
    const out = this.faces.get(color) || this.faces.set(color, []).get(color);
    for (const [p, q, r] of [[a, b, c], [a, c, d]]) {
      const up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]);
      if (Math.abs(up) < 1e-7) continue;
      out.push(...p, ...(up > 0 ? q : r), ...(up > 0 ? r : q));
    }
  }
  // `near` and `far` are matching runs of [x,z] points along two opposite sides.
  panel(color, joint, near, far) {
    const last = near.length - 1, lerp = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
    const inset = (side, other) => side.map((p, i) => { const q = lerp(p, other[i], GAP); return i === 0 ? lerp(q, lerp(side[1], other[1], GAP), GAP) : i === last ? lerp(q, lerp(side[last - 1], other[last - 1], GAP), GAP) : q; });
    const a = inset(near, far), b = inset(far, near), hi = p => [p[0], TOP, p[1]], lo = p => [p[0], JOINT, p[1]];
    for (let i = 0; i < last; i++) {
      this.quad(color, hi(a[i]), hi(a[i + 1]), hi(b[i + 1]), hi(b[i]));
      this.quad(joint, lo(near[i]), lo(near[i + 1]), hi(a[i + 1]), hi(a[i]));
      this.quad(joint, lo(far[i]), lo(far[i + 1]), hi(b[i + 1]), hi(b[i]));
    }
    for (const i of [0, last]) this.quad(joint, lo(near[i]), lo(far[i]), hi(b[i]), hi(a[i]));
  }
  rect(color, joint, x0, x1, z0, z1) { this.panel(color, joint, [[x0, z0], [x1, z0]], [[x0, z1], [x1, z1]]); }
  // The two corners beyond the plaza edge, so the promenade meets the deck without a gap.
  returns(color, joint) { for (const s of [-1, 1]) this.rect(color, joint, PLAZA, HALF, Math.min(s * PLAZA_Z, s * HALF), Math.max(s * PLAZA_Z, s * HALF)); }
  commit(k, x, y, z) {
    for (const [color, points] of this.faces) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points), 3));
      k.add(g, color, x, y, z, 1, 1, 1, {flat:true, surf:1});
    }
  }
}

const STEPS = 48, circle = r => i => { const a = i * Math.PI * 2 / STEPS; return [Math.cos(a) * r, Math.sin(a) * r]; };
const border = i => { const [c, s] = circle(1)(i), r = HALF / Math.max(Math.abs(c), Math.abs(s)); return [c * r * (c > 0 ? PLAZA / HALF : 1), s * r]; };
function ring(deck, inner, outer, cells, color, joint) {
  const sub = STEPS / cells;
  for (let n = 0; n < cells; n++) {
    const run = f => Array.from({length:sub + 1}, (_, i) => f(n * sub + i));
    deck.panel(color(n), joint, run(inner), run(outer));
  }
}
function civic(deck, t) {
  const hub = i => { const [u, v] = circle(.5)(i); return [u, JOINT, v]; };
  for (let i = 0; i < STEPS; i += 2) deck.quad(t.mark, [0, JOINT, 0], hub(i), hub(i + 1), hub(i + 2));
  ring(deck, circle(.5), circle(1.5), 12, () => t.band[0], t.joint);
  ring(deck, circle(1.5), circle(5.2), 12, n => n % 3 ? pick(t.field, n, 1) : t.mark, t.joint);
  ring(deck, circle(5.2), circle(8.8), 24, n => pick(t.field, n, 2), t.joint);
  ring(deck, circle(8.8), circle(9.5), 24, n => n % 2 ? t.mark : t.band[1], t.joint);
  ring(deck, circle(9.5), circle(12.3), 24, n => pick(t.field, n, 3), t.joint);
  ring(deck, circle(12.3), circle(15.2), 24, n => pick(t.field, n, 4), t.joint);
  const mid = i => { const a = circle(15.2)(i), b = border(i); return [a[0] + (b[0] - a[0]) * .5, a[1] + (b[1] - a[1]) * .5]; };
  ring(deck, circle(15.2), mid, 24, n => pick(t.band, n, 5), t.joint);
  ring(deck, mid, border, 48, n => pick(t.outer, n, 6), t.joint);
  deck.returns(t.outer[0], t.joint);
}
function grid(deck, xs, zs, color, joint) {
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const c = color((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2, i, j);
    if (c !== null) deck.rect(c, joint, xs[i], xs[i + 1], zs[j], zs[j + 1]);
  }
}
function service(deck, t) {
  grid(deck, [-17, -16.4, -12.8, -9.2, -8.7, -4.4, 0, 4.4, 8.7, 9.2, 12.6, 16], [-12, -9.6, -7.2, -6.7, -3.4, 0, 3.4, 6.7, 7.2, 9.6, 12], (x, z, i, j) => {
    const ax = Math.abs(x), az = Math.abs(z);
    if (ax > 8.7 && ax < 9.2 && az > 3.4 && az < 7.2 || az > 6.7 && az < 7.2 && ax > 4.4 && ax < 9.2) return t.mark;
    if (x < -16.4) return j % 2 ? t.mark : t.band[0];
    return ax < 4.4 && az < 3.4 ? t.band[1] : pick(t.field, i, j);
  }, t.joint);
  for (const s of [-1, 1]) {
    const span = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    // Grated drain between the landing lane and the apron, then staggered apron slabs.
    grid(deck, Array.from({length:34}, (_, i) => i - 17), span(12, 12.6), (x, z, i) => t.band[i % 2], t.joint);
    for (const [row, a, b] of [[0, 12.6, 14.8], [1, 14.8, 17]]) grid(deck, row ? [-17, -14, -10.6, -7.2, -3.8, -.4, 3, 6.4, 9.8, 13, 16] : [-17, -12.3, -8.9, -5.5, -2.1, 1.3, 4.7, 8.1, 11.5, 16], span(a, b), (x, z, i) => pick(t.outer, i + row * 9, s), t.joint);
  }
  deck.returns(t.outer[0], t.joint);
}
function survey(deck, t) {
  const core = 5.6, width = (HALF - core) / 10;
  grid(deck, [-core, -3.2, -.3, .3, 3.2, core], [-core, -3.2, -.3, .3, 3.2, core], (x, z, i, j) => Math.abs(x) < .3 !== Math.abs(z) < .3 ? t.mark : Math.abs(x) < .3 ? t.band[0] : (i + j) % 4 ? pick(t.outer, i, j) : t.band[1], t.joint);
  // Four plank fields turn round the stone touchdown plate like a pinwheel.
  for (let turn = 0; turn < 4; turn++) for (let row = 0; row < 10; row++) {
    const v0 = core + row * width, v1 = v0 + width, breaks = [-core, ...(row % 2 ? [2.4, 10.2] : [-.9, 6.2]), HALF];
    for (let n = 0; n < breaks.length - 1; n++) {
      const turned = ([u, v]) => turn === 0 ? [u, v] : turn === 1 ? [-v, u] : turn === 2 ? [-u, -v] : [v, -u];
      const clip = ([x, z]) => [Math.min(x, PLAZA), z], at = (u, v) => clip(turned([u, v]));
      const color = row === 4 && n === 1 ? t.mark : pick(t.field, turn * 10 + row, n);
      deck.panel(color, t.joint, [at(breaks[n], v0), at(breaks[n + 1], v0)], [at(breaks[n], v1), at(breaks[n + 1], v1)]);
    }
  }
  deck.returns(t.field[0], t.joint);
}
const LAMPS = Object.freeze({
  civic: Array.from({length:12}, (_, i) => circle(13.7)(i * 4 + 2)),
  service: [-15, -9, -3, 3, 9].flatMap(x => [[x, -11.3], [x, 11.3]]),
  survey: [-15.6, -5.2, 5.2].flatMap(a => [[a, -15.6], [a, 15.6]]).concat([[-15.6, -5.2], [-15.6, 5.2]]),
});

export function buildElyndraPad(k, x, y, z, kind, {trim, glow}) {
  const family = elyndraPadFamily(kind), t = TONES[family], deck = new Deck();
  ({civic, service, survey})[family](deck, t);
  deck.commit(k, x, y, z);
  // Edge beam: the visible lip of the support, below the deck and outside the plaza.
  for (const s of [-1, 1]) k.box(x, y - .2, z + s * (HALF - .1), HALF * 2, .34, .2, trim, {flat:true});
  k.box(x - HALF + .1, y - .2, z, .2, .34, HALF * 2, trim, {flat:true});
  for (const [u, v] of LAMPS[family]) {
    k.cyl(x + u, y + .02, z + v, .2, .24, .05, trim, {flat:true, seg:8});
    k.cyl(x + u, y + .05, z + v, .11, .13, .03, glow, {glow:1.3, seg:8});
  }
  return family;
}
