// Fresh cinematic→physical historical bridge→Finch→Halden, then a separate
// fresh deck Skip. Actual keyboard/no-pointer fallback or drawn touch controls;
// no stage seeding or direct position mutation. Combined #619 eligibility.
const assert=require('node:assert/strict');
const {open}=require('./lib.cjs');
const {shipboard}=require('./prologue-shipboard-browser.cjs');
const touch=process.argv[2]==='phone',award=process.argv.includes('award'),practice=process.argv.includes('practice'),navigation=process.argv.includes('navigation');
const path=require('node:path');
(async()=>{
 const [b,p]=await open({w:touch?844:960,h:touch?390:640,touch,tap:touch,freePointer:!touch,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]});
 const click=e=>touch?e.tap():e.click(),btn=name=>p.getByRole('button',{name,exact:true});
 const save=(n=1)=>p.evaluate(i=>JSON.parse(localStorage.getItem('veyra-burning-2-slot'+i)),n);
 const stage=()=>p.evaluate(()=>VB.prologue.stage);
 const baselines=new Map();
 const pending=async(n=1,id)=>{const s=await save(n);if(id==='briefing')baselines.set(n,{rpg:s.rpgx?.rpg,cargo:s.cargo});const base=baselines.get(n);if(id&&base){assert.deepEqual(s.rpgx?.rpg,base.rpg,'historical checkpoint retains ordinary RPG pack and state');assert.deepEqual(s.cargo,base.cargo,'historical checkpoint retains ordinary cargo');}assert.equal(s.story,0);assert.equal(s.credits,0);assert.deepEqual(s.flags.startingCreditsGrant,{pending:true});assert.deepEqual(s.owned,['kestrel']);assert.equal(s.flags.capitalFleet,undefined);assert.equal(s.flags.hush,undefined);assert.equal(s.flags.blade,undefined);if(id)assert.equal(s.flags.prologue,id);return s;};
 const historicalPlaces=()=>p.evaluate(()=>VB.G.places.filter(pl=>pl.id==='memory-measured-horizon').length);
 const enterDeck=async(n=1)=>{await click(btn('Begin story'));if(n>1){await p.waitForTimeout(220);await click(p.locator('.slots .opt').filter({has:p.locator('kbd',{hasText:String(n)})}));}
  await pending(n,'briefing');
  for(const caption of ['Enter the command deck','Hear Mara’s report','Hear Valech','Read the dispatch','Unseal the civilian manifest','Take the dispatch','Proceed to the flight deck']){await p.waitForTimeout(220);await click(btn(caption));}
  await p.waitForFunction(()=>VB.prologue.stage==='bridgeOrders'&&VB.G.mode==='foot',null,{polling:100,timeout:30000});await p.settleScene();assert.equal(await historicalPlaces(),1);await pending(n,'bridgeOrders');};
 const pause=async()=>{if(touch)await p.locator('.tb[data-act="menu"]').tap();else await p.keyboard.press('KeyP');await p.sim(.12);await p.waitForTimeout(220);};
 const skip=async(n)=>{await pause();await click(btn('Skip to Halden Terrace'));await p.waitForFunction(()=>VB.G.zone==='city'&&VB.G.mode==='foot'&&VB.prologue.stage===null,null,{polling:100,timeout:30000});assert.equal(await historicalPlaces(),0);const s=await pending(n);assert.equal(s.flags.prologue,undefined);};
 try{
  await enterDeck();await p.shot('historical-deck-'+(touch?'phone':'desktop')+'-orders');
  await shipboard(p,touch,{practice,navigation,onReached:async(id,next)=>{
    await pending(1,next);console.log('actual historical checkpoint',id,'→',next,touch?'touch':'desktop');
    if(id==='bridgeOrders'){
      await pause();await click(btn('Restart prologue checkpoint'));await p.settleScene();assert.equal(await stage(),'bridgeManifest');assert.equal(await historicalPlaces(),1);await pending(1,'bridgeManifest');
    }
    if(id==='bridgeManifest'&&['bridgeLift','bridgeNavigation'].includes(next)||id==='bridgeInventory'){
      const restore=next;
      await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await click(btn('Continue'));await p.waitForFunction(s=>VB.prologue.stage===s&&VB.G.mode==='foot',restore,{polling:100,timeout:30000});await p.settleScene();assert.equal(await historicalPlaces(),1);await pending(1,restore);if(restore==='bridgeNavigation')assert.equal(await p.evaluate(()=>VB.prologue.historicalDeck.map.target),'briefCapitalNav','Continue restores route marker');
    }
    if(next==='bridgeDispatch'){await p.settleScene();await p.shot('historical-deck-'+(touch?'phone':'desktop')+'-hangar');}
  }});
  assert.equal(await stage(),'flight');assert.equal(await historicalPlaces(),0);assert.equal(await p.evaluate(()=>VB.G.veh?.type),'finch');await pending(1,'flight');await skip(1);
  if(award){
    await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
    const result=await p.evaluate(async()=>{const L=await PILOT;const r=await L.play(1,400000,1500);const {rpgState}=await import('/js/rpg.js');return {done:r.done,now:r.now,story:VB.G.story,credits:VB.G.credits,grant:VB.G.flags.startingCreditsGrant,first:VB.G.flags.convergence?.first,access:VB.G.worldAccess.mode,objective:VB.missions.objective()?.text,paid:rpgState().stats['cr.starting-credits']||0};});
    assert.ok(result.done,JSON.stringify(result.now));assert.equal(result.story,1);assert.notEqual(result.first,true,'a completed tutorial does not auto-select Convergence');assert.equal(result.access,'open-world');assert.match(result.objective,/Brannik/);assert.deepEqual(result.grant,{amount:10000000});assert.equal(result.paid,10000000);assert.ok(result.credits>=10000400);
    await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await click(btn('Continue'));await p.waitForFunction(()=>VB.G.story===1&&VB.G.mode==='foot',null,{polling:100,timeout:30000});await p.settleScene();
    const after=await save(1);assert.equal(after.credits,result.credits);assert.deepEqual(after.flags.startingCreditsGrant,{amount:10000000});console.log('PASS combined actual new tutorial one-time award after natural flagship route and Continue',JSON.stringify(result));
  }
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await enterDeck(2);await skip(2);
  assert.equal(p.errs.length,0);console.log('PASS natural fresh '+(touch?'landscape touch':'desktop')+' historical bridge orders, manifest, lift, dispatch, live Finch, Retry/Continue, direct deck Skip and unchanged pending tutorial grant (credits 0)'+(practice?' including actual read-only Inventory filter, historical mission Show on map and correct deck marker receipts':''));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
