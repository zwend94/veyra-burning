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
const {G,V3,THREE,rng}=await import('../js/core.js');
const {DISTRICTS,buildDistrict}=await import('../js/districts.js');
const {linkNodes,populate,updateCrowd,initCrowd,lineFor}=await import('../js/crowd.js');
const {routinePlan,seedCivilianRoutine,nextCivilianStop,civilGreeting,counterGreeting,recycledRoutine,laneFor,prepareCrowdSpacing,spacedStep,occupiedStop}=await import('../js/civilian-routines.js');
const {env,CH}=await import('../js/city.js');
const {upgrade}=await import('../js/saves.js');
const C=await import('../js/commerce.js'),R=await import('../js/rpg.js'),{merchant}=await import('../js/merchants.js');
const D=DISTRICTS.find(q=>q.id==='halden'), built=buildDistrict(D,{surfaceRoads:true}), X=(D.cx+.5)*CH, Z=(D.cz+.5)*CH;
const pl={...built,id:D.id,zone:'city',x:X,y:D.y,z:Z,pos:V3(X,D.y,Z),seed:11};
pl.links=linkNodes(pl.nodes,pl.boxes); const plan=routinePlan(pl,linkNodes);
assert.equal(routinePlan(pl),plan,'route tree reused, not per-frame');
assert.deepEqual(Object.keys(plan.stops).sort(), ['clinic','exchange','meal','repair','supplies']);
for(const stop of Object.values(plan.stops)) for(const route of stop.targets){
 assert.equal(route.next[route.target],route.target);
 for(let i=0;i<route.next.length;i++){
   let x=i,steps=0;
   if(route.next[x]<0)continue;
   while(x!==route.target){
     const n=route.next[x];
     assert.ok(pl.links[x].includes(n)&&plan.links[x].includes(n),'only authored, clearance-proven walk graph edges');
     x=n; assert.ok(++steps<=pl.nodes.length,'route reaches destination without cycle');
   }
 }
}
const from=plan.links.findIndex(a=>a.length>0),to=plan.links[from][0],one={routine:{variant:0}},two={routine:{variant:0}};
assert.ok(laneFor(plan,one,from,to));assert.ok(laneFor(plan,two,to,from));
assert.ok(Math.hypot(one.ox-two.ox,one.oz-two.oz)>=.72-1e-7,'opposing lane offsets are separated');
const spacingPlan={nodes:[[0,0,0],[4,0,0]]};
const a0={x:0,y:0,z:0,to:1,ox:0,oz:0,routine:{}},a1={x:.8,y:0,z:0,to:1,ox:0,oz:0,routine:{},wait:5};
const pair=[a0,a1];prepareCrowdSpacing(spacingPlan,pair);
assert.ok(spacedStep(spacingPlan,pair,a0,4,0,4,.3)<.1,'following walker slows rather than overlap a stopped colleague');
assert.equal(occupiedStop(spacingPlan,pair,a0),true);
a1.in=true;assert.equal(spacedStep(spacingPlan,pair,a0,4,0,4,.3),.3,'invisible crowd does not block');
// Halden's crossing lane rule is a real swept motion bound, not a test-only
// crowd count or a larger blanket stopping distance for all districts.
const crossing={nodes:[[0,0,0],[4,0,0],[.57,0,4]],crossingClearance:.64};
const entering={x:0,y:0,z:0,to:1,ox:0,oz:0,routine:{}},across={x:.57,y:0,z:.15,to:2,ox:0,oz:0,routine:{}};
prepareCrowdSpacing(crossing,[entering,across]);assert.equal(spacedStep(crossing,[entering,across],entering,4,0,4,.3),0,'crossing disc prevents stepping into a pedestrian');
assert.equal(spacedStep(crossing,[entering,across],entering,-4,0,4,.3),.3,'moving away from the encounter is never blocked');
across.z=.75;prepareCrowdSpacing(crossing,[entering,across]);assert.equal(spacedStep(crossing,[entering,across],entering,4,0,4,.3),.3,'clear separate lane remains passable');

assert.equal(routinePlan({...pl,id:'zenith',zone:'space'}),null);assert.equal(routinePlan({...pl,id:'glass'}),null);
populate(pl); const folk=pl.people, atStart=folk.map(a=>({name:a.name,sp:a.sp,job:a.job,x:a.x,y:a.y,z:a.z,n:a.n,to:a.to})), scheduled=folk.filter(a=>a.routine);
assert.equal(folk.length,Math.min(230,Math.round(built.folk*3.6))); assert.ok(scheduled.length>0 && scheduled.length<folk.length);
assert.ok(scheduled.every(q=>Math.hypot(q.ox,q.oz)<=.6&&plan.links[q.n].includes(q.to)));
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
const off= {job:'mechanic',ox:0,oz:0,n:0,to:1};
assert.ok(seedCivilianRoutine(routinePlan(tiny,()=>tiny.links),off,0)); // reachable only in first component for both anchors? ensure no fabricated route
const rr=nextCivilianStop(routinePlan(tiny),off,2,.02);
assert.ok(!rr||tiny.links[2].includes(rr.next));

