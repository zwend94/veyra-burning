// REVIEW ONLY: matched actual software-rendered Chart Assembly interior.
// Start from an identical registered dock and fixed observation pose, then
// exercise ordinary native walking and the existing shop on the candidate.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {open,rendererName}=require('./lib.cjs');
const version=process.argv[2],phone=process.argv[3]==='phone';
assert.ok(['before','after'].includes(version));
const tag=`chart-review-${version}-${phone?'phone':'desktop'}`,out=path.join(__dirname,'shots',tag);
(async()=>{
 const [browser,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,tap:phone});
 try{
  await p.startHalden();
  await p.addScriptTag({path:path.join(__dirname,'bot.js')});
  await p.waitForFunction(()=>window.B?.inp,null,{timeout:8000});
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  await p.evaluate(async()=>{
   VB.G.story=99;VB.G.flags.flown=1;VB.G.ship='kestrel';VB.G.credits=2000;
   await VB.spawnAt('chart-assembly','elyndra-orbit');
  });
  await p.settleScene();
  // Use a fixed deck position just beyond the parked ship, the same player
  // stance and camera on both exact sources. Not a claim of natural docking.
  const pose=await p.evaluate(async candidate=>{
   const {G,P,cam,env}=VB,pl=G.places.find(q=>q.id==='chart-assembly'&&q.zone===G.zone),V=cam.position.constructor;
   if(!pl||G.mode!=='foot'||!P.alive)throw Error('registered station checkpoint did not settle');
   const {placePlayer}=await import('/js/player.js');
   const x=pl.pos.x-8,z=pl.pos.z+24,y=pl.y;
   const loc=()=>placePlayer(x,y,z,Math.PI);
   loc();env.t=.075;
   const counter=()=>{let hit=null;VB.scene.traverse(o=>{if(o.userData?.placementId==='zenith-retail-counter'&&Math.abs(o.position.x-(pl.pos.x+14))<.01&&Math.abs(o.position.z-(pl.pos.z+12))<.01&&o.visible)hit=o;});return hit;};
   for(let i=0;i<100;i++){
    env.t=.075;VB.step(1/60);loc();
    if(i>=24&&(!candidate||counter()))break;
    await new Promise(r=>setTimeout(r,20));
   }
   VB.step(1/60);loc();env.t=.075;
   const present=!!counter(),fallback=pl.cap.group.getObjectByName('Chart Assembly supply fallback');
   if(candidate&&(!present||!fallback||fallback.visible))throw Error('actual registered counter lease not visible or fallback remains visible');
   if(!candidate&&present)throw Error('baseline unexpectedly contains candidate counter');
   const ship=G.vehicles.find(v=>v.owned&&v.zone===G.zone&&v.parked);
   if(!ship)throw Error('matched parked ship missing');
   const eye=new V(pl.pos.x+1,y+2.6,pl.pos.z+28),look=new V(pl.pos.x+14,y+1.8,pl.pos.z+12);
   cam.position.copy(eye);cam.lookAt(look);cam.updateMatrixWorld();
   document.getElementById('hud').style.visibility='hidden';document.getElementById('ui').style.visibility='hidden';
   VB.draw();
   return {zone:G.zone,mode:G.mode,dock:pl.id,player:P.body.p.toArray(),ship:{type:ship.type??G.ship,p:ship.pos.toArray()},eye:eye.toArray(),look:look.toArray(),counterPresent:present,draws:VB.renderer.info.render.calls,triangles:VB.renderer.info.render.triangles};
  },version==='after');
  const source=process.env.CHART_REVIEW_SOURCE;
  const evidence={source,device:phone?'phone-landscape-touch':'desktop',version,renderer:await rendererName(p),pose};
  console.log('matched pose and render:',JSON.stringify(evidence));
  await p.screenshot({path:out+'.png'});
  fs.writeFileSync(out+'.json',JSON.stringify(evidence,null,2));
  if(version==='after'){
   const approach=await p.evaluate(async()=>{
    document.getElementById('hud').style.visibility='';document.getElementById('ui').style.visibility='';
    VB.step(.1);const {G,P}=VB,h=G.handles.find(h=>h.zone===G.zone&&h.label==='Browse Chart Assembly Supply');
    if(!h)throw Error('arrival supply handle missing');const pilot=await PILOT;
    const ok=await pilot.walk(()=>h.pos,()=>/Browse Chart Assembly Supply/.test(B.prompt()),30);
    pilot.free();return {ok,prompt:B.prompt(),distance:P.pos.distanceTo(h.pos),alive:P.alive,used:B.used};
   });
   console.log('ordinary service approach:',JSON.stringify(approach));
   assert.ok(approach.ok&&approach.alive&&/Browse Chart Assembly Supply/.test(approach.prompt));
   await p.evaluate(()=>{B.tap('KeyE');B.sim(.2);});
   await p.waitForFunction(()=>[...document.querySelectorAll('.sheeted h2')].some(el=>el.offsetParent&&el.textContent.trim()==='Chart Assembly Supply'),null,{timeout:10000});
   const before=await p.evaluate(async()=>{const R=await import('/js/rpg.js');return {credits:VB.G.credits,items:R.itemCount('repair_kit'),used:B.used};});
   const row=p.locator('.shop .row').filter({hasText:/Repair kit/i}).first();await row.waitFor({timeout:5000});
   await (phone?row.tap():row.click());
   const buy=p.locator('.shop .acts [data-k="do-buy"]').first();await buy.waitFor({timeout:5000});
   await (phone?buy.tap():buy.click());
   const after=await p.evaluate(async()=>{const R=await import('/js/rpg.js');return {credits:VB.G.credits,items:R.itemCount('repair_kit'),used:B.used};});
   assert.ok(after.credits<before.credits&&after.items===before.items+1,'ordinary shop purchase did not complete');
   if(phone)assert.ok(after.used?.stick&&after.used?.act,'native touch walk and action not exercised');
   evidence.service={approach,before,after};console.log('ordinary purchase:',JSON.stringify(evidence.service));
   await p.screenshot({path:out+'-service.png'});
   fs.writeFileSync(out+'.json',JSON.stringify(evidence,null,2));
  }
  assert.equal(p.errs.length,0,'uncaught browser errors');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
