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
const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; fxRoot.add(pts); fxRoot.userData.h = pm.uniforms.h;
const _c = new THREE.Color();
export function particle(x, y, z, vx, vy, vz, col, size, life, o = 0, drag = 0) {
  const i = head = (head + 1) % N, k = i * 3; P.p[k] = x; P.p[k + 1] = y; P.p[k + 2] = z; P.v[k] = vx; P.v[k + 1] = vy; P.v[k + 2] = vz;
  _c.set(col); const b = 1.8; P.c[k] = _c.r * b; P.c[k + 1] = _c.g * b; P.c[k + 2] = _c.b * b; P.s[i] = size; P.l[i] = P.m[i] = life; P.g[i] = o; P.d[i] = drag;
}
export function sparks(p, n, col, speed = 14, size = .25, life = .5, grav = 0) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, u = rand(-1, 1), r = Math.sqrt(1 - u * u), s = speed * rand(.3, 1); particle(p.x, p.y, p.z, Math.cos(a) * r * s, u * s, Math.sin(a) * r * s, col, size * rand(.6, 1.3), life * rand(.5, 1), grav, 1.5); }
}
// flashes / shockwaves
const fl = [], sg = new THREE.IcosahedronGeometry(1, 3), rg = new THREE.RingGeometry(.86, 1, 48);
for (let i = 0; i < 26; i++) {
  const ring = i >= 18, m = new THREE.Mesh(ring ? rg : sg, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.visible = false; fxRoot.add(m); fl.push({ m, ring, t: 0, T: 1, r: 1, c: new THREE.Color() });
}
let fi = 0, ri = 0;
export function flash(p, r, col, T = .35, ring = false) {
  const f = ring ? fl[18 + (ri = (ri + 1) % 8)] : fl[fi = (fi + 1) % 18]; f.t = 0; f.T = T; f.r = r; f.c.set(col).multiplyScalar(ring ? 1.4 : 2.4); f.m.position.copy(p); f.m.visible = true; if (ring) f.m.rotation.set(rand(0, 6), rand(0, 6), 0);
}
export let shake = { v: 0 };
export function explode(p, s = 1, big = false) {
  flash(p, 7 * s, 0xffc070, .28); flash(p, 13 * s, 0xff6a2a, .45); flash(p, 26 * s, 0xffb070, .7, true);
  sparks(p, 26, 0xffd9a0, 46 * s, .7 * s, .9); sparks(p, 22, 0xff6a24, 22 * s, 2.6 * s, 1.3); sparks(p, 12, 0x7a3a22, 10 * s, 5 * s, 2.2);
  const d = p.distanceTo(G.cam.position), a = Math.max(0, 1 - d / (260 * s + 300)); shake.v = Math.min(1.4, shake.v + a * a * s * .5);
  audio.sfx(big || s > 3 ? 'bigexplode' : 'explode', { vol: Math.min(1, a + .05), pitch: s > 1 ? .8 : 1 });
}
// ------------------------------------------------------------ bolts
const BN = 520, bg = new THREE.BoxGeometry(1, 1, 1), bm = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ fog: false }), BN); bm.frustumCulled = false; bm.setColorAt(0, _c.set(1, 1, 1)); fxRoot.add(bm);
export const bolts = [];
for (let i = 0; i < BN; i++) bolts.push({ on: false, p: V3(), v: V3(), q: new THREE.Quaternion(), l: 0, dmg: 0, w: .1, len: 4, own: null, fac: '', col: new THREE.Color(), grav: 0, home: null, boom: 0, trail: 0, turn: 0 });
let bi = 0; const _z = V3(0, 0, 1), _t = V3(), _m = new THREE.Matrix4(), _s = V3();
export function bolt(p, dir, speed, o) {
  let b; for (let k = 0; k < BN; k++) { b = bolts[bi = (bi + 1) % BN]; if (!b.on) break; }
  b.on = true; b.p.copy(p); b.v.copy(dir).multiplyScalar(speed); b.l = o.life || 1.6; b.dmg = o.dmg; b.w = o.w || .22; b.len = o.len || 7; b.own = o.own; b.fac = o.fac; b.col.set(o.col).multiplyScalar(3.2); b.grav = o.grav || 0; b.home = o.home || null; b.boom = o.boom || 0; b.trail = o.trail || 0; b.turn = o.turn || 0; b.t = 0; if (o.vel) b.v.add(o.vel);
  return b;
}
export function clearBolts() { for (const b of bolts) b.on = false; }
export function updateFx(dt) {
  for (let i = 0; i < N; i++) {
    if (P.l[i] <= 0) { if (P.z[i]) P.z[i] = P.a[i] = 0; continue; }
    const k = i * 3; P.l[i] -= dt; const u = Math.max(0, P.l[i] / P.m[i]), dr = Math.exp(-P.d[i] * dt);
    P.v[k] *= dr; P.v[k + 1] = P.v[k + 1] * dr - P.g[i] * dt; P.v[k + 2] *= dr; P.p[k] += P.v[k] * dt; P.p[k + 1] += P.v[k + 1] * dt; P.p[k + 2] += P.v[k + 2] * dt; P.a[i] = u * u; P.z[i] = P.s[i] * (1.5 - .5 * u);
  }
  for (const a of ['position', 'color', 'aS', 'aA']) pg.attributes[a].needsUpdate = true;
  for (const f of fl) if (f.m.visible) { f.t += dt; const u = f.t / f.T; if (u >= 1) { f.m.visible = false; continue; } f.m.scale.setScalar(f.r * (f.ring ? u : .35 + .65 * Math.sqrt(u))); f.m.material.color.copy(f.c).multiplyScalar((1 - u) * (1 - u)); }
  const E = bm.instanceMatrix.array; let n = 0;
  for (const b of bolts) { if (!b.on) continue; _t.copy(b.v).normalize(); b.q.setFromUnitVectors(_z, _t); _m.compose(b.p, b.q, _s.set(b.w, b.w, b.len)); _m.toArray(E, n * 16); bm.setColorAt(n, b.col); n++; }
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
