// Particles, flashes, bolts, skip-drive tunnel. All pooled, zero allocation per frame.
import { THREE, G, V3, rand } from './core.js';
import { audio } from './audio.js';

export const fxRoot = new THREE.Group();
const N = 3200, P = { p: new Float32Array(N * 3), v: new Float32Array(N * 3), c: new Float32Array(N * 3), s: new Float32Array(N), a: new Float32Array(N), l: new Float32Array(N), m: new Float32Array(N), g: new Float32Array(N), d: new Float32Array(N), z: new Float32Array(N) };
let head = 0;
const pg = new THREE.BufferGeometry();
pg.setAttribute('position', new THREE.BufferAttribute(P.p, 3)); pg.setAttribute('color', new THREE.BufferAttribute(P.c, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(P.z, 1)); pg.setAttribute('aA', new THREE.BufferAttribute(P.a, 1));
const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: { value: 800 } },
  vertexShader: 'attribute vec3 color; attribute float aS,aA; varying vec4 v; uniform float h; void main(){v=vec4(color,aA); vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(420.,aS*h/max(.1,-q.z));}',
  fragmentShader: 'varying vec4 v; void main(){float d=length(gl_PointCoord-.5)*2.; if(d>1.)discard; float a=pow(1.-d,1.7); gl_FragColor=vec4(v.rgb*a*v.a,1.);}' });
const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; pts.visible = false; fxRoot.add(pts); fxRoot.userData.h = pm.uniforms.h;
const _c = new THREE.Color();
export function particle(x, y, z, vx, vy, vz, col, size, life, o = 0, drag = 0) {
  const i = head = (head + 1) % N, k = i * 3; P.p[k] = x; P.p[k + 1] = y; P.p[k + 2] = z; P.v[k] = vx; P.v[k + 1] = vy; P.v[k + 2] = vz;
  _c.set(col); const b = 1.8; P.c[k] = _c.r * b; P.c[k + 1] = _c.g * b; P.c[k + 2] = _c.b * b; P.s[i] = size; P.l[i] = P.m[i] = life; P.g[i] = o; P.d[i] = drag;
}
export function sparks(p, n, col, speed = 14, size = .25, life = .5, grav = 0) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, u = rand(-1, 1), r = Math.sqrt(1 - u * u), s = speed * rand(.3, 1); particle(p.x, p.y, p.z, Math.cos(a) * r * s, u * s, Math.sin(a) * r * s, col, size * rand(.6, 1.3), life * rand(.5, 1), grav, 1.5); }
}
// smoke and steam: soft puffs that darken or haze what is behind them
const SM = 520, M = { p: new Float32Array(SM * 3), v: new Float32Array(SM * 3), c: new Float32Array(SM * 3), z: new Float32Array(SM), a: new Float32Array(SM), l: new Float32Array(SM), m: new Float32Array(SM), s: new Float32Array(SM), o: new Float32Array(SM) };
let mh = 0; const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(M.p, 3)); mg.setAttribute('color', new THREE.BufferAttribute(M.c, 3)); mg.setAttribute('aS', new THREE.BufferAttribute(M.z, 1)); mg.setAttribute('aA', new THREE.BufferAttribute(M.a, 1));
const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: pm.uniforms.h }, vertexShader: pm.vertexShader.replace('min(420.', 'min(300.'),
  fragmentShader: 'varying vec4 v; void main(){vec2 q=gl_PointCoord-.5; float d=length(q)*2.; if(d>1.)discard; float n=.75+.25*sin(q.x*17.+v.a*9.)*sin(q.y*15.-v.a*7.); gl_FragColor=vec4(v.rgb,v.a*n*(1.-d)*(1.-d*.4));}' });
