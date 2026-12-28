// Connected Worlds II — first compact parcel pair. Keep coordinate transforms pure
// and independent of Three/save engines so the same survey drives geometry and QA.
// Fixed Dominion anchors and legacy place IDs are not changed by this plan.
export const COMPACT_PARCELS=Object.freeze({
  anchorage:Object.freeze({legacy:[7,2],cell:[-4,-4],y:30}),
  glass:Object.freeze({legacy:[5,-3],cell:[-4,-5],y:60})
});
export function parcelDelta(id){
  const r=COMPACT_PARCELS[id];return r?[(r.cell[0]-r.legacy[0])*320,0,(r.cell[1]-r.legacy[1])*320]:[0,0,0];
}
export const compactPoint=(id,p)=>p.map((v,i)=>v+parcelDelta(id)[i]);
export function compactDistrict(d){
  const r=COMPACT_PARCELS[d.id];return r?{...d,cx:r.cell[0],cz:r.cell[1]}:d;
}
export function compactRail(c){
  const [dx,dy,dz]=parcelDelta(c.place),w=c.wall,shift=c.axis==='x'?dx:dz;
  return {...c,wall:{x0:w.x0+dx,x1:w.x1+dx,y0:w.y0+dy,y1:w.y1+dy,z0:w.z0+dz,z1:w.z1+dz},lo:c.lo+shift,hi:c.hi+shift};
}
export const COMPACT_BOULEVARD=Object.freeze({
  from:'anchorage',to:'glass',width:12,
  points:Object.freeze([[-1145,30,-1225],[-1145,30,-1252],[-1008,45,-1252],[-1008,52,-1308],[-1095,60,-1308],[-1095,60,-1335]].map(Object.freeze))
});
// The compact pair's existing gates are now 320 metres apart by district
// centre, compared to 1,723 metres on the old map. The graded service route
// is a short U-shaped urban street, not a teleport or an elevated shortcut.

// A single deck expansion provides a continuous pedestrian floor: no second
// bridge collider touching a side face (which can lift/stall feet at seams).
// Taper both ends away from original district openings and road turns.
import {roadPlan} from './road.js';
export function compactBoulevardPlan(){
 const path=[...COMPACT_BOULEVARD.points.slice(0,2),...[-1138,-1020].map(x=>[x,30+(x+1145)*15/137,-1252]),...COMPACT_BOULEVARD.points.slice(2)];
 const p=roadPlan(path,{halfWidth:6,maxStep:2});
 const rows=p.rows.map(r=>{
   if(Math.abs(r.center[2]+1252)>.001)return r;
   const x=r.center[0],extra=22*Math.max(0,Math.min(1,(x+1134)/7,(-1024-x)/7));
   if(!extra)return r;
   const side=r.left[2]<r.right[2]?'left':'right',edge=[...r[side]];edge[2]-=extra;
   return {...r,[side]:edge};
 });
 const strips=rows.slice(1).map((r,i)=>{const a=rows[i],corners=[a.left,a.right,r.left,r.right],bounds={};for(const [j,k] of ['x','y','z'].entries()){bounds[k+'0']=Math.min(...corners.map(c=>c[j]));bounds[k+'1']=Math.max(...corners.map(c=>c[j]));}return {...p.strips[i],corners,bounds};});
 return {...p,rows,strips};
}
