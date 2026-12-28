// Check reconnecting legacy neighbors against actual authored and seeded geometry.
// Source planning tool, no mutation of any district or streamed city.
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
const {DISTRICTS,buildDistrict}=await import('../js/districts.js'),{surfaceCuts}=await import('../js/surface-rails.js');
const {compactDistrict,compactRail,COMPACT_PARCELS,compactBoulevardPlan}=await import('../js/connected-worlds-plan.js');
const {BOXES, METRO_ROADS}=await import('../js/metro-plan.js'),{roadPlan,roadCells,roadEnvelope,overlapBox}=await import('../js/road.js');
const {chunk,releaseCityChunks}=await import('../js/city.js');
const {SURFACE_ROAD_PROPOSALS}=await import('../js/surface-road-plan.js');
const districts=DISTRICTS.map(d=>({id:d.id,...buildDistrict(compactDistrict(d),{railOpenings:surfaceCuts(d.id).map(compactRail)})}));
const reserved=new Set(Object.values(COMPACT_PARCELS).map(p=>p.cell.join(',')));
function check(points,width=12,extra=[]){
 const plan=roadPlan(points,{halfWidth:width/2,maxStep:4}),env=roadEnvelope(plan,{above:4.2,below:0}),hits=[];
 function test(id,boxes){for(const b of boxes)if(env.some(e=>overlapBox(e,b)))hits.push({id,b});}
 for(const p of districts)test(p.id,p.boxes);
 test('dominion',BOXES);for(const key of roadCells(plan,320).keys()){if(reserved.has(key))continue;const [cx,cz]=key.split(',').map(Number);test('seed '+key,chunk(cx,cz,false).boxes);}
 for(const r of extra)test(r.id,r.boxes);
 return {length:plan.length,grade:plan.maxGrade,hits};
}
const routes={
 exchange:[[1545,120,1016],[1600,120,1016],[1600,120,960],[-1280,120,960],[-1280,30,-960],[-1280,30,-1024],[-1225,30,-1024]],
 pier:[[-1015,60,-1516],[-960,60,-1516],[-960,60,-1600],[3200,150,-1600],[3200,150,-1134]]
};
for(const [id,p] of Object.entries(routes)){const r=check(p);console.log(id,JSON.stringify({length:r.length,grade:r.grade,hits:r.hits.length,examples:r.hits.slice(0,8)}));}
releaseCityChunks();
