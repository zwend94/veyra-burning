import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(_t,k)=>k===Symbol.toPrimitive?()=>'' : any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{fetch:async url=>new Response(await readFile(url)),document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {G,V3,THREE}=await import('../js/core.js');
const {ZONE,ORBIT,STATION}=await import('../js/chandra-data.js');
const {RESEARCH,PARALLAX_CHANDLERY,mountCivicModels,civicFixtures}=await import('../js/chandra-orbit-civic.js');
const {surfaceFor,orbitFor,savedPlace}=await import('../js/universe.js');
const {solid,groundAt,moveBody,addProvider}=await import('../js/world.js');
const {dockDecision}=await import('../js/orbit-facilities.js');
const {linkNodes}=await import('../js/crowd.js');
const {rpgLoad,rpgSave,itemCount}=await import('../js/rpg.js');
const {VEH}=await import('../js/ships.js');
const {merchant}=await import('../js/merchants.js');
const {listing,buy}=await import('../js/commerce.js');
const {ui}=await import('../js/ui.js');
const {createSaves}=await import('../js/saves.js');
await import('../js/chandra.js');
const orbit=orbitFor(ORBIT),planet=surfaceFor(ZONE),handles=new Set();
let player,docked,shop;
ui.toast=noop;ui.banner=noop;
G.api={interact(o){const h={...o,remove(){handles.delete(h)}};handles.add(h);return h;},playerPos:()=>player,save:noop,shop:id=>shop=id,radio:noop,removeEnts:noop,dockedAt:()=>docked};
G.zone=ORBIT;G.mode='foot';G.player={alive:true};G.flags={untouched:true};G.credits=0;rpgLoad({});
orbit.init({linkNodes});orbit.init({linkNodes});
const places=[STATION,RESEARCH].map(id=>savedPlace(G.places,id,ORBIT));
assert.ok(places.every(Boolean));assert.equal(G.places.filter(p=>p.zone===ORBIT).length,3);
for(const p of places){
  assert.ok(dockDecision(p,{zone:ORBIT}).ok);
  const chart=orbit.chart().places.find(q=>q.id===p.id);assert.ok(chart.arrival.distanceTo(planet.center)>planet.entryRadius);
  assert.ok(p.links.filter(l=>l.length).length>12);
  const body={p:p.spots.spawn.clone(),v:V3(),w:.35,h:1.72,ground:true};
  const walk=(x,z)=>{x+=p.cap.pos.x;z+=p.cap.pos.z;for(let i=0;i<1000;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.2)return;body.v.set(dx/d*3,-.2,dz/d*3);moveBody(body,Math.min(.3,d/3));}assert.fail('blocked walk at '+p.id+' to '+x+','+z);};
  for(const q of [[0,48],[0,5],[0,-5],[0,-43],[0,-60],[0,-76]])walk(...q);
  assert.equal(groundAt(body.p.x,body.p.y+1,body.p.z),p.y);
  assert.equal(solid(body.p.x,body.p.y+1,body.p.z,.35,.7).length,0);
}
orbit.load();
for(const p of places){
  let triangles=0,draws=0;p.cap.group.traverse(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
  assert.ok(draws>0,'the hull streams in with its orbit');
  assert.ok(triangles<120000&&draws<25); // existing dock acceptance, unchanged
}
const marker=(label)=>[...handles].find(h=>h.label===label);
const desk=marker('Compare Commonwater orbital survey');assert.ok(desk);
player=desk.pos.clone();docked=STATION;desk.f();assert.equal(G.credits,0);
docked=RESEARCH;desk.f();desk.f();assert.equal(G.credits,160);assert.equal(G.flags.untouched,true);
const mem=new Map(),disk=createSaves({ls:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)},ships:{kestrel:1}});
assert.ok(disk.write(1,{v:2,story:4,last:RESEARCH,lastZone:ORBIT,credits:G.credits,flags:G.flags}));
const recovered=disk.read(1);assert.equal(recovered.last,RESEARCH);assert.equal(recovered.lastZone,ORBIT);G.flags=recovered.flags;desk.f();assert.equal(G.credits,160);