const scene=new THREE.Scene();initCrowd(scene);
const cam=new THREE.PerspectiveCamera(60,1,.1,1000); cam.position.set(X,1.7,Z+20);cam.lookAt(X,1.5,Z);
Object.assign(G,{cam,places:[pl],zone:'city',mode:'foot',flags:{},time:2,player:null});env.t=.05;env.rain=0;
const player=V3(X,0,Z+20), observed=new Set(), arrived=new Set();let maxMovement=0;
const randomBefore=Math.random;Math.random=rng(777);
try {for(let i=0;i<600;i++){
  const prev=scheduled.map(a=>[a.x,a.z]);G.time+=.1;updateCrowd(player,.1);
  scheduled.forEach((a,j)=>{assert.ok(Number.isFinite(a.x+a.y+a.z));if(a.routine.label)observed.add(a.routine.label);if(a.routine.at&&a.wait>0)arrived.add(a.routine.at);maxMovement=Math.max(maxMovement,Math.hypot(a.x-prev[j][0],a.z-prev[j][1]));});
}}finally{Math.random=randomBefore}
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
assert.match(counterGreeting(merchant('pim'),{},true),/bowl/);
assert.match(counterGreeting(m,{},true,-60),/another matter/);
assert.match(counterGreeting(merchant('sable'),{},true,-60),/available/);
G.flags.posts={halden:7}; assert.match(counterGreeting(m,G.flags,true),/price reflects/);
assert.ok(C.listing(m.id).find(q=>q.id==='bitterleaf').price<price,'existing real post discount remains');
assert.equal(C.listing(m.id).find(q=>q.id==='bitterleaf').left,5,'purchase/stock mechanics unchanged');
G.zone='space';updateCrowd(V3(0,0,0),.1);
assert.ok(scene.children.every(ch=>!ch.visible),'crowd root hidden on departure');
console.log('ok actual existing save, merchant buy, return and post consequence, zone visibility');

// Reproducible actual-update comparison on the same geometry, seeds, camera,
// and simulated clock. Baseline uses the original non-scheduled walkers
// (same population), not a made-up threshold/budget or fewer people.
function profileCrowd(c) {
  let pairs=0,worst=0,samples=0,all=0,mx=0,updateMs=0;
  const original=Math.random;Math.random=rng(199);
  try {
    G.zone='space';updateCrowd(V3(0,0,0),0);
    Object.assign(G,{cam,places:[c],zone:'city',mode:'foot',flags:{},time:2,player:null});env.t=.05;env.rain=0;
    for(let i=0;i<1200;i++){
      G.time+=.1;const start=performance.now();updateCrowd(player,.1);updateMs+=performance.now()-start;
      if(i%20!==0)continue;
      let count=0,active=c.people.filter(a=>!a.in&&!a.down&&Math.abs(a.y-player.y)<2&&Math.hypot(a.x-player.x,a.z-player.z)<50);
      let nearMax=0;
      for(let j=0;j<active.length;j++){
        let m=0;for(let k=0;k<active.length;k++)if(j!==k&&Math.hypot(active[j].x-active[k].x,active[j].z-active[k].z)<.5){if(k>j)count++;m++}
        nearMax=Math.max(m,nearMax);
      }
      pairs+=count;all+=active.length;mx=Math.max(mx,nearMax);worst=Math.max(worst,count);samples++;
    }
  } finally {Math.random=original}
  return {closePairs:pairs/samples,peakPairs:worst,peakNeighbors:mx,active:all/samples,meanUpdateMs:updateMs/1200};
}
comparison.id='unplanned';populate(comparison);comparison.id='halden';populate(pl);
const oldWalk=profileCrowd(comparison),rounds=profileCrowd(pl);
assert.ok(rounds.closePairs<=oldWalk.closePairs,'scheduled routes must not increase visible pedestrian overlaps');
assert.ok(rounds.active>=oldWalk.active*.8,'spacing must not manufacture a pass by removing the visible crowd');
assert.equal(pl.people.length,comparison.people.length);
console.log('ok same-seed actual 120s crowd profile, mean/peak 0.5m pairs and actual update CPU (not rendered FPS):',JSON.stringify({oldWalk,rounds}));
G.zone='space';updateCrowd(V3(0,0,0),0);

