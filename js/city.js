// Veyra: endless streamed city, sky, day cycle and air traffic.
import { setSkyLight } from './sky-light.js';
import { THREE, G, V3, Kit, rng, hash2, clamp, lerp, smooth, C, mats, textTexture } from './core.js';
import { roots, addProvider } from './world.js';
import { trafficGeos } from './ships.js';
import { DISTRICTS } from './districts.js';
import { LOOKS } from './looks.js';
import { urbanU } from './urban.js';
import { orbitFor } from './universe.js';
import { STAR } from './celestial.js';
import { liftLane } from './metro-plan.js';
import { cityCellReserved } from './city-reservations.js';
import { updateFacades, releaseFacades } from './district-facades.js';
import { createStaticDormancy } from './static-buffers.js';
import { createCityDetailResidency } from './city-detail-residency.js';
import { retireGpuResource } from './gpu.js';

export const CH = 320, FLOOR = -900, TOP = 5200;
const root = roots.city;
// Only persistent authored place batches. The streamed skyline already
// releases instance buffers, and leased/dynamic content keeps its own
// lifecycle. Pack while the city is hidden, never on the active world.
const sleepingCity = createStaticDormancy({
  canSuspend: () => G.zone !== 'city' && !root.visible,
  releaseGpu: retireGpuResource,
  onError: error => globalThis.VBTelemetry?.capture('city-static-archive', error),
});
const detailError = error => globalThis.VBTelemetry?.capture('city-detail-archive', error);
const sleepingDetails = createCityDetailResidency({
  archiveFor: allowed => createStaticDormancy({
    canSuspend: () => G.zone==='city' && root.visible && allowed(),
    releaseGpu: retireGpuResource, onError: detailError,
  }),
  onError: detailError,
});
export const cityDetailMemory=()=>sleepingDetails.stats();
export function tickCityDetailMemory(eye, {ground, speed, flightBoost, thermal}) {
  if(G.zone==='city')sleepingDetails.tick({places:G.places,eye,scene:root.parent??root,ground,speed,flightBoost,thermal});
}
export function ensureCityDetailVisible(detail){sleepingDetails.ensureVisible(detail);}
export function ensureCityDetailsDrawn(){if(G.zone==='city')sleepingDetails.beforeDraw();}
export const cityStaticMemory = () => sleepingCity.stats();
export function restoreCityStatics() { sleepingCity.resume(); }
export function prepareCityStatics() { return sleepingCity.active ? sleepingCity.resumeAsync() : true; }
export function archiveCityStatics() {
  // Already dormant detail records change owner without expanding or
  // copying them. The ordinary exact city restore now covers both.
  sleepingDetails.transferInto(sleepingCity);
  sleepingCity.suspend(G.places.filter(p => p.zone === 'city' && p.group).map(p => p.group), root.parent ?? root, {extend:true});
}
export const env = { night: { value: 0 }, sunDir: { value: V3(0, 1, 0) }, fogCol: new THREE.Color(), t: 0.70 }; // t: 0 noon .25 dusk .5 midnight .75 dawn

// ------------------------------------------------------------ building shader
const bmat = new THREE.MeshLambertMaterial({ color: 0xffffff });
bmat.onBeforeCompile = s => {
  s.uniforms.uNight = env.night;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN2; flat varying float vS;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vW=(instanceMatrix*vec4(position,1.)).xyz; vN2=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))); vS=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);
