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
  at('Talk to '+name);assert.match(dialog.text,expected[j]);assert.deepEqual(dialog.opts.map(o=>o.t),['Leave']);assert.equal(JSON.stringify(G.flags),saved);assert.equal(G.credits,money);assert.equal(R.rpgSave().xp,xp);
 }
 assert.equal(G.credits,2880);at('Inspect the salvage sorting register');assert.match(dialog.text,/household crates/);at('Read the canyon wash notice');assert.match(dialog.text,/cannot promise conditions tomorrow/);unload();
}
const built=buildFrontier(),boxes=[...built.boxes,...MESAS.flatMap(m=>mesaBoxes(m)),...[...boulders(),...farBoulders()].filter(b=>b.s>1.1).map(b=>({x0:b.x-b.s*.72,x1:b.x+b.s*.72,z0:b.z-b.s*.72,z1:b.z+b.s*.72,y0:height(b.x,b.z)-1,y1:height(b.x,b.z)+b.s*.8}))];
built.update(V3(0,900,0));assert.ok(built.groups.every(q=>q.mesh.visible!==q.silhouette.visible),'settlement silhouettes never disappear on approach');
const clear=(x,z,r=.5)=>!boxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<height(x,z)+1.8&&b.y1>height(x,z)+.15);
for(const region of FRONTIER){for(const q of [region.pad,region.spawn,region.contact,region.receipt,region.market]){assert.ok(axisDist(q.x,q.z)<EDGE-60);assert.ok(clear(q.x,q.z,q===region.pad?8:.5),region.id+' '+JSON.stringify(q));}}
for(const route of FRONTIER_ROADS){for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);for(let j=0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;assert.ok(clear(x,z,2.2),'road '+x+','+z);}}}
await import('../js/kharuun.js');const {surfaceFor}=await import('../js/universe.js');assert.equal(surfaceFor('kharuun').regions().length,6);
console.log('ok three remedies and endings, persisted receipts and witnesses, payout once and six surface regions');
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
