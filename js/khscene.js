import { setSkyLight } from './sky-light.js';
import {indexStaticBatch} from './static-buffers.js';
import {graphicsLevel} from './graphics-quality.js';
import {createNaturalSet, fillPatch} from './natural-scatter.js';
import {buildGreen} from './khgreen-geometry.js';
import { buildFrontier } from './khfrontier-geometry.js';
// Kharuun's look: chunked terrain, rock and scrub, Ashwater and the landmarks, the sky and the dust. Everything made here is
// owned here and freed by dispose(), so leaving the planet gives the memory back.
import { THREE, V3, Kit, mats, clamp, smooth, sign, rng } from './core.js';
import { height, roadDist, sandiness, noise, MESAS, mesaBoxes, boulders, scrub, mulberry, SITES, EDGE, WELLS, axisDist, greenness, farBoulders, farScrub } from './khland.js';
import { buildReach } from './khreach-geometry.js';
import { REACH } from './khreach-data.js';
import { wells, cropGeo } from './khwells.js';

const _c = new THREE.Color(), _landTint=new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = V3(), _s = V3(), _e = new THREE.Euler(), UP = V3(0, 1, 0);
const WORLD_V = `vec4 kw = vec4(transformed, 1.); vec3 kn = objectNormal;
#ifdef USE_INSTANCING
  kw = instanceMatrix * kw; kn = mat3(instanceMatrix) * kn;
#endif
vKW = (modelMatrix * kw).xyz; vKN = normalize(mat3(modelMatrix) * kn);`;
const NOISE_F = `varying vec3 vKW; varying vec3 vKN;
float kh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float kv(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(kh(i),kh(i+vec2(1,0)),f.x), mix(kh(i+vec2(0,1)),kh(i+1.),f.x), f.y); }`;
const worldVary = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKW; varying vec3 vKN;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + WORLD_V); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE_F); };

