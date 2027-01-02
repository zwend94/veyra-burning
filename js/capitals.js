// Large space objects: warships, the carrier, Cinder Dock, relays, the wreck and asteroids.
import { G, THREE, C, Kit, mats, rng, pick, V3 } from './core.js';
import { authorOwnedCapitalArt } from './vehicle-capital-art.js';
import { PLANNED_HULLS, builderName, plannedHull, hullProbe } from './capital-hulls.js';
import { buildDeck } from './capital-deck.js';
import { SOVEREIGN_ART, SOVEREIGN_PALETTE, authorSovereignShell } from './sovereign-carrier-art.js';
import { ATTACK_HULL_ART, ATTACK_ART_PALETTE, authorAttackHull } from './attack-hull-art.js';
import { ATTACK_CAPITAL_DEFS, buildAttackCapitalFitout } from './attack-capital-fitout.js';
import { ATTACK_CORVETTE_DEFS, buildAttackCorvetteFitout } from './attack-corvette-fitout.js';
import { freeBuffer, freeReplaced, holdArrays, indexStaticBatch } from './static-buffers.js';

const TAU = Math.PI * 2, HALF = Math.PI / 2;
const DOM = { a: 0x40404e, b: 0x5a586c, c: 0x2c2c38, t: C.domTrim, g: C.domGlow, win: [0xcdb8ff, 0xf0e8ff, 0xa06bff, 0xcdb8ff, C.window] };
const KIN = { a: C.kinHull, b: 0x978870, c: 0x55463c, t: C.kinTrim, g: C.kinGlow, win: [C.window, C.window, 0xffbe6a, 0xfff1d0] };
const DOCKC = { a: 0x7f776c, b: 0x9a8f7d, c: 0x4a4440, t: C.ember, g: 0xffb45a, win: [C.window, 0xffc27a, 0xbfe9ff] };
const CARGO = [C.rust, C.teal, C.sand, C.cream, C.plum, C.oxblood, C.gold, C.steel, 0x55624a, 0x3f5670];

// ---------------------------------------------------------------- builder
class Ship {
  constructor(seed, split = 0) { this.F = new Kit(); this.A = new Kit(); this.split = split; this.boxes = []; this.subs = []; this.r = rng(seed); this.dens = 1; }
  k(z) { return z < this.split ? this.F : this.A; }
  rand(a, b) { return a + this.r() * (b - a); }
  box(x, y, z, w, h, d, c, o) {
    const z0 = z - d / 2, z1 = z + d / 2, s = this.split;
    if (z0 < s - 0.01 && z1 > s + 0.01 && !(o && (o.rx || o.ry))) {
      this.F.box(x, y, (z0 + s) / 2, w, h, s - z0, c, o); this.A.box(x, y, (s + z1) / 2, w, h, z1 - s, c, o);
    } else this.k(z).box(x, y, z, w, h, d, c, o);
  }
  col(x, y, z, w, h, d) { this.boxes.push({ x0: x - w / 2, y0: y - h / 2, z0: z - d / 2, x1: x + w / 2, y1: y + h / 2, z1: z + d / 2 }); }
  solid(x, y, z, w, h, d, c, o) { this.box(x, y, z, w, h, d, c, o); this.col(x, y, z, w, h, d); }
  cyl(x, y, z, rt, rb, h, c, o) { this.k(z).cyl(x, y, z, rt, rb, h, c, o); }
  zcyl(x, y, z, rFront, rBack, len, c, o = {}) { this.k(z).cyl(x, y, z, rBack, rFront, len, c, { ...o, rx: HALF }); }
  tor(x, y, z, R, r, c, o) { this.k(z).tor(x, y, z, R, r, c, o); }
  taper(x, y, z, w, h, d, tx, tz, c, o) { this.k(z).taper(x, y, z, w, h, d, tx, tz, c, o); }
  wedge(x, y, z, w, h, d, fx, fy, c, o) { this.k(z).wedge(x, y, z, w, h, d, fx, fy, c, o); }
  // Visual-only collar smoothing a width/height step between two hull sections that already abut
  // along z: a frustum from (wFar,hFar) at zFar down to (wNear,hNear) at zNear. No new collision;
  // the step is already covered by the wider section's own box, so this never needs one.
  fairing(x, y, zNear, zFar, wNear, hNear, wFar, hFar, c, o) { this.wedge(x, y, (zNear + zFar) / 2, wFar, hFar, zFar - zNear, wNear / wFar, hNear / hFar, c, o); }
  sph(x, y, z, w, h, d, c, o) { this.k(z).sph(x, y, z, w, h, d, c, o); }
  // square bar between two points
  bar(a, b, t, c, o) {
    const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(); d.normalize();
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), d));
    this.k((a[2] + b[2]) / 2).box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, t, t, len, c, { ...o, rx: e.x, ry: e.y, rz: e.z });
  }
  // surface detail on an axis-aligned face. n: 'x','-x','y','-y','z','-z'; (u,v) = (z,y) for x, (z,x) for y, (x,y) for z
  on(n, at, u, v, du, dv, dd, c, o) {
    const s = n[0] === '-' ? -1 : 1, a = n[n.length - 1], m = at + s * dd / 2;
    if (a === 'x') this.box(m, v, u, dd, dv, du, c, o);
    else if (a === 'y') this.box(v, m, u, dv, dd, du, c, o);
    else this.box(u, v, m, du, dv, dd, c, o);
  }
  greeble(n, at, u0, u1, v0, v1, count, size, depth, cols) {
    const r = this.r;
    for (let i = 0; i < count * this.dens; i++) {
      const long = r() < 0.18, du = Math.min(u1 - u0, size * (long ? 2 + r() * 3 : 0.3 + r() * r() * 1.6)), dv = Math.min(v1 - v0, size * (long ? 0.08 + r() * 0.1 : 0.2 + r() * 0.8));
      const u = this.rand(u0 + du / 2, u1 - du / 2), v = this.rand(v0 + dv / 2, v1 - dv / 2), dd = depth * (0.15 + r() * r()), c = pick(cols, r);
      this.on(n, at, u, v, du, dv, dd, c);
      if (!long && r() < 0.25) this.on(n, at + (n[0] === '-' ? -dd : dd), u, v, du * 0.5, dv * 0.5, dd * 0.6, pick(cols, r));
    }
  }
  windows(n, at, u0, u1, v0, v1, rowGap, colGap, prob, cols, w = 2, h = 1, glow = 1.5) {
    const r = this.r;
    for (let v = v0; v <= v1 + 0.01; v += rowGap) {
      let c = pick(cols, r), run = 0;
      for (let u = u0; u <= u1; u += colGap) {
        if (run <= 0) { run = 2 + Math.floor(r() * 9); c = r() < prob ? pick(cols, r) : null; }
        run--;
        if (c !== null && r() < 0.35 + 0.5 * this.dens) this.on(n, at, u, v, w, h, 0.5, c, { glow: glow * (0.7 + r() * 0.5) });
      }
    }
  }
  mast(x, y, z, h, dir = 1, light = 0xff5a4a, c = 0x6d6d7a) {
    this.cyl(x, y + dir * h / 2, z, h * 0.006 + 0.15, h * 0.012 + 0.3, h, c, { seg: 4 });
    for (let i = 1; i < 4; i++) if (this.r() < 0.75) this.box(x, y + dir * h * (0.3 + i * 0.17), z, h * 0.2 * this.rand(0.3, 1), 0.5, 0.5, c);
    const l = Math.min(1.4, 0.2 + h * 0.035);
    this.box(x, y + dir * (h + l / 2), z, l, l, l, light, { glow: 3 });
  }
  forest(x0, x1, y, z0, z1, n, hMax, dir = 1, light) { for (let i = 0; i < n; i++) this.mast(this.rand(x0, x1), y, this.rand(z0, z1), this.rand(hMax * 0.25, hMax), dir, light); }
  turret(x, y, z, r, P, dir = 1) {
    const s = dir;
    this.cyl(x, y - s * r * 1.1, z, r * 0.95, r * 0.95, r * 0.5, P.c, { seg: 14 });
    this.cyl(x, y - s * r * 0.72, z, r * 0.55, r * 0.7, r * 0.45, P.t, { seg: 10 });
    this.taper(x, y, z, r * 1.45, r * 0.95, r * 1.55, s > 0 ? 0.7 : 1.3, s > 0 ? 0.75 : 1.25, P.b);
    this.box(x, y - s * r * 0.52, z, r * 1.6, r * 0.14, r * 1.7, P.g, { glow: 1.6 });
    for (const sx of [-1, 1]) {
      this.zcyl(x + sx * r * 0.36, y, z - r * 1.45, r * 0.11, r * 0.15, r * 1.5, P.t, { seg: 8 });
      this.zcyl(x + sx * r * 0.36, y, z - r * 2.25, r * 0.17, r * 0.17, r * 0.2, P.c, { seg: 8 });
      this.box(x + sx * r * 0.76, y, z + r * 0.15, r * 0.2, r * 0.5, r * 0.8, P.c);
    }
    this.box(x, y + s * r * 0.55, z + r * 0.2, r * 0.45, r * 0.2, r * 0.45, P.t);
    this.subs.push({ kind: 'turret', name: 'Turret', p: [x, y, z], r, hull: 90 });
  }
  // engine bell opening toward +Z
  nozzle(x, y, z, r, len, P, glow = P.g) {
    const k = this.k(z);
    k.add(lathe([[r * 0.55, 0], [r * 0.82, len * 0.45], [r, len], [r * 0.86, len], [r * 0.7, len * 0.5], [r * 0.4, len * 0.12]], 20), P.c, x, y, z, 1, 1, 1, { rx: HALF });
    for (let i = 0; i < 3; i++) this.tor(x, y, z + len * (0.2 + i * 0.3), r * (0.69 + i * 0.13), r * 0.05, P.t, { seg: 18, rs: 4 });
    this.zcyl(x, y, z + len * 0.42, r * 0.66, r * 0.66, len * 0.06, glow, { glow: 2.4 });
    this.zcyl(x, y, z + len * 0.54, r * 0.3, r * 0.12, len * 0.18, 0xffffff, { glow: 1.6 });
    this.tor(x, y, z + len * 0.72, r * 0.76, r * 0.035, glow, { glow: 1.8, seg: 24, rs: 4 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; this.bar([x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, z], [x + Math.cos(a) * r * 1.03, y + Math.sin(a) * r * 1.03, z + len * 0.92], r * 0.08, P.b); }
  }
  group(kit) { const g = kit.build({ mat: mats.hull, pack: 'color' }); if (g.userData.glow) g.userData.glow.userData.glow = true; return g; }
  out(length, dock = null) {
    let R = 0;
    const groups = [this.F, this.A].map(k => this.group(k));
    for (const g of groups) for (const m of g.children) R = Math.max(R, reach2(m.geometry.attributes.position.array));
    return { fore: groups[0], aft: groups[1], boxes: this.boxes, subs: this.subs, dock, length, r: Math.sqrt(R) };
  }
}

// Largest squared distance from the origin, without boxing a number per vertex.
function reach2(a) { let r = 0; for (let i = 0; i < a.length; i += 3) { const d = a[i] * a[i] + a[i + 1] * a[i + 1] + a[i + 2] * a[i + 2]; if (d > r) r = d; } return r; }

function lathe(pts, seg) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); }

