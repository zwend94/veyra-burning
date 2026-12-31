// Habes seen from its own orbit: a champagne-gold and opalescent jade world.
// Champagne-gold landmasses, deep jade oceans with luminous turquoise
// shallows, ivory cloud, a warm golden halo and a dark petrol night side with
// restrained civic lights. Seven small moons. Three draws.
//
// One sin-based field (hf) and one cloud field (hc) drive both the shader
// below and the distant disc painter, so the near and far views agree.
import {THREE} from './core.js';
import {STAR, smoothstep} from './celestial.js';
import {NOISE_GLSL, LIGHTS_GLSL, DETAIL_GLSL, surfaceDefines, surfaceUniforms} from './planet-surface.js';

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

export function buildHabesGlobe(radius,center,quality=2){
 const sun=new THREE.Vector3(STAR.dir.x,STAR.dir.y,STAR.dir.z).normalize();
 const surf=new THREE.ShaderMaterial({defines:surfaceDefines(quality),uniforms:{...surfaceUniforms({paint:paintHabesGiant,air:[1,.84,.55]}),sun:{value:sun},cGold:{value:V(GOLD)},cJade:{value:V(JADE)},cShoal:{value:V(SHOAL)},cIvory:{value:V(IVORY)},cGlow:{value:V(GLOW)},cPetrol:{value:V(PETROL)}},
  vertexShader:`varying vec3 vN;varying vec3 vW;void main(){vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 sun,cGold,cJade,cShoal,cIvory,cGlow,cPetrol;varying vec3 vN;varying vec3 vW;
${NOISE_GLSL}
${LIGHTS_GLSL}
${DETAIL_GLSL}${GLSL_FIELDS}
// Champagne-gold landmasses, deep jade seas with turquoise coastal shallows,
// ivory cloud and polar frost, a golden limb halo and a petrol night side
// with a few restrained civic lights. No blue or purple.
void main(){vec3 n=normalize(vN);float px=length(fwidth(n))+1e-6;
 vec3 wp=vec3(n3(n*23.),n3(n*23.+31.7),n3(n*23.+57.3))-.5;
 if(pfade(71.,px)>0.) wp+=(vec3(n3(n*71.+3.),n3(n*71.+19.),n3(n*71.+43.))-.5)*.45*pfade(71.,px);
 vec3 q=normalize(n+wp*.03);
 float f=hf(q);float land=smoothstep(.215,.245,f);float coast=1.-smoothstep(0.,.14,abs(f-.23));
 float polar=smoothstep(.82,.97,abs(n.y));
 float grain=pfbm(n,38.,px,OCTAVES),fine=pfbm(n+wp*.04,104.,px,OCTAVES-1);
 vec3 T=normalize(sun-n*dot(n,sun)+vec3(1e-5));
 vec3 alb=mix(cJade,cShoal,coast*(1.-land)*.85);
 // gold uplands break into warm terraces and jade garden valleys
 vec3 ground=mix(cGold,cIvory,smoothstep(.55,1.,f)*.25);
 ground=mix(ground,ground*vec3(.7,.66,.5),smoothstep(.0,.3,pfbm(q,6.5,px,OCTAVES))*.75);
 ground=mix(ground,cJade*1.5,smoothstep(.12,.3,pfbm(q+7.,11.,px,OCTAVES))*.5);
 // ranges follow the coasts, with winding river valleys between them
 float ridge=pow(1.-abs(n3(q*24.+vec3(f*3.))*2.-1.),3.)*smoothstep(.3,.6,f)*pfade(24.,px);
 ground=mix(ground,cIvory,ridge*.38);
 ground*=1.-.22*artery(q*19.,.011)-.12*artery(q*57.+9.,.016);
 alb=mix(alb,ground,land);alb=mix(alb,cIvory,polar*.7);
 alb*=1.+(grain*.62+fine*.5)*mix(.3,1.,land);
 float lt=dot(n,sun);float day=smoothstep(-.12,.28,lt);
 float high=smoothstep(.25,.9,f);
 float slope=((high-smoothstep(.25,.9,hf(normalize(q+T*.012))))*3.+relief(n,T,px)*(.12+high*.3))*land;
 alb*=1.+clamp(slope*(1.25-.75*max(lt,0.)),-.5,.55)*smoothstep(-.05,.25,lt);
 float cl=max(smoothstep(.55,.95,hc(n))*(.35+cloudCover(n,px)),cloudCover(n,px)*.75);cl=min(cl,.92);
 vec3 v=normalize(cameraPosition-vW);float mu=max(dot(n,v),0.);
 float pts=specks(n*230.,.86)+specks(n*540.,.86)*.6,roads=artery(n*105.,.018)*smoothstep(.1,.3,pfbm(n+3.,17.,px,3));
 vec3 night=cPetrol*(.5+.5*mu)*1.4+cGold*(pts*1.9+roads*.5)*land*(1.-cl);
 vec3 lit=alb*(.05+1.05*max(lt,0.))*(.6+.4*pow(mu,.45));
 lit=mix(lit,cIvory*(.05+.95*max(lt,0.))*(.6+.4*pow(mu,.45)),cl*.62);
 vec3 o=mix(night,lit,day);
 o+=cGlow*pow(1.-mu,3.)*(.2+.8*day)*.55;
 vec3 hv=normalize(sun+v);o+=cIvory*pow(max(dot(n,hv),0.),70.)*(.07+.4*(1.-land)*(1.-cl))*day;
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
 c.setRGB(col[0],col[1],col[2]);c.terrain=land*(.3+.7*smoothstep(.45,.9,f));return 0;
}
paintHabesGiant.orbitalArt=Object.freeze({width:384,rimPower:2.6,airDepth:.85,rimStrength:.82,
 detail:Object.freeze({warp:.03,relief:.8,grain:.2,sharpen:.8,channels:.1}),clouds:Object.freeze({cover:.34,opacity:.6,stretch:1.35,drift:.0014,color:0xfff4dc})});
