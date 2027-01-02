// Existing production orbit registry, authored mesh/real collision, ownership,
// native dock and lifecycle; no browser input or physical GPU claim.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {imp} from './node-dom.mjs';
const noop=()=>{};
const {G,V3}=await imp('core.js'),{buildCapital}=await imp('capitals.js');
const clone=o=>JSON.parse(JSON.stringify(o));
// Exact current 448de5f9 baseline, independently sampled all 12 existing
// corvette/tier combinations with the same production module import order.
const hashes={
  "ownedSentinel:0": "3c089c300ac0377f51f411ce748ddc86f97c19f3b454a8bcee42fb32edef04ae",
  "ownedSentinel:1": "659f1331738e6f845b2d349ff7820eac938a3d0b68bd82063c49e03881f1c7a2",
  "ownedSentinel:2": "f466f579a19ecd601acc9ea403a8e15388e1987121bd8bcb36a0bc4e68da3a1d",
  "ownedSentinel:3": "f025776f1f553729609a55227c7fc70b32b2af5e9030193aa0e425984758ced4",
  "ownedWayfarer:0": "572e6b1305d1c093cfda6c169a7b5058287cf6dac60cf67fd367b48f28b4eadb",
  "ownedWayfarer:1": "00d8badd19d949885774d241aa2ae6bd826f683af7a90b3a79b506649e2f7d8a",
  "ownedWayfarer:2": "c3ae716769d2317ebb6a11786b6d8b8d283a5c2e098d8bb8b95208a0bbfb156f",
  "ownedWayfarer:3": "4078a11bdf571f6636dc9a9753904e8299184c090532e80e313fb3d0be4fa6e2",
  "ownedBastion:0": "1d6e73456631df175beb36be49744d1bc9b53a4c398870725591c3906da0bc9f",
  "ownedBastion:1": "608eb22593e9dac9ad2260e9c73207e678fbd6b5939140c85dc3cb3365a7c3da",
  "ownedBastion:2": "3b9c332bb1ed9e57e76f20055b30bc08558134f199575090f8e7380c8b327011",
  "ownedBastion:3": "e70609f5628c541908e71bce1b6ea66128ba9f5465c302d57f11da5bdb07ea05"
};
const metrics=b=>{const hash=createHash('sha256'),unique=new Set();let bytes=0,meshes=0,tris=0,zmin=Infinity,zmax=-Infinity;for(const g of [b.fore,b.aft])g.traverse(o=>{if(!o.geometry)return;meshes++;const geom=o.geometry,p=geom.attributes.position;tris+=(geom.index?.count??p.count)/3;for(let i=0;i<p.array.length;i+=3){zmin=Math.min(zmin,p.array[i+2]);zmax=Math.max(zmax,p.array[i+2]);}for(const k of Object.keys(geom.attributes).sort()){const a=geom.attributes[k].array;hash.update(k);hash.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));if(!unique.has(a.buffer)){unique.add(a.buffer);bytes+=a.buffer.byteLength;}}});hash.update(JSON.stringify([b.dock,b.boxes,b.r]));return {hash:hash.digest('hex'),bytes,meshes,tris,zmin,zmax};};
for(const [key,hash] of Object.entries(hashes)){const [id,q]=key.split(':');const b=buildCapital(id,+q);assert.equal(metrics(b).hash,hash,key+' exact current geometry/collision contract');for(const g of [b.fore,b.aft])g.traverse(o=>o.geometry?.dispose());}
const model=buildCapital('ownedResolute',2),m=metrics(model);assert.equal(model.length,345);assert.ok(m.zmax-m.zmin>335&&m.zmax-m.zmin<350,'distinct class-scaled exterior');assert.ok(!Object.values(hashes).includes(m.hash));assert.equal(model.dock.pads.length,2);assert.ok(m.meshes<=4&&m.bytes<=3582576,'no larger attribute buffer budget than prior Bastion');assert.ok(model.dock.spots.briefCapitalNav[2]<model.dock.mouth[2]-200,'meaningful forward bridge beyond old corvette room');assert.equal(model.subs.length,0,'civil support ship no combat system');assert.ok(model.dock.spots.briefCapitalBunk,'retains existing bunk-rest interface');for(const g of [model.fore,model.aft])g.traverse(o=>o.geometry?.dispose());console.log('Resolute real mesh',m);
const {buildSpace,caps,CAPS}=await imp('space.js'),{createCapitalFacility}=await imp('capital-facility.js'),S=await imp('capital-state.js'),{CAPITAL_HULLS}=await imp('capital-catalog.js');
const {registerOrbit,orbitFor,allOrbits,destinationsFrom,savedPlace,chartedPlanetsFrom,orbitJump}=await imp('universe.js'),{groundAt,zoneRoot,solid,lineClear,moveBody}=await imp('world.js'),{hullFor,HULLS}=await imp('fleet-detail-data.js'),{dockDecision,findOrbitalCapital,chartFacility}=await imp('orbit-facilities.js'),{upgrade,stow}=await imp('saves.js'),{VEH}=await imp('ships.js'),R=await imp('rpg.js'),C=await imp('commerce.js');
assert.deepEqual([...S.CAPITAL_AVAILABLE],Object.keys(CAPITAL_HULLS));assert.equal(CAPITAL_HULLS.resolute.price,350000);assert.equal(S.capitalLockerCapacity('resolute'),64);assert.ok(hullFor({type:'frigate',length:440})===HULLS.frigate);assert.equal(hullFor({id:S.CAPITAL_BERTH,type:'frigate',ownedHull:'resolute',length:345}),null,'do not fit NPC decorative kit on distinct authored player hull');
registerOrbit({zone:'space',name:'Veyra orbit',capitals:()=>caps,dockPolicy:(pl)=>({ok:pl.cap.faction==='civil'})});for(const name of ['veyra','kharuun','elyndra','chandra','habes'])await import('../js/'+name+'.js');assert.equal([...allOrbits()].length,5);buildSpace();
for(const orbit of allOrbits())if(orbit.zone!=='space')orbit.init?.({});
let dock='zenith';Object.assign(G,{zone:'space',mode:'foot',story:3,prologueActive:false,crossing:false,player:{alive:true},places:G.places||[],handles:[],flags:{met:{intro:true}},credits:600000,cargo:{ore:2},mods:[],ship:'kestrel',owned:['kestrel'],fleet:{kestrel:{wear:.6}},api:{dockedAt:()=>dock,removeEnts:noop,interact:o=>({...o,remove:noop})}});
R.rpgLoad(undefined);R.rpgState().bag=[];R.addItem('medkit',3);
const small=JSON.stringify([G.cargo,G.mods,G.ship,G.owned,G.fleet,G.flags.met]);const facility=createCapitalFacility({caps,definitions:CAPS,state:G});assert.ok(facility.sync('space'));const yard={id:'zenith',zone:'space'};
assert.equal(S.capitalOffer(G,'leviathan',yard).listed,false);for(const [id,d] of Object.entries(CAPITAL_HULLS)){const need=S.CAPITAL_REQUIRES[d.tier];if(!need)continue;const o=S.capitalOffer({...G,credits:1e9},id,yard);assert.equal(o.ok,false,id+' waits for its class');assert.equal(o.why,`Own a ${need} first.`);}
assert.equal(S.capitalOffer({...G,credits:349999},'resolute',yard).ok,false);assert.equal(S.capitalOffer(G,'resolute',{id:'halden',zone:'city'}).listed,false);
assert.ok(facility.purchase('resolute',yard).ok);assert.equal(G.credits,250000);assert.equal(S.activeCapital(G),'resolute');assert.equal(facility.purchase('resolute',yard).ok,false);assert.equal(G.credits,250000);assert.equal(JSON.stringify([G.cargo,G.mods,G.ship,G.owned,G.fleet,G.flags.met]),small);
const initialCount=G.places.filter(p=>p.id!==S.CAPITAL_BERTH).length;
function verify(zone){const {cap,pl}=facility.berth;assert.equal(cap.ownedHull,'resolute');assert.equal(cap.type,'frigate');assert.equal(cap.group.parent,zoneRoot(zone));assert.equal(findOrbitalCapital(S.CAPITAL_BERTH,zone).asset,cap);assert.equal(G.places.filter(p=>p.id===S.CAPITAL_BERTH).length,1);assert.equal(G.places.filter(p=>p.id!==S.CAPITAL_BERTH).length,initialCount);assert.equal(G.handles.length,5);assert.ok(G.handles.some(h=>h.label==="Open the ship's office"));assert.ok(G.handles.some(h=>h.label==='Rest in your bunk'));assert.equal(G.handles[0].label,'Open your frigate hangar');assert.equal(dockDecision(pl,G).ok,true);assert.equal(savedPlace(G.places,S.CAPITAL_BERTH,zone),pl);assert.equal(chartFacility(S.CAPITAL_BERTH,cap,facility.berth.def).name,'Resolute • your ship');
 for(const p of pl.pads){assert.equal(groundAt(p.x,p.y+2,p.z),p.y);assert.ok(pl.contains(p));}
 const nav=pl.spots.briefCapitalNav,hangar=pl.spots.briefCapitalHangar,bunk=pl.spots.briefCapitalBunk;assert.ok(pl.contains(bunk));assert.equal(G.handles.find(h=>h.label==='Rest in your bunk').pos.distanceTo(bunk),1);
 assert.ok(nav.z<pl.mouth.z-200);assert.ok(pl.contains(nav));assert.ok(pl.contains(hangar));assert.ok(!pl.contains(V3(nav.x+45,nav.y,nav.z)),'furnished forward room not the old whole-hull rectangle');
 for(let z=pl.mouth.z-3;z>=nav.z-8;z-=2){assert.equal(groundAt(cap.pos.x,pl.y+2,z),pl.y,'unbroken axial floor z '+z);assert.ok(pl.contains(V3(cap.pos.x,pl.y+1.1,z)),'local physical interior z '+z);assert.ok(!solid(cap.pos.x,pl.y+1.1,z,.45,.8).some(b=>!b.foot),'ordinary continuous clear axial walk z '+z);}
 for(const p of [nav,hangar,bunk]){assert.equal(groundAt(p.x,p.y+2,p.z),p.y);assert.ok(!solid(p.x,p.y+1.1,p.z,.45,.8).some(b=>!b.foot));assert.ok(lineClear(V3(cap.pos.x,pl.y+1.2,p.z),V3(p.x,pl.y+1.2,p.z)),'physical console access');}
 // A real connected native walk graph, not just visually placed floor.
 const near=(pt)=>pl.nodes.reduce((best,q,i)=>Math.hypot(q[0]-pt.x,q[2]-pt.z)<Math.hypot(pl.nodes[best][0]-pt.x,pl.nodes[best][2]-pt.z)?i:best,0),a=near(pl.pads[0]),b=near(nav),seen=new Set([a]),queue=[a];while(queue.length){for(const n of pl.links[queue.shift()]||[])if(!seen.has(n)){seen.add(n);queue.push(n);}}assert.ok(seen.has(b),'route graph connects hangar to forward bridge');assert.ok(seen.has(near(bunk)),'route graph reaches existing rest bunk');
 if(zone==='space'){
  // Use the real kinematic player dimensions through the original pad,
  // extended passage, forward bridge and existing private rest spot.
  const body={p:pl.spots.spawn.clone(),v:V3(),w:.36,h:1.8,ground:true};
  const x=cap.pos.x,z=pl.mouth.z,y=pl.y;
  const go=goal=>{for(let i=0;i<2800;i++){const dx=goal.x-body.p.x,dz=goal.z-body.p.z,len=Math.hypot(dx,dz);if(len<.15)return;body.v.set(4*dx/len,-.2,4*dz/len);moveBody(body,Math.min(.05,len/4));assert.ok(Math.abs(body.p.y-y)<.6,'actual body stays on frigate deck');}assert.fail('actual native route blocked '+goal.toArray()+' at '+body.p.toArray());};
  for(const dz of [-13,-55,-90,-128,-155,-174,-196,-211,-228])go(V3(x,y,z+dz));
  go(nav);go(V3(x,y,bunk.z));go(bunk);go(V3(x,y,bunk.z));go(nav);assert.ok(pl.contains(body.p),'real body can return from bunk to bridge');
 }

 for(let z=pl.mouth.z+3;z<pl.mouth.z+220;z+=4)assert.ok(!solid(pl.mouth.x,pl.mouth.y,z,3,3).some(b=>!b.foot),'clear collision-free aft approach');
 for(const planet of destinationsFrom(zone))assert.ok(cap.pos.distanceTo(planet.center)>planet.entryRadius+1800);
 for(const other of Object.values(orbitFor(zone).capitals()))if(other!==cap)assert.ok(cap.pos.distanceTo(other.pos)>(other.r||500)+1800,'reserved orbit berth');
}
verify('space');dock=S.CAPITAL_BERTH;assert.equal(C.capitalLocker().tier,'frigate');assert.equal(C.capitalLocker().capacity,64);assert.ok(C.transfer('pack','capital',{item:'medkit'},2).ok);assert.equal(C.capitalLocker().box.bag[0].n,2);assert.equal(R.itemCount('medkit'),1);
for(const zone of [...S.CAPITAL_ZONES.slice(1),'space']){const origin=G.zone,previous=facility.berth.cap;let released=0;previous.group.traverse(o=>o.geometry?.addEventListener('dispose',()=>released++));assert.ok(orbitJump(origin,chartedPlanetsFrom(origin).find(p=>p.orbit===zone)));assert.ok(facility.relocate(zone));G.zone=zone;assert.equal(previous.group.parent,null);assert.ok(released>0);verify(zone);assert.equal(S.capitalLocation(G),zone);assert.equal(C.capitalLocker().box.bag[0].n,2);if(['chandra-orbit','habes-orbit'].includes(zone)){orbitFor(zone).load();verify(zone);orbitFor(zone).unload();}}
const saved=upgrade(clone(stow({v:2,story:G.story,credits:G.credits,flags:G.flags,last:S.CAPITAL_BERTH,lastZone:'space',ship:G.ship,owned:G.owned,fleet:G.fleet,cargo:G.cargo})),VEH);assert.equal(saved.flags.capitalFleet.active,'resolute');assert.equal(saved.flags.capitalLockers.resolute.bag[0].n,2);assert.equal(saved.last,S.CAPITAL_BERTH);assert.equal(saved.lastZone,'space');assert.equal(saved.credits,250000);facility.clear();assert.equal(G.handles.length,0);assert.equal(G.places.length,initialCount);assert.equal(caps[S.CAPITAL_BERTH],undefined);
G.flags=saved.flags;assert.ok(facility.sync('space'));verify('space');assert.equal(C.capitalLocker().capacity,64);assert.equal(C.capitalLocker().box.bag[0].n,2);assert.ok(C.transfer('capital','pack',{item:'medkit'},1).ok);assert.equal(C.capitalLocker().box.bag[0].n,1);assert.equal(R.itemCount('medkit'),2);assert.equal(G.credits,250000);facility.clear();
console.log('PASS distinct first frigate: existing identities, approved purchase, two deck pads/one active craft, physical extended bridge, complete five-world scoped ownership, storage, lifecycle and Format-2 recovery');