// ---------------------------------------------------------------- dock module (walkable)
// Bay x±45 z -35..35 h26, corridor to z -75 (x±4 h6), room z -75..-115 (x±22 h14). oz = bay centre, fy = floor.
function buildDock(S, fy, oz, P, kind) {
  const r = S.r, I = DOCKC, lamp = kind === 'meridian' ? 0xc4a4ff : 0xffca8a, accent = P.g, extended=kind==='owned-resolute', planned=kind==='owned-deck';
  const deck = 0x5d574f, wall = 0x8d8475, dk = 0x3d3936, pale = 0xb5ab97;
  const solid = (x0, x1, y0, y1, z0, z1, c, o) => S.solid((x0 + x1) / 2, fy + (y0 + y1) / 2, oz + (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c, o);
  const vis = (x, y, z, w, h, d, c, o) => S.box(x, fy + y, oz + z, w, h, d, c, o);
  const glow = (x, y, z, w, h, d, c, g = 1.6) => vis(x, y, z, w, h, d, c, { glow: g });
  // shell
  solid(-48, 48, -3, 0, -38, 35, deck); solid(-48, 48, 26, 29, -38, 35, dk);
  for (const s of [-1, 1]) solid(Math.min(s * 45, s * 48), Math.max(s * 45, s * 48), 0, 26, -38, 35, wall);
  solid(-45, -3, 0, 26, -38, -35, wall); solid(3, 45, 0, 26, -38, -35, wall); solid(-3, 3, 5, 26, -38, -35, wall);
  solid(-7, 7, -3, 0, -72, -38, deck); solid(-7, 7, 6, 9, -72, -38, dk);
  solid(-7, -4, 0, 6, -72, -38, wall); solid(4, 7, 0, 6, -72, -38, wall);
  solid(-25, 25, -3, 0, -118, -72, deck); solid(-25, 25, 14, 17, -118, -72, dk);
  solid(-25, -22, 0, 14, -118, -72, wall); solid(22, 25, 0, 14, -118, -72, wall);
  if(extended||planned){solid(-22,-3,0,14,-118,-115,wall);solid(3,22,0,14,-118,-115,wall);solid(-3,3,5,14,-118,-115,wall);}
  else solid(-22, 22, 0, 14, -118, -115, wall);
  solid(-22, -3, 0, 14, -75, -72, wall); solid(3, 22, 0, 14, -75, -72, wall); solid(-3, 3, 5, 14, -75, -72, wall);
  // door frames, both faces of each doorway wall
  for (const z of [-34.8, -38.2, -71.8, -75.2]) {
    for (const s of [-1, 1]) { vis(s * 3.35, 2.6, z, 0.7, 5.2, 0.4, P.t); glow(s * 3.8, 2.6, z, 0.12, 4.4, 0.42, accent, 1.8); }
    vis(0, 5.45, z, 7.4, 0.9, 0.4, P.t); glow(0, 6.1, z, 5, 0.18, 0.42, accent, 2);
    for (let i = 0; i < 6; i++) vis(-2.75 + i * 1.1, 5.45, z + (z === -34.8 || z === -71.8 ? 0.22 : -0.22), 0.5, 0.7, 0.08, i % 2 ? dk : C.gold);
  }
  // deck plating, guide lane and pads
  const tile = (x0, x1, z0, z1, s) => { for (let x = x0; x < x1 - 1; x += s) for (let z = z0; z < z1 - 1; z += s) vis(x + s / 2, 0.01, z + s / 2, Math.min(s, x1 - x) - 0.25, 0.04, Math.min(s, z1 - z) - 0.25, pick([0x67615a, 0x5f5a53, 0x6d665c, 0x57534e], r)); };
  tile(-45, 45, -35, 35, 7.5); tile(-4, 4, -72, -38, 4); tile(-22, 22, -115, -75, 5.5);
  for (const s of [-1, 1]) { for (let z = -34; z < -6; z += 4) glow(s * 3.6, 0.05, z, 0.22, 0.05, 2.4, C.gold, 1.2); for (let z = -70; z < -39; z += 3) glow(s * 3.55, 0.05, z, 0.18, 0.05, 1.8, lamp, 1.3); }
  const pads = extended?[[0,fy,oz+10],[24,fy,oz+5]]:[[0, fy, oz + 10], [-24, fy, oz + 5], [24, fy, oz + 5]];
  for (const [px, , pz] of pads) {
    const z = pz - oz;
    S.tor(px, fy + 0.05, pz, 8.5, 0.22, C.gold, { rx: HALF, rs: 4, seg: 40 });
    S.tor(px, fy + 0.06, pz, 6, 0.1, accent, { rx: HALF, rs: 4, seg: 40, glow: 1.3 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; glow(px + Math.cos(a) * 9.6, 0.08, z + Math.sin(a) * 9.6, 0.5, 0.12, 0.5, lamp, 2); }
    for (const s of [-1, 1]) vis(px + s * 2.2, 0.06, z, 0.5, 0.04, 6, pale); vis(px, 0.06, z, 4, 0.04, 0.5, pale);
  }
  // bay ribs, wall panels, catwalk detail, ceiling lights
  for (let z = -30; z <= 32; z += 12.4) {
    for (const s of [-1, 1]) {
      solid(Math.min(s * 43.6, s * 45), Math.max(s * 43.6, s * 45), 0, 26, z - 0.7, z + 0.7, pale);
      S.bar([s * 44, fy + 19, oz + z], [s * 37, fy + 25.6, oz + z], 1.1, pale);
      glow(s * 43.45, 9, z, 0.2, 9, 0.35, lamp, 1.5); vis(s * 43.6, 1, z, 0.5, 2, 1.8, C.gold);
    }
    vis(0, 25.4, z, 88, 1.2, 1.2, pale);
  }
  for (let z = -23.8; z < 28; z += 12.4) {
    for (const x of [-26, 0, 26]) { vis(x, 25.8, z, 12, 0.4, 4, dk); glow(x, 25.55, z, 10, 0.15, 2.6, 0xfff0d8, 1.25); }
    for (const s of [-1, 1]) {
      vis(s * 44.7, 4, z, 0.5, 6.5, 9, 0x6c655b); vis(s * 44.6, 12.5, z, 0.7, 0.8, 11, dk); vis(s * 44.4, 14.6, z, 0.4, 0.4, 11, C.gold);
      glow(s * 44.75, 18.5, z, 0.3, 3.4, 8, 0x1d3346, 1); for (let i = -3; i <= 3; i++) glow(s * 44.55, 17.6 + r() * 2, z + i * 1.1, 0.12, 0.3, 0.7, pick(I.win, r), 1.6);
      for (let i = 0; i < 7; i++) vis(s * 44.5, 1.5 + r() * 9, z + (r() - 0.5) * 9, 0.6, 0.4 + r(), 0.6 + r() * 2, pick([dk, pale, C.steel, P.t], r));
    }
  }
  for (const y of [21.5, 23]) for (const s of [-1, 1]) S.zcyl(s * 44, fy + y, oz, 0.45, 0.45, 70, y > 22 ? C.rust : C.steel, { seg: 8 });
  // back wall: control gallery over the door
  vis(0, 14, -34.4, 34, 8, 1.2, dk); glow(0, 14.4, -33.7, 31, 5, 0.2, 0x2a4a60, 1);
  for (let x = -15; x <= 15; x += 3) vis(x, 14.4, -33.55, 0.35, 5.2, 0.25, pale);
  for (let i = 0; i < 40; i++) glow(-15 + r() * 30, 12.4 + r() * 1.6, -33.55, 0.6, 0.25, 0.1, pick(I.win, r), 1.8);
  vis(0, 9.6, -34, 36, 0.8, 2, pale); glow(0, 19, -34, 33, 0.35, 1, lamp, 1.6);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { vis(s * (24 + i * 7), 12, -34.6, 5, 19, 0.5, 0x6f675c); glow(s * (24 + i * 7), 22, -34.3, 3.4, 0.4, 0.2, lamp, 1.5); } glow(s * 40, 6, -34.6, 0.4, 9, 0.3, accent, 1.7); }
  // mouth: frame, field emitters
  for (const s of [-1, 1]) {
    solid(Math.min(s * 45, s * 50), Math.max(s * 45, s * 50), -4, 30, 35, 38, P.b);
    glow(s * 45.4, 13, 35.4, 0.5, 26, 0.5, accent, 2.4);
    for (let y = 2; y < 26; y += 4) glow(s * 47.5, y, 38.2, 1.6, 0.8, 0.4, y % 8 < 4 ? 0xffd36a : lamp, 2);
  }
  solid(-45, 45, 26, 31, 35, 38, P.b); solid(-45, 45, -4, 0, 35, 38, P.b);
  glow(0, 26.3, 35.4, 90, 0.5, 0.5, accent, 2.4); glow(0, -0.15, 35.4, 90, 0.3, 0.5, accent, 2);
  for (let x = -40; x <= 40; x += 8) vis(x, 28.5, 38.3, 5, 2, 0.6, P.c);
  // cargo stacks in bay corners (clear of the pads and the door lane)
  const crate = (x, z, w, h, d, y = 0) => {
    const c = pick(CARGO, r);
    solid(x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, c);
    for (const s of [-1, 1]) { vis(x + s * (w / 2 - 0.15), y + h / 2, z, 0.34, h + 0.06, d + 0.08, dk); vis(x, y + h / 2 + s * (h / 2 - 0.12), z, w + 0.08, 0.26, d + 0.08, dk); }
    glow(x, y + h * 0.6, z + d / 2 + 0.06, 0.7, 0.25, 0.04, lamp, 1.4);
  };
  for (const s of [-1, 1]) {
    for (const [x, z] of [[39, -29], [33, -30], [39, -22], [40, 20], [40, 27], [34, 28], [16, -30]]) {
      crate(s * x, z, 4.5, 3, 4.5); if (r() < 0.6) crate(s * x, z, 3.2, 2.4, 3.2, 3);
    }
    // service arm and fuel drums
    solid(s * 41 - 1.5, s * 41 + 1.5, 0, 3, -10, -6, P.t); S.bar([s * 41, fy + 3, oz - 8], [s * 37, fy + 11, oz - 8], 1, C.gold); S.bar([s * 37, fy + 11, oz - 8], [s * 31, fy + 9, oz - 5], 0.7, C.gold);
    for (let i = 0; i < 4; i++) { S.cyl(s * 42.3, fy + 1.3, oz - 2 + i * 2.6, 1.1, 1.1, 2.6, i % 2 ? C.teal : C.rust, { seg: 10 }); }
    solid(s * 42.3 - 1.2, s * 42.3 + 1.2, 0, 2.6, -3.2, 7, dk);
  }
  // corridor ribs and lights
  for (let z = -68; z <= -42; z += 6.5) {
    for (const s of [-1, 1]) { vis(s * 3.85, 3, z, 0.3, 6, 0.8, pale); glow(s * 3.88, 2.4, z + 3.2, 0.14, 0.18, 4, lamp, 1.6); vis(s * 3.9, 1, z + 3.2, 0.2, 1.4, 4.6, 0x645d54); }
    vis(0, 5.75, z, 8, 0.5, 0.8, pale); glow(0, 5.9, z + 3.2, 1.8, 0.16, 2.8, 0xfff0d8, 1);
  }
  for (const s of [-1, 1]) for (const y of [4.6, 5.3]) S.zcyl(s * 3.6, fy + y, oz - 55, 0.18, 0.18, 33, y > 5 ? C.rust : C.steel, { seg: 6 });
  // room shell detail
  for (let z = -110; z <= -80; z += 7.5) {
    for (const s of [-1, 1]) { solid(Math.min(s * 21.2, s * 22), Math.max(s * 21.2, s * 22), 0, 14, z - 0.4, z + 0.4, pale); glow(s * 21.1, 8, z, 0.16, 6, 0.25, lamp, 1.6); }
    vis(0, 13.6, z, 44, 0.8, 0.8, pale);
  }
  for (const x of [-13, 13]) for (const z of [-106, -84]) { vis(x, 13.85, z, 9, 0.3, 6, dk); glow(x, 13.65, z, 7.4, 0.1, 4.6, 0xfff0d8, 0.95); }
  for (const s of [-1, 1]) for (let z = -106.2; z <= -83; z += 7.5) {
    vis(s * 21.85, 10, z, 0.3, 4, 5.4, dk); glow(s * 21.65, 10, z, 0.1, 3.4, 4.8, 0x17364a, 1);
    for (let i = 0; i < 12; i++) glow(s * 21.55, 8.6 + r() * 2.8, z - 2.2 + r() * 4.4, 0.05, 0.14, 0.3 + r(), pick([0x59d8ff, accent, C.gold], r), 1.6);
  }
  const console_ = (x, z, w, d) => {
    solid(x - w / 2, x + w / 2, 0, 1.1, z - d / 2, z + d / 2, dk); vis(x, 1.16, z, w * 0.96, 0.12, d * 0.96, pale);
    for (let i = 0; i < 16; i++) glow(x + (r() - 0.5) * w * 0.8, 1.24, z + (r() - 0.5) * d * 0.8, 0.3, 0.05, 0.22, pick([0x59d8ff, accent, C.gold, 0x7dff9a], r), 1.8);
    glow(x, 0.6, z + d / 2 + 0.03, w * 0.7, 0.08, 0.04, accent, 1.5);
  };
  const figures = (x, z, c) => { S.cyl(x, fy + 0.45, oz + z, 0.45, 0.3, 0.9, dk, { seg: 8 }); S.cyl(x, fy + 0.95, oz + z, 0.55, 0.55, 0.15, c, { seg: 10 }); };
  const shelf = (x, z, w, d, cols) => {
    solid(x - w / 2, x + w / 2, 0, 4.5, z - d / 2, z + d / 2, dk);
    for (let y = 1; y < 5; y += 1.3) { vis(x, y, z, w + 0.3, 0.15, d + 0.3, pale); for (let u = -0.4; u <= 0.41; u += 0.16) vis(x + (w > d ? u * w : 0), y + 0.45, z + (w > d ? 0 : u * d), Math.min(w, 1.3) * 1.05, 0.5 + r() * 0.3, Math.min(d, 1.3) * 1.05, pick(cols, r)); }
  };
  const spots = {}, spot = (n, x, z, yaw) => { spots[n] = [x, fy, oz + z, yaw]; };
  if(!extended&&!planned){
  for (const x of [-15, -5, 5, 15]) console_(x, -112.6, 7, 2.2);
  glow(0, 8, -114.8, 30, 7, 0.3, 0x132c40, 1);
  for (let i = 0; i < 60; i++) glow((r() - 0.5) * 28, 5.2 + r() * 5.6, -114.6, 0.3 + r() * 2.4, 0.14, 0.08, pick([0x59d8ff, accent, C.gold], r), 1.5);
  }
  if (kind === 'meridian') {
    // the reactor
    solid(-6, 6, 0, 0.45, -101, -89, P.b); solid(-4.5, 4.5, 0.45, 1.6, -99.5, -90.5, P.c);
    S.cyl(0, fy + 7.3, oz - 95, 1.9, 1.9, 11.4, 0xa878ff, { seg: 16, glow: 1.8 });
    for (let y = 2.4; y < 13; y += 1.9) S.tor(0, fy + y, oz - 95, 3.1, 0.3, y % 3.8 < 2 ? P.t : P.b, { rx: HALF, rs: 6, seg: 28 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; S.cyl(Math.cos(a) * 3.6, fy + 7.3, oz - 95 + Math.sin(a) * 3.6, 0.28, 0.28, 11.4, P.c, { seg: 6 }); glow(Math.cos(a) * 4.6, 1.65, -95 + Math.sin(a) * 4.6, 0.6, 0.15, 0.6, accent, 2.5); }
    S.col(0, fy + 7.3, oz - 95, 7.6, 11.4, 7.6);
    S.cyl(0, fy + 13.4, oz - 95, 5, 3.5, 1.2, P.c, { seg: 16 });
    for (const s of [-1, 1]) for (const z of [-108, -82]) { console_(s * 15, z, 4, 2); S.bar([s * 15, fy + 0.13, oz + z], [s * 4, fy + 0.13, oz - 95 + Math.sign(z + 95) * 4], 0.22, P.c); }
    spot('reactor', 0, -95, 0); spot('reactorCharge', 0, -87.5, 0); spot('guardAct1Apprentice', 9, -80, 0);
    [[-12, 26], [12, 26], [-33, -6], [33, -6], [-9, -28], [9, -28], [0, -56], [-13, -88], [13, -88], [0, -108]].forEach(([x, z], i) => spot('guard' + (i + 1), x, z, z < -75 ? Math.atan2(-x, -95 - z) : 0));
  } else if (kind === 'patience') {
    // briefing table with a hologram of the city, quartermaster counter, bunks
    solid(-5, 5, 0, 1, -100, -92, C.rust); vis(0, 1.06, -96, 9.2, 0.12, 7.2, dk);
    for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 7.6, z = (r() - 0.5) * 5.8, h = 0.15 + r() * r() * 1.5; glow(x, 1.12 + h / 2, -96 + z, 0.3, h, 0.3, pick([0x59d8ff, 0x59d8ff, C.kinGlow], r), 1.2); }
    S.tor(0, fy + 3.4, oz - 96, 3, 0.1, C.kinGlow, { rx: HALF, rs: 4, glow: 2 }); vis(0, 13, -96, 8, 1.2, 6, dk);
    solid(11, 13, 0, 1.15, -92, -82, C.rust); vis(12, 1.22, -87, 2.4, 0.14, 10.4, pale);
    for (const z of [-104, -92, -84]) shelf(20, z, 2, 6, CARGO);
    for (const z of [-106, -98, -90]) for (const y of [0, 2]) { solid(-22, -18, y + 0.5, y + 0.9, z - 1.6, z + 1.6, dk); vis(-20, y + 1.02, z, 3.6, 0.24, 2.8, pick([C.teal, C.oxblood, C.sand], r)); vis(-21.3, y + 1.3, z, 0.8, 0.3, 2.2, C.cream); }
    for (const s of [-1, 1]) for (const x of [-3, 0, 3]) figures(x, -96 + s * 6.2, C.kinTrim);
    spot('varro', 0, -104, 0); spot('deke', -12, -84, HALF); spot('quartermaster', 16, -87, -HALF); spot('brief', 0, -86, Math.PI); spot('guardAct1Examiner', -12, -20, 0); spot('briefAct1MalekRelay', -7, -86, 0); spot('briefAct1MalekProjection', 0, -96, 0);
  } else if (extended) {
    // Resolute's genuine extra deck: first room is a working hangar office,
    // followed by a walkable crew passage and a separate forward bridge.
    // All furniture and hull collision use the existing native builder.
    console_(-13,-95,5,2.4);console_(14,-91,5,2.4);
    for(const z of [-106,-82])shelf(-20,z,2.2,5,[C.steel,C.teal,P.a,C.sand]);
    solid(15,21,0,.75,-108,-102,P.c);vis(18,.9,-105,5.8,.28,5.8,P.b);
    spot('briefCapitalHangar',-9.2,-95,Math.PI/2);
    solid(-7,7,-3,0,-150,-118,deck);solid(-7,7,6,9,-150,-118,dk);
    solid(-7,-4,0,6,-150,-118,wall);solid(4,7,0,6,-150,-118,wall);
    solid(-26,26,-3,0,-216,-150,deck);solid(-26,26,14,17,-216,-150,dk);
    solid(-26,-23,0,14,-216,-150,wall);solid(23,26,0,14,-216,-150,wall);
    solid(-23,23,0,14,-216,-213,wall);solid(-23,-3,0,14,-150,-147,wall);solid(3,23,0,14,-150,-147,wall);solid(-3,3,5,14,-150,-147,wall);
    tile(-4,4,-150,-118,4);tile(-23,23,-213,-150,6.5);
    for(const z of [-114.8,-118.2,-146.8,-150.2]){
      for(const x of [-3.5,3.5]){vis(x,2.6,z,.7,5.2,.4,P.t);glow(x,2.6,z,.12,4.3,.44,accent,1.6);}
      vis(0,5.5,z,7.4,.8,.4,P.t);glow(0,5.95,z,5,.16,.4,accent,1.5);
    }
    for(let z=-145;z<=-122;z+=6){vis(0,5.7,z,7.6,.5,.7,pale);glow(0,5.82,z+2,2,.12,3.5,lamp,1.3);for(const x of [-3.5,3.5])glow(x,.06,z,.2,.04,3.4,accent,1.2);}
    // The forward bridge is a distinct destination, with actual side seating,
    // bunks, observation panels and route consoles, leaving an axial aisle.
    for(const x of [-19,19])for(const z of [-165,-184]){solid(x-2,x+2,0,.68,z-3,z+3,P.c);vis(x,.82,z,3.8,.28,5.8,P.b);vis(x+Math.sign(x)*1.7,1.45,z,.5,1.1,5.8,P.t);}
    for(const x of [-20,20]){solid(x-2,x+2,0,.72,-209,-201,P.a);vis(x,.88,-205,3.8,.28,7.8,C.teal);vis(x,1.03,-207.8,3.6,.14,1.7,C.cream);}
    for(const z of [-160,-177,-198]){vis(0,13.7,z,44,.6,1.1,pale);for(const x of [-13,13]){vis(x,13.86,z,7,.24,4,dk);glow(x,13.66,z,5.8,.14,3.1,lamp,1.15);}}
    for(const x of [-16,16]){console_(x,-193,7,2.6);console_(x,-207,7,2.6);}
    glow(0,7,-212.8,38,5.5,.2,0x193749,1.15);
    for(let x=-17;x<=17;x+=4){vis(x,7,-212.65,.25,5.6,.3,P.t);glow(x,6.3,-212.45,1.5,.16,.14,accent,1.5);}
    for(const x of [-22.5,22.5])for(const z of [-158,-174,-189,-207]){vis(x,7,z,.35,4,7,dk);glow(x-Math.sign(x)*.26,7,z,.1,3.1,6.1,0x183c50,1.05);}
    for(const z of [-160,-175,-190,-205])glow(0,.04,z,1.8,.04,8,accent,1.2);
    spot('briefCapitalNav',10.2,-193,-Math.PI/2);
    // The existing private-rest interaction uses a clear point beside the actual left bunk.
    spot('briefCapitalBunk',-16.8,-202.5,Math.PI/2);
  } else if (planned) {
    // Furnished by capital-deck.js, which chains its rooms behind this one.
  } else if (kind === 'owned-sentinel') {
    // A compact owner-operated corvette: open bridge, communal seats,
    // bunk alcove and a maintenance bench. Keep the axial corridor clear.
    console_(-13,-95,5,2.4); console_(14,-96,5,2.4);
    for (const z of [-103,-89]) {
      solid(-21,-17,0,.72,z-2,z+2,C.steel);
      vis(-19,.88,z,3.8,.28,3.8,C.teal);
      vis(-20.35,1.07,z,1,.14,3.3,C.cream);
    }
    solid(15,21,0,1.15,-88,-82,P.b); vis(18,1.22,-85,5.8,.14,5.8,P.t);
    solid(8,13,0,.75,-108,-104,P.c); vis(10.5,.9,-106,4.8,.28,3.8,C.sand);
    glow(0,.045,-92,2,.03,28,accent,1.1);
    spot('briefCapitalHangar',-9.2,-95,Math.PI/2);
    spot('briefCapitalNav',10.2,-96,-Math.PI/2);spot('briefCapitalBunk',-18,-98,Math.PI/2);
    // Shared hangar/fleet interaction is mounted by capital-facility.js.
    // No named cast or duplicate NPC mission IDs are registered here.
  } else if (kind === 'owned-wayfarer') {
    // Passenger and scientific charter lounge on twin-habitat vessel.
    console_(-13,-95,5,2.4); console_(14,-96,5,2.4);
    for(const x of [-18,18])for(const z of [-105,-86]){
      solid(x-2,x+2,0,.62,z-3,z+3,P.b);
      vis(x,.78,z,3.9,.3,5.9,P.a);vis(x+(x<0?-1.7:1.7),1.32,z,.4,1.1,5.6,P.t);
    }
    for(const x of [-7,7]){
      solid(x-2,x+2,0,.76,-108,-104,P.c);
      vis(x,.86,-106,4.5,.2,4.5,P.b);
    }
    glow(0,.045,-92,1.5,.03,29,accent,1.3);
    spot('briefCapitalHangar',-9.2,-95,Math.PI/2);
    spot('briefCapitalNav',10.2,-96,-Math.PI/2);spot('briefCapitalBunk',-18,-98,Math.PI/2);
  } else if (kind === 'owned-bastion') {
    // Industrial service room with repair benches and real cargo clearance.
    console_(-13,-95,5,2.4);console_(14,-96,5,2.4);
    for(const z of [-106,-87]){
      shelf(-20,z,3,5,[C.rust,C.steel,C.sand,P.a]);
      solid(16,21,0,1.1,z-2.8,z+2.8,P.c);vis(18.5,1.2,z,5.1,.19,5.9,P.t);
      glow(18.5,1.32,z,.45,.12,4.8,accent,1.6);
    }
    for(const x of [-7,7])vis(x,.045,-96,.18,.05,22,C.gold);
    spot('briefCapitalHangar',-9.2,-95,Math.PI/2);
    spot('briefCapitalNav',10.2,-96,-Math.PI/2);spot('briefCapitalBunk',-18,-98,Math.PI/2);
  } else if (kind === 'tender' || kind === 'lighter') {
    // Plain working cargo room: tanks, bench and stripped-out control panels,
    // with the central lane clear from the hangar to the blast doors.
    const salvage = kind === 'lighter';
    for (const x of [-16, 16]) for (const z of [-103, -85]) {
      solid(x - 3, x + 3, 0, 2.4, z - 4, z + 4, salvage ? C.steel : P.b);
      vis(x, 2.85, z, 5, .9, 7, salvage ? 0x5b4638 : P.a);
      glow(x + (x < 0 ? 3.03 : -3.03), 1.8, z, .16, .6, 4, salvage ? 0xc77d43 : accent);
    }
    if (salvage) solid(-4, -1, 0, 1.1, -106, -104.5, P.t);
    else solid(-10, -5, 0, 1.1, -94, -92.4, P.b);
    vis(0, 0.04, -93, 3, .025, 27, 0x8e9d89);
  } else {
    // station: bar, trader stall, workshop bench, a corner booth
    solid(-17, -15, 0, 1.15, -108, -88, C.plum); vis(-16, 1.22, -98, 2.6, 0.14, 20.4, C.gold); glow(-14.95, 0.3, -98, 0.08, 0.14, 19, 0xff7ab0, 2);
    shelf(-21, -98, 1.6, 18, [C.teal, C.gold, C.oxblood, C.ember, 0x6fb3a0]);
    for (let z = -106; z <= -90; z += 4) { figures(-13.4, z, C.oxblood); S.cyl(-16, fy + 1.6, oz + z, 0.16, 0.22, 0.6, pick([0x59d8ff, C.gold, 0xff7ab0], r), { seg: 8, glow: 1.4 }); }
    solid(12, 14, 0, 1.15, -90, -82, C.teal); vis(13, 1.22, -86, 2.4, 0.14, 8.4, pale); shelf(20.5, -86, 1.6, 9, CARGO);
    for (let i = 0; i < 9; i++) vis(12.4 + r() * 1.2, 1.5, -89 + i * 0.8, 0.5, 0.4 + r() * 0.3, 0.5, pick(CARGO, r));
    for (let x = 9; x <= 20; x += 1.4) vis(x, 5.5, -86, 1.2, 0.25, 10, x % 2.8 < 1.4 ? C.ember : C.cream);
    solid(12, 20, 0, 1, -110, -107, C.steel); for (let i = 0; i < 14; i++) vis(12.5 + r() * 7, 1.25, -109.5 + r() * 2, 0.3 + r(), 0.2 + r() * 0.5, 0.3 + r() * 0.6, pick([C.steel, C.rust, C.gold, dk], r));
    S.tor(17, fy + 7, oz - 110, 2.4, 0.45, C.rust, { rs: 6, seg: 24 });
    solid(-4, 4, 0, 0.9, -114, -111.4, C.sand); for (const x of [-2.5, 0, 2.5]) figures(x, -110, C.teal);
    spot('hob', 16, -104, 0); spot('trader', 16, -86, -HALF); spot('bar', -19, -94, HALF); spot('contact', 6, -109, 0);
    glow(-21.7, 6.5, -98, 0.2, 1.4, 12, 0xff7ab0, 1.8);
  }
  // exterior cladding
  for (const s of [-1, 1]) {
    S.greeble(s < 0 ? '-x' : 'x', s * 48, oz - 36, oz + 33, fy - 2, fy + 28, 90, 8, 2.2, [P.a, P.b, P.c]);
    S.windows(s < 0 ? '-x' : 'x', s * 50.2, oz - 32, oz + 30, fy + 6, fy + 20, 7, 3.2, 0.55, P.win, 1.6, 0.9);
    S.greeble(s < 0 ? '-x' : 'x', s * 25, oz - 116, oz - 74, fy - 2, fy + 16, 40, 6, 1.6, [P.a, P.b, P.c]);
    S.windows(s < 0 ? '-x' : 'x', s * 26.7, oz - 112, oz - 78, fy + 5, fy + 10, 5, 3, 0.6, P.win, 1.4, 0.8);
    S.zcyl(s * 38, fy - 5, oz - 4, 3, 3, 66, P.c, { seg: 10 }); S.zcyl(s * 9, fy + 1, oz - 55, 2, 2, 34, P.t, { seg: 8 });
  }
  S.greeble('y', fy + 29, oz - 37, oz + 34, -46, 46, 110, 9, 2.6, [P.a, P.b, P.c]);
  S.greeble('-y', fy - 3, oz - 37, oz + 34, -46, 46, 110, 9, 2.4, [P.a, P.b, P.c]);
  S.greeble('y', fy + 17, oz - 117, oz - 73, -24, 24, 45, 7, 2, [P.a, P.b, P.c]);
  S.greeble('-y', fy - 3, oz - 117, oz - 73, -24, 24, 45, 7, 2, [P.a, P.b, P.c]);
  if(!extended&&!planned)S.windows('-z', oz - 118, -20, 20, fy + 4, fy + 10, 3, 2.8, 0.6, P.win, 1.4, 0.8);
  S.forest(-40, 40, fy - 5, oz - 30, oz + 25, 8, 16, -1);
  const nodes = [[0, 26], [-13, 22], [13, 22], [-34, -12], [34, -12], [-12, -8], [12, -8], [-10, -26], [10, -26], [0, -28], [0, -45], [0, -56], [0, -68], [0, -80], [-9, -84], [9, -84], [-9, -95], [9, -95], [-9, -105], [9, -105], [0, -106]].map(([x, z]) => [x, z + oz]);
  if(extended)for(const [x,z] of [[0,-112],[0,-125],[0,-137],[0,-145],[0,-154],[-9,-160],[9,-160],[0,-176],[-9,-186],[9,-186],[10,-193],[0,-203]])nodes.push([x,z+oz]);
  return {
    mouth: [0, fy + 13, oz + 35], pads, floorY: fy, nodes, spots, out: [0, 0, 1],
    bounds: { x0: -45, y0: fy, z0: oz - (extended?213:115), x1: 45, y1: fy + 26, z1: oz + 35 },
    ...(extended?{areas:[[-45,45,-35,35,26],[-4,4,-72,-35,6],[-22,22,-115,-72,14],[-4,4,-150,-115,6],[-23,23,-213,-150,14]].map(([x0,x1,z0,z1,h])=>({x0,x1,z0:z0+oz,z1:z1+oz,y0:fy,y1:fy+h})),lamps:[[0,4,-132],[-13,10,-164],[13,10,-178],[-13,10,-201],[13,10,-201]].map(([x,y,z])=>[x,fy+y,z+oz,accent])}:{}),
  };
}

// ---------------------------------------------------------------- Iron Meridian
function dreadnought() {
  const S = new Ship(101, 40), P = DOM, r = S.r, both = [-1, 1], tone = [P.a, P.b, P.c, P.a];
  S.dens = 0.12;
  const side = s => (s < 0 ? '-x' : 'x');
  // keel slab
  S.solid(0, 0, -15, 56, 120, 1110, P.a);
  for (let z = -545; z < 520; z += 46) for (const s of both) {
    S.box(s * 29.5, 0, z, 4, 124, 7, P.b); S.box(s * 31.7, 38, z, 0.5, 26, 1.2, P.g, { glow: 1.8 });
  }
  for (const s of both) {
    S.greeble(side(s), s * 28, -555, 535, 18, 60, 260, 16, 3.5, tone);
    S.greeble(side(s), s * 28, -555, 535, -60, -36, 130, 14, 3, tone);
    S.windows(side(s), s * 31.6, -540, 525, 24, 52, 9, 7.5, 0.45, P.win, 2.6, 1.3);
    S.windows(side(s), s * 31.2, -530, 510, -54, -40, 9, 8.5, 0.4, P.win, 2.4, 1.2);
    S.box(s * 32, 56, -15, 1, 1.6, 1100, P.g, { glow: 2.2 }); S.box(s * 32, -58, -15, 1, 1.2, 1100, P.g, { glow: 1.6 });
    // armour pods
    S.solid(s * 46, -10, 20, 36, 50, 920, P.c);
    for (let z = -420; z < 470; z += 98) { S.wedge(s * 62, -10, z, 8, 44, 86, 0.6, 0.7, P.b); S.box(s * 66.4, -10, z + 40, 1, 30, 1.6, P.g, { glow: 2 }); }
    S.wedge(s * 46, -10, -470, 36, 50, 60, 0.2, 0.35, P.c);
    S.greeble('y', 15, -435, 475, s * 46 - 17, s * 46 + 17, 170, 13, 3, tone);
    S.greeble('-y', -35, -435, 475, s * 46 - 17, s * 46 + 17, 90, 15, 3, tone);
    S.windows(side(s), s * 66, -425, 470, -26, 6, 8, 5.5, 0.4, P.win, 2.2, 1.1);
    S.zcyl(s * 34, 21, 20, 3.4, 3.4, 900, P.t, { seg: 8 }); S.zcyl(s * 33, -44, 20, 4.5, 4.5, 880, P.b, { seg: 8 });
  }
  S.greeble('y', 60, -550, 290, -26, 26, 190, 13, 5, tone); S.greeble('-y', -60, -550, 535, -26, 26, 130, 15, 4, tone);
  S.windows('y', 60, -540, 280, -22, 22, 22, 6, 0.3, P.win, 2, 0.8);
  // neck and hammerhead prow
  S.solid(0, 0, -600, 84, 96, 60, P.c);
  for (let z = -622; z < -575; z += 11) S.box(0, 0, z, 92, 104, 4, P.b);
  S.solid(0, 0, -690, 140, 70, 120, P.a);
  for (const s of both) {
    S.solid(s * 108, 0, -690, 76, 70, 96, P.a);
    S.wedge(s * 108, 0, -747, 76, 70, 18, 0.85, 0.55, P.b);
    S.taper(s * 158, 0, -690, 24, 56, 110, 0.55, 0.75, P.c);
    S.box(s * 150, 0, -690, 4, 76, 70, P.t); S.box(s * 171, 0, -690, 1, 30, 4, P.g, { glow: 2.4 });
    S.greeble('y', 35, -735, -645, s * 108 - 36, s * 108 + 36, 60, 11, 3.5, tone); S.greeble('-y', -35, -735, -645, s * 108 - 36, s * 108 + 36, 50, 11, 3.5, tone);
    S.windows(side(s), s * 169.5, -725, -655, -12, 14, 6, 5, 0.55, P.win, 2.2, 1.1);
    S.windows('-z', -756, s * 108 - 28, s * 108 + 28, -10, 10, 5, 5, 0.55, P.win, 2.4, 1.2);
    S.windows('z', -642, s * 108 - 34, s * 108 + 34, -26, 26, 7, 5, 0.45, P.win);
    S.forest(Math.min(s * 130, s * 165), Math.max(s * 130, s * 165), s > 0 ? 28 : 28, -715, -665, 7, 55);
    S.forest(Math.min(s * 60, s * 160), Math.max(s * 60, s * 160), -28, -715, -650, 6, 40, -1);
    S.box(s * 108, 17, -756.5, 56, 2.5, 1, P.g, { glow: 2.4 }); S.box(s * 108, -17, -756.5, 56, 2.5, 1, P.g, { glow: 2.4 });
  }
  S.wedge(0, 0, -765, 140, 70, 30, 0.45, 0.35, P.c);
  S.wedge(0, 0, -790, 18, 10, 45, 0.1, 0.1, P.t);
  S.box(0, 0, -781, 40, 4, 2, 0xd8c4ff, { glow: 3 });
  S.greeble('y', 35, -748, -632, -66, 66, 70, 14, 6, tone); S.greeble('-y', -35, -748, -632, -66, 66, 60, 14, 5, tone);
  S.box(0, 48, -672, 56, 26, 44, P.b); S.box(0, 66, -668, 34, 10, 28, P.c); S.col(0, 48, -672, 56, 26, 44);
  S.windows('-z', -694, -24, 24, 42, 56, 5, 3.6, 0.8, P.win, 1.8, 1); S.windows('-z', -682, -14, 14, 65, 69, 4, 3, 0.9, P.win, 1.6, 1);
  S.forest(-24, 24, 71, -680, -656, 9, 46);
  // the halo
  const R = 260, z = -250;
  for (const dz of [-17, 17]) S.tor(0, 0, z + dz, R, 7, P.b, { seg: 80, rs: 6 });
  S.tor(0, 0, z, R, 13, P.c, { seg: 80, rs: 6 });
  S.tor(0, 0, z, R - 34, 3, P.t, { seg: 80, rs: 4 });
  for (const dz of [-24.5, 24.5]) S.tor(0, 0, z + dz, R, 1.3, P.g, { seg: 80, rs: 4, glow: 2.4 });
  S.tor(0, 0, z, R - 14, 1.4, P.g, { seg: 80, rs: 4, glow: 2 });
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * TAU, cx = Math.cos(a), cy = Math.sin(a), o = { rz: a };
    const put = (rad, dz, w, h, d, c, opt) => S.k(z + dz).box(cx * rad, cy * rad, z + dz, w, h, d, c, opt || o);
    put(R, 0, 27, 14 + r() * 8, 42, pick(tone, r));
    put(R + 14 + r() * 4, (r() - 0.5) * 30, 6 + r() * 8, 4 + r() * 9, 3 + r() * 12, pick(tone, r));
    if (i % 3 === 0) { put(R - 17, 0, 40, 2.5, 3, P.t); put(R + 6, 0, 24, 7, 52, P.b); }
    for (const dz of [-24, 24]) for (let j = -1; j <= 1; j++) if (r() < 0.55) put(R + j * 6, dz * 1.02, 1.2, 2.4, 0.8, pick(P.win, r), { rz: a, glow: 1.7 });
    if (i % 7 === 3 && i % 14 !== 0) { const h = 14 + r() * 26; S.bar([cx * (R + 15), cy * (R + 15), z], [cx * (R + 15 + h), cy * (R + 15 + h), z], 1.4, 0x6d6d7a); put(R + 16 + h, 0, 2, 2, 2, 0xff5a4a, { rz: a, glow: 3 }); }
  }
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; S.col(Math.cos(a) * R, Math.sin(a) * R, z, 36, 36, 48); }
  for (const [dx, dy, from] of [[0, 1, 60], [0, -1, 60], [1, 0, 64], [-1, 0, 64]]) {
    const len = R - from, m = from + len / 2;
    for (const o of [-9, 9]) S.bar([dx * from + dy * o, dy * from + dx * o, z], [dx * R + dy * o, dy * R + dx * o, z], 7, P.a);
    for (let t = from + 10; t < R - 20; t += 24) { S.bar([dx * t - dy * 9, dy * t - dx * 9, z], [dx * (t + 24) + dy * 9, dy * (t + 24) + dx * 9, z], 2.5, P.t); S.box(dx * t, dy * t, z, dx ? 3 : 26, dy ? 3 : 26, 10, P.c); }
    S.bar([dx * from, dy * from, z - 6], [dx * R, dy * R, z - 6], 1, P.g, { glow: 2 });
    S.col(dx * m, dy * m, z, dx ? len : 26, dy ? len : 26, 14);
  }
  // generators on the halo
  ['Halo generator I', 'Halo generator II', 'Halo generator III', 'Halo generator IV'].forEach((name, i) => {
    const a = Math.PI / 4 + i * HALF, cx = Math.cos(a), cy = Math.sin(a), at = d => [cx * d, cy * d, z], o = { rz: a };
    const k = S.k(z), put = (d, w, h, dp, c, dz = 0, opt = o) => k.box(cx * d, cy * d, z + dz, w, h, dp, c, opt);
    put(R + 16, 14, 44, 54, P.b); put(R + 26, 10, 30, 40, P.c);
    k.sph(cx * (R + 46), cy * (R + 46), z, 30, 30, 30, 0xb98cff, { glow: 2.4 });
    for (const dz of [-14, 0, 14]) S.tor(cx * (R + 46), cy * (R + 46), z + dz, dz ? 15 : 21, 1.6, P.t, { seg: 28, rs: 6 });
    for (const s of [-1, 1]) {
      S.bar([...at(R + 20).slice(0, 2), z + s * 25], [...at(R + 46).slice(0, 2), z + s * 22], 4, P.b);
      S.bar([...at(R + 46).slice(0, 2), z + s * 22], [...at(R + 66).slice(0, 2), z + s * 6], 3, P.t);
      put(R + 66, 3, 3, 3, 0xe6d8ff, s * 6, { rz: a, glow: 3 });
    }
    S.subs.push({ kind: 'gen', name, p: [cx * (R + 46), cy * (R + 46), z], r: 26, hull: 260 });
  });
  // bridge tower
  S.solid(0, 78, 210, 46, 36, 110, P.b); S.solid(0, 108, 222, 34, 24, 70, P.a);
  S.taper(0, 138, 228, 24, 36, 46, 0.6, 0.6, P.c); S.box(0, 150, 222, 60, 7, 24, P.b); S.col(0, 138, 228, 24, 36, 46);
  for (const s of both) { S.greeble(side(s), s * 23, 160, 262, 62, 94, 40, 9, 2.5, tone); S.windows(side(s), s * 25.2, 165, 258, 66, 92, 5, 3.6, 0.6, P.win, 1.6, 0.9); S.windows(side(s), s * 17, 192, 252, 100, 116, 5, 3.6, 0.6, P.win, 1.6, 0.9); S.windows(side(s), s * 30, 214, 232, 149, 152, 3, 3, 1, P.win, 2, 1); }
  S.windows('-z', 155, -20, 20, 66, 92, 5, 3.4, 0.6, P.win, 1.8, 1); S.windows('-z', 187, -14, 14, 100, 116, 5, 3.4, 0.7, P.win, 1.8, 1);
  S.windows('-z', 210, -26, 26, 149, 152, 3, 3, 0.95, [0xf0e8ff], 2, 1.4);
  S.forest(-28, 28, 155, 214, 232, 12, 70);
  // reactor spine
  const cy = 112, cz = 40;
  S.zcyl(0, cy, cz, 17, 17, 110, 0xa97cff, { seg: 16, glow: 2 });
  for (let dz = -52; dz <= 52; dz += 13) S.tor(0, cy, cz + dz, 23 + (dz % 26 ? 0 : 5), 3, dz % 26 ? P.t : P.b, { seg: 36, rs: 7 });
  for (const s of both) {
    S.zcyl(0, cy, cz + s * 64, s < 0 ? 12 : 26, s < 0 ? 26 : 12, 20, P.c, { seg: 14 }); S.box(0, 84, cz + s * 66, 22, 48, 12, P.a);
    for (const dz of [-39, 0, 39]) { S.bar([s * 26, 60, cz + dz], [s * 30, cy - 4, cz + dz], 5, P.b); S.box(s * 27, 62, cz + dz, 8, 4, 14, P.t); }
    S.zcyl(s * 20, 65, cz, 4, 4, 150, P.t, { seg: 8 });
  }
  S.zcyl(0, 68, cz, 6, 6, 120, P.c, { seg: 10 });
  S.subs.push({ kind: 'core', name: 'Reactor spine', p: [0, cy, cz], r: 45, hull: 2600 });
  // cathedral fins
  const fin = (bx, by, roll, hMax) => {
    const c = Math.cos(roll), s = Math.sin(roll), at = (h, x = 0) => [bx - s * h + c * x, by + c * h + s * x], o = { rz: roll };
    const put = (x, h, zz, w, hh, d, col, opt) => { const [px, py] = at(h, x); S.k(zz).box(px, py, zz, w, hh, d, col, opt || o); };
    for (let i = 0; i < 11; i++) {
      const zz = 292 + i * 24, h = hMax * (0.32 + 0.68 * Math.pow(i / 10, 1.3)) - (i % 2) * 14;
      put(0, h / 2, zz, 8, h, 8, P.b);
      { const [px, py] = at(h + 12); S.taper(px, py, zz, 8, 24, 8, 0.05, 0.05, P.t, o); }
      put(0, h + 26, zz, 1.6, 2.6, 1.6, P.g, { rz: roll, glow: 3 });
      for (const sx of [-1, 1]) { put(sx * 6, h * 0.2, zz, 4, h * 0.4, 7, P.c); put(sx * 4.2, h * 0.62, zz, 1, h * 0.4, 1.6, P.g, { rz: roll, glow: 1.6 }); }
      if (i < 10) {
        const hw = h * 0.72, d = 17;
        put(0, hw / 2, zz + 12, 3, hw, d, P.a); put(0, hw + 3, zz + 12, 5, 6, d, P.b);
        for (const zo of [-5, 5]) { const [px, py] = at(hw + 12); S.bar([at(hw)[0], at(hw)[1], zz + 12 + zo * 1.8], [px, py, zz + 12], 2, P.t); }
        for (const sx of [-1, 1]) for (let q = 14; q < hw - 8; q += 9) for (const zo of [-3.4, 3.4]) if (r() < 0.35) put(sx * 1.8, q, zz + 12 + zo, 0.5, 6, 2.2, pick(P.win, r), { rz: roll, glow: 1.4 });
      }
    }
    for (const [z0, z1, h] of [[288, 372, hMax * 0.34], [372, 456, hMax * 0.5], [456, 536, hMax * 0.74]]) {
      const a = at(0, -5), b = at(0, 5), d = at(h, -5), e = at(h, 5), xs = [a[0], b[0], d[0], e[0]], ys = [a[1], b[1], d[1], e[1]];
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      if (Math.abs(s) < 0.1) S.col((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
      else for (let j = 0; j < 2; j++) { const [px, py] = at(h * (0.25 + 0.45 * j)); S.col(px, py, (z0 + z1) / 2, h * 0.35, h * 0.35, z1 - z0); }
    }
  };
  fin(0, 58, 0, 200); fin(-30, 24, 0.95, 165); fin(30, 24, -0.95, 165);
  // engine cathedral
  S.solid(0, 0, 585, 150, 112, 100, P.c); S.solid(0, 0, 652, 170, 96, 36, P.b);
  S.wedge(0, 0, 520, 150, 112, 30, 0.45, 1, P.a);
  for (const s of both) {
    S.greeble(side(s), s * 75, 537, 633, -52, 52, 70, 15, 6, tone);
    S.windows(side(s), s * 77, 542, 628, -36, 36, 8, 5, 0.4, P.win);
    S.greeble('y', s * 56, 537, 633, -72, 72, 70, 16, 6, tone); if (s < 0) S.greeble('-y', -56, 537, 633, -72, 72, 60, 16, 6, tone);
    for (const x of [-60, -20, 20, 60]) { S.zcyl(x, s * 58, 588, 6, 6, 96, P.t, { seg: 8 }); S.box(x, s * 58, 630, 16, 14, 8, P.a); }
    S.nozzle(s * 42, 0, 670, 34, 80, P);
    for (const t of both) S.nozzle(s * 74, t * 34, 670, 13, 45, P);
    S.nozzle(0, s * 37, 670, 12, 40, P);
    S.box(s * 86, 0, 652, 2, 60, 6, P.g, { glow: 2.2 });
  }
  S.forest(-70, 70, 55, 545, 630, 14, 60);
  S.forest(-25, 25, 60, -540, -300, 16, 38); S.forest(-25, 25, 60, -100, -40, 8, 46); S.forest(-25, 25, -60, -500, 200, 16, 40, -1);
  // running lights
  for (const [x, y, zz, c] of [[-172, 29, -690, 0xff4040], [172, 29, -690, 0x50ff80], [0, 267, -250, 0xffffff], [0, -267, -250, 0xffffff], [-65, 16, 475, 0xff4040], [65, 16, 475, 0x50ff80], [0, 262, 532, 0xffffff]]) S.box(x, y, zz, 4, 4, 4, c, { glow: 3.5 });
  // turrets
  for (const s of both) for (const t of both) S.turret(s * 100, t * 52, -690, 14, P, t);
  S.turret(0, 78, -440, 14, P); S.turret(0, 78, -130, 14, P); S.turret(0, -78, -420, 14, P, -1); S.turret(0, -78, 60, 14, P, -1);
  S.turret(-50, 33, 130, 14, P); S.turret(50, 33, 130, 14, P);
  // dock and its hangers
  const dock = buildDock(S, -130, 350, P, 'meridian');
  for (const s of both) for (const zz of [256, 330, 372]) {
    const bot = zz < 300 ? -113 : -101, x = zz < 300 ? 16 : 20;
    S.solid(s * x, (bot - 60) / 2, zz, 9, -60 - bot, 14, P.b);
    S.bar([s * 30, -48, zz - 24], [s * (x + 2), bot, zz], 5, P.t); S.box(s * (x + 5), (bot - 60) / 2, zz, 1, -62 - bot, 3, P.g, { glow: 2 });
  }
  return S.out(1562, dock);
}

// ---------------------------------------------------------------- frigate: twin-tined fork
function frigate() {
  const S = new Ship(202, 30), P = DOM, r = S.r, tone = [P.a, P.b, P.c], side = s => (s < 0 ? '-x' : 'x');
  S.dens = 0.3;
  for (const s of [-1, 1]) {
    const x = s * 40;
    S.solid(x, 0, -63, 24, 30, 136, P.a); S.wedge(x, 0, -156, 24, 30, 50, 0.2, 0.3, P.b);
    S.col(x, 0, -156, 18, 20, 50);
    S.box(x, 17, -80, 12, 5, 150, P.b); S.box(x, -17, -80, 10, 5, 140, P.c);
    S.greeble(side(s), x + s * 12, -130, 0, -13, 13, 110, 7, 2.2, tone); S.greeble(side(-s), x - s * 12, -130, 0, -13, 13, 80, 7, 1.8, tone);
    S.greeble('y', 15, -130, 4, x - 11, x + 11, 70, 7, 2, tone); S.greeble('-y', -15, -130, 4, x - 11, x + 11, 60, 7, 2, tone);
    S.windows(side(s), x + s * 14.2, -125, -2, -7, 8, 5, 3.6, 0.45, P.win, 1.6, 0.8); S.windows(side(-s), x - s * 13.8, -125, -2, -4, 5, 4.5, 3.6, 0.4, P.win, 1.4, 0.7);
    for (let z = -120; z < 0; z += 17) S.box(x - s * 12.6, 0, z, 1, 20, 2, P.g, { glow: 2 });
    S.box(x + s * 14.6, 10, -70, 0.6, 1, 120, P.g, { glow: 2.2 });
    for (let i = 0; i < 6; i++) S.mast(x + s * (i % 2 ? 6 : -4), 18, -130 + i * 8, 10 + r() * 16);
    S.box(x, 0, -183, 3, 3, 3, s < 0 ? 0xff4040 : 0x50ff80, { glow: 3.5 });
    // shoulder vanes
    S.bar([s * 52, 0, 40], [s * 82, -14, 92], 6, P.c); S.box(s * 84, -16, 112, 4, 22, 64, P.b); S.box(s * 86.3, -16, 112, 0.6, 2, 58, P.g, { glow: 2.2 }); S.mast(s * 84, -5, 126, 26);
  }
  S.solid(0, 0, 25, 104, 36, 50, P.c);
  S.greeble('y', 18, 2, 48, -50, 50, 80, 9, 3, tone); S.greeble('-y', -18, 2, 48, -50, 50, 60, 9, 3, tone);
  S.windows('-z', 0, -22, 22, -12, 12, 4.5, 3.4, 0.55, P.win, 1.6, 0.8);
  S.box(0, 0, -1, 40, 2.4, 1.5, P.g, { glow: 2.6 });
  for (const x of [-18, -9, 0, 9, 18]) S.bar([x, 8, 0], [x * 0.6, 8, -18], 1.6, P.t);
  S.solid(0, 0, 95, 62, 50, 90, P.a); S.solid(0, 0, 152, 76, 42, 24, P.b);
  for (let z = 58; z < 140; z += 13) S.box(0, 0, z, 66, 54, 3, P.c);
  for (const s of [-1, 1]) {
    S.greeble(side(s), s * 31, 52, 138, -23, 23, 80, 9, 3.5, tone); S.windows(side(s), s * 33.8, 56, 136, -16, 16, 5, 3.6, 0.5, P.win, 1.6, 0.8);
    S.zcyl(s * 34, -12, 92, 6, 6, 92, P.t, { seg: 10 }); S.zcyl(s * 34, 12, 100, 3.5, 3.5, 80, P.c, { seg: 8 });
  }
  S.greeble('y', 25, 52, 138, -29, 29, 60, 9, 3.5, tone); S.greeble('-y', -25, 52, 138, -29, 29, 60, 9, 3.5, tone);
  for (const x of [-22, 0, 22]) S.nozzle(x, 0, 164, x ? 11 : 13, 24, P);
  S.box(0, 34, 104, 18, 18, 30, P.b); S.box(0, 33, 88.6, 14, 3, 1, 0xf0e8ff, { glow: 2 }); S.col(0, 34, 104, 18, 18, 30);
  S.windows('-z', 89, -6, 6, 37, 41, 3, 2.4, 0.9, P.win, 1.4, 0.8);
  for (let i = 0; i < 6; i++) { const z = 122 + i * 6.5, h = 26 + i * 6; S.box(0, 25 + h / 2, z, 2.5, h, 2.5, P.b); S.taper(0, 29 + h, z, 2.5, 8, 2.5, 0.1, 0.1, P.t); if (i < 5) { S.box(0, 25 + h * 0.35, z + 3.2, 1, h * 0.7, 4, P.a); S.box(0, 25 + h * 0.3, z + 3.2, 1.5, h * 0.3, 1.2, P.g, { glow: 1.8 }); } }
  S.col(0, 45, 138, 4, 40, 36);
  S.forest(-24, 24, -27, 55, 135, 10, 20, -1); S.forest(-44, 44, 19, 36, 48, 6, 18);
  // exposed core in a claw cradle
  S.cyl(0, 22, 30, 17, 22, 8, P.b, { seg: 12 });
  S.sph(0, 50, 30, 36, 36, 36, 0xa877ff, { glow: 1.8 });
  S.tor(0, 50, 30, 23, 2, P.t, { rx: HALF, seg: 32, rs: 6 }); S.tor(0, 50, 30, 21, 1.5, P.b, { seg: 32, rs: 6 });
  for (let i = 0; i < 4; i++) { const a = i * HALF + HALF / 2, x = Math.cos(a), z = Math.sin(a); S.bar([x * 18, 24, 30 + z * 18], [x * 25, 48, 30 + z * 25], 4, P.c); S.bar([x * 25, 48, 30 + z * 25], [x * 13, 68, 30 + z * 13], 3, P.t); }
  S.subs.push({ kind: 'core', name: 'Core', p: [0, 50, 30], r: 26, hull: 900 });
  for (const s of [-1, 1]) S.turret(s * 40, 33, -78, 10, P);
  S.turret(0, 42, 70, 10, P); S.turret(0, -41, 80, 10, P, -1);
  return S.out(368);
}

// ---------------------------------------------------------------- Long Patience: converted hauler
function carrier() {
  const S = new Ship(303, 20), P = KIN, r = S.r, tone = [P.a, P.b, P.c, P.a], side = s => (s < 0 ? '-x' : 'x');
  S.dens = 0.7;
  // spine truss
  for (const x of [-18, 18]) for (const y of [-18, 18]) S.box(x, y, 0, 5, 5, 500, P.c);
  for (let z = -250; z <= 250; z += 25) {
    for (const s of [-1, 1]) { S.box(s * 18, 0, z, 3, 36, 3, P.b); S.box(0, s * 18, z, 36, 3, 3, P.b); if (z < 250) { S.bar([s * 18, -18, z], [s * 18, 18, z + 25], 2, P.t); S.bar([-18, s * 18, z], [18, s * 18, z + 25], 2, P.b); } }
    S.box(19.5, 19.5, z, 1.6, 1.6, 1.6, C.kinGlow, { glow: 3 }); S.box(-19.5, 19.5, z, 1.6, 1.6, 1.6, C.kinGlow, { glow: 3 });
  }
  for (const [x, y, rr, c] of [[-7, -6, 5, C.rust], [8, -4, 7, C.steel], [0, 10, 4, C.teal]]) S.zcyl(x, y, 0, rr, rr, 496, c, { seg: 10 });
  S.col(0, 0, 0, 41, 41, 500);
  // cargo: mismatched containers in clusters
  const box = (x, y, z, w, h, d) => {
    const c = pick(CARGO, r), s = x < 0 ? -1 : 1;
    S.box(x, y, z, w, h, d, c);
    for (let q = -d / 2 + 3; q < d / 2 - 1; q += 5) { S.box(x + s * w / 2, y, z + q, 0.7, h * 0.9, 1.4, c); S.box(x, y + h / 2, z + q, w * 0.9, 0.7, 1.4, c); }
    for (const e of [-1, 1]) S.box(x, y, z + e * (d / 2 - 0.6), w + 1, h + 1, 1.2, 0x39332f);
    if (r() < 0.45) S.box(x + s * (w / 2 + 0.3), y + h * 0.2, z + (r() - 0.5) * d * 0.5, 0.5, h * 0.22, d * 0.22, pick([C.cream, C.gold, 0x2a2a30], r));
    if (r() < 0.7) S.box(x + s * (w / 2 + 0.5), y - h * 0.3, z, 0.6, 0.9, 2.2, C.kinGlow, { glow: 2 });
  };
  for (const [z0, z1] of [[-205, -118], [-105, -18], [-6, 80], [95, 180], [190, 243]]) {
    for (const s of [-1, 1]) {
      let top = 0, out = 0;
      for (let cx = 0; cx < 3; cx++) for (let cy = 0; cy < 3; cy++) {
        if (r() < 0.14 + cx * 0.16 + (cy === 2 ? 0.2 : 0)) continue;
        const d = (z1 - z0) * (r() < 0.3 ? 0.55 : 0.94), x = 31 + cx * 18, y = -11 + cy * 19;
        box(s * x, y, (z0 + z1) / 2 + (r() - 0.5) * (z1 - z0 - d), 17, 17.5, d);
        top = Math.max(top, y + 9); out = Math.max(out, x + 9);
      }
      if (out) S.col(s * (20 + out) / 2, (top - 20) / 2, (z0 + z1) / 2, out - 20, top + 20, z1 - z0);
    }
    let n = 0;
    for (let cx = -1; cx <= 1; cx++) if (r() < 0.6) { box(cx * 17 || 0.1, 31, (z0 + z1) / 2, 16, 17, (z1 - z0) * 0.9); n++; if (r() < 0.3) box(cx * 17 || 0.1, 49, (z0 + z1) / 2, 14, 15, (z1 - z0) * 0.5); }
    if (n) S.col(0, 34, (z0 + z1) / 2, 50, 24, (z1 - z0) * 0.9);
  }
  for (const z of [-112, -12, 87, 185]) { S.box(0, 0, z, 118, 5, 7, P.t); S.box(0, 22, z, 5, 46, 6, P.b); for (const s of [-1, 1]) { S.box(s * 60, 0, z, 4, 8, 4, C.kinGlow, { glow: 2.5 }); S.bar([s * 56, 0, z], [0, 46, z], 2, P.c); } }
  // bulbous habitat: stacked drums
  const prof = [[-352, 16], [-340, 40], [-322, 60], [-300, 72], [-272, 72], [-252, 58], [-238, 36], [-228, 24]];
  for (let i = 0; i < prof.length - 1; i++) {
    const [z0, a] = prof[i], [z1, b] = prof[i + 1], zz = (z0 + z1) / 2, rr = (a + b) / 2;
    S.zcyl(0, 0, zz, a, b, z1 - z0, i % 2 ? P.a : P.b, { seg: 16 });
    S.tor(0, 0, z1, b + 0.6, 1.8, i % 3 ? P.c : P.t, { seg: 16, rs: 6 });
    const n = Math.round(rr * 1.3);
    for (let q = 0; q < n; q++) for (let row = 0.2; row < 0.9; row += 3.6 / (z1 - z0)) {
      const an = q / n * TAU, rad = a + (b - a) * row + 0.1;
      if (Math.sin(q * 0.4 + i * 2 + row * 5) > -0.35 && r() < 0.72) S.k(zz).box(Math.cos(an) * rad, Math.sin(an) * rad, z0 + (z1 - z0) * row, 0.9, 1.8, 1.4, pick(P.win, r), { rz: an, glow: 1.6 });
    }
    for (let q = 0; q < 26; q++) { const an = r() * TAU; S.k(zz).box(Math.cos(an) * rr, Math.sin(an) * rr, z0 + r() * (z1 - z0), 1.5 + r() * 4, 3 + r() * 9, 3 + r() * 8, pick(tone, r), { rz: an }); }
  }
  S.zcyl(0, 0, -356, 8, 16, 8, C.kinGlow, { glow: 1.8 });
  S.col(0, 0, -286, 104, 104, 88); S.col(0, 0, -286, 138, 56, 56); S.col(0, 0, -286, 56, 138, 56);
  S.box(0, 0, -232, 30, 30, 36, P.c); S.col(0, 0, -238, 40, 40, 24);
  S.box(34, 72, -268, 30, 16, 30, P.t); S.box(34, 74, -283.5, 24, 5, 1, 0xfff1d0, { glow: 1.6 }); S.bar([20, 50, -268], [34, 66, -268], 9, P.c);
  S.col(34, 72, -268, 30, 16, 30); S.forest(24, 44, 80, -280, -258, 8, 34, 1, C.kinGlow);
  S.tor(0, 0, -286, 92, 4, P.c, { seg: 48, rs: 8 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; S.bar([Math.cos(a) * 68, Math.sin(a) * 68, -286], [Math.cos(a) * 92, Math.sin(a) * 92, -286], 4, P.b); S.box(Math.cos(a) * 92, Math.sin(a) * 92, -286, 12, 12, 16, P.t, { rz: a }); S.box(Math.cos(a) * 99, Math.sin(a) * 99, -286, 2.5, 2.5, 2.5, C.kinGlow, { glow: 3 }); }
  // engine section and four huge engines
  S.solid(0, 44, 268, 142, 132, 40, P.c);
  S.greeble('-z', 248, -70, 70, -20, 108, 90, 12, 5, tone);
  S.windows('-z', 245, -62, 62, 66, 98, 7, 5, 0.45, P.win);
  for (const s of [-1, 1]) { S.greeble(side(s), s * 71, 250, 286, -20, 108, 50, 10, 4, tone); S.windows(side(s), s * 73, 254, 284, 0, 90, 9, 4.5, 0.4, P.win); }
  S.greeble('y', 110, 250, 286, -68, 68, 40, 11, 4, tone);
  S.col(0, 44, 318, 150, 140, 56);
  for (const x of [-40, 40]) for (const y of [6, 82]) {
    S.zcyl(x, y, 296, 29, 33, 22, P.a, { seg: 18 }); S.tor(x, y, 292, 32, 3, P.t, { seg: 28, rs: 6 });
    S.nozzle(x, y, 306, 36, 50, P, 0xffa53d);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; S.zcyl(x + Math.cos(a) * 32, y + Math.sin(a) * 32, 292, 2.4, 2.4, 40, i % 2 ? C.rust : C.steel, { seg: 6 }); }
  }
  S.forest(-60, 60, 110, 250, 286, 12, 40, 1, C.kinGlow); S.forest(-14, 14, 20, -215, -130, 10, 70, 1, C.kinGlow);
  for (const [x, y, z, c] of [[-102, 0, -286, 0xff4040], [102, 0, -286, 0x50ff80], [-76, 112, 270, 0xff4040], [76, 112, 270, 0x50ff80]]) S.box(x, y, z, 4, 4, 4, c, { glow: 3.5 });
  // turrets on pedestals
  S.turret(0, 88, -300, 12, P); S.turret(0, -88, -288, 12, P, -1);
  for (const s of [-1, 1]) { S.bar([s * 20, 0, -112], [s * 98, 0, -112], 8, P.b); S.turret(s * 100, 16, -112, 12, P); }
  for (const z of [87, 185]) { S.box(0, 63, z, 9, 40, 9, P.b); S.turret(0, 96, z, 12, P); }
  // dock slung beneath
  const dock = buildDock(S, -80, 30, P, 'patience');
  for (const s of [-1, 1]) for (const z of [-60, -12, 46]) {
    const bot = z < -45 ? -63 : -51;
    S.solid(s * 14, (bot - 20) / 2, z, 6, -20 - bot, 8, P.b); S.bar([s * 20, -18, z - 20], [s * 16, bot, z], 3, P.t);
  }
  return S.out(725, dock);
}

// ---------------------------------------------------------------- Cinder Dock
function station() {
  const S = new Ship(404, 0), P = { a: 0x8d7f6d, b: 0xa8997f, c: 0x4f4742, t: C.kinTrim, g: C.kinGlow, win: [C.window, C.window, 0xbfe9ff, 0xff9d6a] };
  const r = S.r, tone = [P.a, P.b, P.c, P.a, C.rust];
  const winRing = (T, y, rad, n, rows, gap) => { for (let q = 0; q < n; q++) for (let j = 0; j < rows; j++) if (Math.sin(q * 0.7 + j * 3 + y) > -0.3 && r() < 0.75) { const a = q / n * TAU; T.k(Math.sin(a)).box(Math.cos(a) * rad, y + j * gap, Math.sin(a) * rad, 0.8, 1.2, 1.8, pick(P.win, r), { ry: -a, glow: 1.6 }); } };
  const drum = (y0, y1, r0, r1, c) => {
    const h = y1 - y0;
    for (const s of [0, 1]) (s ? S.A : S.F).add(new THREE.CylinderGeometry(r1, r0, h, 12, 1, false, s ? -HALF : HALF, Math.PI), c, 0, (y0 + y1) / 2, 0, 1, 1, 1);
    const R = Math.max(r0, r1);
    S.tor(0, y1, 0.01, r1 + 0.5, 2, P.c, { rx: HALF, seg: 24, rs: 6 });
    for (let q = 0; q < R * 1.4; q++) { const a = r() * TAU, t = r(), rad = r0 + (r1 - r0) * t; S.k(Math.sin(a)).box(Math.cos(a) * rad, y0 + t * h, Math.sin(a) * rad, 2 + r() * 5, 2 + r() * 8, 3 + r() * 9, pick(tone, r), { ry: -a }); }
    if (Math.abs(r0 - r1) < 3 && h > 12) winRing(S, y0 + 5, R + 0.3, Math.round(R * 1.8), Math.floor((h - 8) / 6), 6);
  };
  // spindle
  drum(-104, -86, 16, 34, P.c); drum(-86, -30, 34, 34, P.a); drum(-30, -6, 48, 48, P.b); drum(-6, 14, 30, 24, P.c);
  drum(14, 66, 24, 24, P.a); drum(66, 82, 24, 56, P.c); drum(82, 130, 56, 56, P.b); drum(130, 152, 56, 30, P.a); drum(152, 196, 22, 22, P.a); drum(196, 212, 30, 8, P.t);
  for (const [y, h, w] of [[-58, 56, 60], [-18, 24, 84], [40, 76, 42], [106, 48, 98], [174, 80, 36]]) S.col(0, y, 0, w, h, w);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; S.cyl(Math.cos(a) * 30, 40, Math.sin(a) * 30, 3, 3, 92, i % 2 ? C.rust : C.steel, { seg: 8 }); S.bar([Math.cos(a) * 26, 214, Math.sin(a) * 26], [Math.cos(a) * 54, 132, Math.sin(a) * 54], 2, P.c); }
  S.forest(-20, 20, 210, -20, 20, 16, 80, 1, C.kinGlow); S.forest(-44, 44, 150, -44, -30, 8, 36, 1); S.forest(-44, 44, 150, 30, 44, 8, 36, 1);
  S.tor(0, -18, 0.01, 52, 1.4, C.kinGlow, { rx: HALF, seg: 48, rs: 5, glow: 2 }); S.tor(0, 106, 0.01, 57.5, 1, C.kinGlow, { rx: HALF, seg: 48, rs: 4, glow: 1.6 });
  // docking arms
  for (const [dx, dz, len] of [[-1, 0, 235], [1, 0, 235], [0, -1, 260]]) {
    const at = (d, o, y) => [dx * d - dz * o, y, dz * d + dx * o], bx = (d, o, y, l, h, w, c, opt) => { const p = at(d, o, y); S.box(p[0], p[1], p[2], dx ? l : w, h, dx ? w : l, c, opt); };
    for (const o of [-9, 9]) for (const y of [-26, -10]) S.bar(at(40, o, y), at(len, o, y), 3.4, P.c);
    for (let d = 50; d < len; d += 20) for (const o of [-9, 9]) { S.bar(at(d, o, -26), at(d + 20 > len ? len : d + 20, o, -10), 1.8, P.b); bx(d, 0, o > 0 ? -10 : -26, 2.5, 2.5, 18, P.b); }
    S.bar(at(44, 0, -18), at(len, 0, -18), 9, P.a);
    const c = at((46 + len) / 2, 0, -18); S.col(c[0], c[1], c[2], dx ? len - 46 : 22, 20, dx ? 22 : len - 46);
    for (let d = 90; d <= len - 10; d += 62) {
      bx(d, 0, -18, 26, 24, 30, P.b); bx(d, 0, -4, 16, 6, 18, P.t);
      for (const o of [-1, 1]) { bx(d, o * 22, -18, 6, 6, 16, P.c); bx(d, o * 31, -18, 18, 12, 4, P.a); bx(d, o * 33.3, -18, 12, 1.2, 0.8, C.kinGlow, { glow: 2 }); }
      for (let q = -10; q <= 10; q += 3.4) if (r() < 0.8) bx(d + q, 15.2, -15, 1.6, 1.2, 0.5, pick(P.win, r), { glow: 1.6 });
      for (let q = -10; q <= 10; q += 3.4) if (r() < 0.8) bx(d + q, -15.2, -21, 1.6, 1.2, 0.5, pick(P.win, r), { glow: 1.6 });
      for (let j = 0; j < 3; j++) bx(d - 30 + j * 9, 0, -34, 8, 11, 14, pick(CARGO, r));
      const p = at(d, 0, -1); S.mast(p[0], p[1], p[2], 14 + r() * 18, 1, C.kinGlow);
    }
    const e = at(len + 5, 0, -18); S.box(e[0], e[1], e[2], dx ? 10 : 32, 30, dx ? 32 : 10, P.t); S.col(e[0], e[1], e[2], dx ? 10 : 32, 30, dx ? 32 : 10);
    const l = at(len + 11, 0, -18); S.box(l[0], l[1], l[2], 4, 4, 4, dx < 0 ? 0xff4040 : dx > 0 ? 0x50ff80 : 0xffffff, { glow: 3.5 });
  }
  // solar / radiator vanes astern of the hub top
  for (const s of [-1, 1]) {
    S.bar([0, 172, 0], [s * 125, 172, 0], 4, P.c);
    for (let i = 0; i < 5; i++) { const x = s * (38 + i * 20); S.box(x, 172, 0, 17, 0.8, 70, 0x27405a); for (let q = -30; q <= 30; q += 10) S.box(x, 172.6, q, 16, 0.3, 0.6, P.b); S.box(x, 172, 36, 17, 1, 1.5, C.kinGlow, { glow: 1.6 }); }
    S.col(s * 80, 172, 0, 100, 3, 70);
  }
  // neck to the dock
  S.cyl(0, -117.5, 0.01, 16, 16, 27, P.a, { seg: 10 }); S.col(0, -117.5, 0, 28, 27, 28);
  for (const s of [-1, 1]) for (const z of [-30, 30]) { S.bar([s * 26, -84, z * 0.5], [s * 34, -130, z], 5, P.b); S.box(s * 34, -130, z, 10, 3, 10, P.t); }
  const dock = buildDock(S, -160, 20, P, 'cinder');
  // turning ring
  const T = new Ship(405, 0), R = 215, y = 40;
  for (const dy of [-12, 12]) T.tor(0, y + dy, 0, R, 6, P.b, { rx: HALF, seg: 96, rs: 8 });
  T.tor(0, y, 0, R, 11, P.a, { rx: HALF, seg: 96, rs: 10 });
  for (const rr of [R - 15, R + 15]) T.tor(0, y + (rr > R ? 0 : 6), 0, rr, 0.9, C.kinGlow, { rx: HALF, seg: 96, rs: 4, glow: 1.8 });
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * TAU, o = { ry: -a }, put = (rad, dy, w, h, d, c, opt = o) => T.k(Math.sin(a)).box(Math.cos(a) * rad, y + dy, Math.sin(a) * rad, w, h, d, c, opt);
    const hab = i % 6;
    if (hab < 4) {
      put(R, 0, 26 + (hab % 2) * 5, 20 + r() * 8, 17.6, hab === 1 ? C.rust : hab === 2 ? P.a : P.b);
      for (const s of [-1, 1]) for (let j = -1; j <= 1; j++) for (let q = -0.03; q < 0.035; q += 0.015) if (r() < 0.45) { const an = a + q; T.k(0).box(Math.cos(an) * (R + s * (13.4 + (hab % 2) * 2.5)), y + j * 5, Math.sin(an) * (R + s * (13.4 + (hab % 2) * 2.5)), 0.6, 1.5, 2, pick(P.win, r), { ry: -an, glow: 1.6 }); }
    } else { put(R, 0, 20, 15, 10, P.c); }
    put(R + (r() - 0.5) * 22, 14 + r() * 3, 3 + r() * 9, 2 + r() * 6, 3 + r() * 9, pick(tone, r));
    put(R + (r() - 0.5) * 22, -14 - r() * 3, 3 + r() * 9, 2 + r() * 6, 3 + r() * 9, pick(tone, r));
    if (i % 9 === 4) { T.mast(Math.cos(a) * (R + 8), y + 15, Math.sin(a) * (R + 8), 16 + r() * 22, 1, C.kinGlow); }
    if (i % 6 === 0) put(R + 19, 0, 3, 3, 3, i % 12 ? 0xffffff : 0xff4040, { ry: -a, glow: 3 });
  }
  for (let i = 0; i < 4; i++) {
    const a = i * HALF + HALF / 2, c = Math.cos(a), s = Math.sin(a), p = (d, dy, o = 0) => [c * d - s * o, y + dy, s * d + c * o];
    T.bar(p(26, 0), p(R - 8, 0), 10, P.a);
    for (const o of [-10, 10]) { T.bar(p(26, -9, o), p(R - 8, -9, o), 3, P.c); T.bar(p(26, 9, o), p(R - 8, 9, o), 3, P.c); }
    for (let d = 40; d < R - 30; d += 20) { T.k(0).box(c * d, y, s * d, 4, 22, 24, P.b, { ry: -a }); T.bar(p(d, -9, 10), p(d + 20, 9, 10), 1.4, P.t); T.bar(p(d, -9, -10), p(d + 20, 9, -10), 1.4, P.t); T.k(0).box(c * (d + 10), y + 5.6, s * (d + 10), 8, 0.8, 2, C.kinGlow, { ry: -a, glow: 1.8 }); }
    T.k(0).box(c * 120, y, s * 120, 24, 30, 30, C.teal, { ry: -a });
    for (const o of [-15.3, 15.3]) for (let q = -9; q <= 9; q += 3.6) for (let j = -8; j <= 8; j += 5) if (r() < 0.6) { const w = p(120 + q, j, o); T.k(0).box(w[0], w[1], w[2], 1.8, 1.4, 0.6, pick(P.win, r), { ry: -a, glow: 1.6 }); }
  }
  T.tor(0, y, 0, 27, 5, P.t, { rx: HALF, seg: 40, rs: 8 });
  const spin = new THREE.Group();
  for (const k of [T.F, T.A]) spin.add(T.group(k));
  const res = S.out(520, dock);
  res.spin = spin; res.r = Math.max(res.r, R + 45);
  return res;
}

