import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {G,THREE,V3}=await import('../js/core.js');
const {VEH,buildShip,carSpec,buildCar}=await import('../js/ships.js'),{TIER_FLIGHT,TIER_AIRCARS,TIER_GROUND}=await import('../js/vehicle-tiers.js');
const F=await import('../js/fleet.js'),Cars=await import('../js/garage.js'),{upgrade}=await import('../js/saves.js'),{vehicleRoster,groundRecord}=await import('../js/vehicle-state.js');
assert.deepEqual([VEH.stiletto.price,VEH.mule.price,VEH.heron.price],[9000,14000,11500]);
assert.deepEqual(Array.from({length:5},(_,i)=>Cars.carBuyPrice(i)),[810,790,870,850,970]);
const hashSet=new Set(),geom=(g,id)=>{
 const h=createHash('sha256');let triangles=0;g.traverse(o=>{if(o.isMesh){const a=o.geometry.attributes.position.array;assert.ok(a.length&&a.every(Number.isFinite),id+' finite');triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}});
 const sha=h.digest('hex');assert.ok(!hashSet.has(sha),id+' geometry must be genuinely distinct');hashSet.add(sha);
 assert.ok(triangles>0&&triangles<=15000,id+' bounded triangles '+triangles);return triangles;
};
const initial={v:2,story:0,credits:1000000,heat:0,ship:'kestrel',owned:['kestrel'],flags:{garage:{cars:[],bays:6,fav:0}},upgrades:{},fleet:{}};
for(const [id,d] of Object.entries(TIER_FLIGHT)){
 assert.ok(d.price>=(d.tier===2?12000:30000)&&d.price<=(d.tier===2?30000:75000));assert.ok(d.max>0&&d.accel>0&&d.turn>0&&d.engines.length);
 const tris=geom(buildShip(id),id);if(d.space){
  assert.ok(F.yardTypes(VEH).includes(id));const [zone,facility]=d.sale.facilities[0].split('/'),pl={zone,id:facility},before=initial.credits;
  assert.ok(!F.shipOffer(initial,VEH,id,{zone:'space',id:'unlisted'}).ok);
  assert.ok(F.buyHull(initial,VEH,id,pl).ok);assert.equal(initial.credits,before-d.price);
  assert.ok(!F.buyHull(initial,VEH,id,pl).ok);assert.equal(initial.credits,before-d.price);
  const fit=F.fitOf(initial,id);fit.preset=2;assert.equal(F.spec(d,fit).max,d.max);
 }else{
  assert.ok(!F.yardTypes(VEH).includes(id));const model=5+TIER_AIRCARS.indexOf(id),before=initial.credits;
  assert.equal(carSpec(model).name,d.name);assert.equal(carSpec(model).space,false);assert.equal(Cars.carBuyPrice(model),d.price);
  assert.ok(Cars.purchaseCar(initial,model,0x792ce8));assert.equal(initial.credits,before-d.price);assert.ok(Cars.salePrice({m:model})<d.price);
  // Garage uses the actual distinct hull geometry, not traffic fallback.
  const g=buildCar(model,0x792ce8);assert.equal(g.userData.type,id);
 }
 console.log(id, d.space?'space hull':'city garage',tris,'triangles');
}
const saved=upgrade(JSON.parse(JSON.stringify(initial)),VEH);assert.ok(saved);
for(const [id,d] of Object.entries(TIER_FLIGHT))if(d.space){assert.ok(saved.owned.includes(id));assert.equal(saved.fleet[id].preset,2);}
for(const id of TIER_AIRCARS)assert.ok(vehicleRoster(saved).some(r=>r.kind==='aircar'&&r.model===5+TIER_AIRCARS.indexOf(id)));
const {createTierGroundDealer,TIER_YARD,TIER_GROUND_HOME,purchaseTierGround,tierGroundMap}=await import('../js/vehicle-tier-ground.js');
const {groundFor,driveGround}=await import('../js/ground.js'),{roots,addProvider,setFloor}=await import('../js/world.js');
const {height}=await import('../js/khland.js'),{buildScene}=await import('../js/khscene.js');
const {P,initPlayer,exitRover}=await import('../js/player.js'),{ui}=await import('../js/ui.js');
Object.assign(G,{zone:'kharuun',mode:'foot',flags:{kharuun:{step:0}},credits:1000000,heat:0,vehicles:[],ents:[],prologueActive:false});
G.sceneAdd=o=>roots.kharuun.add(o);initPlayer(new THREE.PerspectiveCamera(),roots.kharuun);P.alive=true;
const scene=buildScene(),rm=addProvider('kharuun',(x,z,r,out)=>{for(const b of scene.boxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);}),rf=setFloor('kharuun',height);
const handles=new Set();let options=[],saves=0;
G.api={save(){saves++;},playerPos:()=>P.pos,placeAt:()=>null,interact(d){const h={...d,remove(){handles.delete(h)}};handles.add(h);return h;}};
ui.choose=d=>{options=d.opts;};ui.toast=noop;
let dealer=createTierGroundDealer();dealer.update();
for(const [id,d] of Object.entries(TIER_GROUND)){
 P.pos.copy(V3(...TIER_YARD));const h=[...handles].find(h=>h.label==='Browse Ashwater survey vehicles');h.f();const o=options.find(q=>q.t.startsWith('Buy '+d.name));assert.ok(o&&!o.off);
 const before=G.credits;o.f();assert.equal(G.credits,before-d.price);assert.ok(groundRecord(G.flags,'kharuun','tier-'+id));assert.equal(purchaseTierGround(G,id,true),false);assert.equal(G.credits,before-d.price);
 const v=G.vehicles.find(q=>q.type===id);assert.ok(v&&v.parked);geom(v.group,id);P.pos.copy(v.pos);
 const board=[...handles].find(h=>h.label==='Board your '+d.name);board.f();assert.equal(G.mode,'drive');
 const start=v.pos.clone();for(let i=0;i<12;i++)driveGround(v,.05,{throttle:.7});assert.ok(v.pos.distanceTo(start)>.1);
 exitRover();assert.equal(G.mode,'foot');assert.ok(groundRecord(G.flags,'kharuun','tier-'+id).park);
 assert.ok(tierGroundMap().some(q=>q.id==='tier-ground:'+id));
 console.log(id,'actual purchased, boarded, driven, parked');
}
const slot=upgrade(JSON.parse(JSON.stringify({v:2,story:0,flags:G.flags,owned:['kestrel'],ship:'kestrel'})),VEH);
dealer.dispose();assert.equal(G.vehicles.length,0);assert.equal(handles.size,0);G.flags=slot.flags;dealer=createTierGroundDealer();
for(const id of Object.keys(TIER_GROUND)){const park=groundRecord(G.flags,'kharuun','tier-'+id).park;P.pos.copy(V3(...park.pos));dealer.update();assert.ok(G.vehicles.some(q=>q.type===id));}
dealer.dispose();rm();rf();scene.dispose();assert.equal(handles.size,0);assert.ok(saves>=Object.keys(TIER_GROUND).length);console.log('All scoped tier catalogue/purchase, save, distinct geometry and actual ground lifecycle checks pass.');
