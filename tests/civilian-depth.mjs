// Actual mounted Halden graph + actual crowd update; pure commerce greetings
// and Format-2 round-trip. No GPU/device acceptance is inferred.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);
}`));
const noop=()=>{}, ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
const element=()=>({style:{},children:[],appendChild:noop,addEventListener:noop,setAttribute:noop,classList:{add:noop,remove:noop,toggle:noop},getContext:()=>ctx});
globalThis.document={createElement:element,getElementById:element,body:element(),head:element(),addEventListener:noop};
globalThis.window=globalThis;globalThis.addEventListener=noop;globalThis.removeEventListener=noop;
globalThis.matchMedia=()=>({matches:false,addEventListener:noop});globalThis.innerWidth=1280;globalThis.innerHeight=720;
const {G,V3,THREE}=await import('../js/core.js');
const {DISTRICTS,buildDistrict}=await import('../js/districts.js');
const {linkNodes,populate,updateCrowd,initCrowd,lineFor}=await import('../js/crowd.js');
const {routinePlan,seedCivilianRoutine,nextCivilianStop,civilGreeting,counterGreeting,recycledRoutine}=await import('../js/civilian-routines.js');
const {env,CH}=await import('../js/city.js');
const {upgrade}=await import('../js/saves.js');
const C=await import('../js/commerce.js'),R=await import('../js/rpg.js'),{merchant}=await import('../js/merchants.js');
const D=DISTRICTS.find(q=>q.id==='halden'), built=buildDistrict(D,{surfaceRoads:true}), X=(D.cx+.5)*CH, Z=(D.cz+.5)*CH;
const pl={...built,id:D.id,zone:'city',x:X,y:D.y,z:Z,pos:V3(X,D.y,Z),seed:11};
pl.links=linkNodes(pl.nodes,pl.boxes); const plan=routinePlan(pl);
assert.equal(routinePlan(pl),plan,'route tree reused, not per-frame');
assert.deepEqual(Object.keys(plan.stops).sort(), ['clinic','exchange','meal','repair','supplies']);
for(const stop of Object.values(plan.stops)) for(const route of stop.targets){
 assert.equal(route.next[route.target],route.target);
 for(let i=0;i<route.next.length;i++){
   let x=i,steps=0;
   if(route.next[x]<0)continue;
   while(x!==route.target){
     const n=route.next[x];
     assert.ok(pl.links[x].includes(n),'only authored walk graph edges');
     x=n; assert.ok(++steps<=pl.nodes.length,'route reaches destination without cycle');
   }
 }
}
assert.equal(routinePlan({...pl,id:'zenith',zone:'space'}),null);assert.equal(routinePlan({...pl,id:'glass'}),null);
populate(pl); const folk=pl.people, atStart=folk.map(a=>({name:a.name,sp:a.sp,job:a.job,x:a.x,y:a.y,z:a.z,n:a.n,to:a.to})), scheduled=folk.filter(a=>a.routine);
assert.equal(folk.length,Math.min(230,Math.round(built.folk*3.6))); assert.ok(scheduled.length>0 && scheduled.length<folk.length);
assert.ok(scheduled.every(q=>Math.abs(q.ox)<=.04&&Math.abs(q.oz)<=.04));
const comparison={...pl,id:'unplanned'}; populate(comparison);
assert.deepEqual(atStart,comparison.people.map(a=>({name:a.name,sp:a.sp,job:a.job,x:a.x,y:a.y,z:a.z,n:a.n,to:a.to})), 'same original seeded identities, occupations and starting positions');
const fixed={stationary:[0,0,0],job:'mechanic',ox:.3,oz:.3}; assert.equal(seedCivilianRoutine(plan,fixed,0),false,'fixed counter untouched');
const q=scheduled[0], start=q.to;
const r=nextCivilianStop(plan,q,start,.05);
assert.ok(r && pl.links[start].includes(r.next));
const label=q.routine.label, goal=q.routine.goal;
assert.equal(typeof label,'string');assert.ok(goal>=0);
const subsequent=nextCivilianStop(plan,q,goal,.05);
assert.ok(subsequent && subsequent.dwell>=8 && q.routine.at===label && q.routine.goal!==goal,'arrive, wait, choose another destination');
const night=nextCivilianStop(plan,q,goal,.55);assert.ok(night&&q.routine.phase==='rest','late shift changes destination selection');
recycledRoutine(q);assert.equal(q.routine.label,null);
const tiny={id:'halden',zone:'city',nodes:[[0,0,0],[4,0,0],[20,0,0],[24,0,0]],links:[[1],[0],[3],[2]],npcs:[{id:'odessa',x:0,y:0,z:0}]};
const off= {job:'mechanic',ox:0,oz:0};
assert.ok(seedCivilianRoutine(routinePlan(tiny),off,0)); // reachable only in first component for both anchors? ensure no fabricated route
const rr=nextCivilianStop(routinePlan(tiny),off,2,.02);
assert.ok(!rr||tiny.links[2].includes(rr.next));

const scene=new THREE.Scene();initCrowd(scene);
const cam=new THREE.PerspectiveCamera(60,1,.1,1000); cam.position.set(X,1.7,Z+20);cam.lookAt(X,1.5,Z);
Object.assign(G,{cam,places:[pl],zone:'city',mode:'foot',flags:{},time:2,player:null});env.t=.05;env.rain=0;
const player=V3(X,0,Z+20), observed=new Set(), arrived=new Set();let maxMovement=0;
for(let i=0;i<600;i++){
  const prev=scheduled.map(a=>[a.x,a.z]);G.time+=.1;updateCrowd(player,.1);
  scheduled.forEach((a,j)=>{assert.ok(Number.isFinite(a.x+a.y+a.z));if(a.routine.label)observed.add(a.routine.label);if(a.routine.at&&a.wait>0)arrived.add(a.routine.at);maxMovement=Math.max(maxMovement,Math.hypot(a.x-prev[j][0],a.z-prev[j][1]));});
}
assert.ok(observed.size>=3&&arrived.size>=2,'real update drives several work routes and actual dwell stops');
assert.ok(scheduled.some(a=>a.routine.label&&civilGreeting(a,G.flags).includes(a.routine.label) && !a.routine.at));
console.log('ok actual Halden graph and crowd updates:',folk.length,'existing civilians,',scheduled.length,'scheduled,',observed.size,'destinations,',arrived.size,'actual arrival locations');
// Nothing here adds credits, reputation, XP or a new save table; recognizes
// existing meaningful interactions and proven liberation bits.
const person=scheduled.find(a=>a.routine.label), k=`halden/${person.name}`;
const before=G.credits;
G.flags={met:{[k]:1},posts:{halden:7}};
let save=upgrade({v:2,credits:before,story:0,ship:'kestrel',owned:['kestrel'],flags:G.flags},{kestrel:{}});
assert.ok(save);
assert.match(civilGreeting(person,save.flags),/remember/);
assert.match(civilGreeting(person,{posts:{halden:7}}),/three posts/);
assert.equal(G.credits,before);
assert.ok(civilGreeting(person,{met:{[k]:0}})!==civilGreeting(person,save.flags));
assert.equal(civilGreeting({...person,place:'glass'},{}),null);

G.flags={};G.credits=1500;G.cargo={};G.mods=[];G.fleet={};G.ship='kestrel';G.story=0;R.rpgLoad(undefined);
let m=merchant('s_halden'), first=counterGreeting(m,G.flags,false), price=C.listing(m.id).find(q=>q.id==='bitterleaf').price;
assert.equal(C.discover(m.id),true);let bought=C.buy(m.id,'bitterleaf',1);assert.ok(bought.ok);
save=upgrade({v:2,credits:G.credits,story:0,ship:'kestrel',owned:['kestrel'],flags:JSON.parse(JSON.stringify(G.flags))},{kestrel:{}});
assert.equal(save.flags.merch[m.id].seen,1);
assert.notEqual(counterGreeting(m,save.flags,true),first,'return greeting persists with existing merchant discovery');
assert.equal(counterGreeting(merchant('pim'),{},true),null);
assert.match(counterGreeting(m,{},true,-60),/another matter/);
assert.match(counterGreeting(merchant('sable'),{},true,-60),/available/);
G.flags.posts={halden:7}; assert.match(counterGreeting(m,G.flags,true),/price reflects/);
assert.ok(C.listing(m.id).find(q=>q.id==='bitterleaf').price<price,'existing real post discount remains');
assert.equal(C.listing(m.id).find(q=>q.id==='bitterleaf').left,5,'purchase/stock mechanics unchanged');
G.zone='space';updateCrowd(V3(0,0,0),.1);
assert.ok(scene.children.every(ch=>!ch.visible),'crowd root hidden on departure');
console.log('ok actual existing save, merchant buy, return and post consequence, zone visibility');