// ---------------------------------------------------------------- relay satellite
function relay() {
  const S = new Ship(505, 0), P = DOM, r = S.r, tone = [P.a, P.b, P.t, P.c];
  S.solid(0, 0, 4, 9, 9, 22, P.a);
  for (const s of [-1, 1]) { S.greeble(s < 0 ? '-x' : 'x', s * 4.5, -6, 14, -4, 4, 40, 3, 1, tone); S.greeble(s < 0 ? '-y' : 'y', s * 4.5, -6, 14, -4, 4, 40, 3, 1, tone); S.windows(s < 0 ? '-x' : 'x', s * 5.3, -4, 12, -2, 2, 2, 1.5, 0.6, P.win, 0.6, 0.35); }
  for (let z = -5; z <= 13; z += 6) S.tor(0, 0, z, 6.6, 0.45, P.t, { seg: 8, rs: 5 });
  const dish = (x, y, z, R, rx, ry) => {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0)), at = v => v.applyMatrix4(m).add(V3(x, y, z));
    const k = S.k(z);
    k.add(lathe([[0, -0.12 * R], [R * 0.4, -0.08 * R], [R * 0.75, 0.05 * R], [R, 0.26 * R], [R * 0.96, 0.27 * R], [R * 0.72, 0.1 * R], [R * 0.38, -0.02 * R], [0, -0.05 * R]], 24).rotateX(-HALF), P.b, x, y, z, 1, 1, 1, { rx, ry });
    const tip = at(V3(0, 0, -R * 0.62));
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + HALF, e = at(V3(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, -R * 0.2)); S.bar([e.x, e.y, e.z], [tip.x, tip.y, tip.z], R * 0.035, P.t); }
    k.sph(tip.x, tip.y, tip.z, R * 0.2, R * 0.2, R * 0.2, P.g, { glow: 2.8 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, e = at(V3(Math.cos(a) * R, Math.sin(a) * R, -R * 0.27)); k.box(e.x, e.y, e.z, 0.5, 0.5, 0.5, i % 4 ? P.t : P.g, { glow: i % 4 ? 0 : 2.5 }); }
    k.tor(x, y, z, R * 0.45, R * 0.04, P.c, { rx, ry, seg: 20, rs: 4 });
  };
  dish(0, 0, -18, 12, 0, 0); dish(-13, 9, 2, 7, 0.55, 0.9); dish(13, -9, 6, 7, -0.55, -0.9);
  S.zcyl(0, 0, -12, 1.6, 2.4, 11, P.c, { seg: 10 });
  S.bar([0, 0, 2], [-13, 9, 2], 1.4, P.t); S.bar([0, 0, 6], [13, -9, 6], 1.4, P.t);
  // vanes
  for (const s of [-1, 1]) {
    S.bar([s * 4, 0, 12], [s * 30, 0, 12], 0.8, P.t);
    for (let i = 0; i < 4; i++) { const x = s * (10 + i * 6.2); S.box(x, 0, 12, 5.6, 0.25, 13, 0x2b2450); for (let q = -5; q <= 5; q += 2.5) S.box(x, 0.18, 12 + q, 5.4, 0.1, 0.2, P.t); S.box(x, 0, 18.8, 5.6, 0.3, 0.3, P.g, { glow: 2 }); }
    S.box(s * 31.5, 0, 12, 1, 1, 1, s < 0 ? 0xff4040 : 0x50ff80, { glow: 3.5 });
  }
  S.zcyl(0, 0, 18, 4, 3, 6, P.c, { seg: 10 }); S.zcyl(0, 0, 21.4, 2.4, 2.4, 0.8, P.g, { glow: 2 });
  S.forest(-3, 3, 4.5, -4, 12, 7, 14); S.forest(-3, 3, -4.5, -4, 12, 6, 12, -1);
  S.subs.push({ kind: 'dish', name: 'Relay dish', p: [0, 0, -23], r: 22, hull: 220 });
  S.boxes[0] = { x0: -4.5, y0: -4.5, z0: -1, x1: 4.5, y1: 4.5, z1: 15 };
  return S.out(63);
}

