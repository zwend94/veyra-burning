// Collision for a hull that moves and turns, in the world's axis aligned boxes: the drawn
// bounds cut into slices along the keel, each slice given the box that holds it as turned.
export const SLICES = 3;
const TRIM = .85; // hulls do not fill their bounds across the beam or the depth

export const newBoxes = () => Array.from({ length: SLICES }, () => ({ x0: 0, x1: 0, y0: 0, y1: 0, z0: 0, z1: 0 }));

// b: { min, max } in model space. m: the 16 numbers of the hull's matrix. boxes: from newBoxes.
export function hullBoxes(b, m, boxes) {
  const hx = (b.max.x - b.min.x) / 2 * TRIM, hy = (b.max.y - b.min.y) / 2 * TRIM, hz = (b.max.z - b.min.z) / 2 / SLICES;
  const cx = (b.max.x + b.min.x) / 2, cy = (b.max.y + b.min.y) / 2;
  const ex = Math.abs(m[0]) * hx + Math.abs(m[4]) * hy + Math.abs(m[8]) * hz;
  const ey = Math.abs(m[1]) * hx + Math.abs(m[5]) * hy + Math.abs(m[9]) * hz;
  const ez = Math.abs(m[2]) * hx + Math.abs(m[6]) * hy + Math.abs(m[10]) * hz;
  for (let i = 0; i < SLICES; i++) {
    const cz = b.min.z + hz * (2 * i + 1), o = boxes[i];
    const x = m[0] * cx + m[4] * cy + m[8] * cz + m[12], y = m[1] * cx + m[5] * cy + m[9] * cz + m[13], z = m[2] * cx + m[6] * cy + m[10] * cz + m[14];
    o.x0 = x - ex; o.x1 = x + ex; o.y0 = y - ey; o.y1 = y + ey; o.z0 = z - ez; o.z1 = z + ez;
  }
  return boxes;
}
