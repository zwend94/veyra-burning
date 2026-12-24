// Kharuun, the Ashwater basin: the shape of the land and where things stand on it. Pure data and maths, no three.js,
// so `node tests/kharuun.mjs` can check it. x east, z south, y up, metres. Ashwater is at the origin.

export const EDGE = 1050; // how far from Ashwater a walker or a skiff may go
// Kharuun's position and radius in the shared space zone, and the altitude its sky gives way to orbit
export const KPOS = { x: 26000, y: 1800, z: -9000 };
export const KR = 2600;
export const KTOP = 900;
export const SITES = {
  well: { x: 8, z: 0 }, spawn: { x: -28, z: 9 }, pad: { x: -52, z: 0 }, yard: { x: 22, z: -24 },
  wreck: { x: 440, z: -250 }, mast: { x: -390, z: -500 }, needle: { x: 620, z: 430 },
};
// ground levelled for buildings and set pieces: r is flat, the next `fade` metres blend into the dunes
const FLATS = [{ x: 0, z: 0, r: 88, fade: 90, y: 0 }, { x: SITES.wreck.x, z: SITES.wreck.z, r: 46, fade: 50, y: 0 }, { x: SITES.mast.x, z: SITES.mast.z, r: 30, fade: 60, y: 5 }, { x: SITES.needle.x, z: SITES.needle.z, r: 30, fade: 60, y: 1 }];
// packed-earth tracks out of the east gate
export const ROADS = [[[64, 0], [190, -46], [300, -150], [404, -236]], [[64, 0], [96, -92], [20, -210], [-150, -250], [-270, -380], [-376, -478]]];

export function mulberry(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (x, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const fade = t => t * t * (3 - 2 * t);
export function noise(x, z) {
  const i = Math.floor(x), k = Math.floor(z), u = fade(x - i), v = fade(z - k);
  const a = hash(i, k), b = hash(i + 1, k), c = hash(i, k + 1), d = hash(i + 1, k + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const sstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return fade(t); };

export function roadDist(x, z) {
  let best = 1e9;
  for (const road of ROADS) for (let i = 1; i < road.length; i++) {
    const [ax, az] = road[i - 1], dx = road[i][0] - ax, dz = road[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < best) best = d;
  }
  return best;
}
// 0..1: how much dune sand (rather than hard pan) lies here
export const sandiness = (x, z) => sstep(.3, .72, noise(x / 260 + 11, z / 260 + 3));
export function height(x, z) {
  const base = (noise(x / 390, z / 390) - .5) * 13 + (noise(x / 130 + 7, z / 130) - .5) * 3.2;
  // crescent ridges across a west-south-westerly wind: a long windward back and a short steep face
  const u = (x * .92 + z * .39) / 96 + noise(x / 150 + 31, z / 90) * 1.5, f = u - Math.floor(u), ridge = f < .68 ? fade(f / .68) : fade((1 - f) / .32);
  const road = sstep(16, 5, roadDist(x, z));
  let h = base + ridge * 6.2 * sandiness(x, z) * (1 - road) + (noise(x / 23, z / 23) - .5) * .5 * (1 - road);
  for (const p of FLATS) { const w = sstep(p.r + p.fade, p.r, Math.hypot(x - p.x, z - p.z)); if (w > 0) h += (p.y - h) * w; }
  const d = Math.hypot(x, z); if (d > EDGE - 60) h += sstep(EDGE - 60, EDGE + 320, d) * (46 + noise(x / 90, z / 90) * 40); // the basin wall
  return h;
}

// Mesas: stacked tiers [radius, height]. Colliders are five nested boxes a tier, within a few percent of the rock's outline
export const MESAS = [
  { x: -150, z: 150, tiers: [[34, 15], [25, 12], [13, 9]], seed: 3 },
  { x: 240, z: 170, tiers: [[46, 20], [33, 14]], seed: 5 },
  { x: 182, z: -116, tiers: [[18, 9], [11, 8]], seed: 7 },
  { x: -112, z: -330, tiers: [[30, 17], [22, 13], [12, 11]], seed: 9 },
  { x: 556, z: -90, tiers: [[55, 24], [40, 18], [22, 12]], seed: 11 },
  { x: -520, z: 60, tiers: [[62, 28], [44, 16]], seed: 13 },
  { x: 110, z: -590, tiers: [[40, 26], [24, 22]], seed: 15 },
  { x: -330, z: 430, tiers: [[50, 18], [36, 16], [18, 16]], seed: 17 },
  { x: 90, z: 520, tiers: [[28, 12], [16, 10]], seed: 19 },
  { x: -640, z: -300, tiers: [[70, 34], [48, 22]], seed: 21 },
  { x: 360, z: -620, tiers: [[52, 30], [30, 26], [14, 16]], seed: 23 },
  { x: SITES.needle.x, z: SITES.needle.z, tiers: [[20, 22], [13, 24], [8, 26], [4.5, 22]], seed: 25 },
];
export function mesaBoxes(m) {
  const out = []; let y = height(m.x, m.z) - 4;
  m.tiers.forEach(([r, h], i) => { const top = y + h + (i ? 0 : 4); for (let k = 0; k < 5; k++) { const a = (9 + k * 18) * Math.PI / 180, w = r * Math.cos(a), d = r * Math.sin(a); out.push({ x0: m.x - w, x1: m.x + w, y0: y, y1: top, z0: m.z - d, z1: m.z + d }); } y = top; });
  return out;
}
const clear = (x, z, pad) => {
  if (Math.hypot(x, z) < 96 + pad || roadDist(x, z) < 8 + pad) return false;
  for (const p of FLATS) if (Math.hypot(x - p.x, z - p.z) < p.r + pad) return false;
  for (const m of MESAS) if (Math.hypot(x - m.x, z - m.z) < m.tiers[0][0] + pad) return false;
  return true;
};
// Loose boulders in clumps, and dry scrub. s is the radius; boulders over 1.1 m are solid
export function boulders() {
  const r = mulberry(8123), out = [];
  for (let c = 0; c < 110 && out.length < 620; c++) {
    const a = r() * 6.283, d = 100 + Math.sqrt(r()) * (EDGE - 100), cx = Math.cos(a) * d, cz = Math.sin(a) * d;
    for (let i = 0, n = 2 + Math.floor(r() * 8); i < n; i++) {
      const x = cx + (r() - .5) * 34, z = cz + (r() - .5) * 34, s = .35 + Math.pow(r(), 3) * (i ? 2 : 3.8);
      if (clear(x, z, s)) out.push({ x, z, s, yaw: r() * 6.283, v: Math.floor(r() * 3), tone: r() });
    }
  }
  return out;
}
export function scrub() {
  const r = mulberry(5571), out = [];
  while (out.length < 1100) {
    const x = (r() - .5) * EDGE * 1.9, z = (r() - .5) * EDGE * 1.9;
    if (roadDist(x, z) > 7 && Math.hypot(x, z) > 74 && r() > sandiness(x, z) * .85) out.push({ x, z, s: .4 + r() * .9, yaw: r() * 6.283 });
  }
  return out;
}
