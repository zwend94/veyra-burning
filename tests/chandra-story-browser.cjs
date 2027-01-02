// Ordinary-input Next Delivery continuation; explicitly fixtures only the earlier charter and hearing.
const assert=require('node:assert/strict'),path=require('node:path'),{open}=require('./lib.cjs');
const touch=process.argv[2]==='touch';
(async()=>{
 const [b,p]=await open(touch?{w:844,h:390,touch:true,tap:true}:{w:960,h:540});
 const click=l=>touch?l.tap():l.click();
 const option=s=>p.locator('button.opt').filter({has:p.getByText(s,{exact:true})});
 async function pageDialogue(){for(let i=0;i<15&&await p.locator('button.next').isVisible();i++){await click(p.locator('button.next'));await p.waitForTimeout(185);}assert.ok(await p.locator('button.opt').first().isVisible(),'dialogue options visible');}
 async function pick(s){await pageDialogue();const q=option(s);assert.ok(await q.isEnabled(),s);await click(q);await p.waitForTimeout(185);await p.sim(.1);}
 async function leave(){await pageDialogue();await pick('Leave');}
 async function openTalk(expected){const shown=await p.evaluate(()=>{const el=document.querySelector('.msgs .prompt');return {text:el?.textContent||'',visible:!!el&&!el.hidden&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility==='visible'};});assert.ok(shown.visible,'ordinary interaction prompt visible');assert.match(shown.text,expected);await p.evaluate(()=>{B.tap('KeyE');B.sim(.18);});await pageDialogue();}
 async function walk(site){const r=await p.evaluate(async site=>{
  const {SITES,height,waterAt}=await import('/js/chandra-data.js'),{STORY_SITES}=await import('/js/chandra-story.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
  const target=STORY_SITES[site]||SITES[site],start=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>!waterAt(x,z)&&solid(x,height(x,z)+1.1,z,.55,.7).length===0;
  const center=[(start[0]+target[0])/2,(start[1]+target[1])/2];
  const route=boundedGroundPath(start,target,{clear,center,step:3,extent:Math.max(150,Math.hypot(start[0]-target[0],start[1]-target[1])/2+80)});
  if(!route)throw Error('No walkable route '+site+' '+JSON.stringify(start));let leg=1,frames=0;
  while(leg<route.length&&frames++<12000){const [x,z]=route[leg];if(Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z)<.9){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}B.key('KeyW',false);B.sim(.1);return {site,frames,leg,n:route.length,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },site);console.log('WALK',JSON.stringify(r));assert.equal(r.leg,r.n);}
 try{
  await p.startHalden();await p.evaluate(async()=>{
   const {advance}=await import('/js/chandra-data.js');for(const [s,a] of [['assembly','accept'],['ministry','inspect'],['archive','verify'],['university','publish'],['embassy','listen'],['garden','compare'],['assembly','review'],['civic','witness'],['assembly','ratify']])if(!advance(VB.G.flags,s,a))throw Error('fixture advance '+s);
   await VB.spawnAt('chandra-votive','chandra');VB.step(.15);
  });await p.waitForFunction(()=>!VB.G.crossing,null,{polling:100,timeout:20000});await p.sim(.2);await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:100});if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await walk('assembly');await openTalk(/Mara Vei/);await pick('Ask about the replacement pumps');await pick('Stand at the receiving');await leave();assert.equal(await p.evaluate(()=>VB.G.flags.chandra.delivery.at),1);
  await walk('landing');await openTalk(/Commonwater pump landing/);await pick('Open a crate and read the maker’s plate');await pick('Take what you have to the Liaison Court');await leave();assert.equal(await p.evaluate(()=>VB.G.flags.chandra.delivery.at),2);
  await walk('factor');await openTalk(/Factor Corvin Stade/);await pick('The maker’s plates on these have been restamped.');await pick('Hear the next claim');await pick('Then show me nine.');await pick('Hear the next claim');await pick('The harm is that you were paid twice.');await leave();assert.equal(await p.evaluate(()=>VB.G.flags.chandra.delivery.at),3);
  await walk('assembly');await openTalk(/Mara Vei/);const credits=await p.evaluate(()=>VB.G.credits);await pick('Put a pump remedy before the Assembly');await pick('Claw back the second payment and order again');await pick('Move it');await leave();
  const after=await p.evaluate(()=>({d:VB.G.flags.chandra.delivery,credits:VB.G.credits,slots:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))}));assert.equal(after.d.outcome,'recover');assert.equal(after.d.strong,1);assert.equal(after.credits,credits+420);assert.ok(after.slots.some(s=>s.flags?.chandra?.delivery?.outcome==='recover'));if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));assert.ok(r.used.stick&&r.used.act>=4&&!Object.values(r.blocked).some(Boolean),JSON.stringify(r));}await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.getByRole('button',{name:'Continue',exact:true}).click();await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.G.crossing,null,{polling:100,timeout:20000});assert.equal(await p.evaluate(()=>VB.G.flags.chandra.delivery.outcome),'recover');assert.equal(await p.evaluate(()=>VB.G.credits),credits+420);assert.equal(p.errs.length,0);console.log('PASS ordinary delivery walking, 3 claims, remedy, saved reward and zero page errors',touch?'touch':'desktop');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
