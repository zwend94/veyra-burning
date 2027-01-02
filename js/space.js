// Orbit above Veyra: planet, stations, capital ships, asteroid belt.
import { THREE, G, V3, rng, clamp, mats, rand } from './core.js';
import { roots, addProvider } from './world.js';
import { asteroidGeos } from './capitals.js';
import { rockBoxes, clearOfRocks } from './rock-collision.js';
import { rockMaterial } from './rock-finish.js';
import { reserveHull, mountHull } from './hull-stream.js';
import { createOrbitVisualResidency } from './orbit-visual-residency.js';
import { retireGpuResource } from './gpu.js';
import { env } from './city.js';
import { createBeltLod } from './belt-lod.js';
import { explode, flash, sparks } from './fx.js';
import { buildOrbit, updateOrbit } from './orbittraffic.js';
import { ZENITH, buildZenith } from './zenith.js';
import { buildZenithExterior } from './zenith-exterior.js';
import { createFleetDetail } from './fleet-detail.js';
import { YARD, YARD_ID } from './veyra-orbital-expansion.js';

const root = roots.space;
export const PR = 36000, PC = V3(0, -40500, 0);
const NOISE = `float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.;a*=.5;}return s;}`;
let globeTime=0, localGlobes=null;
// Both the live orbit and the historical film use these exact authored
// constructors; only the owning presentation decides when to allocate them.
function makeVeyraGlobes(){
const planet = new THREE.Mesh(new THREE.SphereGeometry(PR, 128, 96), new THREE.ShaderMaterial({
  uniforms: { uSun: env.sunDir, uT: { value: globeTime } }, depthWrite: false,
  vertexShader: 'varying vec3 n; varying vec3 w; void main(){n=normalize(position); vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: NOISE + `varying vec3 n; varying vec3 w; uniform vec3 uSun; uniform float uT;
// thin winding lines where the noise crosses its middle value, faded out once finer than a pixel
float artery(vec3 p,float width){float v=n3(p),a=fwidth(v)+1e-4;return (1.-smoothstep(width,width+a*1.5,abs(v-.5)))*clamp(width*3./a,0.,1.);}
// scattered points of light: one per cell, nudged off centre, so nothing lines up
float specks(vec3 p,float keep){vec3 i=floor(p);float r=h3(i);vec3 o=vec3(h3(i+17.),h3(i+31.),h3(i+47.))*.5+.25;float px=length(fwidth(p));
 float dotv=smoothstep(.34+px,.0,length(fract(p)-o))*step(keep,r);return mix(dotv,(1.-keep)*.09,smoothstep(.4,1.2,px));}
void main(){vec3 N=normalize(n);vec3 V=normalize(cameraPosition-w);float l=dot(N,uSun);float day=smoothstep(-.12,.35,l);
 vec3 warp=vec3(fbm(N*4.),fbm(N*4.+5.),fbm(N*4.+9.))-.5; vec3 M=N+warp*.22;
 float region=fbm(M*4.2), fine=fbm(N*55.), sink=smoothstep(.55,.60,fbm(M*2.6+4.)); float urban=smoothstep(.36,.66,fbm(M*11.+2.))*(1.-sink);
 vec3 land=mix(vec3(.13,.11,.12),vec3(.4,.32,.27),fine)*(.75+.55*region); land*=.85+.3*n3(M*130.)*urban+.15*(1.-urban);
 land=mix(land,vec3(.035,.09,.12),sink);
 float spec=pow(max(dot(reflect(-uSun,N),V),0.),60.)*sink*day;
 float a1=artery(M*13.,.004)*smoothstep(.35,.6,n3(M*31.)), a2=artery(M*38.+3.,.01)*smoothstep(.25,.7,urban), a3=artery(M*120.+8.,.028)*urban;
 float core=smoothstep(.62,.8,fbm(M*17.+7.))*(1.-sink);
 float pts=specks(M*150.,.84)*urban+specks(M*380.,.8)*(.35+urban)*.45*(1.-sink);
 float g=a1*.14*(1.-.7*sink)+a2*.2+a3*.34+core*(.5+.5*n3(M*200.))*.75+pts*1.5+urban*.13;
 vec3 lights=mix(vec3(1.,.47,.17),vec3(1.,.8,.5),clamp(core+fine-.4,0.,1.))*g*1.25; lights=mix(lights,vec3(.3,.85,.85)*g,smoothstep(.62,.72,fbm(M*9.+12.))*.7);
 float cl=smoothstep(.5,.8,fbm(M*5.+vec3(uT*.002,0.,uT*.001))+.2*fbm(N*24.+warp*6.));
 vec3 c=land*(day*.85+.025)+lights*mix(1.25,.22,day*day)+vec3(1.,.85,.65)*spec*.5; c=mix(c,vec3(.68,.5,.44)*(day*day*.8+.004),cl*.62*mix(.35,1.,day));
 float rim=pow(1.-clamp(dot(N,V),0.,1.),3.2);vec3 at=mix(vec3(1.,.36,.18),vec3(.35,.68,.8),smoothstep(-.05,.4,l));c=mix(c,at*(day*.6+.012),clamp(rim,0.,.85));
 gl_FragColor=vec4(c,1.);}` }));
planet.position.copy(PC); planet.renderOrder = -90; planet.frustumCulled = false;
const atm = new THREE.Mesh(new THREE.SphereGeometry(PR * 1.028, 96, 64), new THREE.ShaderMaterial({
  uniforms: { uSun: env.sunDir }, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  vertexShader: 'varying vec3 n; varying vec3 w; void main(){n=normalize(position); vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: 'varying vec3 n; varying vec3 w; uniform vec3 uSun; void main(){vec3 V=normalize(cameraPosition-w); float d=clamp(-dot(normalize(n),V),0.,1.); float l=dot(normalize(n),uSun); float a=pow(d,2.4)*2.4; vec3 c=mix(vec3(1.,.4,.2),vec3(.4,.74,.9),smoothstep(-.05,.35,l)); gl_FragColor=vec4(c*a*smoothstep(-.25,.25,l),1.);}' }));
atm.position.copy(PC); atm.renderOrder = -89; atm.frustumCulled = false;
return [planet,atm];
}

// Ordinary orbital presentation owns exactly one pair and no e.g. collision,
// approach anchors or facility registrations depend on either mesh.
export function setVeyraGlobePresentation(enabled){
  if(enabled){
    if(localGlobes)return false;
    localGlobes=makeVeyraGlobes();root.add(...localGlobes);return true;
  }
  if(!localGlobes)return false;
  const retired=localGlobes;localGlobes=null;
  for(const mesh of retired){mesh.removeFromParent();retireGpuResource(mesh.geometry);mesh.material.dispose();}
  return true;
}

// Explicit caller ownership. The film shares this new pair between its two
// camera sets, never borrowing from or keeping the ordinary orbit alive.
export function makeVeyraBackdrop() {
  const g = new THREE.Group();
  for (const m of makeVeyraGlobes()) { m.position.set(0, 0, 0); g.add(m); }
  return g;
}

export const CAPS = {
  cinder: { type: 'station', name: 'Cinder Dock', p: [400, 300, -1400], fac: 'civil', blurb: 'Free station. Traders, fuel, gossip.' },
  patience: { type: 'carrier', name: 'Long Patience', p: [-3000, 500, -2400], fac: 'kindling', blurb: 'Kindling carrier, hiding in plain sight.' },
  meridian: { type: 'dreadnought', name: 'Iron Meridian', p: [3200, 800, -4000], fac: 'dominion', blurb: 'Dominion dreadnought. Bring friends.' },
  vigil: { type: 'frigate', name: 'Vigil', p: [5200, 500, -2800], fac: 'dominion', blurb: 'Dominion picket frigate.' },
  censure: { type: 'frigate', name: 'Censure', p: [-800, 700, -6200], fac: 'dominion', blurb: 'Dominion picket frigate.' },
  relay1: { type: 'relay', name: 'Relay one', p: [8200, 900, -200], fac: 'dominion', blurb: 'Dominion listening post.' },
  relay2: { type: 'relay', name: 'Relay two', p: [8600, 1500, 2600], fac: 'dominion', blurb: 'Dominion listening post.' },
  relay3: { type: 'relay', name: 'Relay three', p: [7000, 600, 5000], fac: 'dominion', blurb: 'Dominion listening post.' },
  sorrow: { type: 'wreck', name: 'Old Sorrow', p: [1800, 700, 5600], fac: 'civil', blurb: 'A dead liner. Still full of pockets.' },
  [YARD_ID]:YARD,
  zenith: ZENITH,
};
export const BELT = { name: 'Karrow Belt', p: V3(-4000, 400, 1600), r: 2600, blurb: 'Rocks, miners, scrappers.' };
const beltLod = createBeltLod();
export const caps = {};
export const rocks = [];
// Library exterior fittings for the hulls and Zenith, built only near the camera.
export const fleetDetail = createFleetDetail();

// Hull meshes for every faction ship and station except Zenith. They mount on
// the first entry to this orbit and stay until the player leaves for another
// world, so climbing and landing at Veyra does not rebuild them. Low gives them
// back in the city too, where nothing of this orbit is drawn: the climb rebuilds
// them behind its fade. Anchors, collision, docks and damage are not part of it.
const hulls = [];
const hullPresentation=createOrbitVisualResidency({zone:'space',name:'space hulls',mount(scope){for(const hull of hulls)mountHull(hull,scope);}});
export function loadSpaceHulls(){hullPresentation.load();}
export function releaseSpaceHulls(){hullPresentation.unload();}
let zenithShell = null;
function zenithHull(pos) {
  const b = buildZenith(), group = new THREE.Group(), at = k => ({ x0: k.x0 + pos.x, x1: k.x1 + pos.x, y0: k.y0 + pos.y, y1: k.y1 + pos.y, z0: k.z0 + pos.z, z1: k.z1 + pos.z, foot: k.foot });
  zenithShell = buildZenithExterior();
  group.position.copy(pos); group.add(b.fore, b.aft, zenithShell.group); group.traverse(m => { m.castShadow = false; });
  return { ...b, group, anchors: { fore: b.fore, aft: b.aft }, boxes: [...b.boxes, ...zenithShell.boxes].map(at) };
}

export function buildSpace() {
  for (const id in CAPS) {
    const d = CAPS[id], pos = V3(...d.p), b = id === 'zenith' ? zenithHull(pos) : reserveHull(d.type, pos), g = b.group, boxes = b.boxes; root.add(g);
    if (id !== 'zenith') hulls.push(b);
    caps[id] = { id, name: d.name, type: d.type, faction: d.fac, group: g, fore: b.anchors.fore, aft: b.anchors.aft, spin: b.anchors.spin, boxes, defs: b.subs, subs: [], dock: b.dock, pos, r: b.r || b.length / 2, length: b.length, alive: true, shielded: false, locked: false, dying: 0 };
    if (b.dock) {     // force field across the bay mouth, plus an invisible wall for people on foot
      const m = b.dock.mouth, f = new THREE.Mesh(new THREE.PlaneGeometry(90, 26), new THREE.MeshBasicMaterial({ color: d.fac === 'dominion' ? 0x7a4aff : d.fac === 'kindling' ? 0xffa040 : 0x40c8d0, transparent: true, opacity: .13, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set(m[0], b.dock.floorY + 13, m[2]); g.add(f);
      boxes.push({ x0: pos.x + m[0] - 46, x1: pos.x + m[0] + 46, y0: pos.y + b.dock.floorY - 1, y1: pos.y + b.dock.floorY + 28, z0: pos.z + m[2], z1: pos.z + m[2] + 1.5, foot: true });
    }
  }
  const r = rng(4242), geos = asteroidGeos(), N = 700, ms = geos.map(g => { const m = new THREE.InstancedMesh(g, rockMaterial, N); m.count = 0; m.frustumCulled = false; root.add(m); return m; }), M = new THREE.Matrix4(), R = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < N; i++) {
    const a = r() * 6.283, d = BELT.r * Math.sqrt(r()), y = (r() - .5) * 900 * (1 - d / BELT.r * .6), s = 6 + Math.pow(r(), 4) * 130, p = V3(BELT.p.x + Math.cos(a) * d, BELT.p.y + y, BELT.p.z + Math.sin(a) * d);
    const m = ms[i % ms.length]; q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6)); const sx = s * (.8 + r() * .5); M.compose(p, q, V3(sx, s, s)); m.setMatrixAt(m.count++, M);
    const ax = geos[i % ms.length].userData.axes, boxes = rockBoxes(p, [ax[0] * sx, ax[1] * s, ax[2] * s], R.makeRotationFromQuaternion(q).elements);
    rocks.push({ p, r: s * .92, boxes, reach: Math.max(...boxes.map(b => Math.max(b.x1 - p.x, b.z1 - p.z))) });
  }
  beltLod.watch(ms);
  buildOrbit({ caps, PC, PR, BELT, sun: env.sunDir });
}
addProvider('space', (x, z, r, out) => {
  for (const id in caps) { const c = caps[id]; if (!c.alive) continue; if (Math.abs(x - c.pos.x) < c.r + r + 80 && Math.abs(z - c.pos.z) < c.r + r + 80) for (const b of c.boxes) out.push(b); }
  if (Math.hypot(x - BELT.p.x, z - BELT.p.z) < BELT.r + r + 200) for (const k of rocks) if (Math.abs(x - k.p.x) < k.reach + r && Math.abs(z - k.p.z) < k.reach + r) for (const b of k.boxes) out.push(b);
});
const _v = V3();
export const clearMark = p => clearOfRocks(p, rocks);
export function killCap(c) { if (!c.alive || c.dying) return; c.dying = .001; for (const s of c.subs) s.alive = false; }
// Optionally restrict presentation-only detail acquisition while walking a
// private capital deck. Full live caps and belt LOD are the default. The belt's
// collision boxes are independent of its near/far visual meshes; no geometry
// is retired here, and its visual LOD resumes on the next live update.
export function updateSpace(dt, eye, presentation) {
  if (eye) {
    // Only toggles the authored permanent shell; no geometry is acquired here.
    zenithShell?.update(_v.copy(eye).sub(caps.zenith.pos), G.quality);
    fleetDetail.update(presentation?.capitals ?? caps, eye);
    if (presentation?.belt !== false) beltLod.update(eye);
  }
  globeTime += dt; if(localGlobes)localGlobes[0].material.uniforms.uT.value=globeTime; updateOrbit(dt);
  for (const id in caps) {
    const c = caps[id]; if (c.spin) c.spin.rotation.y += dt * .035;
    c.group.visible = c.alive || c.dying > 0;
    if (!c.dying) continue;
    const prev = c.dying; c.dying += dt; const T = c.type === 'dreadnought' ? 9 : 4.5, L = c.length;
    if (c.dying < T && Math.random() < dt * (c.type === 'dreadnought' ? 9 : 6)) { const b = c.boxes[Math.floor(Math.random() * c.boxes.length)]; _v.set(rand(b.x0, b.x1), b.y1, rand(b.z0, b.z1)); explode(_v, rand(2, L / 130)); }
    if (prev < T && c.dying >= T) { c.alive = false; explode(c.pos, L / 38, true); flash(c.pos, L * 1.3, 0xffb070, 1.6, true); flash(c.pos, L * .9, 0xfff0d0, 1.2); }
    if (c.dying > T) { const k = c.dying - T; c.fore.position.z -= dt * 16; c.fore.rotation.x += dt * .03; c.fore.rotation.z += dt * .02; c.aft.position.z += dt * 12; c.aft.rotation.x -= dt * .025; c.aft.position.y -= dt * 7; if (Math.random() < dt * 2) { _v.copy(c.pos).add(c.fore.position); _v.x += rand(-60, 60); explode(_v, rand(2, 5)); } if (k > 60) { c.dying = 0; c.group.visible = false; } }
    else { const j = c.dying * .25; c.group.position.set(c.pos.x + rand(-j, j), c.pos.y + rand(-j, j), c.pos.z + rand(-j, j)); }
  }
}
export function reviveCap(c) { if (c.alive || c.dying) return; c.alive = true; for (const o of [c.fore, c.aft]) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); } c.group.position.copy(c.pos); c.group.visible = true; }