#endif`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uNight; varying vec3 vW; varying vec3 vN2; flat varying float vS; vec3 emi=vec3(0.);
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 a=abs(vN2); float dist=length(vViewPosition);
 if(a.y<.6){
  float u=a.x>a.z?vW.z:vW.x; float sw=floor(vS*3.); vec2 cell=sw<1.?vec2(3.2,4.):sw<2.?vec2(6.4,4.):vec2(2.2,5.5);
  vec2 g=vec2(u,vW.y)/cell, id=floor(g), f=fract(g); vec2 fw=fwidth(g); float lod=smoothstep(.16,.6,max(fw.x,fw.y));
  vec2 aa=fw*.7+.001; vec2 m0=smoothstep(vec2(.14,.26)-aa,vec2(.14,.26)+aa,f)*(1.-smoothstep(vec2(.86,.84)-aa,vec2(.86,.84)+aa,f)); float win=m0.x*m0.y;
  float block=h21(floor(vec2(u/26.,vW.y/34.))+vS*17.); float dens=mix(.07,.5,block*block)*mix(.55,1.,vS);
  float fh=h21(vec2(id.y,floor(u/41.)+vS*29.)); dens=fh>.8?min(.92,dens*3.2):fh<.42?dens*.5:dens*1.3;
  float bay=3.+floor(h21(vec2(vS*57.,3.))*5.); float pier=step(mod(id.x,bay),.5); win*=1.-pier;
  float r=h21(id+vS*91.); float on=step(1.-dens,r)*(1.-pier);
  vec3 warm=mix(vec3(1.,.58,.25),vec3(1.,.82,.58),h21(id.yx+3.)); vec3 cool=vec3(.45,.8,1.); vec3 wc=mix(warm,cool,step(.86,h21(id+7.)));
  float w=mix(win*on,.36*dens,lod);
  vec2 wq=(f-vec2(.14,.26))/vec2(.72,.58); float near=1.-smoothstep(.02,.09,max(fw.x,fw.y)), rr=h21(id*1.7+vS*13.);
  float room=mix(.38,1.25,smoothstep(0.,1.,wq.y)); room*=1.-.75*smoothstep(.035,.02,abs(wq.x-.5)); room*=wq.y>1.-rr*rr*.8?.42:1.; room*=1.-.7*step(.72,h21(id+31.))*step(wq.y,.62)*smoothstep(.13,.1,length((wq-vec2(.2+.6*rr,.3))*vec2(1.,.5))); w*=mix(1.,room,near*win);
  float glass=mix(win,.42*(1.-1./bay),lod);
  diffuseColor.rgb*=mix(1.,.42,glass);
  float fine=1.-smoothstep(.04,.2,max(fw.x,fw.y));
  diffuseColor.rgb*=1.+pier*(1.-lod)*.22; diffuseColor.rgb*=1.+fine*(.3*step(f.y,.09)-.3*step(.9,f.y));
  diffuseColor.rgb*=1.-fine*.45*win*step(.72,wq.y); diffuseColor.rgb*=1.-fine*.25*pier*step(.42,abs(f.x-.5));
  diffuseColor.rgb*=mix(vec3(1.14,1.,.86),vec3(.86,.99,1.14),h21(vec2(vS*71.,7.)))*(.86+.28*h21(vec2(vS*13.,1.)));
  float pan=h21(floor(vec2(u/13.,vW.y/21.))+vS*5.); diffuseColor.rgb*=.8+.3*pan;
  float ledge=smoothstep(.93,.99,fract(vW.y/42.))*(1.-smoothstep(300.,1200.,dist)); diffuseColor.rgb*=1.-.45*ledge;
  emi+=wc*w*mix(.12,1.55,uNight)*mix(mix(.4,1.65,h21(id*2.3+vS*7.)),1.,lod);
  float sel=step(.62,fract(vS*7.31)); float su=abs(fract(u/31.+vS)-.5)*31.; float fs=fwidth(u)+.05;
  float strip=(1.-smoothstep(.35,.35+fs,su))*(.35/(.35+fs)); vec3 nc=vS<.33?vec3(1.,.36,.12):vS<.66?vec3(.1,.85,.8):vec3(1.,.72,.3);
  emi+=nc*strip*sel*mix(.35,2.6,uNight);
 } else { float p=h21(floor(vW.xz/9.)); diffuseColor.rgb*=.72+.35*p; float st=h21(floor(vW.xz/2.3)); diffuseColor.rgb*=1.-.14*st*(1.-smoothstep(60.,200.,dist)); vec2 q=abs(fract(vW.xz/9.)-.5); diffuseColor.rgb*=1.-.3*smoothstep(.46,.49,max(q.x,q.y))*(1.-smoothstep(150.,600.,dist)); }
 float deep=clamp((vW.y+900.)/950.,0.,1.); diffuseColor.rgb*=mix(.22,1.,deep);
 emi+=vec3(.95,.3,.08)*exp(-(vW.y+900.)/150.)*.55+vec3(.5,.13,.06)*exp(-(vW.y+900.)/420.)*.22;
}`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=emi;');
};
const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

const unit = {
  box: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
  taper: (() => { const g = new THREE.CylinderGeometry(0.42, 0.7072, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed().translate(0, 0.5, 0); g.computeVertexNormals(); return g; })(),
  oct: (() => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1).toNonIndexed().translate(0, 0.5, 0); g.computeVertexNormals(); return g; })(),
  cone: (() => { const g = new THREE.CylinderGeometry(0.06, 0.5, 1, 10, 1).toNonIndexed().translate(0, 0.5, 0); g.computeVertexNormals(); return g; })(),
};
const CAP = { box: 15000, taper: 2600, oct: 4200, cone: 1800, glow: 5200 };
const inst = {}, SEED = 64;
// The skyline's instance buffers hold what the current view draws, not the Ultra ceiling: room() enlarges one as a
// rebuild fills it, and an empty or departing city gives its buffers back. dispose() drops the old GPU copies.
function resize(m, size) {
  const matrix = new Float32Array(size * 16), color = new Float32Array(size * 3), n = Math.min(size, m.instanceMatrix.count);
  matrix.set(m.instanceMatrix.array.subarray(0, n * 16)); color.set(m.instanceColor.array.subarray(0, n * 3)); m.dispose();
  m.instanceMatrix = new THREE.InstancedBufferAttribute(matrix, 16); m.instanceColor = new THREE.InstancedBufferAttribute(color, 3);
}
const room = (m, k, cap) => { const have = m.instanceMatrix.count; if (k >= have) resize(m, Math.min(cap, Math.ceil(have * 1.5))); };
const empty = m => { m.count = 0; if (m.instanceMatrix.count > SEED) resize(m, SEED); };
export const cityInstanceBytes = () => [...Object.values(inst), ...det].reduce((n, m) => n + m.instanceMatrix.array.byteLength + m.instanceColor.array.byteLength, 0);
// Authored masses that stand among the seeded towers (metropolitan-fabric.js adds them once): rows like a chunk's own, drawn in the same instanced calls.
export const standing = [];
export const cityDrawn = () => Object.fromEntries(Object.entries(inst).map(([k, m]) => [k, m.count]));
for (const k in CAP) {
  const m = inst[k] = new THREE.InstancedMesh(k === 'glow' ? unit.box : unit[k], k === 'glow' ? glowMat : bmat, SEED);
  m.setColorAt(0, new THREE.Color(1, 1, 1)); m.name = 'skyline'; m.frustumCulled = false; m.count = 0; root.add(m);
}

// ------------------------------------------------------------ billboards
const ADS = ['NOODLE 88\nopen forever', 'ORBIT LINE\nleave today', 'HALO TONIC', 'VANTA\nthrusters', 'SLEEP HIGHER\nLark Towers', 'ORDER\nis comfort', 'MOTHER VANT\nbuys anything', 'FISH?\nfish'];
const ADC = ['#ff8a4a', '#58e0d8', '#ffd36b', '#ff5a6a', '#b9f0ff', '#b48bff', '#ffb35a', '#7dffc0'];
const adMesh = ADS.map((t, i) => {
  const tex = textTexture(t, { color: ADC[i], w: 512, h: 512, bg: '#0b0c14' });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex }), 70);
  m.material.color.setScalar(1.5); m.frustumCulled = false; m.count = 0; root.add(m); return m;
});

// Close-range facade detail (ledges, balconies, pipes, blade signs): plain instanced boxes, only built for the nearest chunks.
const detG = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), DCAP = [12000, 3000];
const det = [new THREE.MeshStandardMaterial({ roughness: .75, metalness: .25 }), new THREE.MeshBasicMaterial()].map((m, i) => { const q = new THREE.InstancedMesh(detG, m, SEED); q.name = 'skyline'; q.frustumCulled = false; q.setColorAt(0, new THREE.Color(1, 1, 1)); q.count = 0; root.add(q); return q; });
// Giant projected adverts that hang in the canyons
const holoT = { value: 0 }, holo = ['koi', 'world', 'bloom'].map((kind, i) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 4; x.translate(128, 112);
  if (kind === 'koi') { x.beginPath(); x.moveTo(-84, 10); x.quadraticCurveTo(-30, -62, 48, 0); x.lineTo(92, -44); x.lineTo(80, 4); x.lineTo(96, 48); x.lineTo(48, 12); x.quadraticCurveTo(-30, 66, -84, 10); x.stroke(); for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(-34 + k * 17, 3, 20, -1.1, 1.1); x.stroke(); } x.beginPath(); x.arc(-60, 0, 5, 0, 7); x.fill(); }
  if (kind === 'world') { x.beginPath(); x.arc(0, 0, 62, 0, 7); x.stroke(); for (const k of [.35, .75]) { x.beginPath(); x.ellipse(0, 0, 62 * k, 62, 0, 0, 7); x.stroke(); x.beginPath(); x.moveTo(-62 * Math.sqrt(1 - k * k), 62 * k); x.lineTo(62 * Math.sqrt(1 - k * k), 62 * k); x.moveTo(-62 * Math.sqrt(1 - k * k), -62 * k); x.lineTo(62 * Math.sqrt(1 - k * k), -62 * k); x.stroke(); } x.lineWidth = 7; x.beginPath(); x.ellipse(0, 0, 104, 24, -.35, 0, 7); x.stroke(); }
  if (kind === 'bloom') for (let k = 0; k < 8; k++) { x.save(); x.rotate(k * Math.PI / 4); x.beginPath(); x.ellipse(0, -50, 20, 40, 0, 0, 7); x.stroke(); x.restore(); }
  x.font = '800 34px "Saira Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.fillText(['SILVER KOI', 'LEAVE VEYRA', 'NIGHT BLOOM'][i], 0, 128);
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: holoT, map: { value: new THREE.CanvasTexture(cv) }, col: { value: new THREE.Color(['#ff7a4a', '#4fd8ff', '#ff5ab0'][i]) } },
    vertexShader: 'varying vec2 u; varying float d,s; void main(){ u=uv; vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.); d=-w.z; s=instanceMatrix[3].x*.13+instanceMatrix[3].z*.07; gl_Position=projectionMatrix*w; }',
    fragmentShader: 'uniform sampler2D map; uniform float t; uniform vec3 col; varying vec2 u; varying float d,s; void main(){ float j=step(.985,fract(sin(floor(t*9.+s)*91.7)*437.))*.03*sin(u.y*60.); vec2 q=vec2(gl_FrontFacing?u.x:1.-u.x,u.y)+vec2(j,0.); float a=texture2D(map,q).r, g=texture2D(map,q,4.).r; float l=.72+.28*sin(u.y*240.-t*6.); float e=smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x)*smoothstep(0.,.08,u.y); gl_FragColor=vec4(col*(a*2.6+g*1.1+.05)*l*e*smoothstep(1500.,300.,d)*(.9+.1*sin(t*2.+s)),1.); }' }), 40);
  m.frustumCulled = false; m.count = 0; m.renderOrder = 3; root.add(m); return m;
});

// ------------------------------------------------------------ chunk generation
// Authored skyline reservations are explicit; see city-reservations.js.
const cache = new Map(), detailCache = new Map(), BASE_CACHE_LIMIT = 1024, DETAIL_CACHE_LIMIT = 48;
const PAL = [0x8c8078, 0x6f7a80, 0x9a7f6a, 0x5c6470, 0x7d6a6a, 0xa89a88, 0x4f5a5e, 0x86705e];
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), f = x - xi, g = y - yi, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (a, b) => hash2(a, b) / 4294967296; return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); }
// Render detail is only used in the closest 21 cells at quality 2, and never
// at quality 0. Keep its descriptors out of the collision/map and skyline cache.
const getRecent = (m, k) => { const v = m.get(k); if (v) { m.delete(k); m.set(k, v); } return v; };
const retain = (m, k, v, limit) => { m.set(k, v); if (m.size > limit) m.delete(m.keys().next().value); };
export function cityCacheStats() { return { base: cache.size, detail: detailCache.size, baseLimit: BASE_CACHE_LIMIT, detailLimit: DETAIL_CACHE_LIMIT }; }
export function chunk(ix, iz, detail = false) {
  const key = ix + ',' + iz;
  let c = getRecent(cache, key), d = detail ? getRecent(detailCache, key) : null;
  if (c && (!detail || d)) return detail ? { ...c, d } : c;
  const generated = generateChunk(ix, iz, detail);
  if (detail) { d = generated.d; retain(detailCache, key, d, DETAIL_CACHE_LIMIT); }
  if (!c) { c = { ...generated, d: [] }; retain(cache, key, c, BASE_CACHE_LIMIT); }
  return detail ? { ...c, d } : c;
}
function generateChunk(ix, iz, detail) {
  const c = { i: [], boxes: [], ads: [], d: [], h: [] };
  const r = rng(hash2(ix, iz)), X = (ix + 0.5) * CH, Z = (iz + 0.5) * CH;
  if (cityCellReserved(ix, iz)) return c;
  const add = (s, x, y, z, w, h, d, col, solidf = 1) => {
    c.i.push([s, x, y, z, w, h, d, col]);
    if (solidf) { const k = s === 'box' ? 0.5 : s === 'cone' ? 0.22 : 0.44; c.boxes.push({ x0: x - w * k, x1: x + w * k, y0: y, y1: y + h, z0: z - d * k, z1: z + d * k }); }
  };
  const near = Math.min(...DISTRICTS.map(d => Math.hypot(d.cx - ix, d.cz - iz)));
  const n = vnoise(ix * 0.17 + 40, iz * 0.17 + 9), n2 = vnoise(ix * 0.5, iz * 0.5);
  const base = 90 + 620 * Math.pow(n, 2.2) + 160 * n2;
  const roofBits = (x, y, z, w, d, col) => {
    for (let k = 0; k < 3; k++) { const bw = 5 + r() * 14; add('box', x + (r() - .5) * (w - bw), y, z + (r() - .5) * (d - bw), bw, 3 + r() * 9, bw * (.6 + r() * .6), col); }
    if (r() < .55) { const H = 25 + r() * 70; add('box', x + (r() - .5) * w * .5, y, z + (r() - .5) * d * .5, 1.4, H, 1.4, 0x555a62); const t = c.i[c.i.length - 1]; add('glow', t[1], y + H, t[3], 2.4, 2.4, 2.4, 0xff3a22, 0); }
    if (r() < .3) { const e = .5, W = Math.min(w, d) * .5; for (const s of [-1, 1]) { add('glow', x + s * W / 2, y + .05, z, e, .3, W, 0x47e6d8, 0); add('glow', x, y + .05, z + s * W / 2, W, .3, e, 0x47e6d8, 0); } }
  };
  // facade detail uses its own random stream so the towers themselves never move
  const q = rng(hash2(ix + 911, iz - 377)), D = detail ? (...a) => c.d.push(a) : () => {}, TR = [0x4a5058, 0x6a5a4c, 0x7a848a, 0x54484a, 0x8a7a66], NE = [0xff7a3a, 0x43e0d4, 0xff4f86, 0xffc65a, 0x8f7bff];
  const dress = (x, z, w, d, y0, y1) => {
    const lo = Math.max(y0, -240), H = y1 - lo; if (H < 16 || w < 18) return; const tc = TR[Math.floor(q() * 5)], gap = Math.max(24 + q() * 30, H / 9);
    for (let y = lo + gap * q(), n = 0; y < y1 - 6 && n < 9; y += gap * (.8 + q() * .6), n++) D(0, x, y, z, w + 1.8, 1.1, d + 1.8, tc);
    D(0, x, y1 - 2.4, z, w + 1.3, 2.3, d + 1.3, tc);
    if (q() < .55) for (const a of [-1, 1]) for (const b of [-1, 1]) D(0, x + a * w / 2, lo, z + b * d / 2, 2.6, H - .2, 2.6, tc);
    for (let f = 0; f < 4; f++) {
      const L = f < 2 ? d : w, sg = f % 2 ? 1 : -1, put = (g, u, out, y, a, h, t, col) => f < 2 ? D(g, x + sg * (w / 2 + out), y, z + u, t, h, a, col) : D(g, x + u, y, z + sg * (d / 2 + out), a, h, t, col);
      const u = (q() - .5) * L * .6, y = lo + q() * H * .6, k = q(), room = y1 - y;
      if (k < .36) { const a = 7 + q() * 7, st = 7 + q() * 3, n = Math.min(8, Math.floor(room / st)); for (let i = 0; i < n; i++) { put(0, u, 1.3, y + i * st, a, .5, 2.6, tc); put(0, u, 2.5, y + i * st + 1.3, a, .16, .16, 0x9aa0a6); if (q() < .4) put(1, u, 1.3, y + i * st - .12, a * .7, .1, .3, 0xffb768); } }
      else if (k < .58) { const n = 2 + Math.floor(q() * 3); for (let i = 0; i < n; i++) put(0, u + i * 2.1, .7, lo, .9, H * (.4 + q() * .55), 1.1, i % 2 ? tc : 0x7a5a44); put(0, u + n, .9, y, n * 2.4, 1.4, 1.8, 0x3f444b); }
      else if (k < .8 && room > 22) { const n = Math.min(7, 3 + Math.floor(q() * 5)), h = n * 4.6 + 2, col = NE[Math.floor(q() * 5)]; if (h < room) { put(0, u, 3.4, y, .8, h, 5.6, 0x1b1d24); for (let i = 0; i < n; i++) { put(1, u, 3.4 + (q() - .5) * 1.2, y + 1.4 + i * 4.6, 1, 1, 2 + q() * 2, col); put(1, u, 3.4 + (q() - .5) * 2.4, y + 2.6 + i * 4.6, 1, 2, .7, col); } } }
      else { const n = 4 + Math.floor(q() * 5); for (let i = 0; i < n; i++) put(0, (q() - .5) * L * .8, .8, lo + q() * H * .9, 3.2, 2.2, 1.7, 0x8a8f94); }
    }
    for (let i = 0; i < 3; i++) D(0, x + (q() - .5) * w * .7, y1, z + (q() - .5) * d * .7, .35, 6 + q() * 16, .35, 0x3a3e44);
  };
  const tower = (x, z, w, d, top) => {
    const col = PAL[Math.floor(r() * PAL.length)], style = r();
    if (style < .16 && top > 40) { add('oct', x, FLOOR, z, w, top - FLOOR, w, col); add(r() < .5 ? 'cone' : 'oct', x, top, z, w * .72, 40 + r() * 120, w * .72, col); add('oct', x, top - 60 - r() * 90, z, w * 1.16, 9, w * 1.16, 0x6a6f76); return; }
    if (style < .3 && top > 160) { add('box', x, FLOOR, z, w, top * .35 - FLOOR, d, col); add('taper', x, top * .35, z, w * .96, top * .65 + 60, d * .96, col); add('glow', x, top + 60, z, 2.5, 46, 2.5, 0xffb060, 0); return; }
    let y = FLOOR, cw = w, cd = d; const tiers = top > 260 ? 3 : top > 60 ? 2 : 1, hs = [.62, .85, 1];
    for (let t = 0; t < tiers; t++) {
      const y1 = FLOOR + (top - FLOOR) * (tiers === 1 ? 1 : hs[t + 3 - tiers]); add('box', x, y, z, cw, y1 - y, cd, col); dress(x, z, cw, cd, y, y1); y = y1;
      if (t < tiers - 1) { add('glow', x, y - 1, z, cw + .6, .7, cd + .6, r() < .5 ? 0xffa040 : 0x3fc8c0, 0); cw *= .62 + r() * .22; cd *= .62 + r() * .22; }
    }
    if (r() < .5) for (const s of [-1, 1]) add('box', x + s * (cw / 2 + 2), top - 120 - r() * 60, z + (r() - .5) * cd * .5, 5, 90 + r() * 60, 9, col);   // buttresses
    roofBits(x, top, z, cw, cd, 0x5a5f68);
    if (top > 60) {
      const u = rng(hash2(Math.round(x * 3) + 17, Math.round(z * 3) - 5)), v = u(), hue = [0xffa040, 0x3fc8c0, 0xa06bff, 0xd8e2ff][Math.floor(u() * 4)];
      if (v < .3) add('glow', x, top - 3, z, cw + .9, 1.6, cd + .9, hue, 0);
      else if (v < .5) for (const s of [-1, 1]) add('glow', x + s * (cw / 2 + .4), top - 42, z + s * (cd / 2 + .4), 3.2, 40, 3.2, hue, 0);
    }
  };
  const H = () => { let h = base * (.35 + r() * .95); if (r() < .13) h = -80 - r() * 420; if (r() < .05) h *= 2; return Math.min(h, 1900); };
  if (r() < .17) {
    const t = H() * 1.5 + 60; tower(X, Z, 190, 190, t);
    for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) if (r() < .7) tower(X + a * 88, Z + b * 88, 44, 44, t * (.3 + r() * .4));
  } else {
    const hs = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const w = 66 + r() * 40, d = 66 + r() * 40, t = H(); hs.push(t); tower(X + a * 58, Z + b * 58, w, d, t); }
    if (r() < .6) { const y = Math.min(hs[0], hs[2]) * .5 - 40 * r(); add('box', X, y, Z - 58, 70, 7, 12, 0x6f7a80); add('glow', X, y + 1, Z - 58, 70, .5, 12.4, 0xffc070, 0); }
    if (r() < .6) { const y = Math.min(hs[2], hs[3]) * .5 - 90 * r(); add('box', X + 58, y, Z, 12, 7, 70, 0x6f7a80); }
  }
  if (r() < .42) { const k = Math.floor(r() * 8), w = 34 + r() * 30, y = 30 + r() * 200, s = r() < .5 ? 1 : -1, side = r() < .5; const o = 58 + 54; c.ads.push(side ? [k, X + s * o, y, Z + (r() - .5) * 90, w, s * Math.PI / 2] : [k, X + (r() - .5) * 90, y, Z + s * o, w, s > 0 ? 0 : Math.PI]); }
  if (q() < .26) c.h.push([Math.floor(q() * 3), X + CH / 2, 60 + q() * 460, Z + CH / 2, 60 + q() * 50, Math.PI / 4 + Math.floor(q() * 4) * Math.PI / 2]);
  return c;
}
addProvider('city', (x, z, r, out) => {
  const a = Math.floor((x - r) / CH), b = Math.floor((x + r) / CH), c = Math.floor((z - r) / CH), d = Math.floor((z + r) / CH);
  for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const k = chunk(i, j).boxes; for (let n = 0; n < k.length; n++) out.push(k[n]); }
});

// ground glow far below
const floorMesh = new THREE.Mesh(new THREE.CircleGeometry(19000, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6b2a12 }));
floorMesh.material.onBeforeCompile = s => {
  s.uniforms.uNight = env.night;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uNight; varying vec3 vW;
float fh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+1.),f.x),f.y);}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 p=vW.xz; float fw=max(fwidth(p.x),fwidth(p.y));
  float quarter=fn(p/1900.), block=fn(p/640.+3.);
  vec2 g=p/80., id=floor(g), f=abs(fract(g)-.5); float near=1.-smoothstep(12.,60.,fw);
  float roof=mix(.5,fh(id),near);
  vec2 st=abs(fract(p/320.)-.5)*320.; float street=(1.-smoothstep(6.,6.+fw*1.5,min(160.-st.x,160.-st.y)))*clamp(14./(fw+1.),0.,1.);
  float art=1.-smoothstep(.006,.006+fw/1400.,abs(fn(p/1300.+vec2(fn(p/700.),7.))-.5));
  vec3 base=diffuseColor.rgb*(.45+.8*roof)*(.6+.8*quarter); base=mix(base,base*vec3(.55,.85,1.05),smoothstep(.55,.75,block));
  base*=1.-.45*street;
  float lit=mix(.11,step(.86,fh(floor(p/19.)))*.8,1.-smoothstep(4.,16.,fw))*(.35+1.3*smoothstep(.35,.75,block));
  vec3 lamps=vec3(1.,.52,.2)*(lit+street*.5+art*.9)+vec3(.15,.85,.8)*art*smoothstep(.6,.8,quarter);
  diffuseColor.rgb=base+lamps*mix(.14,.75,uNight); }`);
};
root.add(floorMesh);