const smp = new THREE.Points(mg, mm); smp.frustumCulled = false; smp.visible = false; fxRoot.add(smp);
export function smoke(x, y, z, vx, vy, vz, col, size, life, op = .5) {
  const i = mh = (mh + 1) % SM, k = i * 3; M.p[k] = x; M.p[k + 1] = y; M.p[k + 2] = z; M.v[k] = vx; M.v[k + 1] = vy; M.v[k + 2] = vz; _c.set(col); M.c[k] = _c.r; M.c[k + 1] = _c.g; M.c[k + 2] = _c.b; M.s[i] = size; M.l[i] = M.m[i] = life; M.o[i] = op;
}
export const vents = [];   // street grates, filled by districts.js
// tumbling wreckage that trails embers
const DN = 150, dm = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshStandardMaterial({ color: 0x4a4650, roughness: .6, metalness: .5 }), DN), deb = []; dm.frustumCulled = false; dm.count = 0; fxRoot.add(dm);
for (let i = 0; i < DN; i++) deb.push({ l: 0, p: V3(), v: V3(), ax: V3(1, 0, 0), a: 0, w: 0, s: 1 });
let di = 0; const later = [];
export function debris(p, n, speed, size, life) {
  for (let i = 0; i < n; i++) { const d = deb[di = (di + 1) % DN]; d.l = life * rand(.5, 1); d.p.copy(p); d.v.set(rand(-1, 1), rand(-.6, 1.2), rand(-1, 1)).normalize().multiplyScalar(speed * rand(.35, 1)); d.ax.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(); d.w = rand(3, 14); d.s = size * rand(.4, 1.3); }
}
// flashes / shockwaves
const fl = [], sg = new THREE.IcosahedronGeometry(1, 3), rg = new THREE.RingGeometry(.55, 1, 96, 6);
{ const p = rg.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), t = (Math.hypot(x, y) - .55) / .45, broken = .7 + .3 * Math.sin(a * 7 + t * 4) * Math.sin(a * 13 - t * 9); col.fill(Math.pow(t, 3) * (t > .99 ? .4 : 1.15) * broken, i * 3, i * 3 + 3); } rg.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
for (let i = 0; i < 26; i++) {
  const ring = i >= 18, m = new THREE.Mesh(ring ? rg : sg, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, vertexColors: ring })); m.visible = false; fxRoot.add(m); fl.push({ m, ring, t: 0, T: 1, r: 1, c: new THREE.Color() });
}
let fi = 0, ri = 0;
export function flash(p, r, col, T = .35, ring = false) {
  const f = ring ? fl[18 + (ri = (ri + 1) % 8)] : fl[fi = (fi + 1) % 18]; f.t = 0; f.T = T; f.r = r; f.c.set(col).multiplyScalar(ring ? 1.4 : 2.4); f.m.position.copy(p); f.m.visible = true; if (ring) f.m.rotation.set(rand(0, 6), rand(0, 6), 0);
}
export let shake = { v: 0 };
export function explode(p, s = 1, big = false) {
  flash(p, 7 * s, 0xffc070, .28); flash(p, 13 * s, 0xff6a2a, .45); flash(p, 26 * s, 0xffb070, .7, true);
  sparks(p, 26, 0xffd9a0, 46 * s, .7 * s, .9); sparks(p, 22, 0xff6a24, 22 * s, 2.6 * s, 1.3); sparks(p, 12, 0x7a3a22, 10 * s, 5 * s, 2.2);
  debris(p, Math.min(16, 5 + 4 * s), 34 * Math.sqrt(s), .55 * s, 2.4);
  for (let i = 0, n = Math.min(12, 5 + 2 * s); i < n; i++) smoke(p.x + rand(-2, 2) * s, p.y + rand(-1, 2) * s, p.z + rand(-2, 2) * s, rand(-5, 5) * s, rand(1, 6) * s, rand(-5, 5) * s, 0x2c2624, rand(5, 9) * s, rand(1.6, 3.4), .6);
  if (s > 1.4) for (let i = 0; i < 3; i++) later.push({ t: .12 + i * .16 + Math.random() * .1, s: s * .5, p: V3(p.x + rand(-5, 5) * s, p.y + rand(-4, 4) * s, p.z + rand(-5, 5) * s) });
  const d = p.distanceTo(G.cam.position), a = Math.max(0, 1 - d / (260 * s + 300)); shake.v = Math.min(1.4, shake.v + a * a * s * .5);
  audio.sfx(big || s > 3 ? 'bigexplode' : 'explode', { vol: Math.min(1, a + .05), pitch: s > 1 ? .8 : 1 });
}
// ------------------------------------------------------------ bolts
const BN = 520, bg = new THREE.BoxGeometry(1, 1, 1), bm = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ fog: false }), BN); bm.frustumCulled = false; bm.setColorAt(0, _c.set(1, 1, 1)); fxRoot.add(bm);
export const bolts = [];
for (let i = 0; i < BN; i++) bolts.push({ on: false, p: V3(), v: V3(), q: new THREE.Quaternion(), l: 0, dmg: 0, w: .1, len: 4, own: null, fac: '', col: new THREE.Color(), grav: 0, home: null, boom: 0, trail: 0, turn: 0 });
let bi = 0; const _dq = new THREE.Quaternion(), _z = V3(0, 0, 1), _t = V3(), _m = new THREE.Matrix4(), _s = V3();
export function bolt(p, dir, speed, o) {
  let b; for (let k = 0; k < BN; k++) { b = bolts[bi = (bi + 1) % BN]; if (!b.on) break; }
  b.on = true; b.p.copy(p); b.v.copy(dir).multiplyScalar(speed); b.l = o.life || 1.6; b.dmg = o.dmg; b.w = o.w || .22; b.len = o.len || 7; b.own = o.own; b.fac = o.fac; b.col.set(o.col).multiplyScalar(3.2); b.grav = o.grav || 0; b.home = o.home || null; b.boom = o.boom || 0; b.trail = o.trail || 0; b.turn = o.turn || 0; b.ordnance = o.ordnance || ''; b.core = o.core === true; b.t = 0; if (o.vel) b.v.add(o.vel);
  return b;
}
// Homing shots in flight after this target: the nearest one's distance, or null.
export function incoming(target) { let near = null; for (const b of bolts) if (b.on && b.home === target) { const d = b.p.distanceTo(target.pos); if (near === null || d < near) near = d; } return near; }
// A flare: every homing shot within reach forgets the target and veers off. Returns how many did.
export function decoy(target, reach) { let n = 0; for (const b of bolts) if (b.on && b.home === target && b.p.distanceTo(target.pos) < reach) { b.home = null; const s = b.v.length(); b.v.x += rand(-.5, .5) * s; b.v.y += rand(-.5, .5) * s; b.v.z += rand(-.5, .5) * s; b.v.setLength(s); n++; } return n; }
const _coreColor = new THREE.Color();
export function clearBolts() { for (const b of bolts) b.on = false; }
export function updateFx(dt) {
  for (let i = 0; i < N; i++) {
    if (P.l[i] <= 0) { if (P.z[i]) P.z[i] = P.a[i] = 0; continue; }
    const k = i * 3; P.l[i] -= dt; const u = Math.max(0, P.l[i] / P.m[i]), dr = Math.exp(-P.d[i] * dt);
    P.v[k] *= dr; P.v[k + 1] = P.v[k + 1] * dr - P.g[i] * dt; P.v[k + 2] *= dr; P.p[k] += P.v[k] * dt; P.p[k + 1] += P.v[k + 1] * dt; P.p[k + 2] += P.v[k + 2] * dt; P.a[i] = u * u; P.z[i] = P.s[i] * (1.5 - .5 * u);
  }
  for (let i = later.length - 1; i >= 0; i--) { const e = later[i]; if ((e.t -= dt) > 0) continue; later.splice(i, 1); flash(e.p, 9 * e.s, 0xffb060, .3); flash(e.p, 15 * e.s, 0xff5a1e, .4); sparks(e.p, 16, 0xffa050, 30 * e.s, 1.6 * e.s, 1); smoke(e.p.x, e.p.y, e.p.z, 0, 4, 0, 0x2c2624, 8 * e.s, 2.4, .6); }
  const cp = G.cam?.position; if (cp && G.zone === 'city') for (const v of vents) if (Math.abs(v[0] - cp.x) < 90 && Math.abs(v[2] - cp.z) < 90 && Math.random() < dt * 5) smoke(v[0] + rand(-.4, .4), v[1], v[2] + rand(-.4, .4), rand(-.2, .4), rand(1, 1.9), rand(-.2, .2), 0x9a9490, 2.6, rand(2, 3.6), .2);
  for (let i = 0; i < SM; i++) { if (M.l[i] <= 0) { M.a[i] = M.z[i] = 0; continue; } const k = i * 3, dr = Math.exp(-1.1 * dt); M.l[i] -= dt; const u = Math.max(0, M.l[i] / M.m[i]); M.v[k] *= dr; M.v[k + 2] *= dr; M.p[k] += M.v[k] * dt; M.p[k + 1] += M.v[k + 1] * dt; M.p[k + 2] += M.v[k + 2] * dt; M.a[i] = M.o[i] * u * Math.min(1, (1 - u) * 6 + .15); M.z[i] = M.s[i] * (1.7 - u); }
  // A zero-alpha particle submits no pixels in either existing shader (and
  // neither pool writes depth). Keep every nonzero alpha, even subpixel
  // particles; only retire the whole fully transparent draw.
  pts.visible = P.a.some(a => a !== 0);
  smp.visible = M.a.some(a => a !== 0);
  for (const a of ['position', 'color', 'aS', 'aA']) mg.attributes[a].needsUpdate = true;
  let dn = 0; for (const d of deb) { if (d.l <= 0) continue; d.l -= dt; if (G.zone === 'city') d.v.y -= 18 * dt; d.p.addScaledVector(d.v, dt); d.a += d.w * dt; if (Math.random() < dt * 16) particle(d.p.x, d.p.y, d.p.z, 0, 0, 0, 0xff7a2a, d.s * 1.6, .5); _m.compose(d.p, _dq.setFromAxisAngle(d.ax, d.a), _s.setScalar(d.s * Math.min(1, d.l * 3))); dm.setMatrixAt(dn++, _m); } dm.count = dn; dm.instanceMatrix.needsUpdate = true;
  for (const a of ['position', 'color', 'aS', 'aA']) pg.attributes[a].needsUpdate = true;
  for (const f of fl) if (f.m.visible) { f.t += dt; const u = f.t / f.T; if (u >= 1) { f.m.visible = false; continue; } f.m.scale.setScalar(f.r * (f.ring ? u : .35 + .65 * Math.sqrt(u))); f.m.material.color.copy(f.c).multiplyScalar((1 - u) * (1 - u)); }
  const E = bm.instanceMatrix.array; let n = 0;
  for (const b of bolts) { if (!b.on) continue; _t.copy(b.v).normalize(); b.q.setFromUnitVectors(_z, _t); _m.compose(b.p, b.q, _s.set(b.w, b.w, b.len)); _m.toArray(E, n * 16); bm.setColorAt(n, b.col); n++; }
  _coreColor.setHex(0xe8fff3).multiplyScalar(3.4);
  for (const b of bolts) if (b.on && b.core && n < BN) {
    _m.compose(b.p, b.q, _s.set(b.w * .42, b.w * .42, b.len * .72)).toArray(E, n * 16);
    bm.setColorAt(n++, _coreColor);
  }
  bm.count = n; bm.instanceMatrix.needsUpdate = true; if (n) bm.instanceColor.needsUpdate = true;
  shake.v = Math.max(0, shake.v - dt * 1.8);
}
// ------------------------------------------------------------ speed streaks and the skip tunnel (camera-space lines)
const SN = 420, sp = new Float32Array(SN * 6), sv = []; for (let i = 0; i < SN; i++) { const a = rand(0, 6.283), r = 6 + Math.pow(Math.random(), .6) * 60; sv.push([Math.cos(a) * r, Math.sin(a) * r, rand(-300, 20)]); }
const slg = new THREE.BufferGeometry(); slg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
export const streaks = new THREE.LineSegments(slg, new THREE.LineBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); streaks.frustumCulled = false; streaks.renderOrder = 5;
export function updateStreaks(speed, amount, skip, dt) {
  streaks.visible = amount > .01; if (!streaks.visible) return; streaks.material.opacity = amount; streaks.material.color.set(skip ? 0xffc890 : 0xbfe6f2).multiplyScalar(skip ? 2.2 : 1);
  const L = skip ? 70 : Math.min(20, speed * .03);
  for (let i = 0; i < SN; i++) { const s = sv[i]; s[2] += (skip ? 620 : speed) * dt; if (s[2] > 15) s[2] = -300 - Math.random() * 60; const k = i * 6; sp[k] = sp[k + 3] = s[0]; sp[k + 1] = sp[k + 4] = s[1]; sp[k + 2] = s[2]; sp[k + 5] = s[2] - L; }
  slg.attributes.position.needsUpdate = true;
}
