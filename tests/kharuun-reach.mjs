// Real local Act III dialogue/checkpoints, format-2 serialization, terrain
// and mounted collision descriptors. Player movement inputs here are fixtures.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js',import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':any(),apply:()=>any(),set:()=>true,construct:()=>any()});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),localStorage:{getItem:()=>null,setItem:noop}});
const {G,V3}=await import('../js/core.js'), {roots}=await import('../js/world.js');
const {createAct3}=await import('../js/khact3.js'),{buildReach}=await import('../js/khreach-geometry.js');
const {REACH,REACH_SITES:Q,REACH_TRAIL}=await import('../js/khreach-data.js');
const {height,axisDist,EDGE,boulders,farBoulders,MESAS,mesaBoxes,fence}=await import('../js/khland.js');
const R=await import('../js/rpg.js'),{ui}=await import('../js/ui.js'),{audio}=await import('../js/audio.js'),{upgrade,stow,unstow}=await import('../js/saves.js');
const {journalLoad,journalSave}=await import('../js/journal.js');
let world,handles,dialog,saved,me,saves;
ui.choose=o=>dialog=o;ui.isOpen=()=>!!dialog;ui.toast=noop;audio.sfx=noop;
const cp=()=>upgrade(JSON.parse(JSON.stringify(stow({v:2,story:G.story,flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:journalSave()},mods:G.mods,ship:'kestrel',owned:['kestrel']}))),{kestrel:1});
const playerPos=()=>me.clone();
G.api={playerPos,save:()=>{saved=cp();saves++},shop:id=>{assert.equal(id,'reach_market');dialog=null},interact(o){const h={...o,remove(){handles.delete(h)}};handles.add(h);return h;}};
function mount(){handles=new Set();dialog=null;me=V3();world=createAct3();}
function unload(){world.dispose();assert.equal(handles.size,0);assert.equal(roots.kharuun.children.length,0);}
function reload(){saved=cp();unload();const s=unstow(saved,R.CAP,e=>R.def(e?.id)?.kind!=='quest');G.flags=s.flags;G.credits=s.credits;G.mods=s.mods;R.rpgLoad(s.rpgx.rpg);journalLoad(s.rpgx.journal);mount();}
function pick(label){const btn=dialog?.opts.find(o=>o.t===label);assert.ok(btn,label+' in '+dialog?.text);dialog=null;btn.f?.();}
function at(label){world.update(.01);const h=[...handles].find(h=>h.label===label);assert.ok(h,label);assert.equal(h.zone,'kharuun',label+' active');me.copy(h.pos);h.f();}
function hadda(label){const h=world.hadda();assert.ok(h);const row=h.opts.find(o=>o.t===label);assert.ok(row,label);row.f();}
function state(){return G.flags.kharuun.act3;}

