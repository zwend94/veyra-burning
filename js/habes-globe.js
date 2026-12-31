// Habes seen from its own orbit: a champagne-gold and opalescent jade world.
// Champagne-gold landmasses, deep jade oceans with luminous turquoise
// shallows, ivory cloud, a warm golden halo and a dark petrol night side with
// restrained civic lights. Seven small moons. Three draws.
//
// One sin-based field (hf) and one cloud field (hc) drive both the shader
// below and the distant disc painter, so the near and far views agree.
import {THREE} from './core.js';
import {STAR, smoothstep} from './celestial.js';

const time={value:0};let moons=null;
// Seven small moons on tilted orbits far outside any flight path.
const MOONS=[[7600,330,.2,.6,.012],[9200,420,-.35,2.1,.009],[10800,260,.5,3.7,.007],[12400,520,-.15,5.2,.006],[13600,210,.8,1.2,.005],[15200,380,-.6,4.4,.004],[16800,300,.3,.3,.0035]];
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_ax=new THREE.Vector3(1,0,0);
function placeMoons(){if(!moons)return;MOONS.forEach(([r,size,tilt,phase,speed],i)=>{const a=phase+time.value*speed;_p.set(Math.cos(a)*r,0,Math.sin(a)*r).applyAxisAngle(_ax,tilt);_s.setScalar(size);_m.compose(_p,_q,_s);moons.setMatrixAt(i,_m);});moons.instanceMatrix.needsUpdate=true;}
export function tickHabesGlobe(dt){time.value=(time.value+dt)%7200;placeMoons();}

// Approved palette (sRGB hex), converted to linear for both shader and disc.
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
const GOLD=hex(0xD9BC80),JADE=hex(0x318C86),SHOAL=hex(0x91E1D1),IVORY=hex(0xFFF4DC),GLOW=hex(0xFFE4B0),PETROL=hex(0x082F35);
const mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const V=c=>new THREE.Vector3(...c);

// Shared geography: incommensurate sine terms give long interlocking arcs,
// not Earth-like continents. Land where hf is above about .23.
const hf=(x,y,z)=>Math.sin(x*2.3+z*1.4+y*.8)*.5+Math.sin(-x*1.2+z*2.7-y*1.9)*.35+Math.sin(y*3.1+x*.4)*.25+Math.sin(x*5.3+y*4.7+z*6.1)*.12;
const hc=(x,y,z)=>.5+.5*Math.sin(x*4.1-y*2.2+z*1.7)*Math.sin(y*3.3+z*4.4-x*.9);
const GLSL_FIELDS=`
float hf(vec3 n){return sin(n.x*2.3+n.z*1.4+n.y*.8)*.5+sin(-n.x*1.2+n.z*2.7-n.y*1.9)*.35+sin(n.y*3.1+n.x*.4)*.25+sin(n.x*5.3+n.y*4.7+n.z*6.1)*.12;}
float hc(vec3 n){return .5+.5*sin(n.x*4.1-n.y*2.2+n.z*1.7)*sin(n.y*3.3+n.z*4.4-n.x*.9);}`;

