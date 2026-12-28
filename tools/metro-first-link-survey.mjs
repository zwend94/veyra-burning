// Read-only first compact metro link: translated authored envelopes, actual
// seeded obstructions, existing road grade. No runtime mounting or wall cut.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{};
const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
const {DISTRICTS,buildDistrict}=await import('../js/districts.js');
const {SURFACE_ROAD_PROPOSALS}=await import('../js/surface-road-plan.js');
const {roadPlan,roadCells,roadEnvelope,overlapBox}=await import('../js/road.js');
const {chunk,releaseCityChunks}=await import('../js/city.js');
const {BOXES:metroBoxes}=await import('../js/metro-plan.js');
const old=SURFACE_ROAD_PROPOSALS.find(q=>q.from==='anchorage'&&q.to==='glass');
const candidate={anchorage:{cx:-4,cz:-4},glass:{cx:-4,cz:-5}};
const translated={};
for(const [id,cell] of Object.entries(candidate)){
 const d=DISTRICTS.find(d=>d.id===id),live=buildDistrict(d,{surfaceRoads:true}),dx=(cell.cx-d.cx)*320,dz=(cell.cz-d.cz)*320;
 translated[id]={dx,dz,boxes:live.boxes.map(b=>({...b,x0:b.x0+dx,x1:b.x1+dx,z0:b.z0+dz,z1:b.z1+dz})),pads:live.pads.map(p=>({...p,x:p.x+dx,z:p.z+dz}))};
}
const point=(p,id)=>[p[0]+translated[id].dx,p[1],p[2]+translated[id].dz];
const start=point(old.points[0],'anchorage'),end=point(old.points.at(-1),'glass');
assert.deepEqual(start,[-1145,30,-1225]);assert.deepEqual(end,[-1095,60,-1335]);
// Meander within the nominal seam and extend only onto the existing
// translated approved approach gates. Each lane is also clear of the
// duplicated upper civic deck; seeded blockers remain reported, not removed.
const proposed=[start,[-1145,30,-1252],[-1008,45,-1252],[-1008,52,-1308],[-1095,60,-1308],end];
const plan=roadPlan(proposed,{halfWidth:6,maxStep:2});
assert.ok(plan.maxGrade<=.15);
const envelope=roadEnvelope(plan,{above:4.2});
const overlaps=boxes=>boxes.map((b,i)=>({i,b})).filter(({b})=>envelope.some(e=>overlapBox(e,b)));
const authoredHits=Object.fromEntries(Object.entries(translated).map(([id,r])=>[id,overlaps(r.boxes)]));
const fixedMetroHits=overlaps(metroBoxes);
const padDistances=Object.fromEntries(Object.entries(translated).map(([id,r])=>[id,r.pads.map(p=>Math.round(Math.min(...plan.rows.map(q=>Math.hypot(q.center[0]-p.x,q.center[2]-p.z)))))]));
const seededHits=[],checkedCells=[];
for(const key of roadCells(plan,320).keys()){
 const [cx,cz]=key.split(',').map(Number),c=chunk(cx,cz,false);
 checkedCells.push({cell:[cx,cz],solids:c.boxes.length});
 const hits=overlaps(c.boxes);if(hits.length)seededHits.push({cell:[cx,cz],count:hits.length,boxes:hits});
}
assert.equal(Object.values(authoredHits).flat().length,0,'translated authored gates and dry road envelope');
assert.equal(fixedMetroHits.length,0,'fixed Dominion collider clearance');
assert.equal(seededHits.length,0,'seeded clear road corridor (not district parcel clearance)');
assert.ok(Object.values(padDistances).flat().every(d=>d>=23),'road centre clears existing landing pads');
console.log(JSON.stringify({status:'proposal only: do not construct until seeded solid, deck and old-save conflicts resolved',points:proposed,length:+plan.length.toFixed(2),originalLength:old.length,shorterPct:+(100*(1-plan.length/old.length)).toFixed(1),maxGradePct:+(100*plan.maxGrade).toFixed(2),authoredHits,fixedMetroHits,padDistances,checkedCells,seededHits},null,2));
releaseCityChunks();