// ---------------------------------------------------------------- Old Sorrow: broken-backed hulk
function wreck() {
  const S = new Ship(606, 0), r = S.r, rust = [0x6e4a3a, 0x54423a, 0x7a6a58, 0x463c38, 0x8a5a3c, 0x5c625c];
  const half = (z0, z1, ox, oy) => {
    const n = 8, L = (z1 - z0) / n, W = 46, H = 34;
    const walls = [[0, H, 62, 4], [0, -H, 62, 4], [-W, 0, 4, 44], [W, 0, 4, 44]];
    walls.forEach(([x, y, w, h], wi) => {
      let run = -1;
      for (let i = 0; i <= n; i++) {
        const zz = z0 + (i + 0.5) * L, broken = ox < 0 ? i === n - 1 : i === 0, has = i < n && !broken && r() > (wi === 0 ? 0.34 : 0.22);
        if (has) {
          if (run < 0) run = i;
          const flat = w > h, c = pick(rust, r);
          S.box(ox + x, oy + y, zz, w, h, L - 0.6, c);
          const nm = flat ? (y > 0 ? 'y' : '-y') : (x > 0 ? 'x' : '-x'), at = flat ? oy + y + Math.sign(y) * 2 : ox + x + Math.sign(x) * 2;
          const v0 = flat ? ox + x - w / 2 : oy + y - h / 2, v1 = flat ? ox + x + w / 2 : oy + y + h / 2;
          S.greeble(nm, at, zz - L / 2, zz + L / 2, v0, v1, 18, 9, 3.5, rust);
          if (!flat) S.windows(nm, at + Math.sign(x) * 0.6, zz - L / 2 + 2, zz + L / 2 - 2, oy - 14, oy + 14, 9, 4, 0.18, [0xffa53d, 0x8a6a4a], 1.6, 1, 1.2);
          const inner = flat ? oy + y - Math.sign(y) * 2 : ox + x - Math.sign(x) * 2, inm = flat ? (y > 0 ? '-y' : 'y') : (x > 0 ? '-x' : 'x');
          S.greeble(inm, inner, zz - L / 2, zz + L / 2, v0 + 2, v1 - 2, 9, 7, 1.5, rust);
          if (r() < 0.3) S.on(inm, inner, zz, (v0 + v1) / 2, 5, 0.6, 1.8, 0xffa53d, { glow: 1.6 });
        } else {
          if (run >= 0) { S.col(ox + x, oy + y, z0 + (run + i) / 2 * L, w, h, (i - run) * L); run = -1; }
          if (i < n) { for (let q = 0; q < 4; q++) { const t = r() - 0.5, a = [ox + x + (w > h ? t * w : 0), oy + y + (w > h ? 0 : t * h), zz - L / 2]; S.bar(a, [a[0] + (r() - 0.5) * 10, a[1] + (r() - 0.5) * 10, zz - L / 2 + 4 + r() * L], 0.7 + r(), pick(rust, r)); } }
        }
      }
    });
    // ribs and chamfers
    const oct = [[-31, 34], [31, 34], [46, 22], [46, -22], [31, -34], [-31, -34], [-46, -22], [-46, 22]];
    for (let i = 0; i <= n; i++) {
      const zz = z0 + i * L, bent = ox < 0 ? i >= n - 1 : i <= 1;
      for (let q = 0; q < 8; q++) {
        if (bent && r() < 0.4) continue;
        const a = oct[q], b = oct[(q + 1) % 8], j = () => (bent ? (r() - 0.5) * 9 : 0);
        S.bar([ox + a[0] + j(), oy + a[1] + j(), zz], [ox + b[0] + j(), oy + b[1] + j(), zz], 3.6, pick(rust, r));
        if (q % 2 === 1 && i < n && r() < 0.7 && !(ox < 0 ? i === n - 1 : i === 0)) {
          const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
          S.k(zz).box(ox + m[0], oy + m[1], zz + L / 2, len, 2.5, L - 1, pick(rust, r), { rz: ang });
          for (let v = 0; v < 6; v++) S.k(zz).box(ox + m[0] * 1.03 + (r() - 0.5) * 4, oy + m[1] * 1.04 + (r() - 0.5) * 3, zz + r() * L, 2 + r() * 6, 1.5 + r() * 2, 2 + r() * 8, pick(rust, r), { rz: ang });
        }
      }
      for (const q of [0, 2, 4, 6]) if (i < n && r() < 0.85) S.bar([ox + oct[q][0], oy + oct[q][1], zz], [ox + oct[q][0], oy + oct[q][1], zz + L], 2.4, pick(rust, r));
    }
  };
  half(-200, -16, -7, -9); half(16, 200, 7, 9);
  // blunt ringed bow and dead engines
  for (const [x, y, w, h] of [[0, 39, 74, 8], [0, -39, 74, 8], [-52, 0, 8, 50], [52, 0, 8, 50]]) { S.solid(x - 7, y - 9, -204, w, h, 14, 0x54423a); S.greeble('-z', -211, x - 7 - w / 2, x - 7 + w / 2, y - 9 - h / 2, y - 9 + h / 2, 30, 6, 3, rust); }
  for (const s of [-1, 1]) {
    S.bar([-7 + s * 46, 13, -200], [-7 + s * 60, 30, -232], 7, 0x463c38); S.mast(-7 + s * 60, 30, -232, 26, 1, 0xff5a4a);
    for (const t of [-1, 1]) { const x = 7 + s * 56, y = 9 + t * 20; S.zcyl(x, y, 178, 11, 13, 60, 0x54423a, { seg: 12 }); S.tor(x, y, 209, 12, 3, 0x6e4a3a, { seg: 20, rs: 6 }); S.col(x, y, 178, 22, 22, 62); for (let i = 0; i < 4; i++) S.tor(x, y, 154 + i * 14, 13, 1.2, 0x7a6a58, { seg: 16, rs: 4 }); }
  }
  // snapped spine
  for (let i = 0; i < 34; i++) {
    const s = i % 2 ? 1 : -1, a = [(r() < 0.5 ? -1 : 1) * (38 + r() * 14) + s * 7, (r() - 0.5) * 60 + s * 9, s * (16 + r() * 8)];
    S.bar(a, [a[0] + (r() - 0.5) * 22, a[1] + (r() - 0.5) * 22, a[2] - s * (6 + r() * 16)], 0.8 + r() * 2.4, pick(rust, r));
  }
  S.forest(-30, 20, 27, -170, -50, 8, 30, 1); S.forest(-20, 30, 45, 40, 180, 8, 30, 1);
  return S.out(440);
}

