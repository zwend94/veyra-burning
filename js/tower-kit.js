// Reusable architecture for tower floors, on top of the sealed-room builder (interiors.js): window walls, the city seen
// through them, lift and street doors, and office furniture. Looks and collision only; who is there is towers.js and scenes.
import { THREE, Kit, rng } from './core.js';
import { env } from './city.js';
import { parts, DECK } from './metro-plan.js';
import { TOWERS } from './tower-plan.js';

const PI = Math.PI;
export const C = { glass: 0x9fc6d8, frame: 0x2a2d38, brass: 0xb0924a, stone: 0x6a6876, pale: 0xa8a4b4, dark: 0x23252e, wood: 0x6a4432, red: 0x8a2e3a, violet: 0xa06bff, cyan: 0x46e8ff, warm: 0xffd79a, green: 0x3a6a4a, steel: 0x8a8f98 };
const box = (B, x, y0, y1, z, w, d, c, o) => B.b(x, z, w, d, y0, y1, c, o);

// ---------------------------------------------------------------- walls
// side: 'n' (z = -d), 's' (z = d), 'w' (x = -w), 'e' (x = w). A window side is solid to a walker and open to the eye.
function sideRun(side, w, d) {
  return side === 'n' ? { len: w, at: t => [t, -d], nx: 0, nz: 1 } : side === 's' ? { len: w, at: t => [t, d], nx: 0, nz: -1 }
    : side === 'w' ? { len: d, at: t => [-w, t], nx: 1, nz: 0 } : { len: d, at: t => [w, t], nx: -1, nz: 0 };
}
export function windowWall(B, side, w, d, o = {}) {
  const S = sideRun(side, w, d), [x0, z0] = S.at(-S.len), [x1, z1] = S.at(S.len);
  windowRun(B, x0, z0, x1, z1, S.nx, S.nz, o);
}
// one straight run of glass from (x0, z0) to (x1, z1), axis-aligned; (nx, nz) points into the room
export function windowRun(B, x0, z0, x1, z1, nx, nz, o = {}) {
  const H = B.H, sill = o.sill ?? .55, head = o.head ?? .45, pitch = o.pitch ?? 3.2, ax = Math.abs(nx), az = Math.abs(nz);
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, len = Math.abs(x1 - x0) + Math.abs(z1 - z0), dx = (x1 - x0) / len, dz = (z1 - z0) / len;
  const slab = (t, l, y0, y1, depth, off, c, q) => box(B, mx + dx * t - nx * off, y0, y1, mz + dz * t - nz * off, ax ? depth : l, az ? depth : l, c, q);
  // the collision is one unbroken wall just outside the floor
  B.col(mx - nx * .5, mz - nz * .5, ax ? 1 : len + 2, az ? 1 : len + 2, 0, H);
  slab(0, len + .3, 0, sill, .3, .12, o.trim ?? C.frame);
  slab(0, len + .3, H - head, H, .3, .12, o.trim ?? C.frame);
  slab(0, len, sill, sill + .05, .34, .06, o.rail ?? C.brass);
  const n = Math.max(1, Math.round(len / pitch));
  for (let i = 0; i <= n; i++) slab(-len / 2 + i * len / n, .1, sill, H - head, .16, .08, o.trim ?? C.frame);
  if (H - head - sill > 3.4) slab(0, len, 3.1, 3.18, .12, .08, o.trim ?? C.frame);
}
// a door that a scene can open (openGate in towers.js): its own mesh and its own collision box
export function gate(B, name, x, z, w, d, c = C.violet, h = B.H) {
  const k = new Kit(), X = w >= d, len = X ? w : d;
  k.box(x, h - .12, z, X ? w : .3, .24, X ? .3 : d, C.frame, { flat: true });
  for (let t = -len / 2 + .2; t < len / 2; t += .34) k.box(x + (X ? t : 0), (h - .24) / 2, z + (X ? 0 : t), .07, h - .24, .07, c, { glow: 1.3 });
  for (const y of [.9, 2]) k.box(x, y, z, X ? len : .1, .08, X ? .1 : len, C.steel, { flat: true });
  const mesh = k.build({ cast: false }); B.group.add(mesh);
  B.col(x, z, X ? w : .5, X ? .5 : d, 0, h); B.group.userData[name] = { mesh, box: B.boxes.at(-1) };
}
// floor, ceiling and four sides. sides: {n,s,e,w: 'window' | 'wall'} (default wall); style is interiors' paint style
export function shell(B, w, d, sides, style, o = {}) {
  const H = B.H; B.style(style);
  B.solid(0, 0, w * 2 + 2, d * 2 + 2, -.6, 0, o.floor ?? 0x2a2830);
  B.solid(0, 0, w * 2 + 2, d * 2 + 2, H, H + .6, o.roof ?? 0x22212a);
  const painted = {};
  for (const side of ['n', 's', 'w', 'e']) {
    if (sides[side] === 'window') { windowWall(B, side, w, d, o.window); painted[side] = side === 'n' || side === 's' ? [-w, w] : [-d, d]; continue; }
    const S = sideRun(side, w, d), [x, z] = S.at(0), ax = Math.abs(S.nx), az = Math.abs(S.nz);
    B.solid(x - S.nx * .5, z - S.nz * .5, ax ? 1 : S.len * 2 + 2, az ? 1 : S.len * 2 + 2, 0, H, o.wall ?? 0x4a4854);
  }
  B.dress(-w, w, -d, d, painted); B.grid(-w, w, -d, d, o.step ?? 2.4, .7); // walk graph for guards and patrols
}

