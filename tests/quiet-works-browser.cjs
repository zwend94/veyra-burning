// Existing City Beneath ug5→ug6 route with ordinary named interaction and
// choice input. A seeded prior chapter and position fixtures shorten walking
// between existing points; Annex entrance, evidence, testimony and Continue
// are genuine game actions. This is not a fresh campaign or physical device run.
const assert=require('node:assert/strict'),path=require('node:path');
const {open}=require('./lib.cjs');
const phone=process.argv[2]==='phone',profile=phone?'phone':'desktop';
const evidence=phone?'subjects':'schedule',ingress=phone?'service':'papers';
(async()=>{
 const init=()=>{if(!localStorage.getItem('veyra-burning-2-slot1')){
  localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
  localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'footings',lastZone:'city',ship:'kestrel',owned:['kestrel'],credits:2500,joined:true,flags:{won:1,hush:1,blade:1,hushQ:2,orbit:1,ug:{ch:4,done:1,holder:'floor',parley:'syndicate'}}}));
 }};
 const [b,p]=await open({w:phone?844:1280,h:phone?390:720,touch:phone,tap:phone,freePointer:true,init:[init]});
 const wait=()=>p.waitForTimeout(240);
 const press=async loc=>{await loc.waitFor({state:'visible'});await wait();if(phone)await loc.tap();else await loc.click();await p.sim(.2);};
 const boot=async()=>{await press(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();await p.emulateMedia({reducedMotion:'reduce'});await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:30000});};
 const act=async()=>{if(phone)await press(p.locator('#touch [data-act="act"]'));else {await p.keyboard.press('KeyE');await p.sim(.2);}await wait();};
 const options=p.locator('.talk button.opt');
 const reveal=async()=>{await p.locator('.talk').waitFor({state:'visible'});for(let i=0;i<8&&!await options.first().isVisible();i++){if(await p.locator('.talk button.next').isVisible())await press(p.locator('.talk button.next:visible'));else await wait();}await options.first().waitFor({state:'visible'});};
 const line=async()=>{await reveal();return p.locator('.talk .say').innerText();};
 const choice=async re=>{await reveal();const button=options.filter({hasText:re});assert.equal(await button.count(),1,'actual unique choice '+re);await press(button);};
 const advance=async()=>{await reveal();await press(options.first());};
 const state=()=>p.evaluate(()=>({ug:VB.G.flags.ug,credits:VB.G.credits,job:VB.missions.jobState(),dock:VB.G.api.dockedAt(),zone:VB.G.zone,heat:VB.G.heat,story:VB.G.story}));
 const objective=()=>p.evaluate(()=>VB.missions.jobObjective()?.text);
 // Place nearby on the actual clear approach to the existing native point.
 // This does not modify mission flags, trigger the interact handler, or enter
 // a sealed room. All subsequent prompts and button actions remain real.
 const approach=async (which,id,re)=>{
  const q=await p.evaluate(async({which,id})=>{
   const {G,P}=VB;const m=VB.missions.markers().find(m=>m.kind==='job');
   const n=which==='npc'?G.npcs[id]:null;
   const pt=n?.pos||m?.pos;if(!pt)throw Error('No actual '+which+' point: '+id);
   const {placePlayer}=await import('/js/player.js');
   const yaw=n?.yaw||0;
   placePlayer(pt.x+Math.sin(yaw)*1.55,pt.y+.05,pt.z+Math.cos(yaw)*1.55,yaw);
   B.face(pt.x,pt.y+1,pt.z,.5);
   for(let i=0;i<15;i++)VB.step(1/60);
   const prompt=document.querySelector('.prompt')?.innerText||'';
   return {prompt,objective:VB.missions.jobObjective()?.text,dock:G.api.dockedAt(),pos:P.pos.toArray(),target:pt.toArray()};
  },{which,id});console.log('approach',JSON.stringify(q));
  assert.match(q.prompt,re);await act();
 };
 const startJob=async(id,title)=>{
  await approach('npc',id,/Talk to/);await choice(new RegExp(title,'i'));await choice(/Accept|Take the job/i);
  await p.sim(.3);assert.ok((await state()).job,'ordinary job accepted '+title);
 };
 const nextObjective=async re=>{for(let i=0;i<25;i++){await p.sim(.12);const text=await objective();if(text&&re.test(text))return text;await wait();}throw Error('Missing next objective '+re+': '+await objective());};
 const enter=async()=>{await nextObjective(/^Enter the Quiet Works Annex/);await approach('marker','quietannex',/Go into Quiet Works Annex/i);await p.settleScene();assert.equal((await state()).dock,'quietannex');};
 const settleJob=async n=>{for(let i=0;i<40;i++){await p.sim(.12);const s=await state();if(s.ug.ch===n&&!s.job)return s;await wait();}throw Error('Job did not complete '+JSON.stringify(await state()));};
 try{
  await boot();let start=await state();assert.equal(start.ug.ch,4);
  await p.evaluate(async()=>{await VB.spawnAt('footings','city');});await p.settleScene();
  await startJob('dessa','The Quiet Works');assert.equal((await state()).job.kind,'ug5');
  await nextObjective(/Choose how to get into the Quiet Works/);await approach('marker','ingress',/Decide/i);
  await choice(phone?/Use the service aisle/:/Present signed relief papers/);assert.equal((await state()).ug.ingress,ingress);
  await enter();
  if(phone){await nextObjective(/Take the service aisle/);await approach('marker','lamp',/Isolate the intake lamp/);}
  await nextObjective(/Hear Dannet/);await approach('marker','record',/Play the intake slip/);assert.match(await line(),/could not see who else was there/);await advance();
  await nextObjective(/Choose which evidence/);await approach('marker','evidence',/Decide/);assert.match(await line(),/Each answers a different question/);await p.shot('quiet-works-'+profile+'-evidence');
  await choice(phone?/Take the subjects’ list/:/Take the damper schedule/);let recorded=await settleJob(5);assert.equal(recorded.ug.evidence,evidence);assert.ok(recorded.credits>=start.credits+470);assert.equal(recorded.heat,0);
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await boot();let resumed=await state();assert.equal(resumed.ug.evidence,evidence);assert.equal(resumed.credits,recorded.credits);assert.equal(resumed.job,null);
  // Recovery-location fixture only, then take the actual next job from Lusk.
  await p.evaluate(async()=>{await VB.spawnAt('deeps','city');});await p.settleScene();
  await startJob('lusk','Archivist Venn');assert.equal((await state()).job.kind,'ug6');
  await enter();await nextObjective(/Hear the archivist/);await approach('marker','venn',/Speak to Maren Venn/);
  assert.match(await line(),phone?/names help a willing household/:/times prove when the room was marked in use/);await advance();assert.match(await line(),phone?/private witness can correct an entry/:/lamp crews to compare their shift readings/);await p.shot('quiet-works-'+profile+'-testimony');await advance();
  await nextObjective(/Decide whether Venn leaves/);await approach('marker','decision',/Decide/);await choice(/Release on condition of testimony/);
  const final=await settleJob(6);assert.equal(final.ug.evidence,evidence);assert.equal(final.ug.venn,'release');assert.ok(final.credits>=recorded.credits+410);assert.equal(final.job,null);assert.equal(final.story,start.story);assert.equal(p.errs.length,0);
  console.log('PASS real Annex entry, '+ingress+' approach, '+evidence+' evidence, distinct testimony, actual reward/Continue and final Venn decision / '+profile);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
