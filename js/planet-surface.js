// Shared orbital surface shading for every planet. Geography and palette come from each planet's own map or
// field; this adds the per-pixel work Veyra's orbit has and a painted map cannot hold: warped coastlines,
// ground grain, sun-facing relief, ocean glint, drifting cloud, crisp settlement light and a limb glow.
// Every frequency is dropped once it is finer than about two pixels, so distance never makes it shimmer.
import { THREE } from './core.js';

export const planetTime = { value: 0 };   // seconds, drives cloud drift

// Value noise and the two settlement-light patterns, moved here from Veyra's orbit so every planet shares them.
export const NOISE_GLSL = `float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export const LIGHTS_GLSL = `// thin winding lines where the noise crosses its middle value, faded out once finer than a pixel
float artery(vec3 p,float width){float v=n3(p),a=fwidth(v)+1e-4;return (1.-smoothstep(width,width+a*1.5,abs(v-.5)))*clamp(width*3./a,0.,1.);}
// scattered points of light: one per cell, nudged off centre, so nothing lines up
float specks(vec3 p,float keep){vec3 i=floor(p);float r=h3(i);vec3 o=vec3(h3(i+17.),h3(i+31.),h3(i+47.))*.5+.25;float px=length(fwidth(p));
 float dotv=smoothstep(.34+px,.0,length(fract(p)-o))*step(keep,r);return mix(dotv,(1.-keep)*.09,smoothstep(.4,1.2,px));}`;

// Detail and cloud functions. `px` is the unit-sphere distance one pixel covers. Needs uCloud (cover, opacity,
// latitude stretch, drift radians per second) and uTime; OCTAVES is a define.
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

// The whole surface of a mapped planet, shared by its local globe and its disc in other skies.
export const SURFACE_GLSL = `${NOISE_GLSL}
${LIGHTS_GLSL}
uniform sampler2D uMap; uniform vec4 uDetail; uniform float uChannels,uGlint; uniform vec4 uShoreSea; uniform vec3 uShoreLand,uSun,uAir,uDusk,uGlow,uAtmos,uCloudColor;
#ifdef HAS_TERRAIN
uniform sampler2D uTerrain;
#endif
${DETAIL_GLSL}
vec2 planetUv(vec3 n){return vec2(atan(n.z,n.x)*.15915494+.5,asin(clamp(n.y,-1.,1.))*.31830989+.5);}
vec3 shadePlanet(vec3 N,vec3 V){
 float px=length(fwidth(N))+1e-6,mu=dot(N,uSun),day=smoothstep(-.08,.35,mu);
 // Bend the lookup so painted coasts and belts keep a broken edge up close.
 vec3 wp=vec3(n3(N*23.),n3(N*23.+31.7),n3(N*23.+57.3))-.5;
 float wf=pfade(71.,px);
 if(wf>0.) wp+=(vec3(n3(N*71.+3.),n3(N*71.+19.),n3(N*71.+43.))-.5)*.45*wf;
 vec3 W=normalize(N+wp*uDetail.x);
 vec2 uv=planetUv(W),e=1.3/vec2(textureSize(uMap,0));
 vec4 t=texture2D(uMap,uv);
 vec3 blur=(texture2D(uMap,uv+vec2(e.x,0.)).rgb+texture2D(uMap,uv-vec2(e.x,0.)).rgb+texture2D(uMap,uv+vec2(0.,e.y)).rgb+texture2D(uMap,uv-vec2(0.,e.y)).rgb)*.25;
 const vec3 LUMA=vec3(.3,.6,.1);
 vec3 col=t.rgb*clamp(1.+dot(t.rgb-blur,LUMA)*uDetail.w/max(dot(t.rgb,LUMA),.03),.65,1.45);
 float grain=pfbm(N,38.,px,OCTAVES),fine=pfbm(N+wp*.04,104.,px,OCTAVES-1);
 vec3 T=normalize(uSun-N*mu+vec3(1e-5));
#ifdef HAS_TERRAIN
 // The map holds height with sea level at one half. Height is smooth, so cutting it here draws a coast far
 // finer than the painted texels, broken by the same grain as the ground.
 float h=texture2D(uTerrain,uv).r,shore=h-.5+grain*.09+fine*.07,aa=fwidth(shore)+.003,land=smoothstep(-aa,aa,shore),water=1.-land;
 float near=1.-smoothstep(0.,.11,abs(shore));
 col=mix(col,mix(uShoreSea.rgb,uShoreLand,land),near*uShoreSea.a);
 float slope=(h-texture2D(uTerrain,planetUv(normalize(W+T*.012))).r)*2.2+relief(N,T,px)*(.22+max(h-.5,0.)*1.1);
#else
 float land=1.,water=0.,slope=relief(N,T,px)*.35;
#endif
 col*=1.+uDetail.z*(grain*1.6+fine*1.1+pfbm(N+wp*.09,15.,px,3)*1.1)*mix(.22,1.,land);
 // darker valleys and lowlands give the land its own structure
 col*=1.-uDetail.z*.55*land*smoothstep(.0,.17,pfbm(N+wp*.05,31.,px,3));
 col*=1.+clamp(slope*uDetail.y*(1.25-.75*max(mu,0.)),-.5,.6)*land*smoothstep(-.05,.25,mu);
 // winding drainage and canyon lines, the same filtered pattern as Veyra's arteries
 if(uChannels>0.){vec3 q=W+uCloud.z*3.7;col*=1.-uChannels*land*(artery(q*19.,.011)*.8+artery(q*57.,.016)*.5)*smoothstep(.38,.66,n3(q*7.));}
 float cloud=cloudCover(N,px),shade=0.;
#ifdef CLOUD_SHADOW
 shade=cloudCover(normalize(N+T*.011),px)*.32;
#endif
 col*=(.14+.95*max(mu,0.))*(1.-shade*day);
 col+=vec3(1.,.86,.66)*pow(max(dot(reflect(-uSun,N),V),0.),150.)*water*day*uGlint;
 float night=1.-day;
 if(t.a>.003&&night>0.){
  float pts=specks(N*240.,.74)+specks(N*560.,.82)*.6,roads=artery(N*105.,.022)*smoothstep(.04,.4,t.a);
  col+=uGlow*night*(min(t.a,.2)*.95+pts*sqrt(t.a)*3.+roads*t.a*.9)*(1.-cloud*.7);
 }
 col=mix(col,uCloudColor*mix(uDusk,vec3(1.),smoothstep(0.,.35,mu))*(.05+.97*max(mu,0.)),cloud);
 float rim=pow(1.-clamp(dot(N,V),0.,1.),uAtmos.x);
 return mix(col,mix(uDusk,uAir,smoothstep(-.05,.4,mu))*(day*.7+.1),clamp(rim,0.,uAtmos.z));
}`;

const OCTAVES = [4, 4, 5, 5], RELIEF = [2, 2, 3, 3];
export const surfaceDefines = tier => ({ OCTAVES: OCTAVES[tier], RELIEF: RELIEF[tier] });

const linear = hex => { const c = new THREE.Color(hex); return new THREE.Vector3(c.r, c.g, c.b); };
// Each planet states its own weather and ground character in paint.orbitalArt; a planet that states nothing
// still gets the detail, with a light cloud cover tinted by its own air.
export function surfaceUniforms(sky) {
  const art = sky.paint?.orbitalArt, d = art?.detail, c = art?.clouds;
  const air = new THREE.Vector3(...sky.air);
  return {
    uDetail: { value: new THREE.Vector4(d?.warp ?? .022, d?.relief ?? .8, d?.grain ?? .34, d?.sharpen ?? .7) },
    uChannels: { value: d?.channels ?? 0 },
    uGlint: { value: d?.glint ?? .24 },
    // colour of the water and of the land right at the coast, and how strongly they are drawn
    uShoreSea: { value: new THREE.Vector4(...(d?.coast ? [...linear(d.coast.sea).toArray(), d.coast.strength] : [0, 0, 0, 0])) },
    uShoreLand: { value: d?.coast ? linear(d.coast.land) : new THREE.Vector3() },
    uCloud: { value: new THREE.Vector4(c?.cover ?? .38, c?.opacity ?? .5, c?.stretch ?? 1.3, c?.drift ?? .0016) },
    uCloudColor: { value: c?.color != null ? linear(c.color) : new THREE.Vector3(.82, .82, .82).lerp(air, .2) },
    uTime: planetTime,
  };
}

// Limb glow, computed from how closely each ray passes the planet. It never covers the disc, needs no depth from
// the planet, and fades continuously whether the camera is outside the shell or inside it. `deep` is the outer
// radius on approach: the air stays a thin rim from far off and deepens as the camera comes down into it. The
// mesh must reach the larger of `outer` and `deep`.
// `inner` is how far inside the radius the glow still draws. A globe that writes depth hides the overlap, so the
// default covers its facets; Veyra writes no depth and lays a thin band of it over its own limb instead.
export function atmosphereMaterial({ radius, outer, sun, air, dusk, strength, inner = .985, ramp = .005, deep = outer, approach = false }) {
  return new THREE.ShaderMaterial({
    uniforms: { uSun: sun, uAir: { value: new THREE.Vector3(...air) }, uDusk: { value: new THREE.Vector3(...dusk) },
      uRadius: { value: radius }, uOuter: { value: outer }, uStrength: { value: strength }, uInner: { value: inner }, uRamp: { value: ramp }, uDeep: { value: deep } },
    defines: approach ? { APPROACH_ONLY: '' } : {},
    side: THREE.BackSide, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor,
    vertexShader: 'varying vec3 w,o; varying float k; void main(){vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; o=modelMatrix[3].xyz; k=length(modelMatrix[0].xyz); gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w,o; varying float k; uniform vec3 uSun,uAir,uDusk; uniform float uRadius,uOuter,uStrength,uInner,uRamp,uDeep;
void main(){vec3 ro=cameraPosition-o,rd=normalize(w-cameraPosition);vec3 near=ro+rd*max(0.,-dot(ro,rd));
 float miss=length(near),r=uRadius*k,R=mix(uOuter*k,uDeep*k,1.-smoothstep(r*1.1,r*1.42,length(ro)));if(miss<r*uInner)discard;
 float a=clamp((R-miss)/(R-r),0.,1.);float mu=dot(near/max(miss,1e-4),uSun);
 float glow=a*a*smoothstep(uInner,uInner+uRamp,miss/r)*mix(.65,1.,smoothstep(r,R,length(ro)));
 #ifdef APPROACH_ONLY
 glow*=1.-smoothstep(r*1.1,r*1.42,length(ro));
 #endif
 gl_FragColor=vec4(mix(uDusk,uAir,smoothstep(-.05,.35,mu))*glow*uStrength*smoothstep(-.35,.3,mu),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
}
