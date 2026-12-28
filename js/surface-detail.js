// Shared surface detail and lighting profiles: one reusable material pass for every vertex-coloured Kit mesh (docs/GRAPHICS_PIPELINE_HANDOFF.md).
// Material presets say how a surface family breaks up (stone, metal, glass, industrial, residential); a lighting profile says how the studio
// environment balances sky, horizon and ground. Detail is computed in world space from the vertex colour, so it needs no textures,
// no geometry and no new draw calls, and it switches off at quality 0.
import * as THREE from 'three';

// strength per effect: mottle (low-frequency albedo breakup), grain (fine albedo noise), rough (roughness variation), streak (weathering down walls),
// sheen (glancing-angle lift), metal (pushes metalness up on pale, desaturated colours); edge is reserved for a later cavity pass
export const SURFACE_PRESETS = Object.freeze({
  stone:       { mottle: 0.58, grain: 0.21, rough: 0.30, streak: 0.45, edge: .10, sheen: .02, metal: 0 },
  metal:       { mottle: 0.27, grain: 0.12, rough: 0.38, streak: 0.33, edge: .14, sheen: .10, metal: .30 },
  glass:       { mottle: 0.10, grain: 0.03, rough: 0.12, streak: 0.15, edge: .02, sheen: .22, metal: 0 },
  industrial:  { mottle: 0.51, grain: 0.27, rough: 0.36, streak: 0.57, edge: .16, sheen: .04, metal: .12 },
  residential: { mottle: 0.44, grain: 0.18, rough: 0.26, streak: 0.36, edge: .08, sheen: .03, metal: 0 },
  general:     { mottle: 0.51, grain: 0.20, rough: 0.28, streak: 0.39, edge: .10, sheen: .04, metal: .06 },
});

export const detail = { level: { value: 1 }, on: true }; // level 0 to 1, set by setDetailLevel; shared by every patched material

// Quality 0 shows none, 1 half, 2 all.
export function setDetailLevel(quality) { detail.level.value = quality <= 0 ? 0 : quality === 1 ? .55 : 1; }

const GLSL = `
uniform float uSd; uniform vec4 uSdA; uniform vec3 uSdB; varying vec3 vSdW; varying vec3 vSdN;
float sdh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float sdn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sdh(i),sdh(i+vec2(1,0)),f.x),mix(sdh(i+vec2(0,1)),sdh(i+1.),f.x),f.y);}
float sdf(vec2 p){return sdn(p)*.6+sdn(p*2.3+7.)*.3+sdn(p*5.1+19.)*.1;}
float sdLum=0.;`;

