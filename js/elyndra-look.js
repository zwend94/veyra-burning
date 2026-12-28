// Oceanic mineral panels, reef texture/erosion and transparent moving water.
// All changes are native standard-material shaders; no extra texture or draw calls.
import {THREE} from './core.js';
const time={value:0};
export function tickElyndraLook(t){time.value=t%3600;}
const NOISE=`
float elHash(vec2 p){p=fract(p*vec2(123.34,345.21));p+=dot(p,p+19.19);return fract(p.x*p.y);}
float elNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(elHash(i),elHash(i+vec2(1,0)),f.x),mix(elHash(i+vec2(0,1)),elHash(i+vec2(1,1)),f.x),f.y);}
float elGrain(vec2 p){return .65*elNoise(p)+.35*elNoise(p*2.1+7.);}
`;
function vary(s){
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 elW;varying vec3 elN;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nelW=(modelMatrix*vec4(transformed,1.)).xyz;elN=normalize(mat3(modelMatrix)*objectNormal);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 elW;varying vec3 elN;'+NOISE);
}
export function elyndraTerrain(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94});
 m.onBeforeCompile=s=>{vary(s);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 c=diffuseColor.rgb;float erosion=elGrain(elW.xz*.026), grit=elNoise(elW.xz*.62);float near=1.-smoothstep(.15,1.2,length(fwidth(elW.xz)));float slope=1.-clamp(elN.y,0.,1.);
 c*=.82+.30*erosion+.15*near*(grit-.5);
 float green=smoothstep(.012,.08,c.g-c.r);c=mix(c,mix(vec3(.065,.147,.101),vec3(.19,.37,.23),erosion),green*.46);
 c=mix(c,c*.65+vec3(.05,.045,.035),smoothstep(.25,.75,slope)*.40);
 float shore=1.-smoothstep(0.,7.,abs(elW.y-1.));c=mix(c,vec3(.42,.38,.25)*(1.+.2*erosion),shore*.39);diffuseColor.rgb=c;}`);};
 m.customProgramCacheKey=()=>'elyndra-terrain-v1';return m;
}
export function elyndraArchitecture(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.13});
 m.onBeforeCompile=s=>{vary(s);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 c=diffuseColor.rgb;float grain=elGrain(elW.xz*.09+elW.y*.11);vec3 a=abs(elN);vec2 u=a.y>.7?elW.xz:(a.x>a.z?elW.zy:elW.xy);
 float row=floor(u.y/1.4);vec2 g=vec2((u.x+elHash(vec2(row,3.))*3.)/3.8,u.y/1.4),f=fract(g),w=fwidth(g)+.0001;
 float seam=1.-smoothstep(.015,.015+w.y*1.6,min(f.y,1.-f.y));seam+=.66*(1.-smoothstep(.01,.01+w.x*1.6,min(f.x,1.-f.x)));
 float pale=smoothstep(.2,.55,max(c.r,max(c.g,c.b)))*(1.-smoothstep(.1,.25,abs(c.r-c.b)));
 c*=.96+.08*grain;c*=1.-.17*clamp(seam,0.,1.)*pale*(1.-smoothstep(.06,.45,max(w.x,w.y)));diffuseColor.rgb=c;}`);};
 m.customProgramCacheKey=()=>'elyndra-mineral-v1';return m;
}
export function elyndraWater(){
 // Transparency is essential for the existing submerged pressure gallery.
 const m=new THREE.MeshStandardMaterial({color:0x126d82,roughness:.28,metalness:.25,transparent:true,opacity:.64,depthWrite:false,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{vary(s);s.uniforms.elTime=time;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float elTime;')
  .replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 v=normalize(cameraPosition-elW);vec2 p=elW.xz*.13;float wave=sin(p.x*.74+p.y*.40+elTime*.55)+.45*sin(p.y*.98-p.x*.18-elTime*.76);
 float fleck=elNoise(p*.9+vec2(elTime*.07,-elTime*.035));float streak=smoothstep(.78,.98,wave*.35+.5)*smoothstep(.4,.7,fleck);
 float near=1.-smoothstep(120.,900.,length(cameraPosition-elW));float fr=pow(1.-abs(v.y),3.);
 diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.32*fleck),vec3(.27,.55,.62),fr*.55)+near*.085*streak;}`);};
 m.customProgramCacheKey=()=>'elyndra-water-v1';return m;
}
