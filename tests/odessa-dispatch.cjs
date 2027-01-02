// Actual workshop console use on desktop/touch; only the story/position is staged.
// The original odessa-workshop.cjs independently covers all existing counters and lifecycle.
const assert = require('node:assert/strict'), touch=process.argv.includes('touch');
require('./lib.cjs').run(async p=>{
  p.setDefaultTimeout(15000);
  await p.emulateMedia({reducedMotion:'reduce'});
  const tap=async selector=>{if(touch)await p.tap(selector);else await p.click(selector);await p.waitForTimeout(180);};
  const act=async()=>{if(touch)await tap('[data-act="act"]');else await p.keyboard.press('e');await p.sim(.2);};
  const stage=async story=>p.evaluate(story=>{VB.G.story=story;VB.missions.start();},story);
  const snapshot=()=>p.evaluate(()=>structuredClone({story:VB.G.story,step:VB.missions.step(),credits:VB.G.credits,flags:VB.G.flags}));
  const equal=(actual,expected,label)=>{assert.deepEqual(actual,expected,label);p.ok(true,label);};
  const resumeSeconds=.3,resumeDt=1/60;
  const resumed=(actual,saved)=>{
    const expected=structuredClone(saved),econ=expected.flags.econ;
    // tests/lib.cjs sim(s,dt) runs Math.round(s/dt) steps. economy.js tick
    // advances both the clock and pending market-event countdown by exactly dt.
    // This fixture has no active event and cannot reach its next event in 0.3s;
    // all other fields, including paid grant, balance and event list, stay exact.
    assert.ok(econ?.next>resumeSeconds&&econ.events.length===0,'no market event can start during the resume interval');
    for(let i=0,n=Math.round(resumeSeconds/resumeDt);i<n;i++){econ.clock+=resumeDt;econ.next=Math.max(0,econ.next-resumeDt);}
    console.log('Continue campaign expected',JSON.stringify(expected),'observed',JSON.stringify(actual));
    equal(actual,expected,'ordinary Continue retains campaign/credits/flags');
  };
  const go=async()=>{const result=await p.evaluate(async()=>{
    const W=await import('/js/odessa-workshop.js'), world=await import('/js/world.js'), player=await import('/js/player.js');
    const s=W.odessaWorkshopState().site,c=Math.cos(s.yaw),sn=Math.sin(s.yaw);
    const at=(x,z)=>[s.x+x*c+z*sn,s.y,s.z-x*sn+z*c];
    const [x,y,z]=at(3.15,-5.05),[a,,d]=at(3.15,-5.55);
    const yaw=Math.atan2(x-a,z-d);
    player.placePlayer(x,y+.05,z,yaw);VB.P.camYaw=yaw;VB.step(.05);
    return {solid:world.solid(x,y+.9,z,.34,.8).length};
  });await p.sim(.5);assert.equal(result.solid,0,'console front is a clear playable position');};
  const prompt=()=>p.evaluate(()=>document.querySelector('.prompt:not([hidden])')?.innerText||'');
  const open=async()=>{await go();p.ok((await prompt()).includes('Read workshop dispatch'),'actual visible workshop console prompt');await act();
    await p.getByText('Workshop dispatch',{exact:true}).waitFor({state:'visible'});
    // ui.open deliberately ignores pointer events for its first 180ms.
    // A visible heading alone is not a ready-to-use choice.
    await p.waitForTimeout(240);};
  const route=()=>p.evaluate(()=>{const j=VB.missions.journal(),q=[...j.active,...j.available].find(x=>x.id==='story');return {zone:q.zone,pos:q.pos.toArray(),label:q.giverName||q.place};});
  const way=()=>p.evaluate(()=>{const w=VB.G.waypoint;return w&&{zone:w.zone,pos:w.pos.toArray(),label:w.label,precision:w.precision};});
  const select=async()=>{await tap('.talk .opt:has-text("Track Brannik")');await p.waitForFunction(()=>!VB.ui.isOpen(),null,{polling:50});};
  await p.evaluate(()=>VB.spawnAt('halden'));
  await stage(0);await go();p.ok(!(await prompt()).includes('Read workshop dispatch'),'no premature story0 dispatch');
  // Stage the existing authorized chapter0→1 grant rather than an impossible
  // tutorial-pending flag on a completed campaign. This is setup, not a tutorial playthrough.
  const grant=await p.evaluate(async()=>{const S=await import('/js/starting-credits.js'),C=await import('/js/commerce.js'),{G}=VB;const previous=G.story;G.story=1;const before=G.credits,amount=S.awardStartingCredits(G,previous,C.earn);VB.missions.start();return {amount,before,after:G.credits,flag:G.flags.startingCreditsGrant};});
  assert.ok(Number.isSafeInteger(grant.amount)&&grant.after===grant.before+grant.amount&&grant.flag.amount===grant.amount,'stage setup uses original paid tutorial grant');
  await open();
  p.ok(await p.getByText(/Marsh has the seedlings.*Broken Compass/).isVisible(),'original contextual local contact briefing');
  const state=await snapshot(), target=await route();
  p.ok(target.label==='Brannik'&&target.zone==='city','authoritative current existing campaign identifies Brannik');
  await select();
  const tracked=await way();console.log('dispatch target',JSON.stringify(target),'waypoint',JSON.stringify(tracked));
  assert.deepEqual(tracked,{...target,precision:3},'console must set the exact real journal destination');
  p.ok(true,'console sets the real existing journal destination in the shared waypoint');
  equal(await snapshot(),state,'read-only console does not grant credits, advance missions or write flags');
  await p.shot('odessa-dispatch-'+(touch?'touch':'desktop'));
  // A choice held open across a changed route must not overwrite the prior waypoint.
  await open();await p.evaluate(()=>{VB.G.story=2;VB.G.waypoint=null;});await select();
  p.ok(!await way(),'stale prior contact choice cannot establish waypoint');
  await stage(1);await go();await p.evaluate(()=>VB.G.api.save());const saved=await snapshot();
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await p.getByRole('button',{name:'Continue',exact:true}).waitFor({timeout:15000});
  if(touch)await p.getByRole('button',{name:'Continue',exact:true}).tap();else await p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:15000});await p.sim(resumeSeconds,resumeDt);
  resumed(await snapshot(),saved);
  await open();const afterReload=await snapshot();await select();equal(await way(),{...await route(),precision:3},'same terminal retargets current real route after Continue');
  equal(await snapshot(),afterReload,'revisited terminal does not create progress or repeat payouts');
},touch?{w:390,h:844,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exit(1);});