// Patch a standard material in place. preset: a key of SURFACE_PRESETS or an object of the same shape. Safe to call once per material.
export function addSurfaceDetail(mat, preset = 'general') {
  const p = typeof preset === 'string' ? SURFACE_PRESETS[preset] || SURFACE_PRESETS.general : preset;
  if (mat.userData.surfaceDetail) return mat; mat.userData.surfaceDetail = true;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (s, r) => {
    prev?.call(mat, s, r);
    s.uniforms.uSd = detail.level; s.uniforms.uSdA = { value: new THREE.Vector4(p.mottle, p.grain, p.rough, p.streak) }; s.uniforms.uSdB = { value: new THREE.Vector3(p.edge, p.sheen, p.metal) };
    if (!s.vertexShader.includes('vSdW')) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSdW; varying vec3 vSdN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vSdW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz; vSdN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
#else
vSdW=(modelMatrix*vec4(position,1.)).xyz; vSdN=normalize(mat3(modelMatrix)*normal);
#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ float lv=uSd*(1.-smoothstep(140.,420.,length(vViewPosition))); sdLum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
  if(lv>.001){ vec3 a=abs(vSdN); vec2 w=a.y>.6?vSdW.xz:(a.x>a.z?vSdW.zy:vSdW.xy);
    float fine=1.-smoothstep(.15,.7,max(fwidth(w.x),fwidth(w.y))*2.2); // grain fades before it can shimmer
    float m=sdf(w*.07)-.5, g=(sdn(w*3.1)-.5)*fine, wall=1.-smoothstep(.45,.75,a.y);
    float st=smoothstep(.5,.95,sdn(vec2(w.x*.9,w.y*.05)+floor(w.x*.35)*3.7))*wall; // weathering streaks down walls
    diffuseColor.rgb*=1.+lv*(uSdA.x*m*2.+uSdA.y*g*2.)-lv*uSdA.w*st*.9;
    diffuseColor.rgb*=1.-lv*.5*uSdA.w*smoothstep(.7,1.,vSdN.y)*sdn(w*.31+3.); } }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
{ float lv=uSd*(1.-smoothstep(140.,420.,length(vViewPosition))); if(lv>.001){ vec3 a=abs(vSdN); vec2 w=a.y>.6?vSdW.xz:(a.x>a.z?vSdW.zy:vSdW.xy);
  float r=sdf(w*.21+11.)-.5; roughnessFactor=clamp(roughnessFactor+lv*uSdA.z*r*1.6+lv*.08*(1.-a.y)*(sdn(w*.8)-.5),.12,1.);
  float pale=smoothstep(.35,.8,sdLum); float flat_=1.-smoothstep(.0,.35,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b)); roughnessFactor=clamp(roughnessFactor-lv*uSdB.z*pale*flat_*.25,.12,1.); } }`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
{ float lv=uSd*(1.-smoothstep(140.,420.,length(vViewPosition))); float flat_=1.-smoothstep(.0,.3,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b)); metalnessFactor=clamp(metalnessFactor+lv*uSdB.z*flat_*smoothstep(.25,.6,sdLum),0.,.85); } `)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float lv=uSd*(1.-smoothstep(140.,420.,length(vViewPosition))); float ndv=clamp(dot(normal,normalize(vViewPosition)),0.,1.); float fr=pow(1.-ndv,3.); // glancing-angle lift
  totalEmissiveRadiance+=lv*uSdB.y*fr*diffuseColor.rgb*.5; }`);
  };
  mat.customProgramCacheKey = (() => { const k = mat.customProgramCacheKey?.bind(mat); return () => (k ? k() : '') + '|sd' + JSON.stringify(p); })();
  mat.needsUpdate = true; return mat;
}

// Lighting profiles for the shared studio environment: sky, horizon, ground bounce, and a soft key and rim for metal and glass to catch.
// Add a profile here and call applyLighting(scene, renderer, name) from a planet's relight if its mood needs a different bounce.
export const LIGHTING_PROFILES = Object.freeze({
  veyra:   { sky: 0x3a6078, horizon: 0xffa066, ground: 0x2a1712, key: 0xffd9b0, rim: 0x6aa8d8, intensity: .46 },
  kharuun: { sky: 0x4a7a86, horizon: 0xf0c890, ground: 0x4a3524, key: 0xfff0d0, rim: 0x80c0d0, intensity: .42 },
  orbital: { sky: 0x1a2a44, horizon: 0x6a88b8, ground: 0x10161f, key: 0xffffff, rim: 0x88aaff, intensity: .5 },
});

// Build the PMREM environment for a profile; returns the texture (caller owns it). Cheap: a gradient sphere with two soft panels.
export function lightingEnvironment(renderer, name = 'veyra') {
  const P = LIGHTING_PROFILES[name] || LIGHTING_PROFILES.veyra, e = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 20), n = g.attributes.position.count, col = new Float32Array(n * 3);
  const A = new THREE.Color(P.sky), B = new THREE.Color(P.horizon), D = new THREE.Color(P.ground), t = new THREE.Color();
  for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i) / 10; y > 0 ? t.lerpColors(B, A, Math.pow(y, .5)) : t.lerpColors(B, D, Math.min(1, -y * 3)); t.toArray(col, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); e.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (c, k, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  panel(P.key, 3.2, 6, 5, 4, 6, 3); panel(P.rim, 2.2, -7, 3, -3, 3, 5); // key softbox and a cool rim strip
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(e, .02).texture; pm.dispose(); g.dispose(); return tex;
}
