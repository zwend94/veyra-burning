// Compact-city presentation LOD only: the old long spacing made all district
// micro-details/parked props mutually invisible. Dense districts now overlap
// in view. Keep every authored hull/skyline, collider, NPC and saved vehicle;
// hide only distant unreadable micro-decoration and decorative parked craft.
// Independent renderer-facing functions make the distance policy testable.
import {ALL_COMPACT_PARCELS} from './connected-worlds-plan.js';
const PARCELS=Object.values(ALL_COMPACT_PARCELS);
export const compactDistrictId=id=>Object.hasOwn(ALL_COMPACT_PARCELS,id);
export const projectedPixels=(diameter,distance,height,fov=60)=>diameter*Math.max(1,height)/(2*Math.max(.01,distance)*Math.tan(fov*Math.PI/360));
export function compactDetailVisible(distance,vertical,quality){
 return distance<(quality===0?325:430)&&vertical<(quality===0?210:280);
}
export function compactSignVisible(diameter,distance,quality,height,fov){
 return distance<135||projectedPixels(diameter,distance,height,fov)>=(quality===0?7:6);
}
export function compactParkedVisible(radius,distance,quality,height,fov){
 return distance<(quality===0?235:320)||projectedPixels(2*radius,distance,height,fov)>=(quality===0?17:15);
}
function compactPosition(p){
 for(const r of PARCELS){
  const x=(r.cell[0]+.5)*320,z=(r.cell[1]+.5)*320;
  if(Math.abs(p.x-x)<175&&Math.abs(p.z-z)<175&&Math.abs(p.y-r.y)<120)return true;
 }
 return false;
}
export function applyCompactCityLOD({places,vehicles,vehicle,eye,quality,height,fov}){
 for(const p of places){
  if(p.zone!=='city'||!compactDistrictId(p.id)||!p.group?.userData.far)continue;
  const d=Math.hypot(p.x-eye.x,p.y-eye.y,p.z-eye.z),dy=Math.abs(p.y-eye.y),detail=p.group.userData.detail;
  for(const m of p.group.userData.far){
   if(m===detail){m.visible=compactDetailVisible(d,dy,quality);continue;}
   if(m.userData.compactSignAtlas){m.visible=d<(m.userData.compactSignAtlas.large?(quality===0?650:850):(quality===0?340:440));continue;}
   // Individually textured signboards use a real projected-size check, not
   // the whole district centre: near-edge commercial signs stay readable.
   if(m.isMesh&&m.geometry?.type==='PlaneGeometry'){
    if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();
    const r=m.geometry.boundingSphere?.radius??1,scale=Math.max(m.scale.x,m.scale.y,m.scale.z);
    const x=p.x+m.position.x,y=p.y+m.position.y,z=p.z+m.position.z;
    m.visible=compactSignVisible(r*2*scale,Math.hypot(x-eye.x,y-eye.y,z-eye.z),quality,height,fov);
   }else m.visible=d<(quality===0?440:560);
  }
 }
 for(const v of vehicles){
  if(v.zone!=='city'||!v.group||v===vehicle||v.owned||!v.home||!v.parked||!compactPosition(v.pos))continue;
  const d=Math.hypot(v.pos.x-eye.x,v.pos.y-eye.y,v.pos.z-eye.z);
  v.group.visible=compactParkedVisible(v.D?.r??5,d,quality,height,fov);
 }
}
