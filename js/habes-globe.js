// Habes seen from its own orbit: deep oceans with a sun glint, emerald
// continents and ivory highlands, drifting cloud bands, an atmosphere rim
// and the lit settlements of the night side. Two meshes, one shader each.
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
void main(){vec3 n=normalize(vN);
 // Large oceans, wide grasslands and forests, high ranges, ice caps.
 float c=fb(n*2.2+vec3(.3,1.1,.7))+.3*fb(n*6.5);float land=smoothstep(.585,.61,c);float coast=smoothstep(.53,.585,c)*(1.-land);
 float lat=abs(n.y);float ridge=1.-abs(2.*fb(n*5.5+9.)-1.);float range=smoothstep(.78,.92,ridge)*smoothstep(.64,.74,c);
 vec3 ocean=mix(vec3(.01,.045,.12),vec3(.02,.1,.19),fb(n*14.)*.6);ocean=mix(ocean,vec3(.05,.3,.33),coast);
 float dry=smoothstep(.45,.65,fb(n*4.+2.));vec3 forest=mix(vec3(.04,.16,.06),vec3(.06,.2,.05),fb(n*12.));vec3 grass=mix(vec3(.2,.32,.11),vec3(.36,.38,.16),fb(n*9.+4.));
 vec3 ground=mix(forest,grass,dry);ground=mix(ground,vec3(.03,.13,.05),smoothstep(.25,.0,lat)*.6);
 ground=mix(ground,vec3(.42,.4,.36),range);ground=mix(ground,vec3(.9,.93,.95),range*smoothstep(.9,.97,ridge));
 vec3 col=mix(ocean,ground,land);float ice=smoothstep(.74,.8,lat+.06*fb(n*8.));col=mix(col,vec3(.88,.92,.95),ice);
 float cl=fb(n*5.+vec3(t*.004,0.,t*.002))*1.15-.1;cl=smoothstep(.6,.9,cl+.18*sin(n.y*9.+fb(n*3.)*4.));
 float lit=dot(n,sun);float day=smoothstep(-.08,.25,lit);
 vec3 v=normalize(cameraPosition-vW);vec3 h=normalize(sun+v);float spec=pow(max(dot(n,h),0.),420.)*(1.-land)*(1.-cl)*1.6*day+pow(max(dot(n,h),0.),40.)*(1.-land)*.12*day;
 vec3 dayCol=col*(.18+1.05*max(lit,0.))+spec*vec3(1.,.93,.8);
 dayCol=mix(dayCol,vec3(.95,.97,.96)*(.2+1.*max(lit,0.)),cl*.88);
 // A few planned cities only, and the moons and nebula keep the night side
 // softly lit rather than dark.
 float towns=0.;for(int i=0;i<6;i++){vec3 cpos=normalize(vec3(sin(float(i)*2.4+.5),.5*sin(float(i)*1.7),cos(float(i)*2.4+.5)));float d=1.-dot(n,cpos);towns+=exp(-d*700.)*1.8+exp(-d*120.)*.5*smoothstep(.5,.72,fb(n*60.));}
 towns*=land*(1.-ice);vec3 night=vec3(1.,.8,.48)*towns+vec3(.35,1.,.78)*towns*.25;
 vec3 moon=col*vec3(.32,.4,.48)*.3+vec3(.01,.02,.03)*(1.-cl)+vec3(.06,.075,.085)*cl;
 vec3 o=mix(moon,dayCol,day)+night*(1.-day*.85);
 // Violet veil: the owner's purple filter, a haze over the whole disc that
 // thickens toward the limb, plus a violet atmosphere rim.
 float rim=pow(1.-max(dot(n,v),0.),3.);vec3 veil=vec3(.42,.22,.62);
 o=mix(o,o*vec3(.82,.62,1.05)+veil*.05,.55);o+=veil*rim*(.25+.75*day)*.9+vec3(.3,.5,.7)*rim*day*.2;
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
 const g=new THREE.Group();g.position.copy(center);
 const body=new THREE.Mesh(new THREE.SphereGeometry(radius,112,72),surf),halo=new THREE.Mesh(new THREE.SphereGeometry(radius*1.028,64,40),air);
 const moonGeo=new THREE.IcosahedronGeometry(1,3),moonMat=new THREE.MeshStandardMaterial({color:0xcfcabd,roughness:.95,metalness:0});
 moons=new THREE.InstancedMesh(moonGeo,moonMat,MOONS.length);moons.frustumCulled=false;placeMoons();
 g.add(body,halo,moons);g.userData.dispose=()=>{body.geometry.dispose();halo.geometry.dispose();surf.dispose();air.dispose();moonGeo.dispose();moonMat.dispose();moons=null;};
 return g;
}
