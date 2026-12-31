// Orbit life: civil lanes between the upper air and the stations, a holding queue at Cinder Dock,
// Dominion patrol pairs on fixed loops, a far moon and the Spindle, a space elevator. The Spindle and lane hulls collide.
import { hullBoxes, newBoxes } from './hull-boxes.js';
import { THREE, V3, mats, Kit, smooth } from './core.js';
import { roots, addProvider } from './world.js';
import { buildShip } from './ships.js';

const root = roots.space, UP = V3(0, 1, 0), ZZ = V3(0, 0, 1), O = V3();
const M = new THREE.Matrix4(), L = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V3(), p = V3(), t = V3(), s = V3();
export const SPINDLE = { x: -600, z: 2000, y: 1000, foot: -4600, top: 1700 };
// Ports: where traffic enters a hull (end hidden inside it) after a straight run in from a gate. Local to the capital.
const PORTS = { cinder: { px: { e: [0, 108, 0], g: [1300, 240, 0] }, nx: { e: [0, 108, 0], g: [-1300, 240, 0] }, nz: { e: [0, 108, 0], g: [0, 240, -1300] } },
  patience: { nose: { e: [0, 0, -290], g: [0, 60, -1300] } } };

// Pure layout, so it can be checked without a renderer. Returns curves in world space.
export function layout(caps, PC, PR, BELT) {
  const at = (id, k) => { const c = caps[id].pos, d = PORTS[id][k]; return { p: V3(...d.e).add(c), g: V3(...d.g).add(c) }; };
  const air = (x, z) => { const r = PR + 900, y = PC.y + Math.sqrt(r * r - x * x - z * z), a = V3(x, y, z); return { p: a, o: a.clone().sub(PC).normalize(), fade: 1 }; };
  const port = (id, k) => { const e = at(id, k); return { p: e.g, o: e.g.clone().sub(e.p).normalize(), e: e.p }; };
  const spot = (v, o) => ({ p: v, o: o.clone().normalize(), fade: 1 });
  const hub = () => { const e = V3(SPINDLE.x, SPINDLE.y - 15, SPINDLE.z), g = V3(SPINDLE.x, SPINDLE.y - 15, SPINDLE.z - 900); return { p: g, o: V3(0, 0, -1), e }; };
  const lane = (a, b) => {
    const path = new THREE.CurvePath(), k = a.p.distanceTo(b.p) * .38;
    if (a.e) path.add(new THREE.LineCurve3(a.e, a.p));
    path.add(new THREE.CubicBezierCurve3(a.p, a.p.clone().addScaledVector(a.o, k), b.p.clone().addScaledVector(b.o, k), b.p));
    if (b.e) path.add(new THREE.LineCurve3(b.p, b.e));
    return { path, len: path.getLength(), fa: !!a.fade, fb: !!b.fade };
  };
  const c = caps.cinder.pos, pa = caps.patience.pos, so = caps.sorrow.pos, bd = V3().subVectors(c, BELT.p).setY(0).normalize();
  const lanes = [
    { l: lane(air(c.x + 1800, c.z + 200), port('cinder', 'px')), f: 3, s: 2 },
    { l: lane(air(c.x - 1800, c.z - 400), port('cinder', 'nx')), f: 2, s: 2 },
    { l: lane(port('cinder', 'nz'), port('patience', 'nose')), f: 0, s: 3 },
    { l: lane(port('cinder', 'nx'), spot(V3(BELT.p.x + bd.x * BELT.r * .9, BELT.p.y + 420, BELT.p.z + bd.z * BELT.r * .9), bd)), f: 2, s: 1 },
    { l: lane(port('cinder', 'px'), spot(V3(so.x - 350, so.y + 120, so.z - 260), V3(-.6, .2, -1))), f: 0, s: 2 },
    { l: lane(hub(), port('cinder', 'nx')), f: 0, s: 2 },
    { l: lane(air(pa.x, pa.z - 1800), port('patience', 'nose')), f: 0, s: 2 },
  ];
  const m = caps.meridian.pos, v = caps.vigil.pos, ce = caps.censure.pos, r1 = caps.relay1.pos, r3 = caps.relay3.pos;
  const loop = pts => { const k = new THREE.CatmullRomCurve3(pts.map(a => V3(...a)), true, 'centripetal'); return { path: k, len: k.getLength() }; };
  const patrols = [
    loop([[m.x, m.y + 800, m.z + 1400], [v.x, v.y + 800, v.z + 1100], [v.x + 1200, v.y + 700, v.z], [v.x, v.y + 900, v.z - 1400], [m.x, m.y + 900, m.z - 1400], [m.x - 1400, m.y + 700, m.z]]),
    loop([[r1.x - 1400, r1.y + 400, r1.z - 800], [r1.x, r1.y + 600, r1.z + 900], [r1.x + 800, r1.y + 800, r1.z + 2800], [r3.x + 1000, r3.y + 700, r3.z - 800], [r3.x - 400, r3.y + 400, r3.z + 400], [r3.x - 1400, r3.y + 500, r3.z - 2600]]),
    loop([[ce.x, ce.y + 600, ce.z + 1000], [ce.x - 800, ce.y + 500, ce.z + 1800], [ce.x + 400, ce.y + 800, ce.z + 2600], [ce.x + 1800, ce.y + 600, ce.z + 1200], [ce.x + 1400, ce.y + 500, ce.z - 400], [ce.x - 400, ce.y + 400, ce.z - 800]]),
  ];
  // Holding queue off Cinder Dock's +x side: slots, a far arrival point, and the hub it docks into
  const queue = { n: 5, slots: [0, 1, 2, 3].map(j => V3(c.x + 520 + j * 150, c.y + 200, c.z + 260)), far: V3(c.x + 520 + 3 * 150 + 1600, c.y + 560, c.z + 700), dock: V3(c.x, c.y + 108, c.z) };
  return { lanes, patrols, queue };
}

