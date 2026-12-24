// Orbit above Veyra: planet, stations, capital ships, asteroid belt.
import { THREE, G, V3, rng, clamp, mats, rand } from './core.js';
import { roots, addProvider } from './world.js';
import { buildCapital, asteroidGeos } from './capitals.js';
import { env } from './city.js';
import { explode, flash, sparks } from './fx.js';
import { buildOrbit, updateOrbit } from './orbittraffic.js';

const root = roots.space;
export const PR = 36000, PC = V3(0, -40500, 0);
const NOISE = `float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.;a*=.5;}return s;}`;
const planet = new THREE.Mesh(new THREE.SphereGeometry(PR, 128, 96), new THREE.ShaderMaterial({
  uniforms: { uSun: env.sunDir, uT: { value: 0 } }, depthWrite: false,
  vertexShader: 'varying vec3 n; varying vec3 w; void main(){n=normalize(position); vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: NOISE + `varying vec3 n; varying vec3 w; uniform vec3 uSun; uniform float uT;
float grid(vec2 u,float s,float t){vec2 g=u*s,f=abs(fract(g)-.5),a=fwidth(g);vec2 l=smoothstep(t+a,t-a*.2+vec2(-.001),.5-f);return max(l.x,l.y)*clamp(.5/max(a.x,a.y),0.,1.);}
void main(){vec3 N=normalize(n);vec3 V=normalize(cameraPosition-w);float l=dot(N,uSun);float day=smoothstep(-.12,.35,l);
 vec3 a=abs(N);vec2 u=a.y>a.x&&a.y>a.z?N.xz/a.y:a.x>a.z?N.yz/a.x:N.xy/a.z; 
 float dist=fbm(N*7.),fine=fbm(N*60.);float dens=smoothstep(.36,.62,dist);
 vec3 land=mix(vec3(.16,.13,.13),vec3(.42,.34,.28),fine)*mix(.65,1.15,h3(floor(vec3(u*90.,3.))));land=mix(land,vec3(.09,.2,.2),smoothstep(.60,.72,fbm(N*3.+4.))*.7);
 vec2 uw=u+(vec2(fbm(N*22.),fbm(N*22.+9.))-.5)*.05; float bl=fbm(N*34.); float g=grid(uw,9.,.012)*.45*smoothstep(.35,.6,bl)+grid(uw+.13,56.,.03)*.5*smoothstep(.42,.66,fbm(N*18.+3.))+grid(u+.37,230.,.06)*.6*smoothstep(.4,.62,bl);float dots=step(.72,h3(floor(vec3(u*900.,1.))))*.5;
 float ringd=length(u-vec2(.14,-.1));g+=smoothstep(.004,.0,abs(fract(ringd*9.)-.5)*.11)*smoothstep(.6,.1,ringd);
 vec3 lights=mix(vec3(1.,.48,.16),vec3(1.,.8,.5),fine)*(g+dots*.6+.22*dens)*(.18+dens)*1.35;
 float cl=smoothstep(.5,.78,fbm(N*5.+vec3(uT*.002,0.,uT*.001))+.18*fbm(N*24.));
 vec3 c=land*(day*.8+.02)+lights*mix(1.15,.3,day);c=mix(c,vec3(.62,.44,.38)*(day*.75+.03),cl*.6);
 float rim=pow(1.-clamp(dot(N,V),0.,1.),3.2);vec3 at=mix(vec3(1.,.36,.18),vec3(.35,.68,.8),smoothstep(-.05,.4,l));c=mix(c,at*(day*.6+.06),clamp(rim,0.,.85));
 gl_FragColor=vec4(c,1.);}` }));
planet.position.copy(PC); planet.renderOrder = -90; planet.frustumCulled = false; root.add(planet);
const atm = new THREE.Mesh(new THREE.SphereGeometry(PR * 1.028, 96, 64), new THREE.ShaderMaterial({
  uniforms: { uSun: env.sunDir }, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  vertexShader: 'varying vec3 n; varying vec3 w; void main(){n=normalize(position); vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: 'varying vec3 n; varying vec3 w; uniform vec3 uSun; void main(){vec3 V=normalize(cameraPosition-w); float d=clamp(-dot(normalize(n),V),0.,1.); float l=dot(normalize(n),uSun); float a=pow(d,2.4)*2.4; vec3 c=mix(vec3(1.,.4,.2),vec3(.4,.74,.9),smoothstep(-.05,.35,l)); gl_FragColor=vec4(c*a*smoothstep(-.25,.25,l),1.);}' }));
atm.position.copy(PC); atm.renderOrder = -89; atm.frustumCulled = false; root.add(atm);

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
};
export const BELT = { name: 'Karrow Belt', p: V3(-4000, 400, 1600), r: 2600, blurb: 'Rocks, miners, scrappers.' };
export const caps = {};
const boxesAll = [];
export const rocks = [];

export function buildSpace() {
  for (const id in CAPS) {
    const d = CAPS[id], b = buildCapital(d.type), g = new THREE.Group(), pos = V3(...d.p); g.position.copy(pos); g.add(b.fore, b.aft); if (b.spin) g.add(b.spin); root.add(g);
    for (const o of [b.fore, b.aft, b.spin]) o?.traverse(m => { m.castShadow = false; });
    const boxes = b.boxes.map(k => ({ x0: k.x0 + pos.x, x1: k.x1 + pos.x, y0: k.y0 + pos.y, y1: k.y1 + pos.y, z0: k.z0 + pos.z, z1: k.z1 + pos.z, foot: k.foot }));
    caps[id] = { id, name: d.name, type: d.type, faction: d.fac, group: g, fore: b.fore, aft: b.aft, spin: b.spin, boxes, defs: b.subs, subs: [], dock: b.dock, pos, r: b.r || b.length / 2, length: b.length, alive: true, shielded: false, locked: false, dying: 0 };
    if (b.dock) {     // force field across the bay mouth, plus an invisible wall for people on foot
      const m = b.dock.mouth, f = new THREE.Mesh(new THREE.PlaneGeometry(90, 26), new THREE.MeshBasicMaterial({ color: d.fac === 'dominion' ? 0x7a4aff : d.fac === 'kindling' ? 0xffa040 : 0x40c8d0, transparent: true, opacity: .13, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set(m[0], b.dock.floorY + 13, m[2]); g.add(f);
      boxes.push({ x0: pos.x + m[0] - 46, x1: pos.x + m[0] + 46, y0: pos.y + b.dock.floorY - 1, y1: pos.y + b.dock.floorY + 28, z0: pos.z + m[2], z1: pos.z + m[2] + 1.5, foot: true });
    }
  }
  const r = rng(4242), geos = asteroidGeos(), N = 700, ms = geos.map(g => { const m = new THREE.InstancedMesh(g, mats.lit, N); m.count = 0; m.frustumCulled = false; root.add(m); return m; }), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < N; i++) {
    const a = r() * 6.283, d = BELT.r * Math.sqrt(r()), y = (r() - .5) * 900 * (1 - d / BELT.r * .6), s = 6 + Math.pow(r(), 4) * 130, p = V3(BELT.p.x + Math.cos(a) * d, BELT.p.y + y, BELT.p.z + Math.sin(a) * d);
    const m = ms[i % ms.length]; M.compose(p, q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6)), V3(s * (.8 + r() * .5), s, s)); m.setMatrixAt(m.count++, M);
    rocks.push({ p, r: s * .92 }); const k = s * .62; boxesAll.push({ x0: p.x - k, x1: p.x + k, y0: p.y - k, y1: p.y + k, z0: p.z - k, z1: p.z + k });
  }
  buildOrbit({ caps, PC, PR, BELT, sun: env.sunDir });
}
addProvider('space', (x, z, r, out) => {
  for (const id in caps) { const c = caps[id]; if (!c.alive) continue; if (Math.abs(x - c.pos.x) < c.r + r + 80 && Math.abs(z - c.pos.z) < c.r + r + 80) for (const b of c.boxes) out.push(b); }
  if (Math.hypot(x - BELT.p.x, z - BELT.p.z) < BELT.r + r + 200) for (const b of boxesAll) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
});
const _v = V3();
export function killCap(c) { if (!c.alive || c.dying) return; c.dying = .001; for (const s of c.subs) s.alive = false; }
export function updateSpace(dt) {
  planet.material.uniforms.uT.value += dt; updateOrbit(dt);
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