// ---------------------------------------------------------------- the city through the glass
// Drawn from the same plan the city is, so what a window shows is what stands there: every solid mass within reach, at its
// real bearing and height, unlit and faded into the haze of the hour it was entered. Merged into the room's own mesh.
export function panorama(B, at, realY, skip = []) {
  const haze = env.fogCol.clone(), night = env.night.value, r = rng(91177);
  const col = (hex, k, f = 1) => new THREE.Color(hex).multiplyScalar(f).lerp(haze, k);
  const fade = dist => Math.min(.86, .12 + dist / 620);
  const put = (x, y0, y1, z, w, d, c) => { if (y1 > y0) B.K.box(x - at.x, (y0 + y1) / 2 - realY, z - at.z, w, y1 - y0, d, c, { glow: 1 }); };
  const lights = [0xffd79a, 0xffd79a, 0xdfe2ff];
  // one mass with its two shaded faces and, on the faces that look this way, the same windows the city gives it
  const mass = (x, y0, y1, z, w, d, hex, k, windows = true) => {
    put(x, y0, y1, z, w, d, col(hex, k, 1.1 - night * .55));
    put(x - w / 2 - .05, y0, y1, z, .1, d, col(hex, k, 1.5 - night * .75));
    put(x, y0, y1, z - d / 2 - .05, w, .1, col(hex, k, .72 - night * .3));
    if (!windows || y1 - y0 < 11) return;
    const floors = Math.floor((y1 - y0 - 7) / 4.6), faces = [];
    if (Math.abs(x - at.x) > w / 2) faces.push([at.x > x ? 1 : -1, 0]);
    if (Math.abs(z - at.z) > d / 2) faces.push([0, at.z > z ? 1 : -1]);
    for (const [nx, nz] of faces) {
      const L = nx ? d : w, out = (nx ? w : d) / 2 + .14;
      const face = (u, y, a, h, c) => put(x + nx * out + (nx ? 0 : u), y, y + h, z + nz * out + (nx ? u : 0), nx ? .1 : a, nx ? a : .1, c);
      for (let u = -L / 2 + 3; u <= L / 2 - 3; u += 5.2) {
        face(u - 2.6, y0 + 1.2, .5, y1 - y0 - 2, col(0x3a3d4c, k, 1.25 - night * .6));
        for (let f = 0; f < floors; f++) if (((Math.round(u * 7 + f * 13 + x + z * 3 + nx * 5 + nz * 11) % 5) + 5) % 5 > 1)
          face(u, y0 + 6 + f * 4.6, 2.2, 2.3, col(lights[Math.abs(Math.round(x + z + f)) % 7 ? 0 : 2], k * .7, .55 + night * .65));
      }
    }
    put(x, y1 - 1.9, y1 - 1.55, z, w + .3, d + .3, col(0xa06bff, k, .8 + night * .6));
  };
  const own = [...TOWERS.values()].filter(t => skip.includes(t.id));
  for (const p of parts) {
    if (!p.solid || p.draw === false || p.shape || p.rail || !(p.far || p.slot) || !(p.h >= 2) || !(p.w > 1) || !(p.dz > 1)) continue;
    const dist = Math.hypot(p.x - at.x, p.z - at.z);
    if (dist - Math.max(p.w, p.dz) / 2 > 420) continue;
    if (own.some(t => Math.abs(p.x - t.x) < t.w / 2 && Math.abs(p.z - t.z) < t.d / 2)) continue;
    mass(p.x, p.y, p.y + p.h, p.z, p.w, p.dz, p.c, fade(dist), !p.slab && dist < 300);
  }
  // our own tower rising above and falling away below, so a window on the bridge looks at real walls
  for (const t of own) {
    mass(t.x, t.base, realY - 1, t.z, t.w, t.d, 0x3a3d4c, .1);
    mass(t.x, realY + B.H + 1, t.base + t.h, t.z, t.w, t.d, 0x3a3d4c, .1);
  }
  // cloud floor under the deck, and the older city as a ring of silhouettes standing out of it
  put(at.x, DECK - 92, DECK - 90, at.z, 1100, 1100, col(0x2a2a3a, .72, 1 - night * .5));
  for (let i = 0; i < 90; i++) {
    const a = i / 90 * PI * 2 + r() * .05, R = 360 + r() * 170, x = at.x + Math.cos(a) * R, z = at.z + Math.sin(a) * R;
    mass(x, DECK - 90, DECK - 40 + r() * r() * 150, z, 12 + r() * 26, 12 + r() * 26, 0x2e3140, .66 + r() * .18, i % 3 === 0);
  }
}

