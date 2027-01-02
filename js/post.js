// One full-screen pass (plus half-size contact shading at High and Ultra) over the linear HDR frame: contact shading, sun shafts, sun-lit haze, grade. Reads the depth the scene pass wrote.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const FRAG = `
uniform sampler2D tDiffuse, tDepth, tAO; uniform mat4 uInvP, uCamW, uP; uniform vec3 uSunV, uSunW, uSunCol, uFogCol; uniform vec2 uRes, uSunUv; uniform float uWet, uShaft, uHaze, uAO, uSpeed, uNight, uTime, uRain;
varying vec2 vUv;
vec3 vp(vec2 u){ vec4 q=uInvP*vec4(u*2.-1.,texture2D(tDepth,u).r*2.-1.,1.); return q.xyz/q.w; }
float hh(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){
  float z=texture2D(tDepth,vUv).r; bool sky=z>=.9999999; vec2 off=vUv-.5; float n=ign(gl_FragCoord.xy);
  vec3 c=texture2D(tDiffuse,vUv).rgb;
  if(uSpeed>.01){ vec3 s=c; for(int i=1;i<6;i++) s+=texture2D(tDiffuse,vUv-off*dot(off,off)*uSpeed*(float(i)+n)*.022).rgb; c=s/6.; }
  vec3 P=vp(vUv); float d=length(P);
#if AO_TAPS > 0
  if(!sky&&d<1400.){
    // Half-size contact shading: four filtered taps span its 4 by 4 noise tile, so the pattern averages out. Taps across a depth edge do not count.
    vec2 px=2./uRes; float a=0.,k=1e-4; for(int i=0;i<4;i++){ vec2 q=texture2D(tAO,vUv+(vec2(i&1,i>>1)*2.-1.)*px).rg; float m=max(0.,1.-abs(q.g-d)/(.12+d*.035))+1e-3; a+=q.r*m; k+=m; }
    float ao=mix(a/k,1.,smoothstep(700.,1400.,d)), lum=dot(c,vec3(.2126,.7152,.0722)); c*=mix(ao,1.,smoothstep(.55,1.6,lum));
  }
#endif
#if SSR_STEPS > 0
  if(!sky&&uWet>.02&&d<170.){ // wet ground mirrors what the frame already shows
    vec3 up=normalize(transpose(mat3(uCamW))*vec3(0.,1.,0.)); vec2 px=1./uRes; vec3 gx=vp(vUv+vec2(px.x*2.,0.))-P, gy=vp(vUv+vec2(0.,px.y*2.))-P; float flatUp=smoothstep(.93,.985,abs(dot(normalize(cross(gx,gy)),up)));
    if(flatUp>0.&&dot(P,up)<0.){ vec3 W=(uCamW*vec4(P,1.)).xyz; float pud=smoothstep(.35,.7,.5+.25*sin(W.x*.31+sin(W.z*.23)*1.7)+.25*sin(W.z*.37+sin(W.x*.19)*2.1)); float rip=(vn(W.xz*5.+uTime*2.)-.5)*.035*uRain;
      vec3 I=normalize(P), R=normalize(reflect(I,normalize(up+vec3(rip,0.,rip)))); float st=.35+d*.03, t=st*(.97+.06*n), hit=0.; vec2 u=vUv; 
      for(int i=0;i<SSR_STEPS;i++){ vec3 q=P+R*t; if(q.z>-.05) break; vec4 k=uP*vec4(q,1.); u=k.xy/k.w*.5+.5; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) break; float zz=vp(u).z, dz=zz-q.z; if(dz>0.&&dz<st*2.5+.6){ hit=1.; float lo=t-st,hi=t; for(int j=0;j<5;j++){ float m=(lo+hi)*.5; vec3 g=P+R*m; vec4 h=uP*vec4(g,1.); u=h.xy/h.w*.5+.5; if(vp(u).z>g.z) hi=m; else lo=m; } break; } t+=st; st*=1.17; }
      vec2 e=smoothstep(vec2(0.),vec2(.1),u)*smoothstep(vec2(0.),vec2(.1),1.-u); float fr=.06+.94*pow(1.-max(0.,dot(-I,up)),4.);
      float br=(1.5+min(length(u-vUv)*22.,7.))*(1.+1.6*(1.-pud))/uRes.y*3.; vec3 rs=vec3(0.); for(int k=0;k<6;k++){ float an=float(k)*1.0472+.4; vec2 o=vec2(cos(an)*.6,sin(an)*2.4)*br*(k<3?1.:.45); rs+=min(texture2D(tDiffuse,u+o).rgb,vec3(1.6)); } rs/=6.; rs/=1.+.55*max(0.,dot(rs,vec3(.2126,.7152,.0722))-.35);
      vec3 rc=mix(uFogCol*.55,rs,hit*e.x*e.y); float k=uWet*flatUp*mix(.2,.85,pud)*clamp(fr*1.3+.06,0.,.65)*(1.-smoothstep(90.,170.,d)); c*=1.-.3*uWet*flatUp*mix(.4,1.,pud); c=mix(c,rc,k); } }
