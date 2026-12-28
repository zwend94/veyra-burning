// Offline mesh tools for the hero character build: decimation, smoothing, ray
// casts for placement and ambient occlusion. Not loaded by the game.
import * as T from '../../js/vendor/three/build/three.module.min.js';

export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// A mesh is {v:[Vector3], w:[Map bone->weight], c:[[r,g,b] linear], f:[[a,b,c]]}.
export const emptyMesh = () => ({ v: [], w: [], c: [], f: [] });
export function addVertex(m, p, weights, colour) {
  m.v.push(p); m.w.push(weights); m.c.push(colour);
  return m.v.length - 1;
}
export function append(into, m) {
  const o = into.v.length;
  into.v.push(...m.v); into.w.push(...m.w); into.c.push(...m.c);
  into.f.push(...m.f.map(f => f.map(i => i + o)));
  return into;
}

export function vertexNormals(m) {
  const n = m.v.map(() => v3()), a = v3(), b = v3();
  for (const [i, j, k] of m.f) {
    a.subVectors(m.v[j], m.v[i]); b.subVectors(m.v[k], m.v[i]); a.cross(b);
    n[i].add(a); n[j].add(a); n[k].add(a);
  }
  return n.map(x => x.lengthSq() ? x.normalize() : x.set(0, 1, 0));
}

export function boundaryVertices(m) {
  const edges = new Map();
  for (const f of m.f) for (let i = 0; i < 3; i++) {
    const a = f[i], b = f[(i + 1) % 3], key = a < b ? a + ':' + b : b + ':' + a;
    edges.set(key, (edges.get(key) || 0) + 1);
  }
  const out = new Set();
  for (const [key, n] of edges) if (n === 1) for (const i of key.split(':')) out.add(+i);
  return out;
}

export function neighbours(m) {
  const out = m.v.map(() => new Set());
  for (const [a, b, c] of m.f) { out[a].add(b).add(c); out[b].add(a).add(c); out[c].add(a).add(b); }
  return out;
}

// Laplacian relaxation that leaves open edges where they are.
export function smooth(m, rounds, amount = .5, keep = () => false) {
  const adj = neighbours(m), edge = boundaryVertices(m), q = v3();
  for (let r = 0; r < rounds; r++) {
    const next = m.v.map((p, i) => {
      if (edge.has(i) || keep(p, i) || !adj[i].size) return p;
      q.set(0, 0, 0); for (const j of adj[i]) q.add(m.v[j]);
      return p.clone().lerp(q.divideScalar(adj[i].size), amount);
    });
    m.v = next;
  }
  return m;
}

export function inflate(m, amount) {
  const n = vertexNormals(m);
  m.v = m.v.map((p, i) => p.clone().addScaledVector(n[i], typeof amount === 'function' ? amount(p, i, n[i]) : amount));
  return m;
}

export function compact(m) {
  const used = new Map(), out = emptyMesh();
  out.f = m.f.map(f => f.map(i => {
    let j = used.get(i);
    if (j === undefined) { j = addVertex(out, m.v[i], m.w[i], m.c[i]); used.set(i, j); }
    return j;
  }));
  return out;
}

const blend = (a, b, t) => {
  const out = new Map();
  for (const [k, x] of a) out.set(k, x * (1 - t));
  for (const [k, x] of b) out.set(k, (out.get(k) || 0) + x * t);
  return out;
};

// Join vertices that sit on the same point, so separately built pieces smooth as one.
export function weld(m, step = 1e-4) {
  const at = new Map(), out = emptyMesh(), map = m.v.map((p, i) => {
    const key = Math.round(p.x / step) + ',' + Math.round(p.y / step) + ',' + Math.round(p.z / step);
    let j = at.get(key); if (j === undefined) { j = addVertex(out, p, m.w[i], m.c[i]); at.set(key, j); }
    return j;
  });
  out.f = m.f.map(f => f.map(i => map[i])).filter(([a, b, c]) => a !== b && b !== c && a !== c);
  return out;
}