const _m = new THREE.Matrix4(), _c = new THREE.Color(), _q = new THREE.Quaternion(), _up = V3(0, 1, 0), _p = V3(), _s = V3();
let last = '', job = null;
export const cityStreamPending = () => !!job;
export function releaseCityChunks() {
  cache.clear(); detailCache.clear(); last = ''; job = null; releaseFacades();
  // Shared geometry and materials stay; the instance buffers are filled again on return.
  for (const m of [...Object.values(inst), ...det]) empty(m);
  // ZoneSession changes visibility before the scheduled first archive block.
  // A rollback/fast return cancels this work without replacing the scene.
  archiveCityStatics();
}
function* rebuild(cx, cz, R) {
  const n = {}, order = []; for (const k in inst) n[k] = 0; const an = ADS.map(() => 0), dn = [0, 0], hn = [0, 0, 0], DR = [-1, 2, 5, 8][G.quality];
  for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) if (i * i + j * j <= R * R + 2) order.push([i * i + j * j, i, j]);
  order.sort((a, b) => a[0] - b[0]);
  for (const [d2, i, j] of order) chunk(cx + i, cz + j, d2 <= DR), (order.cnt = (order.cnt || 0) + 1) % 14 === 0 && (yield);
  // commit in one go so nothing flickers
  const place = (s, x, y, z, w, h, d, col) => {
    const k = n[s]; if (k >= CAP[s]) return; n[s]++; room(inst[s], k, CAP[s]);
    const e = inst[s].instanceMatrix.array, o = k * 16; e.fill(0, o, o + 16); e[o] = w; e[o + 5] = h; e[o + 10] = d; e[o + 12] = x; e[o + 13] = y; e[o + 14] = z; e[o + 15] = 1;
    _c.set(col); if (s === 'glow') _c.multiplyScalar(2.2); inst[s].setColorAt(k, _c);
  };
  for (const b of standing) if (Math.hypot(b[1] / CH - cx - .5, b[3] / CH - cz - .5) <= R) place(...b);
  for (const [d2, i, j] of order) {
    const c = chunk(cx + i, cz + j, d2 <= DR);
    for (const [s, x, y, z, w, h, d, col] of c.i) {
      if (d2 > 60 && (w < 3 || h < 12)) continue;
      place(s, x, y, z, w, h, d, col);
    }
    if (d2 <= DR) for (const [g, x, y, z, w, h, d, col] of c.d) { const k = dn[g]; if (k >= DCAP[g]) continue; dn[g]++; room(det[g], k, DCAP[g]); const e = det[g].instanceMatrix.array, o = k * 16; e.fill(0, o, o + 16); e[o] = w; e[o + 5] = h; e[o + 10] = d; e[o + 12] = x; e[o + 13] = y; e[o + 14] = z; e[o + 15] = 1; _c.set(col); if (g) _c.multiplyScalar(2); det[g].setColorAt(k, _c); }
    if (d2 <= 60) for (const [k, x, y, z, w, ry] of c.h) if (hn[k] < 40) { _m.compose(_p.set(x, y, z), _q.setFromAxisAngle(_up, ry), _s.set(w, w, 1)); holo[k].setMatrixAt(hn[k]++, _m); }
    for (const [k, x, y, z, w, ry] of c.ads) if (an[k] < 70) { _m.compose(_p.set(x, y, z), _q.setFromAxisAngle(_up, ry), _s.set(w, w, 1)); adMesh[k].setMatrixAt(an[k]++, _m); }
  }
  for (const k in inst) { inst[k].count = n[k]; inst[k].instanceMatrix.needsUpdate = true; inst[k].instanceColor.needsUpdate = true; }
  det.forEach((m, k) => { if (!dn[k]) return empty(m); m.count = dn[k]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }); holo.forEach((m, k) => { m.count = hn[k]; m.instanceMatrix.needsUpdate = true; });
  adMesh.forEach((m, k) => { m.count = an[k]; m.instanceMatrix.needsUpdate = true; });
}
export function streamCity(p, now = false) {
  if (G.zone === 'city' && sleepingCity.active) restoreCityStatics();
  const R = G.quality === 0 ? 8 : G.quality === 1 ? 10 : 12, cx = Math.floor(p.x / CH), cz = Math.floor(p.z / CH), k = cx + ',' + cz + ',' + G.quality;
  if (k !== last) { last = k; job = rebuild(cx, cz, R); }
  if (job) { do { if (job.next().done) { job = null; break; } } while (now); }
  floorMesh.position.set(p.x, FLOOR, p.z);
  updateFacades(p, now);
}