// ---------------------------------------------------------------- doors and lifts
// A lift landing on a wall: (x, z) on the wall face, (nx, nz) into the room
export function liftDoors(B, x, z, nx, nz, c = C.cyan) {
  const ax = Math.abs(nx), az = Math.abs(nz), put = (t, y0, y1, len, depth, off, col, o) => box(B, x + az * t + nx * off, y0, y1, z + ax * t + nz * off, ax ? depth : len, az ? depth : len, col, o);
  put(0, 0, 3.3, 3, .08, .05, C.frame);
  for (const s of [-1, 1]) { put(s * .62, 0, 2.75, 1.16, .06, .11, C.steel); put(s * .62, .2, 2.55, .06, .04, .15, C.pale); put(s * 1.42, 0, 3.05, .14, .16, .1, C.brass); }
  put(0, 2.92, 3.08, 2.2, .06, .12, c, { glow: 1.7 });
  put(1.75, 1.05, 1.55, .22, .06, .09, C.frame); put(1.75, 1.22, 1.38, .1, .04, .13, c, { glow: 2 });
}
export function glassDoors(B, x, z, nx, nz, glow = C.warm) {
  const ax = Math.abs(nx), az = Math.abs(nz), put = (t, y0, y1, len, depth, off, col, o) => box(B, x + az * t + nx * off, y0, y1, z + ax * t + nz * off, ax ? depth : len, az ? depth : len, col, o);
  put(0, 0, 3.6, 4.6, .06, .04, C.frame);
  for (const s of [-1, 1]) { put(s * 1.05, .08, 3.2, 1.9, .05, .08, 0x7fa8c0, { glow: .55 }); put(s * .18, 1, 1.9, .07, .1, .14, C.brass); }
  put(0, 0, 3.3, .1, .1, .1, C.brass); put(0, 3.34, 3.46, 4.4, .08, .12, glow, { glow: 1.8 });
}

