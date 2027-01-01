// How much of a model shows its wrong side. Draws the triangles flat from 26
// directions with a depth buffer and counts the pixels where the nearest face
// points away from the viewer: an inside-out panel, or a gap that lets you see
// the back of one. The game culls those, so the player would see through them.
const DIRS = [];
for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) { const l = Math.hypot(x, y, z); DIRS.push([x / l, y / l, z / l]); }
// `positions` holds xyz per vertex, `index` three per triangle. Returns the worst
// direction and share; directions from below are skipped, as nobody stands there.
export function wrongSide(positions, index, N = 160) {
  const count = positions.length / 3; let worst = { share: 0, from: null };
  const depth = new Float32Array(N * N), back = new Uint8Array(N * N), u = new Float32Array(count), v = new Float32Array(count), d = new Float32Array(count);
  for (const D of DIRS) {
    if (D[1] < -.1) continue;
    const up = Math.abs(D[1]) > .9 ? [0, 0, 1] : [0, 1, 0], r = [up[1] * D[2] - up[2] * D[1], up[2] * D[0] - up[0] * D[2], up[0] * D[1] - up[1] * D[0]], rl = Math.hypot(...r), R = r.map(q => q / rl), U = [D[1] * R[2] - D[2] * R[1], D[2] * R[0] - D[0] * R[2], D[0] * R[1] - D[1] * R[0]];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < count; i++) { const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2]; u[i] = x * R[0] + y * R[1] + z * R[2]; v[i] = x * U[0] + y * U[1] + z * U[2]; d[i] = x * D[0] + y * D[1] + z * D[2]; u0 = Math.min(u0, u[i]); u1 = Math.max(u1, u[i]); v0 = Math.min(v0, v[i]); v1 = Math.max(v1, v[i]); }
    const s = (N - 2) / Math.max(u1 - u0, v1 - v0, 1e-6); depth.fill(-1e9); back.fill(0);
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = [index[t], index[t + 1], index[t + 2]], ax = (u[a] - u0) * s + 1, ay = (v[a] - v0) * s + 1, bx = (u[b] - u0) * s + 1, by = (v[b] - v0) * s + 1, cx = (u[c] - u0) * s + 1, cy = (v[c] - v0) * s + 1, area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(area) < 1e-6) continue;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + .5, Y = y + .5, p = ((bx - X) * (cy - Y) - (by - Y) * (cx - X)) / area, q = ((cx - X) * (ay - Y) - (cy - Y) * (ax - X)) / area, w = 1 - p - q; if (p < 0 || q < 0 || w < 0) continue; const z = p * d[a] + q * d[b] + w * d[c], i = y * N + x; if (z > depth[i] + 2e-3) { depth[i] = z; back[i] = area < 0 ? 1 : 0; } else if (area > 0 && z > depth[i] - 2e-3) back[i] = 0; }
    }
    // One stray pixel at an edge is rounding; count only pixels with a wrong neighbour on each axis.
    let wrong = 0, drawn = 0; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (depth[i] > -1e8) drawn++; if (back[i] && (back[i - 1] || back[i + 1]) && (back[i - N] || back[i + N])) wrong++; }
    if (wrong / drawn > worst.share) worst = { share: wrong / drawn, from: D.map(q => +q.toFixed(2)) };
  }
  return worst;
}
