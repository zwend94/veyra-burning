// One sky for the worlds that have their own: gradient, sun, drifting cloud, stars and an optional planetary ring.
// The dome draws after the solid world and at the far plane, so only visible sky is shaded, no clip distance can cut it
// and the depth-reading post pass knows it is sky. A world supplies colours for day, dusk and night, and gets fog, fill
// light and reflections that agree with what is drawn (docs/VISUAL_STANDARDS.md).
import * as THREE from 'three';
import { setSkyLight } from './sky-light.js';

const FRAG = `
uniform vec3 uTop, uHor, uLow, uSun, uSunCol, uCloudLit, uCloudShade, uRingN; uniform vec4 uCloud; uniform float uNight, uTime, uRing; uniform int uOct; varying vec3 vD;
float h2(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.,m=0.; for(int i=0;i<uOct;i++){ s+=a*vn(p); m+=a; a*=.52; p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; } return s/m; }
void main(){
  vec3 d=normalize(vD); float up=max(d.y,0.), s=max(dot(d,uSun),0.), day=1.-uNight;
  vec3 c=mix(uHor,uTop,pow(up,.5));
  c+=uSunCol*(pow(s,5.)*.16+pow(s,48.)*.4)*day;
  if(uNight>.01&&d.y>0.){ vec3 q=floor(d*230.), f=fract(d*230.)-.5; float r=h3(q); c+=step(.9955,r)*smoothstep(.42,.05,length(f))*uNight*smoothstep(.02,.3,d.y)*vec3(.86,.92,1.)*(.35+1.1*h3(q+3.)); }
  if(uRing>0.){ // the planet's own ring, seen from below
    float o=dot(d,uRingN)-.24, w=smoothstep(.085,.06,abs(o))*(.5+.32*sin(o*190.)+.18*sin(o*431.+1.7))*smoothstep(-.012,.004,abs(o-.018)-.006);
    c=mix(c,mix(uHor*1.15,vec3(1.,.95,.88),.35),w*uRing*smoothstep(-.01,.07,d.y)*(.65+.35*uNight)); }
  c+=uSunCol*smoothstep(.99945,.9997,dot(d,uSun))*8.*day;
  if(uCloud.x>0.&&d.y>.004){
    vec2 p=d.xz/(d.y+.11)*uCloud.y+vec2(uTime*.0035,uTime*.0012); p.x*=uCloud.z;
    p+=(vec2(vn(p*1.7),vn(p*1.7+5.2))-.5)*.6; float n=fbm(p), t=1.-uCloud.x*.62;
    float a=smoothstep(t,t+.2,n)*smoothstep(.004,.16,d.y);
    if(a>.003){ float lit=clamp(.5+(n-fbm(p+uSun.xz*.22))*3.2,0.,1.), thick=smoothstep(t+.05,t+.34,n);
      vec3 k=mix(uCloudShade,uCloudLit,lit*(1.-.45*thick)+.12)+uSunCol*(pow(s,7.)*.5+pow(s,60.))*(1.-thick*.8)*day;
      c=mix(c,mix(k,uHor,exp(-d.y*7.)*.6),a*uCloud.w); }
  }
  c=mix(c,uHor,exp(-up*22.)*.75);
  if(d.y<0.) c=mix(uHor,uLow,min(1.,-d.y*3.5));
  gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const KEYS = ['top', 'hor', 'low', 'sun', 'lit', 'shade'];
const paletteOf = p => Object.fromEntries(KEYS.map(k => [k, new THREE.Color(p[k])]));

// look: { day, dusk, night: { top, hor, low, sun, lit, shade }, cloud: [cover 0-1, scale, stretch, opacity], ring?: [strength, x, y, z],
//   bounce?: { day, night, nightOnly? } light thrown back by sunlit ground and stone, which a sky alone lacks; nightGain? }
export function createPlanetSky(look) {
  const P = { day: paletteOf(look.day), dusk: paletteOf(look.dusk), night: paletteOf(look.night) };
  const ring = look.ring ?? [0, 0, 1, 0], C = Object.fromEntries(KEYS.map(k => [k, new THREE.Color()]));
  const u = { uTop: { value: C.top }, uHor: { value: C.hor }, uLow: { value: C.low }, uSunCol: { value: C.sun }, uCloudLit: { value: C.lit }, uCloudShade: { value: C.shade },
    uSun: { value: new THREE.Vector3(0, 1, 0) }, uCloud: { value: new THREE.Vector4(...look.cloud) }, uRing: { value: ring[0] }, uRingN: { value: new THREE.Vector3(...ring.slice(1)).normalize() },
    uNight: { value: 0 }, uTime: { value: 0 }, uOct: { value: 4 } };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u, fragmentShader: FRAG,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*10.,1.); gl_Position=p.xyww; }' }));
  mesh.name = 'planet sky'; mesh.frustumCulled = false; mesh.renderOrder = 90; // last of the opaque world, before anything transparent
  const color = new THREE.Color(), hor = new THREE.Color(), low = new THREE.Color(), B = look.bounce && { day: new THREE.Color(look.bounce.day), night: new THREE.Color(look.bounce.night) };
  return {
    mesh, colors: C, uniforms: u,
    // day and dusk 0-1: how much of each palette; what is left is night. sun: unit vector to the visible sun.
    set({ day, dusk = 0, sun, time = 0, quality = 2 }) {
      const night = Math.max(0, 1 - day - dusk);
      for (const k of KEYS) C[k].setRGB(0, 0, 0).add(color.copy(P.day[k]).multiplyScalar(day)).add(color.copy(P.dusk[k]).multiplyScalar(dusk)).add(color.copy(P.night[k]).multiplyScalar(night));
      u.uSun.value.copy(sun); u.uNight.value = night; u.uTime.value = time % 4000; u.uOct.value = quality > 1 ? 5 : quality > 0 ? 4 : 3;
      hor.copy(C.hor); low.copy(C.low);
      if (B) { low.copy(B.day).lerp(B.night, night); hor.lerp(low, look.bounce.nightOnly ? .4 * night : .4); }
      setSkyLight({ zenith: C.top, horizon: hor, ground: low, sun, glow: C.sun, glowPower: .55 * (1 - night), gain: 1 + (look.nightGain ?? 2.2) * night });
      return night;
    },
    dispose() { mesh.geometry.dispose(); mesh.material.dispose(); mesh.removeFromParent(); },
  };
}
// The share of day and dusk for a sun this high (its y component).
export function skyHour(y) {
  const s = (a, b) => { const t = Math.min(1, Math.max(0, (y - a) / (b - a))); return t * t * (3 - 2 * t); };
  const day = s(.1, .42);
  return { day, dusk: s(-.16, .1) * (1 - day) };
}

// Chandra Votive keeps one ceremonial hour, under the ring its orbital approach shows.
const VOTIVE = { top: 0x3c2f5c, hor: 0xc8b2c0, low: 0x7d6f86, sun: 0xffe6c8, lit: 0xf3dfe4, shade: 0x82719c };
export const CHANDRA_SKY = { bounce: { day: 0xe0a468, night: 0xe0a468 }, cloud: [.5, .55, .5, .7], ring: [.75, .3, .52, -.8], day: VOTIVE, dusk: VOTIVE, night: VOTIVE };