// Expansion is native Veyra only, lazy on actual first activation. Compare
// identical authored geometry, seeds, place ids, clock and camera; the
// comparison zone has no added routines but keeps Glass's original late-hour
// share because outdoors() still sees the same id.
for(const id of ['glass','canopy']){
 const d=DISTRICTS.find(q=>q.id===id),built=buildDistrict(d,{surfaceRoads:true}),x=(d.cx+.5)*CH,z=(d.cz+.5)*CH,seed=11+DISTRICTS.indexOf(d)*7;
 const native={...built,id,zone:'city',x,y:d.y,z,pos:V3(x,d.y,z),seed};
 native.links=linkNodes(native.nodes,native.boxes);
 const old={...native,zone:'routine-comparison'};
 populate(native);populate(old);
 assert.equal(routinePlan(native),null,id+' no prebuilt route trees before first activation');
 assert.ok(native.people.every(a=>!a.routine));
 const identity=a=>[a.name,a.job,a.sp,a.x,a.y,a.z,a.n,a.to];
 assert.deepEqual(native.people.map(identity),old.people.map(identity),id+' original seeded population untouched');
 const eye=V3(x,d.y+1.1,z+20);
 cam.position.copy(eye);cam.position.z+=20;cam.lookAt(eye);
 function sample(place){
  let total=0,peak=0,count=0,visible=0,ms=0;const visited=new Set(),arrived=new Set(),rng0=Math.random;
  Math.random=rng(199);
  try{
   G.zone='space';updateCrowd(V3(),0);
   Object.assign(G,{cam,places:[place],zone:place.zone,flags:{},mode:'foot',time:2,player:null});env.t=.05;env.rain=0;
   for(let i=0;i<1200;i++){
    G.time+=.1;const t=performance.now();updateCrowd(eye,.1);ms+=performance.now()-t;
    if(i%20!==0)continue;
    const people=place.people.filter(a=>!a.in&&!a.down&&Math.abs(a.y-eye.y)<2&&Math.hypot(a.x-eye.x,a.z-eye.z)<50);
    let pairs=0;
    for(let j=0;j<people.length;j++)for(let k=j+1;k<people.length;k++)if(Math.hypot(people[j].x-people[k].x,people[j].z-people[k].z)<.5)pairs++;
    for(const a of place.people)if(a.routine?.label){visited.add(a.routine.label);if(a.routine.at&&a.wait>0)arrived.add(a.routine.at);}
    total+=pairs;visible+=people.length;peak=Math.max(peak,pairs);count++;
   }
   return {pairs:total/count,peak,visible:visible/count,ms:ms/1200,visited:[...visited],arrived:[...arrived]};
  }finally{Math.random=rng0}
 }
 const orig=sample(old),living=sample(native),p=routinePlan(native);
 assert.ok(p&&native.people.some(a=>a.routine),id+' first activation created a native plan');
 assert.equal(native.people.length,old.people.length);
 assert.ok(living.pairs<=orig.pairs,id+' cannot worsen local close pairs '+JSON.stringify({orig,living}));
 assert.ok(living.visible>=orig.visible*.8,id+' cannot hide people to pass');
 assert.ok(living.visited.length>=3&&living.arrived.length>=2,id+' several real routes and actual arrival '+JSON.stringify(living));
 const story= native.people.find(a=>a.routine?.label);
 assert.ok(civilGreeting(story,{}).includes(story.routine.label)||story.routine.at);
 assert.match(civilGreeting(story,{met:{[id+'/'+story.name]:1}}),/remember/);
 assert.equal(civilGreeting(story,{posts:{halden:7}}).includes('posts are quiet'),false,'other district state not applied');
 assert.match(civilGreeting(story,{posts:{[id]:7}}),/posts are quiet/);
 for(const stop of Object.values(p.stops))for(const route of stop.targets)for(let i=0;i<route.next.length;i++){
   const j=route.next[i];if(j>=0&&i!==j)assert.ok(native.links[i].includes(j)&&p.links[i].includes(j));
 }
 const bytes=Object.values(p.stops).reduce((n,s)=>n+s.targets.reduce((a,r)=>a+r.next.byteLength,0),0);
 assert.ok(bytes<30000,'bounded native route array allocation');
 console.log('ok native lazy district, same-seed 120s overlap profile and route evidence',id,JSON.stringify({orig,living,people:native.people.length,scheduled:native.people.filter(a=>a.routine).length,bytes}));
}

