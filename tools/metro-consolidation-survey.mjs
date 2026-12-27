// Read-only owner masterplan survey: actual seeded descriptors, no geometry,
// collision provider, saved-state or runtime registration modifications.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{};
const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
const {DISTRICTS,buildDistrict}=await import('../js/districts.js');
const {BLOCK,METRO_CELLS,DECK,METRO_PLACES,parts}=await import('../js/metro-plan.js');
const {CITY_RESERVED_CELLS,cityCellReserved}=await import('../js/city-reservations.js');
const {SURFACE_ROAD_PROPOSALS}=await import('../js/surface-road-plan.js');
const {chunk,releaseCityChunks}=await import('../js/city.js');
const target=Object.freeze({
 halden:[-7,-5],glass:[-4,-5],court:[-6,-5],canopy:[-6,-6],sump:[-7,-5],anchorage:[-4,-4],hollow:[-6,-4],foundry:[-7,-4],pier:[-5,-3],collegium:[-5,-6],ward:[-7,-6],keelside:[-7,-3],
});
assert.deepEqual(Object.keys(target).sort(),DISTRICTS.map(x=>x.id).sort(),'all original districts accounted for');
const center=(x,z)=>[(x+.5)*320,(z+.5)*320];
const current=new Map(DISTRICTS.map(d=>[d.id,[d.cx,d.cz]]));
assert.deepEqual(target.court,current.get('court'),'Court anchor is fixed');
const principal=['halden','glass','court','anchorage','foundry','collegium'];
function bbox(c){
 const xs=principal.map(k=>c(k)[0]),zs=principal.map(k=>c(k)[1]);
 return [(Math.max(...xs)-Math.min(...xs)+1)*320,(Math.max(...zs)-Math.min(...zs)+1)*320];
}
function distance(a,b,get){return Math.round(320*Math.hypot(get(a)[0]-get(b)[0],get(a)[1]-get(b)[1]));}
const cells=DISTRICTS.map(d=>{
  const [cx,cz]=target[d.id],[x,z]=center(cx,cz),c=chunk(cx,cz,false);
  // Count currently seeded solid descriptors intersecting the nominal
  // 240×240m parcel and its y−4..y+120 envelope. This is a survey lead,
  // not permission to remove a tower or construct a collider.
  const intersects=c.boxes.filter(b=>b.x1>x-120&&b.x0<x+120&&b.z1>z-120&&b.z0<z+120&&b.y1>d.y-4&&b.y0<d.y+120);
  return {id:d.id,y:d.y,old:[d.cx,d.cz],proposed:[cx,cz],center:[x,z],seededBoxes:c.boxes.length,nominalEnvelopeIntersections:intersects.length,maxSeededRoof:Math.round(Math.max(0,...c.boxes.map(b=>b.y1)))};
});
const planned=new Set([...Object.values(target),...METRO_CELLS.map(m=>[m.cx,m.cz])].map(([x,z])=>x+','+z));
const ring=[];for(let x=-9;x<=-2;x++)for(let z=-8;z<=-1;z++){
 if(planned.has(x+','+z))continue;
 const c=chunk(x,z,false);ring.push({cell:[x,z],maxRoof:Math.round(Math.max(0,...c.boxes.map(b=>b.y1)))});
}
ring.sort((a,b)=>b.maxRoof-a.maxRoof);
const occupied=[...new Set(cells.filter(r=>r.nominalEnvelopeIntersections).map(r=>r.proposed.join(',')))];
const relations=[['halden','court'],['halden','collegium'],['anchorage','glass'],['collegium','anchorage'],['foundry','court']].map(([a,b])=>({a,b,old:distance(a,b,k=>current.get(k)),proposed:distance(a,b,k=>target[k])}));
// The accepted road generator caps grade at 15%. Nominal edge gaps
// expose why a centre-distance-only compact map cannot be built as direct
// vehicle bridges. No protected portal, collider or skyline is changed.
const proposed=new Map(cells.map(c=>[c.id,{x:c.center[0],z:c.center[1],y:c.y}]));
for(const p of METRO_PLACES)proposed.set(p.id,{x:p.cx,z:p.cz,y:DECK});
const routePairs=[['halden','court'],['halden','collegium'],['anchorage','glass'],['collegium','anchorage'],['foundry','court'],['glass','concord'],['collegium','concord'],['anchorage','legation']];
const gradeSurvey=routePairs.map(([a,b])=>{
 const A=proposed.get(a),B=proposed.get(b),dx=Math.abs(A.x-B.x),dz=Math.abs(A.z-B.z),dy=Math.abs(A.y-B.y),center=Math.hypot(dx,dz),gap=Math.hypot(Math.max(0,dx-240),Math.max(0,dz-240));
 return {a,b,rise:dy,centerDistance:Math.round(center),nominalEdgeGap:Math.round(gap),edgeGradePct:gap?+(100*dy/gap).toFixed(1):null,minRunAt15Pct:Math.ceil(dy/.15),ordinaryRunAt8Pct:Math.ceil(dy/.08),requiresTerraceOrLift:dy>gap*.15};
});
const court=buildDistrict(DISTRICTS.find(d=>d.id==='court'));
const skyline={actualCourtRoof:Math.round(Math.max(...court.boxes.map(b=>b.y1))),actualQuarterRoof:Math.round(Math.max(...parts.map(p=>Number.isFinite(p.h)?p.y+p.h:p.y).filter(Number.isFinite))),highestSurroundingSeededRoof:ring[0].maxRoof};
const reservationAudit={currentCells:CITY_RESERVED_CELLS.length,proposedUnreserved:cells.filter(c=>!cityCellReserved(...c.proposed)).map(c=>c.id)};
console.log(JSON.stringify({scope:'survey only; no geometry moved',central:{BLOCK,DECK,skyline},gradeSurvey,reservationAudit,principalBbox:{old:bbox(k=>current.get(k)),proposed:bbox(k=>target[k])},existingProposedRoadMetres:SURFACE_ROAD_PROPOSALS.reduce((n,r)=>n+r.length,0),relations,cells,occupiedNominalEnvelopes:occupied,highestSurroundingSeededRoofs:ring.slice(0,8)},null,2));
releaseCityChunks();
