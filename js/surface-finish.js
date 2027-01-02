// Reusable, explicitly scoped finish for rigid native GLB architecture and
// hulls. Existing authored terrain/cast/emissive materials are not replaced.
// Metre-scale seams and asymmetric bevel shading, rather than fine noise that
// disappears at player distance. No textures, geometry, extra draw or pass.
export const FINISH_PROFILES=Object.freeze({
  urban:Object.freeze({cell:[1.7,1.35],stagger:.5,width:.044,shade:.38,lip:.13,variation:.15,rough:.10}),
  dominion:Object.freeze({cell:[2.3,3.5],stagger:0,width:.038,shade:.40,lip:.10,variation:.10,rough:.08}),
  sandstone:Object.freeze({cell:[1.7,.82],stagger:.5,width:.055,shade:.36,lip:.11,variation:.13,rough:.07}),
  oceanic:Object.freeze({cell:[2.6,1.15],stagger:.5,width:.043,shade:.34,lip:.12,variation:.10,rough:.09}),
  civic:Object.freeze({cell:[2.35,1.10],stagger:.5,width:.041,shade:.32,lip:.11,variation:.08,rough:.08}),
  royal:Object.freeze({cell:[2.1,.82],stagger:.5,width:.038,shade:.28,lip:.12,variation:.07,rough:.06}),
  hull:Object.freeze({cell:[3.2,1.75],stagger:.5,width:.042,shade:.42,lip:.15,variation:.14,rough:.12}),
  station:Object.freeze({cell:[1.35,.85],stagger:0,width:.045,shade:.34,lip:.12,variation:.10,rough:.09}),
});
export const surfaceFinish={amount:{value:1}}; // shared for A/B, and cinematic compatibility
const stationIds=new Set(['zenith-hub-lift-door','zenith-gallery-gate','zenith-retail-counter','zenith-restaurant-bar','zenith-concourse-barrier','exchange-storefront']);
const stoneIds=new Set(['kharuun-hab','ruin-arch','ruin-wall','ruin-column']);
const architecture=new Set(['architecture','metro-district','metropolis','metropolis-modular','metro-transport']);
const shipFamily=new Set(['orbital','fleet-exterior','civilian-freighter','civilian-orbital']);
export function finishProfile(info) {
  if(info?.format!=='glb')return null;
  const [_,folder]=String(info.path).split('/'),{family}=info,id=info.variantOf||info.id;
  if(folder==='characters'||family==='cast'||family==='independent-crew'||family==='external-validation'||family==='flagship')return null;
  if(stationIds.has(id)||id==='metro-transit-platform')return 'station';
  if(id==='metro-civic-colonnade')return 'civic';
  if(stoneIds.has(id))return 'sandstone';
  if(folder==='ships'&&(shipFamily.has(family)||id==='relay-courier'))return 'hull';
  if(folder==='buildings'||folder==='interiors'){
    if(family==='elyndra-architecture')return 'oceanic';
    if(family==='chandra-architecture')return 'civic';
    if(family==='habes-architecture')return 'royal';
    if(family==='dominion-landmark')return 'dominion';
    if(family==='listener-landmark')return 'royal';
    if(family==='orbital')return 'station';
    if(architecture.has(family))return 'urban';
  }
  return null;
}
// Do not texture glazing, translucent displays, unlit signals, glossy screens
// or actor surfaces. The loader's original authored material values remain.
export function canFinish(profile,record) {
  const r=record?.pbrMetallicRoughness;
  return !!FINISH_PROFILES[profile]&&!!r&&!record.extensions&&
    !/glass|screen|glow|transparen|lens|iris|water|leaf/i.test(record.name??'')&&
    (!record.alphaMode||record.alphaMode==='OPAQUE')&&r.roughnessFactor>=.28;
}
const num=n=>Number(n).toFixed(4);
export function applyRigidFinish(material,profile) {
  const p=FINISH_PROFILES[profile];
  if(!p||material.userData.rigidFinish)return material;
  material.userData.rigidFinish=profile;
  const previous=material.onBeforeCompile;
  material.onBeforeCompile=(s,r)=>{
    previous?.call(material,s,r);
    s.uniforms.vFinishAmount=surfaceFinish.amount;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFinishP;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvFinishP=transformed;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vFinishP; uniform float vFinishAmount; float vfVariation=0.;
float vfHash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
if(vFinishAmount>.001){
  // Derivative face normal also works for compact GLBs without stored normals.
  vec3 n=abs(cross(dFdx(vFinishP),dFdy(vFinishP))); n/=max(length(n),1e-7);
  vec2 u=n.y>.6?vFinishP.xz:(n.x>n.z?vFinishP.zy:vFinishP.xy);
  vec2 g=u/vec2(${num(p.cell[0])},${num(p.cell[1])});
  vec2 aa=max(fwidth(g),vec2(.0001)); // before the stagger: its jump would break the joints into dashes
  g.x+=mod(floor(g.y),2.)*${num(p.stagger)};
  vec2 f=fract(g);
  float fade=1.-smoothstep(.12,.46,max(aa.x,aa.y));
  float k=fade*vFinishAmount, width=${num(p.width)};
  vec2 edge=min(f,1.-f);
  vec2 seam=1.-smoothstep(vec2(width),vec2(width)+aa*1.2,edge);
  float joint=max(seam.x,seam.y);
  // A broad lip on the opposite edge gives the existing panel a recess, not glow.
  vec2 up=smoothstep(vec2(width)+aa,vec2(width*2.6)+aa,f)*(1.-smoothstep(vec2(width*2.6),vec2(width*4.2)+aa,f));
  float lip=max(up.x,up.y)*(1.-joint);
  float tile=vfHash(floor(g))-.5;
  float chroma=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
  k*=1.-.45*smoothstep(.2,.7,chroma);
  diffuseColor.rgb*=1.+k*(tile*${num(p.variation)}-joint*${num(p.shade)}+lip*${num(p.lip)});
  vfVariation=k*(tile*${num(p.rough)}+joint*.06);
}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+vfVariation,0.,1.);');
  };
  material.customProgramCacheKey=()=> 'native-finish-v2:'+profile;
  material.needsUpdate=true;
  return material;
}