for(const [id,choice] of [['local','Leave the records with the field keepers and their witnesses'],['shared','Lend a redacted record to both settlements'],['meter','File an anonymous copy with the licensed survey office']]){
  Object.assign(G,{zone:'kharuun',mode:'foot',story:8,credits:500,mods:[],ship:'kestrel',owned:['kestrel'],fleet:{},cargo:{},flags:{
    won:true,veyraCampaign:{started:1},arc:{valech:{receipt:1}},orbitalOps:{'kharuun-orbit':{'water-manifest':4}},kharuun:{step:5,act2:{step:5,choice:'deal'},rover:true}}});
  R.rpgLoad(undefined);journalLoad(undefined);saves=0;mount();
  assert.equal(world.hadda(),null,'Act II must be completed normally first');
  G.flags.kharuun.act2.step=6;
  assert.equal(world.objective(),null,'old save not silently drafted');
  assert.match(world.hadda().text,/spring claim in its margin/);hadda('Investigate the Forgotten Reach');
  assert.equal(state().step,1);
  at('Talk to Maera Kett');assert.match(dialog.text,/households received another demand/);pick('I will examine the three stones');reload();
  assert.equal(state().step,2);assert.match(world.objective().text,/three ruin/);
  const labels=['Examine the metal plate','Examine the ringing arch','Examine the listening relief'];
  for(const l of labels){at(l);pick('Record the observation');reload();}
  assert.equal(state().evidence,7);assert.equal(state().step,3);
  at('Talk to Surveyor Tev Dain');assert.match(dialog.text,/fee that the Reach might pay/);pick('An ancient source of water');assert.equal(state().step,3);pick('Leave');
  at('Talk to Surveyor Tev Dain');pick('An old structure with no confirmed water source');
  at('Talk to Maera Kett');assert.match(dialog.text,/revocable account/);assert.ok(dialog.opts.find(o=>o.t===choice)?.note.includes(id==='local'?'refusal':id==='shared'?'equal copies':'Anonymous licensed'));pick(choice);
  assert.equal(state().choice,id);assert.equal(state().step,5);reload();
  const before=G.credits;hadda('Close the Reach account');assert.equal(G.credits-before,620);reload();
  assert.equal(state().step,6);assert.equal(world.objective(),null);assert.equal(G.credits,before+620);
  assert.ok(!world.hadda().opts.some(o=>o.t==='Close the Reach account'));assert.match(world.hadda().text,id==='local'?/can refuse a later survey/:id==='shared'?/loan can be withdrawn/:/permit can be revoked/);assert.ok(journalSave().log.some(e=>e.text.includes('origins remain unresolved')&&e.text.includes(id==='local'?'can refuse a later survey':id==='shared'?'loan can be withdrawn':'permit can be revoked')));
  at('Talk to Perr Tann');pick('Browse wares');
  at('Talk to Maera Kett');pick('Take the field survey');
  for(const l of ['Read the west sample lamp','Read the market sample lamp','Read the south sample lamp']){at(l);pick('Copy the lamp reading');reload();}
  at('Talk to Maera Kett');pick('File the field survey');reload();assert.equal(state().field,4);
  assert.equal(G.credits,before+800);assert.equal(G.flags.veyraCampaign.started,1);
  assert.deepEqual(G.flags.arc.valech,{receipt:1});assert.equal(G.flags.kharuun.rover,true);
  assert.equal(G.flags.orbitalOps['kharuun-orbit']['water-manifest'],4);assert.ok(G.mods.includes('surveyCradle'));
  assert.equal(world.objective(),null);
  // Old completed surveys are not silently enrolled; voluntary follow-up is local.
  assert.equal(state().lampPlan,undefined);
  at('Talk to Perr Tann');assert.ok(!dialog.opts.some(o=>o.t.includes('witness strips')));pick('Leave');
  at('Talk to Maera Kett');pick('Discuss the spare strips with Perr');reload();
  assert.equal(state().lampPlan,'asked');assert.equal(world.objective().title,'The Spare Strips');assert.equal(world.marker().label,'Perr Tann');
  at('Talk to Perr Tann');pick('Leave');assert.equal(state().lampPlan,'asked');
  const choiceLabel=id==='meter'?'Keep the strips at the Reach for the next storm':'Let the road crews borrow the spare witness strips';
  G.flags.kharuun.act2.choice=id==='shared'?'fight':'deal';
  at('Talk to Perr Tann');assert.match(dialog.text,id==='shared'?/canal is clear/:/bucket bargain/);
  const replay=dialog.opts.find(o=>o.t===choiceLabel).f;
  const standing=R.rpgSave().standing.traders, balance=G.credits;
  G.mode='fly';replay();assert.equal(state().lampPlan,'asked');G.mode='foot';
  pick(choiceLabel);replay();assert.equal(R.rpgSave().standing.traders,standing+(id==='meter'?2:4));
  const plan=id==='meter'?'keepers':'drivers';
  assert.equal(state().lampPlan,plan);reload();assert.equal(state().lampPlan,plan);
  assert.equal(world.objective(),null);assert.equal(G.credits,balance);
  at('Talk to Maera Kett');assert.match(dialog.text,id==='meter'?/keep the spare strips/:/road|drivers/);pick('Leave');
  at('Talk to Perr Tann');assert.ok(dialog.opts.some(o=>o.t==='Browse wares'));assert.ok(!dialog.opts.some(o=>o.t===choiceLabel));pick('Browse wares');
  assert.match(world.hadda().text,id==='meter'?/kept the strips/:/lends his spare strips/);
  assert.ok(saves>=11);unload();
  console.log('ok   Act III '+id+', independent field survey and spare strips choice, no Hush prerequisite, save/return, one-time payout');
}