// Kharuun's water tender is a broad work frame, not a painted Veyran carrier.
function tender() {
  const S = new Ship(716, 20);
  const P = { a: 0x9b876a, b: 0x6a817d, c: 0x4b4a42, t: 0xab5742, g: 0x9fe2d2, win: [0xffd299, 0x96e4d7] };
  // The docking corridor occupies z=-88..65 at y=-48; tanks are above it.
  S.solid(0, 5, 0, 122, 18, 284, P.c);
  S.solid(0, 41, -130, 66, 24, 48, P.a);
  S.windows('-z', -154.1, -28, 28, 38, 46, 5, 3, .85, P.win);
  for (const x of [-56, 56]) {
    for (const z of [-76, 9, 94]) {
      S.zcyl(x, 30, z, 25, 25, 58, P.a, { seg: 14 });
      S.col(x, 30, z, 45, 45, 59);
      for (const k of [-28, 28]) S.tor(x, 30, z + k, 25, 2.2, P.b, { seg: 20, rs: 5 });
      S.bar([x, 55, z - 24], [x, 55, z + 24], 1.1, P.g, { glow: 1.5 });
    }
    S.solid(x, 5, 134, 42, 36, 46, P.b);
    S.nozzle(x, 5, 157, 17, 29, P, 0x86dacc);
    S.bar([0, 17, -125], [x * 1.8, 17, -125], 4, P.b);
    S.box(x * 1.8, 17, -125, 3, 3, 3, P.g, { glow: 2 });
  }
  const dock = buildDock(S, -49, 30, P, 'tender');
  return S.out(360, dock);
}

