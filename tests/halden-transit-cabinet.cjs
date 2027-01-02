// Actual desktop/touch access to each existing Halden transit information cabinet.
// Staged outer approach, ordinary input to reach and select waypoint, actual Continue.
const assert=require('node:assert/strict'),path=require('node:path'),touch=process.argv[2]==='phone',tag='halden-transit-info-'+(touch?'phone':'desktop');
require('./lib.cjs').run(async p=>{
  const pilot=async()=>{
    if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
    if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.evaluate(async()=>{window.R=await import('/js/rpg.js');window.TP=await import('/js/halden-activity-plan.js');});
  };
  const sites=await p.evaluate(async()=>{
    VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=2000;VB.G.cargo={lumen:12,coolant:12};await VB.spawnAt('halden','city');
    const pl=VB.G.places.find(p=>p.id==='halden'),sites=pl.nativeVending.filter(s=>s.variant===2);
    if(pl.nativeVending.length!==8||sites.length!==1)throw Error('exact native vending props required');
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
    p.ok((await p.evaluate(()=>B.prompt())).includes('Use transit information'),'actual visible Transit information physical prompt '+site.id);
    await use();await p.waitForTimeout(250);
  };
  const snap=()=>p.evaluate(()=>({credits:VB.G.credits,bundle:JSON.stringify(R.rpgSave()),cargo:JSON.stringify(VB.G.cargo),pos:VB.P.pos.toArray(),mode:VB.G.mode}));
  const site=sites[0],start=await snap();
  await go(site);await p.shot(tag+'-cabinet');
  for(let i=0;i<8&&!(await p.locator('.talk .opts').isVisible());i++){if(await p.locator('.talk .next').isVisible())await press('.talk .next');else await p.waitForTimeout(200);}
  const nearest=await p.evaluate(s=>[...TP.HALDEN_TRANSIT_STOPS].sort((a,b)=>Math.hypot(a.at[0]-s.front.x,a.at[2]-s.front.z)-Math.hypot(b.at[0]-s.front.x,b.at[2]-s.front.z))[0],site);
  assert.equal(nearest.id,'halden-west-clinic');
  const info=await p.locator('.talk .say').innerText();assert.ok(info.includes(nearest.name)&&info.includes('4 cr')&&info.includes('12 cr')&&info.includes('Pay at a physical boarding stop'));
  const before=await snap();await select('Track '+nearest.name);
  const way=await p.evaluate(()=>({zone:VB.G.waypoint?.zone,pos:VB.G.waypoint?.pos.toArray(),label:VB.G.waypoint?.label,precision:VB.G.waypoint?.precision,credits:VB.G.credits}));
  assert.deepEqual(way,{zone:'city',pos:nearest.at,label:'Halden Transit: '+nearest.name,precision:3,credits:before.credits});
  const after=await snap();assert.deepEqual(after,before,'route selection does not charge, move player or change inventory');await p.shot(tag+'-tracked');
  // Walk the actual ordinary city graph all the way from the cabinet to
  // the player-selected existing stop; no staged placement after tracking.
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const walked=await p.evaluate(async near=>{const pilot=await PILOT,V=VB.P.pos.constructor,goal=new V(...near.at);const reached=await pilot.walk(()=>goal,()=>Math.hypot(VB.P.pos.x-goal.x,VB.P.pos.z-goal.z)<2.65&&B.prompt().includes('Board Halden Transit'),100);return {reached,pos:VB.P.pos.toArray(),prompt:B.prompt(),distance:Math.hypot(VB.P.pos.x-goal.x,VB.P.pos.z-goal.z)};},nearest);
  assert.ok(walked.reached&&walked.distance<2.8,JSON.stringify(walked));await p.shot(tag+'-actual-stop');
  assert.equal((await snap()).credits,before.credits);
  await use();
  const destination=await p.evaluate(from=>TP.transitDestinations(from,false).find(d=>d.id==='halden-concord-gate'),nearest.id);
  await select(destination.name+' — '+destination.cost+' cr');
  await p.waitForFunction(({at,credits})=>VB.G.mode==='foot'&&Math.hypot(VB.P.pos.x-at[0],VB.P.pos.z-at[2])<4&&VB.G.credits===credits,{at:destination.at,credits:before.credits-destination.cost},{polling:100,timeout:30000});
  const receipt=await snap();assert.equal(receipt.credits,before.credits-destination.cost);assert.equal(receipt.bundle,before.bundle);assert.equal(receipt.cargo,before.cargo);
  await p.shot(tag+'-paid-arrival');
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));p.ok(r.used.stick>0&&!Object.values(r.blocked).some(Boolean),'genuine touch-stop route '+JSON.stringify(r));}
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  const c=p.getByRole('button',{name:'Continue',exact:true});await c.waitFor();await p.waitForTimeout(240);await (touch?c.tap():c.click());
  await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:20000});await pilot();await p.sim(.4);
  const restored=await snap();assert.equal(restored.credits,receipt.credits);assert.equal(restored.bundle,receipt.bundle);assert.equal(restored.cargo,receipt.cargo);
  await go(site);
  // Stop and settle through ordinary released controls before the exact
  // position comparison; the prior run snapped while body damping was
  // still integrating the last 0.00072 m of walk motion.
  await p.evaluate(()=>{for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);B.mouse(0,false);B.mouse(2,false);});
  await p.sim(3);assert.ok(await p.evaluate(()=>VB.P.body.v.length()<1e-7),'ordinary stationary cancellation fixture');
  const cancelled=await snap();await select('Leave');await p.sim(.1);assert.deepEqual(await snap(),cancelled);
  console.log(JSON.stringify({site:site.id,nearest:nearest.id,walked,way,destination:destination.id,credits:[before.credits,receipt.credits,restored.credits],tag}));
},touch?{w:844,h:390,touch:true,tap:true}:{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
