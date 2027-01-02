import {GREEN_FLATS,GREEN_ROADS,greenRoadGrade,greenMoisture} from './khgreen-data.js';
import { FRONTIER_FLATS, FRONTIER_ROADS } from './khfrontier-data.js';
import { REACH, REACH_FLAT, REACH_TRAIL } from './khreach-data.js';
// Kharuun, the Ashwater basin: the shape of the land and where things stand on it. Pure data and maths, no three.js,
// so `node tests/kharuun.mjs` can check it. x east, z south, y up, metres. Ashwater is at the origin.

export const EDGE = 1050; // how far from the line between Ashwater and Verdant Wells a walker or a skiff may go
// Kharuun's position and radius in the shared space zone, and the altitude its sky gives way to orbit
export const KPOS = { x: 26000, y: 1800, z: -9000 };
export const KR = 2600;
export const KTOP = 900;
export const SITES = {
  well: { x: 8, z: 0 }, warden: { x: 4, z: 6.5 }, spawn: { x: -28, z: 9 }, pad: { x: -52, z: 0 }, yard: { x: 22, z: -24 },
  wreck: { x: 440, z: -250 }, mast: { x: -390, z: -500 }, needle: { x: 620, z: 430 },
  // Verdant Wells: the square, its landing pad, the hill the terraces climb (the spring is on top), and the flume junction the outlaws tap
  wells: { x: 1500, z: 300 }, wpad: { x: 1412, z: 330 }, wspawn: { x: 1432, z: 312 }, spring: { x: 1900, z: 330 }, tap: { x: 1480, z: -140 },
};
export const WELLS = SITES.wells, SPRING = SITES.spring;
// The playable ground is a stadium: every point within EDGE of the straight line from Ashwater to the Wells
const AX = WELLS.x, AZ = WELLS.z, AL = AX * AX + AZ * AZ;
export function axisDist(x, z) { const t = Math.max(0, Math.min(1, (x * AX + z * AZ) / AL)); return Math.hypot(x - t * AX, z - t * AZ); }
export function fence(p) {
  const t = Math.max(0, Math.min(1, (p.x * AX + p.z * AZ) / AL)), cx = t * AX, cz = t * AZ, dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
  if (d > EDGE) { p.x = cx + dx * EDGE / d; p.z = cz + dz * EDGE / d; }
}
// ground levelled for buildings and set pieces: r is flat, the next `fade` metres blend into the dunes
const FLATS = [{ x: 0, z: 0, r: 88, fade: 90, y: 0 }, { x: SITES.wreck.x, z: SITES.wreck.z, r: 46, fade: 50, y: 0 }, { x: SITES.mast.x, z: SITES.mast.z, r: 30, fade: 60, y: 5 }, { x: SITES.needle.x, z: SITES.needle.z, r: 30, fade: 60, y: 1 },
  { x: WELLS.x, z: WELLS.z, r: 100, fade: 80, y: 0 }, { x: SITES.wpad.x, z: SITES.wpad.z, r: 34, fade: 40, y: 0 }, { x: SITES.tap.x, z: SITES.tap.z, r: 30, fade: 45, y: 0 }, REACH_FLAT,...FRONTIER_FLATS,...GREEN_FLATS];
