// Real local Act III dialogue/checkpoints, format-2 serialization, terrain
// and mounted collision descriptors. Player movement inputs here are fixtures.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js',import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':any(),apply:()=>any(),set:()=>true,construct:()=>any()});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),localStorage:{getItem:()=>null,setItem:noop}});
const {G,V3}=await import('../js/core.js'),{roots}=await import('../js/world.js'),{ui}=await import('../js/ui.js');
const {createAct45}=await import('../js/khact45.js'),{FRONTIER,FRONTIER_ROADS}=await import('../js/khfrontier-data.js'),{buildFrontier}=await import('../js/khfrontier-geometry.js');
const {height,axisDist,EDGE,MESAS,mesaBoxes,boulders,farBoulders}=await import('../js/khland.js');
const {CARRY_OPTS,sharedCarryState}=await import('../js/kh-shared-carry.js');
const {upgrade}=await import('../js/saves.js');const R=await import('../js/rpg.js');
let handles,dialog,me,world;
G.api={playerPos:()=>me,save:()=>{},shop:()=>{},interact(o){const h={...o,remove(){handles.delete(h)}};handles.add(h);return h;}};
ui.choose=o=>dialog=o;ui.toast=noop;
function mount(){handles=new Set();me=V3();world=createAct45();}
function unload(){world.dispose();assert.equal(handles.size,0);assert.equal(roots.kharuun.children.length,0);}
function reload(){const s=upgrade(JSON.parse(JSON.stringify({v:2,story:0,flags:G.flags,credits:G.credits,owned:['kestrel']})),{kestrel:1});unload();G.flags=s.flags;G.credits=s.credits;mount();}
function hadda(t){const opt=world.hadda().opts.find(o=>o.t===t);assert.ok(opt,t);opt.f();}
function at(t){world.update(.01);const h=[...handles].find(o=>o.label===t&&o.zone==='kharuun');assert.ok(h,t);me.copy(h.pos);h.f();}
function choose(t){const row=dialog.opts.find(o=>o.t===t);assert.ok(row,t+' in '+dialog.text);row.f();}
for(const [remedy,ending] of [['Publish an audited, redacted account','Retain metering under public local review'],['Negotiate a witnessed restitution covenant','Broker water under a witnessed term'],['Withdraw the disputed claim locally','Recognize free local access with a maintenance obligation']]){
 G.flags={kharuun:{step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7}}};G.zone='kharuun';G.mode='foot';G.credits=1000;R.rpgLoad(undefined);mount();
 assert.match(world.hadda().text,/household should not pay twice/);hadda('Open Irongrave’s ledger inquiry');for(const r of FRONTIER){assert.ok(world.objective().text.includes(r.name));at('Read '+r.name+' receipt');choose('Record the receipt');reload();const saved=JSON.stringify(G.flags),money=G.credits;at('Read '+r.name+' receipt');assert.equal(dialog.name,'Filed delivery receipt');assert.deepEqual(dialog.opts.map(o=>o.t),['Leave']);assert.equal(JSON.stringify(G.flags),saved);assert.equal(G.credits,money);}
 at('Talk to Yard verifier Cato Merr');assert.match(dialog.text,/Six departed, four arrived, two were returned/);choose('The receipts prove which person took the fee');assert.match(dialog.text,/not a warrant to name a culprit/);assert.equal(G.flags.kharuun.act4.step,2);
 at('Talk to Yard verifier Cato Merr');choose('Two undelivered containers were billed twice');at('Talk to Yard verifier Cato Merr');choose(remedy);reload();hadda('Close Irongrave’s account');assert.equal(G.credits,1680);
 hadda('Convene the water sitting');for(const name of ['Salvage clerk Lio Venn','Route witness Ressa Darr','Yard verifier Cato Merr']){assert.ok(world.objective().text.includes(name));at('Talk to '+name);const request=dialog.text;choose('Record the local maintenance request');reload();at('Talk to '+name);assert.ok(dialog.text.includes(request));assert.ok(!dialog.opts.some(o=>o.t==='Record the local maintenance request'));}
 const selected=world.hadda().opts.find(o=>o.t===ending);assert.ok(selected.note.includes('10%'));assert.ok(selected.note.includes(ending.startsWith('Retain')?'Glass Expanse':ending.startsWith('Broker')?'Redscar Canyon':'Irongrave'));
 hadda(ending);reload();hadda('Enter the final local settlement');reload();assert.equal(G.credits,2520);assert.equal(G.flags.kharuun.act5.step,4);const terms=Object.entries(G.flags.econ.lasting).filter(([key])=>key.startsWith('kharuun-public-water:'));assert.equal(terms.length,3);const choice=G.flags.kharuun.act5.choice,expected={metered:[.90,.98,.98],brokered:[.98,.90,.96],freed:[.97,.96,.90]}[choice];assert.deepEqual(terms.map(([,value])=>value.mul),expected);const prices=await import('../js/economy.js');assert.ok(prices.buyPrice(G.flags,'glass_supply','coolant')<prices.buyPrice({},'glass_supply','coolant'));assert.equal(G.flags.kharuun.act3.choice,'local');assert.equal(world.hadda().opts.length,0);assert.match(world.hadda().text,/largest maintenance adjustment/);
 for(const [i,name] of ['Salvage clerk Lio Venn','Route witness Ressa Darr','Yard verifier Cato Merr'].entries()){const flags=JSON.stringify(G.flags),money=G.credits;at('Talk to '+name);assert.ok(dialog.text.includes(FRONTIER[i].name));assert.ok(dialog.text.includes(Math.round((1-expected[i])*100)+'%'));assert.equal(JSON.stringify(G.flags),flags);assert.equal(G.credits,money);}

 for(const [i,t,name,choices,expected] of [
 [0,'A name on the salvage','Salvage clerk Lio Venn',['File the inventory number alone','Return the tag to the clerk unread'],[/household line is blank/,/seal is intact/]],
 [1,'Before the next wash','Route witness Ressa Darr',['Post the observed reading at the supply stall','Keep a dated copy with the route witness'],[/dated chalk mark/,/route book/]],
 [2,'The reclaimed shelves','Yard verifier Cato Merr',['List the parts available for local repair','Reserve them for the next public maintenance inventory'],[/public shelf list/,/public maintenance inventory rather than the private account/]]
 ]){const j=ending==='Broker water under a witnessed term'?1:0;at('Talk to '+name);choose('Offer help: '+t);reload();at('Read '+FRONTIER[i].name+' receipt');choose(choices[j]);reload();
  at('Read '+FRONTIER[i].name+' receipt');assert.match(dialog.text,/not yet certified/);assert.deepEqual(dialog.opts.map(o=>o.t),['Leave']);
  at('Talk to '+name);choose('Close '+t);reload();assert.equal(G.flags.kharuun.act5.side[FRONTIER[i].id].step,3);
  const saved=JSON.stringify(G.flags),money=G.credits,xp=R.rpgSave().xp;at('Read '+FRONTIER[i].name+' receipt');assert.match(dialog.text,expected[j]);assert.deepEqual(dialog.opts.map(o=>o.t),['Leave']);
  at('Talk to '+name);assert.match(dialog.text,expected[j]);assert.deepEqual(dialog.opts.map(o=>o.t),['Leave']);assert.equal(JSON.stringify(G.flags),saved);assert.equal(G.credits,money);assert.equal(R.rpgSave().xp,xp);
 }
 assert.equal(G.credits,2880);at('Inspect the salvage sorting register');assert.match(dialog.text,/household crates/);at('Read the canyon wash notice');assert.match(dialog.text,/cannot promise conditions tomorrow/);unload();
}
// Historical Shared Carry: real existing native contact/notice handles,
// two actual water-round transactions, saved choice and no duplicated grant.
{
 const {createGreenCampaign}=await import('../js/khgreen-campaign.js');
 const water=await import('../js/local-work.js'),journal=await import('../js/journal.js');
 const {createSaves,stow,unstow}=await import('../js/saves.js');
 const settled={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7}};
 assert.deepEqual(sharedCarryState({step:3,seen:1,choice:'paired'}),{step:1,seen:1,choice:null});
 assert.deepEqual(sharedCarryState({step:1,seen:3,choice:'evil'}),{step:2,seen:3,choice:null});
 assert.deepEqual(sharedCarryState({step:4,seen:3,choice:'public'}),{step:0,seen:0,choice:null});
 const oldSave=G.api.save,oldPlayer=G.player;
 for(const policy of ['public','paired']){
  const slots=new Map(),disk=createSaves({ls:{getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)},ships:{kestrel:1}});
  G.flags={kharuun:JSON.parse(JSON.stringify(settled))};G.zone='kharuun';G.mode='foot';G.player={alive:true};G.credits=3000;G.journal=undefined;R.rpgLoad(undefined);ui.banner=noop;
  let saves=0;
  G.api.save=()=>{saves++;assert.ok(disk.write(1,stow({v:2,story:0,ship:'kestrel',last:'redscar',lastZone:'kharuun',owned:['kestrel'],flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:journal.journalSave()}})));};
  mount();let green=createGreenCampaign();
  const reloadBoth=()=>{const save=unstow(disk.read(1),R.CAP,e=>R.def(e?.id)?.kind!=='quest');assert.ok(save);green.dispose();unload();G.flags=save.flags;G.credits=save.credits;R.rpgLoad(save.rpgx.rpg);journal.journalLoad(save.rpgx.journal);mount();green=createGreenCampaign();};
  const option=t=>{const row=dialog.opts.find(x=>x.t===t);assert.ok(row,t);return row;};
  at('Talk to Route witness Ressa Darr');const start=option(CARRY_OPTS.start);
  G.player.alive=false;start.f();assert.ok(!G.flags.kharuun.sharedCarry);G.player.alive=true;
  me.x+=12;start.f();assert.ok(!G.flags.kharuun.sharedCarry);
  G.api.save();reloadBoth();at('Talk to Route witness Ressa Darr');const beforeStart=saves;start.f();assert.equal(saves,beforeStart,'old slot start cannot mutate new slot');
  choose(CARRY_OPTS.start);assert.equal(G.flags.kharuun.sharedCarry.step,1);reloadBoth();
  assert.ok(journal.log().some(l=>l.text.includes('Ressa asks')),'start journal saved with its state');
  assert.equal(world.objective().title,'The Shared Carry');assert.match(world.objective().text,/Redscar/);
  G.flags.kharuun.act3.field=1;assert.equal(world.objective(),null,'active field survey retains guidance');delete G.flags.kharuun.act3.field;
  G.flags.kharuun.green={step:1};assert.equal(world.objective(),null,'active green inquiry retains guidance');delete G.flags.kharuun.green;
  at('Talk to Route witness Ressa Darr');choose('Offer help: Before the next wash');assert.equal(world.objective().title,'Before the next wash');delete G.flags.kharuun.act5.side;
  const labels={redscar:'Read the canyon wash notice',glass:'Inspect the salvage sorting register'};
  const order=policy==='public'?['redscar','glass']:['glass','redscar'];
  assert.ok(water.fill().ok);G.api.save();
  let seen=0;
  for(const id of order){
   const bit=id==='redscar'?1:2;
   at(labels[id]);const disabled=option(CARRY_OPTS[id]);assert.ok(disabled.off,'low reserve cannot certify holding');assert.ok(dialog.opts.some(o=>o.t.includes('Browse the shared')),'existing public supply retained');
   disabled.f();assert.equal(G.flags.kharuun.sharedCarry.seen,seen);
   const poured=water.pour(id,20);assert.ok(poured.ok);assert.ok(water.tank(id)>=45);G.api.save();
   disabled.f();assert.equal(G.flags.kharuun.sharedCarry.seen,seen,'disabled stale option does not become active');
   at(labels[id]);const opt=option(CARRY_OPTS[id]);assert.ok(!opt.off);
   me.x+=12;opt.f();assert.equal(G.flags.kharuun.sharedCarry.seen,seen);at(labels[id]);G.player.alive=false;opt.f();assert.equal(G.flags.kharuun.sharedCarry.seen,seen);G.player.alive=true;
   G.mode='fly';opt.f();assert.equal(G.flags.kharuun.sharedCarry.seen,seen);G.mode='foot';
   const old=G.flags.econ?.clock||0;G.flags.econ.clock=old+900;opt.f();assert.equal(G.flags.kharuun.sharedCarry.seen,seen,'recheck level at click');G.flags.econ.clock=old;
   at(labels[id]);choose(CARRY_OPTS[id]);seen|=bit;const saved=saves;opt.f();assert.equal(saves,saved,'prior observation callback cannot replay');
   reloadBoth();assert.equal(G.flags.kharuun.sharedCarry.seen,seen);
   assert.ok(journal.log().some(l=>l.text.includes('observed holding water')),'dated observation journal persisted');
  }
  assert.equal(G.flags.kharuun.sharedCarry.step,2);assert.match(world.objective().text,/Highwater Court/);
  const before=G.credits,xp=R.rpgSave().xp;
  at('Talk to Civic Custodian Oren Vale');const final=option(CARRY_OPTS[policy]);assert.ok(!final.off);
  me.x+=12;final.f();assert.equal(G.flags.kharuun.sharedCarry.step,2);
  at('Talk to Civic Custodian Oren Vale');G.api.save();reloadBoth();at('Talk to Civic Custodian Oren Vale');final.f();assert.equal(G.flags.kharuun.sharedCarry.step,2,'old slot decision denied');
  const exact=option(CARRY_OPTS[policy]);choose(CARRY_OPTS[policy]);const paidSaves=saves;
  exact.f();assert.equal(saves,paidSaves,'completed option cannot replay');reloadBoth();
  assert.deepEqual(G.flags.kharuun.sharedCarry,{step:3,seen:3,choice:policy});assert.equal(G.credits,before+80);assert.equal(R.rpgSave().xp,xp+35);
  for(const k of Object.keys(settled))assert.deepEqual(G.flags.kharuun[k],settled[k],k+' prior local state');
  assert.equal(G.flags.granted['kharuun-shared-carry'],1);assert.ok(journal.unlocked('kharuun-shared-carry-'+policy));assert.ok(!journal.unlocked('kharuun-shared-carry-'+(policy==='public'?'paired':'public')));
  for(const [key,value] of Object.entries(policy==='public'?{redscar_witness:8,glass_clerk:7,'kharuun-oren':5}:{redscar_witness:5,glass_clerk:5,'kharuun-oren':9})){assert.equal(G.flags.rel[key].seen['shared-carry'],1);assert.equal(G.flags.rel[key].v,value);}
  for(const label of [labels.redscar,labels.glass,'Talk to Civic Custodian Oren Vale']){at(label);assert.match(dialog.text,policy==='public'?/public holding-status report/:/independent dated readiness/);assert.ok(!dialog.opts.some(o=>o.t===CARRY_OPTS[policy]));}
  assert.equal(world.objective(),null);assert.ok(!G.flags.kharuun.green,'no forced green campaign');assert.equal(G.credits,before+80);
  // An old mounted callback is invalid even without replacing the save object.
  const finished=G.flags.kharuun.sharedCarry;delete G.flags.kharuun.sharedCarry;
  at('Talk to Route witness Ressa Darr');const gone=option(CARRY_OPTS.start);green.dispose();unload();gone.f();assert.ok(!G.flags.kharuun.sharedCarry);
  G.flags.kharuun.sharedCarry=finished;
 }
 G.api.save=oldSave;G.player=oldPlayer;
}
console.log('ok Shared Carry: both observed orders, existing water round and shared storefront, native choices and checkpointed journal, exact Format2, one grant, stale/dead/remote/flight/disposed guards');
const built=buildFrontier(),boxes=[...built.boxes,...MESAS.flatMap(m=>mesaBoxes(m)),...[...boulders(),...farBoulders()].filter(b=>b.s>1.1).map(b=>({x0:b.x-b.s*.72,x1:b.x+b.s*.72,z0:b.z-b.s*.72,z1:b.z+b.s*.72,y0:height(b.x,b.z)-1,y1:height(b.x,b.z)+b.s*.8}))];
built.update(V3(0,900,0));assert.ok(built.groups.every(q=>q.mesh.visible!==q.silhouette.visible),'settlement silhouettes never disappear on approach');
const clear=(x,z,r=.5)=>!boxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<height(x,z)+1.8&&b.y1>height(x,z)+.15);
for(const region of FRONTIER){for(const q of [region.pad,region.spawn,region.contact,region.receipt,region.market]){assert.ok(axisDist(q.x,q.z)<EDGE-60);assert.ok(clear(q.x,q.z,q===region.pad?8:.5),region.id+' '+JSON.stringify(q));}}
for(const route of FRONTIER_ROADS){for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);for(let j=0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;assert.ok(clear(x,z,2.2),'road '+x+','+z);}}}
await import('../js/kharuun.js');const {surfaceFor,prepareZone}=await import('../js/universe.js');await prepareZone('kharuun');assert.equal(surfaceFor('kharuun').regions().length,8);assert.deepEqual(surfaceFor('kharuun').regions().slice(0,6).map(q=>q.id),['ashwater','wells','reach','glass','redscar','irongrave']);
console.log('ok three remedies and endings, persisted receipts and witnesses, payout once and six previous surface regions retained plus two green districts');
// Actual shared ground controller on the three surveyed connecting spurs.
const W=await import('../js/world.js');await import('../js/khrover.js');
const {makeGround,driveGround}=await import('../js/ground.js');const {removeVehicle}=await import('../js/player.js');
G.vehicles=[];const rmFloor=W.setFloor('kharuun',height),rmBoxes=W.addProvider('kharuun',(x,z,r,out)=>{for(const b of boxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);});
for(const road of FRONTIER_ROADS)for(const route of [road,[...road].reverse()]){
 const [a,b]=route,yaw=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));const v=makeGround('rover','kharuun',V3(a[0],height(a[0],a[1])+.74,a[1]),yaw);v.parked=false;
 let i=1,frames=0;
 while(i<route.length&&frames<4000){const [x,z]=route[i],dx=x-v.pos.x,dz=z-v.pos.z,d=Math.hypot(dx,dz);if(d<3.2){i++;continue;}const f=V3(0,0,-1).applyQuaternion(v.q),cross=(f.x*dz-f.z*dx)/d,dot=(f.x*dx+f.z*dz)/d,steer=Math.max(-1,Math.min(1,Math.atan2(cross,dot)*1.5));
 driveGround(v,.05,{steer,throttle:d<15||Math.abs(steer)>.25?.35:.85});assert.ok(Math.abs(v.pos.y-v.D.rest-height(v.pos.x,v.pos.z))<.6);frames++;}
 assert.equal(i,route.length,'actual controller traverses '+route[0]+' to '+route.at(-1));console.log('ok road',route[0],route.at(-1),frames);removeVehicle(v);
}
const dest=FRONTIER.find(r=>r.id==='irongrave');const walker={p:V3(dest.x-24,0,dest.z+24),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<320;i++){walker.v.set(0,-.4,4);W.moveBody(walker,1/60);}assert.ok(walker.p.z>dest.z+44,'walk into public reclamation hall');assert.ok(surfaceFor('kharuun').chart().places.some(p=>p.id==='irongrave-reclamation'));const salvage=FRONTIER.find(r=>r.id==='glass'),sx=salvage.x+42,sz=salvage.z;const visitor={p:V3(sx,height(sx,sz+23),sz+23),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<320;i++){visitor.v.set(0,-.4,4);W.moveBody(visitor,1/60);}assert.ok(visitor.p.z>sz+43,'walk into Glass Expanse sorting shelter');assert.ok(surfaceFor('kharuun').chart().places.some(p=>p.id==='glass-sorting-shelter'));const canyon=FRONTIER.find(r=>r.id==='redscar'),cx=canyon.x+39,cz=canyon.z;const traveler={p:V3(cx,height(cx,cz-17),cz-17),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<260;i++){traveler.v.set(0,-.4,-4);W.moveBody(traveler,1/60);}assert.ok(traveler.p.z<cz-33,'walk into Redscar watch shelter');assert.ok(surfaceFor('kharuun').chart().places.some(p=>p.id==='redscar-wash-shelter'));
// One existing public building gains a real shared commerce service. Walk the
// original entrance and invoke the native handle and its contextual choice.
{
 const C=await import('../js/commerce.js'),J=await import('../js/journal.js'),{createSaves,stow,unstow}=await import('../js/saves.js');
 const prior={flags:G.flags,credits:G.credits,player:G.player,rpg:R.rpgSave(),journal:J.journalSave(),shop:G.api.shop};
 G.flags={kharuun:{step:5,choice:'cut',act2:{step:6},act3:{step:6},act4:{step:5},act5:{step:4,choice:'brokered'}}};G.credits=5000;R.rpgLoad(undefined);mount();G.player={alive:true};
 const opened=[];G.api.shop=id=>{opened.push(id);C.discover(id);};
 const hall=[...handles].find(h=>h.label==='Inspect public reclamation counter');assert.ok(hall,'walkable public reclamation hall has a functional service');
 const cato=[...handles].find(h=>h.label==='Talk to Yard verifier Cato Merr'),yard=[...handles].find(h=>h.label==='Browse Irongrave Supply');
 assert.deepEqual([cato.pos.x,cato.pos.z],[dest.contact.x,dest.contact.z]);assert.deepEqual([yard.pos.x,yard.pos.z],[dest.market.x,dest.market.z]);
 const body={p:V3(dest.x-24,height(dest.x-24,dest.z+24),dest.z+24),v:V3(),w:.32,h:1.75,ground:true};
 for(let i=0;i<240;i++){body.v.set(0,-.4,4);W.moveBody(body,1/60);}
 me.copy(body.p);assert.ok(me.distanceTo(hall.pos)<.3);hall.f();assert.equal(dialog.name,'Public Reclamation Hall');assert.match(dialog.text,/same stock/);
 const option=dialog.opts.find(o=>o.t==='Browse the shared Irongrave supply register');assert.ok(option);assert.equal(opened.length,0);
 me.copy(yard.pos);option.f();assert.equal(opened.length,0,'cannot use old hall prompt remotely');me.copy(body.p);G.player.alive=false;option.f();assert.equal(opened.length,0);G.player.alive=true;
 option.f();assert.deepEqual(opened,['irongrave_supply']);
 const quote=()=>C.listing('irongrave_supply').find(e=>e.id==='repair_kit'),before=quote(),money=G.credits,count=R.itemCount('repair_kit');
 assert.ok(before.ok);const receipt=C.buy('irongrave_supply',before.key,1);assert.ok(receipt.ok);assert.equal(receipt.total,before.price);assert.equal(G.credits,money-receipt.total);assert.equal(R.itemCount('repair_kit'),count+1);assert.equal(quote().left,before.left-1);
 me.copy(yard.pos);yard.f();assert.deepEqual(opened,['irongrave_supply','irongrave_supply']);const after=quote();
 const slots=new Map(),disk=createSaves({ls:{getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)},ships:{kestrel:1}});
 assert.ok(disk.write(1,stow({v:2,story:1,ship:'kestrel',last:'irongrave',lastZone:'kharuun',owned:['kestrel'],flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}})));
 const continued=unstow(disk.read(1),R.CAP,e=>R.def(e?.id)?.kind!=='quest');assert.ok(continued);G.flags=continued.flags;G.credits=continued.credits;R.rpgLoad(continued.rpgx.rpg);J.journalLoad(continued.rpgx.journal);
 me.copy(body.p);option.f();assert.equal(opened.length,2,'old prompt rejected after Continue');assert.equal(quote().left,after.left);assert.equal(quote().price,after.price);assert.equal(R.itemCount('repair_kit'),count+1);assert.equal(G.credits,money-receipt.total);
 hall.f();const renewed=dialog.opts.find(o=>o.t===option.t);renewed.f();assert.equal(opened.length,3);unload();renewed.f();hall.f();assert.equal(opened.length,3,'disposed service cannot reopen');
 Object.assign(G,{flags:prior.flags,credits:prior.credits,player:prior.player});G.api.shop=prior.shop;R.rpgLoad(prior.rpg);J.journalLoad(prior.journal);
 console.log('ok public reclamation hall native entrance, shared stock and Format-2 Continue; stale/dead/remote/disposed refusals');
}
// The other two walkable public shelters now supply actual local goods,
// through the same existing stock/quotes as their outdoor merchant.
{
 const C=await import('../js/commerce.js'),J=await import('../js/journal.js'),{createSaves,stow,unstow}=await import('../js/saves.js');
 const prior={flags:G.flags,credits:G.credits,player:G.player,rpg:R.rpgSave(),journal:J.journalSave(),shop:G.api.shop};
 const slots=new Map(),disk=createSaves({ls:{getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)},ships:{kestrel:1}});
 for(const [region,label,title,mid,from,direction,notice] of [
  [salvage,'Inspect the salvage sorting register','Salvage sorting register','glass_supply',[sx,sz+23],1,/household crates/],
  [canyon,'Read the canyon wash notice','Public wash watch','redscar_supply',[cx,cz-17],-1,/cannot promise conditions tomorrow/]
 ]){
  G.flags={kharuun:{step:0}};G.credits=5000;R.rpgLoad(undefined);mount();G.player={alive:true};
  const opened=[];G.api.shop=id=>{opened.push(id);C.discover(id);};
  const h=[...handles].find(o=>o.label===label),outside=[...handles].find(o=>o.label==='Browse '+region.name+' Supply');
  assert.ok(h&&outside);assert.deepEqual([outside.pos.x,outside.pos.z],[region.market.x,region.market.z]);
  const body={p:V3(from[0],height(...from),from[1]),v:V3(),w:.32,h:1.75,ground:true};
  // Move through the original entrance, stop at the live interaction,
  // then return along the same navigable shelter corridor.
  function walk(z){for(let i=0;i<900;i++){const d=z-body.p.z;if(Math.abs(d)<.25)return;body.v.set(0,-.4,Math.sign(d)*4);W.moveBody(body,Math.min(1/60,Math.abs(d)/4));}assert.fail('shelter blocked '+region.id);}
  walk(h.pos.z);me.copy(body.p);assert.ok(me.distanceTo(h.pos)<.4);h.f();
  assert.equal(dialog.name,title);assert.match(dialog.text,notice);
  const option=dialog.opts.find(o=>o.t==='Browse the shared '+region.name+' supply register');assert.ok(option,region.id+' has actual supply service');
  me.copy(outside.pos);option.f();assert.equal(opened.length,0);
  me.copy(body.p);G.player.alive=false;option.f();assert.equal(opened.length,0);G.player.alive=true;
  option.f();assert.deepEqual(opened,[mid]);
  const quote=()=>C.listing(mid).find(e=>e.id==='steam_bun'),first=quote(),money=G.credits,count=R.itemCount('steam_bun');
  assert.ok(first.ok);const purchase=C.buy(mid,first.key,1);assert.ok(purchase.ok);assert.equal(purchase.total,first.price);assert.equal(R.itemCount('steam_bun'),count+1);
  me.copy(outside.pos);outside.f();assert.deepEqual(opened,[mid,mid]);assert.equal(quote().left,first.left-1);
  const saleQuote=C.offers(mid).find(e=>e.id==='steam_bun'&&e.ref.item==='steam_bun');assert.ok(saleQuote?.ok);
  const sale=C.sell(mid,saleQuote.ref,1);assert.ok(sale.ok);assert.equal(sale.total,saleQuote.price);assert.equal(G.credits,money-purchase.total+sale.total);assert.equal(R.itemCount('steam_bun'),count);
  const last=quote();assert.ok(disk.write(1,stow({v:2,story:1,ship:'kestrel',last:region.id,lastZone:'kharuun',owned:['kestrel'],flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}})));
  const resumed=unstow(disk.read(1),R.CAP,e=>R.def(e?.id)?.kind!=='quest');assert.ok(resumed);G.flags=resumed.flags;G.credits=resumed.credits;R.rpgLoad(resumed.rpgx.rpg);J.journalLoad(resumed.rpgx.journal);
  me.copy(body.p);option.f();assert.equal(opened.length,2);assert.equal(quote().left,last.left);assert.equal(R.itemCount('steam_bun'),count);assert.equal(G.credits,money-purchase.total+sale.total);
  h.f();const fresh=dialog.opts.find(o=>o.t===option.t);fresh.f();assert.equal(opened.length,3);
  walk(from[1]);me.copy(body.p);assert.ok(Math.abs(body.p.z-from[1])<.25);fresh.f();assert.equal(opened.length,3,'returned outside, stale interaction refused');
  unload();fresh.f();assert.equal(opened.length,3);
 }
 Object.assign(G,{flags:prior.flags,credits:prior.credits,player:prior.player});G.api.shop=prior.shop;R.rpgLoad(prior.rpg);J.journalLoad(prior.journal);
 console.log('ok two existing frontier shelters: walk in/out, shared stock and buy/sell, Format-2 Continue, stale/dead/remote/disposed guards');
}
// The *actual* three named frontier fixtures now fit their public activity,
// not generic scenery tens of metres away. Use native source leases, the
// existing floor/body solver, and the original interaction handlers.
{
 const {readFile}=await import('node:fs/promises'),{THREE}=await import('../js/core.js'),{placeAssets,placedBoxes}=await import('../js/asset-places.js'),{FRONTIER_PLACES}=await import('../js/khdressing.js'),{createAssetLibrary,acquireRegional}=await import('../js/asset-library.js'),{KHARUUN_VARIANTS}=await import('../js/regional-asset-variants.js');
 const lib=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const f=await readFile(new URL(u.pathname.slice(1),new URL('../',import.meta.url)));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};}});
 const manifest=await lib.listing(),regional=acquireRegional(KHARUUN_VARIANTS,lib.get,{listing:lib.listing}),parent=new THREE.Group();
 const cases=[
 ['glass-expanse-salvage',[498,-390],[482,-373],1,[487,-366],[[487,-387],[487,-378],[487,-374],[486,-373],[487,-373],[487,-366]],'Inspect the salvage sorting register',/household crates/,120,4876],
 ['redscar-wash-gauge',[1165,-142],[1163,-212],3,[1159,-210],[[1159,-192],[1159,-204],[1159,-209],[1161,-210],[1159,-210]],'Read the canyon wash notice',/cannot promise conditions tomorrow/,144,5276],
 ['irongrave-verifier-desk',[590,405],[557,386],3,[552,386],[[518,388],[540,388],[552,388],[554,386],[552,386]],'Talk to Yard verifier Cato Merr',/receipts disagree with the invoice/,120,4908],
 ];
 const rows=FRONTIER_PLACES.filter(q=>cases.some(c=>c[0]===q.id));assert.equal(rows.length,3);
 G.flags={kharuun:{step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:2,receipts:7}}};G.credits=1000;R.rpgLoad(undefined);mount();
 const native=placeAssets({parent,zone:'kharuun',rows,ground:height,manifest:lib.listing,acquire:async id=>{const l=await regional(id);assert.equal(l.sourceId,id);assert.equal(l.variant.id,KHARUUN_VARIANTS[id]);l.scene.userData.testVariant=l.variant.id;return l;}});
 function walk(b,x,z){for(let i=0;i<1800;i++){const dx=x-b.p.x,dz=z-b.p.z,d=Math.hypot(dx,dz);if(d<.25)return;b.v.set(dx/d*4,-.25,dz/d*4);W.moveBody(b,Math.min(1/30,d/4));}assert.fail('frontier service blocked '+x+','+z+' from '+b.p.x+','+b.p.z);}
 for(const [id,old,at,turn,anchor,route,label,line,tris,bytes] of cases){
  const row=rows.find(q=>q.id===id),profile=manifest.find(a=>a.id===id);
  assert.deepEqual(row.at,at);assert.equal(row.turn,turn);assert.equal(row.range,45);assert.deepEqual(row.boxes,[[...profile.boundsM[0],...profile.boundsM[1]]]);
  assert.ok(Math.hypot(at[0]-anchor[0],at[1]-anchor[1])<Math.hypot(old[0]-anchor[0],old[1]-anchor[1]));
  const [box]=placedBoxes(row.boxes,[...at.slice(0,1),height(...at),at[1]],turn);
  assert.ok(!boxes.some(b=>b.x0<box.x1&&b.x1>box.x0&&b.z0<box.z1&&b.z1>box.z0&&b.y0<box.y1&&b.y1>box.y0+.35),'native exact fit');
  const oldCollision=W.solid(old[0],height(...old)+.5,old[1],.2,.5).length;
  native.update(.1,V3(anchor[0],1.7,anchor[1]));assert.equal(await native.ready,1);
  const [obj]=native.group.children;assert.equal(obj.userData.placementId,id);assert.equal(obj.userData.assetVariantId,id);assert.equal(obj.userData.testVariant,KHARUUN_VARIANTS[id]);assert.deepEqual(obj.position.toArray(),[at[0],0,at[1]]);
  assert.equal(W.solid(old[0],height(...old)+.5,old[1],.2,.5).length,oldCollision,'old decorative site gains no invisible obstruction');assert.ok(W.solid(at[0],.5,at[1],.2,.5).length);
  let rendered=0,draws=0;const source=await lib.get(id),meshes=[],owned=new Set(),geos=new Set();
  obj.traverse(m=>{if(m.isMesh){draws++;rendered+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;meshes.push(m);geos.add(m.geometry);}});
  source.scene.traverse(m=>{if(m.isMesh){const actual=meshes.find(q=>q.geometry===m.geometry&&q.material.name===m.material.name);assert.ok(actual);if(actual.material!==m.material)owned.add(actual.material);}});
  assert.ok(owned.size);source.release();assert.equal(draws,3);assert.equal(rendered,tris);assert.equal(lib.usage().bytes,bytes);
  const start=route[0],body={p:V3(start[0],height(...start),start[1]),v:V3(),w:.32,h:1.75,ground:true};for(const q of route.slice(1))walk(body,...q);
  me.copy(body.p);const h=[...handles].find(o=>o.label===label);assert.ok(h&&me.distanceTo(h.pos)<.4);h.f();assert.match(dialog.text,line);
  if(id==='irongrave-verifier-desk'){choose('Two undelivered containers were billed twice');assert.equal(G.flags.kharuun.act4.step,3);h.f();choose('Publish an audited, redacted account');assert.equal(G.flags.kharuun.act4.step,4);const disk=upgrade(JSON.parse(JSON.stringify({v:2,story:0,flags:G.flags,credits:G.credits,owned:['kestrel']})),{kestrel:1});assert.equal(disk.flags.kharuun.act4.choice,'audit');assert.equal(disk.flags.kharuun.act4.step,4);}
  let gd=0,md=0;for(const g of geos)g.addEventListener('dispose',()=>gd++);for(const m of owned)m.addEventListener('dispose',()=>md++);
  native.update(.1,V3(2500,500,2500));assert.equal(native.mounted,0);assert.equal(obj.parent,null);assert.equal(lib.usage().bytes,0);assert.equal(gd,geos.size);assert.equal(md,owned.size);assert.equal(W.solid(at[0],.5,at[1],.2,.5).length,0,'new fixture collider evicted');
 }
 native.dispose();assert.equal(parent.children.length,0);unload();
 console.log('Three native frontier service fittings relocated beside real callbacks; ordinary walks, original inquiry save and complete lease/collider eviction PASS');
}
rmBoxes();rmFloor();

