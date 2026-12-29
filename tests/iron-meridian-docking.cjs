// Localized later-campaign acceptance starts at the preceding legitimate
// checkpoint. Every action from departing Zenith to disembarking, including
// all four targets and the dock command, uses normal DOM inputs.
const path=require('node:path'), touch=process.argv.includes('touch');
const began=Date.now(),phase=(name,more={})=>console.log('QA_PHASE '+JSON.stringify({test:'meridian',phase:name,wallMs:Date.now()-began,...more}));
require('./lib.cjs').run(async p=>{
  p.on('console',m=>{if(m.text().startsWith('QA_PROGRESS '))console.log(m.text());});
  phase('ordinary-opening-returned');
  if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.evaluate(()=>{
    const {G}=VB; G.story=6; G.joined=true;
    G.flags={flown:1,hush:1,blade:1,hushQ:1,act1:{route:1,awake:1,firstPush:1,bladeCut:1,bladeGuard:1,commonFrame:1,bladeTone:'amber',mentor:'listen',hunter:1,sanctuaryPush:1,sanctuaryPull:1,sanctuary:'shared',evidence:'witnesses'}};
    VB.spawnAt('zenith');VB.missions.start();
    const orig=VB.P.hit;window.DOCK_TRACE=[];VB.P.hit=(damage,own,dir)=>{
      const state=()=>({alive:VB.P.alive,mode:G.mode,health:VB.P.hp,hull:G.veh?.hull,shield:G.veh?.shield,pos:VB.P.pos.toArray(),body:VB.P.body.p.toArray(),r:VB.P.r,obj:B.obj(),prompt:B.prompt()});
      const before=state();orig(damage,own,dir);const after=state();if(before.alive&&(!after.alive||before.health!==after.health||before.hull!==after.hull||before.shield!==after.shield)){DOCK_TRACE.push({damage,source:own?.type||'environment',before,after});if(DOCK_TRACE.length>50)DOCK_TRACE.shift();}
    };
  });
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  phase('legitimate-checkpoint-ready');
  const state=()=>p.evaluate(()=>({alive:VB.P.alive,mode:VB.G.mode,zone:VB.G.zone,at:VB.G.api.dockedAt(),obj:B.obj(),prompt:B.prompt(),pos:VB.P.pos.toArray(),feet:VB.P.body.p.toArray(),r:VB.P.r,hp:VB.P.hp,hull:VB.G.veh?.hull,shield:VB.G.veh?.shield,gens:VB.caps.meridian.subs.filter(e=>e.type==='gen').map(e=>({alive:e.alive,hull:e.hull})),gensDead:VB.G.flags.gensDead,last:VB.G.last,step:VB.missions.step(),death:VB.G.rpg?.stats?.deaths}));
  phase('approach-eval-start');
  const run=await p.evaluate(async()=>{
    const pilot=await PILOT;pilot.T.careful=true;
    // Read-only bounded diagnostic, not a new pilot action or a deadline.
    const at=performance.now(),t0=pilot.T.t,report=()=>{try{console.log('QA_PROGRESS '+JSON.stringify({phase:'meridian-approach',elapsedMs:Math.round(performance.now()-at),simSeconds:Math.round(pilot.T.t-t0),zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive,frozen:!!VB.G.frozen,modal:VB.ui.isOpen()}));}catch{}};
    report();const interval=setInterval(report,25000);
    try{return await pilot.play(7,240000,1600,()=>!VB.P.alive||(/Dock at Iron Meridian/i.test(B.prompt())&&VB.G.flags.gensDead));}finally{clearInterval(interval);report();}
  });
  // Log the return before the separate page-state RPC; on a saturated runner
  // the latter previously timed out before APPROACH could print anything.
  phase('approach-eval-returned',{done:run.done,simSeconds:run.t});
  console.log('APPROACH',JSON.stringify(run),JSON.stringify(await state()));
  const s=await state();if(!s.alive||!s.gensDead||s.gens.length!==4||s.gens.some(g=>g.alive)||!/Dock at Iron Meridian/i.test(s.prompt)){console.log('DAMAGE',JSON.stringify(await p.evaluate(()=>DOCK_TRACE)));throw Error('ordinary route failed before dock action');}
  phase('before-dock-capture');await p.shot('meridian-before-dock-'+(touch?'phone':'desktop'));
  await p.evaluate(()=>{B.tap('KeyE');VB.step(1/60);});console.log('ACTION',JSON.stringify(await state()));
  for(let i=0;i<40;i++){
    await p.sim(.25);const s=await state();if(i%4===0||!s.alive)console.log('DOCK',JSON.stringify(s));
    if(!s.alive)break;
    if(s.mode==='foot'){await p.sim(.25);break;}
  }
  const end=await state();console.log('ARRIVAL',JSON.stringify(end),'DAMAGE',JSON.stringify(await p.evaluate(()=>DOCK_TRACE)));
  p.ok(end.alive&&end.mode==='foot'&&end.at==='meridian'&&/reactor|apprentice|Fen/i.test(end.obj),'all four legitimately defeated; ordinary dock action reaches alive mission continuation');
  if(!end.alive||end.mode!=='foot'||end.at!=='meridian')throw Error('actual docking recovery defect: '+JSON.stringify(end));
  await p.shot('meridian-after-dock-'+(touch?'phone':'desktop'));
  if(touch){const input=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));console.log('TOUCH',JSON.stringify(input));p.ok(input.used.stick&&input.used.act&&!input.blocked.act,'actual mobile controls used for flight and docking');}
  // Ordinary page reload + Continue restores the exact persistent mission
  // checkpoint; a safe external recovery berth remains valid if authored.
  phase('reload-start');await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.getByRole('button',{name:'Continue',exact:true}).click();await p.waitForTimeout(500);await p.sim(.25);
  await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:10000});
  if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const loaded=await state();console.log('CONTINUE',JSON.stringify(loaded));p.ok(loaded.alive&&loaded.gensDead&&loaded.gens.length===4&&loaded.gens.every(g=>!g.alive)&&loaded.step===end.step,'Continue retains earned generator victory, actual defeated records and mission checkpoint');
  // The last safe public berth remains the recovery destination; normal
  // reboarding and return must not require defeating the generators twice.
  if(loaded.at!=='meridian'){
    const again=await p.evaluate(async()=>{const pilot=await PILOT;pilot.T.careful=true;return pilot.play(7,100000,400,()=>!VB.P.alive||(/Dock at Iron Meridian/i.test(B.prompt())&&VB.G.flags.gensDead));});
    console.log('CONTINUE RETURN',JSON.stringify(again),JSON.stringify(await state()));
    if(!again.done||!await p.evaluate(()=>VB.P.alive&&/Dock at Iron Meridian/i.test(B.prompt())))throw Error('Continue cannot return through the actual dock route');
    await p.evaluate(()=>{B.tap('KeyE');VB.step(1/60);});
    for(let i=0;i<40;i++){await p.sim(.25);const s=await state();if(!s.alive||s.mode==='foot')break;}
    await p.sim(.4);
  }
  phase('ordinary-return-state-query');const resumed=await state();console.log('CONTINUED ABOARD',JSON.stringify(resumed));p.ok(resumed.alive&&resumed.mode==='foot'&&resumed.at==='meridian'&&resumed.step===end.step&&resumed.gens.every(g=>!g.alive),'ordinary return after Continue preserves access, deck support and campaign progression');

},touch?{touch:true,tap:true,w:400,h:860}:{}).catch(e=>{console.error(e);process.exitCode=1;});