// Parallax's existing registered shop/lease moves into an actual clear bay
// corner; no other station, service, landing pad, or corridor is relocated.
const p=places[0],P=p.cap.pos,shopId='chandra-parallax-store';
const markets=[...handles].filter(h=>h.label==='Browse Parallax Chandlery');
assert.equal(markets.length,1);
const market=markets[0],m=merchant(shopId);
assert.deepEqual(m.spot,market.pos.toArray(),'registered map/service point is the live handle');
assert.deepEqual(market.pos.toArray(),[P.x+PARALLAX_CHANDLERY.service[0],p.y,P.z+PARALLAX_CHANDLERY.service[2]]);
const counters=p.cap.fixtures.filter(f=>f.id==='zenith-retail-counter');
assert.equal(counters.length,1);
assert.deepEqual(counters[0].at,PARALLAX_CHANDLERY.fixture);
assert.ok(!places[1].cap.fixtures.some(f=>f.id==='zenith-retail-counter'),'research dock unchanged');
const close=(a,b)=>Math.abs(a-b)<1e-5;
const exactBox=(b,x,z)=>close(b.x0,P.x+x-4.5)&&close(b.x1,P.x+x+4.5)&&close(b.y0,p.y)&&close(b.y1,p.y+4)&&close(b.z0,P.z+z-2)&&close(b.z1,P.z+z+1.1);
assert.equal(p.boxes.filter(b=>exactBox(b,-14,12)).length,1,'one matching native solid counter');
assert.equal(p.boxes.filter(b=>exactBox(b,8,-49.8)).length,0,'old fixture collision removed');
let samples=0;
for(let x=-18.5;x<=-9.5+.001;x+=.5)for(let z=10;z<=13.1+.001;z+=.5){
  samples++;
  assert.equal(groundAt(P.x+x,p.y+1,P.z+z),p.y);
  const solids=solid(P.x+x,p.y+2,P.z+z,.31,1.99);
  assert.ok(solids.some(b=>exactBox(b,-14,12)));
  assert.ok(!solids.some(b=>b.y1>p.y+.03&&!exactBox(b,-14,12)),'counter footprint does not overlap other deck fixtures');
}
assert.equal(samples,133);
const pad=p.pads[0],D=VEH.kestrel,R=D.r*.5+1.4;
assert.deepEqual(p.pads.map(q=>[q.x-P.x,q.y-p.y,q.z-P.z]),[[0,0,40],[-24,0,35],[24,0,35]]);
// Canonical yaw=0 first ordinary leave() offset and parked setBox envelope.
// Native moveBody follows deck collision at the unboosted 5 m/s pace.
const firstExit=V3(pad.x-R,groundAt(pad.x-R,pad.y+D.rest+1,pad.z)+.05,pad.z);
assert.ok(Math.abs(firstExit.y-pad.y)<.1);
assert.equal(solid(firstExit.x,firstExit.y+1.3,firstExit.z,.4,.8).filter(k=>!k.foot).length,0);
const half=D.half??[D.r*.27,D.r*.7],parked={x0:pad.x-half[0],x1:pad.x+half[0],y0:pad.y,y1:pad.y+D.rest+.5,z0:pad.z-half[1],z1:pad.z+half[1]};
const removeParked=addProvider(ORBIT,(x,z,r,out)=>{if(parked.x1>x-r&&parked.x0<x+r&&parked.z1>z-r&&parked.z0<z+r)out.push(parked)});
const walkRoute=(start,waypoints,stopRadius=0)=>{
  const body={p:start.clone(),v:V3(),w:.35,h:1.72,ground:true};
  let distance=0,time=0;
  for(let k=0;k<waypoints.length;k++){
    const [x,z]=waypoints[k],target=V3(P.x+x,p.y,P.z+z),r=k===waypoints.length-1?stopRadius:0;
    for(let i=0;i<5000;i++){
      const dx=target.x-body.p.x,dz=target.z-body.p.z,rem=Math.hypot(dx,dz);
      if(rem<Math.max(.15,r))break;
      const dt=Math.min(.05,rem/5),before=body.p.clone();
      body.v.set(dx/rem*5,-.2,dz/rem*5);moveBody(body,dt);
      time+=dt;distance+=Math.hypot(body.p.x-before.x,body.p.z-before.z);
      assert.ok(Math.abs(body.p.y-p.y)<.6,'native walk stays on the deck');
      if(i===4999)assert.fail('blocked native route '+[x,z]);
    }
  }
  return {body,distance,time};
};
const arrived=walkRoute(firstExit,[[-14,18]],3);
assert.ok(arrived.distance<25&&arrived.time<5,'compact first service route');
player=arrived.body.p.clone().add(V3(0,1.1,0));docked=STATION;
market.f();assert.equal(shop,shopId);
G.credits=2000;
const offer=listing(shop).find(q=>q.id==='repair_kit');
assert.ok(offer?.ok);
const initialCount=itemCount('repair_kit'),credits=G.credits,receiptPrior=G.flags.merch?.[shopId]?.got?.[offer.key]??0;
const purchase=buy(shop,offer.key,1);
assert.ok(purchase.ok);assert.equal(G.credits,credits-purchase.total);assert.equal(itemCount('repair_kit'),initialCount+1);
assert.equal(G.flags.merch[shopId].got[offer.key],receiptPrior+1);
assert.ok(disk.write(2,{v:2,story:4,last:STATION,lastZone:ORBIT,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave()}}));
const purchaseSave=disk.read(2);
G.flags=purchaseSave.flags;G.credits=purchaseSave.credits;rpgLoad(purchaseSave.rpgx.rpg);
assert.equal(G.credits,credits-purchase.total);
assert.equal(itemCount('repair_kit'),initialCount+1);
assert.equal(G.flags.merch[shopId].got[offer.key],receiptPrior+1);
assert.equal(purchaseSave.last,STATION);assert.equal(purchaseSave.lastZone,ORBIT);
const returned=walkRoute(arrived.body.p,[[firstExit.x-P.x,firstExit.z-P.z]]);
assert.ok(returned.distance<25&&returned.time<5&&returned.body.p.distanceTo(firstExit)<.2,'normal walk back to the parked ship');
const former=walkRoute(firstExit,[[0,-3],[0,-46],[0,-59],[8,-60]],3);
assert.ok(former.distance>100&&arrived.distance<former.distance*.25,'old rear route remains clear; first service is at least 75% closer');
const manifest=marker('Parallax public manifest desk');
const gallery=marker('Read the civic gallery register');
assert.deepEqual(manifest.pos.toArray(),[P.x-6,p.y,P.z-62]);
assert.deepEqual(gallery.pos.toArray(),[P.x,p.y,P.z-76]);
console.log(`Parallax native first-service route: rear ${former.distance.toFixed(1)}m/${former.time.toFixed(1)}s, arrival corner ${arrived.distance.toFixed(1)}m/${arrived.time.toFixed(1)}s; return ${returned.distance.toFixed(1)}m/${returned.time.toFixed(1)}s; ${samples} solid footprint samples`);
removeParked();

