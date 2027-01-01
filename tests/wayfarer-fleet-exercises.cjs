// Actual Wayfarer terminal starts and individual Fleet command UI actions
// from staged owned-fleet prerequisites. No direct order/launch/recall API calls.
const assert=require('node:assert/strict');
const {open}=require('./lib.cjs');
const phone=process.argv[2]==='phone';
(async()=>{
 const init=()=>{if(!localStorage.getItem('veyra-burning-2-slot1')){
   localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
   localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'cinder',lastZone:'space',ship:'kestrel',owned:['kestrel','stiletto'],credits:50000,flags:{orbit:1,flown:1,capitalFleet:{owned:{horizon:{owned:true},sentinel:{owned:true}},active:'horizon'},capitalCommand:{hulls:{horizon:{wing:[{id:1,k:'interceptor',craft:'stiletto',hp:1}]}},links:[{ship:'sentinel',commander:'horizon'}],next:2}}}));
 }};
 const [b,p]=await open({w:phone?844:1280,h:phone?390:720,touch:phone,tap:phone,freePointer:true,init:[init]});
 const press=async e=>{await p.waitForTimeout(240);if(phone)await e.tap();else await e.click();await p.sim(.18);};
 const act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.25);};
 const receipt=()=>p.evaluate(async()=>{const {tutorialExercises}=await import('/js/tutorial-exercises.js');return tutorialExercises.progress(VB.G.flags);});
 const archive=p.getByRole('dialog',{name:'Wayfarer’s Codex',exact:true});
 const lesson=id=>archive.locator('[data-exercise="wayfarer-'+id+'"]');
 const terminal=async()=>{
   await p.evaluate(async()=>await VB.spawnAt('cinder','space'));await p.settleScene();
   await p.evaluate(async()=>{const q=VB.wayfarerLocations().find(q=>q.id==='wayfarer:space:cinder');const {placePlayer}=await import('/js/player.js');placePlayer(q.p.x,q.p.y,q.p.z,q.yaw+Math.PI);});
   await p.sim(.15);assert.equal(await p.evaluate(async()=>(await import('/js/player.js')).interaction()?.kind),'wayfarer');await act();await archive.waitFor();await p.waitForTimeout(240);const tab=archive.locator('header').getByRole('button',{name:/^Practice/});if(await tab.isVisible())await press(tab);await archive.locator('.practice-list').waitFor({state:'visible'});
 };
 const start=async id=>{await terminal();await press(lesson(id).getByRole('button',{name:'Start practice',exact:true}));await archive.waitFor({state:'hidden'});assert.equal((await receipt()).active,'wayfarer-'+id);};
 const confirm=async id=>{assert.ok((await receipt()).completed.includes('wayfarer-'+id));await terminal();assert.equal(await lesson(id).getAttribute('data-status'),'complete');await press(archive.getByRole('button',{name:'Close',exact:true}));};
 const state=()=>p.evaluate(()=>{const f=VB.G.armada,r=f.report(),row=f.flag?.wing.find(q=>q.craft==='stiletto'),flight=[...f.wings.up].find(([,q])=>q.v===f.flag&&q.rec===row)?.[0];return {form:r.form,orders:r.own.slice(1).map(v=>[v.ref,v.order]),own:r.own.length,wing:row&&{id:row.id,up:!!row.up,out:!!row.out,rest:row.rest||0},time:VB.G.time,homing:!!flight?.homing,credits:VB.G.credits,owned:[...VB.G.owned],hot:f.hot,wingOrder:f.flag?.wingOrder,flightCount:f.wings.up.size,flagPosition:f.flag?.at.toArray(),flightPosition:flight?.pos.toArray(),flightAlive:flight?.alive,flightHull:flight?.hull};});
 const board=async()=>{
   await p.evaluate(async()=>await VB.spawnAt('owned-capital-berth','space'));await p.settleScene();await p.evaluate(()=>{const q=VB.G.places.find(q=>q.id==='owned-capital-berth').spots.briefCapitalHelm;VB.G.api.placeAtPoint(q.x,q.y,q.z);});await p.sim(2);
   assert.match(await p.locator('.msgs .prompt').textContent(),/Take the helm/);await act();assert.ok(await p.locator('.helm-panel').getByRole('button',{name:/View: bridge/}).isVisible());
   const s=await state();assert.ok(s.own===2&&s.wing&&!s.hot,JSON.stringify(s));
 };
 const leave=async()=>{await press(p.locator('.helm-panel').getByRole('button',{name:'Leave the wheel'}));assert.equal(await p.evaluate(()=>VB.G.mode),'foot');};
 const openFleet=async()=>{if(phone)await press(p.locator('.fleet-panel button').filter({hasText:/Fleet/}).first());else{await p.keyboard.press('Digit9');await p.sim(.2);}await p.getByRole('dialog',{name:'Fleet command'}).waitFor();};
 const choose=async(menu,re)=>{
   const d=p.getByRole('dialog',{name:menu,exact:true});await d.waitFor();
   const button=d.locator('button.opt').filter({hasText:re}).first(),next=d.locator('button.next');
   for(let i=0;i<10&&!await button.isVisible();i++){
     if(await next.isVisible())await press(next);else await p.waitForTimeout(80);
   }await press(button);
 };
 const orderFighter=async re=>{
   if(re.source==='Recall')console.log('PRE_RECALL',JSON.stringify(await state()));
   await openFleet();if(re.source==='Recall')console.log('RECALL_FLEET',JSON.stringify(await state()));await choose('Fleet command',/Fighter orders/);
   await choose('Fighter orders',/Horizon/);if(re.source==='Recall')console.log('RECALL_DECK',JSON.stringify(await state()));
   await choose('Horizon',/Stiletto/);
   if(re.source==='Recall'){console.log('RECALL_OPTIONS',JSON.stringify(await state()),await p.getByRole('dialog',{name:'Stiletto',exact:true}).textContent());}
   await choose('Stiletto',re);
 };
 try{
   await press(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();
   await start('fleet-formation');await board();
   await openFleet();await choose('Fleet command',/Formation/);
   await choose('Formation',/Battle line/);assert.equal((await receipt()).active,'wayfarer-fleet-formation','same formation not a receipt');
   await openFleet();await choose('Fleet command',/Formation/);await choose('Formation',/Forward screen/);
   assert.equal((await state()).form,'screen');await leave();await confirm('fleet-formation');
   await start('escort-order');await board();await openFleet();await choose('Fleet command',/Escort orders/);
   await choose('Escort orders',/All escorts/);await choose('All escorts',/Defend the flagship/);
   assert.deepEqual((await state()).orders,[['sentinel','defend']]);await leave();await confirm('escort-order');
   await start('fighter-launch');await board();assert.equal((await state()).wing.up,false);
   await orderFighter(/Launch/);assert.equal((await state()).wing.up,true);assert.equal((await receipt()).active,null);
   // Restore the actual wing by the existing recall UI before changing places.
   await orderFighter(/Recall/);for(let i=0;i<20&&(await state()).wing.up;i++)await p.sim(2);
   assert.equal((await state()).wing.up,false,'previous launch returned to berth');
   await leave();await confirm('fighter-launch');
   await start('fighter-recall');await board();
   // The ordinary flight deck has an eight-second turnaround after recovery.
   // Let that real simulation time elapse rather than force a ready wing.
   const preflight=await state();console.log('TURNAROUND',JSON.stringify(preflight));
   if(preflight.wing.rest>preflight.time)await p.sim(preflight.wing.rest-preflight.time+.25);
   await orderFighter(/Launch/);assert.equal((await state()).wing.up,true,'the second real launch has cleared normal turnaround');
   assert.equal((await receipt()).active,'wayfarer-fighter-recall','launch is not a recall');
   await orderFighter(/Recall/);const ordered=await state();assert.ok(ordered.homing||!ordered.wing.up,'actual return order or completed recovery');
   for(let i=0;i<20&&(await state()).wing.up;i++)await p.sim(2);
   const after=await state();assert.equal(after.wing.up,false);assert.deepEqual(after.owned,['kestrel','stiletto']);assert.equal(after.credits,50000);
   await leave();await confirm('fighter-recall');assert.equal((await receipt()).completed.length,4);assert.equal(p.errs.length,0);
   console.log('PASS genuine formation, protective escort order and individual fighter launch/return',phone?'touch':'desktop');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
