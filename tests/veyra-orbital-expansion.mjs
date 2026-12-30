import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {imp} from './node-dom.mjs';
const {G,THREE,V3}=await imp('core.js'),{CAPS}=await imp('space.js'),{buildCapital}=await imp('capitals.js');
const {YARD,YARD_ID,YARD_MODELS,RECEPTION_ROWS,FLEET_DETAIL_ROWS,ORBIT_FORMS,buildVeyraFleet,createVeyraExpansion}=await imp('veyra-orbital-expansion.js');
const {makeDockPlace,chartFacility,dockDecision}=await imp('orbit-facilities.js'),{registerOrbit}=await imp('universe.js');
const {merchant}=await imp('merchants.js'),{ui}=await imp('ui.js'),{rpgLoad,rpgSave,itemCount}=await imp('rpg.js');
const {groundAt,solid,moveBody,addProvider}=await imp('world.js'),{VEH}=await imp('ships.js');
const {listing,buy}=await imp('commerce.js'),{createSaves,stow,unstow}=await imp('saves.js'),{CAP,def}=await imp('inventory.js');
const {operationStage,cleanOrbitalOps}=await imp('orbital-ledger.js'),{createAssetLibrary}=await imp('asset-library.js'),{placeAssets,placedBoxes}=await imp('asset-places.js');
assert.equal(CAPS[YARD_ID],YARD);assert.equal(CAPS.meridian.name,'Iron Meridian');
assert.equal(ORBIT_FORMS.filter(r=>['spine','frame','gallery'].includes(r[0])).length,5);
assert.equal(new Set(ORBIT_FORMS.filter(r=>r[1]).map(r=>r[0])).size,3);
assert.equal(ORBIT_FORMS.filter(r=>r[0]==='escort').length,10);assert.equal(ORBIT_FORMS.filter(r=>r[0]==='platform').length,3);
const f=buildVeyraFleet(),s=f.stats();assert.equal(s.forms,18);assert.ok(s.draws<=14&&s.triangles<=25000&&s.bytes<=250000);
const traffic=f.root.children.filter(m=>m.name.startsWith('Crown Ledger')),first=traffic[0].instanceMatrix.array.slice();
f.update(55);assert.notDeepEqual(traffic[0].instanceMatrix.array,first,'living civilian shuttles move');assert.equal(traffic.filter((m,i)=>i%2===0).reduce((n,m)=>n+m.count,0),5);
let released=0;for(const m of f.root.children.filter(q=>q.name.startsWith('Veyra ')))m.geometry.addEventListener('dispose',()=>released++);
const pos=V3(...YARD.p),b=buildCapital(YARD.type),boxes=b.boxes.map(q=>({...q,x0:q.x0+pos.x,x1:q.x1+pos.x,y0:q.y0+pos.y,y1:q.y1+pos.y,z0:q.z0+pos.z,z1:q.z1+pos.z}));
const cap={id:YARD_ID,name:YARD.name,faction:YARD.fac,alive:true,dying:0,pos,boxes,dock:b.dock,r:b.r};
registerOrbit({zone:'space',dockPolicy:(pl,state)=>pl.cap.faction==='dominion'&&!state.flags.gensDead?{ok:false}:{ok:true}});
const pl=makeDockPlace('space',YARD_ID,cap,YARD);assert.equal(pl.pads.length,3);assert.ok(dockDecision(pl,{zone:'space',flags:{}}).ok);assert.ok(chartFacility(YARD_ID,cap,YARD).arrival);
const collides=(a,q)=>a.x0<q.x1&&a.x1>q.x0&&a.y0<q.y1&&a.y1>q.y0&&a.z0<q.z1&&a.z1>q.z0;
const feet=(x,y,z)=>({x0:x-.35,x1:x+.35,y0:y+.25,y1:y+1.8,z0:z-.35,z1:z+.35});
for(const [x,z] of [[8,-59],[-6,-59],[-9,-72]])assert.ok(!boxes.some(b=>collides(b,feet(pos.x+x,pl.y,pos.z+z))),'walkable public counter');
for(let z=35;z>=-73;z--)assert.ok(!boxes.some(b=>collides(b,feet(pos.x,pl.y,pos.z+z))),'clear shared tender walkway');
for(const q of ORBIT_FORMS){const p=V3(...q.slice(2));for(const [id,c] of Object.entries(CAPS)){const r=id==='meridian'?820:id==='patience'?450:id==='zenith'?600:320;assert.ok(p.distanceTo(V3(...c.p))>r+300,q.join(' ')+' avoids established '+id);}}
assert.ok(!f.boxes.some(a=>boxes.some(b=>collides(a,b))),'new fleet clears public dock');
f.dispose();assert.equal(released,10,'exactly ten private class meshes disposed');assert.equal(f.root.children.length,0);
const store=merchant('crown-ledger-supply');assert.equal(store.place,YARD_ID);assert.ok(store.services.includes('repair')&&store.stock.length===5);
const root=new URL('../',import.meta.url),fetcher=async url=>{const b=await readFile(new URL(url.pathname.slice(1),root));return {ok:true,json:async()=>JSON.parse(b.toString()),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};};
const lib=createAssetLibrary({fetcher,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}}),manifest=await lib.listing(),parent=new THREE.Group();
assert.ok([...YARD_MODELS,...FLEET_DETAIL_ROWS].every(q=>manifest.some(m=>m.id===q.id)));
assert.equal(FLEET_DETAIL_ROWS.length,10);
const nearDetail=placeAssets({parent,zone:'space',rows:FLEET_DETAIL_ROWS,acquire:lib.get,manifest:lib.listing});
for(const row of [FLEET_DETAIL_ROWS[0],FLEET_DETAIL_ROWS[4],FLEET_DETAIL_ROWS[8]]){nearDetail.update(.1,V3(row.at[0],row.y,row.at[1]));await nearDetail.ready;assert.ok(nearDetail.mounted>=2&&nearDetail.mounted<=4);assert.ok(lib.usage().bytes<80000);}
nearDetail.update(.1,V3(25000,5000,25000));assert.equal(nearDetail.mounted,0);nearDetail.dispose();assert.equal(lib.usage().bytes,0);
for(const row of YARD_MODELS.filter(q=>q.boxes))for(const a of placedBoxes(row.boxes,[row.at[0],row.y,row.at[1]],row.turn))assert.ok(!boxes.some(b=>collides(a,b)),'beacon clear of dock shell');
Object.assign(G,{zone:'space',mode:'foot',flags:{},ships:[],owned:['kestrel'],credits:2000,mods:[],cargo:{},handles:[],places:[pl],player:{alive:true,pos:V3()},docked:YARD_ID,time:0});
rpgLoad();ui.toast=ui.banner=()=>{};let dialog=null;ui.choose=q=>dialog=q;let opened='',spawns=0;
G.api={save(){},radio(){},dockedAt:()=>G.docked,shop:id=>opened=id,interact(o){const h={...o,remove(){G.handles.splice(G.handles.indexOf(h),1);}};G.handles.push(h);return h;},removeEnts(){},spawnShips(){spawns++;return[];}};
let placed;const dressing={get placed(){return placed;},load(){placed=placeAssets({parent,zone:'space',rows:YARD_MODELS,acquire:lib.get,manifest:lib.listing});},update(dt,eye){placed.update(dt,eye);},unload(){placed.dispose();}};
const nativeProvider=addProvider('space',(x,z,r,out)=>out.push(...boxes));
let providers=0;const exp=createVeyraExpansion({parent:()=>parent,provide:(zone,f)=>{providers++;const drop=addProvider(zone,f);return()=>{providers--;drop();};},dressing});
exp.load();exp.load();assert.equal(providers,1);assert.equal(G.handles.length,5);