// Cut a mesh along f(p) = 0, giving a clean edge on both halves.
export function split(mesh, f) {
  const m = { v: mesh.v.slice(), w: mesh.w.slice(), c: mesh.c.slice(), f: [] };
  const value = mesh.v.map(f), cuts = new Map(), above = [], below = [];
  const cut = (a, b) => {
    const key = a < b ? a + ':' + b : b + ':' + a; let i = cuts.get(key);
    if (i === undefined) {
      const t = value[a] / (value[a] - value[b]);
      i = addVertex(m, m.v[a].clone().lerp(m.v[b], t), blend(m.w[a], m.w[b], t), m.c[a].map((x, k) => x + (m.c[b][k] - x) * t));
      cuts.set(key, i);
    }
    return i;
  };
  for (const face of mesh.f) {
    const up = [], down = [];
    for (let k = 0; k < 3; k++) {
      const a = face[k], b = face[(k + 1) % 3];
      (value[a] > 0 ? up : down).push(a);
      if ((value[a] > 0) !== (value[b] > 0)) { const i = cut(a, b); up.push(i); down.push(i); }
    }
    for (let k = 1; k < up.length - 1; k++) above.push([up[0], up[k], up[k + 1]]);
    for (let k = 1; k < down.length - 1; k++) below.push([down[0], down[k], down[k + 1]]);
  }
  return { above: compact({ ...m, f: above }), below: compact({ ...m, f: below }) };
}

// Quadric edge collapse. Open edges and `keep` vertices stay exactly in place.
export function decimate(mesh, target, keep = () => false) {
  const m = { v: mesh.v.map(p => p.clone()), w: mesh.w.slice(), c: mesh.c.map(c => c.slice()), f: mesh.f.map(f => f.slice()) };
  if (m.f.length <= target) return mesh;
  const locked = boundaryVertices(m);
  m.v.forEach((p, i) => { if (keep(p, i)) locked.add(i); });
  const Q = m.v.map(() => new Float64Array(10)), faces = m.v.map(() => new Set()), dead = new Uint8Array(m.f.length);
  const normal = (a, b, c) => v3().subVectors(b, a).cross(v3().subVectors(c, a));
  m.f.forEach((f, fi) => {
    const n = normal(m.v[f[0]], m.v[f[1]], m.v[f[2]]), area = n.length(); if (area) n.divideScalar(area);
    const d = -n.dot(m.v[f[0]]), p = [n.x, n.y, n.z, d];
    for (const i of f) {
      faces[i].add(fi);
      let k = 0; for (let r = 0; r < 4; r++) for (let s = r; s < 4; s++) Q[i][k++] += p[r] * p[s] * area;
    }
  });
  const error = (q, p) => {
    const x = p.x, y = p.y, z = p.z;
    return q[0]*x*x + 2*q[1]*x*y + 2*q[2]*x*z + 2*q[3]*x + q[4]*y*y + 2*q[5]*y*z + 2*q[6]*y + q[7]*z*z + 2*q[8]*z + q[9];
  };
  const heap = [], version = new Uint32Array(m.v.length);
  const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].cost <= heap[i].cost) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) { heap[0] = last; let i = 0; for (;;) { let l = 2*i+1, r = l+1, s = i; if (l < heap.length && heap[l].cost < heap[s].cost) s = l; if (r < heap.length && heap[r].cost < heap[s].cost) s = r; if (s === i) break; [heap[s], heap[i]] = [heap[i], heap[s]]; i = s; } }
    return top;
  };
  const consider = (a, b) => {
    if (locked.has(a) && locked.has(b)) return;
    const q = Q[a].map((x, i) => x + Q[b][i]);
    const options = locked.has(a) ? [[m.v[a], 0]] : locked.has(b) ? [[m.v[b], 1]] : [[m.v[a], 0], [m.v[b], 1], [m.v[a].clone().lerp(m.v[b], .5), .5]];
    let best; for (const [p, t] of options) { const cost = error(q, p) + 1e-9 * m.v[a].distanceToSquared(m.v[b]); if (!best || cost < best.cost) best = { cost, p, t }; }
    push({ ...best, a, b, q, va: version[a], vb: version[b] });
  };
  const seen = new Set();
  for (const f of m.f) for (let i = 0; i < 3; i++) { const a = Math.min(f[i], f[(i+1)%3]), b = Math.max(f[i], f[(i+1)%3]); if (!seen.has(a + ':' + b)) { seen.add(a + ':' + b); consider(a, b); } }
  let count = m.f.length;
  while (count > target && heap.length) {
    const e = pop(), { a, b, p, t } = e;
    if (version[a] !== e.va || version[b] !== e.vb) continue;
    // Refuse collapses that pinch the surface or fold a face over.
    const ring = i => { const s = new Set(); for (const fi of faces[i]) for (const j of m.f[fi]) if (j !== i) s.add(j); return s; };
    const ra = ring(a), rb = ring(b); let shared = 0; for (const j of ra) if (rb.has(j)) shared++;
    if (shared > 2) continue;
    let flips = false;
    for (const [i, other] of [[a, b], [b, a]]) for (const fi of faces[i]) {
      const f = m.f[fi]; if (f.includes(other)) continue;
      const before = normal(m.v[f[0]], m.v[f[1]], m.v[f[2]]), pts = f.map(j => j === i ? p : m.v[j]), after = normal(...pts);
      if (before.dot(after) <= .2 * before.length() * after.length()) flips = true;
    }
    if (flips) continue;
    const c = m.c[a].map((x, i) => x + (m.c[b][i] - x) * t);
    m.w[a] = blend(m.w[a], m.w[b], t); m.c[a] = c; m.v[a] = p.clone(); Q[a] = e.q;
    if (locked.has(b)) locked.add(a);
    for (const fi of [...faces[b]]) {
      const f = m.f[fi];
      if (f.includes(a)) { dead[fi] = 1; count--; for (const j of f) faces[j].delete(fi); }
      else { f[f.indexOf(b)] = a; faces[a].add(fi); faces[b].delete(fi); }
    }
    version[a]++; version[b]++;
    for (const j of ring(a)) consider(Math.min(a, j), Math.max(a, j));
  }
  m.f = m.f.filter((_, i) => !dead[i]);
  return compact(m);
}

