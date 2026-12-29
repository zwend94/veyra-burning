// Sevenbridge's surfaces: glazed tile fronts with real window bays, slab
// streets, slow canal water. The bays are drawn in the material, so a street
// of six-storey houses costs a handful of boxes. Families are set per part.
import { THREE } from './core.js';

export const BAY = 3.6, SURF = { arch: 1, wide: 2, porthole: 3, tile: 4, pave: 5, roof: 6, wood: 7, lawn: 8, sett: 9 };
const time = { value: 0 }; export const tickSeven = dt => { time.value = (time.value + dt) % 3600; };
const NOISE = `
float csH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float csV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(csH(i),csH(i+vec2(1,0)),f.x),mix(csH(i+vec2(0,1)),csH(i+1.),f.x),f.y);}
float csF(vec2 p){return csV(p)*.5+csV(p*2.03+7.)*.3+csV(p*4.1+19.)*.2;}
float csLine(float f,float k,float w){f=min(f,1.-f);return 1.-smoothstep(k,k+w*1.5,f);}`;
const varyings = (s, attr) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${attr ? 'attribute float surf;flat varying float csS;' : ''}varying vec3 csP;varying vec3 csN;`).replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\ncsP=(modelMatrix*vec4(transformed,1.)).xyz;csN=normalize(mat3(modelMatrix)*objectNormal);${attr ? 'csS=surf;' : ''}`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${attr ? 'flat varying float csS;' : ''}varying vec3 csP;varying vec3 csN;${NOISE}`);
};
export function sevenMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: 0 });
  m.onBeforeCompile = s => {
    varyings(s, true);
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float csR=.72;vec3 csE=vec3(0.);
{vec3 c=diffuseColor.rgb,n=normalize(csN),a=abs(n);int S=int(csS+.5);vec2 u=a.y>.7?csP.xz:(a.x>a.z?vec2(csP.z,csP.y):vec2(csP.x,csP.y));vec2 w=fwidth(u)+1e-4;float px=max(w.x,w.y),wide=csF(csP.xz*.09+csP.y*.06);
vec3 accent=mix(c.brg,vec3(.05,.16,.19),.45);
if(S>=1&&S<=3&&a.y<.5){
 float near=1.-smoothstep(.25,1.1,px),fine=1.-smoothstep(.03,.16,px);vec2 b=vec2(u.x/${BAY.toFixed(1)},0.);float bay=floor(b.x),f=(fract(b.x)-.5)*${BAY.toFixed(1)},y=u.y-4.,fl=y<4.2?0.:1.+floor((y-4.2)/3.4),h=y<4.2?y:mod(y-4.2,3.4);float id=csH(vec2(bay+a.x*51.,fl));
 float win,frame;vec2 q; // signed distance to the opening, metres
 if(fl<.5){q=vec2(abs(f),h-.55);float top=2.05,r=1.28;win=q.y>top?length(vec2(q.x,q.y-top))-r:max(q.x-r,-q.y);}
 else if(S==1){q=vec2(abs(abs(f)-.72),h-.75);float top=1.55,r=.5;win=q.y>top?length(vec2(q.x,q.y-top))-r:max(q.x-r,-q.y);}
 else if(S==2){q=vec2(abs(f)-1.34,abs(h-1.75)-.86);win=max(q.x,q.y);}
 else{win=mod(bay+fl,2.)<.5?length(vec2(f,h-1.7))-1.05:max(abs(abs(f)-.62)-.34,abs(h-1.7)-1.);}
 float e=max(px,.012);float glass=1.-smoothstep(-e,e,win+.1),rim=(1.-smoothstep(-e,e,win-.11))*(1.-glass);
 // glazed tiles between the windows, each its own firing
 vec2 t=u/vec2(.42,.21);t.x+=.5*mod(floor(t.y),2.);vec2 tw=w/vec2(.42,.21);float seam=max(csLine(fract(t.x),.02,tw.x),csLine(fract(t.y),.03,tw.y)),fire=csH(floor(t));
 vec3 wall=c*mix(1.,(.86+.24*fire)*(1.-.3*seam),fine)*(.88+.22*wide);
 float band=fl>.5?smoothstep(.62,.58,h)*smoothstep(.06,.1,h):0.;float dia=step(.5,fract((abs(fract(u.x/.6)-.5)+abs(fract((h-.1)/.5)-.5))*1.));wall=mix(wall,mix(accent,c*1.12,dia),band*near*.8);
 wall*=1.-.3*smoothstep(3.2,3.4,h)*near;wall*=mix(.72,1.,smoothstep(0.,2.2,y));
 // glass: a dark room, a curtain, or a lamp
 vec3 v=normalize(vViewPosition);float fr=pow(1.-clamp(abs(dot(normalize(vNormal),v)),0.,1.),3.);vec3 room=mix(vec3(.03,.055,.075),vec3(.42,.40,.50),fr*.8+.16);float cur=step(.55,csH(vec2(bay*3.1,fl*7.+1.)))*smoothstep(.0,.05,abs(f)-.25*csH(vec2(bay,fl+9.)));room=mix(room,vec3(.52,.47,.42)*(.8+.3*csV(vec2(u.x*9.,1.))),cur*.55);
 float bar=max(csLine(fract(f/.62+.5),.03,w.x/.62),csLine(fract(h/1.05),.02,w.y/1.05))*near;room=mix(room,vec3(.10,.11,.12),bar*.8);
 float lit=step(id,fl<.5?.7:.27);vec3 lamp=mix(vec3(1.,.62,.28),vec3(1.,.80,.52),csH(vec2(fl,bay)))*(.55+.5*smoothstep(3.2,.4,h));csE=lamp*lit*glass*(1.-bar*.8)*(fl<.5?.85:.62);
 c=mix(wall,vec3(.66,.60,.50),rim);c=mix(c,room,glass);csR=mix(mix(.34,.62,seam*fine),.12,glass);csR=mix(csR,.55,rim);}
else if(S==4){vec2 t=u/.3;vec2 tw=w/.3;float seam=max(csLine(fract(t.x),.03,tw.x),csLine(fract(t.y),.03,tw.y)),k=1.-smoothstep(.2,.9,max(tw.x,tw.y)),fire=csH(floor(t));vec2 g=fract(t)-.5;float ring=smoothstep(.05,.0,abs(length(g)-.3)-.05);c*=mix(1.,(.84+.28*fire)*(1.-.35*seam),k);c=mix(c,accent,ring*k*step(.62,csH(floor(t/2.)))*.7);csR=.28+.3*seam*k;}
else if(S==5&&a.y>.7){vec2 t=u/vec2(1.8,.9);t.x+=.5*mod(floor(t.y),2.);vec2 tw=w/vec2(1.8,.9);float k=1.-smoothstep(.2,.9,max(tw.x,tw.y)),seam=max(csLine(fract(t.x),.008,tw.x),csLine(fract(t.y),.016,tw.y)),slab=csH(floor(t));c*=mix(1.,(.84+.26*slab)*(1.-.4*seam),k)*(.82+.34*wide);float wet=smoothstep(.58,.74,csF(csP.xz*.05+9.));c*=1.-.13*wet;csR=.78-.5*wet;}
else if(S==6){float r=csP.y/.22+csP.x*.0;vec2 t=vec2((a.x>a.z?csP.z:csP.x)/.36,a.y>.95?csP.z/.4:r);t.x+=.5*mod(floor(t.y),2.);vec2 tw=vec2(w.x/.36,max(fwidth(csP.y)/.22,1e-3));float k=1.-smoothstep(.2,1.,max(tw.x,tw.y)),g=length(fract(t)-vec2(.5,1.));c*=mix(1.,(.8+.4*csH(floor(t)))*(1.-.35*smoothstep(.62,.72,g)),k)*(.88+.25*wide);csR=.4;}
else if(S==7){float g=csV(vec2(u.x*1.3,u.y*16.))*.5+csV(vec2(u.x*14.,u.y*1.1))*.5;c*=mix(1.,.72+.5*g,1.-smoothstep(.03,.3,px))*(.9+.2*wide);csR=.6;}
else if(S==8){float g=csV(u*2.3)*.55+csV(u*7.9)*.45;c*=mix(1.,.72+.56*g,1.-smoothstep(.05,.5,px))*(.8+.4*wide);c=mix(c,vec3(.42,.40,.24),smoothstep(.62,.8,csF(u*.16+3.))*.4);csR=.95;}
else if(S==9&&a.y>.7){vec2 t=u/vec2(.62,.42);t.x+=.5*mod(floor(t.y),2.);vec2 tw=w/vec2(.62,.42);float k=1.-smoothstep(.2,.9,max(tw.x,tw.y)),seam=max(csLine(fract(t.x),.05,tw.x),csLine(fract(t.y),.07,tw.y));c*=mix(1.,(.76+.42*csH(floor(t)))*(1.-.45*seam),k)*(.84+.3*wide);csR=.6;}
else{c*=.9+.2*wide;}
diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=csR;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=csE;');
  };
  m.customProgramCacheKey = () => 'sevenbridge-built'; return m;
}
export function sevenWater() {
  const m = new THREE.MeshStandardMaterial({ color: 0x1b4a55, roughness: .1, metalness: .05 });
  m.onBeforeCompile = s => {
    varyings(s, false); s.uniforms.csT = time;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float csT;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec2 p=csP.xz;float e=.12;float t=csT*.35;
#define CSW(q) (csF((q)*.42+vec2(t,t*.6))+.5*csF((q)*1.3-vec2(t*1.4,t)))
float h=CSW(p),hx=CSW(p+vec2(e,0.)),hz=CSW(p+vec2(0.,e));float far=1.-smoothstep(.05,.8,max(fwidth(p.x),fwidth(p.y)));vec3 q=normalize(vec3((h-hx)/e*.16*far,1.,(h-hz)/e*.16*far));normal=normalize((viewMatrix*vec4(q,0.)).xyz);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{vec2 p=csP.xz;float d=csF(p*.08+vec2(csT*.01,0.));diffuseColor.rgb=mix(vec3(.018,.075,.09),vec3(.06,.18,.17),d);float leaf=smoothstep(.80,.83,csV(p*2.2+vec2(csT*.05,0.)))*smoothstep(.55,.7,csF(p*.13+4.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.60,.62),leaf);}`);
  };
  m.customProgramCacheKey = () => 'sevenbridge-water'; return m;
}
// Valley ground: silver turf low down, violet heath above, clay by the pits, slabs of road.
export function sevenGroundMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 });
  m.onBeforeCompile = s => {
    varyings(s, false);
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{vec2 p=csP.xz;vec3 k=diffuseColor.rgb;float n=csF(p*.012),d=csF(p*.055+3.),slope=1.-clamp(normalize(csN).y,0.,1.);vec2 w=fwidth(p);float near=1.-smoothstep(.05,.45,max(w.x,w.y)),fine=csV(p*2.1)*.6+csV(p*6.7)*.4;
vec3 turf=mix(vec3(.20,.27,.20),vec3(.33,.37,.27),n);turf=mix(turf,vec3(.45,.41,.33),smoothstep(.6,.84,d)*.45);
vec3 heath=mix(vec3(.20,.15,.27),vec3(.36,.26,.43),d);vec3 c=mix(turf,heath,smoothstep(16.,44.,csP.y+16.*(d-.5)));
vec3 rock=mix(vec3(.23,.20,.28),vec3(.42,.37,.44),csF(vec2(csP.y*.4+n*3.,dot(p,vec2(.05,.03)))));c=mix(c,rock,smoothstep(.16,.36,slope+.12*(d-.5)));
{vec2 t=p/vec2(1.5,.75);t.x+=.5*mod(floor(t.y),2.);vec2 tw=w/vec2(1.5,.75);float q=1.-smoothstep(.2,.9,max(tw.x,tw.y)),seam=max(csLine(fract(t.x),.012,tw.x),csLine(fract(t.y),.024,tw.y));vec3 slab=vec3(.52,.47,.45)*(.86+.24*d)*mix(1.,(.82+.3*csH(floor(t)))*(1.-.42*seam),q);c=mix(c,slab,smoothstep(.25,.75,k.r));}c=mix(c,mix(vec3(.50,.31,.22),vec3(.66,.50,.40),d),k.g*(1.-k.r));c=mix(c,vec3(.12,.20,.24),k.b*.6);
c*=1.+near*.32*(fine-.5);diffuseColor.rgb=c;}`);
  };
  m.customProgramCacheKey = () => 'sevenbridge-ground'; return m;
}