export function buildHabesGlobe(radius,center){
 const sun=new THREE.Vector3(STAR.dir.x,STAR.dir.y,STAR.dir.z).normalize();
 const surf=new THREE.ShaderMaterial({uniforms:{sun:{value:sun},t:time,cGold:{value:V(GOLD)},cJade:{value:V(JADE)},cShoal:{value:V(SHOAL)},cIvory:{value:V(IVORY)},cGlow:{value:V(GLOW)},cPetrol:{value:V(PETROL)}},
  vertexShader:`varying vec3 vN;varying vec3 vW;void main(){vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 sun,cGold,cJade,cShoal,cIvory,cGlow,cPetrol;uniform float t;varying vec3 vN;varying vec3 vW;${GLSL_FIELDS}
// Champagne-gold landmasses, deep jade seas with turquoise coastal shallows,
// ivory cloud and polar frost, a golden limb halo and a petrol night side
// with a few restrained civic lights. No blue or purple.
void main(){vec3 n=normalize(vN);
 float f=hf(n);float land=smoothstep(.2,.26,f);float coast=1.-smoothstep(0.,.14,abs(f-.23));
 float polar=smoothstep(.82,.97,abs(n.y));
 vec3 alb=mix(cJade,cShoal,coast*(1.-land)*.85);
 vec3 ground=mix(cGold,cIvory,smoothstep(.55,1.,f)*.25);
 alb=mix(alb,ground,land);alb=mix(alb,cIvory,polar*.7);
 float cl=smoothstep(.6,.9,hc(n));alb=mix(alb,cIvory,cl*.55);
 float lt=dot(n,sun);float day=smoothstep(-.12,.28,lt);
 vec3 v=normalize(cameraPosition-vW);float mu=max(dot(n,v),0.);
 float hh=fract(sin(dot(floor(n*70.),vec3(12.9898,78.233,37.719)))*43758.5453);
 vec3 night=cPetrol*(.5+.5*mu)*1.4+cGold*step(.982,hh)*land*(1.-cl)*1.2;
 vec3 o=mix(night,alb*(.05+1.05*max(lt,0.))*(.6+.4*pow(mu,.45)),day);
 o+=cGlow*pow(1.-mu,3.)*(.2+.8*day)*.55;
 vec3 hv=normalize(sun+v);o+=cIvory*pow(max(dot(n,hv),0.),48.)*.07*day;
 gl_FragColor=vec4(o,1.);
 #include <colorspace_fragment>
}`});
 const air=new THREE.ShaderMaterial({uniforms:{sun:{value:sun},cGlow:{value:V(GLOW)},cShoal:{value:V(SHOAL)},cJade:{value:V(JADE)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,
  vertexShader:`varying vec3 vN;varying vec3 vW;void main(){vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 sun,cGlow,cShoal,cJade;varying vec3 vN;varying vec3 vW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);
 float edge=pow(clamp(abs(dot(n,v)),0.,1.),3.)*smoothstep(0.,.35,abs(dot(n,v)));float day=smoothstep(-.35,.4,dot(n,sun));
 vec3 pearl=mix(cGlow,cShoal,.18*(.5+.5*sin(dot(n,vec3(7.,3.,5.)))));
 vec3 c=mix(cJade,pearl,smoothstep(-.1,.4,dot(n,sun)));gl_FragColor=vec4(c*edge*day*.9,1.);
 #include <colorspace_fragment>
}`});
 const g=new THREE.Group();g.position.copy(center);g.name='local-planet-globe';// the name the shared orbit-art fixture looks for
 const body=new THREE.Mesh(new THREE.SphereGeometry(radius,112,72),surf),halo=new THREE.Mesh(new THREE.SphereGeometry(radius*1.028,64,40),air);
 const moonGeo=new THREE.IcosahedronGeometry(1,3),moonMat=new THREE.MeshStandardMaterial({color:0xcfcabd,roughness:.95,metalness:0});
 const moonInstances=new THREE.InstancedMesh(moonGeo,moonMat,MOONS.length);
 moons=moonInstances;moonInstances.frustumCulled=false;placeMoons();
 g.add(body,halo,moonInstances);
 let disposed=false;
 g.userData.dispose=()=>{
  if(disposed)return;
  disposed=true;
  if(moons===moonInstances)moons=null;
  moonInstances.dispose();
  body.geometry.dispose();halo.geometry.dispose();surf.dispose();air.dispose();moonGeo.dispose();moonMat.dispose();
 };
 return g;
}

// The same gold and jade world for every other orbit's sky (the shared
// celestial view paints a map from this). Albedo only; the sky shader lights
// it. Returns night light, here none.
export function paintHabesGiant(x,y,z,c){
 const f=hf(x,y,z),land=smoothstep(.2,.26,f),coast=1-smoothstep(0,.14,Math.abs(f-.23));
 const polar=smoothstep(.82,.97,Math.abs(y));
 let col=mix3(JADE,SHOAL,coast*(1-land)*.85);
 col=mix3(col,mix3(GOLD,IVORY,smoothstep(.55,1,f)*.25),land);
 col=mix3(col,IVORY,polar*.7);
 col=mix3(col,IVORY,smoothstep(.6,.9,hc(x,y,z))*.55);
 c.setRGB(col[0],col[1],col[2]);return 0;
}
paintHabesGiant.orbitalArt=Object.freeze({width:384,rimPower:2.6,airDepth:.85,rimStrength:.82});
