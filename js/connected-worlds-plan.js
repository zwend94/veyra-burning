// Connected Worlds II — first compact parcel pair. Keep coordinate transforms pure
// and independent of Three/save engines so the same survey drives geometry and QA.
// Fixed Dominion anchors and legacy place IDs are not changed by this plan.
export const COMPACT_PARCELS=Object.freeze({
  anchorage:Object.freeze({legacy:[7,2],cell:[-4,-4],y:30}),
  glass:Object.freeze({legacy:[5,-3],cell:[-4,-5],y:60})
});
export function parcelDelta(id){
  const r=ALL_COMPACT_PARCELS[id];return r?[(r.cell[0]-r.legacy[0])*320,r.y-(r.oldY??r.y),(r.cell[1]-r.legacy[1])*320]:[0,0,0];
}
export const compactPoint=(id,p)=>p.map((v,i)=>v+parcelDelta(id)[i]);
export function compactDistrict(d){
  const r=ALL_COMPACT_PARCELS[d.id];return r?{...d,cx:r.cell[0],cz:r.cell[1],y:r.y}:d;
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
// Market Rise (metropolitan-plan.js): a three-metre pavement in front of the houses on the turn and the upper street.
// The deck grows, tapering at both ends; where it is full width the house fronts stand where the rail would.
const RISE_PAVEMENT=3;
const ramp=(v,lo,hi)=>Math.max(0,Math.min(1,(v-lo)/3,(hi-v)/3));
function risePavement(r){
 const [x,,z]=r.center,upper=Math.abs(z+1308)<.001&&x<-1008.001,turn=!upper&&Math.abs(x+1008)<.001&&z<-1252.001;
 if(!upper&&!turn)return null;
 const k=upper?2:0,side=r.left[k]>r.right[k]?'left':'right',along=r[side][upper?0:2];
 return {side,k,amount:upper?ramp(along,-1084,-1013):ramp(along,-1313,-1247)};
}
function pavedRow(r){const f=risePavement(r);if(!f?.amount)return r;
 // Grow along the row's own line: at the mitred bends that keeps every height on the surveyed carriageway as it was.
 const e=[...r[f.side]],o=r[f.side==='left'?'right':'left'],t=RISE_PAVEMENT*f.amount/(e[f.k]-o[f.k]);
 for(const i of [0,2])e[i]+=(r[f.side][i]-o[i])*t;return {...r,[f.side]:e};
}
// Rail is replaced by the house fronts only between two full-width rows.
export function boulevardFronted(side,a,b){
 return [a,b].every(r=>{const [x,,z]=r.center,upper=Math.abs(z+1308)<.001&&x<-1008.001,turn=!upper&&Math.abs(x+1008)<.001&&z<-1252.001;if(!upper&&!turn)return false;const k=upper?2:0;if((r.left[k]>r.right[k]?'left':'right')!==side)return false;return Math.abs(r[side][k]-r.center[k]-6-RISE_PAVEMENT)<.01;});
}
export function compactBoulevardPlan(points=COMPACT_BOULEVARD.points){
 const path=[...points.slice(0,2),...[-1138,-1020].map(x=>[x,30+(x+1145)*15/137,-1252]),...points.slice(2)];
 const p=roadPlan(path,{halfWidth:6,maxStep:2});
 const rows=p.rows.map(r=>{
   if(Math.abs(r.center[2]+1252)>.001)return pavedRow(r);
   const x=r.center[0],extra=22*Math.max(0,Math.min(1,(x+1134)/7,(-1024-x)/7));
   if(!extra)return r;
   const side=r.left[2]<r.right[2]?'left':'right',edge=[...r[side]];edge[2]-=extra;
   return {...r,[side]:edge};
 });
 const strips=rows.slice(1).map((r,i)=>{const a=rows[i],corners=[a.left,a.right,r.left,r.right],bounds={};for(const [j,k] of ['x','y','z'].entries()){bounds[k+'0']=Math.min(...corners.map(c=>c[j]));bounds[k+'1']=Math.max(...corners.map(c=>c[j]));}return {...p.strips[i],corners,bounds};});
 return {...p,rows,strips};
}

// Adjacent core parcels under design after first pair acceptance. Heights
// keep the owner-approved vertical identities; do not activate until each
// link, collision envelope, mission and old-save recovery pass.
export const NEXT_COMPACT_PARCELS=Object.freeze({
  collegium:Object.freeze({legacy:[4,3],cell:[-5,-6],y:120}),
  canopy:Object.freeze({legacy:[3,7],cell:[-6,-6],oldY:260,y:240}),
  pier:Object.freeze({legacy:[10,-4],cell:[-5,-3],y:150}),
  ward:Object.freeze({legacy:[7,-8],cell:[-7,-6],y:150})
});

export const ALL_COMPACT_PARCELS=Object.freeze({...COMPACT_PARCELS,...NEXT_COMPACT_PARCELS});
function evenlyGraded(points){
 const middle=points.slice(1,-1),lengths=middle.slice(1).map((q,i)=>Math.hypot(q[0]-middle[i][0],q[2]-middle[i][2])),len=lengths.reduce((a,b)=>a+b,0);
 let at=0;
 return [points[0],...middle.map((q,i)=>{if(i)at+=lengths[i-1];return [q[0],points[0][1]+(points.at(-1)[1]-points[0][1])*at/len,q[2]];}),points.at(-1)];
}
export const COMPACT_ROUTE_POINTS=Object.freeze([
 [[-1320,194,-1380],[-1314,194,-1380],[-1240,183,-1380],[-1240,120,-1864],[-1280,120,-1864],[-1335,120,-1864]],
 [[-1335,120,-1864],[-1280,120,-1864],[-1280,120,-1800],[-1280,30,-1100],[-1280,30,-1024],[-1225,30,-1024]],
 evenlyGraded([[-1545,120,-1656],[-1600,120,-1656],[-1600,120,-1600],[-1920,180,-1600],[-1920,215,-1920],[-1785,240,-1920],[-1785,240,-1865]]),
 COMPACT_BOULEVARD.points,
 [[-1015,60,-1516],[-960,60,-1516],[-960,60,-1280],[-960,150,-640],[-1600,150,-640],[-1600,150,-800],[-1545,150,-800]],
 [[-1545,150,-800],[-1600,150,-800],[-1600,150,-960],[-1920,150,-960],[-1920,150,-1656],[-1975,150,-1656]]
]);
// The compact connected core is mounted only on this feature branch; its
// full-scene acceptance remains a release gate, never an implicit bypass.
export const COMPACT_LAYOUT=true;

export const COMPACT_GLASSWAY_SHOP=[-1082,30+63*15/137,-1274.4];
export const COMPACT_EXCHANGE_SHOP=[-1280-21.5*.36,120-435*90/700,-1365];

// Format-2 stores last location by stable ID, and owned apron parking as
// exact world pose. Only translate unambiguous old compact parcels at their
// known street elevation; arbitrary interdistrict/offworld data is unchanged
// and existing ground controller recovery remains authoritative.
export function relocateCompactParking(pose){
 if(!Array.isArray(pose?.pos)||pose.pos.length!==3||!pose.pos.every(Number.isFinite)||!Number.isFinite(pose.yaw))return pose;
 const [x,y,z]=pose.pos;
 for(const [id,r] of Object.entries(ALL_COMPACT_PARCELS)){
   const ox=(r.legacy[0]+.5)*320,oz=(r.legacy[1]+.5)*320;
   if(Math.abs(x-ox)<=150&&Math.abs(z-oz)<=150&&Math.abs(y-(r.oldY??r.y))<3)return {...pose,pos:compactPoint(id,pose.pos)};
 }
 return pose;
}

// Sealed interiors up at ALT are virtual room roots, not geometry that moves
// with street parcels. Keep the exact historical isolated room separation;
// street doors still bind to real relocated G.places and named anchors.
export function legacyInteriorCentre(id,centre){
 const r=ALL_COMPACT_PARCELS[id];
 if(!r||!centre||centre[0]!==320*(r.cell[0]+.5)||centre[1]!==320*(r.cell[1]+.5))return centre;
 return r.legacy.map(v=>320*(v+.5));
}
