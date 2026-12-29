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


// Existing industrial hauler contract: visual detail may vary, but the price,
// collision/landing fit, four fictional emitter records and original tier
// remain exactly unchanged. No real weapon model or new combat subsystem.
const {MULE_VISUAL_COMPONENTS}=await import('../js/mule-model.js');
const m=VEH.mule;
assert.deepEqual([m.price,m.r,m.rest,m.max,m.boost,m.accel,m.turn,m.hull,m.shield,m.hold,m.twin,m.missiles,m.seatY],[14000,7.2,2.6,75,170,1.3,1,260,160,6,2,14,.6]);
assert.deepEqual(MULE_VISUAL_COMPONENTS.map(p=>[p.x,p.y,p.z]),m.guns);
assert.equal(new Set(MULE_VISUAL_COMPONENTS.map(p=>p.id)).size,4);
assert.deepEqual(m.engines,[[-4.7,-.1,-1.55,.62],[4.7,-.1,-1.55,.62],[-4.7,-.1,5.75,.72],[4.7,-.1,5.75,.72]]);
const counts=[],hashes=[];
for(const quality of [0,1,2]){
 const g=buildShip('mule',{quality}),bbox=new THREE.Box3().setFromObject(g),lights=g.userData.glow.geometry.attributes.position;
 assert.equal(g.userData.quality,quality);assert.equal(g.children.length,2);
 assert.ok(bbox.min.y>=-2.601&&bbox.min.z>=-6.601&&bbox.max.z<=5.84&&bbox.max.x<=5.666&&bbox.min.x>=-5.666,JSON.stringify([bbox.min.toArray(),bbox.max.toArray()]));
 const h=createHash('sha256');let t=0;g.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;assert.ok(a.array.every(Number.isFinite));t+=(o.geometry.index?.count??a.count)/3;h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));});
 assert.ok(t<=6000);counts.push(t);hashes.push(h.digest('hex'));
 // The four luminous stylized front faces are actually present in the
 // batched production geometry at four separated existing game locations.
 for(const p of MULE_VISUAL_COMPONENTS){let found=0;for(let i=0;i<lights.count;i++)if(Math.abs(lights.getX(i)-p.x)<.09&&Math.abs(lights.getY(i)-p.y)<.1&&Math.abs(lights.getZ(i)-p.z)<.10)found++;assert.ok(found>=6,`${p.id} visual face missing at quality ${quality}: ${found}`);}
}
assert.ok(counts[0]<counts[1]&&counts[1]<counts[2]);assert.equal(new Set(hashes).size,3);
console.log('Mule original gameplay data, four distinct native visual faces and bounded quality triangle tiers',counts);


// Existing actual player vehicle instances retain all identity and state when
// the quality setting changes. Only the two batched mesh geometries swap.
const {makeVehicle,removeVehicle,refreshVehicleVisualQuality}=await import('../js/player.js');
G.zone='kharuun';G.quality=0;G.owned=['kestrel','mule'];
const testV=makeVehicle('mule','kharuun',V3(0,m.rest,0),0,true);
const ownInner=testV.inner,group=testV.group,flames=testV.flames.slice(),D=testV.D,box=testV.box,position=testV.pos.clone();
const oldGeo=ownInner.userData.lit.geometry;testV.hull=.7*testV.hullMax;testV.shield=.5*testV.shieldMax;testV.missiles=3;
G.quality=2;assert.ok(refreshVehicleVisualQuality()>=1);assert.equal(ownInner.userData.quality,2);assert.notEqual(ownInner.userData.lit.geometry,oldGeo);
assert.equal(testV.inner,ownInner);assert.equal(testV.group,group);assert.equal(testV.D,D);assert.equal(testV.box,box);assert.deepEqual(testV.flames,flames);assert.ok(testV.pos.equals(position));assert.equal(testV.hull,.7*testV.hullMax);assert.equal(testV.shield,.5*testV.shieldMax);assert.equal(testV.missiles,3);
G.quality=0;refreshVehicleVisualQuality();assert.equal(ownInner.userData.lit.geometry,oldGeo);assert.equal(refreshVehicleVisualQuality(),0);removeVehicle(testV);
console.log('PASS actual mounted aircraft quality swap preserves instance, hull/shield, missiles, flames and collision');