// Sandstone: beds of different tone on steep faces, run-off streaks, grain, blown sand on ledges. `skirt` stains a wall's foot
function stone(strata, skirt) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0 });
  m.onBeforeCompile = s => {
    worldVary(s); s.uniforms.uStrata = { value: strata }; s.uniforms.uSkirt = { value: skirt };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uStrata, uSkirt;').replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 u = abs(vKN.x) > abs(vKN.z) ? vKW.zy : vKW.xy; float steep = 1. - smoothstep(.35, .8, vKN.y), near = 1. - smoothstep(25., 110., length(vKW - cameraPosition));
  float y = vKW.y + (kv(vKW.xz * .045) - .5) * 3.2;
  float bed = kv(vec2(y * .5, .3)), seam = smoothstep(.43, .5, abs(fract(y * .37) - .5));
  diffuseColor.rgb *= 1. + uStrata * steep * ((bed - .5) * .62 - seam * .2);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.16, .88, .72), uStrata * steep * smoothstep(.55, .8, kv(vec2(y * .21, 7.))));
  diffuseColor.rgb *= 1. - steep * .2 * smoothstep(.55, .85, kv(vec2(u.x * 1.6, u.y * .11)));
  diffuseColor.rgb *= .92 + .16 * kv(u * .9) + (kv(u * 9.) - .5) * .2 * near;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .25, .11), .6 * smoothstep(.82, .98, vKN.y) * smoothstep(.3, .7, kv(vKW.xz * .35)));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .19, .085), uSkirt * (1. - smoothstep(0., 1.5 + kv(vKW.xz * 1.7), vKW.y))); }`);
  };
  return m;
}
// Sand: wind ripples bent by noise, visible near the feet; aSand says where loose sand lies
function sand() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .97, metalness: 0 });
  m.onBeforeCompile = s => {
    worldVary(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSand; varying float vSand;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSand = aSand;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSand;\nfloat kRip;').replace('#include <color_fragment>', `#include <color_fragment>
{ float dist = length(vKW - cameraPosition), near = 1. - smoothstep(14., 75., dist); vec2 w = vKW.xz;
  kRip = (w.x * .92 + w.y * .39) * 4.2 + kv(w * .09) * 9. + kv(w * .31) * 2.6;
  diffuseColor.rgb *= 1. + near * vSand * .09 * sin(kRip);
  diffuseColor.rgb *= .9 + .2 * kv(w * .11) + (kv(w * 6.) - .5) * .22 * near;
  float pebble = smoothstep(.74, .86, kv(w * 2.3 + 17.)) * (1. - vSand) * near; diffuseColor.rgb *= 1. - .35 * pebble; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float near = 1. - smoothstep(14., 75., length(vKW - cameraPosition)); vec2 g = vec2(.92, .39) * cos(kRip) * .2 * near * vSand; normal = normalize(normal + (viewMatrix * vec4(-g.x, 0., -g.y, 0.)).xyz); }`);
  };
  return m;
}
// Canvas that stirs: aW is how free each vertex is
function cloth() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide }), time = { value: 0 };
  m.onBeforeCompile = s => { s.uniforms.uTime = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aW; uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += sin(uTime * 2.1 + position.x * 1.7 + position.z * 1.1) * .1 * aW; transformed.x += sin(uTime * 1.3 + position.z * 2.) * .05 * aW;'); };
  m.userData.time = time; return m;
}

// ---------------------------------------------------------------- terrain: a quadtree of 32x32 tiles
const ROOT = 6400, RX = -1800, RZ = -3200, N = 32, V = (N + 1) ** 2, EDGE_VERTICES = 4 * N;
const COL = { green: new THREE.Color(0x7c9a40), field: new THREE.Color(0x58782e), loam: new THREE.Color(0x8a5a38), sand: new THREE.Color(0xd8965c), pale: new THREE.Color(0xecbc82), pan: new THREE.Color(0xb0724a), road: new THREE.Color(0x8d5c40), rock: new THREE.Color(0x8c4a34), dust: new THREE.Color(0xc4835a) };
// All tiles have the same skirt and triangle topology. Share the immutable
// backing, while each tile has its own WebGL attribute and disposal lifetime.
const rim = Array.from({length: EDGE_VERTICES}, (_, i) => {
  const edge = Math.floor(i / N), j = i % N;
  return [j, j * (N + 1) + N, V - 1 - j, (N - j) * (N + 1)][edge];
});
const tileIndex = new Uint16Array((N * N + EDGE_VERTICES) * 6);
{
  let at = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * (N + 1) + i;
    tileIndex.set([k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2], at);
    at += 6;
  }
  for (let i = 0; i < rim.length; i++) {
    const next = (i + 1) % rim.length, k = rim[i], k2 = rim[next];
    tileIndex.set([k, k2, V + i, k2, V + next, V + i], at);
    at += 6;
  }
}
function tileGeo(x0, z0, size) {
  const step = size / N, total = V + EDGE_VERTICES;
  const pos = new Float32Array(total * 3), nor = new Int16Array(total * 3), col = new Uint16Array(total * 3), aS = new Float32Array(total);
  const G = new Float32Array((N + 3) * (N + 3));
  for (let j = -1; j <= N + 1; j++) for (let i = -1; i <= N + 1; i++) G[(j + 1) * (N + 3) + i + 1] = height(x0 + i * step, z0 + j * step);
  const at = (i, j) => G[(j + 1) * (N + 3) + i + 1];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const k = j * (N + 1) + i, x = x0 + i * step, z = z0 + j * step, h = at(i, j);
    const dx = (at(i + 1, j) - at(i - 1, j)) / (2 * step), dz = (at(i, j + 1) - at(i, j - 1)) / (2 * step), L = Math.hypot(dx, 1, dz);
    const off=k*3;pos[off]=x;pos[off+1]=h;pos[off+2]=z;nor[off]=Math.round(-dx/L*32767);nor[off+1]=Math.round(32767/L);nor[off+2]=Math.round(-dz/L*32767);
    const road = 1 - smooth(3, 8, roadDist(x, z)), loose = sandiness(x, z) * (1 - road), steep = smooth(.22, .55, Math.hypot(dx, dz));
    _c.copy(COL.pan).lerp(COL.dust, noise(x / 47, z / 47)).lerp(COL.sand, loose).lerp(COL.pale, loose * smooth(.45, .8, noise(x / 31 + 5, z / 31))).lerp(COL.rock, steep * (1 - loose * .7)).lerp(COL.road, road * (.75 + .25 * noise(x / 3, z / 3)));
    const town = 1 - smooth(52, 84, Math.hypot(x, z)); _c.lerp(COL.road, town * .45 * (1 - road));
    const gr = greenness(x, z) * (1 - road) * (1 - steep * .8); if (gr > 0) _c.lerp(COL.loam, gr * .5 * smooth(.4, .8, noise(x / 9, z / 9))).lerp(_landTint.copy(COL.field).lerp(COL.green, noise(x / 23 + 4, z / 23)), gr * .8);
    const sq = 1 - smooth(20, 52, Math.hypot(x - WELLS.x, z - WELLS.z)); if (sq > 0) _c.lerp(COL.pan, sq * .85).lerp(COL.road, sq * .35 * (1 - road));
    col[off]=Math.round(Math.min(1,_c.r)*65535);col[off+1]=Math.round(Math.min(1,_c.g)*65535);col[off+2]=Math.round(Math.min(1,_c.b)*65535); aS[k] = loose * (1 - town) * (1 - gr) * (1 - sq);
  }
  rim.forEach((k, n) => {
    const v = V + n, src = k * 3, dest = v * 3;
    pos.set(pos.subarray(src, src + 3), dest);
    pos[dest + 1] = pos[src + 1] - step * .8 - .5;
    nor.set(nor.subarray(src, src + 3), dest);
    col.set(col.subarray(src, src + 3), dest);
    aS[v] = aS[k];
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal',new THREE.BufferAttribute(nor,3,true));g.setAttribute('color',new THREE.BufferAttribute(col,3,true)); g.setAttribute('aSand', new THREE.BufferAttribute(aS, 1)); g.setIndex(new THREE.BufferAttribute(tileIndex,1)); g.computeBoundingSphere(); return g;
}
function terrain(group, mat) {
  const tiles = new Map(); let frame = 0;
  function tile(x0, z0, size, make) {
    const key = x0 + ',' + z0 + ',' + size; let t = tiles.get(key);
    if (!t && make) { const m = new THREE.Mesh(tileGeo(x0, z0, size), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); tiles.set(key, t = { m, used: 0 }); }
    return t;
  }
  return {
    update(cam, budget = 3, quality = 2) {
      // Keep the original near-ground sampling density at every quality: coarser
      // Low tiles visibly diverged from the authoritative terrace collision.
      // Quality changes only the distant subdivision radius.
      const minSize = 100, split = [.65, .75, .9, 1][quality];
      frame++; for (const t of tiles.values()) t.m.visible = false;
      let requested = 0;
      const touch = t => { if (t.used !== frame) { t.used = frame; requested++; } };
      const walk = (x0, z0, size) => {
        const dx = Math.max(x0 - cam.x, 0, cam.x - x0 - size), dz = Math.max(z0 - cam.z, 0, cam.z - z0 - size), d = Math.hypot(dx, dz, Math.max(0, cam.y - 20));
        const current = tile(x0, z0, size, true);
        touch(current);
        if (size > minSize && d < size * split) {
          const h = size / 2, kids = [[x0, z0], [x0 + h, z0], [x0, z0 + h], [x0 + h, z0 + h]];
          let ready = true;
          for (const [a, b] of kids) {
            let child = tile(a, b, h);
            if (!child && budget > 0) {
              budget--;
              child = tile(a, b, h, true);
            }
            if (child) touch(child);
            else ready = false;
          }
          if (ready) { for (const [a, b] of kids) walk(a, b, h); return; }
        }
        current.m.visible = true;
      };
      walk(RX, RZ, ROOT);
      // Keep active subdivision parents as well as their visible children.
      // Discard only off-route tiles beyond the small warm cache, oldest first.
      const extra = tiles.size - requested - 16;
      if (extra > 0) {
        const cold = [...tiles].filter(([, t]) => t.used !== frame).sort(([, a], [, b]) => a.used - b.used);
        for (const [key, t] of cold.slice(0, extra)) {
          t.m.removeFromParent();
          t.m.geometry.dispose();
          tiles.delete(key);
        }
      }
    },
    count: () => tiles.size,
  };
}

// ---------------------------------------------------------------- rock
const R = { rose: 0xb9603c, rust: 0x9a4a30, ochre: 0xc88450, cream: 0xd9a878, dark: 0x6e3a2a };
// A weathered prism: irregular outline, slight batter, flat top
function prism(K, x, y, z, r, h, color, rr, seg = 22) {
  const rad = [], v = [];
  for (let i = 0; i < seg; i++) rad.push(r * (.97 + rr() * .065));
  const rings = [[0, 1.1], [.14, 1.02], [.5, .99 - rr() * .025], [.56, 1.015], [.9, .985], [1, .94]];
  const P = (i, k) => { const a = i / seg * Math.PI * 2, [t, s] = rings[k], q = rad[i % seg] * s; return [x + Math.cos(a) * q, y + t * h, z + Math.sin(a) * q]; };
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < seg; i++) { const a = P(i, k), b = P(i + 1, k), c = P(i + 1, k + 1), d = P(i, k + 1); v.push(...a, ...c, ...b, ...a, ...d, ...c); }
  for (let i = 0; i < seg; i++) v.push(...P(i, rings.length - 1), x, y + h + .02, z, ...P(i + 1, rings.length - 1));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); K.add(g, color, 0, 0, 0, 1, 1, 1, { flat: true });
}
function mesas(K) {
  for (const m of MESAS) {
    const rr = mulberry(m.seed * 991); let y = height(m.x, m.z) - 4;
    m.tiers.forEach(([r, h], i) => { const H = h + (i ? 0 : 4); prism(K, m.x, y, m.z, r, H, [R.rose, R.ochre, R.rust, R.cream][(i + m.seed) % 4], rr); y += H; });
    const r = m.tiers[0][0];   // fallen blocks at the foot, within the collider's reach
    for (let i = 0; i < 14; i++) { const a = rr() * 6.283, s = 1 + rr() * r * .07, x = m.x + Math.cos(a) * r * .97, z = m.z + Math.sin(a) * r * .97; K.box(x, height(x, z) + s * .2, z, s * 1.4, s, s * 1.2, [R.rose, R.rust, R.dark][i % 3], { rx: rr(), ry: rr() * 3, rz: rr() }); }
  }
}
function horizon(K) {
  const rr = mulberry(404);
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * 6.283 + rr() * .1, d = EDGE + 230 + rr() * 330, x = Math.cos(a) * d, z = Math.sin(a) * d, r = 40 + rr() * 90, h = 25 + rr() * rr() * 130, y = height(x, z) - 25.5;
    const KK = axisDist(x, z) < EDGE + 200 ? new Kit() : K;   /* inside the stadium now: draw to nowhere, so every later rock keeps its place */
    prism(KK, x, y, z, r, h * .55 + 20, R.rust, rr, 11); if (rr() < .7) prism(KK, x + rr() * 20 - 10, y + h * .55 + 20, z + rr() * 20 - 10, r * (.3 + rr() * .4), h * .45, R.rose, rr, 9);
  }
}
function horizonEast(K) {
  const rr = mulberry(405);
  for (let n = 0, tries = 0; n < 62 && tries < 4000; tries++) {
    const x = -1700 + rr() * 5000, z = -1900 + rr() * 3400, d = axisDist(x, z);
    if (Math.hypot(x, z) < EDGE + 200 || d < EDGE + 230 || d > EDGE + 560) continue;
    n++; const r = 40 + rr() * 90, h = 25 + rr() * rr() * 130, y = height(x, z) - 25 - (n % 7) * .45; // stepped, so overlapping ring rocks never top out level
    prism(K, x, y, z, r, h * .55 + 20, R.rust, rr, 11); if (rr() < .7) prism(K, x + rr() * 20 - 10, y + h * .55 + 20, z + rr() * 20 - 10, r * (.3 + rr() * .4), h * .45, R.rose, rr, 9);
  }
}
function boulderGeo(seed) {
  const g = new THREE.IcosahedronGeometry(1, 1), a = g.attributes.position, r = mulberry(seed), seen = new Map(), col = new Float32Array(a.count * 3);
  for (let i = 0; i < a.count; i++) { const key = a.getX(i).toFixed(2) + a.getY(i).toFixed(2) + a.getZ(i).toFixed(2); let k = seen.get(key); if (k === undefined) seen.set(key, k = .68 + r() * .6); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * .72, a.getZ(i) * k); col.set([1, 1, 1], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
// dry thorn: a fan of thin blades
function tuftGeo() {
  const v = [], col = [], r = mulberry(31), base = new THREE.Color(0x6a4a2a), tip = new THREE.Color(0xc2a060);
  for (let i = 0; i < 26; i++) { const a = r() * 6.283, lean = .25 + r() * .75, h = .45 + r() * .65, x = Math.cos(a) * lean * h, z = Math.sin(a) * lean * h, w = .035, px = -Math.sin(a) * w, pz = Math.cos(a) * w; v.push(px, 0, pz, x, h, z, -px, 0, -pz); col.push(...base.toArray(), ...tip.toArray(), ...base.toArray()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3)); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- Ashwater
const W = { adobe: 0xd29a6a, pale: 0xdfb98c, clay: 0xb4704a, shade: 0x8a5236, wood: 0x6a4228, woodPale: 0x8c6440, dark: 0x2a1a14, iron: 0x70645c, rust: 0x8a4a30, teal: 0x2f6a68, cream: 0xe4d2ac, red: 0xa8432c, gold: 0xd09a3c, indigo: 0x3a4a72, jar: 0xa85c3a };
function town(sets, boxes, lamps, rr) {
  const { wall: S, metal: M, trim: T, night: L, cloths } = sets;
  const block = (x, z, w, d, h, y0 = 0) => boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y0 - .2, y1: y0 + h, z0: z - d / 2, z1: z + d / 2 });
  // one window or door on a face: n is the outward direction
  const opening = (x, y, z, n, w, h, door) => {
    const ry = Math.atan2(n[0], n[1]), o = (dx, dz) => [x + Math.cos(ry) * dx + Math.sin(ry) * dz, z - Math.sin(ry) * dx + Math.cos(ry) * dz];
    const put = (K, dx, dy, dz, ww, hh, dd, c, extra) => { const [a, b] = o(dx, dz); K.box(a, y + dy, b, ww, hh, dd, c, { ry, ...extra }); };
    put(T, 0, 0, .04, w, h, .08, W.dark, { flat: true });
    put(T, 0, h / 2 + .1, .14, w + .42, .2, .3, W.wood); for (const s of [-1, 1]) put(T, s * (w / 2 + .09), 0, .1, .16, h, .2, W.wood);
    if (door) { put(T, -w * .22, -.02, .1, w * .5, h - .08, .08, W.teal); put(T, -w * .22, .2, .16, w * .5, .08, .06, W.iron); put(S, 0, -h / 2 - .06, .5, w + .9, .14, 1, W.shade); }
    else { put(T, 0, -h / 2 - .08, .14, w + .26, .12, .3, W.woodPale); put(T, 0, 0, .1, .07, h, .05, W.wood); put(L, 0, 0, .085, w * .84, h * .84, .02, 0xffb45a, { glow: 1.3 }); if (rr() < .5) { put(T, -w / 2 - .34, 0, .08, .44, h + .06, .07, rr() < .5 ? W.teal : W.red); } }
  };
  // a flat-roofed house: battered walls, parapet, roof beams poking out, doors and windows on the street face
  const house = (x, z, w, d, h, face, c, opt = {}) => {
    S.taper(x, h / 2, z, w, h, d, .955, .955, c, { flat: true }); block(x, z, w, d, h);
    const tw = w * .955, td = d * .955;
    for (const s of [-1, 1]) { S.box(x, h + .28, z + s * (td / 2 - .18), tw, .56, .36, c, { flat: true }); S.box(x + s * (tw / 2 - .18), h + .28, z, .36, .56, td - .72, c, { flat: true }); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.taper(x + sx * (tw / 2 - .3), h + .75, z + sz * (td / 2 - .3), .7, .42, .7, .7, .7, W.pale, { flat: true });
    S.box(x, h - .34, z, tw + .24, .16, td + .24, W.shade, { flat: true });
    const along = face[1] ? tw : td, half = (face[1] ? td : tw) / 2;
    const P = (u, out) => [x + (face[1] ? u : face[0] * (half + out)), z + (face[1] ? face[1] * (half + out) : u)];
    for (let u = -along / 2 + .7; u < along / 2 - .4; u += 1.25) { const [a, b] = P(u, .22); T.cyl(a, h - .7, b, .11, .11, .75, W.wood, face[1] ? { rx: Math.PI / 2, seg: 7 } : { rz: Math.PI / 2, seg: 7 }); }
    const door = opt.door ?? 0, foot = .03;
    { const [a, b] = P(door, -(half - (face[1] ? d : w) / 2) + .0); opening(a, 1.2, b, face, 1.3, 2.3, true); }
    for (let u = -along / 2 + 1.6; u <= along / 2 - 1.5; u += 2.9) if (Math.abs(u - door) > 1.9) { const [a, b] = P(u, .02); opening(a, 2.05 + foot, b, face, .95, 1.05); if (h > 6) opening(a, 5.1, b, face, .8, .95); }
    for (const s of [-1, 1]) if (rr() < .8) { const side = face[1] ? [s, 0] : [0, s], a = side[0] ? x + side[0] * (w * .478) : x + rr() * 2 - 1, b = side[1] ? z + side[1] * (d * .478) : z + rr() * 2 - 1; opening(a, 2.2, b, side, .8, .8); }
    // roof clutter
    if (opt.roof !== false) { M.cyl(x + w * .2, h + .8, z - d * .18, .75, .75, 1.1, W.iron); M.cyl(x + w * .2, h + 1.45, z - d * .18, .2, .8, .25, W.rust); T.cyl(x - w * .24, h + 1.6, z + d * .2, .035, .05, 2.8, W.iron, { seg: 5 }); T.box(x - w * .24, h + 2.7, z + d * .2, 1.1, .05, .05, W.iron); }
  };
  // square windcatcher: the town's skyline
  const tower = (x, z, w, h) => {
    S.taper(x, h / 2, z, w, h, w, .82, .82, W.pale, { flat: true }); block(x, z, w * .95, w * .95, h);
    const t = w * .82; S.box(x, h + .12, z, t + .5, .26, t + .5, W.clay, { flat: true });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a); for (let k = -1; k <= 1; k++) T.box(x + dx * t * .43 + dz * k * t * .24, h + 1.6, z + dz * t * .43 - dx * k * t * .24, t * .13, 2.6, t * .09, W.clay, { ry: a, flat: true }); }
    T.box(x, h + 1.5, z, t * .55, 2.7, t * .55, W.dark, { flat: true }); S.box(x, h + 3.1, z, t + .2, .45, t + .2, W.pale, { flat: true }); S.taper(x, h + 3.6, z, t * .8, .6, t * .8, .4, .4, W.clay, { flat: true });
    for (const y of [h * .42, h * .68]) opening(x, y, z + (w * (1 - y / h * .18)) / 2, [0, 1], .55, .8);
  };
  const jar = (x, z, s) => { T.cyl(x, s * .45, z, s * .34, s * .22, s * .9, W.jar, { seg: 9 }); T.cyl(x, s * .98, z, s * .2, s * .34, s * .16, W.jar, { seg: 9 }); };
  const crate = (x, z, s, y = 0, ry = 0) => { T.box(x, y + s / 2, z, s, s, s, W.woodPale, { ry }); for (const k of [-1, 1]) T.box(x, y + s / 2 + k * s * .36, z, s * 1.04, s * .1, s * 1.04, W.wood, { ry }); if (!y) block(x, z, s, s, s); };
  const barrel = (x, z, c = W.rust) => { M.cyl(x, .55, z, .42, .42, 1.1, c, { seg: 10 }); for (const y of [.25, .85]) M.cyl(x, y, z, .45, .45, .08, W.iron, { seg: 10 }); block(x, z, .8, .8, 1.1); };
  const post = (x, z, h = 4.2) => { T.cyl(x, h / 2, z, .08, .14, h, W.wood, { seg: 7 }); T.box(x, h, z, .9, .1, .1, W.iron); M.cyl(x + .4, h - .34, z, .24, .2, .42, W.iron, { seg: 8 }); L.box(x + .4, h - .34, z, .34, .3, .34, 0xffc070, { glow: 2.4 }); lamps.push([x + .4, h - .5, z, 0xffb268]); block(x, z, .3, .3, h); };
  // a sagging striped awning between four posts; `high` is the back edge
  const awning = (x, z, w, d, y, back, a, b, sag = .35) => {
    const nu = 8, nv = 6, p = (i, j) => { const u = i / nu, v = j / nv; return [x - w / 2 + u * w, y + back * (1 - v) - Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * sag - Math.sin(u * Math.PI) * .12, z - d / 2 + v * d, Math.sin(u * Math.PI) * Math.sin(v * Math.PI) + (j === nv ? .5 : 0)]; };
    for (let i = 0; i < nu; i++) { _c.set(i % 2 ? a : b); for (let j = 0; j < nv; j++) { const q = [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i, j), p(i + 1, j + 1), p(i + 1, j)]; for (const v of q) cloths.push(v[0], v[1], v[2], _c.r, _c.g, _c.b, v[3]); } }
    for (const [sx, sz, hh] of [[-1, -1, y + back], [1, -1, y + back], [-1, 1, y], [1, 1, y]]) { T.cyl(x + sx * w / 2, hh / 2, z + sz * d / 2, .07, .09, hh, W.wood, { seg: 6 }); block(x + sx * w / 2, z + sz * d / 2, .24, .24, hh); }
  };

  // the street faces: north side looks south (+z), south side looks north (-z)
  house(-19, -19, 12, 9, 5, [0, 1], W.adobe); house(-4, -17, 7, 7, 3.6, [0, 1], W.clay, { door: 1.2, roof: false }); house(-31, -26, 9, 8, 7, [0, 1], W.pale, { door: -2 });
  house(-16, 23, 11, 10, 6.6, [0, -1], W.clay, { door: -2.2 }); house(27, 23, 13, 9, 4.4, [0, -1], W.pale, { door: 2 }); house(45, 19, 9, 9, 8, [0, -1], W.adobe, { door: 0 });
  house(-34, 27, 10, 8, 3.8, [1, 0], W.adobe, { door: 0 }); house(-2, 38, 9, 8, 4.2, [0, -1], W.clay, { door: 1 }); house(30, 42, 12, 10, 5, [0, -1], W.adobe, { door: -3 }); house(8, -39, 10, 9, 4.6, [0, 1], W.pale, { door: 0 }); house(55, -40, 9, 9, 5.5, [-1, 0], W.clay, { door: 0 });
  tower(14, 34, 5.6, 14); tower(-8, -35, 5, 17); tower(57, 13, 4.4, 11);

  // the long hall under a vault of old hull plate
  { const x = 46, z = -22, len = 15, r = 6;
    for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * Math.PI, pw = Math.PI * r / 9 + .12; for (let k = 0; k < 3; k++) M.box(x - len / 2 + len / 6 + k * len / 3, 1.2 + Math.sin(a) * r * .8 + rr() * .06, z + Math.cos(a) * r, len / 3 - .06, .18, pw, [W.iron, W.rust, 0x8a8078, 0x60706c][(i + k * 2) % 4], { rx: Math.atan2(Math.cos(a) * .8, Math.sin(a)) }); }
    for (const s of [-1, 1]) { S.box(x, .7, z + s * (r - .05), len, 1.6, .8, W.adobe, { flat: true }); S.box(x + s * (len / 2 - .25), 2.3, z, .5, 4.6, r * 1.6, W.clay, { flat: true }); S.box(x + s * (len / 2 - .25), 5.1, z, .5, 1.3, r, W.clay, { flat: true }); }
    opening(x - len / 2, 1.3, z, [-1, 0], 1.8, 2.5, true); for (const s of [-1, 1]) opening(x - len / 2, 2.4, z + s * 3, [-1, 0], .9, .9);
    block(x, z, len, r * 2, 5.4);
    const s = sign('THE LAST LADLE', 6, '#ffd79a', { ratio: 5, bg: '#3a2016' }); s.material.color.setScalar(.9); s.position.set(x - len / 2 - .08, 3.9, z); s.rotation.y = -Math.PI / 2; sets.signs.push(s);
  }
  // the town cistern and its hand pump, in the square
  { const x = SITES.well.x, z = SITES.well.z;
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; S.box(x + Math.cos(a) * 3.3, .45, z + Math.sin(a) * 3.3, 1.35, .9, .55, i % 2 ? W.pale : W.adobe, { ry: -a + Math.PI / 2 }); }
    for (const [w, d] of [[6.4, 3.4], [3.4, 6.4], [5.4, 5.4]]) block(x, z, w, d, .9);
    T.cyl(x, .06, z, 3.1, 3.1, .1, 0x4a2c1c, { seg: 16 });
    for (const s of [-1, 1]) T.box(x + s * 3.3, 2.2, z, .24, 3.4, .24, W.wood); T.box(x, 3.9, z, 7, .24, .24, W.wood); M.tor(x, 3.3, z, .55, .06, W.iron, { rs: 5, seg: 14 }); T.cyl(x, 2.4, z, .025, .025, 1.8, W.dark, { seg: 4 }); T.cyl(x, 1.5, z, .34, .28, .5, W.woodPale, { seg: 9 });
    M.cyl(x + 3.9, .8, z + 1.6, .3, .36, 1.6, W.teal, { seg: 9 }); M.cyl(x + 3.9, 1.7, z + 1.6, .09, .09, .5, W.iron, { rz: 1.1, seg: 6 });
    for (let i = 0; i < 6; i++) jar(x - 4.3 + rr() * 1.2, z - 3 + i * .7 + rr() * .3, .7 + rr() * .5);
  }
  // water tanks on legs, and the pipes that should be feeding the square
  for (const [x, z] of [[-37, -13], [58, 31], [-38, 41]]) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.box(x + sx * 1.7, 2, z + sz * 1.7, .22, 4, .22, W.wood);
    for (const s of [-1, 1]) { T.box(x, 2, z + s * 1.7, 4.3, .12, .12, W.wood, { rz: s * .78 }); }
    M.cyl(x, 6, z, 2.5, 2.5, 4, W.rust, { seg: 14 }); M.cyl(x, 8.35, z, .3, 2.6, .8, W.iron, { seg: 14 }); for (const y of [4.3, 6, 7.7]) M.cyl(x, y, z, 2.56, 2.56, .14, W.iron, { seg: 14 }); block(x, z, 4, 4, 8);
  }
  for (const [x0, z0, x1, z1] of [[-37, -11, -37, -3.6], [-37, -3.6, 4, -3.6], [58, 29, 58, 6], [58, 6, 12, 5]]) { const L2 = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); M.cyl((x0 + x1) / 2, .28, (z0 + z1) / 2, .17, .17, L2, W.iron, { rx: Math.PI / 2, ry: a, seg: 7 }); for (let k = 2; k < L2; k += 6) T.box(x0 + (x1 - x0) * k / L2, .12, z0 + (z1 - z0) * k / L2, .5, .24, .5, W.shade); }

  // Nim Tarry's counter
  awning(4, 19.4, 7, 5, 2.9, .9, W.red, W.cream);
  T.box(4, .55, 17.6, 5.4, 1.1, .8, W.woodPale); T.box(4, 1.14, 17.6, 5.7, .1, 1, W.wood); block(4, 17.6, 5.5, .9, 1.15);
  for (let i = 0; i < 7; i++) { const x = 1.7 + i * .75; if (i % 3 === 0) crate(x, 17.6, .38, 1.19, rr()); else T.cyl(x, 1.36, 17.6, .1 + rr() * .1, .14, .34, [W.jar, W.teal, W.gold, W.indigo][i % 4], { seg: 8 }); }
  for (let i = 0; i < 3; i++) T.box(1.4, 1.1 + i * .7, 22.2, .1, .1, .1, W.wood); T.box(4, 1.9, 22.3, 6, .1, .6, W.woodPale); T.box(4, 1.1, 22.3, 6, .1, .6, W.woodPale); for (let i = 0; i < 16; i++) jar(1.4 + (i % 8) * .72, 22.3, .34), T.sph(1.4 + (i % 8) * .72, i < 8 ? 1.3 : 2.1, 22.3, .34, .3, .34, [W.gold, W.teal, W.red, W.cream][i % 4]);
  crate(8.4, 19, .9); crate(8.5, 20.1, .7); crate(8.45, 19.2, .6, .9, .4); barrel(-.2, 20.5, W.teal);

  // Juno Karsh's yard: a lean-to, a hoist and half a dozen engines' worth of parts
  awning(19, -26, 9, 6, 3.4, .6, W.indigo, W.gold, .25);
  T.box(19, .5, -28.3, 7, 1, .9, W.wood); block(19, -28.3, 7, .9, 1);
  for (let i = 0; i < 9; i++) M.cyl(16 + i * .72, 1.18 + rr() * .1, -28.3, .09 + rr() * .1, .12, .3 + rr() * .3, [W.iron, W.rust][i % 2], { rz: rr() * 1.6, seg: 7 });
  M.cyl(13.4, .8, -23, .9, .9, 1.7, W.rust, { rz: Math.PI / 2, seg: 12 }); M.cyl(12.4, .8, -23, .66, .8, .5, W.iron, { rz: Math.PI / 2, seg: 12 }); M.cyl(14.5, .8, -23, .4, .5, .6, W.iron, { rz: Math.PI / 2, seg: 10 }); block(13.4, -23, 2.6, 1.9, 1.7);
  T.box(28.5, 2.6, -27, .34, 5.2, .34, W.iron); T.box(27, 5.1, -27, 3.6, .24, .24, W.iron); T.cyl(25.4, 4.3, -27, .03, .03, 1.6, W.dark, { seg: 4 }); M.box(25.4, 3.3, -27, .7, .55, .55, W.rust); block(28.5, -27, .5, .5, 5.2);
  for (let i = 0; i < 4; i++) M.tor(27.3, .2 + i * .34, -20.5, .55, .19, 0x2c2422, { rx: Math.PI / 2, rs: 6, seg: 14 }); block(27.3, -20.5, 1.4, 1.4, 1.5);
  barrel(24.4, -28.5); barrel(25.4, -28.2, W.teal); barrel(12, -27.4); crate(12.2, -25.6, .9);

  // landing apron
  { const x = SITES.pad.x, z = SITES.pad.z;
    M.cyl(x, .02, z, 11, 11.4, .3, 0x6a5e56, { seg: 24 }); M.tor(x, .19, z, 9.4, .16, W.gold, { rx: Math.PI / 2, rs: 4, seg: 40 }); for (let i = 0; i < 4; i++) M.box(x, .18, z, 7, .04, .5, W.cream, { ry: i * Math.PI / 4 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39; M.box(x + Math.cos(a) * 10.6, .28, z + Math.sin(a) * 10.6, .34, .36, .34, W.iron); L.box(x + Math.cos(a) * 10.6, .5, z + Math.sin(a) * 10.6, .22, .1, .22, 0xffa050, { glow: 2.2 }); }
    boxes.push({ x0: x - 7.8, x1: x + 7.8, y0: -1, y1: .17, z0: z - 7.8, z1: z + 7.8 });
    M.cyl(x - 6, 1.25, z - 13, 1.15, 1.15, 4.4, W.cream, { rz: Math.PI / 2, seg: 12 }); for (const s of [-1, 1]) { M.box(x - 6 + s * 1.6, .35, z - 13, .4, .7, 2, W.iron); M.cyl(x - 6 + s * 2.3, 1.25, z - 13, .5, 1.15, .4, W.rust, { rz: s * -Math.PI / 2, seg: 12 }); } block(x - 6, z - 13, 4.8, 2.3, 2.4);
    post(x + 9, z - 12); post(x + 9, z + 12); crate(x + 6, z + 14, 1.1); crate(x + 7.3, z + 14.4, .8); barrel(x + 4.6, z + 14.2);
  }
  // street lamps
  for (const [x, z] of [[-24, -7], [-4, 8], [20, -8], [36, 8], [55, -7], [18, 16]]) post(x, z);
  // wash lines strung between houses, benches, jars by the doors
  for (const [x, y, z, w] of [[-9, 4.2, 30, 9], [36, 3.8, 31, 10], [-27, 4.6, -12, 8]]) { T.box(x, y, z, w, .03, .03, W.dark); for (let i = 0; i < 5; i++) { _c.set([W.cream, W.red, W.indigo, W.gold, W.teal][(i + (x > 0 ? 2 : 0)) % 5]); const cx = x - w / 2 + .9 + i * w / 5.4, dw = .5 + rr() * .5, dh = .6 + rr() * .7; for (const v of [[0, 0, 0], [0, -dh, 1], [dw, -dh, 1], [0, 0, 0], [dw, -dh, 1], [dw, 0, 0]]) cloths.push(cx + v[0], y + v[1], z, _c.r, _c.g, _c.b, v[2]); } }
  for (const [x, z] of [[-22, -13], [-7, -12.6], [-14, 17], [23, 17.6], [44, 13.6], [6, -33.6], [-28, -21]]) { jar(x, z, .9); jar(x + .6, z + .1, .6); }
  for (const [x, z] of [[2, -8], [15, 8]]) { T.box(x, .5, z, 2.4, .12, .55, W.woodPale); for (const s of [-1, 1]) T.box(x + s, .24, z, .12, .48, .5, W.wood); block(x, z, 2.4, .6, .55); }
  awning(-6, -10.6, 5, 2.4, 2.7, .5, W.teal, W.cream, .2); awning(45, 12.6, 6, 3, 2.9, .7, W.gold, W.red, .25);
  // broken ring wall of scavenged plate
  for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283, x = Math.cos(a) * 68, z = Math.sin(a) * 68; if (Math.abs(z) < 12 || rr() < .32) continue; const h = 1.3 + rr() * 1.3, c = [W.iron, W.rust, 0x8a7a68, 0x5c6a66][Math.floor(rr() * 4)]; M.box(x, h / 2 - .1, z, 5.6, h, .28, c, { ry: -a + Math.PI / 2, rz: (rr() - .5) * .08 }); T.cyl(x, (h + .3) / 2, z, .12, .14, h + .3, W.wood, { seg: 6 }); if (Math.abs(Math.cos(a)) > .92) block(x, z, .6, 5.6, h); else if (Math.abs(Math.sin(a)) > .92) block(x, z, 5.6, .6, h); else for (let k = -2; k <= 2; k++) block(x - Math.sin(a) * k * 1.15, z + Math.cos(a) * k * 1.15, .9, .9, h); }
  // the east gate: two ribs of a scrapped hull, and the town's name
  for (const s of [-1, 1]) { const z = s * 8; M.box(66, 3, z, 1.1, 6, 1.1, W.rust, { flat: true }); M.tor(66, 6, z - s * 3, 3, .45, W.iron, { ry: Math.PI / 2, arc: Math.PI / 2, rx: 0, rs: 6, seg: 16, ...(s > 0 ? {} : { rz: Math.PI / 2 }) }); block(66, z, 1.2, 1.2, 6); post(63, s * 11); }
  M.box(66, 9, 0, .8, .7, 10.4, W.rust); for (const s of [-1, 1]) T.cyl(66, 8.1, s * 3.6, .04, .04, 1.2, W.dark, { seg: 4 });
  { const s = sign('ASHWATER', 8.6, '#ffdca8', { ratio: 4.6, bg: '#402418' }); s.material.color.setScalar(.95); s.position.set(66.5, 7.5, 0); s.rotation.y = Math.PI / 2; sets.signs.push(s); }
}

// ---------------------------------------------------------------- landmarks
function landmarks(sets, boxes, lamps, rr) {
  const { metal: M, trim: T, night: L, wall: S } = sets;
  const block = (x, y, z, w, h, d) => boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y - 1, y1: y + h, z0: z - d / 2, z1: z + d / 2 });
  // the Broken Back: a hauler that came down and broke in two
  { const { x, z } = SITES.wreck, skin = [0x8a7e72, 0x9a5a3c, 0x6c6660, 0xb09a7a];
    const barrelRun = (cx, cz, n, step, yaw, tilt) => { for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * step, px = cx + Math.cos(yaw) * u, pz = cz - Math.sin(yaw) * u, py = 4.2 + u * tilt; M.tor(px, py, pz, 6, .42, W.rust, { ry: yaw + Math.PI / 2, rs: 6, seg: 26 }); for (let k = 0; k < 9; k++) { if (rr() < .24) continue; const a = -.5 + k / 8 * 4.1, c = Math.cos(a) * 6.15, s = Math.sin(a) * 6.15; M.box(px + Math.sin(yaw) * c, py + s, pz + Math.cos(yaw) * c, step * .96, 2.9, .24, skin[Math.floor(rr() * 4)], { ry: yaw, rx: -a }); } block(px, 0, pz, step * 1.05, Math.min(11, py + 6), 11); } };
    barrelRun(x - 14, z - 3, 5, 4.6, .16, .12); barrelRun(x + 17, z + 5, 4, 4.6, -.28, -.1);
    for (const s of [-1, 1]) { M.cyl(x + 30, 3.4 + s * .6, z + 8.4 + s * 3.6, 2.6, 1.7, 5, 0x4a4440, { rz: Math.PI / 2, ry: -.28, seg: 14 }); M.tor(x + 32.5, 3.4 + s * .6, z + 9.1 + s * 3.6, 2.5, .28, W.iron, { ry: Math.PI / 2 - .28, rs: 6, seg: 20 }); }
    block(x + 30, 0, z + 8.4, 6, 6, 12);
    M.wedge(x - 30, 3, z - 6, 8, 5.4, 11, .45, .5, 0x9a5a3c, { ry: Math.PI / 2 + .16, rz: .1 }); T.box(x - 33.4, 4.2, z - 6.4, .3, 1.4, 6, W.dark, { ry: .16 }); block(x - 30, 0, z - 6, 11, 6, 8);
    M.plate([[0, 0], [15, 3], [14, 6], [0, 9]], 2.2, .5, 0x8a7e72, { x: x - 8, z: z + 6, rx: -.2, rz: .1 }); M.plate([[0, 0], [11, -2], [12, 1], [0, 6]], 6.5, .5, 0x9a5a3c, { x: x - 6, z: z - 17, rx: .4 });
    for (let i = 0; i < 34; i++) { const a = rr() * 6.283, d = 14 + rr() * 30, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d * .7, s = .5 + rr() * 2; M.box(px, height(px, pz) + .1, pz, s * 1.6, .16 + rr() * .3, s, skin[i % 4], { ry: rr() * 3, rx: rr() * .5 - .25, rz: rr() * .5 - .25 }); }
    // the scavengers' camp beside it
    T.cyl(x - 4, .2, z + 19, .9, 1, .35, 0x4a3a30, { seg: 10 }); L.sph(x - 4, .5, z + 19, .7, .5, .7, 0xff8a30, { glow: 2.6 }); lamps.push([x - 4, 1.4, z + 19, 0xff8a40]);
    for (const [dx, dz] of [[-9, 21], [1, 23]]) { T.wedge(x + dx, 1, z + dz, 3.4, 2, 3.4, .1, .05, 0x8a6a48, { dy: -.45 }); block(x + dx, 0, z + dz, 3, 1.4, 3); }
  }
  // the Condenser Mast: a water-taking tower, now metered
  { const { x, z } = SITES.mast, y = height(x, z);
    S.cyl(x, y + .5, z, 9, 10, 1.4, W.pale, { seg: 8 });
    for (let k = 0; k < 7; k++) { const yy = y + 1.2 + k * 7.6, r0 = 4.6 - k * .48, r1 = 4.6 - (k + 1) * .48; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, b = a + Math.PI / 2, p0 = V3(Math.cos(a) * r0, 0, Math.sin(a) * r0), p1 = V3(Math.cos(a) * r1, 7.6, Math.sin(a) * r1), q1 = V3(Math.cos(b) * r1, 7.6, Math.sin(b) * r1); for (const [from, to, th] of [[p0, p1, .28], [p0, q1, .12], [p1, q1, .14]]) { const mid = from.clone().add(to).multiplyScalar(.5), dir = to.clone().sub(from), len = dir.length(); _q.setFromUnitVectors(UP, dir.normalize()); _e.setFromQuaternion(_q); M.cyl(x + mid.x, yy + mid.y, z + mid.z, th, th, len, W.iron, { rx: _e.x, ry: _e.y, rz: _e.z, seg: 5 }); } } }
    for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + k * .5, yy = y + 24 + k * 8.5, r = 6.4 - k * .7; M.box(x + Math.cos(a) * r, yy, z + Math.sin(a) * r, 3.6 - k * .4, 4.6, .12, k % 2 ? W.cream : 0x9aa8a0, { ry: -a + .5 }); M.box(x + Math.cos(a) * r * .55, yy, z + Math.sin(a) * r * .55, r, .14, .14, W.iron, { ry: -a }); }
    M.cyl(x, y + 28, z, .8, .8, 56, W.teal, { seg: 9 }); M.cyl(x, y + 57, z, 2.2, .6, 2.4, W.cream, { seg: 12 }); L.sph(x, y + 59, z, .9, .9, .9, 0xff5040, { glow: 3 });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; block(x + Math.cos(a) * 4.6, y + .4, z + Math.sin(a) * 4.6, .9, 8, .9); }
    block(x, y + 1, z, 1.8, 12, 1.8); for (const [w, d] of [[17, 7], [7, 17], [13, 13]]) boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y - 2, y1: y + 1.2, z0: z - d / 2, z1: z + d / 2 });
    // the Dominion's meter on the feed pipe
    M.cyl(x + 6.6, y + 1.7, z + 2.4, .34, .34, 6.4, W.teal, { rz: Math.PI / 2, seg: 8 }); M.box(x + 7.4, y + 2.1, z + 2.4, 1.3, 1.6, 1.1, 0x2b2b35); M.box(x + 7.4, y + 3, z + 2.4, 1.5, .2, 1.3, 0x8f8aa0); L.box(x + 8.07, y + 2.3, z + 2.4, .04, .34, .6, 0xa06bff, { glow: 2.8 }); block(x + 7.4, y + 1.2, z + 2.4, 1.4, 1.9, 1.2);
  }
  // the listening dish on the Needle
  { const { x, z } = SITES.needle, top = height(x, z) - 4 + 26 + 24 + 26 + 22;
    M.cyl(x, top + 3, z, .5, .8, 6, W.iron, { seg: 8 }); for (let i = 0; i < 11; i++) { const a = i / 14 * 6.283; M.box(x + Math.cos(a) * 3.4, top + 7.4 + Math.sin(a) * 1.3, z + Math.sin(a) * 3.4, 2.1, .2, 6.6, i % 3 ? 0x9a8a76 : W.rust, { ry: -a + Math.PI / 2, rx: -.42 }); } L.sph(x, top + 10.5, z, .7, .7, .7, 0x7fd8c8, { glow: 2.2 });
  }
  // cairns and marker poles along the tracks, so the way is never lost
  for (const [x, z] of [[92, -11], [150, -33], [232, -86], [330, -180], [86, -60], [46, -176], [-70, -228], [-212, -300], [-330, -436]]) { const y = height(x, z); for (let i = 0; i < 3; i++) S.box(x, y + .25 + i * .42, z, 1.1 - i * .28, .42, 1 - i * .26, W.clay, { ry: rr() * 3 }); T.cyl(x, y + 1.9, z, .05, .07, 1.6, W.wood, { seg: 5 }); T.box(x + .28, y + 2.5, z, .55, .34, .04, W.red); }
}

// ---------------------------------------------------------------- sky and dust
function skyDome(U) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunCol; uniform float uNight, uTime; varying vec3 vD;
float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); float a=h(vec3(i,1.)), b=h(vec3(i+vec2(1,0),1.)), c=h(vec3(i+vec2(0,1),1.)), d=h(vec3(i+1.,1.)); return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
void main(){
  vec3 d = normalize(vD); float up = max(d.y, 0.);
  vec3 c = mix(uHor, uTop, pow(up, .55));
  float s = max(dot(d, uSun), 0.);
  c += uSunCol * (pow(s, 6.) * .22 + pow(s, 80.) * .5) * (1. - uNight * .8);
  c += uSunCol * smoothstep(.99935, .99965, dot(d, uSun)) * 9. * (1. - uNight);
  // the broken ring Kharuun carries, and its one pale moon
  vec3 rn = normalize(vec3(.42, .62, -.66)); float off = dot(d, rn) - .28; float ring = smoothstep(.052, .0, abs(off)) * (.55 + .45 * sin(off * 520.)) * smoothstep(.02, .2, d.y);
  c = mix(c, c + vec3(.34, .25, .2) * (.5 + uNight * .3), ring * (.55 + .45 * n(vec2(atan(d.z, d.x) * 9., off * 40.))));
  vec3 md = normalize(vec3(-.55, .48, -.68)); float mm = smoothstep(.99925, .99945, dot(d, md)); float lit = smoothstep(-.4, .6, dot(normalize(d - md), normalize(vec3(.7, .4, .2))));
  c = mix(c, vec3(.82, .72, .66) * (.35 + .75 * lit) * (.75 + .5 * n(d.xy * 190.)), mm * (.5 + .4 * uNight));
  float haze = exp(-up * 16.); c = mix(c, uHor * 1.04, haze * .75);
  float cl = n(vec2(d.x, d.z) / (up + .09) * 1.6 + uTime * .004) * .6 + n(vec2(d.x * 3., d.z * 9.) / (up + .12) + uTime * .006) * .4;
  c = mix(c, uHor * 1.18 + uSunCol * .12 * s, smoothstep(.56, .86, cl) * smoothstep(.01, .12, up) * (1. - smoothstep(.3, .75, up)) * .55);
  vec3 q = floor(d * 260.); c += step(.9972, h(q)) * uNight * smoothstep(.0, .25, up) * vec3(.9, .92, 1.) * (.4 + .6 * h(q + 3.));
  if (d.y < 0.) c = mix(uHor, uHor * .55, min(1., -d.y * 4.));
  gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  m.scale.setScalar(4000); m.frustumCulled = false; m.renderOrder = 90; return m; // last of the opaque world, at the far plane: only visible sky is shaded
}
function dustCloud() {
  const n = 420, pos = new Float32Array(n * 3), r = mulberry(77); for (let i = 0; i < n; i++) pos.set([(r() - .5) * 60, r() * r() * 9, (r() - .5) * 60], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: .16, map: new THREE.CanvasTexture(cv), transparent: true, opacity: .42, depthWrite: false })); m.frustumCulled = false; return m;
}
function clothGeo(list) {
  const n = list.length / 7, p = new Float32Array(n * 3), c = new Float32Array(n * 3), w = new Float32Array(n);
  for (let i = 0; i < n; i++) { p.set(list.slice(i * 7, i * 7 + 3), i * 3); c.set(list.slice(i * 7 + 3, i * 7 + 6), i * 3); w[i] = list[i * 7 + 6]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aW', new THREE.BufferAttribute(w, 1)); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- the whole scene
const DAY = { top: new THREE.Color(0x4f7fa4), hor: new THREE.Color(0xe8bd8c), sun: new THREE.Color(0xffd6a0) }, DUSK = { top: new THREE.Color(0x3d3358), hor: new THREE.Color(0xd96c38), sun: new THREE.Color(0xff8440) }, NIGHT = { top: new THREE.Color(0x0a1024), hor: new THREE.Color(0x2c2436), sun: new THREE.Color(0x8ca2d8) };

export function buildScene() {
  const group = new THREE.Group(), own = [], boxes = [], lamps = [], rr = rng(20261);
  const M = { sand: sand(), rock: stone(1, 0), wall: stone(.16, .7), cloth: cloth(), night: new THREE.MeshBasicMaterial({ vertexColors: true }), leaf: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: THREE.DoubleSide }), water: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .1, metalness: .45 }), crop: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }) };
  own.push(...Object.values(M));
  // Existing shared exact indexing preserves triangle order; compact normalized
  // colors/normals reduce the GPU buffer footprint without moving surfaces. Clear the
  // transient Kit arrays immediately once their immutable batches are made.
  const finish=(k,glow=false)=>{const geo=indexStaticBatch(glow?Kit.merge(k.g,false,false):Kit.merge(k.l,true));if(glow)k.g.length=0;else k.l.length=0;return geo;};
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
  const ground = terrain(group, M.sand);

  const sets = { wall: new Kit(), metal: new Kit(), trim: new Kit(), night: new Kit(), cloths: [], signs: [] };
  town(sets, boxes, lamps, rr); landmarks(sets, boxes, lamps, rr);
  add(new THREE.Mesh(finish(sets.wall), M.wall));
  add(new THREE.Mesh(finish(sets.metal), mats.hull));
  add(new THREE.Mesh(finish(sets.trim), mats.lit));
  add(new THREE.Mesh(clothGeo(sets.cloths), M.cloth));sets.cloths.length=0;
  const nightMesh = new THREE.Mesh(finish(sets.night,true), M.night); group.add(nightMesh);
  for (const s of sets.signs) group.add(s);

  // Verdant Wells: its own meshes in its own group, switched off when the player is far away
  const wg = new THREE.Group(), WL = wells(boxes, lamps, mulberry(6007)), spinners = [],wellSigns=WL.signs; group.add(wg);
  const wmesh = (k, mat, cast = true) => { const m = new THREE.Mesh(k, mat); m.castShadow = cast; m.receiveShadow = true; wg.add(m); return m; };
  wmesh(finish(WL.S), M.wall); wmesh(finish(WL.M), mats.hull); wmesh(finish(WL.T), mats.lit); wmesh(finish(WL.A), M.leaf); wmesh(finish(WL.Wt), M.water, false); wmesh(clothGeo(WL.cloths), M.cloth);WL.cloths.length=0; wg.add(new THREE.Mesh(finish(WL.L,true), M.night));
  for (const s of WL.signs) wg.add(s);
  for (const r of WL.rotors) { const m = wmesh(WL.rotorGeo, mats.hull); m.position.set(r.x, r.y, r.z); m.userData.spin = r.spin; spinners.push(m); }
  const cg = cropGeo(), crops = new THREE.InstancedMesh(cg, M.crop, WL.fields.length); crops.receiveShadow = true; crops.frustumCulled = false;
  WL.fields.forEach((f, i) => { _q.setFromAxisAngle(UP, f.yaw); crops.setMatrixAt(i, _m.compose(_p.set(f.x, f.y - .05, f.z), _q, _s.set(f.s, f.s * f.sy, f.s))); crops.setColorAt(i, f.c); }); wg.add(crops);WL.fields.length=0;
  wg.visible = false;
  const reach = buildReach(); group.add(reach.group); boxes.push(...reach.boxes);
  const frontier=buildFrontier(); for(const {g} of frontier.groups)group.add(g);boxes.push(...frontier.boxes);
  const green=buildGreen();for(const {g} of green.groups)group.add(g);group.add(green.roadMesh);boxes.push(...green.boxes);own.push(...green.owned);

  const rock = new Kit(); mesas(rock); add(new THREE.Mesh(finish(rock), M.rock));
  const far = new Kit(); horizon(far); horizonEast(far); add(new THREE.Mesh(finish(far), M.rock), false);
  for (const m of MESAS) boxes.push(...mesaBoxes(m));

  const SCREE = { x: 150, z: -270, r: 120 };
  const stones = [...boulders(), ...farBoulders()], tints = [new THREE.Color(R.rose), new THREE.Color(R.rust), new THREE.Color(R.ochre)];
  // The Redscar scree, north-east of Ashwater: its boulders and thorn are drawn by the natural kit (natural-habitats.js
  // 'kharuun') instead of the old lumps and fans. Collision below still reads the whole stones list.
  const nat = createNaturalSet('kharuun', { quality: 2, seed: 17 }); group.add(nat.group);
  const inScree = b => Math.hypot(b.x - SCREE.x, b.z - SCREE.z) < SCREE.r;
  for (const b of stones) if (inScree(b)) {
    // big stones are CC0 Poly Haven scans (natural-scans.js), small ones the generated sandstone
    const name = b.s > 2.4 ? 'scanBoulders' : b.s > 1.2 ? ['scanRidge', 'scanTumble'][b.v % 2] : b.s > .9 ? 'caprock' : 'sandstone';
    nat.add('rock', name, b.x, height(b.x, b.z) + b.s * .05, b.z, b.s * (name === 'scanBoulders' ? .45 : .8), b.yaw, b.tone);
  }
  for (let v = 0; v < 3; v++) {
    const list = stones.filter(b => b.v === v && !inScree(b)), m = new THREE.InstancedMesh(boulderGeo(91 + v * 7), M.rock, list.length);
    list.forEach((b, i) => { const y = height(b.x, b.z); _q.setFromAxisAngle(UP, b.yaw); m.setMatrixAt(i, _m.compose(_p.set(b.x, y + b.s * .22, b.z), _q, _s.setScalar(b.s))); m.setColorAt(i, _c.copy(tints[Math.floor(b.tone * 3)]).multiplyScalar(.85 + b.tone * .3)); });
    add(m);
  }
  for (const b of stones) if (b.s > 1.1) { const y = height(b.x, b.z), w = b.s * .72; boxes.push({ x0: b.x - w, x1: b.x + w, y0: y - 1, y1: y + b.s * .8, z0: b.z - w, z1: b.z + w }); }

  // thorn scrub is only placed near the camera; the list is refilled as it moves
  const allScrub = [...scrub(), ...farScrub()];
  for (const b of allScrub) if (inScree(b)) nat.add('shrub', b.s > .9 ? 'saltbush' : 'thorn', b.x, height(b.x, b.z) - .05, b.z, b.s * (b.s > .9 ? .75 : .9), b.yaw, b.s / 1.3);
  const clearOfStone = (x, z, pad) => !stones.some(b => Math.hypot(b.x - x, b.z - z) < b.s + pad * .5) && roadDist(x, z) > 9 && !MESAS.some(m => Math.hypot(m.x - x, m.z - z) < m.tiers[0][0] + 8);
  const understory = fillPatch(nat, { seed: 9031, cx: SCREE.x, cz: SCREE.z, rx: SCREE.r, ground: height, clear: clearOfStone, plan: [
    { family: 'formation', names: ['hoodoo', 'ledge'], n: 5, s: [.8, 1.25], pad: 14 }, { family: 'tree', names: ['ashwood', 'emberthorn'], n: 14, s: [.85, 1.2], pad: 9 },
    { family: 'plant', names: ['spearleaf', 'driedreed'], n: 48, s: [.8, 1.2], pad: 2.6 }, { family: 'cover', names: ['drygrass', 'gravel'], n: 90, s: [.9, 1.3], pad: 1.4 } ] });
  // formations are big enough to bump into: a box inside each foot, like the boulders over 1.1 m
  for (const f of understory) if (f.family === 'formation') { const w = (f.name === 'ledge' ? 3.2 : 1.7) * f.s; boxes.push({ x0: f.x - w, x1: f.x + w, y0: f.y - 1, y1: f.y + (f.name === 'ledge' ? 4 : 7) * f.s, z0: f.z - w, z1: f.z + w }); }
  const bushes = allScrub.filter(b => !inScree(b)), tufts = new THREE.InstancedMesh(tuftGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), 320); tufts.frustumCulled = false; own.push(tufts.material); group.add(tufts); const at = V3(1e9, 0, 0);
  function refill(cam, quality) {
    nat.setQuality(quality); nat.update(cam, true);
    const limit = [120, 220, 320, 320][quality];
    let n = 0; for (const b of bushes) { if (n >= limit) break; if (Math.abs(b.x - cam.x) > 170 || Math.abs(b.z - cam.z) > 170) continue; _q.setFromAxisAngle(UP, b.yaw); tufts.setMatrixAt(n++, _m.compose(_p.set(b.x, height(b.x, b.z) - .05, b.z), _q, _s.setScalar(b.s))); }
    tufts.count = n; tufts.instanceMatrix.needsUpdate = true; at.copy(cam);
  }

  // water in the cistern, once the line runs again
  const wm = new THREE.MeshStandardMaterial({ color: 0x3a8a92, roughness: .08, metalness: .5 }); own.push(wm);
  const water = new THREE.Group(), pool = new THREE.Mesh(new THREE.CircleGeometry(3.05, 24), wm); pool.rotation.x = -Math.PI / 2; pool.position.set(SITES.well.x, .62, SITES.well.z); water.add(pool);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 1.1, 7), wm); spout.position.set(SITES.well.x + 3, 1.05, SITES.well.z + 1.4); spout.rotation.z = .5; water.add(spout); water.visible = false; group.add(water);

  const U = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: V3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uNight: { value: 0 }, uTime: { value: 0 } };
  const sky = skyDome(U); group.add(sky);
  const dust = dustCloud(); group.add(dust);
  const drift = V3();
  let lastTier;

  return {
    group, boxes, lamps, water, ground,
    update(dt, cam, time, quality = 2) {
      const tier = graphicsLevel(quality);
      ground.update(cam, 2, tier); frontier.update(cam);green.update(cam);
      reach.group.visible = Math.hypot(cam.x - REACH.x, cam.z - REACH.z) < 850;
      const near=Math.hypot(cam.x-WELLS.x,cam.z-WELLS.z)<1500;wg.visible=near;
      if(near){for(const m of spinners){m.visible=Math.hypot(m.position.x-cam.x,m.position.z-cam.z)<200;if(m.visible)m.rotation.x+=dt*m.userData.spin*(.8+.5*Math.sin(time*.31));}
        for(const s of wellSigns)s.visible=Math.hypot(s.position.x-cam.x,s.position.z-cam.z)<165;}

      if (tier !== lastTier || Math.hypot(cam.x - at.x, cam.z - at.z) > 24) refill(cam, tier);
      nat.update(cam);
      lastTier = tier;
      dust.geometry.setDrawRange(0, [120, 240, 420, 420][tier]);
      M.cloth.userData.time.value = time; U.uTime.value = time;
      drift.x += dt * 3.2; drift.z += dt * 1.3;
      const wrap = v => ((v % 60) + 90) % 60 - 30; dust.position.set(cam.x, height(cam.x, cam.z), cam.z);
      const p = dust.geometry.attributes.position; if (dt) { for (let i = 0; i < p.count; i++) p.setXYZ(i, wrap(p.getX(i) + dt * 3.2), p.getY(i), wrap(p.getZ(i) + dt * 1.3)); p.needsUpdate = true; }
      sky.position.copy(cam);
    },
    // the hour: sun, fog and sky colours. Returns the exposure to use
    light(env, lights, scene, low) {
      const an = env.t * Math.PI * 2, e = Math.cos(an), el = e * .6 + .1;
      env.sunDir.value.set(Math.sin(an) * .78, el, .5).normalize();
      const day = smooth(.12, .42, el), night = 1 - smooth(-.14, .12, el); env.night.value = night;
      const mix = k => _c.copy(NIGHT[k]).lerp(DUSK[k], 1 - night).lerp(DAY[k], day);
      U.uTop.value.copy(mix('top')); U.uHor.value.copy(mix('hor')); U.uSunCol.value.copy(mix('sun')); U.uSun.value.copy(env.sunDir.value); U.uNight.value = night;
      env.fogCol.copy(U.uHor.value).lerp(U.uTop.value, .16);
      lights.sun.color.copy(U.uSunCol.value); lights.sun.intensity = night > .7 ? .85 : 3.4 * (.35 + .65 * day) * (1 - night * .6);
      lights.dir ||= V3(); lights.dir.copy(env.sunDir.value); if (night > .7) lights.dir.set(-.45, .72, -.52).normalize(); else if (lights.dir.y < .16) lights.dir.y = .16, lights.dir.normalize();
      lights.hemi.color.copy(U.uTop.value).lerp(U.uHor.value, .5); lights.hemi.groundColor.set(0x9a5a38).multiplyScalar(1 - night * .65); lights.hemi.intensity = .95 + night * .45;
      if (low) { lights.hemi.intensity *= 1.4 + .9 * night; lights.sun.intensity *= 1 + .5 * night; }
      scene.fog.color.copy(env.fogCol); scene.fog.density = .00072;
      M.night.color.setScalar(.12 + .88 * night); dust.material.color.copy(env.fogCol).multiplyScalar(1.25); dust.material.opacity = .42 * (1 - night * .7);
      setSkyLight({ zenith: U.uTop.value, horizon: U.uHor.value, ground: _c.set(0x9a5a38).multiplyScalar(1 - night * .93), sun: env.sunDir.value, glow: U.uSunCol.value, glowPower: .5 * (1 - night), gain: 1 + 10 * night ** 4 });
      scene.environmentIntensity = .26 + .16 * (1 - night);
      return (.94 + night * .2) * (low ? 1.12 : 1);
    },
    dispose() {
      group.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } });
      nat.dispose(); for (const m of own) m.dispose(); sky.material.dispose(); dust.material.dispose(); group.removeFromParent();
    },
  };
}