const built=buildReach();
assert.ok(built.triangles<8500 && built.group.children.length===2);
const terrainBoxes=[...built.boxes,...MESAS.flatMap(m=>mesaBoxes(m)),...[...boulders(),...farBoulders()].filter(b=>b.s>1.1).map(b=>({x0:b.x-b.s*.72,x1:b.x+b.s*.72,z0:b.z-b.s*.72,z1:b.z+b.s*.72,y0:height(b.x,b.z)-1,y1:height(b.x,b.z)+b.s*.8}))];
const clear=(x,z,r=.55)=>!terrainBoxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<height(x,z)+1.8&&b.y1>height(x,z)+.15);
for(const [id,q] of Object.entries(Q)){assert.ok(axisDist(q.x,q.z)<EDGE-60,id+' inside basin');assert.ok(clear(q.x,q.z,id==='pad'?8:.5),id+' unobstructed');}
let steep=0, samples=0;
for(let i=1;i<REACH_TRAIL.length;i++){
  const a=REACH_TRAIL[i-1],b=REACH_TRAIL[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);
  let prev=null;for(let j=0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n,y=height(x,z);assert.ok(clear(x,z,2.2),'ground vehicle corridor '+x+','+z);
    if(prev)steep=Math.max(steep,Math.abs(y-prev[2])/Math.hypot(x-prev[0],z-prev[1]));prev=[x,z,y];samples++;}
}
assert.ok(steep<.18,'trail grade '+steep);console.log(JSON.stringify({reachTriangles:built.triangles,collisionBoxes:built.boxes.length,corridorSamples:samples,maxGrade:steep,checks:'passed'}));
// Drive the actual shared Dustrunner controller along the new road in both
// directions with terrain and solid providers; every recorded frame stays
// supported. No teleport between waypoints.
const W=await import('../js/world.js');await import('../js/khrover.js');
const {makeGround,driveGround}=await import('../js/ground.js');
const {removeVehicle}=await import('../js/player.js');
G.vehicles=[];G.zone='kharuun'; const rmFloor=W.setFloor('kharuun',height),rmBoxes=W.addProvider('kharuun',(x,z,r,out)=>{for(const b of terrainBoxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);});
for(const route of [REACH_TRAIL,[...REACH_TRAIL].reverse()]) {
 const [a,b]=route, yaw=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));const v=makeGround('rover','kharuun',V3(a[0],height(a[0],a[1])+.74,a[1]),yaw);v.parked=false;
 let i=1, frames=0;
 while(i<route.length&&frames<5000){
   const [x,z]=route[i],dx=x-v.pos.x,dz=z-v.pos.z,d=Math.hypot(dx,dz);if(d<3.2){i++;continue;}
   const f=V3(0,0,-1).applyQuaternion(v.q), cross=(f.x*dz-f.z*dx)/d,dot=(f.x*dx+f.z*dz)/d;
   const steer=Math.max(-1,Math.min(1,Math.atan2(cross,dot)*1.5));
   driveGround(v,.05,{steer,throttle:d<15||Math.abs(steer)>.25?.35:.85});
   assert.ok(Math.abs(v.pos.y-v.D.rest-height(v.pos.x,v.pos.z))<.6);frames++;
 }
 assert.equal(i,route.length,'actual controller reaches the end');
 console.log('ok   Dustrunner '+route[0].join(',')+' to '+route.at(-1).join(',')+', '+frames+' frames');removeVehicle(v);
}
rmBoxes();rmFloor();

const damaged=upgrade({v:2,story:0,owned:['kestrel'],flags:{kharuun:{step:5,act2:{step:6,choice:'fight'},act3:{step:5,choice:'bad',evidence:7,field:3,samples:9,lampPlan:'drivers'}},unrelated:{safe:1}}},{kestrel:1});
assert.equal(damaged.flags.kharuun.act3.step,4);assert.equal(damaged.flags.kharuun.act3.field,1);assert.equal(damaged.flags.kharuun.act3.samples,undefined);assert.equal(damaged.flags.kharuun.act3.lampPlan,undefined);assert.equal(damaged.flags.unrelated.safe,1);
// Planet registry owns the same physical locations as the chart.
await import('../js/kharuun.js');
const {surfaceFor,orbitFor}=await import('../js/universe.js');
const surface=surfaceFor('kharuun'), reach=surface.regions().find(p=>p.id==='reach'), chart=surface.chart();
assert.ok(orbitFor('kharuun-orbit'));assert.ok(reach&&chart.places.some(p=>p.id==='reach'&&p.x===Q.square.x&&p.z===Q.square.z));
assert.deepEqual(reach.pads[0].toArray(),[Q.pad.x,0,Q.pad.z]);assert.deepEqual(chart.geo.roads.at(-1),REACH_TRAIL);
console.log('ok   registered surface/chart, distinct orbit and real Reach landing site');
