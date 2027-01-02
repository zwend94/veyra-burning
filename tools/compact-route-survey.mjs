// Check reconnecting legacy neighbors against actual authored and seeded geometry.
// Source planning tool, no mutation of any district or streamed city.
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
const {DISTRICTS,buildDistrict}=await import('../js/districts.js'),{surfaceCuts}=await import('../js/surface-rails.js');
const {compactDistrict,compactRail,COMPACT_PARCELS,NEXT_COMPACT_PARCELS,compactBoulevardPlan}=await import('../js/connected-worlds-plan.js');
const {BOXES, METRO_ROADS}=await import('../js/metro-plan.js'),{roadPlan,roadCells,roadEnvelope,overlapBox}=await import('../js/road.js');
const {chunk,releaseCityChunks}=await import('../js/city.js');
const {SURFACE_ROAD_PROPOSALS}=await import('../js/surface-road-plan.js');
const more=process.argv.includes('--next'),parcels=more?{...COMPACT_PARCELS,...NEXT_COMPACT_PARCELS}:COMPACT_PARCELS;
function moved(d){const r=parcels[d.id];return r?{...d,cx:r.cell[0],cz:r.cell[1],y:r.y}:d;}
function cut(c){const p=parcels[c.place];if(!p)return c;const dx=(p.cell[0]-p.legacy[0])*320,dz=(p.cell[1]-p.legacy[1])*320,shift=c.axis==='x'?dx:dz,b=c.wall,dy=p.y-DISTRICTS.find(d=>d.id===c.place).y;return {...c,wall:{...b,x0:b.x0+dx,x1:b.x1+dx,z0:b.z0+dz,z1:b.z1+dz,y0:b.y0+dy,y1:b.y1+dy},lo:c.lo+shift,hi:c.hi+shift};}
const districts=DISTRICTS.map(d=>({id:d.id,...buildDistrict(moved(d),{railOpenings:surfaceCuts(d.id).map(cut)})}));
const reserved=new Set(Object.values(parcels).map(p=>p.cell.join(',')));
function check(points,width=12,extra=[]){
 const plan=roadPlan(points,{halfWidth:width/2,maxStep:4}),env=roadEnvelope(plan,{above:4.2,below:0}),hits=[];
 function test(id,boxes){for(const b of boxes)if(env.some(e=>overlapBox(e,b)))hits.push({id,b});}
 for(const p of districts)test(p.id,p.boxes);
 test('dominion',BOXES);for(const key of roadCells(plan,320).keys()){if(reserved.has(key))continue;const [cx,cz]=key.split(',').map(Number);test('seed '+key,chunk(cx,cz,false).boxes);}
 for(const r of extra)test(r.id,r.boxes);
 return {length:plan.length,grade:plan.maxGrade,hits};
}
const routes=more?{
 concord:[[-1320,194,-1380],[-1240,183,-1380],[-1240,120,-1864],[-1280,120,-1864],[-1335,120,-1864]],
 exchange:[[-1335,120,-1864],[-1280,120,-1864],[-1280,120,-1800],[-1280,30,-1100],[-1280,30,-1024],[-1225,30,-1024]],
 canopy:[[-1545,120,-1656],[-1600,120,-1656],[-1600,120,-1600],[-1920,180,-1600],[-1920,215,-1920],[-1785,240,-1920],[-1785,240,-1865]],
 pier:[[-1015,60,-1516],[-960,60,-1516],[-960,60,-1280],[-960,150,-640],[-1600,150,-640],[-1600,150,-815.5]],
 ward:[[-1600,150,-815.5],[-1600,150,-960],[-1920,150,-960],[-1920,150,-1656],[-1975,150,-1656]]
}:{
 exchange:[[1545,120,1016],[1600,120,1016],[1600,120,960],[-1280,120,960],[-1280,30,-960],[-1280,30,-1024],[-1225,30,-1024]],
 pier:[[-1015,60,-1516],[-960,60,-1516],[-960,60,-1600],[3200,150,-1600],[3200,150,-1134]]
};
function grade(p){const mid=p.slice(1,-1);const lengths=mid.slice(1).map((q,i)=>Math.hypot(q[0]-mid[i][0],q[2]-mid[i][2])),len=lengths.reduce((a,b)=>a+b,0);let at=0;return [p[0],...mid.map((q,i)=>{if(i)at+=lengths[i-1];return [q[0],p[0][1]+(p.at(-1)[1]-p[0][1])*at/len,q[2]];}),p.at(-1)];}
for(const [id,p] of Object.entries(routes)){const q=more&&id==='canopy'?grade(p):p;const r=check(q);console.log(id,JSON.stringify({length:r.length,grade:r.grade,hits:r.hits.length,examples:r.hits.slice(0,8)}));}
releaseCityChunks();