// ------------------------------------------------------------ traffic
const _col = new THREE.Color();
const LANE_Y = [-300, -170, -75, 105, 170, 250, 360], CARS = 1500, CS = 1.3, cars = [], carM = [];
{
  const r = rng(99), cols = [0xe8dcc0, 0xc4562a, 0x2b6e73, 0x9aa4ae, 0xd9a441, 0x5a3b4a, 0x6f8f9a, 0xb8b0a0];
  trafficGeos().forEach(g => { const L = new THREE.InstancedMesh(g.lit, mats.lit, 320), E = new THREE.InstancedMesh(g.glow, mats.glow, 320); L.frustumCulled = E.frustumCulled = false; L.count = E.count = 0; root.add(L, E); carM.push({ L, E, n: 0 }); });
  for (let i = 0; i < CARS; i++) {
    const t = i % carM.length, m = carM[t], ax = r() < .5, dir = r() < .5 ? 1 : -1, lv = Math.floor(r() * LANE_Y.length);
    cars.push({ m, k: m.n, ax, dir, a: Math.floor(r() * 5) - 2, off: dir * (9 + Math.floor(r() * 2) * 9) * (ax ? 1 : -1), y: LANE_Y[lv] + (ax ? 22 : 0) + (r() - .5) * 5, s: r() * 2000, v: 32 + r() * 26, p: V3(), dead: 0 });
    m.L.setColorAt(m.n, _c.set(cols[Math.floor(r() * cols.length)])); m.n++;
  }
  carM.forEach(m => { m.L.count = m.E.count = m.n; });
}
export const traffic = cars;
// Nearest traffic craft touching a sphere
export function carAt(p, r) { for (const c of cars) if (!(c.dead > 0) && Math.abs(c.p.y - p.y) < r + 2 && Math.abs(c.p.x - p.x) < r + 4 && Math.abs(c.p.z - p.z) < r + 4 && c.p.distanceTo(p) < r + 3) return c; return null; }
// Hijacking: the nearest craft within r of p (and what it takes to rebuild it), and removing one for good.
// A removed car keeps its slot, so no other car or building moves and no random numbers are drawn.
export function carNear(p, r) { let best = null, bd = r; for (const c of cars) if (!(c.dead > 0)) { const d = c.p.distanceTo(p); if (d < bd) { bd = d; best = c; } } return best; }
export const carModel = c => carM.indexOf(c.m);
export const carVel = (c, out) => out.set(c.ax ? c.v * c.dir : 0, 0, c.ax ? 0 : c.v * c.dir);
export function takeCar(c) {
  c.m.L.getColorAt(c.k, _col); const out = { model: carModel(c), color: _col.getHex(), pos: c.p.clone(), vel: carVel(c, V3()) };
  c.dead = Infinity; for (const m of [c.m.L, c.m.E]) { m.instanceMatrix.array.fill(0, c.k * 16, c.k * 16 + 16); m.instanceMatrix.needsUpdate = true; } c.p.set(0, -9999, 0);
  return out;
}
export function updateTraffic(p, dt) {
  holoT.value = G.time; const K = 5, S = 1000, limit = G.quality === 0 ? 600 : CARS;
  for (let i = 0; i < CARS; i++) {
    const c = cars[i], e = c.m.L.instanceMatrix.array, g = c.m.E.instanceMatrix.array, o = c.k * 16;
    if (c.dead > 0) c.dead -= dt;
    if (i >= limit || c.dead > 0) { e.fill(0, o, o + 16); g.fill(0, o, o + 16); c.p.set(0, -9999, 0); continue; }
    c.s += c.v * c.dir * dt;
    const across = c.ax ? p.z : p.x, along = c.ax ? p.x : p.z, pk = Math.round(across / CH);
    const lane = c.a + K * Math.round((pk - c.a) / K), q = along + ((((c.s - along + S) % (2 * S)) + 2 * S) % (2 * S)) - S;
    const y = c.y + Math.sin(G.time * .6 + i) * .5;
    if (c.ax) c.p.set(q, y, lane * CH + c.off); else c.p.set(lane * CH + c.off, y, q);
    c.p.y = liftLane(c.p.x, y, c.p.z); // the lanes climb over the Dominion Quarter
    // heading: models face -Z
    let cs, sn; if (c.ax) { cs = 0; sn = -c.dir; } else { cs = -c.dir; sn = 0; }
    e.fill(0, o, o + 16); e[o] = cs * CS; e[o + 2] = -sn * CS; e[o + 5] = CS; e[o + 8] = sn * CS; e[o + 10] = cs * CS; e[o + 12] = c.p.x; e[o + 13] = c.p.y; e[o + 14] = c.p.z; e[o + 15] = 1;
    for (let j = 0; j < 16; j++) g[o + j] = e[o + j];
  }
  // The first `limit` cars use fixed, round-robin model slots; submitting the
  // unused capacity still invokes the vertex shader for each zero-scale car.
  // Keep the backing slots (including dead cars) stable for collision and return.
  for (let i = 0; i < carM.length; i++) {
    const m = carM[i], count = Math.max(0, Math.min(m.n, Math.ceil((limit - i) / carM.length)));
    m.L.count = m.E.count = count;
    m.L.instanceMatrix.needsUpdate = true; m.E.instanceMatrix.needsUpdate = true;
  }
  updateTrails(p);
}

