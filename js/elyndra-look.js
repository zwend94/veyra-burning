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
 // Native basalt only: measured radial erosion and fractured dark mineral
 float firstVolcano=(1.-smoothstep(105.,190.,length(elW.xz-vec2(-875.,792.))));
 float secondVolcano=1.-smoothstep(130.,218.,length(elW.xz-vec2(-1110.,1030.)));
 float volcanicMask=max(firstVolcano,secondVolcano);
 float fissures=abs(sin(atan(elW.z-792.,elW.x+875.)*6.+elW.y*.045+erosion*1.8));
 vec3 basalt=mix(vec3(.035,.026,.03),vec3(.15,.115,.104),erosion);
 float strata=sin(elW.y*.44+elW.x*.052+erosion*4.5);
 basalt*=.77+.23*smoothstep(.03,.20,fissures)+.16*grit+.12*strata;
 c=mix(c,basalt,volcanicMask*.83);
 float shore=1.-smoothstep(0.,7.+4.*erosion,abs(elW.y-1.+erosion*1.4));c=mix(c,vec3(.42,.38,.25)*(1.+.2*erosion),shore*.55*(1.-secondVolcano));
 // Fractured secondary volcanic basin is the same terrain throughout,
 // with organic cooled crust and mineral lips rather than painted lines
 // on a separate strip with height mismatch.
 vec2 sq=elW.xz-vec2(-1110.,1030.);float sd=length(sq),sa=atan(sq.y,sq.x),g=elGrain(elW.xz*.12);
 float sridge=abs(sin((sa+.11*sin(sd*.054)+.07*sin(sd*.108+sa*3.))*3.));
 float channel=(1.-smoothstep(.035,.13,sridge))*smoothstep(24.,39.,sd)*(1.-smoothstep(150.,182.,sd));
 float mineralLip=channel*(1.-smoothstep(.23,.70,g));
 float central=1.-smoothstep(20.+4.*g,28.+5.*g,sd);
 c=mix(c,mix(vec3(.14,.069,.037),vec3(.31,.105,.024),g),max(mineralLip*.85,central*.82));
 float tidal=smoothstep(-8.,-1.5,elW.y)*(1.-smoothstep(-1.,1.,elW.y));c=mix(c,mix(vec3(.035,.17,.18),vec3(.18,.42,.32),elGrain(elW.xz*.075)),tidal*.72);diffuseColor.rgb=c;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec2 q=elW.xz-vec2(-875.,792.);float d=length(q),a=atan(q.y,q.x);
 float angle=a+.13*sin(d*.038)+.055*sin(d*.12+a*5.);float ridge=abs(sin(angle*4.69));
 float crack=(1.-smoothstep(.035,.12,ridge))*smoothstep(45.,59.,d)*(1.-smoothstep(125.,151.,d));
 float branch=pow(max(0.,1.-abs(sin((angle-.052*sin(d*.20))*8.62))),35.)*smoothstep(65.,78.,d)*(1.-smoothstep(110.,145.,d));totalEmissiveRadiance+=vec3(.85,.17,.028)*(crack*1.05+branch*.5);
 vec2 sq=elW.xz-vec2(-1110.,1030.);float sd=length(sq),sa=atan(sq.y,sq.x),g=elGrain(elW.xz*.12);
 float sridge=abs(sin((sa+.11*sin(sd*.054)+.07*sin(sd*.108+sa*3.))*3.));
 float width=.025+.04*g;
 float channel=(1.-smoothstep(width,width+.035,sridge))*smoothstep(24.,39.,sd)*(1.-smoothstep(150.,182.,sd));
 float pool=1.-smoothstep(20.+4.*g,27.+5.*g,sd);
 float crust=smoothstep(.16,.58,g);vec3 molten=mix(vec3(.42,.055,.006),vec3(1.02,.30,.025),crust);
 totalEmissiveRadiance+=molten*(channel*.86+pool*crust*1.22); }`);};
 m.customProgramCacheKey=()=> 'elyndra-terrain-v5';return m;
}
export function elyndraArchitecture(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.13});
 // Kit primitives tagged { surf } model their own joints, so they take the grain without the masonry courses.
 m.onBeforeCompile=s=>{vary(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float surf;flat varying float elJointed;').replace('#include <begin_vertex>','#include <begin_vertex>\nelJointed=surf;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nflat varying float elJointed;').replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 c=diffuseColor.rgb;float grain=elGrain(elW.xz*.09+elW.y*.11);vec3 a=abs(elN);vec2 u=a.y>.7?elW.xz:(a.x>a.z?elW.zy:elW.xy);
 float row=floor(u.y/1.4);vec2 g=vec2((u.x+elHash(vec2(row,3.))*3.)/3.8,u.y/1.4),f=fract(g),w=fwidth(u)/vec2(3.8,1.4)+.0001;
 float seam=1.-smoothstep(.015,.015+w.y*1.6,min(f.y,1.-f.y));seam+=.66*(1.-smoothstep(.01,.01+w.x*1.6,min(f.x,1.-f.x)));
 float pale=smoothstep(.2,.55,max(c.r,max(c.g,c.b)))*(1.-smoothstep(.1,.25,abs(c.r-c.b)));
 pale*=step(elJointed,.5);
 c*=.91+.18*grain;c*=1.-.30*clamp(seam,0.,1.)*pale*(1.-smoothstep(.06,.45,max(w.x,w.y)));
 float basaltMask=smoothstep(638.,690.,elW.z)*(1.-smoothstep(-665.,-620.,elW.x));
 float exposed=elGrain(u*.22)*.6+elNoise(u*.92)*.4;
 float fractured=1.-smoothstep(.02,.09,abs(sin(u.x*.71+sin(u.y*.4)*1.7)));
 float fleck=elNoise(u*2.1);float mineral=abs(sin(u.y*.32+sin(u.x*.09)*2.));
 c*=1.-basaltMask*(.27*fractured+.12*exposed);
 c=mix(c,c*vec3(1.07,.95,.90),basaltMask*grain*.28);
 c*=1.+basaltMask*(fleck*.10-.045)*smoothstep(.2,.6,mineral);diffuseColor.rgb=c;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float nave=(1.-smoothstep(10.,19.,abs(elW.x+700.)))*(1.-smoothstep(15.,20.,abs(elW.z-701.)));
 totalEmissiveRadiance+=diffuseColor.rgb*nave*.48;}`);};
 m.customProgramCacheKey=()=>'elyndra-mineral-v6';return m;
}
export function elyndraWater(){
 // Transparency is essential for the existing submerged pressure gallery.
 const m=new THREE.MeshStandardMaterial({color:0x126d82,roughness:.28,metalness:.25,transparent:true,opacity:.64,depthWrite:false,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{vary(s);s.uniforms.elTime=time;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float elTime;')
  .replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 v=normalize(cameraPosition-elW);vec2 p=elW.xz*.13;float wave=sin(p.x*.74+p.y*.40+elTime*.55)+.45*sin(p.y*.98-p.x*.18-elTime*.76);
 float fleck=elNoise(p*.9+vec2(elTime*.07,-elTime*.035));float streak=smoothstep(.78,.98,wave*.35+.5)*smoothstep(.4,.7,fleck);
 float near=1.-smoothstep(120.,900.,length(cameraPosition-elW));float fr=pow(1.-abs(v.y),3.);
 float reef=(1.-smoothstep(75.,170.,length(elW.xz-vec2(340.,120.))))*smoothstep(.1,.8,fleck);
 diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.32*fleck),vec3(.27,.55,.62),fr*.55)+near*.085*streak;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.48,.43),reef*.20*(1.-fr));}`);};
 m.customProgramCacheKey=()=>'elyndra-water-v2';return m;
}