// Instanced pool of one ship type: every frame each actor claims the next instance
function pool(type, n) {
  const ims = []; buildShip(type).traverse(m => { if (!m.isMesh) return; const im = new THREE.InstancedMesh(m.geometry, m.material, n); im.frustumCulled = false; im.castShadow = im.receiveShadow = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.count = 0; root.add(im); ims.push(im); });
  const bounds = new THREE.Box3(); for (const im of ims) { im.geometry.computeBoundingBox(); bounds.union(im.geometry.boundingBox); }
  return { ims, n, i: 0, bounds };
}
// Lane hulls are solid once full size; near the ports they are still growing or shrinking and stay passable
const solidHulls = []; let solidCount = 0;
function makeSolid(bounds) {
  const boxes = hullBoxes(bounds, M.elements, solidHulls[solidCount] ||= newBoxes()); solidCount++; return boxes;
}
function put(P, pos, dir, k) {
  if (P.i >= P.n || k < .02) return; const up = Math.abs(dir.y) > .97 ? ZZ : UP;
  L.lookAt(O, dir, up); q.setFromRotationMatrix(L); M.compose(pos, q, sc.setScalar(k)); for (const im of P.ims) im.setMatrixAt(P.i, M); P.i++;
}
// Point and unit heading at arc fraction u, without the allocations of Curve.getTangentAt
function along(path, u, loop) { path.getPointAt(u, p); let v = u + .0015, k = 1; if (v > 1) { if (loop) v -= 1; else { v = u - .0015; k = -1; } } path.getPointAt(v, t); t.sub(p).multiplyScalar(k).normalize(); }
const flush = P => { for (const im of P.ims) { im.count = P.i; im.instanceMatrix.needsUpdate = true; } P.i = 0; };

