// Recovered #551 original procedural surface shading, active mapped globes only.
 // The author's exact noise, relief and cloud functions are reused below.
 // No changes to the authored geographic/alpha map or texture residency.
import { THREE } from './core.js';
export const NOISE_GLSL = `float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export const DETAIL_GLSL = `uniform vec4 uCloud; uniform float uTime;
float pfade(float f,float px){return 1.-smoothstep(.22,.65,f*px);}
const mat3 TURN=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float pfbm(vec3 p,float f,float px,int octaves){float a=.5,s=0.;for(int i=0;i<octaves;i++){float w=pfade(f,px);if(w<=0.)break;p=TURN*p;s+=a*w*(n3(p*f)-.5);f*=2.35;a*=.62;}return s;}
// a few scales of broken ground; the fall toward the sun shades the slopes
float relief(vec3 N,vec3 T,float px){float f=47.,a=1.,s=0.;vec3 p=N,t=T;for(int i=0;i<RELIEF;i++){float w=pfade(f,px);if(w<=0.)break;p=TURN*p;t=TURN*t;vec3 q=p*f;
 s+=(n3(q)-n3(q+t*.3))*w*a;f*=2.6;a*=.75;}return s;}
float cloudCover(vec3 N,float px){float a=uTime*uCloud.w,c=cos(a),s=sin(a);
 vec3 p=vec3(c*N.x+s*N.z,N.y*uCloud.z,c*N.z-s*N.x);
 // a gentle warp bends the fronts, fine octaves break them into cells, a slow mask leaves regions clear
 vec3 w=vec3(n3(p*2.6+11.),n3(p*2.6+23.),n3(p*2.6+47.))-.5;
 vec3 r=p+w*.17;
 float q=px*max(uCloud.z,1.);
 float v=.5+pfbm(r,8.,q,OCTAVES)*.85+pfbm(r+w*.06,27.,q,OCTAVES)*1.1;
 float lo=.5+(.5-uCloud.x)*.5-(n3(p*2.1+5.)-.5)*.3;
 return smoothstep(lo-.07,lo+.3,v)*uCloud.y;}`;


const OCTAVES=[2,3,4,5], RELIEF=[1,2,2,3];
export function localSurfaceProfile(art,tier) {
 const p=art?.localDetail;
 if(!p)return null;
 return {
   defines:{OCTAVES:OCTAVES[tier],RELIEF:RELIEF[tier]},
   uniforms:{
      uSurface:{value:new THREE.Vector2(p.relief,p.grain)},
      uCloud:{value:new THREE.Vector4(...p.clouds)},
      uCloudColor:{value:new THREE.Color(p.color)},
      uTime:{value:0}
   }
 };
}
export const LOCAL_SURFACE_GLSL=`${NOISE_GLSL}
${DETAIL_GLSL}
uniform vec2 uSurface; uniform vec3 uCloudColor;
vec3 surfaceDetail(vec3 N,vec3 painted,vec3 sun,float mu,float day){
 float px=length(fwidth(N))+1e-6;
 float grain=pfbm(N,38.,px,OCTAVES),fine=pfbm(N+vec3(7.,11.,17.),104.,px,OCTAVES-1);
 vec3 tangent=normalize(sun-N*mu+vec3(1e-5));
 float slope=relief(N,tangent,px)*.35;
 vec3 col=painted*(1.+uSurface.y*(grain*1.6+fine*1.1+pfbm(N,15.,px,2)*1.1));
 col*=1.+clamp(slope*uSurface.x*(1.25-.75*max(mu,0.)),-.4,.45)*smoothstep(-.05,.25,mu);
 // The original authored geography remains unwarped. Weather has no control
 // over shorelines or settlement alpha, and fades out at night.
 float cloud=cloudCover(N,px)*day;
 return mix(col,uCloudColor,cloud);
}`;
