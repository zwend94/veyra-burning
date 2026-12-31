// The look shared by every craft a pilot can own: a panelled, weathered hull finish and a layered engine plume.
// Both are one shared material with no textures, so they add no triangles and no draws.
import { THREE } from './core.js';

// Plate seams, per-plate tone and gloss, and streaking toward the stern, in model metres so paint and hull
// shape are untouched. Detail fades out with distance instead of shimmering.
export const craftMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .56, metalness: .26 });
craftMaterial.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCP; varying vec3 vCN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCP=position; vCN=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vCP; varying vec3 vCN;
float ch(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// x: plate tone 0..1, y: seam 0..1
vec2 cplate(vec2 u){float row=floor(u.y);u.x+=ch(vec2(row,3.))*5.;float k=1.4+ch(vec2(row,9.))*1.4;vec2 g=vec2(u.x/k,u.y),f=fract(g),w=fwidth(g)+1e-5;
vec2 e=min(f,1.-f)*vec2(k,1.);float px=max(w.x*k,w.y),fade=1.-smoothstep(.1,.45,px);
return vec2(mix(.5,ch(floor(g)),fade),(1.-smoothstep(.016,.016+px*1.3,min(e.x,e.y)))*fade);}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
vec3 ca=abs(vCN); vec2 cu=ca.y>.6?vCP.xz:(ca.x>ca.z?vCP.zy:vCP.xy);
vec2 cs=cplate(cu/.85), cb=cplate(cu/3.4+17.);
float streak=ch(vec2(floor(cu.x*9.),floor(cu.y*.7)))*(1.-smoothstep(.03,.14,fwidth(cu.x)));
diffuseColor.rgb*=(.86+.24*cs.x)*(.92+.15*cb.x)*(1.-.42*cs.y)*(1.-.3*cb.y)*(1.-.13*step(.72,streak));`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+(cs.x-.5)*.5+cs.y*.3,.18,.95);`);
};
craftMaterial.customProgramCacheKey = () => 'craft-finish-1';

// Unit plume: nozzle at z 0, tip at z 1. Hot core, soft edge and drifting shock bands.
export const plumeGeometry = new THREE.ConeGeometry(1, 1, 14, 6, true).rotateX(Math.PI / 2).translate(0, 0, .5);
export const plumeMaterial = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x59d8ff) } },
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `varying float vT; varying vec3 vN; varying vec3 vV;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){ vT=position.z; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=-mv.xyz; gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`,
  fragmentShader: `uniform float uTime; uniform vec3 uColor; varying float vT; varying vec3 vN; varying vec3 vV;
#include <logdepthbuf_pars_fragment>
void main(){
#include <logdepthbuf_fragment>
float face=abs(dot(normalize(vN),normalize(vV))), body=pow(1.-clamp(vT,0.,1.),1.6);
float bands=1.+.4*sin(vT*30.-uTime*34.)*(1.-vT);
float core=pow(face,3.)*(1.-smoothstep(.05,.55,vT));
vec3 c=mix(uColor*1.25,vec3(1.25,1.4,1.5),core);
gl_FragColor=vec4(c, clamp(body*bands*(.1+.62*face*face),0.,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
});
// One material per flame colour, all on the same clock
const plumes = new Map([[0x59d8ff, plumeMaterial]]);
export function plumeFor(color) {
  let m = plumes.get(color);
  if (!m) { m = plumeMaterial.clone(); m.uniforms.uColor.value.set(color); m.uniforms.uTime = plumeMaterial.uniforms.uTime; plumes.set(color, m); }
  return m;
}

// Navigation lights: red to port, green to starboard, a white strobe on the spine. One draw per ship.
const beaconMaterial = new THREE.PointsMaterial({ size: .55, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
beaconMaterial.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{float d=length(gl_PointCoord-.5)*2.; diffuseColor.a*=1.-smoothstep(.15,1.,d);}`); };
export function beacons({ left, right, spine }) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([left[0] - .15, left[1], left[2], right[0] + .15, right[1], right[2], spine[0], spine[1] + .2, spine[2]], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute([3, .25, .2, .25, 3, .9, 3, 3, 3], 3));
  const p = new THREE.Points(g, beaconMaterial);
  p.onBeforeRender = () => { beaconMaterial.opacity = performance.now() % 1300 < 140 ? 1 : .55; };
  p.visible = false;
  return p;
}
export const tickPlume = () => { plumeMaterial.uniforms.uTime.value = performance.now() / 1000 % 1000; };