#endif
  vec3 V=normalize(mat3(uCamW)*(uInvP*vec4(vUv*2.-1.,1.,1.)).xyz); float s=max(0.,dot(V,uSunW));
  if(!sky&&uHaze>0.){ vec3 W=(uCamW*vec4(P,1.)).xyz; float h=exp(-max(0.,(W.y+uCamW[3].y)*.5+60.)/420.); float a=(1.-exp(-d*.00042*h))*uHaze; c=mix(c,uFogCol*(1.-.35*uNight)+uSunCol*(pow(s,5.)*.75+pow(s,40.)*.6),a*.62); }
#if SHAFT_TAPS > 0
  if(uShaft>.001){ vec2 st=(uSunUv-vUv)/float(SHAFT_TAPS)*.85, u=vUv+st*n; float a=0.,w=1.; for(int i=0;i<SHAFT_TAPS;i++){ vec2 k=clamp(u,0.,1.); a+=step(.9999999,texture2D(tDepth,k).r)*w*step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5); w*=.955; u+=st; } float g=a/float(SHAFT_TAPS); vec2 q=(uSunUv-vUv)*vec2(uRes.x/uRes.y,1.); c+=uSunCol*g*uShaft*exp(-dot(q,q)*2.6)*.5; }
#endif
  float L=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(L),c,1.1); c*=mix(vec3(.9,1.,1.14),vec3(1.05,1.,.95),smoothstep(.02,.5,L)); // cool shadows, warm lights
  c*=1.+.75*uNight*(1.-smoothstep(0.,.22,L)); c*=1.-dot(off,off)*.42; c+=(n-.5)*.0025; gl_FragColor=vec4(max(c,0.),1.);
