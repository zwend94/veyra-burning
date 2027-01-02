// Ordinary desktop/touch access to both real Halden Cargo Dispatch kiosks.
// Inter-district arrival fixtures stage actual district spawns, never mock
// mission state, payouts or dockedAt; this is not a full flight playthrough.
const path=require('node:path'),touch=process.argv[2]==='phone',tag='halden-cargo-'+(touch?'phone':'desktop');
require('./lib.cjs').run(async p=>{
  const pilot=async()=>{
    if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
    if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.evaluate(async()=>{window.F=await import('/js/factions.js');});
  };
  const sites=await p.evaluate(async()=>{
    VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=2000;await VB.spawnAt('halden','city');
    const pl=VB.G.places.find(p=>p.id==='halden'),sites=pl.nativeCargoKiosks;
    if(sites.length!==2)throw Error('exact two actual Cargo Dispatch kiosks required');
    return sites;
  });
  await pilot();await p.sim(.5);
  const walk=async target=>{
    const result=await p.evaluate(async target=>{
      let n=0;
      while(n++<1600&&VB.G.mode==='foot'){
        const dx=target.x-VB.P.pos.x,dz=target.z-VB.P.pos.z,d=Math.hypot(dx,dz);
        if(d<.4){B.key('KeyW',false);for(let j=0;j<5;j++)VB.step(.05);return {reached:true,d};}
        const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);
        B.key('KeyW',Math.abs(e)<.4);VB.step(.05);if(n%30===0)await new Promise(r=>setTimeout(r));
      }
      B.key('KeyW',false);return {reached:false,pos:VB.P.pos.toArray()};
    },target);
    p.ok(result.reached,'actual walk '+JSON.stringify(result));if(!result.reached)throw Error('shop portal waypoint unreachable');
  };
  const use=async()=>{if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);};
  const press=async sel=>{if(touch)await p.tap(sel);else await p.click(sel);await p.waitForTimeout(150);};
  const select=async(label)=>{
    const sel='.talk .opts button:has-text("'+label+'")';
    for(let i=0;i<5&&!(await p.locator(sel).isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
    await press(sel);await p.waitForTimeout(250);
  };
  const go=async site=>{
    await p.evaluate(async s=>{const {placePlayer}=await import('/js/player.js');placePlayer(s.outer.x,s.outer.y,s.outer.z,0);},site);
    await p.sim(.2);await walk(site.front);
    p.ok((await p.evaluate(()=>B.prompt())).includes('Use cargo dispatch'),'actual visible Cargo Dispatch physical prompt '+site.id);
    await use();await p.waitForTimeout(250);
  };
  await go(sites[0]);await p.shot(tag+'-first-kiosk');
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Take the job")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  const quoteText=await p.locator('.talk .say').innerText(),quoted=+quoteText.match(/It pays (\d+)\./)?.[1],before=await p.evaluate(()=>({cr:VB.G.credits,cargo:JSON.stringify(VB.G.cargo)}));
  await select('Take the job');
  const accepted=await p.evaluate(()=>VB.missions.jobState());
  p.ok(accepted?.kind==='courier'&&accepted.reward===quoted&&await p.evaluate(o=>VB.G.credits===o.cr&&JSON.stringify(VB.G.cargo)===o.cargo,before),'actual existing job accepted once; no cargo/advance payment');
  await go(sites[1]);await p.shot(tag+'-second-busy-kiosk');
  for(let i=0;i<5&&!(await p.locator('.talk .opts button').first().isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  p.ok((await p.locator('.talk .say').innerText()).includes('on the clock')&&!(await p.locator('.talk .opts button:has-text("Take the job")').isVisible())&&await p.evaluate(j=>JSON.stringify(VB.missions.jobState())===JSON.stringify(j),accepted),'other kiosk displays active work rather than duplicate job');
  await press('.talk .opts button');
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));p.ok(r.used.stick>0&&!Object.values(r.blocked).some(Boolean),'genuine touch-stick input '+JSON.stringify(r));}
  await p.evaluate(()=>VB.G.api.save());
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  p.ok(await p.evaluate(j=>JSON.stringify(VB.missions.jobState())===JSON.stringify(j)&&VB.G.last==='halden'&&VB.G.lastZone==='city',accepted),'Continue restores exact original courier seed and reward');
  const destination=()=>p.evaluate(()=>{const m=VB.missions.markers().find(q=>q.kind==='job');return m?.pos?VB.G.places.find(pl=>pl.zone==='city'&&pl.pos?.distanceTo(m.pos)<.01)?.id:null;});
  const resume=await p.evaluate(()=>({objective:VB.missions.jobObjective()?.text,dock:VB.G.api.dockedAt(),cr:VB.G.credits}));
  let pickup=await destination(),delivery=null,objective=resume.objective;
  if(objective?.startsWith('Deliver')){
    // A random courier whose pickup is Halden may collect automatically when
    // Continue settles in Halden; require genuine original quote and arrival.
    delivery=pickup;pickup='halden';
    p.ok(/ from Halden to /.test(quoteText)&&resume.dock==='halden'&&resume.cr===before.cr&&!!delivery&&delivery!==pickup,'ordinary Continue collected at the real Halden pickup without premature payout');
  }else{
    p.ok(!!pickup&&objective?.startsWith('Collect'),'canonical courier pick-up names an actual urban district');
    await p.evaluate(id=>VB.spawnAt(id,'city'),pickup);await p.sim(.8);
    delivery=await destination();objective=await p.evaluate(()=>VB.missions.jobObjective()?.text);
    p.ok(!!delivery&&delivery!==pickup&&objective?.startsWith('Deliver'),'staged real district arrival advances canonical job to delivery');
  }
  p.ok(!!delivery&&delivery!==pickup&&objective?.startsWith('Deliver')&&await p.evaluate(x=>VB.G.credits===x,before.cr),'canonical pickup completed before delivery, no premature payment '+JSON.stringify({pickup,delivery,objective,quoteText}));
  const expected=await p.evaluate(q=>q.reward+(q.free?F.jobBonus(q.reward):0)+(VB.G.flags.tip?Math.round(q.reward*.05):0),accepted);
  await p.evaluate(id=>VB.spawnAt(id,'city'),delivery);await p.sim(1);
  p.ok(await p.evaluate(x=>!VB.missions.jobState()&&VB.G.credits===x,before.cr+expected),'real authored arrival completes exactly one payout');
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  p.ok(await p.evaluate(x=>!VB.missions.jobState()&&VB.G.credits===x,before.cr+expected),'Continue preserves completed delivery and exact reward without duplication');
},touch?{w:400,h:860,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exitCode=1;});