// The active peaceful Transit Witness objective must satisfy both actual
// map marker zone filtering and HUD job title fields at each live stage.
const {operationStage}=await import('../js/orbital-ledger.js');
const transitStage=()=>operationStage(G.flags,ORBIT,'transit-witness');
const transit=marker('Read transit witness'),witnessCard=()=>orbit.chart().places.find(q=>q.id==='chandra-witness'),relay=marker('Check the independent relay'),relayCard=()=>orbit.chart().places.find(q=>q.id==='chandra-relay');
const chartWitness=witnessCard();assert.ok(transit&&chartWitness&&transit.pos.equals(chartWitness.p)&&transit.r===90);
assert.ok(relay&&relay.pos.equals(relayCard().p)&&relay.r===90);
assert.ok(witnessCard().blurb.includes('Accept the manifest at Parallax Station first.'));
assert.equal(transit.zone,'');assert.equal(relay.zone,'');
G.mode='fly';G.player.pos=player=transit.pos.clone();G.veh={zone:ORBIT,D:{space:true},pos:transit.pos.clone(),vel:V3()};orbit.update(0);
assert.equal(transit.zone,'','unaccepted witness prompt must not claim an unavailable action');assert.equal(relay.zone,ORBIT);
transit.f();assert.equal(transitStage(),0);
const objective=(pos,label)=>{
 const m=orbit.operations.marker();
 assert.ok(m);assert.equal(m.zone,ORBIT);assert.equal(m.kind,'job');assert.equal(m.title,'Transit Witness');assert.equal(m.label,label);assert.ok(m.pos.equals(pos));
 assert.equal([m].filter(q=>q.zone===G.zone).length,1,'same zone filter as actual map');
 assert.equal([m].filter(q=>q.zone==='space').length,0,'no cross-orbit marker');
 assert.deepEqual({title:m.title,text:m.label},{title:'Transit Witness',text:label},'same job fields as actual HUD');
};
const {journalSave,journalLoad}=await import('../js/journal.js');
const writeTransit=()=>assert.ok(disk.write(3,{v:2,story:4,last:STATION,lastZone:ORBIT,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}}));
let actionSaves=0;G.api.save=()=>{actionSaves++;writeTransit();};
const reopenTransit=()=>{const record=disk.read(3);G.flags=record.flags;G.credits=record.credits;rpgLoad(record.rpgx.rpg);journalLoad(record.rpgx.journal);};
const transitSave=()=>{writeTransit();reopenTransit();};
G.mode='foot';docked=STATION;player=manifest.pos.clone();assert.equal(transitStage(),0);assert.equal(orbit.operations.marker(),null);
const fundsBefore=G.credits;
manifest.f();assert.equal(transitStage(),1);objective(transit.pos,'Transit witness');
assert.equal(actionSaves,1);assert.equal(disk.read(3).flags.orbitalOps[ORBIT]['transit-witness'],1);assert.ok(witnessCard().blurb.includes('within 90 m at 48 m/s or less'));
transitSave();assert.equal(transitStage(),1);objective(transit.pos,'Transit witness');
// The urgent next race gate takes priority only while an actual Regatta
// is active. Native ring fixture supplies gate progress (no browser flight).
const {KITE,KITE_SPOT,COURSES,cleanKite}=await import('../js/chandra-kite-harbour.js');
let raceDialog,ring,removed=0;ui.choose=q=>raceDialog=q;
G.api.ringSet=pts=>(ring={pts,next:0,done:false,remove(){removed++;}});
const skipper=marker('Talk to Ondine Farrow');assert.ok(skipper);
const talkSkipper=()=>{G.mode='foot';docked=KITE.id;G.player.pos=player=KITE_SPOT.master.clone();skipper.f();};
const startRace=()=>{talkSkipper();raceDialog.opts.find(q=>q.t.startsWith('Race ')).f();assert.ok(ring);};
const gateMarker=i=>{
 const m=orbit.operations.marker();assert.equal(m.zone,ORBIT);assert.equal(m.kind,'job');assert.equal(m.title,'The Regatta');assert.ok(m.pos.equals(COURSES[0].gates[i]));assert.ok(m.label.startsWith(`Gate ${i+1} of ${COURSES[0].gates.length}`));
 assert.equal([m].filter(q=>q.zone===G.zone).length,1);
 assert.equal(transitStage(),1);
};
startRace();gateMarker(0);
G.mode='fly';ring.next=1;orbit.update(.5);gateMarker(1);
talkSkipper();raceDialog.opts.find(q=>q.t==='Withdraw from the race').f();
assert.equal(removed,1);assert.equal(cleanKite(G.flags.chandraKite).won,0);assert.equal(G.credits,fundsBefore);objective(transit.pos,'Transit witness');
startRace();gateMarker(0);
G.mode='fly';ring.next=1;orbit.update(.5);gateMarker(1);
ring.next=ring.pts.length;ring.done=true;orbit.update(.5);
assert.equal(removed,2);assert.equal(cleanKite(G.flags.chandraKite).won,1);assert.equal(G.credits,fundsBefore+COURSES[0].pay);
objective(transit.pos,'Transit witness');
transitSave();objective(transit.pos,'Transit witness');assert.equal(cleanKite(G.flags.chandraKite).won,1);
const transitRewardBase=G.credits;G.player.pos=player=manifest.pos.clone();
console.log('Active Regatta gate priority: actual dialogue start, native fixture gate progress, withdrawal and finish restore the original Transit Witness objective; race receipt and transit stage persisted');
G.mode='fly';G.veh={zone:ORBIT,D:{space:true},pos:transit.pos.clone(),vel:V3(60,0,0)};orbit.update(0);assert.equal(transit.zone,ORBIT);
const preScan=JSON.parse(JSON.stringify(G.flags)),beforeScan=actionSaves;
transit.f();assert.equal(transitStage(),1);objective(transit.pos,'Transit witness');assert.equal(actionSaves,beforeScan);
G.veh.vel.set(48,0,0);G.veh.pos.x+=85;transit.f();assert.equal(transitStage(),3);objective(manifest.pos,'Parallax manifest desk');
assert.equal(transit.zone,'');assert.equal(actionSaves,beforeScan+1);assert.equal(disk.read(3).flags.orbitalOps[ORBIT]['transit-witness'],3);reopenTransit();
assert.ok(witnessCard().blurb.includes('Return to the Parallax public manifest desk.'));
// A valid saved intermediate stage already secured the witness; no reset,
// no duplicated payout, and the same native scan recovers it after reopen.
G.flags=preScan;G.flags.orbitalOps[ORBIT]['transit-witness']=2;transitSave();assert.equal(transitStage(),2);
orbit.update(0);assert.equal(transit.zone,ORBIT);objective(transit.pos,'Transit witness');
const beforeLegacy=actionSaves;transit.f();assert.equal(transitStage(),3);assert.equal(actionSaves,beforeLegacy+1);reopenTransit();assert.equal(transitStage(),3);objective(manifest.pos,'Parallax manifest desk');
G.mode='foot';docked=STATION;player=manifest.pos.clone();manifest.f();manifest.f();
assert.equal(transitStage(),4);assert.equal(G.credits,transitRewardBase+410);assert.equal(orbit.operations.marker(),null);
transitSave();assert.equal(transitStage(),4);assert.equal(orbit.operations.marker(),null);manifest.f();assert.equal(G.credits,transitRewardBase+410);
assert.equal(G.flags.untouched,true);assert.ok(witnessCard().blurb.includes('No additional reward'));assert.equal(transit.zone,'');
// Independent relay's actual callback and chart agree before and after discovery.
G.mode='fly';G.veh.pos.copy(relay.pos);G.veh.vel.set(0,0,0);orbit.update(0);assert.equal(relay.zone,ORBIT);
const relayXp=G.rpg.xp,relaySave=actionSaves;
G.veh.vel.x=49;relay.f();assert.equal(actionSaves,relaySave);G.veh.vel.x=0;relay.f();relay.f();
assert.equal(actionSaves,relaySave+1);assert.equal(relay.zone,'');assert.equal(operationStage(G.flags,ORBIT,'parallax-relay'),4);reopenTransit();assert.equal(G.rpg.xp,relayXp+40);assert.ok(relayCard().blurb.includes('no additional reward'));
assert.ok(journalSave().log.some(q=>q.text.includes('Relay registry records ordinary passenger traffic.')));
console.log('Parallax Transit Witness actual callbacks: active map/HUD marker at accept and return, save roundtrips, once-only reward and settled marker clearance');