// Rock hopper with one torn-off filtration pod. Its remaining docking
// tunnel and inboard lockbox are stable enough for a boarding run.
function lighter() {
  const S = new Ship(721, 0);
  const P = { a: 0x776758, b: 0x686967, c: 0x413b38, t: 0xa96a3a, g: 0xc18b48, win: [0xb6a189] };
  S.solid(0, 12, -21, 74, 21, 194, P.c);
  S.box(0, 25, -80, 54, 8, 52, P.a);
  S.solid(-48, 14, -32, 20, 20, 68, P.b);
  S.solid(49, 14, -50, 13, 14, 29, P.a);
  S.box(56, 17, -32, 3, 11, 14, P.t, { rz: .22, ry: -.35 });
  for (let z = -104; z < 54; z += 24) {
    S.box(-38, 26, z, 4, 12, 9, P.a);
    S.box(37, 26, z + 4, 4, 12, 9, P.b);
  }
  S.nozzle(0, 13, 77, 18, 29, P, 0x745137);
  const dock = buildDock(S, -35, 10, P, 'lighter');
  return S.out(220, dock);
}

// Original split-keel Sentinel corvette. A standard dock core is wrapped
// with two elevated hull spines and a low forward bridge; no solid shell
// crosses the aft approach, hangar, central corridor or rooms.
function ownedSentinel(quality) {
  const S = new Ship(831,0), P = { a:0x536e75,b:0x93a3a4,c:0x373e46,t:0xb58b54,g:0x5ddacd,win:[0xcde7df,0xffcd8b] };
  const dock = buildDock(S,0,30,P,'owned-sentinel');
  for (const x of [-38,38]) {
    S.solid(x,36,-36,27,13,138,P.a);
    S.taper(x,36,-112,27,13,26,.48,.55,P.b);
    S.col(x,36,-112,21,13,26);
    S.solid(x,35,35,29,12,38,P.c);
    S.greeble('y',42.5,-98,45,x-11,x+11,35,5,1.6,[P.a,P.b,P.c]);
    S.zcyl(x,-11,25,9,12,70,P.c,{seg:12});
    S.col(x,-11,25,18,18,70);
    S.tor(x,-11,60,12,.75,P.t,{seg:24,rs:4,glow:1.4});
    S.bar([x,43,-70],[x,43,28],.7,P.g,{glow:1.3});
  }
  S.solid(0,25,-102,48,12,35,P.b);
  S.windows('-z',-119.6,-19,19,22,27,3,3,.9,P.win,1.8,1.2);
  S.solid(0,34,-64,44,8,12,P.c);
  S.solid(0,36,22,43,8,13,P.a);
  S.mast(0,39,-65,14,1,P.g);
  authorOwnedCapitalArt(S,'ownedSentinel',P,quality);
  return Object.assign(S.out(210,dock),{palette:P});
}
// Wayfarer has separated raised passenger pods joined above a shared
// walk-through deck. Its outline and lounge differ from the split-keel.
function ownedWayfarer(quality){
  const S=new Ship(832,0),P={a:0x8a9f9e,b:0xd6c6a2,c:0x464e58,t:0xb48642,g:0x80d4e0,win:[0xddeeff,0xf6d8a8]};
  const dock=buildDock(S,0,30,P,'owned-wayfarer');
  for(const x of [-56,56]){
    S.zcyl(x,51,-31,13,25,154,P.a,{seg:18});S.col(x,51,-31,43,40,154);
    for(const z of [-100,-60,-20,20])S.tor(x,51,z,21,1.5,P.t,{seg:24,rs:6});
    S.zcyl(x,46,52,18,11,34,P.c,{seg:14});S.col(x,46,52,32,29,32);
    S.windows(x<0?'-x':'x',x+(x<0?-23:23),-83,24,48,59,6,5,.9,P.win,2.4,1.3);
    S.bar([x,64,-67],[0,38,-67],4,P.b);
    S.bar([x,64,12],[0,38,12],4,P.b);
  }
  S.solid(0,33,-95,43,13,39,P.b);S.windows('-z',-114.7,-19,19,31,37,3,4,.9,P.win,2.3,1.2);
  S.cyl(0,43,-92,5,9,10,P.c,{seg:14});S.mast(0,48,-92,12,1,P.g);
  authorOwnedCapitalArt(S,'ownedWayfarer',P,quality);
  return Object.assign(S.out(245,dock),{palette:P});
}
// Bastion is a ribbed workframe: central overhead machine spine, exposed
// exterior tanks and side ribs, all clear of the normal docking corridor.
function ownedBastion(quality){
  const S=new Ship(833,0),P={a:0x7d7372,b:0xa79b87,c:0x454853,t:0xd89942,g:0xffc071,win:[0xb5ccd1,0xf9c789]};
  const dock=buildDock(S,0,30,P,'owned-bastion');
  S.solid(0,40,-29,25,15,151,P.c);
  S.solid(0,32,-109,54,18,29,P.a);
  S.windows('-z',-123.6,-24,24,26,36,4,3,.85,P.win,1.4,1.1);
  for(const x of [-54,54]){
    for(const z of [-78,-35,8]){
      S.solid(x,20,z,22,19,25,P.b);
      S.zcyl(x,-13,z,10,10,30,P.a,{seg:12});S.col(x,-13,z,19,19,30);
      for(const dz of [-12,0,12])S.tor(x,-13,z+dz,10,.9,P.t,{seg:14,rs:5});
      S.bar([x,28,z],[0,38,z],4.5,P.t);
    }
    S.solid(x,-13,48,23,17,31,P.c);
    S.tor(x,-13,64,9,1.5,P.g,{seg:18,rs:5,glow:1.6});
  }
  S.solid(0,48,16,30,7,49,P.b);
  S.mast(0,47,-55,18,1,P.g);
  authorOwnedCapitalArt(S,'ownedBastion',P,quality);
  return Object.assign(S.out(230,dock),{palette:P});
}
// Original Resolute stepped-keel support frigate: a long, terraced central
// spine, broad lateral service shoulders and twin outboard drives. The
// longer functional crew passage/forward bridge is authored in buildDock.
// This is an original civilian support profile, not an NPC ship reskin.
function ownedResolute(quality){
  const S=new Ship(834,0),P={a:0x687988,b:0xb3c3c6,c:0x354752,t:0xba9a55,g:0x78d8bf,win:[0xcce8d9,0xf9df9e]};
  S.dens=.55;
  const dock=buildDock(S,0,78,P,'owned-resolute');
  // A raised deck-plate cap along each flat slab's top, so the stepped keel reads as plating with
  // a riser lip rather than bare stacked blocks. Purely cosmetic, bounded, no new collision.
  const cap=(x,y,z,w,h,d)=>{const t=Math.min(1.8,Math.max(.8,Math.min(w,d)*.045));S.box(x,y+h/2-t/2,z,w+.5,t,d+.5,P.t);};
  // Three longitudinal stepped plates, wholly outside the occupied deck.
  S.solid(0,-17,-44,54,12,264,P.c);cap(0,-17,-44,54,12,264);S.taper(0,-16,-174,44,12,48,.55,.55,P.a);S.col(0,-16,-174,40,12,48);
  S.solid(0,35,-23,64,12,208,P.a);cap(0,35,-23,64,12,208);S.solid(0,46,-87,46,13,150,P.b);cap(0,46,-87,46,13,150);
  S.taper(0,56,-144,32,13,54,.55,.6,P.a);S.col(0,56,-144,30,13,54);
  S.solid(0,28,-158,52,14,65,P.a);cap(0,28,-158,52,14,65);S.taper(0,29,-183,48,12,30,.48,.6,P.b);S.col(0,29,-183,42,12,30);
  S.windows('-z',-194,-18,18,25,32,3.5,3,.9,P.win,1.7,1.2);
  for(const x of [-61,61]){
    // Flat service shoulders are a different outline from the rounded
    // Wayfarer pods, split Sentinel spines and Bastion exposed ribs.
    S.solid(x,16,18,24,17,174,P.a);cap(x,16,18,24,17,174);S.taper(x,18,-76,24,17,35,.55,.55,P.b);S.col(x,18,-76,22,17,35);
    S.solid(x,29,8,29,8,126,P.b);S.bar([x,31,-57],[Math.sign(x)*31,40,-57],3.2,P.t);
    S.bar([x,31,48],[Math.sign(x)*31,40,48],3.2,P.c);
    S.windows(x<0?'-x':'x',x+Math.sign(x)*12.5,-56,88,14,23,4.5,5,.85,P.win,2.2,1.0);
    for(const z of [-45,-4,37,78]){S.box(x,34,z,22,1.7,3.2,P.t);S.box(x,34.93,z,15,.16,.9,P.g,{glow:1.3});}
    S.zcyl(x,-11,101,12,16,68,P.c,{seg:14});S.col(x,-11,101,31,31,68);
    S.tor(x,-11,136,15,1.25,P.t,{seg:22,rs:5});S.zcyl(x,-11,139,10,10,3,P.g,{seg:16,glow:2});
    S.bar([x,7,62],[x,-3,104],2.2,P.b);
    S.greeble('y',33.1,-65,82,x-10,x+10,35,6,1.5,[P.a,P.b,P.c]);
  }
  S.box(0,52,-77,21,4,85,P.c);S.bar([0,54,-115],[0,54,-39],1.2,P.t,{glow:1});
  S.cyl(0,58,-108,6,9,9,P.b,{seg:14});S.mast(0,63,-108,13,1,P.g);
  return Object.assign(S.out(345,dock),{palette:P});
}
// Native Sovereign factory shares the established owned-hull builder and
// physical deck contracts. Catalogue registration remains the integration lead's
// independent step; geometry and collider state have one owner.
function ownedSovereign(quality) {
  const p=SOVEREIGN_PALETTE,P={a:p.shell,b:p.bright,c:p.dark,t:p.band,g:p.engine,win:[p.window,p.engine]};
  const S=new Ship(SOVEREIGN_ART.deck.seed,-360);
  // Large hulls use a bounded detail density. Essential geometry and rooms
  // remain present at every quality.
  S.dens=.10;
  const dock=buildDeck(S,buildDock(S,0,30,P,'owned-deck'),SOVEREIGN_ART.deck,P);
  dock.hullFrom=S.boxes.length;
  hullProbe.exterior?.(S,dock);
  S.boxes.push(...authorSovereignShell(S,quality));
  return Object.assign(S.out(SOVEREIGN_ART.length,dock),{palette:P});
}
const BUILD = { dreadnought, frigate, carrier, station, relay, wreck, tender, lighter, ownedSentinel, ownedWayfarer, ownedBastion, ownedResolute };
BUILD[builderName(SOVEREIGN_ART.id)] = ownedSovereign;
// The planned hulls share the walkable dock and chain their own rooms behind it.
for (const id of PLANNED_HULLS) BUILD[builderName(id)] = () => plannedHull(id, Ship, buildDock);
for (const id of Object.keys(ATTACK_CORVETTE_DEFS)) BUILD[builderName(id)] = quality => buildAttackCorvetteFitout(id,quality,Ship,buildDock);
for (const id of Object.keys(ATTACK_CAPITAL_DEFS)) BUILD[builderName(id)] = quality => buildAttackCapitalFitout(id,quality,Ship,buildDock);
// Capital hulls are immutable in local coordinates; destruction animates their
// groups, not their vertices. Keep every geometry/attribute and tint independent
// for GPU disposal and appearance, but share byte-identical CPU position/normal
// backing arrays for repeated classes. Weak references retain no unused hull.
const hullArrays = new Map();
function shareHullArrays(type, model) {
  if (typeof WeakRef !== 'function') return;
  let slots = hullArrays.get(type);
  if (!slots) hullArrays.set(type, slots = new Map());
  for (const part of ['fore', 'aft', 'spin']) {
    let i = 0;
    model[part]?.traverse(mesh => {
      if (!mesh.geometry) return;
      const slot = i++;
      for (const name of ['position', 'normal']) {
        const attribute = mesh.geometry.getAttribute(name), array = attribute?.array;
        if (!(array instanceof Float32Array)) continue;
        const key = part + ':' + slot + ':' + name;
        const prior = slots.get(key)?.deref();
        if (prior?.length === array.length) {
          // Bit comparison preserves every vertex and signed zero exactly.
          const a = new Uint32Array(array.buffer, array.byteOffset, array.length);
          const b = new Uint32Array(prior.buffer, prior.byteOffset, prior.length);
          let j = 0;
          while (j < a.length && a[j] === b[j]) j++;
          if (j === a.length) { attribute.array = prior; if (prior !== array) freeBuffer(array.buffer); continue; }
        }
        slots.set(key, new WeakRef(array));
      }
    });
  }
}
// These three NPC hull classes each occur once in the registered five-world
// fleet. Keep repeated types (including recoverable player hulls) unindexed:
// their existing exact shared position/normal arrays save substantially more
// than per-instance compaction. Index complete immutable rows only, preserving
// even the unlit normals, color tint and original triangle ordering.
const UNIQUE_STATIC_HULLS=new Set(['dreadnought','carrier','wreck']);
export function buildCapital(type, quality=G.quality) {
  const model = BUILD[type](quality);
  if(UNIQUE_STATIC_HULLS.has(type))for(const g of [model.fore,model.aft,model.spin])g?.traverse(m=>{if(m.geometry)freeReplaced(m.geometry,indexStaticBatch);});
  shareHullArrays(type, model);
  for (const g of [model.fore, model.aft, model.spin]) g?.traverse(m => { if (m.geometry) holdArrays(m.geometry); });
  return model;
}

