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
const {upgrade}=await import('../js/saves.js');const R=await import('../js/rpg.js');
const {CARRY_OPTS,sharedCarryState}=await import('../js/kh-shared-carry.js');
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
 hadda('Open Irongrave’s ledger inquiry');for(const r of FRONTIER){at('Read '+r.name+' receipt');choose('Record the receipt');reload();const saved=JSON.stringify(G.flags),money=G.credits;at('Read '+r.name+' receipt');assert.equal(dialog.name,'Filed delivery receipt');assert.deepEqual(dialog.opts.map(o=>o.t),['Leave']);assert.equal(JSON.stringify(G.flags),saved);assert.equal(G.credits,money);}
 at('Talk to Yard verifier Cato Merr');choose('The receipts prove which person took the fee');assert.equal(G.flags.kharuun.act4.step,2);
 at('Talk to Yard verifier Cato Merr');choose('Two undelivered containers were billed twice');at('Talk to Yard verifier Cato Merr');choose(remedy);reload();hadda('Close Irongrave’s account');assert.equal(G.credits,1680);
 hadda('Convene the water sitting');for(const name of ['Salvage clerk Lio Venn','Route witness Ressa Darr','Yard verifier Cato Merr']){at('Talk to '+name);choose('Record the local maintenance request');reload();}
 hadda(ending);reload();hadda('Enter the final local settlement');reload();assert.equal(G.credits,2520);assert.equal(G.flags.kharuun.act5.step,4);const terms=Object.entries(G.flags.econ.lasting).filter(([key])=>key.startsWith('kharuun-public-water:'));assert.equal(terms.length,3);const choice=G.flags.kharuun.act5.choice,expected={metered:[.90,.98,.98],brokered:[.98,.90,.96],freed:[.97,.96,.90]}[choice];assert.deepEqual(terms.map(([,value])=>value.mul),expected);const prices=await import('../js/economy.js');assert.ok(prices.buyPrice(G.flags,'glass_supply','coolant')<prices.buyPrice({},'glass_supply','coolant'));assert.equal(G.flags.kharuun.act3.choice,'local');assert.equal(world.hadda().opts.length,0);
 for(const [i,t,name,choices,expected] of [
 [0,'A name on the salvage','Salvage clerk Lio Venn',['File the inventory number alone','Return the tag to the clerk unread'],[/household line is blank/,/seal is intact/]],
 [1,'Before the next wash','Route witness Ressa Darr',['Post the observed reading at the supply stall','Keep a dated copy with the route witness'],[/dated chalk mark/,/route book/]],
 [2,'The reclaimed shelves','Yard verifier Cato Merr',['List the parts available for local repair','Reserve them for the next public maintenance inventory'],[/public shelf list/,/public maintenance inventory rather than the private account/]]
 ]){const j=ending==='Broker water under a witnessed term'?1:0;at('Talk to '+name);choose('Offer help: '+t);reload();at('Read '+FRONTIER[i].name+' receipt');choose(choices[j]);reload();
  at('Read '+FRONTIER[i].name+' receipt');assert.match(dialog.text,/not yet certified/);assert.deepEqual(dialog.opts.map(o=>o.t),['Leave']);
  at('Talk to '+name);choose('Close '+t);reload();assert.equal(G.flags.kharuun.act5.side[FRONTIER[i].id].step,3);
  const saved=JSON.stringify(G.flags),money=G.credits,xp=R.rpgSave().xp;at('Read '+FRONTIER[i].name+' receipt');assert.match(dialog.text,expected[j]);assert.deepEqual(dialog.opts.map(o=>o.t),['Leave']);
  at('Talk to '+name);assert.match(dialog.text,expected[j]);assert.deepEqual(dialog.opts.map(o=>o.t),i===1?[CARRY_OPTS.start,'Leave']:['Leave']);assert.ok(!dialog.opts.some(o=>o.t==='Offer help: '+t||o.t==='Close '+t),'original local favor cannot replay');assert.equal(JSON.stringify(G.flags),saved);assert.equal(G.credits,money);assert.equal(R.rpgSave().xp,xp);
 }
 assert.equal(G.credits,2880);at('Inspect the salvage sorting register');assert.match(dialog.text,/household crates/);at('Read the canyon wash notice');assert.match(dialog.text,/cannot promise conditions tomorrow/);unload();
}
// The Shared Carry uses existing water-round transactions, actual native
// handles, an independent optional save field and both durable outcomes.
{
 const {createGreenCampaign}=await import('../js/khgreen-campaign.js');
 const water=await import('../js/local-work.js'),journal=await import('../js/journal.js');
 const settled={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7}};
 assert.deepEqual(sharedCarryState({step:3,seen:1,choice:'paired'}),{step:1,seen:1,choice:null});
 assert.deepEqual(sharedCarryState({step:1,seen:3,choice:'evil'}),{step:2,seen:3,choice:null});
 assert.deepEqual(sharedCarryState({step:4,seen:3,choice:'public'}),{step:0,seen:0,choice:null});
 for(const policy of ['public','paired']){
  G.flags={kharuun:JSON.parse(JSON.stringify(settled))};G.zone='kharuun';G.mode='foot';G.credits=3000;G.journal=undefined;R.rpgLoad(undefined);ui.banner=noop;
  mount();let green=createGreenCampaign();
  const reloadBoth=()=>{const save=upgrade(JSON.parse(JSON.stringify({v:2,story:0,flags:G.flags,credits:G.credits,owned:['kestrel']})),{kestrel:1});green.dispose();unload();G.flags=save.flags;G.credits=save.credits;mount();green=createGreenCampaign();};
  at('Talk to Route witness Ressa Darr');assert.ok(dialog.opts.some(o=>o.t===CARRY_OPTS.start));choose(CARRY_OPTS.start);
  assert.equal(world.objective().title,'The Shared Carry');assert.match(world.objective().text,/Redscar/);G.flags.kharuun.act3.field=1;assert.equal(world.objective(),null,'active existing field survey retains guidance');delete G.flags.kharuun.act3.field;G.flags.kharuun.green={step:1};assert.equal(world.objective(),null,'active existing green inquiry retains guidance');delete G.flags.kharuun.green;
  at('Read the canyon wash notice');let opt=dialog.opts.find(o=>o.t===CARRY_OPTS.redscar);assert.ok(opt.off,'real unfilled reserve cannot certify holding');opt.f();assert.equal(G.flags.kharuun.sharedCarry.seen,0);
  assert.ok(water.fill().ok);assert.ok(water.pour('redscar',20).ok);assert.ok(water.tank('redscar')>=45);
  at('Read the canyon wash notice');opt=dialog.opts.find(o=>o.t===CARRY_OPTS.redscar);assert.ok(!opt.off);me.x+=12;opt.f();assert.equal(G.flags.kharuun.sharedCarry.seen,0,'must remain within native interaction');
  at('Read the canyon wash notice');choose(CARRY_OPTS.redscar);reloadBoth();assert.equal(G.flags.kharuun.sharedCarry.seen,1);assert.match(world.objective().text,/Glass Expanse/);
  at('Inspect the salvage sorting register');assert.ok(dialog.opts.find(o=>o.t===CARRY_OPTS.glass).off);
  assert.ok(water.pour('glass',20).ok);assert.ok(water.tank('glass')>=45);
  at('Inspect the salvage sorting register');choose(CARRY_OPTS.glass);reloadBoth();assert.equal(G.flags.kharuun.sharedCarry.step,2);assert.match(world.objective().text,/Highwater Court/);
  const before=G.credits,xp=R.rpgSave().xp;at('Talk to Civic Custodian Oren Vale');choose(CARRY_OPTS[policy]);reloadBoth();
  assert.deepEqual(G.flags.kharuun.sharedCarry,{step:3,seen:3,choice:policy});assert.equal(G.credits,before+80);assert.equal(R.rpgSave().xp,xp+35);
  for(const k of Object.keys(settled))assert.deepEqual(G.flags.kharuun[k],settled[k],k+' prior local state');
  assert.equal(G.flags.granted['kharuun-shared-carry'],1);assert.ok(journal.unlocked('kharuun-shared-carry-'+policy));
  for(const [k,value] of Object.entries(policy==='public'?{redscar_witness:8,glass_clerk:7,'kharuun-oren':5}:{redscar_witness:5,glass_clerk:5,'kharuun-oren':9})){assert.equal(G.flags.rel[k].seen['shared-carry'],1);assert.equal(G.flags.rel[k].v,value);}
  // Both district witnesses recognize the actual recorded policy and no
  // completed record can award money twice. The green campaign stays intact.
  at('Read the canyon wash notice');assert.match(dialog.text,policy==='public'?/public holding-status report/:/independent dated readiness/);
  at('Inspect the salvage sorting register');assert.match(dialog.text,policy==='public'?/public holding-status report/:/independent dated readiness/);
  at('Talk to Civic Custodian Oren Vale');assert.ok(!dialog.opts.some(o=>o.t===CARRY_OPTS[policy]));assert.equal(G.credits,before+80);assert.equal(world.objective(),null);
  assert.ok(!G.flags.kharuun.green,'activity doesn’t force the green campaign');
  green.dispose();unload();
 }
}
console.log('ok Shared Carry: actual two native tank deliveries, physical record guards, malformed-state recovery, both outcomes, unchanged prior acts, independent reward and persistent regional memory');
const built=buildFrontier(),boxes=[...built.boxes,...MESAS.flatMap(m=>mesaBoxes(m)),...[...boulders(),...farBoulders()].filter(b=>b.s>1.1).map(b=>({x0:b.x-b.s*.72,x1:b.x+b.s*.72,z0:b.z-b.s*.72,z1:b.z+b.s*.72,y0:height(b.x,b.z)-1,y1:height(b.x,b.z)+b.s*.8}))];
built.update(V3(0,900,0));assert.ok(built.groups.every(q=>q.mesh.visible!==q.silhouette.visible),'settlement silhouettes never disappear on approach');
const clear=(x,z,r=.5)=>!boxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<height(x,z)+1.8&&b.y1>height(x,z)+.15);
for(const region of FRONTIER){for(const q of [region.pad,region.spawn,region.contact,region.receipt,region.market]){assert.ok(axisDist(q.x,q.z)<EDGE-60);assert.ok(clear(q.x,q.z,q===region.pad?8:.5),region.id+' '+JSON.stringify(q));}}
for(const route of FRONTIER_ROADS){for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);for(let j=0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;assert.ok(clear(x,z,2.2),'road '+x+','+z);}}}
await import('../js/kharuun.js');const {surfaceFor}=await import('../js/universe.js');assert.equal(surfaceFor('kharuun').regions().length,8);assert.deepEqual(surfaceFor('kharuun').regions().slice(0,6).map(q=>q.id),['ashwater','wells','reach','glass','redscar','irongrave']);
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
const dest=FRONTIER.find(r=>r.id==='irongrave');const walker={p:V3(dest.x-24,0,dest.z+24),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<320;i++){walker.v.set(0,-.4,4);W.moveBody(walker,1/60);}assert.ok(walker.p.z>dest.z+44,'walk into public reclamation hall');assert.ok(surfaceFor('kharuun').chart().places.some(p=>p.id==='irongrave-reclamation'));const salvage=FRONTIER.find(r=>r.id==='glass'),sx=salvage.x+42,sz=salvage.z;const visitor={p:V3(sx,height(sx,sz+23),sz+23),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<320;i++){visitor.v.set(0,-.4,4);W.moveBody(visitor,1/60);}assert.ok(visitor.p.z>sz+43,'walk into Glass Expanse sorting shelter');assert.ok(surfaceFor('kharuun').chart().places.some(p=>p.id==='glass-sorting-shelter'));const canyon=FRONTIER.find(r=>r.id==='redscar'),cx=canyon.x+39,cz=canyon.z;const traveler={p:V3(cx,height(cx,cz-17),cz-17),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<260;i++){traveler.v.set(0,-.4,-4);W.moveBody(traveler,1/60);}assert.ok(traveler.p.z<cz-33,'walk into Redscar watch shelter');assert.ok(surfaceFor('kharuun').chart().places.some(p=>p.id==='redscar-wash-shelter'));rmBoxes();rmFloor();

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
