// Actual authoring fixture; mounts translated districts plus surveyed graded
// boulevard using production builders and collider/controller logic. It does
// not claim main/runtime registration until the remaining links are rebuilt.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
const {LEGACY_DISTRICTS:DISTRICTS,buildDistrict}=await import('../js/districts.js');
const {LEGACY_SURFACE_ROAD_PROPOSALS}=await import('../js/surface-road-plan.js');
const surfaceCuts=id=>LEGACY_SURFACE_ROAD_PROPOSALS.flatMap(r=>r.cuts).filter(c=>c.place===id);
const {COMPACT_BOULEVARD,compactDistrict,compactPoint,compactRail,parcelDelta,compactBoulevardPlan}=await import('../js/connected-worlds-plan.js');
const {roadPlan,roadEnvelope,overlapBox,roadHeight}=await import('../js/road.js');
const {BOXES:metroBoxes}=await import('../js/metro-plan.js');
const {G,V3}=await import('../js/core.js'),W=await import('../js/world.js');
const {bridgeCollider}=await import('../js/bridge-collision.js');
const old=DISTRICTS.filter(d=>['anchorage','glass'].includes(d.id));
const districts=old.map(d=>{
 const original=buildDistrict(d,{railOpenings:surfaceCuts(d.id)}),next=buildDistrict(compactDistrict(d),{railOpenings:surfaceCuts(d.id).map(compactRail)});
 assert.equal(original.boxes.length,next.boxes.length);
 for(const [i,b] of original.boxes.entries()){
  const [x,y,z]=parcelDelta(d.id),actual=next.boxes[i];
  for(const [field,v] of Object.entries({x0:b.x0+x,x1:b.x1+x,y0:b.y0+y,y1:b.y1+y,z0:b.z0+z,z1:b.z1+z}))assert.ok(Math.abs(actual[field]-v)<1e-8,`${d.id} ${field}`);
 }
 for(const k of Object.keys(original.spots)){const p=original.spots[k],q=next.spots[k];assert.deepEqual([q.x,q.y,q.z],compactPoint(d.id,[p.x,p.y,p.z]));}
 const signage=next.group.userData.signAtlas;assert.ok(signage.labels>0&&signage.meshes<signage.labels,'original text labels packed into bounded atlas draws');
 let labels=0;for(const m of next.group.children){const a=m.userData.compactSignAtlas;if(!a)continue;labels+=a.count;assert.ok(a.width<=2048&&a.height<=2048&&m.geometry.attributes.position.count===a.count*6);const uv=m.geometry.attributes.uv.array;assert.ok(uv.every(x=>x>=0&&x<=1));}assert.equal(labels,signage.labels,'every original label retained');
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
const {mountCompactBoulevard}=await import('../js/compact-boulevard.js');
const boulevard=mountCompactBoulevard(),wide=boulevard.plan;
G.zone='city';
for(const row of road.rows){const[x,y,z]=row.center;assert.ok(Math.abs(roadHeight(road,x,z,y+.6)-y)<1e-6);}
for(const pts of [COMPACT_BOULEVARD.points,[...COMPACT_BOULEVARD.points].reverse()]){
 const body={p:V3(...pts[0]),v:V3(),w:.35,h:1.8,ground:true};
 let i=1,frames=0;for(;i<pts.length&&frames<6000;frames++){
  const t=pts[i],dx=t[0]-body.p.x,dz=t[2]-body.p.z,d=Math.hypot(dx,dz);
  if(d<.3){i++;continue;}body.v.set(dx/d*8,-.2,dz/d*8);W.moveBody(body,.05);
  assert.ok(body.ground&&Math.abs(W.groundAt(body.p.x,body.p.y+.3,body.p.z)-body.p.y)<.1,JSON.stringify({p:body.p.toArray(),h:W.groundAt(body.p.x,body.p.y+.3,body.p.z),ground:body.ground}));
 }
 assert.equal(i,pts.length);console.log('actual compact route walked',pts[0],pts.at(-1),frames*.05,'s');
}
const {registerGround,makeGround,driveGround}=await import('../js/ground.js'),{ROVER,buildRover}=await import('../js/khrover.js');
G.vehicles=[];const driveSupport=(x,z,ceiling)=>{
 let h=roadHeight(wide,x,z,ceiling);
 for(const p of districts)if(!p.pads.some(q=>Math.hypot(q.x-x,q.z-z)<16))for(const b of p.boxes)if(b.x1-b.x0>5&&b.z1-b.z0>5&&b.y1<=ceiling&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&(b.y1===30||b.y1===60))h=Math.max(h,b.y1);
 return h;
};
registerGround('city','compact-apron-fixture',{spec:{...ROVER,name:'Apron runabout',bodyHeight:3.4,max:18,boost:24},build:()=>buildRover(0x67948e),support:driveSupport,maxRise:.8,maxDrop:.85});
for(const pts of [COMPACT_BOULEVARD.points,[...COMPACT_BOULEVARD.points].reverse()]){
 const a=pts[0],b=pts[1],yaw=Math.atan2(-(b[0]-a[0]),-(b[2]-a[2])),v=makeGround('compact-apron-fixture','city',V3(a[0],a[1]+ROVER.rest,a[2]),yaw);v.parked=false;
 let i=1,n=0;for(;i<pts.length&&n<7000;n++){
   const t=pts[i],dx=t[0]-v.pos.x,dz=t[2]-v.pos.z,d=Math.hypot(dx,dz);if(d<(i===pts.length-1?3:3.5)){i++;continue;}const f=V3(0,0,-1).applyQuaternion(v.q),cross=(f.x*dz-f.z*dx)/d,dot=(f.x*dx+f.z*dz)/d,steer=Math.max(-1,Math.min(1,Math.atan2(cross,dot)*1.5));driveGround(v,.05,{steer,throttle:d<12||Math.abs(steer)>.3?.35:.85});
 }
 assert.equal(i,pts.length,JSON.stringify({vehicle:v.pos.toArray(),target:pts[i],n}));console.log('actual runabout',pts[0],pts.at(-1),n*.05,'s');v.group.removeFromParent();v.dispose?.();G.vehicles=[];
}
const F=await import('../js/compact-frontage.js');
const frontage=F.mountCompactFrontage({interaction:false});
assert.ok(!F.frontageBoxes.some(b=>envelope.some(e=>overlapBox(e,b))),'frontage clear of boulevard travel envelope');
assert.ok(!F.frontageBoxes.some(b=>boxes.some(q=>overlapBox(q,b))),'frontage clear of original district solids');
const cross=[[-1090,30+55*15/137,-1252],[-1090,30+55*15/137,-1262],[-1082,30+63*15/137,-1262],[-1082,30+63*15/137,-1274.4]];
const ped={p:V3(...cross[0]),v:V3(),w:.36,h:1.8,ground:true};
let leg=1,frames=0;for(;leg<cross.length&&frames<500;frames++){const t=cross[leg],dx=t[0]-ped.p.x,dz=t[2]-ped.p.z,d=Math.hypot(dx,dz);if(d<.3){leg++;continue;}ped.v.x+= (dx/d*5-ped.v.x)*(1-Math.exp(-13*.05));ped.v.z+=(dz/d*5-ped.v.z)*(1-Math.exp(-13*.05));ped.v.y-=22*.05;W.moveBody(ped,.05);assert.ok(ped.ground,JSON.stringify({p:ped.p.toArray(),ground:W.groundAt(ped.p.x,ped.p.y+.3,ped.p.z),frontage:F.frontageSupport(ped.p.x,ped.p.z)}));}
assert.equal(leg,cross.length,'walk from roadway into the actual furnished shop');
const stats=frontage.stats();assert.ok(stats.blocks>10);frontage.release();assert.ok(!frontage.group.parent);
console.log('Frontage walked and released',stats);boulevard.release();assert.ok(!boulevard.group.parent);
console.log('Compact pair: real translated authored geometry, named spots, pads, colliders and ordinary movement; metres',road.length,'grade',road.maxGrade);

const lod=await import('../js/compact-city-lod.js');
assert.ok(lod.compactDetailVisible(160,15,0)&&!lod.compactDetailVisible(550,400,0),'near geometry retained; distant micro-detail omitted');
assert.ok(lod.compactSignVisible(3,120,0,390,60)&&!lod.compactSignVisible(3,500,0,390,60)&&lod.compactSignVisible(24,500,0,390,60),'only unreadable distant signs are removed');
assert.ok(lod.compactParkedVisible(8,150,0,390,60)&&!lod.compactParkedVisible(8,650,0,390,60),'near parked craft retained, distant tiny decorative props culled');