// ---------------------------------------------------------------- furniture
// A long counter. axis: 'x' or 'z' is the way it runs; face: +1 or -1, the side the public stands on
export function desk(B, x, z, len, axis, face, o = {}) {
  const X = axis === 'x', w = X ? len : .9, d = X ? .9 : len, c = o.c ?? C.wood;
  B.solid(x, z, w, d, 0, 1.08, c); box(B, x, 1.08, 1.16, z, w + .25, d + .25, o.top ?? C.pale);
  for (let t = -len / 2 + .4; t <= len / 2 - .3; t += 1.1) box(B, x + (X ? t : face * .47), .18, .9, z + (X ? face * .47 : t), X ? .12 : .04, X ? .04 : .12, C.brass);
  box(B, x + (X ? 0 : face * .48), .93, .99, z + (X ? face * .48 : 0), X ? len - .2 : .03, X ? .03 : len - .2, o.accent ?? C.warm, { glow: 1.3 });
  for (let t = -len / 2 + 1; t <= len / 2 - 1; t += 2.2) screen(B, x + (X ? t : -face * .1), z + (X ? -face * .1 : t), 1.16, axis, o.screen ?? C.cyan);
}
export function screen(B, x, z, y, axis, c = C.cyan) {
  const X = axis === 'x';
  box(B, x, y, y + .06, z, .3, .22, C.frame); box(B, x, y + .06, y + .22, z, .06, .06, C.frame);
  box(B, x, y + .2, y + .66, z, X ? .72 : .06, X ? .06 : .72, C.frame); box(B, x, y + .24, y + .62, z, X ? .64 : .075, X ? .075 : .64, c, { glow: .75 });
}
export function column(B, x, z, s = .9, c = C.stone) {
  B.solid(x, z, s, s, 0, B.H, c); box(B, x, 0, .3, z, s + .2, s + .2, C.frame); box(B, x, B.H - .35, B.H, z, s + .24, s + .24, C.frame);
  box(B, x, 2.55, 2.68, z, s + .05, s + .05, C.brass, { glow: .6 }); B.foot(x, z, s + .3, s + .3);
}
export function planter(B, x, z, w, d) {
  B.solid(x, z, w, d, 0, .6, C.dark); box(B, x, .6, .66, z, w - .12, d - .12, 0x3a2a20); box(B, x, .42, .48, z, w + .02, d + .02, C.brass);
  const n = Math.max(1, Math.round(Math.max(w, d) / .7));
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n - .5, px = x + (w > d ? t * w : 0), pz = z + (w > d ? 0 : t * d), h = .5 + B.d() * .8;
    box(B, px, .66, .66 + h * .5, pz, .07, .07, 0x3a4a30); B.K.sph(px, .7 + h * .65, pz, .55 + B.d() * .3, .5 + B.d() * .3, .55, B.d() < .3 ? 0x5a4a7a : C.green, { flat: true });
  }
}
export function ropeline(B, x0, z0, x1, z1) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.6));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; box(B, x, 0, .98, z, .09, .09, C.brass); box(B, x, 0, .05, z, .3, .3, C.frame); }
  box(B, (x0 + x1) / 2, .86, .92, (z0 + z1) / 2, Math.abs(x1 - x0) || .05, Math.abs(z1 - z0) || .05, C.red);
  B.col((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) || .2, Math.abs(z1 - z0) || .2, 0, 1);
}
// A seat along x (axis 'x') with its back on the -face side
export function sofa(B, x, z, len, axis, face, c = C.red) {
  const X = axis === 'x', w = X ? len : .85, d = X ? .85 : len;
  B.col(x, z, w, d, 0, .5); box(B, x, .12, .46, z, w, d, c); box(B, x, 0, .12, z, w - .2, d - .2, C.frame);
  box(B, x - (X ? 0 : face * .36), .46, 1.05, z - (X ? face * .36 : 0), X ? len : .16, X ? .16 : len, c);
  for (const s of [-1, 1]) box(B, x + (X ? s * (len / 2 - .08) : 0), .46, .7, z + (X ? 0 : s * (len / 2 - .08)), X ? .16 : .85, X ? .85 : .16, C.frame);
}
// A glass screen wall from (x0,z0) to (x1,z1), axis-aligned: solid to a walker, a frosted band to the eye
export function partition(B, x0, z0, x1, z1, o = {}) {
  const X = Math.abs(x1 - x0) >= Math.abs(z1 - z0), len = X ? Math.abs(x1 - x0) : Math.abs(z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2, H = o.h ?? Math.min(B.H, 3.2);
  B.col(x, z, X ? len : .16, X ? .16 : len, 0, H);
  const rail = (y0, y1, c, q, t = .12) => box(B, x, y0, y1, z, X ? len : t, X ? t : len, c, q);
  rail(0, .16, C.frame); rail(H - .08, H, C.frame); rail(.98, 1.04, C.brass); rail(1.04, 1.62, o.tint ?? C.glass, { glow: .34 }, .04);
  const n = Math.max(1, Math.round(len / 1.5));
  for (let i = 0; i <= n; i++) { const t = -len / 2 + i * len / n; box(B, x + (X ? t : 0), 0, H, z + (X ? 0 : t), .09, .09, C.frame); }
  B.foot(x, z, X ? len : .2, X ? .2 : len);
}
export function fileRow(B, x, z, len, axis, o = {}) {
  const X = axis === 'x', w = X ? len : .9, d = X ? .9 : len, h = o.h ?? 2.3;
  B.solid(x, z, w, d, 0, h, C.frame);
  for (let y = .3; y < h - .2; y += .48) for (const s of [-1, 1]) for (let t = -len / 2 + .25; t < len / 2 - .2; t += .38) {
    const lit = B.d(); if (lit < .12) continue;
    box(B, x + (X ? t : s * .46), y, y + .26 + B.d() * .14, z + (X ? s * .46 : t), X ? .24 : .03, X ? .03 : .24, lit > .93 ? (o.mark ?? C.cyan) : [0x6a6876, 0x8a7a5a, 0x55636f, 0x7a4a4a][Math.floor(B.d() * 4)], lit > .93 ? { glow: 1.4 } : undefined);
  }
  box(B, x, h, h + .06, z, w + .06, d + .06, C.brass);
}
// The walk-through arch and its posts; (x, z) centre, axis of the opening
export function archScanner(B, x, z, axis, c = C.violet) {
  const X = axis === 'x';
  for (const s of [-1, 1]) { const px = x + (X ? s * 1.05 : 0), pz = z + (X ? 0 : s * 1.05); B.solid(px, pz, X ? .3 : .7, X ? .7 : .3, 0, 2.5, C.frame); box(B, px - (X ? s * .16 : 0), .4, 2.2, pz - (X ? 0 : s * .16), X ? .04 : .5, X ? .5 : .04, c, { glow: 1.6 }); }
  box(B, x, 2.5, 2.8, z, X ? 2.4 : .7, X ? .7 : 2.4, C.frame); box(B, x, 2.56, 2.62, z, X ? 1.8 : .72, X ? .72 : 1.8, c, { glow: 2 });
}
export function securityEye(B, x, z, y) { box(B, x, y + .1, y + .5, z, .12, .12, C.frame); B.K.sph(x, y, z, .4, .34, .4, C.frame, { flat: true }); B.K.sph(x, y - .1, z, .18, .14, .18, 0xff4a36, { glow: 2.2 }); }
export function holoTable(B, x, z, r, c = C.cyan) {
  B.K.cyl(x, .45, z, r * .35, r * .5, .9, C.frame, { flat: true, seg: 10 }); B.K.cyl(x, .93, z, r, r, .1, C.dark, { flat: true, seg: 20 }); B.col(x, z, r * 1.7, r * 1.7, 0, 1);
  B.K.tor(x, 1, z, r * .9, .04, c, { glow: 1.8, rx: PI / 2, seg: 32, rs: 4 });
  for (let i = 0; i < 22; i++) { const a = B.d() * PI * 2, q = Math.sqrt(B.d()) * r * .75, h = .1 + B.d() * .5; box(B, x + Math.cos(a) * q, 1, 1 + h, z + Math.sin(a) * q, .12, .12, c, { glow: .9 }); }
}
export function emblem(B, x, z, y, nx, nz, c = C.brass, s = 1) {
  const ry = nx ? PI / 2 : 0;
  B.K.tor(x + nx * .1, y, z + nz * .1, s, .09 * s, c, { flat: true, ry, seg: 28, rs: 6 });
  B.K.tor(x + nx * .12, y, z + nz * .12, s * .55, .05 * s, c, { glow: 1.1, ry, seg: 20, rs: 5 });
  box(B, x + nx * .12, y - s * .85, y + s * .85, z + nz * .12, nx ? .06 : .1 * s, nz ? .06 : .1 * s, c);
}