// PT019: one existing passive Parallax liaison flight should be observable
// from the previously measured representative fixed 750 m approach. Actual
// mounted controller, hull, AI movement, solids and native teardown, no new actor.
{
  const {spawnShips:nativeSpawn,removeEnts:nativeRemove,updateCombat:nativeTick}=await import('../js/combat.js');
  const oldEnts=G.ents,oldSpawn=G.api.spawnShips,oldRemove=G.api.removeEnts,oldSlow=G.slow,oldMode=G.mode,oldPos=G.player.pos.clone();
  const funds=G.credits,originalFlags=JSON.stringify(G.flags),originalSaves=actionSaves;
  G.ents=[];G.api.spawnShips=(...a)=>nativeSpawn(...a).map(e=>(e.mission=true,e));G.api.removeEnts=nativeRemove;G.slow=1;G.mode='foot';
  const camera=new THREE.PerspectiveCamera(64.04,960/540,.1,40000),eye=P.clone().add(V3(.8,.34,1).normalize().multiplyScalar(750));
  camera.position.copy(eye);camera.lookAt(P);camera.updateMatrixWorld(true);
  const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)),civ=()=>G.ents.filter(e=>e.kind==='ship'&&e.faction==='civil'&&e.alive);
  G.player.pos.copy(eye);orbit.ambient(eye,civ());const liaison=civ().find(e=>e.name==='Liaison shuttle');
  assert.ok(liaison&&liaison.type==='shuttle'&&liaison.passive&&!liaison.mission&&liaison.group.parent);
  const start=liaison.pos.clone(),dest=liaison.dest.clone();assert.deepEqual(start.clone().sub(P).toArray(),[700,210,250]);assert.deepEqual(dest.clone().sub(P).toArray(),[-1100,210,250]);
  const R=liaison.r,near=R+20,entry=p.mouth.clone(),approach=orbit.chart().places.find(q=>q.id===STATION).arrival;
  let sampleCount=0,minHull=Infinity,minApproach=Infinity;
  for(let j=0;j<=180;j++){
    const pt=start.clone().lerp(dest,j/180);sampleCount++;
    assert.equal(solid(pt.x,pt.y,pt.z,near,near).length,0,'surveyed liaison corridor clear of authored station solids');
    minHull=Math.min(minHull,pt.distanceTo(P));
    const axis=approach.clone().sub(entry),t=THREE.MathUtils.clamp(pt.clone().sub(entry).dot(axis)/axis.lengthSq(),0,1);
    minApproach=Math.min(minApproach,pt.distanceTo(entry.clone().addScaledVector(axis,t)));
  }
  assert.ok(minHull>p.cap.r+R+20&&minApproach>VEH.kestrel.r+R+100,'physically separated station and published ordinary dock approach');
  let peak=1;const seen=[];
  for(let j=1;j<=140;j++){
    nativeTick(.1);
    if(j%30===0)orbit.ambient(eye,civ());
    peak=Math.max(peak,civ().length);if(j%10===0&&fr.containsPoint(liaison.pos))seen.push(j/10);
    assert.ok(solid(liaison.pos.x,liaison.pos.y,liaison.pos.z,near,near).length===0,'actual AI route remains physically clear');
  }
  assert.equal(peak,4);assert.equal(civ().length,4);assert.ok(seen.length&&seen.includes(14),'same 14-second measured approach sees liaison center');
  assert.deepEqual(civ().map(e=>e.name),['Liaison shuttle','Ceramic freighter','Passenger shuttle','Embassy stores']);
  const rolePositions=civ().filter(e=>e!==liaison).map(e=>[e.name,e.dest.clone().sub(P).toArray()]);
  assert.deepEqual(rolePositions,[['Ceramic freighter',[-2400,560,950]],['Passenger shuttle',[2400,660,950]],['Embassy stores',[-2400,760,950]]]);
  let t=14;while(!liaison.arrived&&t<150){nativeTick(.1);t+=.1;assert.equal(solid(liaison.pos.x,liaison.pos.y,liaison.pos.z,near,near).length,0);}
  assert.ok(liaison.arrived&&liaison.pos.distanceTo(dest)<80,'native existing controller reaches the public liaison transit end');
  // Same shared ambient arrival removal contract; no replacement authority.
  nativeRemove(civ().filter(e=>e.arrived&&!e.mission));orbit.ambient(eye,civ());
  assert.ok(!liaison.alive&&!liaison.group.parent&&civ().length<=4&&civ().some(e=>e.name==='Liaison shuttle'&&e!==liaison));
  orbit.refresh();assert.equal(civ().length,0,'refresh releases local native flights');orbit.unload();assert.equal(G.ents.length,0);orbit.load();
  G.ents=oldEnts;G.api.spawnShips=oldSpawn;G.api.removeEnts=oldRemove;G.slow=oldSlow;G.mode=oldMode;G.player.pos.copy(oldPos);
  assert.equal(G.credits,funds);assert.equal(actionSaves,originalSaves);assert.equal(JSON.stringify(G.flags),originalFlags);
  console.log('Parallax native liaison approach',JSON.stringify({sampleCount,minHull,minApproach,seen,peak,arrivalSeconds:t}));
}

