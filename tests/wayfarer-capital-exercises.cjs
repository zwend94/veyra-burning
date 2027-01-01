// Staged owned fleet prerequisites and recovery between places; all lesson
// actions use physical terminals and the real desktop/touch controls.
const assert=require('node:assert/strict');
const {open}=require('./lib.cjs');
const phone=process.argv[2]==='phone';
(async()=>{
 const seed=()=>{if(!localStorage.getItem('veyra-burning-2-slot1')){
   localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
   localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'cinder',lastZone:'space',ship:'kestrel',owned:['kestrel'],credits:50000,flags:{orbit:1,flown:1,capitalFleet:{owned:{sentinel:{owned:true}},active:'sentinel',zone:'space'}}}));
 }};
 const [b,p]=await open({w:phone?844:1280,h:phone?390:720,touch:phone,tap:phone,freePointer:true,init:[seed]});
 const press=async e=>{await p.waitForTimeout(240);if(phone)await e.tap();else await e.click();await p.sim(.18);};
 const act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.28);};
 const receipt=()=>p.evaluate(async()=>{const {tutorialExercises}=await import('/js/tutorial-exercises.js');return tutorialExercises.progress(VB.G.flags);});
 const dialog=p.getByRole('dialog',{name:'Wayfarer’s Codex',exact:true});
 const lesson=id=>dialog.locator('[data-exercise="wayfarer-'+id+'"]');
 const stageTerminal=async(place,zone)=>{
   await p.evaluate(async([place,zone])=>await VB.spawnAt(place,zone),[place,zone]);await p.settleScene();
   await p.evaluate(async([place,zone])=>{
     const site=VB.wayfarerLocations().find(q=>q.id==='wayfarer:'+zone+':'+place);
     if(!site)throw Error('missing real archive '+place);
     const {placePlayer}=await import('/js/player.js');
     placePlayer(site.p.x,site.p.y,site.p.z,site.yaw+Math.PI);
   },[place,zone]);await p.sim(.15);
   assert.equal(await p.evaluate(async()=>(await import('/js/player.js')).interaction()?.kind),'wayfarer');
   await act();await dialog.waitFor();await p.waitForTimeout(240);
   const tab=dialog.locator('header').getByRole('button',{name:/^Practice/});
   if(await tab.isVisible())await press(tab);
   await dialog.locator('.practice-list').waitFor({state:'visible'});
 };
 const start=async(id,place='cinder',zone='space')=>{
   await stageTerminal(place,zone);await press(lesson(id).getByRole('button',{name:'Start practice',exact:true}));await dialog.waitFor({state:'hidden'});
   assert.equal((await receipt()).active,'wayfarer-'+id);
 };
 const confirm=async(id,place='cinder',zone='space')=>{
   assert.ok((await receipt()).completed.includes('wayfarer-'+id));
   await stageTerminal(place,zone);assert.equal(await lesson(id).getAttribute('data-status'),'complete');await press(dialog.getByRole('button',{name:'Close',exact:true}));
 };
 const board=async(spot='briefCapitalHelm',zone='space')=>{
   await p.evaluate(async zone=>await VB.spawnAt('owned-capital-berth',zone),zone);await p.settleScene();
   await p.evaluate(spot=>{const q=VB.G.places.find(q=>q.id==='owned-capital-berth')?.spots[spot];if(!q)throw Error('missing capital station '+spot);VB.G.api.placeAtPoint(q.x,q.y,q.z)},spot);
   await p.sim(.35);
 };
 const openDeck=async()=>{if(phone)await p.tap('[data-act="deck"]');else await p.keyboard.press('Digit0');await p.sim(.2);const plan=p.getByRole('dialog',{name:'Deck plan'});await plan.waitFor();return plan;};
 const choose=async(dialog,label)=>{const button=dialog.getByRole('button',{name:label}),next=dialog.getByRole('button',{name:'Next',exact:true});for(let i=0;i<6&&!await button.isVisible();i++)await press(next);await press(button);};
 const helm=async()=>{assert.match(await p.locator('.msgs .prompt').textContent(),/Take the helm/);await act();assert.ok(await p.locator('.helm-panel').getByRole('button',{name:/View: bridge/}).isVisible());};
 const leave=async()=>{await press(p.locator('.helm-panel').getByRole('button',{name:'Leave the wheel'}));await p.sim(.15);assert.ok(await p.evaluate(async()=>{const {deck}=await import('/js/capital-frame.js');const {captainHelmPose}=await import('/js/capital-viewport.js');return VB.G.mode==='foot'&&deck.aboard&&!deck.free&&VB.P.body.p.distanceTo(captainHelmPose(deck.berth).approach)<.25;}));};
 try{
   await press(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();
   // Mark the existing target before practice, then return to the same
   // deployed ship. Selecting it again is the real clear-marker toggle.
   await board('briefCapitalNav');let plan=await openDeck();
   await press(plan.getByRole('button',{name:'Hangar console',exact:true}));assert.match(await plan.innerText(),/Marked: Hangar console/);
   await press(plan.getByRole('button',{name:'Close',exact:true}));assert.equal((await receipt()).completed.length,0,'no unsolicited receipt');
   await start('deck-marker');await board('briefCapitalNav');plan=await openDeck();
   assert.equal((await receipt()).active,'wayfarer-deck-marker','opening alone cannot grant receipt');
   assert.equal(await plan.getByRole('button',{name:'Hangar console',exact:true}).getAttribute('aria-pressed'),'true','same deployed hull retains its prior target');
   await press(plan.getByRole('button',{name:'Hangar console',exact:true}));
   assert.doesNotMatch(await plan.innerText(),/Marked: Hangar console/);assert.equal((await receipt()).active,'wayfarer-deck-marker','same-target toggle clears without receipt');
   await press(plan.getByRole('button',{name:'Clear marker',exact:true}));assert.equal((await receipt()).active,'wayfarer-deck-marker','explicit clear is not route selection');
   await press(plan.getByRole('button',{name:'Hangar console',exact:true}));assert.match(await plan.innerText(),/Marked: Hangar console/);
   await press(plan.getByRole('button',{name:'Close',exact:true}));await confirm('deck-marker');
   await start('capital-helm');await board();assert.equal((await receipt()).active,'wayfarer-capital-helm','standing beside chair is not a receipt');
   await helm();assert.equal((await receipt()).active,null);await leave();await confirm('capital-helm');
   await start('capital-release');await board();await helm();assert.equal((await receipt()).active,'wayfarer-capital-release','seating alone cannot grant release receipt');
   await leave();await confirm('capital-release');
   await start('capital-passage');await board('briefCapitalNav');
   const before=await p.evaluate(async()=>{const {capitalSupply,passageSupply}=await import('/js/capital-command.js');const {myShip}=await import('/js/player.js');window.carriedPracticeCraft=myShip();return {stores:capitalSupply(VB.G).now,cost:passageSupply(VB.G),credits:VB.G.credits,owned:[...VB.G.owned]};});
   assert.match(await p.locator('.msgs .prompt').textContent(),/Plot a capital passage/);await act();
   const nav=p.getByRole('dialog',{name:'Capital navigation'});await nav.waitFor();
   assert.equal((await receipt()).active,'wayfarer-capital-passage','opening chart never completes passage');
   await choose(nav,/Remain here/);await nav.waitFor({state:'hidden'});
   assert.equal((await receipt()).active,'wayfarer-capital-passage','cancelled navigation cannot complete a passage');
   assert.equal(await p.evaluate(async()=>(await import('/js/capital-command.js')).capitalSupply(VB.G).now),before.stores);
   await act();await nav.waitFor();await choose(nav,/Jump to Kharuun/i);await p.waitForTimeout(1200);
   await p.waitForFunction(()=>VB.G.zone==='kharuun-orbit'&&!VB.G.crossing,{},{timeout:30000});await p.sim(.5);
   const after=await p.evaluate(async()=>{const {capitalSupply}=await import('/js/capital-command.js');const {myShip}=await import('/js/player.js');return {stores:capitalSupply(VB.G).now,credits:VB.G.credits,owned:[...VB.G.owned],same:window.carriedPracticeCraft===myShip(),docked:VB.G.api.dockedAt(),zone:VB.G.zone};});
   assert.deepEqual(after,{stores:before.stores-before.cost,credits:before.credits,owned:before.owned,same:true,docked:'owned-capital-berth',zone:'kharuun-orbit'});
   const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
   assert.equal(saved.flags.capitalFleet.active,'sentinel');assert.equal(saved.lastZone,'kharuun-orbit');assert.equal(saved.credits,before.credits);
   assert.equal(Object.keys(saved.flags).some(k=>/practice|exercise/i.test(k)),false,'lesson receipts remain transient');
   await confirm('capital-passage','dry-measure','kharuun-orbit');
   assert.equal((await receipt()).completed.length,4);assert.equal(p.errs.length,0);
   console.log('PASS four genuine capital deck/helm/safe release/passage Wayfarer lessons, stores and save isolation',phone?'touch':'desktop');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
