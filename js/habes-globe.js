// Habes seen from its own orbit: on the owner's direction, a Neptune-like
// banded purple world with a great storm and bright cirrus, an atmosphere
// rim and seven small moons. Three draws.
import {THREE} from './core.js';
import {STAR} from './celestial.js';

const time={value:0};let moons=null;
// Seven small moons on tilted orbits far outside any flight path.
const MOONS=[[7600,330,.2,.6,.012],[9200,420,-.35,2.1,.009],[10800,260,.5,3.7,.007],[12400,520,-.15,5.2,.006],[13600,210,.8,1.2,.005],[15200,380,-.6,4.4,.004],[16800,300,.3,.3,.0035]];
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_ax=new THREE.Vector3(1,0,0);
function placeMoons(){if(!moons)return;MOONS.forEach(([r,size,tilt,phase,speed],i)=>{const a=phase+time.value*speed;_p.set(Math.cos(a)*r,0,Math.sin(a)*r).applyAxisAngle(_ax,tilt);_s.setScalar(size);_m.compose(_p,_q,_s);moons.setMatrixAt(i,_m);});moons.instanceMatrix.needsUpdate=true;}
export function tickHabesGlobe(dt){time.value=(time.value+dt)%7200;placeMoons();}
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
// The owner's direction: Habes from orbit reads like Neptune, but purple.
// Smooth banded deep atmosphere, a great dark storm, thin bright cirrus,
// limb darkening and a violet rim. No continents or city lights.
void main(){vec3 n=normalize(vN);float lat=n.y;
 float lon=atan(n.z,n.x);float warp=fb(vec3(lat*6.,lon*.6,t*.003))*.35;
 float bands=sin((lat+warp*.25)*15.)*.5+.5;float fine=sin((lat+warp*.4)*48.+fb(n*6.)*3.)*.5+.5;
 vec3 deep=vec3(.12,.04,.32),mid=vec3(.27,.11,.6),pale=vec3(.5,.33,.84);
 vec3 col=mix(mid,deep,smoothstep(.2,.9,abs(lat))*.7);col=mix(col,mix(deep,pale,bands),.32);col=mix(col,pale,smoothstep(.75,1.,fine)*.12);col=mix(col,vec3(.26,.12,.5),smoothstep(.55,.95,abs(lat))*.6);
 vec3 sp=normalize(vec3(.55,-.32,.77));float sd=length((n-sp)*vec3(1.,1.7,1.));float storm=smoothstep(.22,.08,sd+fb(n*12.)*.05);
 col=mix(col,vec3(.07,.03,.18),storm*.85);float halo=smoothstep(.3,.2,sd)*(1.-storm);col=mix(col,pale,halo*.35);
 float cir=smoothstep(.62,.82,fb(vec3(lat*22.,lon*2.+t*.01,1.)+fb(n*4.)*.6))*smoothstep(.55,.0,abs(abs(lat)-.28));
 cir+=smoothstep(.12,.05,sd-.06)*smoothstep(.5,.8,fb(n*30.))*.8;
 float lit=dot(n,sun);float day=smoothstep(-.1,.3,lit);vec3 v=normalize(cameraPosition-vW);float mu=max(dot(n,v),0.);
 vec3 o=col*(.04+1.1*max(lit,0.))*(.55+.45*pow(mu,.45));o+=vec3(.92,.9,1.)*cir*max(lit,0.)*.9;
 vec3 hh=normalize(sun+v);o+=vec3(.6,.5,.9)*pow(max(dot(n,hh),0.),60.)*.08*day;
 float rim=pow(1.-mu,3.);o+=vec3(.55,.35,.95)*rim*(.2+.8*day)*.9;
 gl_FragColor=vec4(o,1.);
 #include <colorspace_fragment>
}`});
 const air=new THREE.ShaderMaterial({uniforms:{sun:{value:sun}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,
  vertexShader:`varying vec3 vN;varying vec3 vW;void main(){vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 sun;varying vec3 vN;varying vec3 vW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);
 float edge=pow(clamp(abs(dot(n,v)),0.,1.),3.)*smoothstep(0.,.35,abs(dot(n,v)));float day=smoothstep(-.35,.4,dot(n,sun));
 vec3 c=mix(vec3(.85,.45,.6),vec3(.58,.42,.95),smoothstep(-.1,.4,dot(n,sun)));gl_FragColor=vec4(c*edge*day*.9,1.);
 #include <colorspace_fragment>
}`});
 const g=new THREE.Group();g.position.copy(center);g.name='local-planet-globe';// the name the shared orbit-art fixture looks for
 const body=new THREE.Mesh(new THREE.SphereGeometry(radius,112,72),surf),halo=new THREE.Mesh(new THREE.SphereGeometry(radius*1.028,64,40),air);
 const moonGeo=new THREE.IcosahedronGeometry(1,3),moonMat=new THREE.MeshStandardMaterial({color:0xcfcabd,roughness:.95,metalness:0});
 moons=new THREE.InstancedMesh(moonGeo,moonMat,MOONS.length);moons.frustumCulled=false;placeMoons();
 g.add(body,halo,moons);g.userData.dispose=()=>{body.geometry.dispose();halo.geometry.dispose();surf.dispose();air.dispose();moonGeo.dispose();moonMat.dispose();moons=null;};
 return g;
}

// The same banded purple world for every other orbit's sky (the shared
// celestial view paints a map from this). Returns night light, here none.
export function paintHabesGiant(x,y,z,c){
 const lon=Math.atan2(z,x),warp=.35*(.5+.5*Math.sin(lon*3+y*7)*Math.cos(lon*1.3-y*4));
 const bands=Math.sin((y+warp*.25)*15)*.5+.5,polar=Math.min(1,Math.max(0,(Math.abs(y)-.2)/.7));
 const mid=[.27,.11,.6],deep=[.12,.04,.32],pale=[.5,.33,.84],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 let col=mix(mid,deep,polar*.7);col=mix(col,mix(deep,pale,bands),.32);
 const sd=Math.hypot(x-.55,(y+.32)*1.7,z-.77);if(sd<.22)col=mix(col,[.07,.03,.18],Math.min(1,(.22-sd)/.14)*.85);
 c.setRGB(col[0],col[1],col[2]);return 0;
}
paintHabesGiant.orbitalArt=Object.freeze({width:384,rimPower:2.6,airDepth:.85,rimStrength:.82});
