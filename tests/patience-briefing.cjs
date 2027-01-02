// Actual optional Long Patience briefing from a focused prior-chapter fixture.
// Approach, dialogue, cinematic, skip/Continue and acceptance use ordinary UI.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone');
const id='veyra.act1.02.patience-briefing',profile=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
  const run=s=>p.sim(s,1/30),btn=name=>p.getByRole('button',{name,exact:true});
  const option=re=>p.locator('.talk button.opt').filter({hasText:re});
  const acceptance=/I’ll speak to Deke\./,briefing=/View story scene: The first operational briefing/;
  const click=async loc=>{if(phone)await loc.tap({timeout:10000});else await loc.click({timeout:10000});await p.waitForTimeout(200);};
  const install=async(reload=false)=>{
    if(reload){await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});}
    if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  };
  const now=()=>p.evaluate(()=>({story:VB.G.story,step:VB.missions.step(),credits:VB.G.credits,joined:VB.G.joined,pos:VB.P.body.p.toArray(),flags:JSON.stringify(VB.G.flags),zone:VB.G.zone,mode:VB.G.mode,frozen:VB.G.frozen}));
  const nearVarro=async()=>{
    await p.waitForFunction(()=>!VB.ui.isOpen()&&!VB.G.frozen,null,{polling:100,timeout:10000});
    if(!phone&&!(await p.evaluate(()=>document.pointerLockElement===document.querySelector('#view')))){await p.locator('#view').click();await run(.1);}
    const result=await p.go(async()=>{
      const {P,G}=VB,pilot=await PILOT,target=()=>G.api.npcPos('varro'),ok=()=>/Varro/i.test(B.prompt()),face=B.face;
      assertTarget();
      function assertTarget(){if(!target())throw Error('actual Varro not mounted');}
      B.face=(x,y,z)=>{const dx=x-P.pos.x,dz=z-P.pos.z,error=B.ang(P.camYaw,Math.atan2(-dx,-dz));B.look(-error/(.0022*G.sens),0);return Math.abs(error);};
      try{await pilot.walk(target,ok,120);}finally{B.face=face;B.key('KeyW',false);B.key('ShiftLeft',false);}
      return {ok:ok(),prompt:B.prompt(),docked:G.api.dockedAt(),distance:P.pos.distanceTo(target())};
    });assert.equal(result.docked,'patience');assert.ok(result.ok,JSON.stringify(result));assert.ok(result.distance<=5,JSON.stringify(result));
    assert.match(await p.evaluate(()=>VB.missions.objective()?.text||''),/Report to Commander Varro/,'actual active report step before ordinary interaction');
    if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');
    await run(.15);await p.waitForTimeout(250);
    await p.waitForFunction(()=>VB.ui.isOpen(),null,{polling:50,timeout:5000});
    // lib.cjs freezes requestAnimationFrame; reveal authored dialogue through
    // its actual Next button rather than expecting the typewriter to finish.
    for(let i=0;i<4&&!(await option(acceptance).isVisible());i++){
      const next=p.locator('.talk button.next:visible');if(await next.count())await click(next);else break;
    }
    const menu=await p.locator('.talk').filter({visible:true}).innerText().catch(()=>'<not visible>');
    assert.equal(await option(acceptance).isVisible(),true,'actual Varro report options: '+menu);
  };
  await install();
  // Stage only previously earned campaign prerequisites and the carrier
  // arrival. No synthetic dialogue, cue, mission advance or reward callback.
  await p.evaluate(async()=>{const g=VB.G;delete g.flags.act1;g.story=2;g.joined=true;g.flags.flown=1;await VB.spawnAt('patience');VB.missions.start();});
  await run(1.5);await p.settleScene();await nearVarro();
  assert.equal(await p.evaluate(()=>VB.G.story),2);assert.equal(await option(briefing).isVisible(),true,'actual Varro report includes the optional cinematic');
  const before=await now();
  await click(option(briefing));
  await p.waitForFunction(id=>VB.G.api.cinematic.activeId===id,id,{polling:50,timeout:10000});
  assert.equal(await p.evaluate(()=>document.pointerLockElement===null),true);
  assert.match(await p.locator('.film-speech').innerText(),/Flight deck.*berths are working places/s);
  await p.sim(3);await p.shot('patience-briefing-'+profile+'-deck');
  const live=await now();assert.equal(live.story,before.story);assert.equal(live.step,before.step);assert.equal(live.credits,before.credits);assert.equal(live.flags,before.flags);assert.deepEqual(live.pos,before.pos);
  await click(btn('Continue'));assert.match(await p.locator('.film-speech').innerText(),/Commander Varro.*Three haulers/s);
  await p.sim(3);await p.shot('patience-briefing-'+profile+'-varro');
  if(phone)await click(btn('Skip cinematic'));
  else {await click(btn('Continue'));assert.match(await p.locator('.film-speech').innerText(),/Deke/);await click(btn('Return to gameplay'));}
  await p.waitForFunction(()=>!VB.G.api.cinematic.activeId&&!VB.ui.isOpen()&&!VB.G.frozen,null,{polling:50,timeout:10000});
  const after=await now();assert.equal(after.story,2);assert.equal(after.step,before.step);assert.equal(after.credits,before.credits);assert.equal(after.joined,true);
  const expected=JSON.parse(before.flags);expected.cinematicSeen=[...new Set([...(expected.cinematicSeen||[]),id])];assert.deepEqual(JSON.parse(after.flags),expected);
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));assert.equal(saved.v,2);assert.equal(saved.story,2);assert.equal(saved.credits,before.credits);assert.ok(saved.flags.cinematicSeen.includes(id));
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await click(btn('Continue'));await install(true);await run(1.5);await p.settleScene();
  assert.equal(await p.evaluate(id=>VB.G.api.cinematic.seen(id),id),true);assert.equal(await p.evaluate(()=>VB.G.story),2);
  await nearVarro();assert.equal(await option(briefing).count(),0);
  await click(option(acceptance));await run(.6);
  p.ok(await p.evaluate(()=>VB.G.story===3),'ordinary Varro report accepts and advances unchanged chapter');
  p.ok(await p.evaluate(credits=>VB.G.credits===credits+500,before.credits),'original 500-credit report reward remains exactly once');
  if(phone)p.ok(await p.evaluate(()=>B.used.stick>0),'real touch stick used');
  assert.deepEqual(p.errs,[]);
},{w:phone?844:1280,h:phone?390:720,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exitCode=1;});