#ifdef LAST
#include <tonemapping_fragment>
#include <colorspace_fragment>
#endif
}`;
// Contact shading at half size: a quarter of the pixels, so the ray count can stay. Writes occlusion and distance.
const AO = `
uniform sampler2D tDepth; uniform mat4 uInvP, uP; uniform vec2 uRes; uniform float uAO; varying vec2 vUv;
// Snap to the depth texel: a half-size pixel sits on the corner of four of them, and guessing which one bands flat ground.
vec3 vp(vec2 u){ u=(floor(u*uRes)+.5)/uRes; vec4 q=uInvP*vec4(u*2.-1.,texture2D(tDepth,u).r*2.-1.,1.); return q.xyz/q.w; }
void main(){
  vec2 at=vUv+.25/uRes; float z=texture2D(tDepth,at).r; if(z>=.9999999){ gl_FragColor=vec4(1.,6e4,0.,1.); return; } // half float: stay under 65504
  vec3 P=vp(at); float d=length(P); if(d>1400.){ gl_FragColor=vec4(1.,min(d,6e4),0.,1.); return; }
  vec2 px=1./uRes; vec3 r=vp(at+vec2(px.x,0.)),l=vp(at-vec2(px.x,0.)),t=vp(at+vec2(0.,px.y)),b=vp(at-vec2(0.,px.y));
  vec3 dx=abs(r.z-P.z)<abs(P.z-l.z)?r-P:P-l, dy=abs(t.z-P.z)<abs(P.z-b.z)?t-P:P-b; vec3 N=normalize(cross(dx,dy));
  // sixteen rotations in a 4 by 4 tile, ordered so that neighbours differ
  ivec2 g=ivec2(gl_FragCoord.xy)&3; float n=float((g.x*5+g.y*7+((g.x^g.y)&1)*8)&15)/16.;
  float R=clamp(d*.055,.45,16.), occ=0.; vec2 sc=vec2(uP[0][0],uP[1][1])*.5*R/max(.1,-P.z);
  for(int i=0;i<AO_TAPS;i++){ float f=(float(i)+.5+n*.5)/float(AO_TAPS), a=(float(i)*2.399963)+n*6.2831853; vec3 q=vp(at+vec2(cos(a),sin(a))*f*sc)-P; float L=length(q)+1e-4; occ+=max(0.,dot(N,q)/L-.12)*(1.-smoothstep(R*.35,R*1.6,L)); }
  gl_FragColor=vec4(clamp(1.-occ/float(AO_TAPS)*2.3*uAO,.25,1.),d,0.,1.);
}`;
const VERT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const _v = new THREE.Vector3();
export class CinePass extends Pass {
  constructor(q) {
    super(); this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, defines: { AO_TAPS: q === 3 ? 20 : q === 2 ? 12 : 0, SHAFT_TAPS: q === 3 ? 32 : q === 2 ? 22 : q === 1 ? 12 : 0, SSR_STEPS: q === 3 ? 32 : q === 2 ? 22 : 0, ...(q === 0 && { LAST: 1 }) }, toneMapped: q === 0, vertexShader: VERT, fragmentShader: FRAG,
      uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, tAO: { value: null }, uInvP: { value: null }, uCamW: { value: null }, uP: { value: null }, uSunV: { value: new THREE.Vector3() }, uSunW: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() }, uFogCol: { value: new THREE.Color() }, uRes: { value: new THREE.Vector2() }, uSunUv: { value: new THREE.Vector2() }, uShaft: { value: 0 }, uHaze: { value: 0 }, uAO: { value: 1 }, uSpeed: { value: 0 }, uNight: { value: 0 }, uTime: { value: 0 }, uWet: { value: 0 }, uRain: { value: 0 } } });
    this.quad = new FullScreenQuad(this.mat);
    if (q > 1) {
      const u = this.mat.uniforms;
      this.aoTarget = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false });
      this.aoMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, defines: { AO_TAPS: this.mat.defines.AO_TAPS }, vertexShader: VERT, fragmentShader: AO, uniforms: { tDepth: u.tDepth, uInvP: u.uInvP, uP: u.uP, uRes: u.uRes, uAO: u.uAO } });
      this.aoQuad = new FullScreenQuad(this.aoMat); u.tAO.value = this.aoTarget.texture;
    }
  }
  // Called once per frame before composer.render()
  aim(cam, o) {
    const u = this.mat.uniforms; u.uInvP.value = cam.projectionMatrixInverse; u.uCamW.value = cam.matrixWorld; u.uP.value = cam.projectionMatrix; u.uSunW.value.copy(o.sun); u.uSunCol.value.copy(o.sunCol); u.uFogCol.value.copy(o.fogCol); u.uHaze.value = o.haze; u.uSpeed.value = o.speed; u.uNight.value = o.night; u.uWet.value = o.wet; u.uRain.value = o.rain; u.uTime.value = o.time;
    _v.copy(o.sun).transformDirection(cam.matrixWorldInverse); const front = -_v.z; if (front > .05) { _v.multiplyScalar(1000).applyMatrix4(cam.projectionMatrix); u.uSunUv.value.set(_v.x * .5 + .5, _v.y * .5 + .5); }
    u.uShaft.value = o.shaft * Math.min(1, Math.max(0, (front - .05) * 2.5));
  }
  render(r, write, read) { const u = this.mat.uniforms; u.tDiffuse.value = read.texture; u.tDepth.value = read.depthTexture; u.uRes.value.set(read.width, read.height);
    if (this.aoTarget) { this.aoTarget.setSize(Math.ceil(read.width / 2), Math.ceil(read.height / 2)); r.setRenderTarget(this.aoTarget); this.aoQuad.render(r); }
    r.setRenderTarget(this.renderToScreen ? null : write); this.quad.render(r); }
  dispose() { this.mat.dispose(); this.quad.dispose(); this.aoTarget?.dispose(); this.aoMat?.dispose(); this.aoQuad?.dispose(); }
}