const MOON_V = 'varying vec3 n; void main(){n=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const MOON_F = `varying vec3 n; uniform vec3 uSun;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float pits(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(x,y,z),r=o+vec3(h3(i+o),h3(i+o+7.),h3(i+o+13.))-f;d=min(d,dot(r,r));}return sqrt(d);}
void main(){vec3 N=normalize(n);float l=dot(N,uSun);
 float m=n3(N*3.)*.55+n3(N*8.)*.3+n3(N*21.)*.15;vec3 c=mix(vec3(.22,.2,.21),vec3(.46,.41,.37),smoothstep(.38,.62,m));
 float a=pits(N*7.),b=pits(N*19.+3.),bowl=1.-smoothstep(.12,.28,a),rim=smoothstep(.2,.28,a)*(1.-smoothstep(.28,.4,a));
 c*=1.-.28*bowl+.22*rim-.14*(1.-smoothstep(.1,.22,b))+.1*smoothstep(.16,.22,b)*(1.-smoothstep(.22,.3,b));
 vec3 lit=c*(smoothstep(-.04,.5,l)*1.05)+c*vec3(.12,.06,.04)*.25;gl_FragColor=vec4(lit,1.);}`;

let lay = null, F, S, D, actors = [], clock = 0, climbers = null;
export function buildOrbit({ caps, PC, PR, BELT, sun }) {
  lay = layout(caps, PC, PR, BELT); F = pool('freighter', 14); S = pool('shuttle', 16); D = pool('lancet', 6); actors = [];
  let j = 0; for (const { l, f, s: ns } of lay.lanes) for (let i = 0; i < f + ns; i++, j++) actors.push({ l, P: i < f ? F : S, u: (i + .37 * j) / (f + ns) % 1, back: i % 2 === 1, sp: i < f ? 58 : 96, w: V3(((j * 37) % 7 - 3) * 14, ((j * 23) % 5 - 2) * 10, ((j * 53) % 7 - 3) * 14) });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5200, 48, 32), new THREE.ShaderMaterial({ uniforms: { uSun: sun }, vertexShader: MOON_V, fragmentShader: MOON_F }));
  moon.position.set(-30000, 24000, -80000); moon.frustumCulled = false; root.add(moon);
  spindle();
  solidCount = 0;
  addProvider('space', (x, z, r, out) => {
    for (let i = 0; i < solidCount; i++) { const h = solidHulls[i]; if (Math.abs(x - (h[1].x0 + h[1].x1) / 2) < 120 + r && Math.abs(z - (h[1].z0 + h[1].z1) / 2) < 120 + r) for (const b of h) out.push(b); }
  });
}
// The Spindle: a tether from the surface to a hub with a counterweight above, climber cars riding it
function spindle() {
  const { x, z, y, foot, top } = SPINDLE, k = new Kit(), H = top - foot, mid = (top + foot) / 2, hull = 0x8a8278, dark = 0x3e3a38;
  k.cyl(0, mid, 0, 5, 5, H, dark, { seg: 8 }); for (const sx of [-1, 1]) k.box(sx * 5.6, mid, 0, 1.2, H, 1.2, 0x6a3014, { glow: 1 });
  for (let h = foot + 150; h < top; h += 300) for (const sx of [-1, 1]) k.box(sx * 6.2, h, 0, 2.4, 7, 2.4, 0xffb060, { glow: 2 });
  k.cyl(0, y, 0, 40, 44, 70, hull, { seg: 16 }); k.cyl(0, y + 48, 0, 24, 36, 26, hull, { seg: 16 }); k.cyl(0, y - 46, 0, 30, 16, 22, dark, { seg: 16 });
  k.tor(0, y + 25, 0, 85, 6, hull, { rx: Math.PI / 2, seg: 32 }); k.tor(0, y + 25, 0, 85, 1.4, 0x7fe0d0, { rx: Math.PI / 2, seg: 32, glow: 2 }); k.box(0, y + 25, 0, 170, 4, 4, hull); k.box(0, y + 25, 0, 4, 4, 170, hull);
  k.tor(0, y + 2, 0, 44.5, 1.5, 0xffc070, { rx: Math.PI / 2, seg: 32, glow: 3 }); k.box(0, y - 15, -40, 22, 14, 6, 0x40c8d0, { glow: 2 });
  k.box(0, top - 10, 0, 54, 44, 54, dark); k.box(0, top + 14, 0, 30, 6, 30, hull); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(sx * 27, top - 10, sz * 27, 2, 30, 2, 0xff5030, { glow: 2 });
  const g = k.build({ mat: mats.hull, cast: false, receive: false }); g.position.set(x, 0, z); root.add(g);
  const boxes = [[-6, foot, -6, 6, top, 6], [-45, y - 57, -45, 45, y + 61, 45], [-91, y + 19, -91, 91, y + 31, 91], [-28, top - 32, -28, 28, top + 17, 28]].map(b => ({ x0: x + b[0], y0: b[1], z0: z + b[2], x1: x + b[3], y1: b[4], z1: z + b[5] }));
  addProvider('space', (px, pz, r, out) => { if (Math.abs(px - x) < 100 + r && Math.abs(pz - z) < 100 + r) for (const b of boxes) out.push(b); });
  const c = new Kit(); c.box(0, 0, 0, 16, 18, 16, 0x9a9088); c.box(0, 0, 0, 17, 3, 17, 0xffb060, { glow: 2 }); c.box(0, 10, 0, 10, 3, 10, dark);
  climbers = { ims: [], n: 6, i: 0 }; for (const [geo, mat] of [[c.litGeo(), mats.hull], [c.glowGeo(), mats.glow]]) { const im = new THREE.InstancedMesh(geo, mat, 6); im.frustumCulled = false; im.castShadow = im.receiveShadow = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(im); climbers.ims.push(im); }
}
export function updateOrbit(dt) {
  if (!lay) return; clock += dt;
  solidCount = 0;
  for (const a of actors) {
    const { l } = a; a.u = (a.u + a.sp * dt / l.len) % 1; const u = a.back ? 1 - a.u : a.u;
    along(l.path, u, false); if (a.back) t.negate();
    p.addScaledVector(a.w, Math.sin(Math.PI * u));
    const grown = (l.fa ? smooth(0, .06, u) : 1) * (l.fb ? smooth(1, .94, u) : 1), before = a.P.i;
    put(a.P, p, t, grown);
    if (grown > .99 && a.P.i > before) makeSolid(a.P.bounds);
  }
  const Q = lay.queue, k = clock / 24, base = Math.floor(k), f = smooth(.7, 1, k - base), lin = k - base;
  for (let i = 0; i < Q.n; i++) {
    const b = ((i - base) % Q.n + Q.n) % Q.n, bob = Math.sin(clock * .35 + i * 1.7) * 2;
    if (b === 0) { p.copy(Q.slots[0]).lerp(Q.dock, f); t.copy(Q.dock).sub(Q.slots[0]); }
    else if (b === Q.n - 1) { p.copy(Q.far).lerp(Q.slots[b - 1], lin); t.copy(Q.slots[b - 1]).sub(Q.far); }
    else { p.copy(Q.slots[b]).lerp(Q.slots[b - 1], f); t.set(-1, 0, 0); }
    p.y += bob; put(F, p, t.normalize(), b === Q.n - 1 ? smooth(0, .25, lin) : 1);
  }
  for (let r = 0; r < lay.patrols.length; r++) {
    const R = lay.patrols[r], u = (clock * 70 / R.len + r * .31) % 1;
    for (let w = 0; w < 2; w++) { const v = (u - w * 45 / R.len + 1) % 1; along(R.path, v, true); if (w) p.addScaledVector(s.crossVectors(t, UP).normalize(), 34).y -= 8; const before = D.i; put(D, p, t, 1); if (D.i > before) makeSolid(D.bounds); }
  }
  const C = climbers, H = SPINDLE.y - 75 - (SPINDLE.foot + 400);
  for (let i = 0; i < C.n; i++) { const ph = (clock * 38 / H + i / C.n) % 2, h = ph < 1 ? ph : 2 - ph; M.makeTranslation(SPINDLE.x + (i % 2 ? 7 : -7), SPINDLE.foot + 400 + h * H, SPINDLE.z); for (const im of C.ims) im.setMatrixAt(i, M); }
  for (const im of C.ims) im.instanceMatrix.needsUpdate = true;
  flush(F); flush(S); flush(D);
}
