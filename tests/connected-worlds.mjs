// Actual authoring fixture; mounts translated districts plus surveyed graded
// boulevard using production builders and collider/controller logic. It does
// not claim main/runtime registration until the remaining links are rebuilt.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
const {DISTRICTS,buildDistrict}=await import('../js/districts.js');
const {surfaceCuts}=await import('../js/surface-rails.js');
const {COMPACT_BOULEVARD,compactDistrict,compactPoint,compactRail,parcelDelta}=await import('../js/connected-worlds-plan.js');
const {roadPlan,roadEnvelope,overlapBox,roadHeight}=await import('../js/road.js');
const {BOXES:metroBoxes}=await import('../js/metro-plan.js');
const {G,V3}=await import('../js/core.js'),W=await import('../js/world.js');
const {bridgeCollider}=await import('../js/bridge-collision.js');
const old=DISTRICTS.filter(d=>['anchorage','glass'].includes(d.id));
const districts=old.map(d=>{
 const original=buildDistrict(d,{surfaceRoads:true}),next=buildDistrict(compactDistrict(d),{railOpenings:surfaceCuts(d.id).map(compactRail)});
 assert.equal(original.boxes.length,next.boxes.length);
 for(const [i,b] of original.boxes.entries()){
  const [x,y,z]=parcelDelta(d.id),actual=next.boxes[i];
  for(const [field,v] of Object.entries({x0:b.x0+x,x1:b.x1+x,y0:b.y0+y,y1:b.y1+y,z0:b.z0+z,z1:b.z1+z}))assert.ok(Math.abs(actual[field]-v)<1e-8,`${d.id} ${field}`);
 }
 for(const k of Object.keys(original.spots)){const p=original.spots[k],q=next.spots[k];assert.deepEqual([q.x,q.y,q.z],compactPoint(d.id,[p.x,p.y,p.z]));}
 assert.equal(next.npcs.length,original.npcs.length);assert.equal(next.pads.length,original.pads.length);
 W.roots.city.add(next.group);
 return {id:d.id,...next};
});
const road=roadPlan(COMPACT_BOULEVARD.points,{halfWidth:6,maxStep:2}),envelope=roadEnvelope(road,{above:4.2});
assert.ok(road.maxGrade<=.15);assert.ok(road.length<340);
const boxes=districts.flatMap(p=>p.boxes);
assert.ok(!boxes.some(b=>envelope.some(e=>overlapBox(e,b))),'compact boulevard clear of translated authored solids');
assert.ok(!metroBoxes.some(b=>envelope.some(e=>overlapBox(e,b))),'fixed Dominion geometry remains untouched');
for(const p of districts)for(const pad of p.pads)assert.ok(Math.min(...road.rows.map(r=>Math.hypot(r.center[0]-pad.x,r.center[2]-pad.z)))>=23);
W.addProvider('city',(x,z,r,out)=>{for(const b of boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
W.addDeck('city',bridgeCollider(road,{thickness:.5}));
G.zone='city';
for(const row of road.rows){const[x,y,z]=row.center;assert.ok(Math.abs(roadHeight(road,x,z,y+.6)-y)<1e-6);}
for(const pts of [COMPACT_BOULEVARD.points,[...COMPACT_BOULEVARD.points].reverse()]){
 const body={p:V3(...pts[0]),v:V3(),w:.35,h:1.8,ground:true};
 let i=1,frames=0;for(;i<pts.length&&frames<6000;frames++){
  const t=pts[i],dx=t[0]-body.p.x,dz=t[2]-body.p.z,d=Math.hypot(dx,dz);
  if(d<.3){i++;continue;}body.v.set(dx/d*8,-.2,dz/d*8);W.moveBody(body,.05);
  assert.ok(body.ground&&Math.abs(W.groundAt(body.p.x,body.p.y+.3,body.p.z)-body.p.y)<.1,'walking stays on real graded deck');
 }
 assert.equal(i,pts.length);console.log('actual compact route walked',pts[0],pts.at(-1),frames*.05,'s');
}
console.log('Compact pair: real translated authored geometry, named spots, pads, colliders and ordinary movement; metres',road.length,'grade',road.maxGrade);