// packed-earth tracks out of the east gate
export const ROADS = [[[64, 0], [190, -46], [300, -150], [404, -236]], [[64, 0], [96, -92], [20, -210], [-150, -250], [-270, -380], [-376, -478]],
  [[64, 0], [250, 30], [450, 70], [700, 120], [950, 185], [1200, 250], [1390, 292], [1460, 297]],   // the east road to Verdant Wells
  [[1460, 297], [1470, 200], [1478, 60], [1480, -100]], ...FRONTIER_ROADS,...GREEN_ROADS,REACH_TRAIL];   // and the flume track north to the junction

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
  for (const road of ROADS) { if(GREEN_ROADS.includes(road)&&(x<1330||x>2000||z<250||z>665))continue;
   for (let i = 1; i < road.length; i++) {
    const [ax, az] = road[i - 1], dx = road[i][0] - ax, dz = road[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < best) best = d;
  }}
  return best;
}
// 0..1: how much dune sand (rather than hard pan) lies here
export const sandiness = (x, z) => sstep(.3, .72, noise(x / 260 + 11, z / 260 + 3));
// The hill behind Verdant Wells, cut into terraces: wide level fields, short steep risers
const hill = (x, z) => 38 * sstep(330, 30, Math.hypot(x - SPRING.x, (z - SPRING.z) * .85));
const terrace = h => { const k = Math.floor(h / 5.2), f = h / 5.2 - k; return (k + sstep(.85, 1, f)) * 5.2; };
const valley = (x, z) => sstep(440, 300, Math.hypot(x - SPRING.x, (z - SPRING.z) * .85));
// 0..1: how green the ground is. Fields on the terraces, gardens round the square, a thin fringe down the flume
export function greenness(x, z) {
  const rs = Math.hypot(x - SPRING.x, (z - SPRING.z) * .85), rw = Math.hypot(x - WELLS.x, z - WELLS.z);
  return Math.max(sstep(500, 300, rs) * (.65 + .35 * noise(x / 40 + 3, z / 40)), sstep(300, 150, rw) * (.5 + .5 * noise(x / 33, z / 33 + 9)),greenMoisture(x,z));
}
export function height(x, z) {
  const base = (noise(x / 390, z / 390) - .5) * 13 + (noise(x / 130 + 7, z / 130) - .5) * 3.2;
  // crescent ridges across a west-south-westerly wind: a long windward back and a short steep face
  const u = (x * .92 + z * .39) / 96 + noise(x / 150 + 31, z / 90) * 1.5, f = u - Math.floor(u), ridge = f < .68 ? fade(f / .68) : fade((1 - f) / .32);
  const road = sstep(16, 5, roadDist(x, z));
  let h = base + ridge * 6.2 * sandiness(x, z) * (1 - road) + (noise(x / 23, z / 23) - .5) * .5 * (1 - road);
  const vw = valley(x, z); if (vw > 0) h += (terrace(hill(x, z)) - h) * vw;
  for (const p of FLATS) { const w = sstep(p.r + p.fade, p.r, Math.hypot(x - p.x, z - p.z)); if (w > 0) h += (p.y - h) * w; }
  if(x>1360&&x<2000&&z>280&&z<665){const r=greenRoadGrade(x,z);h+=(r.height-h)*r.blend;}
  const d = axisDist(x, z); if (d > EDGE - 60) h += sstep(EDGE - 60, EDGE + 320, d) * (46 + noise(x / 90, z / 90) * 40); // the basin wall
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
  // the east: a gateway of two big rocks where the road enters the valley country, and rock round the edges
  { x: 1010, z: 60, tiers: [[58, 30], [38, 22], [18, 14]], seed: 27 },
  { x: 1100, z: 420, tiers: [[64, 28], [44, 20], [22, 14]], seed: 29 },
  { x: 820, z: -260, tiers: [[48, 22], [30, 18]], seed: 31 },
  { x: 1280, z: -480, tiers: [[56, 26], [36, 20], [16, 12]], seed: 33 },
  { x: 2060, z: -300, tiers: [[66, 32], [44, 22]], seed: 35 },
  { x: 2230, z: 700, tiers: [[60, 30], [38, 20], [18, 14]], seed: 37 },
  { x: 1650, z: 850, tiers: [[52, 24], [34, 18]], seed: 39 },
  { x: 1180, z: 860, tiers: [[70, 34], [46, 22], [22, 16]], seed: 41 },
  { x: 700, z: 640, tiers: [[44, 20], [26, 14]], seed: 43 },
  { x: 1750, z: -620, tiers: [[50, 26], [30, 20]], seed: 45 },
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
  if (Math.hypot(x - SPRING.x, (z - SPRING.z) * .85) < 400 || Math.hypot(x - WELLS.x, z - WELLS.z) < 170 || Math.hypot(x - SITES.tap.x, z - SITES.tap.z) < 40 + pad) return false;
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
    if (Math.hypot(x - REACH.x, z - REACH.z) > REACH_FLAT.r && roadDist(x, z) > 7 && Math.hypot(x, z) > 74 && r() > sandiness(x, z) * .85) out.push({ x, z, s: .4 + r() * .9, yaw: r() * 6.283 });
  }
  return out;
}

// The same two scatters for the country east of the old basin, drawn from their own streams so Ashwater's rocks do not move
const east = (x, z) => axisDist(x, z) < EDGE - 30 && Math.hypot(x, z) > EDGE - 40;
export function farBoulders() {
  const r = mulberry(8124), out = [];
  for (let c = 0; c < 260 && out.length < 760; c++) {
    const cx = EDGE - 100 + r() * (WELLS.x + 100), cz = -820 + r() * 2200;
    if (!east(cx, cz)) continue;
    for (let i = 0, n = 2 + Math.floor(r() * 8); i < n; i++) {
      const x = cx + (r() - .5) * 34, z = cz + (r() - .5) * 34, s = .35 + Math.pow(r(), 3) * (i ? 2 : 3.8);
      if (east(x, z) && clear(x, z, s)) out.push({ x, z, s, yaw: r() * 6.283, v: Math.floor(r() * 3), tone: r() });
    }
  }
  return out;
}
export function farScrub() {
  const r = mulberry(5572), out = [];
  for (let tries = 0; out.length < 1500 && tries < 20000; tries++) {
    const x = EDGE - 100 + r() * (WELLS.x + 100), z = -820 + r() * 2200;
    if (east(x, z) && Math.hypot(x - REACH.x, z - REACH.z) > REACH_FLAT.r && roadDist(x, z) > 7 && greenness(x, z) < .3 && Math.hypot(x - WELLS.x, z - WELLS.z) > 150 && r() > sandiness(x, z) * .85) out.push({ x, z, s: .4 + r() * .9, yaw: r() * 6.283 });
  }
  return out;
}
// the terraces' contour rings round the spring: radius from the spring (in the stretched metric the hill uses) where each riser begins
export function terraceRings() {
  const out = []; let last = -1;
  for (let r = 330; r > 30; r -= 1) { const k = Math.floor(38 * sstep(330, 30, r) / 5.2 + .15); if (k > last) { last = k; out.push({ r, y: k * 5.2 }); } }
  return out;
}
