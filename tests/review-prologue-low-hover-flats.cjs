const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {open,rendererName}=require('./lib.cjs');
(async()=>{
const [b,p]=await open({w:1280,h:800,init:[()=>{
localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:0,step:0,last:'halden',lastZone:'city',credits:250,ship:'kestrel',owned:['kestrel'],flags:{prologue:'landing'}}));
}]});
const result={seed:'Format2 landing checkpoint; explicit controlled initial hover only; all later steps use actual existing desktop input harness',base:process.env.REVIEW_BASE,renderer:await rendererName(p)};
try{
await p.getByRole('button',{name:'Continue',exact:true}).click();
await p.waitForFunction(()=>VB.prologue.stage==='landing'&&VB.G.mode==='fly');
await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp);
await p.waitForTimeout(1100);
result.start=await p.evaluate(async()=>{
 const {height}=await import('/js/khland.js');const m=VB.prologue.markers()[0].pos,v=window.reviewCraft=VB.G.veh;
 const x=m.x,z=m.z+53;
 v.pos.set(x,height(x,z)+3,z);v.vel.set(0,0,0);v.q.identity();v.thr=0;VB.P.pos.copy(v.pos);VB.draw();
 const o=VB.prologue.objective(),panel=document.querySelector('.plate.obj:not(.job)');
 return {stage:VB.prologue.stage,mode:VB.G.mode,dist:Math.hypot(v.pos.x-m.x,v.pos.z-m.z),alt:v.pos.y-height(x,z),objective:o?.sub,shown:panel?.innerText,prompt:B.prompt(),alive:VB.P.alive};
});
console.log('START',JSON.stringify(result.start));
assert.equal(result.start.dist,53);assert.ok(Math.abs(result.start.alt-3)<.001);
assert.match(result.start.objective,/Move closer.*53 m.*16 m/);assert.doesNotMatch(result.start.prompt,/\bLand\b/);assert.equal(result.start.alive,true);
// A draw alone does not refresh game HUD. Step ordinary frames first, then
// honor the user's real tracker toggle if its preview is collapsed.
await p.sim(.12);
if(await p.locator('.objective-restore').first().isVisible()){await p.keyboard.press('KeyY');await p.sim(.12);}
result.rendered=await p.evaluate(()=>{const panel=document.querySelector('.plate.obj:not(.job)');return {shown:panel?.innerText,hidden:panel?.hidden,objective:VB.prologue.objective()?.sub,prompt:B.prompt(),stage:VB.prologue.stage,alive:VB.P.alive};});
console.log('RENDERED',JSON.stringify(result.rendered));assert.equal(result.rendered.hidden,false);assert.match(result.rendered.shown,/Move closer.*16 m/);assert.doesNotMatch(result.rendered.prompt,/\bLand\b/);assert.equal(result.rendered.alive,true);
await p.shot('review-prologue-low-hover-before');
result.run=await p.evaluate(async()=>{
 const {height}=await import('/js/khland.js');const samples=[];let t=0,landed=false,autoHint=null,approachPrompt=null;
 const stop=()=>{for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);};
 for(;t<35&&VB.prologue.stage==='landing'&&VB.P.alive;t+=.06){
  const v=VB.G.veh,m=VB.prologue.markers()[0];
  if(VB.G.mode==='fly'&&v&&m){
   const d=Math.hypot(v.pos.x-m.pos.x,v.pos.z-m.pos.z);
   if(Math.round(t/.06)%10===0)samples.push({t,d,alt:v.pos.y-height(v.pos.x,v.pos.z),prompt:B.prompt(),hint:VB.prologue.objective()?.sub});
   if(/\bLand\b/.test(B.prompt())){approachPrompt={d,prompt:B.prompt()};stop();B.tap('KeyE');B.sim(.06);}
   else{const target=m.pos.clone();target.y=height(target.x,target.z)+3;B.flyTo(target,.12);}
  }
  B.sim(.06);
  if(VB.G.mode==='auto'&&!autoHint){autoHint=VB.prologue.objective()?.text;landed=true;}
  if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));
 }
 stop();const v=window.reviewCraft;
 return {stage:VB.prologue.stage,mode:VB.G.mode,alive:VB.P.alive,parked:v.parked,foot:VB.G.veh===null,groundDelta:v.pos.y-height(v.pos.x,v.pos.z)-v.D.rest,landed,autoHint,approachPrompt,t,used:B.used,samples};
});
console.log('RUN',JSON.stringify(result.run));
assert.equal(result.run.stage,'walk');assert.equal(result.run.mode,'foot');assert.ok(result.run.alive&&result.run.parked&&result.run.foot&&result.run.landed);
assert.ok(result.run.approachPrompt.d<16);assert.match(result.run.autoHint,/Wait for touchdown/);assert.ok(Math.abs(result.run.groundDelta)<.1);
await p.shot('review-prologue-low-hover-after');assert.equal(p.errs.length,0);result.pass=true;
}finally{result.errors=p.errs;fs.writeFileSync(path.join(__dirname,'shots','review-prologue-low-hover-evidence.json'),JSON.stringify(result,null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
