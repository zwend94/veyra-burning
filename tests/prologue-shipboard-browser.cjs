// Shared ordinary input driver for the real historical deck, no teleports or
// stage mutation. Touch uses the same already-drawn controls as prologue.cjs.
const assert=require('node:assert/strict');
const path=require('node:path');
const route=[
  ['bridgeOrders','Speak to Valech','Accept the evacuation order','bridgeManifest'],
  ['bridgeManifest','Review the passenger record','Confirm the unclosed record','bridgeLift'],
  ['bridgeLift','Ride the lift aft',null,'bridgeDispatch'],
  ['bridgeDispatch','Confirm the flight dispatch','Launch the Finch','flight'],
];
exports.shipboard=async(p,touch,{onReached=async()=>{},practice=false,flightPractice=false,navigation=false}={})=>{
  const ensureDriver=async()=>{if(!await p.evaluate(()=>!!window.B?.inp)){
    await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B?.inp,null,{polling:50});
    if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  }};
  await ensureDriver();
  const click=async e=>{await p.waitForTimeout(220);return touch?e.tap():e.click();}, stage=()=>p.evaluate(()=>VB.prologue.stage);
  const approach=(id,prompt)=>p.evaluate(async({id,prompt})=>{
      let t=0;const stop=()=>{B.key('KeyW',false);};
      for(;t<75&&VB.prologue.stage===id&&VB.P.alive;t+=.06){
        const m=VB.prologue.markers()[0];
        if(B.prompt().includes(prompt)){stop();B.tap('KeyE');B.sim(.06);return {stage:VB.prologue.stage,dialog:VB.ui.isOpen(),t,used:B.used,blocked:B.blocked};}
        if(m){const err=B.face(m.pos.x,m.pos.y+1.2,m.pos.z,.7);B.key('KeyW',err<.24);}
        B.sim(.06);
        if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));
      }
      stop();return {stage:VB.prologue.stage,dialog:VB.ui.isOpen(),t,pos:VB.P.pos.toArray(),marker:VB.prologue.markers()[0]?.pos.toArray(),prompt:B.prompt(),alive:VB.P.alive,used:B.used,blocked:B.blocked};
    },{id,prompt});
  const review=async()=>{
    await ensureDriver();const openedPack=await approach('bridgeInventory','Review the field kit');if(touch)assert.ok(openedPack.used?.act,'actual touch Use opened historical Inventory');
    const char=p.getByRole('dialog',{name:'Character'});await char.waitFor({timeout:15000});
    assert.match(await char.innerText(),/Ivo Serrat/);assert.match(await char.innerText(),/Historical issue record/);assert.match(await char.innerText(),/Dock Coat/);assert.match(await char.innerText(),/Field medkit/);assert.doesNotMatch(await char.innerText(),/\d+ cr|skill points|Worth about/);assert.equal(await char.locator('button[data-k="tab-hero"]').count(),0,'no ordinary character tabs');
    assert.equal(await char.locator('button[data-k^="inv-off-"],button[data-k^="inv-fit-"],button[data-k^="inv-on-"],button[data-k^="inv-drop-"],button[data-k^="inv-use-"],button[data-k^="inv-q-"],button[data-k="inv-sort"],button[data-k="inv-f-locker"]').count(),0,'read-only historical review');
    const search=char.getByRole('searchbox',{name:'Search the pack'});await click(search);await search.pressSequentially('boots');
    assert.equal(await char.locator('.card').filter({hasText:'Dock boots'}).isVisible(),true,'native search retains matching issue');
    assert.equal(await char.locator('.card').filter({hasText:'Field medkit'}).isVisible(),false,'native search hides nonmatching issue');
    await search.fill('');await click(char.getByRole('button',{name:'List',exact:true}));assert.equal(await char.locator('.list.rows').count(),1,'native list toggle');
    await click(char.getByRole('button',{name:'Close',exact:true}));assert.equal(await stage(),'bridgeInventory','opening/search/list alone cannot grant receipt');
    await approach('bridgeInventory','Review the field kit');await char.waitFor({timeout:15000});
    await click(char.getByRole('button',{name:'Consumables',exact:true}));assert.equal(await char.getByRole('button',{name:'Consumables',exact:true}).getAttribute('aria-pressed'),'true');
    await p.shot('historical-practice-'+(touch?'phone':'desktop')+'-inventory');
    await click(char.getByRole('button',{name:'Close',exact:true}));assert.equal(await stage(),'bridgeJournal');await onReached('bridgeInventory','bridgeJournal');
    await ensureDriver();const openedJournal=await approach('bridgeJournal','Open the mission journal');if(touch)assert.ok(openedJournal.used?.act,'actual touch Use opened historical journal');const journal=p.getByRole('dialog',{name:'Missions'});await journal.waitFor({timeout:15000});
    assert.match(await journal.innerText(),/The Uncounted Run/);assert.equal(await journal.locator('.journal-entry').count(),1,'only the historical objective');assert.equal(await journal.getByRole('button',{name:/Mission tracking:|Collapse in HUD|Expand in HUD/}).count(),0,'historical journal cannot change HUD preferences');
    await p.shot('historical-practice-'+(touch?'phone':'desktop')+'-journal');
    await click(journal.getByRole('button',{name:'Show on map',exact:true}));assert.equal(await stage(),'bridgeChart');await onReached('bridgeJournal','bridgeChart');
    const plan=p.getByRole('dialog',{name:'Deck plan'});await plan.waitFor({timeout:15000});
    await click(plan.getByRole('button',{name:'Navigation',exact:true}));assert.equal(await stage(),'bridgeChart','wrong deck marker does not complete the lesson');
    await click(plan.getByRole('button',{name:'Lift (forward)',exact:true}));assert.equal(await stage(),'bridgeLift');assert.match(await plan.locator('.deck-note').innerText(),/Marked: Lift \(forward\)/);
    await p.shot('historical-practice-'+(touch?'phone':'desktop')+'-marker');
    await click(plan.getByRole('button',{name:'Close',exact:true}));await onReached('bridgeChart','bridgeLift');
  };
  const current=await stage();const start=route.findIndex(r=>r[0]===current);assert.ok(start>=0);
  for(const [id,prompt,normalChoice,normalNext] of route.slice(start)){
    const choice=flightPractice&&id==='bridgeDispatch'?'Launch with optional flight practice':normalChoice,next=flightPractice&&id==='bridgeDispatch'?'flightPracticeView':normalNext;
    await ensureDriver();assert.equal(await stage(),id);
    const reached=await approach(id,prompt);
    if(choice){assert.equal(reached.dialog,true,JSON.stringify(reached));
      for(let i=0;i<8&&await p.locator('.talk button.next:visible').count();i++){await p.waitForTimeout(220);await click(p.locator('.talk button.next:visible'));}
      await click(p.locator('.talk button.opt').filter({hasText:navigation&&id==='bridgeManifest'?'Mark Navigation and review the convoy route':practice&&id==='bridgeManifest'?'Review the field kit and route first':choice}));
    }
    if(navigation&&id==='bridgeManifest'){
      assert.equal(await stage(),'bridgeNavigation');
      const mark=await p.evaluate(()=>({target:VB.prologue.historicalDeck.map.target,pos:VB.P.pos.toArray(),at:VB.prologue.markers()[0].pos.toArray()}));
      assert.equal(mark.target,'briefCapitalNav');assert.ok(Math.hypot(mark.pos[0]-mark.at[0],mark.pos[2]-mark.at[2])>3.4,'must walk to the distinct real nav console');
      await onReached(id,'bridgeNavigation');await ensureDriver();
      const start=await p.evaluate(()=>VB.P.pos.toArray());
      const visited=await approach('bridgeNavigation','Review the convoy route');assert.ok(visited.dialog,JSON.stringify(visited));if(touch)assert.ok(visited.used?.act);
      const walked=await p.evaluate(start=>Math.hypot(VB.P.pos.x-start[0],VB.P.pos.z-start[2]),start);assert.ok(walked>1,'actual physical nav walk');
      for(let i=0;i<8&&await p.locator('.talk button.next:visible').count();i++)await click(p.locator('.talk button.next:visible'));
      await click(p.locator('.talk button.opt').filter({hasText:'Keep the route open for another review'}));assert.equal(await stage(),'bridgeNavigation','review alone cannot complete');
      await approach('bridgeNavigation','Review the convoy route');for(let i=0;i<8&&await p.locator('.talk button.next:visible').count();i++)await click(p.locator('.talk button.next:visible'));
      await p.shot('historical-navigation-'+(touch?'phone':'desktop')+'-route');
      await click(p.locator('.talk button.opt').filter({hasText:'Confirm Ashwater on Kharuun and mark the lift'}));assert.equal(await stage(),'bridgeLift');
      assert.equal(await p.evaluate(()=>VB.prologue.historicalDeck.map.target),'briefCapitalTransitFore');
      console.log('actual navigation waypoint walk metres',walked,'and lift marker confirmed');
      await onReached('bridgeNavigation','bridgeLift');continue;
    }
    if(practice&&id==='bridgeManifest'){assert.equal(await stage(),'bridgeInventory');await onReached(id,'bridgeInventory');await review();continue;}
    assert.equal(await stage(),next,JSON.stringify(reached));
    if(touch)assert.ok(reached.used?.act,'Use control reached by touch');
    await onReached(id,next);
  }
};
