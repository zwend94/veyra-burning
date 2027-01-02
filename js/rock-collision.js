// Collision for a belt rock. The world only has axis aligned boxes, so a large rock is a core
// box with a slab and a wider plate along each axis: faces reach the drawn surface, corners
// stay round. One cube at .62 of the size let a ship sink well into a big rock.
// r is rock-local: axes = semi axes before turning, m = the 16 numbers of its turn.
export const SMALL_ROCK = 20;

// Half-size of the turned ellipsoid along each world axis.
export function extents(axes, m) {
  return [0, 1, 2].map(i => Math.hypot(m[i] * axes[0], m[4 + i] * axes[1], m[8 + i] * axes[2]));
}

// Shares of the half-size, tuned against the drawn geometry by tests/rock-collision.mjs.
const PEBBLE = .74, CORE = .55, SLAB = [.9, .36], PLATE = [.34, .72]; // [along the axis, across it]

export function rockBoxes(p, axes, m, out = []) {
  const e = extents(axes, m);
  const box = (hx, hy, hz) => out.push({ x0: p.x - hx, x1: p.x + hx, y0: p.y - hy, y1: p.y + hy, z0: p.z - hz, z1: p.z + hz });
  if (Math.max(...e) < SMALL_ROCK) { box(e[0] * PEBBLE, e[1] * PEBBLE, e[2] * PEBBLE); return out; }
  box(e[0] * CORE, e[1] * CORE, e[2] * CORE);
  for (const [along, across] of [SLAB, PLATE]) for (let k = 0; k < 3; k++) box(e[0] * (k === 0 ? along : across), e[1] * (k === 1 ? along : across), e[2] * (k === 2 ? along : across));
  return out;
}

// Move p out of any rock, straight away from its middle, so a mark set in the belt can be
// reached. rocks: [{ p, reach, boxes }]. The same p and rocks always give the same answer.
export function clearOfRocks(p, rocks, gap = 24) {
  const inside = b => p.x > b.x0 - gap && p.x < b.x1 + gap && p.y > b.y0 - gap && p.y < b.y1 + gap && p.z > b.z0 - gap && p.z < b.z1 + gap;
  for (let pass = 0; pass < 8; pass++) {
    const k = rocks.find(k => Math.abs(p.x - k.p.x) < k.reach + gap && Math.abs(p.z - k.p.z) < k.reach + gap && k.boxes.some(inside));
    if (!k) break;
    const x = p.x - k.p.x, y = p.y - k.p.y, z = p.z - k.p.z, d = Math.hypot(x, y, z);
    const step = 8 / (d || 1);
    do { if (d) { p.x += x * step; p.y += y * step; p.z += z * step; } else p.y += 8; } while (k.boxes.some(inside));
  }
  return p;
}