const {makeGround}=await import('../js/ground.js');
const gv=makeGround('nomad','kharuun',V3(30,.74,-20),0),gBox=gv.box,gPos=gv.pos.clone(),gWheels=gv.wheels.slice(),gChassis=gv.chassis;
const initialGround=gv.chassis.userData.lit.geometry;G.quality=2;assert.ok(refreshVehicleVisualQuality()>=1);
assert.equal(gv.chassis,gChassis);assert.notEqual(gv.chassis.userData.lit.geometry,initialGround);assert.deepEqual(gv.wheels,gWheels);assert.equal(gv.box,gBox);assert.ok(gv.pos.equals(gPos));assert.ok(gv.parked);removeVehicle(gv);
console.log('PASS actual mounted ground vehicle quality swap preserves parking, wheels and collision');


// Cassius is based in Glass, not arbitrarily whichever shipyard the player last docked at.
const {cassiusVehicleRows,selectCassiusHull}=await import('../js/vehicle-offer-policy.js');
const cassiusState={owned:['kestrel','meridian'],ship:'kestrel',credits:100000,flags:{},fleet:{},mods:[]},sites=[{zone:'city',id:'glass'},{zone:'space',id:'zenith'}],quote=k=>VEH[k].price;
const rows=cassiusVehicleRows(cassiusState,VEH,sites,quote);
assert.ok(rows.find(x=>x.id==='mule').ok);assert.ok(!rows.find(x=>x.id==='sovereign').ok);assert.ok(!rows.find(x=>x.id==='vanguard').ok);assert.ok(rows.find(x=>x.id==='meridian').garage);
const original=JSON.stringify(cassiusState);for(const id of ['meridian','viper','sovereign','vanguard','unknown'])assert.equal(selectCassiusHull(cassiusState,VEH,id,sites,quote).ok,false,id);assert.equal(JSON.stringify(cassiusState),original);
assert.equal(selectCassiusHull(cassiusState,VEH,'mule',sites,quote).price,14000);assert.equal(cassiusState.ship,'mule');assert.equal(cassiusState.credits,86000);assert.deepEqual(cassiusState.owned,['kestrel','meridian','mule']);
assert.equal(selectCassiusHull(cassiusState,VEH,'mule',sites,quote).ok,false);assert.equal(cassiusState.credits,86000);assert.equal(selectCassiusHull(cassiusState,VEH,'kestrel',sites,quote).purchased,false);assert.equal(cassiusState.credits,86000);
console.log('PASS Cassius legacy dialogue uses actual shipyard eligibility and transactional acquisition; preserves prior records');
// Actual conversation service calls the same policy rather than the old
// unconditional debit/push path. Only the location and save are fixtures.
const {missions:MM}=await import('../js/missions.js');
Object.assign(G,{zone:'city',mode:'foot',story:99,flags:{},owned:['kestrel','meridian'],ship:'kestrel',credits:100000,fleet:{},mods:[],places:sites});
let selectedShip=null,stored=0,dialog=null;
G.api={...G.api,shopOf:()=>null,dockedAt:()=>'glass',place:id=>sites.find(p=>p.id===id),playerPos:()=>V3(),onFoot:()=>true,vehicle:()=>null,setShip:id=>selectedShip=id,save:()=>stored++,hangar:()=>{}};
ui.choose=d=>{dialog=d;};ui.toast=noop;
MM.talkTo('cassius');assert.ok(dialog?.opts.some(o=>o.t==='See vehicles'));dialog.opts.find(o=>o.t==='See vehicles').f();
const aircar=dialog.opts.find(o=>o.t==='Meridian (city garage)'),restricted=dialog.opts.find(o=>o.t.startsWith('Sovereign')),mule=dialog.opts.find(o=>o.t.startsWith('Mule ('));
assert.ok(aircar?.off&&restricted?.off&&!mule?.off);
const oldBalance=G.credits;mule.f();assert.equal(selectedShip,'mule');assert.ok(stored===1&&G.credits<oldBalance&&G.owned.includes('mule'));
assert.ok(dialog.opts.find(o=>o.t==='Open city garage'));console.log('PASS actual Cassius dialogue and public Mule purchase; restricted and garage options disabled');
