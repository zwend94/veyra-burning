// The Lantern Drift: the slow luminous nebula that walls the Habes system
// off from casual traffic. Two nested back-faced shells of drifting noise,
// jade, turquoise and gold, added over the shared orbital sky. Render-only.
import {THREE} from './core.js';

const time={value:0};
export function tickHabesMists(dt){time.value=(time.value+dt)%7200;}
export function buildHabesMists(center){
 const mat=(scale,gain,seed)=>new THREE.ShaderMaterial({uniforms:{t:time},transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,side:THREE.BackSide,fog:false,
  vertexShader:`varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float t;varying vec3 vD;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.07+vec3(3.1,1.3,7.7);a*=.5;}return s;}
void main(){vec3 d=normalize(vD);vec3 q=d*${scale.toFixed(2)}+vec3(${seed.toFixed(1)},0.,t*.0015);
 float w=fb(q+fb(q*1.7)*1.4);float band=exp(-pow((d.y+.18*sin(d.x*2.5+d.z*1.5))*2.4,2.));
 float veil=smoothstep(.45,.85,w)*band;float fil=smoothstep(.7,.9,fb(q*3.2))*band;
 vec3 c=mix(vec3(.12,.3,.4),vec3(.2,.52,.48),smoothstep(.25,.7,fb(q*.7+5.)));c=mix(c,vec3(.95,.72,.32),fil*.7);
 float arc=pow(smoothstep(.9,.985,1.-abs(2.*fb(q*2.6+vec3(0.,t*.02,0.))-1.)),4.)*veil*(.6+.4*sin(t*1.7+q.x*20.));c+=vec3(.55,.95,1.)*arc*.3;
 gl_FragColor=vec4(c*(veil*.8+fil*.5+arc*.25)*${gain.toFixed(2)},1.);
 #include <colorspace_fragment>
}`});
 const g=new THREE.Group();g.position.copy(center);
 const far=new THREE.Mesh(new THREE.SphereGeometry(60000,48,32),mat(2.2,.75,1)),near=new THREE.Mesh(new THREE.SphereGeometry(26000,40,28),mat(3.6,.45,9));
 far.frustumCulled=near.frustumCulled=false;far.renderOrder=near.renderOrder=-5;g.add(far,near);
 g.userData.dispose=()=>{for(const m of [far,near]){m.geometry.dispose();m.material.dispose();}};
 return g;
}