// Exercise actual surface registration lifecycle rather than merely graph descriptors.
G.flags={kharuun:{step:0}};G.zone='kharuun';G.mode='foot';G.places=surfaceFor('kharuun').regions();handles=new Set();surfaceFor('kharuun').load();const town=G.places.find(q=>q.id==='irongrave');const glass=G.places.find(q=>q.id==='glass'),red=G.places.find(q=>q.id==='redscar');assert.ok(red.people.length>0&&red.people.length<=12);assert.ok(glass.people.length>0&&glass.people.length<=12);assert.ok(town.people.length>0&&town.people.length<=12&&town.links.some(q=>q.length),'live shared frontier civilian graph');surfaceFor('kharuun').unload();assert.equal(town.people.length,0);assert.equal(glass.people.length,0);assert.equal(red.people.length,0);assert.equal(handles.size,0);assert.equal(roots.kharuun.children.length,0);

// New green districts are native recovery and acquisition locations, not
// scenery-only additions. Use the actual shared movement and save systems.
const {GREEN,GREEN_ROADS,GREEN_GRADES,greenRoadGrade}=await import('../js/khgreen-data.js'),{buildGreen}=await import('../js/khgreen-geometry.js');
const {createGreenCampaign}=await import('../js/khgreen-campaign.js'),{greenState,greenAct}=await import('../js/khgreen-state.js');
const {merchant}=await import('../js/merchants.js');
const old={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7}};
G.flags={kharuun:JSON.parse(JSON.stringify(old)),unrelated:{ok:true}};G.credits=4000;G.zone='kharuun';G.mode='foot';G.player={alive:true,pos:V3(),hp:50,maxHp:100};R.rpgLoad(undefined);handles=new Set();
G.api.playerPos=()=>G.player.pos;let shop;G.api.shop=id=>shop=id;ui.banner=noop;
const workGreen=createGreenCampaign();
const point=(i,k)=>{const p=GREEN[i][k];return V3(p.x,height(p.x,p.z),p.z);};
function greenPress(t,i,k){const h=[...handles].find(q=>q.label===t);assert.ok(h,t);G.player.pos.copy(point(i,k));h.f();}
greenPress('Talk to Merchant representative Vela Norr',0,'contact');choose('Open The Common Step');assert.match(workGreen.objective().title,/Common Step/);
greenPress('Read Aureate Terrace maintenance record',0,'record');choose('Record the independently witnessed count');
greenPress('Talk to Merchant representative Vela Norr',0,'contact');choose('Keep independent matched public entries');
greenPress('Read Highwater Court maintenance record',1,'record');choose('Record the independently witnessed count');
greenPress('Talk to Civic Custodian Oren Vale',1,'contact');choose('Prioritize the household reserve with maintenance protection');
greenPress('Talk to Merchant representative Vela Norr',0,'contact');choose('Recognize a cooperative supply term');
assert.equal(G.credits,4730);assert.equal(G.flags.kharuun.green.term,'cooperative');for(const k of ['step','choice','act2','act3','act4','act5'])assert.deepEqual(G.flags.kharuun[k],old[k]);assert.equal(G.flags.unrelated.ok,true);
greenPress('Talk to Merchant representative Vela Norr',0,'contact');assert.match(dialog.text,/cooperative posts/);choose('Invite Vela as your recurring local contact');
greenPress('Read Aureate Terrace unmarked field record',0,'secret');choose('Record the separate observation');greenPress('Read Highwater Court unmarked field record',1,'secret');choose('Record the separate observation');
greenPress('Talk to Merchant representative Vela Norr',0,'contact');choose('Accept the daily Green Delivery Register');assert.match(workGreen.objective().title,/Green delivery/);
greenPress('Read Highwater Court maintenance record',1,'record');choose('Record the dated delivery observation');
greenPress('Talk to Merchant representative Vela Norr',0,'contact');choose('File the checked Green Delivery Register');
assert.equal(G.credits,4945);assert.equal(G.flags.kharuun.green.visits,1);greenPress('Talk to Merchant representative Vela Norr',0,'contact');assert.ok(!dialog.opts.some(x=>x.t.includes('Accept the daily')));
for(let i=0;i<2;i++){const {id,name}=GREEN[i];greenPress('Browse '+name+' Provisions',i,'market');assert.equal(shop,id+'-supply');assert.equal(merchant(shop).place,id);assert.ok(surfaceFor('kharuun').chart().places.some(p=>p.id===id));}
// Replay both original branches via the ordinary dialogue callbacks, without
// changing the production decision, rewards or state authority.
const beforeAlcove=JSON.parse(JSON.stringify(G.flags));
greenPress('Talk to Merchant representative Vela Norr',0,'contact');choose('Keep the shaded public seating alcove');
assert.equal(G.flags.kharuun.green.alcove,'seats');
greenPress('Talk to Merchant representative Vela Norr',0,'contact');assert.match(dialog.text,/shaded public seat/);
const seatsFlags=JSON.parse(JSON.stringify(G.flags));
G.flags=beforeAlcove;
greenPress('Talk to Merchant representative Vela Norr',0,'contact');choose('Reserve the alcove for cooperatively posted supplies');
greenPress('Talk to Civic Custodian Oren Vale',1,'contact');choose('Set up a public engineering study bench');
assert.equal(G.flags.kharuun.green.alcove,'supplies');assert.equal(G.flags.kharuun.green.court,'study');assert.equal(greenAct(G.flags.kharuun.green,'alcove','seats',4),null);assert.equal(greenAct({},'court','study',4),null);
const savedGreen=upgrade(JSON.parse(JSON.stringify({v:2,story:0,flags:G.flags,credits:G.credits,owned:['kestrel']})),{kestrel:1});assert.equal(savedGreen.flags.kharuun.green.alcove,'supplies');assert.equal(savedGreen.flags.kharuun.green.court,'study');assert.equal(savedGreen.flags.kharuun.green.term,'cooperative');assert.equal(savedGreen.flags.kharuun.green.seen,3);assert.equal(savedGreen.flags.kharuun.green.adviser,true);assert.equal(savedGreen.flags.kharuun.act5.choice,'brokered');
for(const a of ['local','shared'])for(const b of ['essential','work'])for(const c of ['cooperative','civic','review']){let f;for(const [k,v] of [['start',null],['read1',null],['account',a],['read2',null],['allocation',b],['term',c]]){f=greenAct(f,k,v,4);assert.ok(f,k);}assert.equal(f.step,6);assert.equal(f.term,c);assert.equal(greenAct(f,'term',c,4),null);}
assert.equal(greenAct({},'start',null,3),null);assert.equal(greenState({step:6}).step,2);
workGreen.dispose();assert.equal(handles.size,0);
const builtGreen=buildGreen(),greenBoxes=[...builtGreen.boxes,...boxes];
for(const q of GREEN){
 const p=surfaceFor('kharuun').regions().find(p=>p.id===q.id);assert.ok(p&&p.pads[0].y===q.y);
 for(const k of ['pad','spawn','contact','record','market','home','secret']){const {x,z}=q[k],y=height(x,z),r=k==='pad'?8:.4;assert.ok(axisDist(x,z)<EDGE-60);assert.ok(Math.abs(y-q.y)<.5,k+' uneven '+q.id);assert.ok(!greenBoxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<y+1.6&&b.y1>y+.12),'green obstacle '+q.id+' '+k);}
}
builtGreen.update(V3(1640,20,545));assert.equal(builtGreen.groups.filter(q=>q.fixed.visible).length,1);assert.ok(builtGreen.groups.every(q=>q.fixed.visible!==q.silhouette.visible));
assert.equal(builtGreen.groups[0].variants[1].visible,true);assert.equal(builtGreen.groups[0].variants[0].visible,false);builtGreen.update(V3(1940,20,565));assert.equal(builtGreen.groups[1].variants[1].visible,true);assert.equal(builtGreen.groups[1].variants[0].visible,false);G.flags.kharuun.green.court='garden';builtGreen.update(V3(1940,20,565));assert.equal(builtGreen.groups[1].variants[0].visible,true);G.flags.kharuun.green.court='study';
builtGreen.update(V3(0,900,0));assert.ok(builtGreen.groups.every(q=>q.silhouette.visible&&!q.fixed.visible));
const floorGreen=W.setFloor('kharuun',height),boxGreen=W.addProvider('kharuun',(x,z,r,out)=>{for(const b of greenBoxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);});
for(const road of GREEN_ROADS)for(const route of [road,[...road].reverse()]){
 const [a,b]=route,yaw=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1])),v=makeGround('rover','kharuun',V3(a[0],height(a[0],a[1])+.74,a[1]),yaw);v.parked=false;let i=1,frames=0;
 while(i<route.length&&frames<5000){const [x,z]=route[i],dx=x-v.pos.x,dz=z-v.pos.z,d=Math.hypot(dx,dz);if(d<3.2){i++;continue;}const f=V3(0,0,-1).applyQuaternion(v.q),cross=(f.x*dz-f.z*dx)/d,dot=(f.x*dx+f.z*dz)/d,steer=Math.max(-1,Math.min(1,Math.atan2(cross,dot)*1.5));driveGround(v,.05,{steer,throttle:d<15||Math.abs(steer)>.25?.35:.85});assert.ok(Math.abs(v.pos.y-v.D.rest-height(v.pos.x,v.pos.z))<.6);frames++;}
 assert.equal(i,route.length,'green road '+JSON.stringify({route,i,stuck:v.pos.toArray()}));removeVehicle(v);
}
function greenWalk(body,x,z){for(let i=0;i<2600;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.28)return;body.v.set(dx/d*4,-.25,dz/d*4);W.moveBody(body,Math.min(.033,d/4));}assert.fail('green walk blocked '+JSON.stringify({x,z,actual:body.p.toArray()}));}
for(const q of GREEN){const body={p:V3(q.spawn.x,q.y,q.spawn.z),v:V3(),w:.32,h:1.75,ground:true};greenWalk(body,q.x,q.z);greenWalk(body,q.contact.x,q.contact.z);greenWalk(body,q.x,q.z);greenWalk(body,q.market.x,q.market.z);greenWalk(body,q.x,q.z);greenWalk(body,q.home.x,q.home.z-9);greenWalk(body,q.home.x,q.home.z);greenWalk(body,q.home.x,q.home.z-11);greenWalk(body,q.x,q.z);}
// Actual measured public amenity routes from the common plaza, keeping
// the owner's ordinary controller clear of merchant counters and walls.
for(const [i,route] of [[0,[[0,34],[15,34],[25,34],[32,34]]],[1,[[-29,0],[-36,10],[-36,18],[-36,24],[-36,26]]]]){const q=GREEN[i],body={p:V3(q.x,q.y,q.z),v:V3(),w:.32,h:1.75,ground:true};for(const [x,z] of route)greenWalk(body,q.x+x,q.z+z);}
// Actual approved canopy reuses the exact existing ceramic model; mount
// through the production lease resolver along the same native route.
{
 const {readFile}=await import('node:fs/promises'),{THREE}=await import('../js/core.js'),
  {placeAssets}=await import('../js/asset-places.js'),{GREEN_PLACES}=await import('../js/khdressing.js'),
  {createAssetLibrary,acquireRegional}=await import('../js/asset-library.js'),
  {KHARUUN_VARIANTS}=await import('../js/regional-asset-variants.js');
 const lib=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const f=await readFile(new URL(u.pathname.slice(1),new URL('../',import.meta.url)));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};}});
 const a=GREEN[0],row=GREEN_PLACES.find(q=>q.id==='chandra-garden-arcade'&&q.at[0]===a.x+32&&q.at[1]===a.z+29);
 assert.ok(row);assert.equal(row.range,42);assert.equal(row.boxes.length,3);
 const bench=greenBoxes.find(b=>b.x0===a.x+32-3.6&&b.z0===a.z+29-1.1);
 assert.ok(bench,'original public bench collision retained');
 const region=acquireRegional(KHARUUN_VARIANTS,lib.get,{listing:lib.listing}),parent=new THREE.Group();
 let arcadeQuality=0;
 const native=placeAssets({parent,zone:'kharuun',rows:GREEN_PLACES,ground:height,quality:()=>arcadeQuality,manifest:lib.listing,acquire:async id=>{const l=await region(id);l.scene.userData.testVariant=l.variant?.id;return l;}});
 const cam=V3(a.x+32,a.y+1.7,a.z+34);native.update(.1,cam);await native.ready;
 const shade=native.group.children.find(o=>o.userData.placementId===row.id&&o.position.x===row.at[0]&&o.position.z===row.at[1]);
 assert.ok(shade?.visible,'native canopy mounted above existing alcove');assert.equal(shade.userData.testVariant,KHARUUN_VARIANTS[row.id]);
 let tris=0,draws=0;shade.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 assert.equal(draws,3);assert.equal(tris,216);assert.equal(shade.userData.assetVariantId,'chandra-garden-arcade');
 const bounds=new THREE.Box3().setFromObject(shade);assert.ok(bounds.min.x<bench.x0&&bounds.max.x>bench.x1&&bounds.min.z<bench.z0&&bounds.max.z>bench.z1,'shade covers original bench');
 assert.ok(W.solid(row.at[0],a.y+1,row.at[1]-1.6,.2,.7).length,'actual central rear pier collision');
 assert.equal(W.solid(row.at[0]+1.8,a.y+1,row.at[1]-1.6,.2,.7).length,0,'open pier passage');
 arcadeQuality=2;native.update(.1,cam);await native.ready;
 const detailed=native.group.children.find(o=>o.userData.placementId===row.id&&o.position.x===row.at[0]&&o.position.z===row.at[1]);
 assert.equal(detailed.userData.assetVariantId,'chandra-garden-arcade-high');assert.equal(detailed.userData.testVariant,KHARUUN_VARIANTS[row.id]);
 assert.deepEqual(new THREE.Box3().setFromObject(detailed),bounds);assert.equal(shade.parent,null);
 let highTriangles=0,highDraws=0;detailed.traverse(o=>{if(o.isMesh){highDraws++;highTriangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 assert.equal(highDraws,3);assert.equal(highTriangles,2576);
 assert.ok(W.solid(row.at[0],a.y+1,row.at[1]-1.6,.2,.7).length);assert.equal(W.solid(row.at[0]+1.8,a.y+1,row.at[1]-1.6,.2,.7).length,0);
 const suppliesFlags=G.flags;
 for(const [state,flags] of [['seats',seatsFlags],['supplies',suppliesFlags]]){
  G.flags=flags;builtGreen.update(cam);
  assert.equal(G.flags.kharuun.green.alcove,state);
  assert.equal(builtGreen.groups[0].variants[0].visible,state==='seats');assert.equal(builtGreen.groups[0].variants[1].visible,state==='supplies');
  const body={p:V3(a.x,a.y,a.z),v:V3(),w:.32,h:1.75,ground:true};
  for(const [x,z] of [[0,34],[15,34],[25,34],[32,34],[32,31],[36,31],[36,34],[32,34]])greenWalk(body,a.x+x,a.z+z);
  assert.equal(W.solid(row.at[0],a.y+.5,row.at[1],.32,.5).length>0,true,'original bench still solid in both allocations');
 }
 G.flags=suppliesFlags;
 native.update(.1,V3(2500,500,2500));assert.equal(native.mounted,0);assert.equal(lib.usage().bytes,0);assert.equal(lib.usage().triangles,0);
 native.dispose();assert.equal(parent.children.length,0);
 console.log('Aureate actual shaded public alcove, both ordinary dialogue allocations, Low 216 / High 2576 triangles / 3 draws, eight-waypoint walk, collision and eviction passed');
}
boxGreen();floorGreen();builtGreen.roadMesh.geometry.dispose();for(const q of builtGreen.groups)q.g.traverse(o=>o.geometry?.dispose());for(const m of builtGreen.owned)m.dispose();
console.log('ok green precincts: three durable decisions, full acquisition, save/reward protection, two discoveries, daily route, actual road/door collision and unchanged original regional states');

// The three Ashwater contacts previously submitted one mesh for each of
// thirteen joints. The scoped render batch must preserve all original
// geometry, shading, transforms, animation, interaction and disposal.
{
 const {THREE}=await import('../js/core.js'),{createStory}=await import('../js/khstory.js'),{animatePerson,figureMat}=await import('../js/people.js');
 const {compactAshwaterContact}=await import('../js/kh-cast-render.js');
 G.flags={kharuun:{step:0}};G.zone='kharuun';G.mode='foot';handles=new Set();
 const story=createStory();let disposedGeometry=0,disposedTexture=0,sourceDisposals=0,vertices=0;
 const tracked=[];
 for(const n of story.cast){
   const g=n.group,m=g.children.find(o=>o.isSkinnedMesh);assert.ok(m,n.id+' real one-draw contact');
   const source=m.skeleton.bones.map(b=>b.parent),attrs=m.geometry.attributes;
   assert.equal(source.length,13);assert.equal(m.material,figureMat);assert.ok(m.castShadow&&m.receiveShadow);
   assert.ok(source.every(s=>!s.visible&&s.material===m.material));
   let draws=0;g.traverseVisible(o=>{if(o.isMesh)draws++;});assert.equal(draws,1);
   let at=0;
   for(let k=0;k<source.length;k++){
     const a=source[k].geometry.attributes,ct=a.position.count;
     for(const key of ['position','color','normal'])assert.deepEqual(attrs[key].array.subarray(at*3,(at+ct)*3),a[key].array,n.id+' exact '+key);
     for(let j=0;j<ct;j++){assert.equal(attrs.skinIndex.getX(at+j),k);assert.equal(attrs.skinWeight.getX(at+j),1);assert.equal(attrs.skinWeight.getY(at+j),0);assert.equal(attrs.skinWeight.getZ(at+j),0);assert.equal(attrs.skinWeight.getW(at+j),0);}
     at+=ct;
   }
   vertices+=at;assert.equal(attrs.position.count,at);assert.equal(at%3,0);
   const p=new THREE.Vector3(),q=p.clone(),normal=p.clone(),sn=p.clone(),local=p.clone(),nb=new THREE.Matrix3(),nm=new THREE.Matrix3(),model=new THREE.Matrix4(),inv=new THREE.Matrix4();
   // Current idle/talk animator poses, translated and rotated by the
   // existing named NPC placement. Verify every vertex in world space.
   for(const state of [{},{talk:1},{talk:1},{}]){
     for(let i=0;i<15;i++)animatePerson(g,state,1/30);
     g.updateMatrixWorld(true);m.skeleton.update();let i=0;
     inv.copy(m.matrixWorld).invert();
     // The rigid normal skin matrix followed by the normal matrix is the
     // original source-world normal transform, including uniform height.
     for(const s of source){
       model.multiplyMatrices(inv,s.matrixWorld);nb.setFromMatrix4(model);nm.getNormalMatrix(m.matrixWorld);
       for(let j=0;j<s.geometry.attributes.position.count;j++,i++){
         p.fromBufferAttribute(attrs.position,i);q.copy(p).applyMatrix4(s.matrixWorld);
         m.applyBoneTransform(i,p);local.copy(p);p.applyMatrix4(m.matrixWorld);assert.ok(p.distanceTo(q)<1e-5,n.id+' exact animated vertex');
         assert.ok(m.boundingSphere.containsPoint(local),n.id+' gesture remains in cull bounds');
         normal.fromBufferAttribute(attrs.normal,i).applyMatrix3(nb).applyMatrix3(nm).normalize();
         sn.fromBufferAttribute(s.geometry.attributes.normal,j).applyMatrix3(new THREE.Matrix3().getNormalMatrix(s.matrixWorld)).normalize();
         assert.ok(normal.distanceTo(sn)<1e-5,n.id+' exact animated normal');
       }
     }
   }
   m.geometry.addEventListener('dispose',()=>disposedGeometry++);m.skeleton.computeBoneTexture();
   m.skeleton.boneTexture.addEventListener('dispose',()=>disposedTexture++);
   for(const s of source)s.geometry.addEventListener('dispose',()=>sourceDisposals++);
   tracked.push([g,m,source]);
 }
 for(const [label,name] of [['Talk to Warden Hadda Roun','Warden Hadda Roun'],['Talk to Juno Karsh','Juno Karsh'],['Talk to Nim Tarry','Nim Tarry']]){
   const handle=[...handles].find(h=>h.label===label);assert.ok(handle);handle.f();assert.equal(dialog.name,name);
 }
 story.dispose();assert.equal(handles.size,0);assert.equal(roots.kharuun.children.length,0);assert.equal(disposedGeometry,3);assert.equal(disposedTexture,3);assert.equal(sourceDisposals,0);
 for(const [g,m,parts] of tracked){assert.equal(m.parent,null);assert.ok(parts.every(p=>p.visible));const before=compactAshwaterContact(g);before();before();assert.ok(parts.every(p=>p.visible));}
 // Changed/multi-material appearance must keep its original rendering.
 const ordinary=new THREE.Group(),other=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial());ordinary.add(other);const release=compactAshwaterContact(ordinary);assert.ok(other.visible);release();other.geometry.dispose();other.material.dispose();
 console.log('ok Ashwater 39 → 3 rigid-joint draws, exact '+vertices+' vertices / normals / colors, all three named dialogue routes, bone texture and geometry release, unsupported layout fallback');
}

// Warm subdivision parents must survive at a stable camera, so the old
// eviction interval cannot continually rebuild the same active terrain.
{
  const { buildScene } = await import('../js/khscene.js');
  const scene = buildScene();
  const eye = V3(1500, height(1500, 300) + 1.7, 300);
  const tiles = () => scene.group.children.filter(o => o.geometry?.hasAttribute('aSand'));
  for (let i = 0; i < 100; i++) scene.update(0, eye, 0, 2);
  const warm = tiles();
  assert.ok(warm.length > 60);
  assert.equal(new Set(warm.map(o => o.geometry.index.array.buffer)).size, 1);
  assert.equal(new Set(warm.map(o => o.geometry.index)).size, warm.length);
  for (let i = 0; i < 180; i++) scene.update(0, eye, 0, 2);
  assert.deepEqual(tiles(), warm, 'no allocation or eviction at a stable camera');
  const highVisible = warm.filter(o => o.visible).length;
  for (let i = 0; i < 100; i++) scene.update(0, eye, 0, 0);
  assert.ok(tiles().filter(o => o.visible).length < highVisible, 'Low uses coarser terrain');
  assert.ok(tiles().length < warm.length, 'the previous active tier is evicted');
  // Original High near-tile sampling is authoritative for the visual floor
  // approximation. Low must not halve that sampling around the player: the
  // previous 200m minimum caused metre-scale errors on the native terraces.
  const {THREE}=await import('../js/core.js');
  for(const [x,z] of [[1740,330],[1820,400],[700,120]]){
    const eye=V3(x,height(x,z)+1.7,z),results=[];
    for(const q of [2,0,1,3]){
      for(let i=0;i<150;i++)scene.update(0,eye,0,q);
      scene.group.updateMatrixWorld(true);
      const visible=tiles().filter(o=>o.visible),samples=[];
      for(let dx=-12;dx<=12;dx++)for(let dz=-12;dz<=12;dz++){
        const ray=new THREE.Raycaster(V3(x+dx,1000,z+dz),V3(0,-1,0),0,2000);
        const hit=ray.intersectObjects(visible,false)[0];assert.ok(hit,'native visible floor sample');
        samples.push(hit.point.y);
      }
      assert.equal(samples.length,625);
      if(results.length)assert.deepEqual(samples,results[0],'near grounded terrain geometry retained at quality '+q);
      results.push(samples);
    }
    const errors=results[0].map((y,i)=>Math.abs(y-height(x-12+Math.floor(i/25),z-12+i%25)));
    console.log('625 matched near floor ray samples all four presets',JSON.stringify({x,z,maxError:Math.max(...errors),meanError:errors.reduce((s,e)=>s+e,0)/625}));
  }
  // Native production civilian entities and the local campaign's actual
  // lifecycle, using the full authored Kharuun scene boxes and terrain floor.
  {
    const W=await import('../js/world.js'),{spawnShips,removeEnts,updateCombat}=await import('../js/combat.js');
    const {createSaves,stow,unstow}=await import('../js/saves.js'),{VEH}=await import('../js/ships.js');
    const original={zone:G.zone,mode:G.mode,flags:G.flags,credits:G.credits,ents:G.ents,player:G.player,story:G.story,cam:G.cam,slow:G.slow,heat:G.heat,prologueActive:G.prologueActive,crossing:G.crossing};
    const api=G.api,oldHandles=handles,rootCount=roots.kharuun.children.length,me=V3(GREEN[0].x,height(GREEN[0].x,GREEN[0].z)+1.1,GREEN[0].z);
    Object.assign(G,{zone:'kharuun',mode:'foot',flags:structuredClone(original.flags),ents:[],player:{alive:true,pos:me},story:99,cam:{position:me},slow:1,heat:0,prologueActive:false,crossing:false});
    handles=new Set();G.api={...api,spawnShips,removeEnts,playerPos:()=>me};const undoB=W.addProvider('kharuun',(x,z,r,out)=>{for(const b of scene.boxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);}),undoF=W.setFloor('kharuun',height);
    const traffic=createGreenCampaign(),civ=()=>G.ents.filter(e=>e.kind==='ship'&&e.faction==='civil'&&e.alive);
    try{
      traffic.update(.1,me);
      assert.equal(civ().length,1,'native green precinct has visible passive regional traffic');
      const {GREEN_TRAFFIC_ROUTES,greenTrafficRouteClear}=await import('../js/kh-green-traffic.js');
      for(const route of GREEN_TRAFFIC_ROUTES)assert.ok(greenTrafficRouteClear(route),'full native terrain/box route clearance '+route.name);
      const first=civ()[0],start=first.pos.clone(),seen=new Set(),removed=new Set();let peak=0,moved=false,arrived=false,peakDraws=0,peakTriangles=0;
      for(let i=0;i<2400;i++){
        updateCombat(.05);for(const e of civ()){seen.add(e);assert.ok(e.passive&&!e.mission&&!e.keep);if(e.arrived)arrived=true;if(e===first&&e.pos.distanceTo(start)>50)moved=true;
          assert.equal(W.solid(e.pos.x,e.pos.y,e.pos.z,e.r).length,0,'native moving craft clear of terrain objects');
          assert.ok(e.pos.y-height(e.pos.x,e.pos.z)>e.r,'native moving craft clear of terrain');
        }
        traffic.update(.05,me);peak=Math.max(peak,civ().length);
        let draws=0,triangles=0;for(const e of civ())e.group.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
        peakDraws=Math.max(peakDraws,draws);peakTriangles=Math.max(peakTriangles,triangles);
        for(const e of seen)if(e.removed)removed.add(e);
        assert.ok(civ().length<=2);assert.equal(new Set(civ().map(e=>e.type)).size,civ().length,'one craft per native lane');
      }
      assert.ok(moved&&arrived&&removed.size>0,'ordinary passive ship AI moves, reaches destination and local lifecycle retires it');
      assert.deepEqual([...new Set([...seen].map(e=>e.type))].sort(),['freighter','shuttle']);
      assert.equal(peak,2);assert.ok(peakDraws<=4);assert.ok(peakTriangles>0);
      for(const e of removed)assert.ok(!e.group.parent&&!G.ents.includes(e),'retired group and native entity both detached');
      // Load a different actual Format-2 flags object, even within Kharuun.
      const store=new Map(),disk=createSaves({ls:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},ships:VEH});
      assert.ok(disk.write(1,stow({v:2,story:1,ship:'kestrel',last:'aureate-terrace',lastZone:'kharuun',flags:G.flags,credits:G.credits})));
      const previous=civ(),snapshot=disk.read(1);G.flags=unstow(snapshot,80).flags;traffic.update(.05,me);
      assert.equal(civ().length,0);for(const e of previous)assert.ok(!e.group.parent);
      // Respect existing civilian caps; a local generator must not add to a saturated zone.
      const other=spawnShips('shuttle','civil',5,me.clone().add(V3(0,250,0)),{spread:0,passive:true});
      traffic.update(.1,me);assert.equal(civ().length,5);removeEnts(other);
      traffic.update(1,me);for(let i=0;i<15&&!civ().length;i++)traffic.update(1,me);assert.ok(civ().length>0);
      traffic.update(.05,V3(0,0,0));assert.equal(civ().length,0,'leaving green precinct clears traffic without touching Ashwater');
      traffic.update(.05,me);assert.ok(civ().length);G.zone='city';traffic.update(.05,me);assert.equal(civ().length,0,'departure clears local traffic');
      G.zone='kharuun';G.prologueActive=true;traffic.update(.05,me);assert.equal(civ().length,0);G.prologueActive=false;
      traffic.update(.05,me);assert.ok(civ().length);assert.equal(G.credits,original.credits);
      console.log('PT030 actual native green district civilian route simulation',JSON.stringify({peak,peakDraws,peakTriangles,retired:removed.size,types:[...new Set([...seen].map(e=>e.type))],slotCleanup:true,departureCleanup:true}));
    }finally{traffic.dispose();removeEnts(G.ents.slice());undoB();undoF();G.api=api;handles=oldHandles;Object.assign(G,original);}
    assert.equal(roots.kharuun.children.length,rootCount,'actor lifecycle leaves no mounted groups after repeated travel and dispose');
  }
  scene.dispose();
}
