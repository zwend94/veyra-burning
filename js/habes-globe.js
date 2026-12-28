// Habes seen from its own orbit: deep oceans with a sun glint, emerald
// continents and ivory highlands, drifting cloud bands, an atmosphere rim
// and the lit settlements of the night side. Two meshes, one shader each.
import {THREE} from './core.js';
import {STAR} from './celestial.js';

const time={value:0};
export function tickHabesGlobe(dt){time.value=(time.value+dt)%7200;}
const NOISE3=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}`;

export function buildHabesGlobe(radius,center){
 const sun=new THREE.Vector3(STAR.dir.x,STAR.dir.y,STAR.dir.z).normalize();
 const surf=new THREE.ShaderMaterial({uniforms:{sun:{value:sun},t:time},
  vertexShader:`varying vec3 vN;varying vec3 vW;void main(){vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 sun;uniform float t;varying vec3 vN;varying vec3 vW;${NOISE3}
void main(){vec3 n=normalize(vN);
 float c=fb(n*2.6+vec3(.3,1.1,.7))+.32*fb(n*7.5);float land=smoothstep(.62,.65,c);float coast=smoothstep(.56,.62,c)*(1.-land);
 float hi=smoothstep(.86,.98,c);float lat=abs(n.y);
 vec3 ocean=mix(vec3(.012,.05,.13),vec3(.02,.11,.2),fb(n*14.)*.6);ocean=mix(ocean,vec3(.05,.3,.33),coast);
 vec3 green=mix(vec3(.06,.2,.08),vec3(.17,.33,.12),fb(n*11.+4.));vec3 ground=mix(green,vec3(.62,.58,.47),hi);ground=mix(ground,vec3(.86,.9,.92),smoothstep(.82,.9,lat));
 vec3 col=mix(ocean,ground,land);
 float cl=fb(n*5.+vec3(t*.004,0.,t*.002))*1.15-.1;cl=smoothstep(.6,.9,cl+.18*sin(n.y*9.+fb(n*3.)*4.));
 float lit=dot(n,sun);float day=smoothstep(-.08,.25,lit);
 vec3 v=normalize(cameraPosition-vW);vec3 h=normalize(sun+v);float spec=pow(max(dot(n,h),0.),420.)*(1.-land)*(1.-cl)*1.6*day+pow(max(dot(n,h),0.),40.)*(1.-land)*.12*day;
 vec3 dayCol=col*(.15+1.05*max(lit,0.))+spec*vec3(1.,.93,.8);
 dayCol=mix(dayCol,vec3(.95,.97,.96)*(.2+1.*max(lit,0.)),cl*.88);
 float towns=smoothstep(.62,.8,fb(n*38.))*land*(1.-hi)*(1.-cl*.8);float glass=smoothstep(.8,.95,fb(n*9.+2.))*land;
 vec3 night=vec3(1.,.78,.45)*towns*1.4+vec3(.3,1.,.75)*glass*towns*.8;
 vec3 o=dayCol+night*(1.-day);
 float rim=pow(1.-max(dot(n,v),0.),3.);o+=vec3(.4,.75,.72)*rim*(.15+.85*day)*.7;
 gl_FragColor=vec4(o,1.);
 #include <colorspace_fragment>
}`});
 const air=new THREE.ShaderMaterial({uniforms:{sun:{value:sun}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,
  vertexShader:`varying vec3 vN;varying vec3 vW;void main(){vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 sun;varying vec3 vN;varying vec3 vW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);
 float edge=pow(clamp(abs(dot(n,v)),0.,1.),3.)*smoothstep(0.,.35,abs(dot(n,v)));float day=smoothstep(-.35,.4,dot(n,sun));
 vec3 c=mix(vec3(.95,.55,.32),vec3(.45,.85,.8),smoothstep(-.1,.4,dot(n,sun)));gl_FragColor=vec4(c*edge*day*.9,1.);
 #include <colorspace_fragment>
}`});
 const g=new THREE.Group();g.position.copy(center);
 const body=new THREE.Mesh(new THREE.SphereGeometry(radius,112,72),surf),halo=new THREE.Mesh(new THREE.SphereGeometry(radius*1.028,64,40),air);
 g.add(body,halo);g.userData.dispose=()=>{body.geometry.dispose();halo.geometry.dispose();surf.dispose();air.dispose();};
 return g;
}