// ------------------------------------------------------------ district air and lane lights (only in districts that have a look)
export const air = { density: 1, k: 0, reflect: 1, thin: 1 };
const airAt = DISTRICTS.filter(d => LOOKS[d.id]).map(d => ({ x: (d.cx + .5) * CH, y: d.y, z: (d.cz + .5) * CH, a: LOOKS[d.id].air }));
function localAir(p, lights) {
  let k = 0, a = null;
  if (G.zone === 'city') for (const d of airAt) { const v = (1 - smooth(170, 420, Math.hypot(p.x - d.x, p.z - d.z))) * (1 - smooth(120, 400, Math.abs(p.y - d.y))); if (v > k) { k = v; a = d.a; } }
  air.k = k; air.density = 1; air.reflect = 1; if (!a) return 1;
  const n = env.night.value;
  air.density = lerp(1, a.density, k); air.reflect = lerp(1, a.reflect, k); // dry streets mirror less than the city default
  env.fogCol.lerp(_a.set(a.fogDay).lerp(_b.set(a.fogNight), n), a.tint * k);
  // optional colour of the sun and the sky fill: without it every district is lit the same orange
  if (a.sun) lights.sun.color.lerp(_a.set(a.sun), .7 * k * (1 - n));
  if (a.fill) { lights.hemi.color.lerp(_a.set(a.fill), .65 * k); lights.hemi.groundColor.lerp(_a, .25 * k); }
  lights.sun.intensity *= lerp(1, a.sunDay, k * (1 - n)); lights.hemi.intensity *= lerp(1, lerp(a.hemiDay, a.hemiNight, n), k);
  return lerp(1, a.exposure, k);
}
const TRAILS = 90, trail = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .07, 1).translate(0, 0, .5), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), TRAILS);
trail.frustumCulled = false; trail.visible = false; trail.setColorAt(0, new THREE.Color(1, 1, 1)); root.add(trail);
const _m4 = new THREE.Matrix4();
// running lights drawn out behind the lane traffic, on the same craft that can be hit, so nothing new has to be dodged
function updateTrails(p) {
  let n = 0;
  const k = G.zone !== 'city' ? 0 : G.mode === 'fly' ? 1 : air.k;
  if (k > .01 && G.quality > 0) for (const c of cars) {
    if (n >= TRAILS) break;
    if (c.dead > 0 || Math.abs(c.p.x - p.x) > 420 || Math.abs(c.p.z - p.z) > 420) continue;
    const len = c.v * .22, back = -c.dir;
    _m4.set(c.ax ? 0 : 1, 0, c.ax ? back * len : 0, c.p.x + (c.ax ? back * 2.6 : 0), 0, 1, 0, c.p.y, c.ax ? 1 : 0, 0, c.ax ? 0 : back * len, c.p.z + (c.ax ? 0 : back * 2.6), 0, 0, 0, 1);
    trail.setMatrixAt(n, _m4); trail.setColorAt(n, _col.set(c.dir > 0 ? 0xff7a3a : 0x59d8ff)); n++;
  }
  trail.count = n; trail.visible = n > 0; trail.material.opacity = (.18 + .6 * env.night.value) * k; trail.instanceMatrix.needsUpdate = true; if (trail.instanceColor) trail.instanceColor.needsUpdate = true;
}

