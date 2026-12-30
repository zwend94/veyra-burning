// Geometry checks on a forge mesh, before it is packed. No packages needed.
// `buried`: faces no eye can reach. `flicker`: faces that fight for one plane.
import { add, cross, dot, mul, sub, unit } from './mesh.mjs';

// Right for quads that are not quite flat and for repeated corners.
export const newell = p => {
  const n = [0, 0, 0];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); });
  return n;
};
const mean = p => mul(p.reduce(add, [0, 0, 0]), 1 / p.length);
const corner = p => p.map(v => Math.round(v * 1e4)).join();

// Closed convex pieces (boxes, capped turned parts), each as its set of planes.
// Found from the faces themselves, so a new shape needs no bookkeeping.
export function solids(faces) {
  const groups = new Map(), found = [];
  faces.forEach((f, i) => { if (!groups.has(f.g)) groups.set(f.g, []); groups.get(f.g).push(i); });
  for (const [g, ids] of groups) {
    const edges = new Map(), planes = [], points = [];
    for (const i of ids) {
      const p = faces[i].p.filter((v, k, all) => corner(v) !== corner(all[(k + 1) % all.length]));
      if (p.length < 3) continue;
      p.forEach((v, k) => {
        const a = corner(v), b = corner(p[(k + 1) % p.length]);
        edges.set(a + '>' + b, (edges.get(a + '>' + b) ?? 0) + 1); points.push(v);
      });
      const n = unit(newell(p)); planes.push([n, dot(n, mean(p))]);
    }
    // Watertight: every edge is walked once each way.
    const shut = edges.size > 0 && [...edges].every(([k, n]) => n === 1 && edges.get(k.split('>').reverse().join('>')) === 1);
    if (shut && points.every(v => planes.every(([n, d]) => dot(n, v) - d < 2e-3))) found.push({ g, planes });
  }
  return found;
}

// A face is buried when every corner, nudged a millimetre along the face's own
// normal, lies inside one convex solid of another part: the whole face is then
// inside it, whether sunk into the part or lying flat against it.
export function buried(faces) {
  const inside = solids(faces), out = new Set();
  faces.forEach((f, i) => {
    const n = newell(f.p);
    if (Math.hypot(...n) < 1e-9) return;
    const ahead = f.p.map(p => add(p, mul(unit(n), 1e-3)));
    if (inside.some(s => s.g !== f.g && ahead.every(p => s.planes.every(([m, d]) => dot(m, p) - d < -2e-4)))) out.add(i);
  });
  return out;
}

// Area shared by two convex polygons in one plane.
function shared(a, b, n) {
  const u = unit(cross(n, Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = cross(n, u);
  const flat = p => p.map(q => [dot(q, u), dot(q, v)]);
  const turn = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const signed = p => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
  let out = flat(a); const clip = flat(b); if (signed(clip) < 0) clip.reverse();
  for (let i = 0; i < clip.length && out.length > 2; i++) {
    const p = clip[i], q = clip[(i + 1) % clip.length], next = [];
    out.forEach((c, k) => {
      const d = out[(k + 1) % out.length], x = turn(p, q, c), y = turn(p, q, d);
      if (x >= 0) next.push(c);
      if (x >= 0 !== y >= 0) next.push([c[0] + (d[0] - c[0]) * x / (x - y), c[1] + (d[1] - c[1]) * x / (x - y)]);
    });
    out = next;
  }
  return out.length > 2 ? Math.abs(signed(out)) : 0;
}

// Pairs of visible faces in one plane, facing one way, overlapping, with
// different colour or material: the renderer picks between them frame by frame.
export function flicker(faces, { gap = 5e-4, area = 4e-4 } = {}) {
  const hidden = buried(faces), planes = new Map(), found = [];
  faces.forEach((f, i) => {
    const raw = newell(f.p);
    if (hidden.has(i) || Math.hypot(...raw) < 1e-9) return;
    const n = unit(raw), key = n.map(x => Math.round(x * 200)).join();
    if (!planes.has(key)) planes.set(key, []);
    planes.get(key).push({ i, f, n, d: dot(n, mean(f.p)), lo: [0, 1, 2].map(k => Math.min(...f.p.map(p => p[k]))), hi: [0, 1, 2].map(k => Math.max(...f.p.map(p => p[k]))) });
  });
  for (const list of planes.values()) {
    list.sort((a, b) => a.d - b.d || a.i - b.i);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].d - list[i].d < gap; j++) {
      const a = list[i], b = list[j];
      if (a.f.m === b.f.m && a.f.c.every((c, k) => Math.abs(c - b.f.c[k]) < 4e-3)) continue;
      if ([0, 1, 2].some(k => a.lo[k] > b.hi[k] || b.lo[k] > a.hi[k])) continue;
      const s = shared(a.f.p, b.f.p, a.n);
      if (s > area) found.push({ area: s, at: mean(a.f.p), faces: [a.i, b.i] });
    }
  }
  return found.sort((a, b) => b.area - a.area);
}

const extent = faces => [Math.min, Math.max].map((pick, i) => [0, 1, 2].map(k => faces.reduce((r, f) => f.p.reduce((s, p) => pick(s, p[k]), r), i ? -Infinity : Infinity)));
const size = p => Math.hypot(...newell(p)) / 2;

// Marks what cannot be seen and lifts apart what would flicker. The smaller of a
// fighting pair moves out by `lift` metres; if that would grow the model's
// envelope, the other moves in instead. Returns what was left fighting.
export function finish(faces, { lift = .0015 } = {}) {
  for (const i of buried(faces)) faces[i].hidden = true;
  const [lo, hi] = extent(faces);
  const moved = (f, by) => { const n = unit(newell(f.p)); return f.p.map(p => add(p, mul(n, by))); };
  const within = p => p.every(v => v.every((x, k) => x >= lo[k] - 1e-6 && x <= hi[k] + 1e-6));
  let left = [];
  for (let pass = 0; pass < 8; pass++) {
    left = flicker(faces.map(f => f.hidden ? { ...f, p: [f.p[0], f.p[0], f.p[0]] } : f));
    if (!left.length) break;
    const done = new Set();
    for (const { faces: [i, j] } of left) {
      // The later face is the detail laid on the earlier one, unless it is much larger.
      const [a, b] = size(faces[j].p) <= size(faces[i].p) * 1.01 ? [j, i] : [i, j];
      if (done.has(a) || done.has(b)) continue;
      const out = moved(faces[a], lift);
      if (within(out)) { faces[a].p = out; done.add(a); } else { faces[b].p = moved(faces[b], -lift); done.add(b); }
    }
  }
  return left;
}