// Move through actual tender floor, parked default Kestrel footprint and
// new runtime reception provider. Preserve both public anchors and old desk.
const pad=pl.pads[0],D=VEH.kestrel,R=D.r*.5+1.4,exit=V3(pad.x-R,groundAt(pad.x-R,pad.y+D.rest+1,pad.z)+.05,pad.z);
const half=D.half??[D.r*.27,D.r*.7],parked={x0:pad.x-half[0],x1:pad.x+half[0],y0:pad.y,y1:pad.y+D.rest+.5,z0:pad.z-half[1],z1:pad.z+half[1]},unpark=addProvider('space',(x,z,r,out)=>{if(parked.x1>x-r&&parked.x0<x+r&&parked.z1>z-r&&parked.z0<z+r)out.push(parked);});
const rel=q=>[q.x-pos.x,q.y-pl.y,q.z-pos.z];
const walk=(start,points,radius=0)=>{
 const body={p:start.clone(),v:V3(),w:.35,h:1.72,ground:true};let distance=0,time=0;
 for(let k=0;k<points.length;k++){const [x,z]=points[k],target=V3(pos.x+x,pl.y,pos.z+z),r=k===points.length-1?radius:0;
  for(let i=0;i<5000;i++){const dx=target.x-body.p.x,dz=target.z-body.p.z,rem=Math.hypot(dx,dz);if(rem<Math.max(.15,r))break;
   const dt=Math.min(.05,rem/5),prior=body.p.clone();body.v.set(dx/rem*5,-.2,dz/rem*5);moveBody(body,dt);distance+=Math.hypot(body.p.x-prior.x,body.p.z-prior.z);time+=dt;
   assert.ok(Math.abs(body.p.y-pl.y)<.6&&i<4999,'native Crown Ledger route remains grounded and clear');
  }
 }
 return{body,distance,time};
};
assert.deepEqual(pl.pads.map(rel),[[0,0,40],[-24,0,35],[24,0,35]]);
let reception=parent.children.find(q=>q.name==='Crown Ledger maintenance reception');assert.ok(reception&&reception.children.length===4);
assert.ok(reception.children.every(q=>q.visible),'native fallbacks are visible before leases');
let samples=0;for(const row of RECEPTION_ROWS){
 const [x0,y0,z0,x1,y1,z1]=row.box,x=pos.x+row.x,z=pos.z+row.z;
 const same=q=>q.x0===x+x0&&q.x1===x+x1&&q.y0===pl.y+y0&&q.y1===pl.y+y1&&q.z0===z+z0&&q.z1===z+z1;
 assert.equal(solid(x,pl.y+.4,z,.1,.2).filter(same).length,1,'exactly one native fixture enclosure');
 for(let dx=x0;dx<=x1+.001;dx+=.2)for(let dz=z0;dz<=z1+.001;dz+=.2){
  samples++;assert.equal(groundAt(x+dx,pl.y+.1,z+dz),pl.y);
  assert.ok(!solid(x+dx,pl.y+.65,z+dz,.25,.64).some(q=>q.y1>pl.y+.03&&!same(q)),'existing floor/collision clearance');
 }
}
assert.equal(samples,430);
let shop=G.handles.find(h=>h.label.includes('Chandlery')),talk=G.handles.find(h=>h.label.includes('Meral'));
assert.deepEqual(rel(shop.pos),[-15,0,16]);assert.deepEqual(store.spot,shop.pos.toArray());assert.deepEqual(rel(talk.pos),[-23,0,18]);
assert.equal(G.handles.filter(h=>h.label===shop.label).length,1);assert.equal(G.handles.filter(h=>h.label===talk.label).length,1);
assert.ok(!G.handles.some(h=>h.pos.x===pos.x+8&&h.pos.z===pos.z-59||h.pos.x===pos.x-9&&h.pos.z===pos.z-72),'no stale relocated service handles');
const shopRoute=walk(exit,[[-15,16]],3),talkRoute=walk(exit,[[-23,18]],3),between=walk(shopRoute.body.p,[[-23,18]],3);
const returnShop=walk(shopRoute.body.p,[[rel(exit)[0],rel(exit)[2]]]),returnTalk=walk(talkRoute.body.p,[[rel(exit)[0],rel(exit)[2]]]);
assert.ok(shopRoute.distance<=23.3&&talkRoute.distance<=25.6&&between.distance<=6.3&&returnShop.distance<=23.3&&returnTalk.distance<=25.6);
const rear=walk(exit,[[0,-3],[0,-46],[0,-59],[-6,-59]],3);assert.ok(rear.distance<103);
console.log('Crown Ledger native maintenance cluster',JSON.stringify({shop:[shopRoute.distance,shopRoute.time],steward:[talkRoute.distance,talkRoute.time],between:[between.distance,between.time],returnShop:returnShop.distance,returnTalk:returnTalk.distance,rear:rear.distance,samples}));
assert.ok(!exp.chart().some(r=>r.id==='crown-transit-receipt'));
let desk=G.handles.find(h=>h.label.includes('dispatch'));assert.deepEqual(rel(desk.pos),[-6,0,-59]);G.player.pos.copy(rear.body.p).y+=1.1;desk.f();assert.equal(operationStage(G.flags,'space','crown-transit-receipt'),1);
const r=exp.chart().find(r=>r.id==='crown-transit-receipt');G.mode='fly';G.veh={D:{space:true},zone:'space',pos:r.p.clone(),vel:V3()};G.player.pos.copy(r.p);exp.update(.03,r.p);
assert.equal(operationStage(G.flags,'space','crown-transit-receipt'),2);assert.equal(spawns,0,'peaceful dispatch never creates foes');
const recover=G.handles.find(h=>h.label==='Recover the manifest');assert.ok(recover);recover.f();recover.f();assert.equal(operationStage(G.flags,'space','crown-transit-receipt'),3);
G.mode='foot';G.player.pos.copy(rear.body.p).y+=1.1;desk.f();desk.f();assert.equal(G.credits,2420);assert.equal(operationStage(G.flags,'space','crown-transit-receipt'),4);
assert.equal(cleanOrbitalOps(G.flags.orbitalOps).space['crown-transit-receipt'],4);
// Standing run: UTC rollover must not move an accepted run, stale offers
// cannot replace it, and a new acceptance rotates chart/marker/handle together.
{const {dayKey}=await imp('contracts.js'),{cleanOrbitalRuns,runDay,beginRun}=await imp('orbital-ledger.js'),RUN='crown-transit-receipt-run';
const {journalSave,journalLoad}=await imp('journal.js'),{zoneRoot}=await imp('world.js');
const now=Date.now, DAY=864e5, day=dayKey()+1, offsets=[[820,0,-640],[-820,0,-640],[820,0,640],[-820,0,640]], priorSave=G.api.save;
const memRun=new Map(),disk=createSaves({ls:{getItem:k=>memRun.get(k)??null,setItem:(k,v)=>memRun.set(k,v)},ships:VEH});
let saves=0;
G.api.save=()=>{saves++;assert.ok(disk.write(1,stow({v:2,story:1,ship:'kestrel',last:YARD_ID,lastZone:'space',credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}})));};
const restore=()=>{const saved=unstow(disk.read(1),CAP,e=>def(e?.id)?.kind!=='quest');G.flags=saved.flags;G.credits=saved.credits;rpgLoad(saved.rpgx.rpg);journalLoad(saved.rpgx.journal);};
const expected=d=>V3(4650,2150,350).add(V3(...offsets[d%offsets.length]));
try {
Date.now=()=>day*DAY+1000;
desk.f();const oldSessionOffer=dialog.opts.find(o=>o.t.startsWith('Take today'));assert.ok(oldSessionOffer);
const oldSessionArchive=dialog.opts.find(o=>o.t==='Review survey archive');
assert.ok(disk.write(1,stow({v:2,story:1,ship:'kestrel',last:YARD_ID,lastZone:'space',credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}})));
restore();const afterContinue=dialog,preOfferCredits=G.credits;
oldSessionOffer.f();assert.equal(operationStage(G.flags,'space',RUN),0,'same-place same-day Continue must not allow an obsolete standing offer to start a run');
assert.equal(saves,0);assert.equal(G.credits,preOfferCredits);
oldSessionArchive.f();assert.equal(dialog,afterContinue,'obsolete archive offer cannot reopen UI after Continue');
desk.f();const stale=dialog.opts.find(o=>o.t.startsWith('Take today'));assert.ok(stale,'a settled desk offers today\'s standing run');
const before=G.credits;stale.f();assert.equal(saves,1);assert.equal(operationStage(G.flags,'space',RUN),1);assert.equal(runDay(G.flags,'space',RUN),day);
const run=exp.chart().find(q=>q.id===RUN);assert.ok(run?.p.equals(expected(day)),'new day uses the accepted UTC day, not module initialization');
assert.ok(exp.marker().pos.equals(run.p),'marker matches chart on acceptance');
restore();Date.now=()=>(day+1)*DAY+1000;
await placed.ready;exp.unload();assert.equal(G.handles.length,0);assert.equal(lib.usage().bytes,0);stale.f();assert.equal(saves,1,'unloaded dialog callback is inert');
exp.load();assert.equal(G.handles.length,5);reception=parent.children.find(q=>q.name==='Crown Ledger maintenance reception');shop=G.handles.find(h=>h.label.includes('Chandlery'));talk=G.handles.find(h=>h.label.includes('Meral'));desk=G.handles.find(h=>h.label.includes('dispatch'));
assert.equal(runDay(G.flags,'space',RUN),day);
assert.equal(beginRun(G.flags,'space','crown-transit-receipt',RUN,day+1),false,'ledger rejects replacing unfinished dispatch on rollover');
stale.f();assert.equal(saves,1,'stale callback cannot overwrite an unfinished run');
assert.ok(exp.chart().find(q=>q.id===RUN).p.equals(run.p),'reload and UTC rollover retain the accepted site');
assert.ok(exp.marker().pos.equals(run.p));
G.mode='fly';G.veh={D:{space:true},zone:'space',pos:run.p.clone(),vel:V3()};G.player.pos.copy(run.p);exp.update(.03,run.p);
assert.equal(operationStage(G.flags,'space',RUN),2);assert.equal(spawns,0,'standing peaceful dispatch has no foes');restore();
const rec=G.handles.find(h=>h.label==='Recover the manifest');assert.ok(rec.pos.distanceTo(run.p)<1,'the recovery prompt follows the accepted canister');
assert.ok(zoneRoot('space').children.some(g=>g.children.some(m=>m.visible&&m.position.equals(run.p))),'visible run beacon matches the accepted canister');
rec.f();rec.f();assert.equal(saves,3);restore();assert.equal(operationStage(G.flags,'space',RUN),3);
assert.ok(exp.marker().pos.equals(desk.pos),'return marker points to the actual counter');
G.mode='foot';G.player.pos.copy(rear.body.p).y+=1.1;desk.f();assert.equal(saves,4);restore();
assert.equal(G.credits,before+Math.round(420*.4));assert.equal(operationStage(G.flags,'space',RUN),4);assert.equal(operationStage(G.flags,'space','crown-transit-receipt'),4);
assert.deepEqual(cleanOrbitalRuns(G.flags.orbitalRuns),{space:{[RUN]:day}});assert.deepEqual(cleanOrbitalRuns({space:{'Bad Id':5,[RUN]:-1,x:'7'},'X':{a:3}}),{});
desk.f();assert.ok(dialog.opts.some(o=>o.t.startsWith('Take today')),'a new day posts a new run');
dialog.opts.find(o=>o.t==='Review survey archive').f();const oldArchiveBack=dialog.opts.find(o=>o.t==='Back to dispatch');
desk.f();stale.f();assert.equal(saves,4,'yesterday’s offer cannot accept today’s run');
const take=dialog.opts.find(o=>o.t.startsWith('Take today'));take.f();take.f();assert.equal(saves,5,'one acceptance per day');
const next=exp.chart().find(q=>q.id===RUN);assert.ok(next.p.equals(expected(day+1))&&!next.p.equals(run.p),'new day rotates the actual canister');
G.mode='fly';G.veh.pos.copy(next.p);G.player.pos.copy(next.p);exp.update(.03,next.p);
assert.equal(operationStage(G.flags,'space',RUN),2);assert.ok(exp.marker().pos.equals(next.p)&&rec.pos.equals(next.p));
rec.f();restore();G.mode='foot';G.player.pos.copy(rear.body.p).y+=1.1;
oldArchiveBack.f();assert.equal(operationStage(G.flags,'space',RUN),3,'old archive Back must not turn in restored same-place cargo');assert.equal(saves,7);assert.equal(G.credits,before+Math.round(420*.4));
desk.f();restore();
assert.equal(G.credits,before+2*Math.round(420*.4));assert.equal(saves,8);
assert.ok(exp.chart().find(q=>q.id==='crown-transit-receipt').p.equals(V3(4650,2150,350)),'the handle never mutates the original story site');
desk.f();assert.ok(!dialog.opts.some(o=>o.t.startsWith('Take today')),'one standing run a day');desk.f();assert.equal(G.credits,before+2*Math.round(420*.4),'no second payment');
} finally {Date.now=now;G.api.save=priorSave;dialog=null;}}
G.player.pos.copy(shopRoute.body.p).y+=1.1;shop.f();assert.equal(opened,store.id);
const quote=listing(opened).find(q=>q.id==='repair_kit'),funds=G.credits,kits=itemCount('repair_kit');
assert.ok(quote?.ok);const bought=buy(opened,quote.key,1);assert.ok(bought.ok);assert.equal(G.credits,funds-bought.total);assert.equal(itemCount('repair_kit'),kits+1);
const {openShop}=await imp('shop.js'),{P}=await imp('player.js');
P.alive=true;G.api.place=id=>id===YARD_ID?pl:null;G.upgrades={missile:0};
const ship={owned:true,ground:false,D:{name:'Kestrel',missiles:0},hull:60,hullMax:100,shield:100,shieldMax:100,missiles:0,fit:{hull:1,shield:1,rack:0}};
G.vehicles=[ship];const repairFunds=G.credits,sheet=openShop(opened,'serve');assert.ok(sheet);
const repairAction=sheet.find('do-repair');assert.ok(repairAction);repairAction.click();assert.equal(ship.hull,ship.hullMax);assert.ok(G.credits<repairFunds);sheet.close();
const {journalSave,journalLoad}=await imp('journal.js');const oldNotes=journalSave().log;assert.ok(oldNotes.some(q=>q.text.includes('Transit witness receipt: returned the manifest to Crown Ledger')));
const afterRepair=G.credits,mem=new Map(),disk=createSaves({ls:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},ships:VEH});
assert.ok(disk.write(1,stow({v:2,story:1,ship:'kestrel',last:YARD_ID,lastZone:'space',credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}})));
const saved=unstow(disk.read(1),CAP,e=>def(e?.id)?.kind!=='quest');G.flags=saved.flags;G.credits=saved.credits;rpgLoad(saved.rpgx.rpg);journalLoad(saved.rpgx.journal);assert.deepEqual(journalSave().log,oldNotes);
assert.equal(G.credits,afterRepair);assert.equal(itemCount('repair_kit'),kits+1);assert.equal(operationStage(G.flags,'space','crown-transit-receipt'),4);
G.player.pos.copy(talkRoute.body.p).y+=1.1;talk.f();assert.equal(dialog.name,'Meral Voss');dialog.opts[0].f();assert.match(dialog.text,/Court leases/);