// Deterministic real interaction candidate scoring at the actual one-frame
// crowd movement boundary: the displayed resident and the newest nearest
// candidate differ while both still qualify. The previous implementation
// executed the fresh candidate, and consequently the wrong memory key.
{
 const {P,interaction,displayedInteraction}=await import('../js/player.js');
 const prior={api:G.api,zone:G.zone,mode:G.mode,flags:G.flags,handles:G.handles,npcs:G.npcs,vehicles:G.vehicles,crowdPlace:G.crowdPlace,witness:G.witness,heat:G.heat,joined:G.joined};
 const {carNear}=await import('../js/city.js');
 const anchor=Array.from({length:25},(_,i)=>V3(-1784+(i%5-2)*10,240,-1760+(Math.floor(i/5)-2)*10)).find(q=>!carNear(V3(q.x,q.y+1.1,q.z),9));assert.ok(anchor,'unobstructed native Canopy public area for isolated recipient fixture');
 const first={name:'Fixture Original',place:'canopy',x:anchor.x+.3,y:anchor.y,z:anchor.z-1,in:false,down:false,routine:{district:'canopy',role:'errands',label:'the central garden basin'}};
 const second={name:'Fixture Passing',place:'canopy',x:anchor.x+.9,y:anchor.y,z:anchor.z-1.5,in:false,down:false,routine:{district:'canopy',role:'errands',label:'the Glasshouse'}};
 const place={id:'canopy',zone:'city',people:[first,second]},spoken=[];
 Object.assign(G,{zone:'city',mode:'foot',flags:{met:{['canopy/'+first.name]:1}},handles:[],npcs:{},vehicles:[],crowdPlace:()=>place,witness:null,heat:0,joined:false,api:{talkCrowd:q=>spoken.push({name:q.name,line:lineFor(q)})}});
 P.pos.copy(anchor).add(V3(0,1.1,0));P.body.p.copy(anchor);P.camYaw=0;P.alive=true;
 const shown=interaction();assert.equal(shown.t,'Talk to Fixture Original');assert.equal(shown.crowdRecipient,first);
 first.x=anchor.x+.9;first.z=anchor.z-1.25;second.x=anchor.x+.2;second.z=anchor.z-.95; // normal in-range move between two frames
 const fresh=interaction();assert.equal(fresh.t,'Talk to Fixture Passing');assert.equal(fresh.crowdRecipient,second);
 fresh.f();assert.equal(spoken[0].name,second.name);assert.doesNotMatch(spoken[0].line,/remember/,'independent reproduction: fresh recipient loses displayed friend memory');
 displayedInteraction(shown,fresh).f();assert.equal(spoken[1].name,first.name);assert.match(spoken[1].line,/remember/,'visible identity retains exact prior meaningful interaction');
 // A vanished, recycled, expired witness or inaccessible citizen must never
 // receive the stale press and must not silently turn it into another payment.
 first.x=anchor.x+2.4;assert.equal(displayedInteraction(shown,interaction()),null);assert.equal(spoken.length,2);
 const newest=interaction();assert.equal(displayedInteraction(newest,newest),newest,'next ordinary press uses newly displayed candidate');
 first.x=anchor.x+.9;first.in=true;assert.equal(displayedInteraction(shown,fresh),null);first.in=false;
 first.down=1;assert.equal(displayedInteraction(shown,fresh),null);first.down=false;
 first.name='Fixture Recycled';assert.equal(displayedInteraction(shown,fresh),null);first.name='Fixture Original';
 first.y=anchor.y+4;assert.equal(displayedInteraction(shown,fresh),null);first.y=anchor.y;
 place.people.shift();assert.equal(displayedInteraction(shown,fresh),null);place.people.unshift(first);
 G.witness={q:first};assert.match(interaction().t,/Stop Fixture Original/);const witness=interaction();G.witness=null;assert.equal(displayedInteraction(witness,fresh),null);
 G.mode='drive';assert.equal(displayedInteraction(shown,fresh),null);G.mode='foot';G.zone='space';assert.equal(displayedInteraction(shown,fresh),null);G.zone='city';
 G.crowdPlace=()=>({...place});assert.equal(displayedInteraction(shown,fresh),null);G.crowdPlace=()=>place;
 P.alive=false;assert.equal(displayedInteraction(shown,fresh),null);P.alive=true;
 assert.equal(displayedInteraction(null,fresh),fresh,'no prior displayed crowd keeps current behavior');
 const native={t:'Board the transport',f:()=>{}};assert.equal(displayedInteraction(native,fresh),fresh,'noncrowd prior does not mask current selection');
 G.npcs={contact:{name:'Native named contact',pos:V3(anchor.x,anchor.y,anchor.z-1),zone:'city'}};const named=interaction();assert.equal(named.t,'Talk to Native named contact');assert.equal(named.crowdRecipient,undefined,'named priority for displayed selection remains intact');
 assert.equal(displayedInteraction(named,named),named);
 Object.assign(G,prior);
 console.log('ok native prompt/frame race reproduced with real scoring and memory greeting; displayed recipient preserved, stale identity cancelled for one press, native priority and other interactions unchanged');
}