// Dormant capital design witness: reuse the existing physical corvette dock,
// fore/aft native batches and axis-aligned collision. Deliberately not in
// BUILD, CAPITAL_HULLS or any runtime registration. Future activation must
// add distinct service/helm fitout, gameplay profiles and release evidence.
export function buildAttackCapitalWitness(id, quality=G.quality) {
  const d=ATTACK_HULL_ART[id];
  if(!d)throw new RangeError('Unknown attack capital witness: '+id);
  const a=ATTACK_ART_PALETTE;
  const P={a:a.hull,b:a.armor,c:a.inset,t:a.trim,g:a.engine,win:[a.window,a.engine]};
  const S=new Ship(d.style==='needle'?1611:1612, -40);
  S.dens=.4;
  const dock=buildDock(S,0,30,P,d.style==='needle'?'owned-sentinel':'owned-bastion');
  dock.hullFrom=S.boxes.length;
  // Both primitives and collision remain in the existing Ship/Kit ownership.
  authorAttackHull({
    box:S.box.bind(S),wedge:S.wedge.bind(S),cyl:S.cyl.bind(S),taper:S.taper.bind(S),
    tor:S.tor.bind(S),col:S.col.bind(S),
    plate:(pts,y,th,c,o)=>S.k(pts.reduce((z,p)=>z+p[1],0)/pts.length).plate(pts,y,th,c,o)
  },id,quality);
  return Object.assign(S.out(d.length,dock),{palette:P});
}