exp.update(.03,talk.pos);await placed.ready;exp.update(.03,talk.pos);assert.ok(placed.mounted>=5);assert.equal(reception.children.filter(q=>!q.visible).length,4);assert.equal(placed.group.children.filter(q=>RECEPTION_ROWS.some(row=>q.userData.placementId===row.id&&q.position.equals(V3(row.at[0],row.y,row.at[1])))).length,4);const usage=lib.usage();assert.ok(usage.bytes<250000);assert.ok(!placed.group.children.some(q=>['fleet-radiator','cargo-tug','relief-shuttle'].includes(q.userData.placementId)));
G.mode='fly';G.docked=null;exp.update(.03,V3(...YARD.p));await placed.ready;exp.update(.03,V3(...YARD.p));assert.equal(placed.group.children.filter(q=>q.userData.placementId==='fleet-radiator').length,2);assert.ok(placed.group.children.some(q=>q.userData.placementId==='cargo-tug'));assert.ok(placed.group.children.some(q=>q.userData.placementId==='relief-shuttle'));assert.ok(reception.children.every(q=>q.visible));assert.ok(lib.usage().bytes<250000);
G.mode='foot';G.docked=YARD_ID;exp.update(.03,talk.pos);await placed.ready;exp.update(.03,talk.pos);assert.equal(reception.children.filter(q=>!q.visible).length,4);assert.ok(lib.usage().bytes<250000);
unpark();exp.unload();exp.unload();nativeProvider();assert.equal(reception.parent,null);assert.equal(providers,0);assert.equal(G.handles.length,0);assert.equal(lib.usage().bytes,0);
console.log('Veyra orbital panorama, public native dock and peaceful persistent receipt verified',JSON.stringify({...s,leases:usage}));
