const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {open,rendererName}=require('./lib.cjs');
(async()=>{
const [b,p]=await open({w:1280,h:800,init:[()=>{
 localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
 localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,credits:612,story:0,step:3,joined:false,last:'canopy',lastZone:'city',flags:{flown:1,act1:{route:1}},owned:['kestrel'],ship:'kestrel'}));
}]});
const role=process.env.REVIEW_ROLE,result={role,pin:process.env.REVIEW_PIN,seed:'Valid Format2 chapter0 stage3 Canopy checkpoint; no scripted combat; ordinary walk then one direct deterministic ambient event timer update.',renderer:await rendererName(p)};
try{
 await p.getByRole('button',{name:'Continue',exact:true}).click();
 await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen()&&VB.G.story===0&&VB.missions.step()===3);
 await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp);
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 await p.waitForTimeout(1700);await p.sim(.15);
 const state=()=>p.evaluate(()=>({zone:VB.G.zone,story:VB.G.story,step:VB.missions.step(),objective:VB.missions.objective(),alive:VB.P.alive,hp:VB.P.hp,credits:VB.G.credits,job:VB.missions.jobTitle(),pos:VB.P.pos.toArray(),prompt:B.prompt(),markers:VB.missions.markers().map(m=>({label:m.label,kind:m.kind,zone:m.zone,pos:m.pos.toArray()})),dockedAt:VB.G.api.dockedAt(),open:VB.ui.isOpen()}));
 result.start=await state();console.log('START',JSON.stringify(result.start));assert.equal(result.start.dockedAt,'canopy');assert.match(result.start.objective.text,/Find Marsh/);assert.equal(result.start.alive,true);
 result.walk=await p.evaluate(async()=>{
  const pilot=await PILOT,m=B.mk(),origin=VB.P.pos.clone();
  const at=()=>B.prompt().replace(/^E\s+/,'').trim().toLowerCase()==='talk to marsh'&&VB.P.pos.distanceTo(m.pos)<4;
  const stop=()=>at()||!VB.P.alive||!!VB.missions.jobTitle()||VB.missions.markers().some(m=>m.label==='Mugging')||VB.G.ents.some(e=>e.alive&&e.kind==='troop'&&(e.faction==='pirate'||e.angry)&&e.pos.distanceTo(VB.P.pos)<70);
  await pilot.walk(()=>m.pos,stop,50);
  return{reached:at(),distance:origin.distanceTo(VB.P.pos),walk:pilot.T.walk,stalls:(pilot.T.stalls||[]).slice(-3),prompt:B.prompt(),job:VB.missions.jobTitle(),alive:VB.P.alive};
 });
 console.log('WALK',JSON.stringify(result.walk));assert.ok(result.walk.reached&&result.walk.alive&&result.walk.distance>10&&!result.walk.job);
 result.arrival=await state();assert.match(result.arrival.objective.text,/Find Marsh/);assert.equal(result.arrival.job,null);
 await p.shot('review-qa06-arrival');
 // Fixture only: force expiration of the existing timer with one actual
 // mission runner tick, use fixed random for this tick only. No transforms,
 // job injection, aggression, damage or story manipulation.
 await p.evaluate(()=>{const old=Math.random;try{Math.random=()=>.99;VB.missions.update(150);}finally{Math.random=old;}});
 await p.sim(.06);
 result.timer=await state();console.log('TIMER',JSON.stringify(result.timer));
 const marker=result.timer.markers.find(m=>m.label==='Mugging');
 assert.equal(result.timer.story,0);assert.equal(result.timer.step,3);assert.equal(result.timer.alive,true);assert.equal(result.timer.job,null);assert.equal(result.timer.hp,result.arrival.hp);assert.equal(result.timer.credits,result.arrival.credits);
 if(role==='baseline'){assert.ok(marker,'original runtime schedules unsolicited ground marker');}
 else{
  assert.equal(marker,undefined,'protected delivery has no random mugging marker');
  assert.ok(!result.timer.markers.some(m=>m.kind==='job'),'no unsolicited job marker');
 }
 await p.shot('review-qa06-after-timer');
 if(role==='candidate'){
  assert.match(result.timer.prompt,/Talk to Marsh/i);
  await p.evaluate(()=>{B.tap('KeyE');B.sim(.1);});
  result.talk=await state();console.log('TALK',JSON.stringify(result.talk));
  assert.ok(result.talk.open&&result.talk.alive&&!result.talk.job);
  assert.equal(result.talk.story,0);assert.equal(result.talk.step,3);
  assert.equal(result.talk.hp,result.arrival.hp);assert.equal(result.talk.credits,result.arrival.credits);
  await p.shot('review-qa06-dialogue');
 }
 assert.equal(p.errs.length,0);result.pass=true;
}finally{result.pageErrors=p.errs;fs.writeFileSync('tests/shots/review-qa06-evidence.json',JSON.stringify(result,null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
