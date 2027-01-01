// Pure persistence/commerce plus real generated berth/collision. No browser
// fixture may call this rendered input acceptance.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){
  return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);
}`));
const noop=()=>{};
const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {G,V3}=await import('../js/core.js');
const {CAPITAL_HULLS,CAPITAL_TIERS}=await import('../js/capital-catalog.js');
const {CAPITAL_BERTH,capitalOffer,buyCapital,cleanCapitalFleet,activeCapital,capitalLocation,capitalStoredLocation,capitalDeploymentOffer,CAPITAL_ZONES}=await import('../js/capital-state.js');
const {createCapitalFacility}=await import('../js/capital-facility.js');
const {caps,CAPS}=await import('../js/space.js');
const {groundAt,solid,zoneRoot}=await import('../js/world.js');
const {dockDecision,chartFacility}=await import('../js/orbit-facilities.js');
const {registerOrbit,savedPlace}=await import('../js/universe.js');
const {upgrade,stow}=await import('../js/saves.js');
const {VEH}=await import('../js/ships.js');
assert.equal(Object.keys(CAPITAL_HULLS).length,66);
for(const tier of CAPITAL_TIERS)assert.equal(Object.values(CAPITAL_HULLS).filter(h=>h.tier===tier).length,tier==='supercarrier'?1:13);
assert.equal(new Set(Object.values(CAPITAL_HULLS).map(h=>h.profile)).size,66);
const expectedAttackIds=['veyra','kharuun','elyndra','chandra','habes'].flatMap(planet=>['corvette','frigate','cruiser','carrier','dreadnought'].flatMap(tier=>['a','b'].map(role=>`${planet}-attack-${tier}-${role}`)));
assert.equal(expectedAttackIds.length,50);
assert.deepEqual(Object.keys(CAPITAL_HULLS).filter(id=>id.includes('-attack-')).sort(),expectedAttackIds.sort(),'exact two offensive hulls per active world and lower capital tier');
registerOrbit({zone:'space',capitals:()=>caps,dockPolicy:(pl)=>({ok:pl.cap.faction==='civil'})});
const yard={id:'zenith',zone:'space'}, other={id:'halden',zone:'city'};
const state={v:2,story:2,credits:200000,flags:{met:{intro:true}},owned:['kestrel'],ship:'kestrel',fleet:{kestrel:{wear:.6}},cargo:{ore:2},places:[],handles:[],zone:'space',mode:'foot',api:{dockedAt:()=>yard.id}};
assert.equal(capitalOffer(state,'sentinel',other).listed,false);
assert.equal(capitalOffer(state,'resolute',yard).listed,true);assert.equal(capitalOffer(state,'resolute',yard).ok,false,'listed authored frigate remains unaffordable at 200000');
assert.equal(capitalOffer({...state,credits:10},'sentinel',yard).ok,false);
assert.equal(buyCapital({...state,flags:{prologue:'chart'}},'sentinel',yard).ok,false);
assert.equal(activeCapital(state),null);
const untouched=JSON.stringify([state.owned,state.ship,state.fleet,state.cargo,state.flags.met]);
const facility=createCapitalFacility({caps,definitions:CAPS,state});
assert.equal(facility.sync('space'),true);assert.equal(caps[CAPITAL_BERTH],undefined);
assert.equal(facility.purchase('sentinel',yard).ok,true);
assert.equal(state.credits,50000);assert.equal(activeCapital(state),'sentinel');
assert.equal(JSON.stringify([state.owned,state.ship,state.fleet,state.cargo,state.flags.met]),untouched);
assert.equal(facility.purchase('sentinel',yard).ok,false);assert.equal(state.credits,50000);
const {cap,pl}=facility.berth;
assert.equal(pl.npcs.length,0,'bridge interaction does not spawn a conflicting named NPC');
assert.equal(state.handles[0].pos.distanceTo(pl.spots.briefCapitalHangar),1);
const oldBunk=state.handles.find(h=>h.label==='Rest in your bunk');
{const bunk=oldBunk;assert.ok(bunk,'owned corvette has a crew bunk');assert.equal(bunk.pos.distanceTo(pl.spots.briefCapitalBunk),1);
 const {restAboard}=await import('../js/capital-rest.js'),{ui}=await import('../js/ui.js'),{P}=await import('../js/player.js');
 const was={fade:ui.fade,toast:ui.toast},oldApi=state.api,oldPlayer=state.player,oldHeat=state.heat,oldFight=state.fight,oldSkip=state.skip;
 let saves=[],fades=[],resolveFade=null,busy=false,dock=CAPITAL_BERTH;
 ui.fade=on=>{fades.push(on);return on?new Promise(r=>{resolveFade=r;}):Promise.resolve(true);};ui.toast=()=>{};
 state.api={...state.api,dockedAt:()=>dock,busy:()=>busy,save:()=>saves.push({flags:state.flags,player:state.player,zone:state.zone})};
 state.player=P;state.heat=0;state.fight=0;state.skip=null;
 const origin=state.flags,spot=pl.spots.briefCapitalBunk,reset=()=>{Object.assign(P,{alive:true,hp:3,maxHp:100,focus:0,focusMax:50,charges:0,chargeMax:3,since:12});P.pos.copy(spot);},vitals=()=>[P.hp,P.focus,P.charges];
 const flush=async(on=true)=>{assert.ok(resolveFade);const f=resolveFade;resolveFade=null;f(on);await new Promise(r=>setTimeout(r,0));};
 reset();const ledger=()=>JSON.stringify([state.flags,state.credits,state.cargo,state.ship,state.fleet,state.last,state.lastZone]);const before=ledger();
 const refuse=async label=>{assert.equal(await bunk.f(),false,label);assert.deepEqual(vitals(),[3,0,0],label);assert.equal(saves.length,0,label);assert.equal(resolveFade,null,label);};
 assert.equal(restAboard(),false,'direct unbound call cannot rest');
 for(const [label,apply,undo] of [
  ['patrol hunting',()=>state.heat=1,()=>state.heat=0],['any wanted heat',()=>state.heat=.4,()=>state.heat=0],
  ['actively working',()=>busy=true,()=>busy=false],['fight',()=>state.fight=1,()=>state.fight=0],['recent damage',()=>P.since=2,()=>P.since=12],
  ['remote deck',()=>P.pos.x+=20,()=>P.pos.copy(spot)],['wrong berth',()=>dock='cinder',()=>dock=CAPITAL_BERTH],
  ['flight',()=>state.mode='fly',()=>state.mode='foot'],['dead',()=>P.alive=false,()=>P.alive=true],['crossing',()=>state.crossing=true,()=>state.crossing=false],
  ['pending skip',()=>state.skip={},()=>state.skip=null],['prologue',()=>state.prologueActive=true,()=>state.prologueActive=false]
 ]){apply();await refuse(label);undo();}
 // Native actual bunk callback captures before the first lazy import.
 const pre=bunk.f();state.flags={...origin};assert.equal(await pre,false,'slot switched during import');assert.equal(resolveFade,null);assert.equal(saves.length,0);state.flags=origin;
 assert.equal(await bunk.f(),true);state.flags={...origin};const fadeCount=fades.length;await flush();assert.equal(fades.length,fadeCount,'stale slot must not change the new fade');assert.deepEqual(vitals(),[3,0,0],'same hull/zone but replacement slot cannot refill');assert.equal(saves.length,0);state.flags=origin;
 assert.equal(await bunk.f(),true);state.flags={slot2:true};state.zone='city';dock='halden';P.pos.set(0,0,0);await flush();assert.deepEqual(vitals(),[3,0,0]);assert.equal(saves.length,0,'old fade cannot save replacement slot/world');state.flags=origin;state.zone='space';dock=CAPITAL_BERTH;reset();
 assert.equal(await bunk.f(),true);const nextPlayer={alive:true,hp:9,maxHp:100,focus:2,focusMax:50,charges:0,chargeMax:3,since:12,pos:spot.clone()};state.player=nextPlayer;await flush();assert.deepEqual([nextPlayer.hp,nextPlayer.focus,nextPlayer.charges],[9,2,0]);assert.deepEqual(vitals(),[3,0,0]);assert.equal(saves.length,0);state.player=P;
 assert.equal(await bunk.f(),true);state.places.splice(state.places.indexOf(pl),1);await flush();assert.deepEqual(vitals(),[3,0,0]);assert.equal(saves.length,0,'removed mounted berth cannot save');state.places.push(pl);
 for(const [label,apply,undo] of [['moved after offer',()=>P.pos.x+=20,()=>P.pos.copy(spot)],['job after offer',()=>busy=true,()=>busy=false],['recent damage after offer',()=>P.since=2,()=>P.since=12]]){assert.equal(await bunk.f(),true);apply();await flush();assert.deepEqual(vitals(),[3,0,0],label);assert.equal(saves.length,0);undo();}
 assert.equal(await bunk.f(),true);await flush(false);assert.deepEqual(vitals(),[3,0,0]);assert.equal(saves.length,0,'cancelled fade cannot rest');
 assert.equal(await bunk.f(),true);assert.equal(await bunk.f(),false,'duplicate pending rest refused');await flush();assert.deepEqual([P.hp,P.focus,P.charges,saves.length],[100,50,3,1]);assert.equal(saves[0].flags,origin);assert.equal(saves[0].player,P);assert.equal(saves[0].zone,'space');assert.equal(ledger(),before,'valid rest preserves fleet, inventory and recovery position');
 assert.equal(await bunk.f(),false,'full rested vitals cannot duplicate save');assert.equal(saves.length,1);
 state.api=oldApi;state.player=oldPlayer;state.heat=oldHeat;state.fight=oldFight;state.skip=oldSkip;Object.assign(ui,was);
 console.log('ok private bunk live mount and exact request across import/fade, stale slot/player/world/mount and unsafe state denied, valid refill and single save');
}
assert.equal(state.places.length,1);assert.equal(state.handles.length,5);assert.deepEqual(state.handles.map(h=>h.label.replace(/corvette|frigate/,'ship')).sort(),['Open the ship\'s office','Open your ship hangar','Plot a capital passage','Rest in your bunk','Take the helm']);
assert.equal(cap.group.parent,zoneRoot('space'));assert.equal(savedPlace(state.places,CAPITAL_BERTH,'space'),pl);
assert.equal(dockDecision(pl,state).ok,true);assert.equal(dockDecision(pl,{...state,zone:'kharuun-orbit'}).ok,false);
assert.equal(chartFacility(CAPITAL_BERTH,cap,CAPS[CAPITAL_BERTH]).id,CAPITAL_BERTH);
G.zone='space';
const p=cap.pos, mouth=pl.mouth;
for (const pad of pl.pads) assert.equal(groundAt(pad.x,pad.y+2,pad.z),pad.y);
for(let z=-80;z<=48;z+=2) {
  assert.equal(groundAt(p.x,p.y+2,p.z+z),p.y,`continuous axial deck z=${z}`);
  assert.ok(!solid(p.x,p.y+1.2,p.z+z,.45,.8).some(b=>!b.foot),`clear walking axis z=${z}`);
}
for(let z=mouth.z+3;z<=mouth.z+150;z+=4)assert.ok(!solid(mouth.x,mouth.y,z,3,3).some(b=>!b.foot),'clear aft docking lane');
const saved=upgrade(JSON.parse(JSON.stringify(stow({ ...state,places:undefined,handles:undefined,api:undefined,last:CAPITAL_BERTH,lastZone:'space' }))),VEH);
assert.ok(saved);assert.equal(saved.v,2);assert.equal(saved.credits,50000);assert.equal(activeCapital(saved),'sentinel');
assert.equal(saved.last,CAPITAL_BERTH);assert.equal(saved.lastZone,'space');
assert.equal(upgrade({v:2,story:2,flags:{met:{}}},VEH).flags.capitalFleet,undefined);
assert.deepEqual(cleanCapitalFleet({owned:JSON.parse('{"sentinel":{"owned":true},"constructor":{"owned":true},"alien":{"owned":true}}'),active:'wayfarer'}),{owned:{sentinel:{owned:true}},active:'sentinel'});
let disposed=0,geometryBytes=0,meshes=0;
const buffers=new Set();
cap.group.traverse(o=>{if(!o.geometry)return;meshes++;for(const attr of Object.values(o.geometry.attributes)){const a=attr.array;if(!buffers.has(a.buffer)){buffers.add(a.buffer);geometryBytes+=a.buffer.byteLength;}}o.geometry.addEventListener('dispose',()=>disposed++);});
assert.ok(meshes<=5 && geometryBytes<8*1024*1024,`bounded new corvette geometry: ${meshes} meshes, ${geometryBytes} bytes`);
console.log(`Geometry: ${meshes} meshes; ${geometryBytes} unique attribute-buffer bytes (not whole-game memory).`);
facility.sync('city');
assert.equal(state.places.length,0);assert.equal(state.handles.length,0);assert.equal(cap.group.parent,null);assert.ok(disposed>0);
assert.equal(caps[CAPITAL_BERTH],undefined);assert.equal(CAPS[CAPITAL_BERTH],undefined);
assert.equal(groundAt(p.x,p.y+2,p.z),-Infinity);
facility.sync('space');assert.equal(state.places.length,1);assert.equal(activeCapital(state),'sentinel');
assert.equal(oldBunk.f(),false,'obsolete mounted bunk handle cannot act after remount of same hull');
facility.sync('space');assert.equal(state.places.length,1);assert.equal(state.handles.length,5);
const remoteCaps={};registerOrbit({zone:'kharuun-orbit',capitals:()=>remoteCaps});
state.api.dockedAt=()=>CAPITAL_BERTH;
assert.equal(facility.relocate('kharuun-orbit'),true);
assert.equal(capitalLocation(state),'kharuun-orbit');assert.equal(caps[CAPITAL_BERTH],undefined);
assert.equal(remoteCaps[CAPITAL_BERTH],facility.berth.cap);assert.equal(facility.chart('kharuun-orbit').id,CAPITAL_BERTH);
G.zone='kharuun-orbit';state.zone='kharuun-orbit';
const kp=facility.berth.pl.pads[0];assert.equal(groundAt(kp.x,kp.y+2,kp.z),kp.y);
const moved=upgrade(JSON.parse(JSON.stringify(stow({...state,places:undefined,handles:undefined,api:undefined,last:CAPITAL_BERTH,lastZone:'kharuun-orbit'}))),VEH);
assert.equal(capitalLocation(moved),'kharuun-orbit');
assert.equal(facility.relocate('space'),true);assert.equal(capitalLocation(state),'space');assert.equal(remoteCaps[CAPITAL_BERTH],undefined);
assert.equal(groundAt(kp.x,kp.y+2,kp.z),-Infinity);
facility.clear();
// Two additional original corvettes, persistent inactive locations and one
// actual mounted hull at a time; yard purchases and deployment are atomic.
G.zone='space';state.zone='space';state.api.dockedAt=()=>yard.id;state.credits=500000;
assert.equal(facility.purchase('wayfarer',yard).ok,true);assert.equal(state.credits,325000);
assert.equal(activeCapital(state),'wayfarer');assert.ok(Object.hasOwn(state.flags.capitalFleet.owned,'sentinel'));
const way=facility.berth;assert.ok(way.cap.name.startsWith('Wayfarer'));
const inspectCorvette=({cap,pl},label)=>{
  const p=cap.pos;
  for(let z=-80;z<=48;z+=2){assert.equal(groundAt(p.x,p.y+2,p.z+z),p.y,label+' deck '+z);assert.ok(!solid(p.x,p.y+1.2,p.z+z,.45,.8).some(b=>!b.foot),label+' clear axial walk '+z);}
  for(const key of ['briefCapitalHangar','briefCapitalNav','briefCapitalBunk']){const s=pl.spots[key];assert.equal(groundAt(s.x,s.y+2,s.z),s.y);assert.ok(!solid(s.x,s.y+1.2,s.z,.45,.8).some(b=>!b.foot));}
  let bytes=0,meshes=0;const seen=new Set();
  cap.group.traverse(o=>{if(!o.geometry)return;meshes++;for(const a of Object.values(o.geometry.attributes))if(!seen.has(a.array.buffer)){seen.add(a.array.buffer);bytes+=a.array.buffer.byteLength;}});
  assert.ok(meshes<=5&&bytes<8*1024*1024,label+' bounded geometry');
  console.log(label+' geometry '+meshes+' meshes / '+bytes+' attribute bytes');
};
inspectCorvette(way,'Wayfarer');
assert.equal(facility.deploy('sentinel',yard),true);assert.equal(activeCapital(state),'sentinel');assert.equal(way.cap.group.parent,null);
assert.equal(state.credits,325000);assert.equal(state.places.length,1);assert.equal(state.handles.length,5);
state.api.dockedAt=()=>CAPITAL_BERTH;assert.equal(facility.relocate('kharuun-orbit'),true);
G.zone='kharuun-orbit';state.zone='kharuun-orbit';const ky={id:'copper-ledger',zone:'kharuun-orbit'};
state.api.dockedAt=()=>ky.id;
assert.equal(facility.purchase('bastion',ky).ok,true);assert.equal(state.credits,130000);
assert.equal(activeCapital(state),'bastion');assert.equal(capitalStoredLocation(state,'sentinel'),'kharuun-orbit');
assert.equal(capitalStoredLocation(state,'wayfarer'),'space');assert.equal(facility.deploy('wayfarer',ky),false,'cannot teleport a stored remote hull');
const bastion=facility.berth;assert.ok(bastion.cap.name.startsWith('Bastion'));assert.notEqual(bastion.cap.r,way.cap.r);
inspectCorvette(bastion,'Bastion');
assert.equal(facility.deploy('sentinel',ky),true);assert.equal(bastion.cap.group.parent,null);
assert.equal(activeCapital(state),'sentinel');assert.equal(capitalStoredLocation(state,'bastion'),'kharuun-orbit');
assert.equal(state.credits,130000);assert.equal(state.places.length,1);assert.equal(state.handles.length,5);
assert.equal(cleanCapitalFleet(JSON.parse(JSON.stringify(state.flags.capitalFleet))).owned.bastion.zone,'kharuun-orbit');
const extraCaps={};for(const zone of CAPITAL_ZONES.filter(z=>!['space','kharuun-orbit'].includes(z))){
  const local=extraCaps[zone]={};registerOrbit({zone,capitals:()=>local});
}
// Every directed voyage mounts one actual authored model and scoped provider;
// the real bridge user-input fixture independently addresses registered planets.
state.api.dockedAt=()=>CAPITAL_BERTH;
let voyages=0;
for(const origin of CAPITAL_ZONES){
  if(capitalLocation(state)!==origin){assert.ok(facility.relocate(origin));state.zone=G.zone=origin;}
  for(const destination of CAPITAL_ZONES.filter(z=>z!==origin)){
    assert.ok(facility.relocate(destination),origin+' → '+destination);
    state.zone=G.zone=destination;voyages++;
    assert.equal(capitalLocation(state),destination);assert.equal(state.places.length,1);assert.equal(state.handles.length,5);
    const p=facility.berth.pl.pads[0];assert.equal(groundAt(p.x,p.y+2,p.z),p.y);
    if(destination!=='space')assert.equal(facility.chart(destination).id,CAPITAL_BERTH);
    assert.ok(facility.relocate(origin));state.zone=G.zone=origin;
  }
}
assert.equal(voyages,20);assert.equal(state.credits,130000);assert.equal(activeCapital(state),'sentinel');
// Future authored facilities occupying a private approach fail safely,
// preserving the previous berth and never charging or losing ownership.
const occupied=facility.berth.cap.pos.clone();
assert.ok(facility.relocate('space'));state.zone=G.zone='space';
extraCaps['habes-orbit'].testOverlap={pos:occupied,r:200};
assert.equal(facility.relocate('habes-orbit'),false);
assert.equal(capitalLocation(state),'space');assert.equal(state.places.length,1);assert.equal(activeCapital(state),'sentinel');
delete extraCaps['habes-orbit'].testOverlap;
facility.clear();
// Mount failure after payment must restore the exact pre-purchase ledger.
const bad={credits:200000,flags:{keep:true},places:[],handles:[],zone:'space',mode:'foot',api:{dockedAt:()=>yard.id}};
const isolatedCaps={},isolatedDefs={};
const blocked=createCapitalFacility({caps:isolatedCaps,definitions:isolatedDefs,state:bad,root:{add(){throw Error('mount blocked');}}});
assert.equal(blocked.purchase('sentinel',yard).ok,false);assert.equal(bad.credits,200000);
assert.deepEqual(bad.flags,{keep:true});assert.deepEqual(isolatedCaps,{});assert.deepEqual(isolatedDefs,{});
assert.equal(blocked.berth,null);assert.equal(bad.places.length,0);assert.equal(bad.handles.length,0);
console.log('PASS: 66 design profiles; 50 exact offensive IDs across five worlds and five lower tiers, one purchased/deployed berth, exact scoped Format-2 state, real orbital berth, chart/dock/collision and bounded remount/disposal.');

// Native actual changing of a strategic berth keeps one mounted owned hull, the
// original command graph and both owned identities. The ordinary browser fixture
// separately verifies walking, parked shuttle motion, fades and arrival controls.
{
  const C=await import('../js/capital-command.js'),carrier='sovereign-carrier';
  facility.clear();state.zone=G.zone='space';state.mode='foot';state.player={alive:true};
  state.flags={capitalFleet:{owned:{[carrier]:{owned:true},sentinel:{owned:true}},active:carrier},met:{intro:true}};
  state.api.dockedAt=()=>CAPITAL_BERTH;
  assert.ok(facility.sync('space'));
  assert.ok(C.assignEscort(state,'sentinel',carrier).ok);
  const held=JSON.stringify(C.capitalCommand(state).links),credits=state.credits,first=facility.berth;
  assert.ok(C.strategicBoardingOffer(state,'sentinel').ok);
  assert.equal(facility.transfer('sentinel',{...first.pl}),false,'stale fabricated berth cannot initiate transfer');
  const priorFlags=JSON.stringify(state.flags);
  caps['strategic-blocked-transfer']={pos:first.cap.pos.clone(),r:10,alive:true};
  assert.equal(facility.transfer('sentinel',first.pl),false,'unavailable strategic berth must deny before retiring live hull');
  assert.equal(facility.berth,first);assert.equal(caps[CAPITAL_BERTH],first.cap);assert.equal(JSON.stringify(state.flags),priorFlags);assert.equal(state.places.length,1);
  delete caps['strategic-blocked-transfer'];
  assert.ok(facility.transfer('sentinel',first.pl));
  assert.equal(activeCapital(state),'sentinel');assert.equal(first.cap.group.parent,null);
  const second=facility.berth;assert.equal(state.places.length,1);assert.ok(C.strategicBoardingOffer(state,carrier).ok);
  assert.ok(facility.transfer(carrier,second.pl));
  assert.equal(activeCapital(state),carrier);assert.equal(second.cap.group.parent,null);assert.equal(state.places.length,1);
  assert.equal(JSON.stringify(C.capitalCommand(state).links),held);assert.equal(state.credits,credits);
  assert.ok(facility.relocate('kharuun-orbit'));
  state.zone=G.zone='kharuun-orbit';
  assert.equal(capitalStoredLocation(state,'sentinel'),'kharuun-orbit');
  assert.ok(C.strategicBoardingOffer(state,'sentinel').ok);
  assert.equal(JSON.stringify(C.capitalCommand(state).links),held);
  const occupied=V3(...facility.anchor('habes-orbit')).add(V3(2500,0,0));
  extraCaps['habes-orbit'].strategicOverlap={pos:occupied,r:100};
  const before=JSON.stringify(state.flags);
  assert.equal(facility.relocate('habes-orbit'),false,'oversized native hull cannot enter a reserved approach that fits only ordinary capitals');
  assert.equal(JSON.stringify(state.flags),before,'failed strategic berth reserve restores held transport and ownership');
  assert.equal(facility.berth.pl.zone,'kharuun-orbit');
  delete extraCaps['habes-orbit'].strategicOverlap;
  facility.clear();
}
console.log('PASS real strategic capital berth switching, stale mount denial, linked command preservation and five-world transport source contract');