// ------------------------------------------------------------ sky (shared by both zones)
export const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uSun: env.sunDir, uSunCol: { value: new THREE.Color() }, uSpace: { value: 0 }, uNight: env.night, uTime: { value: 0 }, uRain: { value: 0 }, uHaze: { value: env.fogCol } };
export const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 d; void main(){d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*10.,1.); gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 d; uniform vec3 uTop,uHor,uLow,uSun,uSunCol,uHaze; uniform float uSpace,uNight,uTime,uRain;
float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.;a*=.5;}return s;}
float stars(vec3 v,float s,float t){vec3 p=v*s,i=floor(p);float r=h(i);if(r<t)return 0.;vec3 o=vec3(h(i+1.),h(i+2.),h(i+3.))*.6+.2;float q=length(fract(p)-o);return smoothstep(.16,.0,q)*(r-t)/(1.-t);}
void main(){vec3 v=normalize(d);float sd=max(dot(v,uSun),0.);
 vec3 c=mix(uHor,uTop,pow(clamp(v.y,0.,1.),.55)); c=mix(c,uHaze,smoothstep(.015,-.03,v.y)*(1.-uSpace));
 c=mix(c,uLow,smoothstep(mix(-.3,0.,uSpace),mix(-.9,-.35,uSpace),v.y));
 c+=uSunCol*(pow(sd,900.)*9.+pow(sd,60.)*.5+pow(sd,6.)*.22)*(1.-uSpace)*smoothstep(-.12,.08,uSun.y);
 // Skip procedural layers whose contribution is exactly zero. Keep the
 // original altitude blend, atmosphere, rain, stars and orbital nebula math.
 float oc=uRain*(1.-uSpace)*smoothstep(-.1,.12,v.y);
 float band=smoothstep(.02,.2,v.y)*(1.-smoothstep(.55,.95,v.y));
 float cl=0.;
 if(uSpace<1.&&(band>0.||oc>0.)){
   cl=fbm(vec3(v.xz/(abs(v.y)+.18)*1.6+uTime*.004,2.));
   c=mix(c,mix(uHor*1.25+uSunCol*.18*pow(sd,3.),uTop,.25),smoothstep(.5,.78,cl)*band*.6*(1.-uSpace));
 }
 float vis=max(uSpace,uNight*smoothstep(.05,.5,v.y)*.6);
 if(uSpace>0.){
   vec3 sp=vec3(.004,.006,.012); float a=fbm(v*2.2+3.),b=fbm(v*3.7+11.); float mw=exp(-pow(dot(v,normalize(vec3(.35,.8,-.25)))*2.6,2.));
   vec3 wv=v*3.4+vec3(a,b,a-b)*2.2; float fil=pow(1.-abs(fbm(wv)*2.-1.),7.), dust=smoothstep(.42,.72,fbm(v*5.5+vec3(b*2.,9.,a)));
   sp+=vec3(.34,.08,.05)*pow(a,3.)*1.5*mw+vec3(.02,.17,.2)*pow(b,3.)*1.3*(1.-mw*.5)+vec3(.28,.2,.15)*pow(fbm(v*6.),2.5)*mw*.7;
   sp+=mix(vec3(.62,.2,.09),vec3(.08,.42,.46),smoothstep(.42,.58,a))*fil*(.03+.12*b*b)*(.35+mw);
   sp*=1.-.6*dust*mw; sp+=vec3(.75,.8,.9)*stars(v,330.,.978)*(.35+.9*mw)*uSpace;
   sp+=uSunCol*(pow(sd,2500.)*40.+pow(sd,260.)*1.6+pow(sd,14.)*.14);
   c=mix(c,sp,uSpace);
 }
 if(vis>0.){
   float st=stars(v,170.,.985)*1.6+stars(v,90.,.988)*2.6;
   if(st>0.) c+=mix(vec3(1.,.78,.6),vec3(.7,.85,1.),h(floor(v*90.)+5.))*st*vis;
 }
 if(oc>0.) c=mix(c,mix(uHor,uTop,.3)*(.5+.5*cl),oc*.93);
 // ringed moon
 vec3 mn=normalize(vec3(-.55,.42,-.72)),mx=normalize(cross(vec3(.3,1.,.2),mn)),my=cross(mn,mx); vec2 q=vec2(dot(v,mx),dot(v,my))/.085; float front=step(0.,dot(v,mn)); float rr=length(q);
 float disc=smoothstep(1.,.97,rr)*front;
 float mv=(1.-.95*oc)*mix(.35+.6*uNight,1.,uSpace)*smoothstep(-.02,.1,v.y+uSpace);
 if(disc*mv>0.){
   vec3 nn=vec3(q,sqrt(max(0.,1.-rr*rr))); float ml=clamp(dot(nn,normalize(vec3(dot(uSun,mx),dot(uSun,my),dot(uSun,mn)+.35))),0.,1.);
   vec3 mc=mix(vec3(.85,.66,.5),vec3(.6,.42,.36),fbm(vec3(q*vec2(.8,4.),1.)))*(ml*1.1+.03);
   c=mix(c,mc,disc*mv);
 }
 vec2 rq=vec2(q.x,q.y*3.6+q.x*.5);float rl=length(rq);float ring=smoothstep(1.35,1.4,rl)*smoothstep(2.15,2.1,rl)*(.55+.45*sin(rl*34.))*front; ring*=1.-disc*step(0.,q.y+q.x*.14);
 c+=vec3(.8,.62,.48)*ring*.5*mv;
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
sky.renderOrder = -100; sky.frustumCulled = false;

// ------------------------------------------------------------ cloud decks over the city
// Flat sheets that follow the camera in x/z; the shapes come from noise in world space. A veil covers the view inside a deck.
const DECKS = [ // height, gap between sheets, sheets at quality 2, noise scale x,z, wind, cover, opacity, reach, city glow, veil
  { h: 1650, gap: 90, n: 2, s: [1 / 1300, 1 / 1300], w: [14, 5], cover: .38, op: .93, r: 26000, glow: 1, veil: .7 },
  { h: 3000, gap: 140, n: 2, s: [1 / 2400, 1 / 2000], w: [-9, 16], cover: .42, op: .8, r: 38000, glow: .5, veil: .78 },
  { h: 4400, gap: 0, n: 1, s: [1 / 5200, 1 / 1100], w: [34, 3], cover: .36, op: .34, r: 55000, glow: .15, veil: .25 },
];
const cloudGLSL = `uniform vec3 uTop,uHor,uSun,uSunCol; uniform float uNight,uTime,uRain,uCover,uGlow; uniform vec2 uScale,uWind; uniform int uOct;
float ch(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1,0)),f.x),mix(ch(i+vec2(0,1)),ch(i+1.),f.x),f.y);}
float field(vec2 p,float fw){float a=.5,s=0.,m=0.;if(uOct>3)p+=(vec2(cn(p*2.3),cn(p*2.3+5.2))-.5)*.55;for(int i=0;i<uOct;i++){s+=a*mix(cn(p),.5,smoothstep(.35,.9,fw));m+=a;a*=.55;fw*=2.;p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;}return s/m;}
float edge(){return .5+(.5-uCover-uRain*.34)*.42;}
vec3 cloudCol(float lf,float thick,float under){float day=smoothstep(-.05,.45,uSun.y), night=smoothstep(.5,1.,uNight);
 float dim=1.-.55*night; vec3 shade=(mix(uHor,uTop,.65)*.62+vec3(.012,.022,.045)+vec3(.07,.08,.11)*day)*dim, sun=(mix(uHor,uSunCol,.55)*.85+vec3(.3,.31,.33)*day)*dim;
 vec3 glow=vec3(.2,.075,.024)*night*uGlow*mix(.25+.4*(1.-thick),.45+.55*thick,under);
 return mix(mix(shade,sun,lf),mix(uHor,uTop,.35)*(.66-.34*thick),uRain*.85)+glow;}`;
const cloudU = o => ({ uTop: skyU.uTop, uHor: skyU.uHor, uSun: env.sunDir, uSunCol: skyU.uSunCol, uNight: env.night, uTime: skyU.uTime, uRain: skyU.uRain, uOct: { value: 5 }, uCover: { value: 0 }, uGlow: { value: 0 }, uScale: { value: new THREE.Vector2() }, uWind: { value: new THREE.Vector2() }, ...o });
const sheetG = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
for (const d of DECKS) {
  const g = new THREE.InstancedBufferGeometry(); g.index = sheetG.index; g.setAttribute('position', sheetG.attributes.position);
  const u = d.u = cloudU({ uFog: { value: env.fogCol }, uH: { value: d.h }, uGap: { value: d.gap }, uR: { value: d.r }, uOp: { value: d.op }, uN: { value: 1 }, uFlip: { value: 0 } });
  u.uCover.value = d.cover; u.uGlow.value = d.glow; u.uScale.value.fromArray(d.s); u.uWind.value.fromArray(d.w);
  d.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false, uniforms: u,
    vertexShader: `uniform float uH,uGap,uR; uniform int uN,uFlip; varying vec3 vW; varying float vK;
void main(){int k=uFlip==1?uN-1-gl_InstanceID:gl_InstanceID; vK=float(k); vec4 w=modelMatrix*vec4(position*uR,1.); w.y=uH+(vK-float(uN-1)*.5)*uGap; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${cloudGLSL}
uniform vec3 uFog; uniform float uR,uOp; uniform int uN; varying vec3 vW; varying float vK;
void main(){vec3 ray=vW-cameraPosition; float hd=length(ray.xz); vec3 v=normalize(ray); vec2 p=(vW.xz+uWind*uTime)*uScale; float fw=length(fwidth(p));
 float fade=(1.-smoothstep(uR*.22,uR*.92,hd))*smoothstep(10.,190.,abs(ray.y)); if(fade<=0.) discard;
 float n=field(p,fw), t=edge()+vK*.05, soft=.02+min(fw,.6)*.1, a=smoothstep(t-soft,t+soft+.045,n); if(a<=.004) discard;
 float thick=smoothstep(t,t+.18,n), sunUp=smoothstep(-.12,.08,uSun.y), sd=max(dot(v,uSun),0.), under=step(0.,ray.y);
 float lit=uOct>3?clamp(.5+(n-field(p+uSun.xz*.2+vec2(.1,.06),fw))*4.5,0.,1.):1.-thick*.7;
 float top=uN>1?vK/float(uN-1):.5;
 vec3 c=cloudCol(mix(.45+.4*lit+.15*top,(.45+.65*lit)*(1.-.8*thick),under),thick,under);
 c+=uSunCol*(pow(sd,8.)*.55+pow(sd,80.)*1.5)*(1.-thick*.8)*sunUp*(1.-uRain);
 c=mix(c,uFog,smoothstep(uR*.12,uR*.7,hd)*.75);
 gl_FragColor=vec4(c,a*uOp*fade*(1.-.65*pow(sd,160.)*sunUp));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  d.mesh.frustumCulled = false; sky.add(d.mesh);
}
const veilU = cloudU({ uCam: { value: V3() }, uAmt: { value: 0 } });
const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, uniforms: veilU,
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `${cloudGLSL}
uniform vec3 uCam; uniform float uAmt; varying vec2 vUv;
void main(){float n=field((uCam.xz+uWind*uTime)*uScale,0.), c=smoothstep(edge()-.1,edge()+.12,n);
 float w=cn(vUv*vec2(3.,2.2)+vec2(uTime*.6,uCam.y*.022))*.65+cn(vUv*vec2(8.,5.)+vec2(-uTime,uCam.y*.05))*.35;
 gl_FragColor=vec4(cloudCol(.45+.25*w,.4,.5),uAmt*mix(.45,1.,c)*(.7+.6*w));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
veil.frustumCulled = false; veil.renderOrder = 10; veil.visible = false; sky.add(veil);
function updateClouds(cam, inSpace) {
  const hi = G.quality > 1; let amt = 0;
  for (let i = 0; i < DECKS.length; i++) {
    const d = DECKS[i], u = d.u, m = d.mesh, n = hi ? d.n : 1, away = Math.abs(cam.y - d.h);
    m.visible = !inSpace; m.position.set(cam.x, 0, cam.z); m.renderOrder = -50 - away / 1000;
    m.geometry.instanceCount = u.uN.value = n; u.uFlip.value = cam.y < d.h ? 1 : 0; u.uOct.value = hi ? 5 : 3;
    const a = inSpace ? 0 : d.veil * (1 - smooth(20, d.gap * .5 + 210, away));
    if (a > amt) { amt = a; veilU.uCover.value = d.cover; veilU.uGlow.value = d.glow; veilU.uScale.value.copy(u.uScale.value); veilU.uWind.value.copy(u.uWind.value); veilU.uOct.value = u.uOct.value; }
  }
  veil.visible = amt > .005; veilU.uAmt.value = amt; veilU.uCam.value.copy(cam);
}

const KEY = [ // e = sun elevation; top, horizon, low(depths), sun, sunI, hemiI, exposure
  [-0.35, 0x070b1a, 0x231a30, 0x5a2410, 0x6f86c8, 0.5, 0.55, 1.15],
  [-0.08, 0x1c1836, 0x74323a, 0x6b2a12, 0xff7a48, 0.7, 0.7, 1.1],
  [0.10, 0x2f4a68, 0xe08a58, 0x7a3a1c, 0xffa060, 2.3, 0.95, 1.0],
  [0.35, 0x3f7f9c, 0xdcc3a0, 0x8a5a38, 0xffe2b8, 3.1, 1.15, 0.95],
  [1.0, 0x3a86a8, 0xcfd2c4, 0x8a6a4c, 0xfff2dc, 3.4, 1.25, 0.92],
].map(k => [k[0], ...k.slice(1, 5).map(c => new THREE.Color(c)), ...k.slice(5)]);
// What a hull reflects in orbit: near-black sky, the lit limb of a world and one hard star.
const ORBIT = { zenith: new THREE.Color(0x182231), horizon: new THREE.Color(0x586b82), ground: new THREE.Color(0x74563c), glow: new THREE.Color(0xfff0dc) };
const _a = new THREE.Color(), _b = new THREE.Color();
export function updateSky(lights, camPos, dt, alt) {
  env.t = (env.t + dt / 1500) % 1;
  const an = env.t * Math.PI * 2, e = Math.cos(an); env.sunDir.value.set(Math.sin(an) * .9, e * .8 + .02, .42).normalize();
  const el = env.sunDir.value.y; let i = 0; while (i < KEY.length - 2 && el > KEY[i + 1][0]) i++;
  const A = KEY[i], B = KEY[i + 1], t = clamp((el - A[0]) / (B[0] - A[0]), 0, 1), up = smooth(1500, TOP, alt);
  const inSpace = !!orbitFor(G.zone);
  env.night.value = inSpace ? 1 : 1 - smooth(-.06, .3, el);
  skyU.uSpace.value = inSpace ? 1 : up * .93; skyU.uTime.value = G.time; skyU.uRain.value = env.rain || 0;
  skyU.uTop.value.lerpColors(A[1], B[1], t); skyU.uHor.value.lerpColors(A[2], B[2], t); skyU.uLow.value.lerpColors(A[3], B[3], t); skyU.uSunCol.value.lerpColors(A[4], B[4], t);
  const high = inSpace ? 0 : smooth(120, 1100, alt);
  env.fogCol.copy(skyU.uHor.value).lerp(_a.copy(skyU.uTop.value), .18 + .15 * high); air.thin = (1 - .5 * smooth(150, 1600, inSpace ? 0 : alt)) * (G.mode === 'fly' && !inSpace ? .82 : 1);
  updateClouds(camPos, inSpace);
  // deep in the undercity the haze turns to sodium glow
  const deep = smooth(-60, -480, alt); if (!inSpace) { env.fogCol.lerp(_a.set(0x4a2417), deep * .7); }
  floorMesh.material.color.copy(skyU.uLow.value).lerp(_a.set(0x5a2a16), .6 * high);
  lights.sun.color.copy(inSpace ? _a.set(0xfff0dc) : skyU.uSunCol.value); lights.sun.intensity = inSpace ? 3.2 : lerp(A[5], B[5], t) * (1 - deep * .8);
  lights.dir = inSpace ? lights.dir || V3() : lights.dir || V3();
  if (inSpace) lights.dir.copy(STAR.dir), env.sunDir.value.copy(lights.dir), skyU.uSunCol.value.set(STAR.color);   // one star in every orbit, whatever the hour below
  else { lights.dir.copy(env.sunDir.value); if (lights.dir.y < .12) { if (el < -.08) lights.dir.set(-.45, .75, -.48).normalize(); else lights.dir.y = .12, lights.dir.normalize(); } }
  lights.hemi.intensity = inSpace ? .75 : lerp(A[6], B[6], t) * 1.55; lights.hemi.color.copy(inSpace ? _a.set(0x93a8c4) : _a.copy(skyU.uTop.value).lerp(skyU.uHor.value, .55).offsetHSL(0, 0, .12)); lights.hemi.groundColor.copy(inSpace ? _a.set(0x5a3a2a) : skyU.uLow.value).multiplyScalar(1.1);
  const low = env.plain && !inSpace;
  if (low) { const n = env.night.value; lights.hemi.intensity *= 1.45 + 1.1 * n; lights.sun.intensity *= 1 + .7 * n; lights.hemi.color.lerp(_a.set(0x93a8c4), .45 * n); lights.hemi.groundColor.lerp(lights.hemi.color, .25 + .2 * n); }
  if (inSpace) setSkyLight({ zenith: ORBIT.zenith, horizon: ORBIT.horizon, ground: ORBIT.ground, sun: env.sunDir.value, glow: ORBIT.glow });
  else setSkyLight({ zenith: skyU.uTop.value, horizon: env.fogCol, ground: _a.copy(skyU.uLow.value).multiplyScalar(1 - .88 * env.night.value ** 4), sun: env.sunDir.value, glow: skyU.uSunCol.value, glowPower: .5 * (1 - env.night.value) * (1 - deep), gain: 1 + 14 * env.night.value ** 4 });
  urbanU.uNight.value = env.night.value; urbanU.uWet.value = env.wet || 0;
  return lerp(A[7], B[7], t) * (low ? 1.14 : 1) * localAir(camPos, lights);
}
