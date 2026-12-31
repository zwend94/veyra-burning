// Habes surface materials: dressed ivory masonry, living lawns and deep
// moving water. Shared by the palace, the regions and the base scene. Pure
// shader work on the standard material, so lighting, fog and shadows stay
// the engine's own; nothing here adds collision or draw calls.
import {THREE} from './core.js';

const time={value:0};
export function tickHabesLook(dt){time.value=(time.value+dt)%3600;}

const NOISE=`
float hbH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hbN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hbH(i),hbH(i+vec2(1,0)),f.x),mix(hbH(i+vec2(0,1)),hbH(i+1.),f.x),f.y);}
float hbF(vec2 p){return hbN(p)*.5+hbN(p*2.03+7.)*.3+hbN(p*4.1+19.)*.2;}`;
const worldVarying=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 hbW;varying vec3 hbWN;')
  .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nhbW=(modelMatrix*vec4(transformed,1.)).xyz;hbWN=normalize(mat3(modelMatrix)*objectNormal);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 hbW;varying vec3 hbWN;'+NOISE);
};

// Ashlar courses on pale stone, fading with distance so it never shimmers.
// Saturated colours (jade roofs, brass, planting) keep a smooth finish.
export function habesStone(o={}){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.roughness??.62,metalness:o.metalness??.08});
 m.onBeforeCompile=s=>{worldVarying(s);
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float pale=smoothstep(.3,.6,mx)*(1.-smoothstep(.18,.42,(mx-mn)/max(mx,1e-3)));
vec3 a=abs(hbWN);vec2 u=a.y>.7?hbW.xz*vec2(.55,.55):(a.x>a.z?vec2(hbW.z,hbW.y):vec2(hbW.x,hbW.y));
float row=floor(u.y/.75);vec2 g=vec2((u.x+hbH(vec2(row,2.))*1.6)/1.55,u.y/.75);vec2 f=fract(g);vec2 w=fwidth(u)/vec2(1.55,.75)+1e-4;
float near=1.-smoothstep(.06,.5,max(w.x,w.y));float seam=(1.-smoothstep(.02,.02+w.y*1.5,min(f.y,1.-f.y)))+(1.-smoothstep(.015,.015+w.x*1.5,min(f.x,1.-f.x)))*.8;
float block=hbH(floor(g));float weather=hbF(hbW.xz*.08+hbW.y*.05);
vec3 tint=c*(.93+.12*block)*(.9+.16*weather);tint*=1.-.32*clamp(seam,0.,1.)*near;
c=mix(c*(.95+.08*weather),tint,pale);
float brass=smoothstep(.25,.5,(mx-mn)/max(mx,1e-3))*step(c.b,c.r*.7)*step(.35,mx);
diffuseColor.rgb=c*(1.+.08*brass);}`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
{vec3 c=vColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float brass=smoothstep(.25,.5,(mx-mn)/max(mx,1e-3))*step(c.b,c.r*.7)*step(.35,mx);roughnessFactor=mix(roughnessFactor,.32,brass);}`)
  .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
{vec3 c=vColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float brass=smoothstep(.25,.5,(mx-mn)/max(mx,1e-3))*step(c.b,c.r*.7)*step(.35,mx);metalnessFactor=mix(metalnessFactor,.75,brass);}`);
 };
 m.customProgramCacheKey=()=>'habes-stone-v2';return m;
}

// Lawns, meadow and dry ridges: two greens and a warm field colour mixed by
// world noise, with fine grain near the camera. Roads keep their vertex colour.
export function habesTerrain(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0});
 m.onBeforeCompile=s=>{worldVarying(s);
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 c=diffuseColor.rgb;float green=smoothstep(.05,.2,c.g-c.r);
float n=hbF(hbW.xz*.012),d=hbF(hbW.xz*.07+3.),fine=hbN(hbW.xz*1.7);
vec3 lawn=mix(vec3(.15,.33,.12),vec3(.27,.44,.17),n);lawn=mix(lawn,vec3(.43,.45,.22),smoothstep(.62,.8,d)*.55);
float slope=1.-clamp(hbWN.y,0.,1.);lawn=mix(lawn,vec3(.42,.4,.33),smoothstep(.12,.35,slope));
vec2 w=fwidth(hbW.xz);float near=1.-smoothstep(.05,.4,max(w.x,w.y));lawn*=1.+near*(.18*(fine-.5));
float beach=smoothstep(-1.5,1.5,-hbW.y+3.)*step(900.,length(hbW.xz));
lawn=mix(lawn,vec3(.78,.72,.56),beach);
lawn*=mix(.5,1.,smoothstep(.05,.105,dot(c,vec3(.3333))));
c=mix(c*(.92+.1*n),lawn,green);diffuseColor.rgb=c;}`);
 };
 m.customProgramCacheKey=()=>'habes-terrain';return m;
}

// Deep blue water with moving ripples and a sky-coloured edge. Opaque, so it
// sorts like any other surface. shallow:true for pools and basins.
export function habesWater(o={}){
 const m=new THREE.MeshStandardMaterial({color:o.color??0x12426a,roughness:o.roughness??.12,metalness:.35});
 m.onBeforeCompile=s=>{worldVarying(s);s.uniforms.hbT=time;
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float hbT;')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float deepW=${o.levels?'step(hbW.y,-15.)':(o.shallow?'0.':'1.')};vec2 p=hbW.xz*mix(.22,.035,deepW);float t=hbT*mix(.35,.25,deepW);float e=.15;
float h0=hbN(p+vec2(t,t*.7))+.5*hbN(p*2.3-vec2(t*1.3,0.));float hx=hbN(p+vec2(e,0)+vec2(t,t*.7))+.5*hbN((p+vec2(e,0))*2.3-vec2(t*1.3,0.));float hz=hbN(p+vec2(0,e)+vec2(t,t*.7))+.5*hbN((p+vec2(0,e))*2.3-vec2(t*1.3,0.));
vec3 wn=normalize(vec3((h0-hx)*mix(.9,2.2,deepW),1.,(h0-hz)*mix(.9,2.2,deepW)));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
${o.levels?'if(hbW.y<-15.)diffuseColor.rgb=vec3(.006,.045,.125);':''}
{vec3 v=normalize(cameraPosition-hbW);float fr=pow(1.-clamp(v.y,0.,1.),4.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.6,.66),fr*.55);}`);
 };
 m.customProgramCacheKey=()=>'habes-water'+(o.levels?'l':o.shallow?'s':'d');return m;
}