// Median-split bounding volume tree over a triangle list.
export function rayTree(meshes) {
  const tris = [];
  for (const m of meshes) for (const [a, b, c] of m.f) tris.push([m.v[a], m.v[b], m.v[c]]);
  const build = list => {
    const box = new T.Box3(); for (const t of list) for (const p of t) box.expandByPoint(p);
    if (list.length <= 6) return { box, list };
    const size = box.getSize(v3()), axis = size.x > size.y && size.x > size.z ? 'x' : size.y > size.z ? 'y' : 'z';
    list.sort((p, q) => (p[0][axis] + p[1][axis] + p[2][axis]) - (q[0][axis] + q[1][axis] + q[2][axis]));
    const half = list.length >> 1;
    return { box, left: build(list.slice(0, half)), right: build(list.slice(half)) };
  };
  const root = build(tris), ray = new T.Ray(), hit = v3();
  return function cast(origin, direction, far = Infinity) {
    ray.origin.copy(origin); ray.direction.copy(direction);
    let best = far, point = null;
    const stack = [root];
    while (stack.length) {
      const node = stack.pop();
      if (!ray.intersectsBox(node.box)) continue;
      if (node.list) {
        for (const t of node.list) if (ray.intersectTriangle(t[0], t[1], t[2], false, hit)) {
          const d = hit.distanceTo(origin); if (d < best && d > 1e-5) { best = d; point = hit.clone(); }
        }
      } else stack.push(node.left, node.right);
    }
    return point ? { point, distance: best } : null;
  };
}

// Cosine-weighted hemisphere occlusion per vertex, baked into vertex colour.
export function bakeOcclusion(meshes, { rays = 48, reach = .22, floor = .42 } = {}) {
  const cast = rayTree(meshes);
  const dirs = [];
  for (let i = 0; i < rays; i++) {
    const r = Math.sqrt((i + .5) / rays), a = i * 2.399963229728653;
    dirs.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]);
  }
  const t = v3(), b = v3(), d = v3(), o = v3();
  for (const m of meshes) {
    const normals = vertexNormals(m);
    m.v.forEach((p, i) => {
      const n = normals[i];
      t.set(Math.abs(n.y) < .9 ? 0 : 1, Math.abs(n.y) < .9 ? 1 : 0, 0).cross(n).normalize(); b.crossVectors(n, t);
      o.copy(p).addScaledVector(n, .0016);
      let blocked = 0;
      for (const [x, y, z] of dirs) {
        d.set(0, 0, 0).addScaledVector(t, x).addScaledVector(b, y).addScaledVector(n, z).normalize();
        const h = cast(o, d, reach); if (h) blocked += 1 - (h.distance / reach) ** 2;
      }
      const light = floor + (1 - floor) * Math.pow(1 - blocked / rays, 1.25);
      m.c[i] = m.c[i].map(x => x * light);
    });
  }
}