// Actual async GLBs mount, and every lease is disposed on zone unload.
for(let i=0;i<200;i++){
  const ready=places.every(p=>{const models=p.cap.group.children.find(o=>o.name==='chandra-civic-models');return models?.children.filter(c=>!c.visible).length===p.cap.fixtures.length;});
  if(ready)break;
  await new Promise(r=>setTimeout(r,15));
}
for(const p of places){const models=p.cap.group.children.find(o=>o.name==='chandra-civic-models');assert.equal(models.children.filter(c=>!c.visible).length,p.cap.fixtures.length);}
orbit.unload();assert.equal(handles.size,0);
// Retired callbacks cannot mutate live progression or open services after
// disposal even at their former physical coordinates in the same orbit.
const completedFlags=G.flags,completedCredits=G.credits,completedSaves=actionSaves;
G.flags=JSON.parse(JSON.stringify(completedFlags));G.flags.orbitalOps[ORBIT]['transit-witness']=1;assert.equal(orbit.operations.marker(),null,'unmounted orbit has no active local objective');
G.mode='fly';G.veh.pos.copy(transit.pos);G.veh.vel.set(0,0,0);transit.f();assert.equal(transitStage(),1,'retired witness cannot advance');
G.mode='foot';docked=STATION;player=market.pos.clone();shop=null;market.f();assert.equal(shop,null,'retired public counter cannot open');
assert.equal(G.credits,completedCredits);assert.equal(actionSaves,completedSaves);G.flags=completedFlags;
assert.ok(places.every(p=>!p.cap.group.children.some(o=>o.name==='chandra-civic-models')));
// All supported quality settings still acquire the same existing regional
// counter family at the new local position, with independently released leases.
const oldQuality=G.quality;
for(const q of [0,1,2]){
  G.quality=q;
  const tierParent=new THREE.Group(), mounted=mountCivicModels(tierParent,[counters[0]]);
  assert.deepEqual(await mounted.ready,[true]);
  const visible=mounted.holder.children.filter(c=>c.visible);
  assert.equal(visible.length,1);
  assert.deepEqual(visible[0].position.toArray(),[-14,-49,12]);
  mounted.dispose();assert.equal(tierParent.children.length,0);
}
G.quality=oldQuality;
const parent=new THREE.Group();
const fail=mountCivicModels(parent,civicFixtures.slice(0,1),async()=>{throw Error('offline')});
assert.deepEqual(await fail.ready,[false]);assert.equal(fail.holder.children[0].visible,true);fail.dispose();assert.equal(parent.children.length,0);
let release=0,deliver;
const pending=mountCivicModels(parent,civicFixtures.slice(0,1),()=>new Promise(r=>{deliver=r;}));pending.dispose();
deliver({scene:new THREE.Group(),release(){release++;}});assert.deepEqual(await pending.ready,[false]);assert.equal(release,1);assert.equal(parent.children.length,0);
console.log('ok    Chandra two civic orbital docks, walking, collision, chart, research ledger, save recovery, actual GLB leases, offline fallback and late disposal');
