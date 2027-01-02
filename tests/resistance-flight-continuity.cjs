// First Blood uses an existing scripted convoy. Leaving its zone retires live actors;
// a return or ordinary Continue must restart the same checkpoint, not report casualties.
const phone=process.argv.includes('phone'),path=require('node:path');
require('./lib.cjs').run(async p=>{
  const boot=async()=>{if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});};
  const before=await p.go(async()=>{
    const {G,missions}=VB;
    // Existing earlier-chapter fixture only. Settle the ordinary starting
    // grant canonically so a later reload cannot confuse it with sortie pay.
    const {awardStartingCredits}=await import('/js/starting-credits.js'),{earn}=await import('/js/commerce.js');
    G.story=1;awardStartingCredits(G,0,earn);delete G.flags.act1;G.story=3;G.joined=true;G.flags.watchPublic=true;G.flags.flown=1;
    await VB.spawnAt('patience');await new Promise(r=>setTimeout(r,400));missions.start(0);
    return {story:G.story,credits:G.credits,zone:G.zone,mode:G.mode,watchPublic:G.flags.watchPublic};
  });
  p.ok(before.story===3&&before.zone==='space'&&before.mode==='foot'&&before.watchPublic,'staged existing deck record; actual controls for all subsequent travel and launch');
  await boot();
  const result=await p.go(async()=>{
    const {G,P,missions,ui}=VB,L=await PILOT,{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor('city');
    const convoy=()=>G.ents.filter(e=>e.kind==='ship'&&e.name==='Refugee hauler');
    const wing=()=>G.ents.filter(e=>e.kind==='ship'&&['Finch Two','Finch Three','Finch Four','Relief Finch'].includes(e.name));
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),notices=[],original=ui.missionNotice;
    ui.missionNotice=function(...args){notices.push(args[0]);return original.apply(this,args);};
    const motion=async(z,target)=>{
      const until=performance.now()+90000, t0=L.T.t;
      while(G.zone!==z&&P.alive&&performance.now()<until&&L.T.t-t0<180){
        if(G.crossing||G.frozen){L.free();await wait(40);await L.tick(.08);continue;}
        if(G.mode!=='fly')break;
        B.flyTo(target(),1);B.key('ShiftLeft',true);await L.tick(.2);
      }
      L.free();
      for(let i=0;i<100&&G.crossing;i++){await wait(50);await L.tick(.08);}
      await L.tick(.5);
      return {zone:G.zone,story:G.story,step:missions.step(),mode:G.mode,pos:P.pos.toArray().map(Math.round),alive:P.alive,sub:missions.objective()?.sub};
    };
    try {
      const ready=await L.play(4,120000,400,()=>convoy().length===3&&/Wave 1 of 2/.test(missions.objective()?.sub||''));
      const old=convoy(),oldWing=wing(),initial={done:ready.done,haulers:old.length,alive:old.filter(e=>e.alive).length,wing:oldWing.length,step:missions.step(),story:G.story,sub:missions.objective()?.sub,credits:G.credits};
      if(!ready.done)return {initial,now:ready.now,notices};
      const down=await motion('city',()=>planet.center.clone());
      const retired={haulers:old.filter(e=>e.removed&&!e.alive).length,wing:oldWing.filter(e=>e.removed&&!e.alive).length,anyLive:[...old,...oldWing].some(e=>G.ents.includes(e)&&e.alive)};
      const up=await motion('space',()=>new P.pos.constructor(P.pos.x,planet.top+1600,P.pos.z));
      const fresh=convoy(),freshWing=wing();
      const returnState={haulers:fresh.length,alive:fresh.filter(e=>e.alive).length,wing:freshWing.length,newActors:[...fresh,...freshWing].every(e=>![...old,...oldWing].includes(e)),credits:G.credits,story:G.story,step:missions.step(),sub:missions.objective()?.sub,watchPublic:G.flags.watchPublic};
      // Existing save authority/checkpoint, followed by actual ordinary Continue.
      G.api.save();
      return {initial,down,retired,up,returnState,notices,touch:window.B?.used};
    }finally{ui.missionNotice=original;L.free();}
  });
  console.log('CONTINUITY',JSON.stringify(result));
  p.ok(result.initial?.done&&result.initial.haulers===3&&result.initial.wing===4&&result.initial.step===1,'ordinary Deke briefing, launch and original first wave checkpoint');
  p.ok(result.down?.zone==='city'&&result.down.alive&&result.retired.haulers>0&&!result.retired.anyLive,'actual atmospheric departure retires live convoy actors instead of leaving them loaded');
  p.ok(result.up?.zone==='space'&&result.up.alive&&result.returnState?.haulers===3&&result.returnState.alive===3&&result.returnState.wing===4&&result.returnState.newActors,'ordinary orbital return creates exactly a fresh bounded convoy and named wing');
  p.ok(result.returnState?.story===3&&result.returnState.step===1&&result.returnState.credits===result.initial.credits&&result.returnState.watchPublic===true,'no fabricated mission progress/reward/pledge change');
  p.ok(!result.notices.some(t=>/convoy was lost/i.test(t)),'retired live entities do not create a false convoy-loss notice');
  if(phone)p.ok(Object.values(result.touch||{}).some(n=>n>0),'actual native touch controls used');
  if(!result.returnState)return;
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  const c=p.getByRole('button',{name:'Continue',exact:true});await c.waitFor({timeout:15000});await p.waitForTimeout(240);if(phone)await c.tap();else await c.click();
  await p.waitForFunction(()=>VB.G.story===3&&!VB.ui.isOpen(),null,{polling:100,timeout:20000});
  await p.waitForTimeout(500);await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});
  await boot();
  const resumed=await p.go(async()=>{
    const {G,missions}=VB,L=await PILOT,convoy=()=>G.ents.filter(e=>e.kind==='ship'&&e.name==='Refugee hauler'&&e.alive);
    const initial={story:G.story,step:missions.step(),credits:G.credits,watchPublic:G.flags.watchPublic,sub:missions.objective()?.sub};
    const r=await L.play(4,120000,400,()=>convoy().length===3);
    return {initial,done:r.done,story:G.story,step:missions.step(),credits:G.credits,haulers:convoy().length,sub:missions.objective()?.sub,now:r.now};
  });
  console.log('RESUME',JSON.stringify(resumed));
  p.ok(resumed.initial.story===3&&resumed.initial.step===1&&resumed.initial.credits===result.returnState.credits&&resumed.initial.watchPublic===true,'ordinary Continue preserves First Blood checkpoint, credits and pledge');
  p.ok(resumed.done&&resumed.haulers===3&&resumed.story===3&&resumed.step===1&&resumed.credits===result.returnState.credits,'ordinary re-launch after Continue resumes exactly one fresh convoy without payout');
  await p.shot('finch-continuity-'+(phone?'phone':'desktop'));
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exitCode=1;});
