// One material for everything built on Corrowmere. The surface is read from
// the authored colour and the way it faces: limewash, dressed stone, setts
// underfoot, slate courses, weathered boards. No textures and no extra draws.
import { THREE } from './core.js';

export function isleMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .84, metalness: 0 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 ciP;varying vec3 ciN;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nciP=(modelMatrix*vec4(transformed,1.)).xyz;ciN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 ciP;varying vec3 ciN;float ciGloss;
float ciH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ciV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ciH(i),ciH(i+vec2(1,0)),f.x),mix(ciH(i+vec2(0,1)),ciH(i+1.),f.x),f.y);}
float ciF(vec2 p){return ciV(p)*.5+ciV(p*2.03+7.)*.3+ciV(p*4.1+19.)*.2;}
float ciSeam(vec2 g,vec2 k,vec2 w){vec2 f=fract(g),e=min(f,1.-f);return max(1.-smoothstep(k.x,k.x+w.x*1.5,e.x),1.-smoothstep(k.y,k.y+w.y*1.5,e.y));}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,1e-3);
vec3 n=normalize(ciN),a=abs(n);float up=n.y;vec2 u=a.y>.7?ciP.xz:(a.x>a.z?vec2(ciP.z,ciP.y):vec2(ciP.x,ciP.y));
vec2 w=fwidth(u)+1e-4;float near=1.-smoothstep(.05,.4,max(w.x,w.y)),mid=1.-smoothstep(.12,.7,max(w.x,w.y));
float wide=ciF(ciP.xz*.11+ciP.y*.07),fine=ciV(u*5.);ciGloss=.84;
float pale=smoothstep(.36,.5,mx),grey=1.-smoothstep(.3,.42,sat);
if(c.b>c.r*1.12&&mx<.2&&up>.12&&up<.97){ // slate courses, each slate its own tone
 float row=ciP.y/.26/sqrt(max(.05,1.-up*up));vec2 g=vec2((a.x>a.z?ciP.z:ciP.x)/.42+.5*mod(floor(row),2.),row),q=vec2(w.x/.42,fwidth(row))+1e-4;float k=1.-smoothstep(.2,1.,max(q.x,q.y));
 float t=ciH(floor(g));c*=mix(1.,(.78+.42*t)*(1.-.45*ciSeam(g,vec2(.03,.05),q)),k)*(.84+.32*wide);c=mix(c,vec3(.17,.19,.10),smoothstep(.62,.8,ciF(ciP.xz*.5))*.35);ciGloss=.52+.2*t;}
else if(c.r>c.b*1.5&&(mx<.26||mx<.42&&sat>.6)&&sat>.4){ // boards and beams
 float g=ciV(vec2(u.x*1.3,u.y*17.))*.5+ciV(vec2(u.x*15.,u.y*1.1))*.5;c*=mix(1.,.72+.55*g,near)*(.9+.2*wide);if(up>.9){float b=u.x/.38;c*=1.-.4*(1.-smoothstep(.03,.03+w.x*4.,min(fract(b),1.-fract(b))))*mid;}ciGloss=.8;}
else if(grey*step(.1,mx)>.5&&mx<.43){ if(up>.72){ // setts underfoot
 vec2 g=u/vec2(.62,.42);vec2 q=w/vec2(.62,.42);g.x+=.5*mod(floor(g.y),2.);float t=ciH(floor(g)),k=1.-smoothstep(.25,.95,max(q.x,q.y));c*=mix(1.,(.8+.34*t)*(1.-.42*ciSeam(g,vec2(.07,.09),q)),k)*(.8+.4*wide);float wet=smoothstep(.55,.72,ciF(ciP.xz*.045+3.));c*=1.-.2*wet;ciGloss=.8-.35*wet;}
 else{ // coursed rubble
 float r=floor(u.y/.5);vec2 g=vec2(u.x/(.7+.55*ciH(vec2(r,3.)))+ciH(vec2(r,1.))*3.,u.y/.5),q=w/vec2(.95,.5);float t=ciH(floor(g)),k=1.-smoothstep(.2,.9,max(q.x,q.y));c*=mix(1.,(.76+.44*t)*(1.-.46*ciSeam(g,vec2(.035,.05),q)),k)*(.84+.32*wide);c=mix(c,vec3(.13,.16,.08),smoothstep(.6,.85,wide)*.35);}}
else if(pale>.5&&a.y<.5){ // limewash over uneven plaster, streaked by rain
 float streak=ciF(vec2(u.x*1.7,u.y*.16)),lump=ciF(u*1.3);c*=.9+.16*lump;c*=mix(1.,.8+.28*streak,.75);c*=1.+near*.1*(fine-.5);}
else c*=.92+.16*wide;
diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=ciGloss;');
  };
  m.customProgramCacheKey = () => 'corrowmere-built'; return m;
}
