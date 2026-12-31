// Surface for belt rocks: broken ground, mineral veins and relief worked out from the rock's
// own coordinates. No textures and no extra draws; fine detail fades with distance.
import { THREE } from './core.js';

export const rockMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0 });
rockMaterial.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRP; varying float vRS;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
vRP=position; vRS=1.;
#ifdef USE_INSTANCING
vRS=length(instanceMatrix[1].xyz);
#endif`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRP; varying float vRS;
float rh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(rh(i),rh(i+vec3(1,0,0)),f.x),mix(rh(i+vec3(0,1,0)),rh(i+vec3(1,1,0)),f.x),f.y),
mix(mix(rh(i+vec3(0,0,1)),rh(i+vec3(1,0,1)),f.x),mix(rh(i+vec3(0,1,1)),rh(i+vec3(1,1,1)),f.x),f.y),f.z);}
// one octave, faded to its mean once a cell is down to a few pixels
float ro(vec3 p,float k){
vec3 q=p*k;float px=length(fwidth(q));float fade=smoothstep(.3,.9,px);
// At fade=1 the original mix is exactly .5. Skip the noise instead of evaluating it.
if(fade>=1.)return .5;
return mix(rn(q),.5,fade);
}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
float rBroad=ro(vRP,2.3),rMid=ro(vRP,7.),rFine=ro(vRP,22.);
float rRidge=1.-abs(2.*ro(vRP+rBroad*.35,4.2)-1.);
float rVein=smoothstep(.93,.995,rRidge)*smoothstep(.55,.75,rBroad)*smoothstep(.35,.65,rFine);
float rGrit=ro(vRP,63.), rPit=smoothstep(.62,.8,ro(vRP+7.,11.));
diffuseColor.rgb*=(.6+.8*rBroad)*(.66+.68*rMid)*(.74+.52*rFine)*(.84+.32*rGrit)*(1.-.34*rPit);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.5,1.34,1.08),rVein);
float rHeight=(rRidge*.05+rMid*.085+rFine*.026+rGrit*.007-rPit*.04)*vRS;`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor-rVein*.4,.3,1.);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
vec3 g=sign(det)*(dFdx(rHeight)*r1+dFdy(rHeight)*r2);normal=normalize(abs(det)*normal-g);}`);
};
rockMaterial.customProgramCacheKey = () => 'rock-finish-2';
