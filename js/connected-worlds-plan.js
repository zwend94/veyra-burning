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