// ---------------------------------------------------------------- asteroids
export function asteroidGeos() {
  return [11, 23, 47].map((seed, n) => {
    const r = rng(seed), g = new THREE.IcosahedronGeometry(1, 7), a = g.attributes.position.array;
    const waves = Array.from({ length: 14 }, (_, i) => ({ d: V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), f: 1.1 + i * 0.36, p: r() * TAU, a: 0.17 / (1 + i * 0.8) }));
    const pits = Array.from({ length: 12 }, () => ({ d: V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), s: 0.18 + r() * r() * 0.5 }));
    const stretch = [[1.25, 0.85, 1], [0.9, 1.2, 0.85], [1.1, 0.9, 1.15]][n], col = new Float32Array(a.length), v = V3(), c = new THREE.Color(), base = new THREE.Color([0x7a6c60, 0x66615e, 0x85705a][n]);
    for (let i = 0; i < a.length; i += 3) {
      v.set(a[i], a[i + 1], a[i + 2]).normalize();
      let h = 1, shade = 1;
      for (const w of waves) h += w.a * Math.sin(v.dot(w.d) * w.f * 2 + w.p + Math.sin(v.y * w.f + w.p));
      for (const p of pits) { const q = v.distanceTo(p.d) / p.s; if (q < 1) { h -= p.s * 0.22 * (1 - q * q); shade -= 0.25 * (1 - q); } else if (q < 1.3) { h += p.s * 0.05 * (1 - (q - 1) / 0.3); shade += 0.12; } }
      a[i] = v.x * h * stretch[0]; a[i + 1] = v.y * h * stretch[1]; a[i + 2] = v.z * h * stretch[2];
      c.copy(base).multiplyScalar(shade * (0.75 + (h - 0.8) * 0.7 + 0.14 * Math.sin(v.x * 31 + v.y * 17) * Math.sin(v.z * 23)));
      col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('uv'); g.computeVertexNormals();
    let mean = 0; for (let i = 0; i < a.length; i += 3) mean += Math.hypot(a[i] / stretch[0], a[i + 1] / stretch[1], a[i + 2] / stretch[2]);
    g.userData.axes = stretch.map(k => k * mean / (a.length / 3)); // semi axes, for collision
    return g;
  });
}
