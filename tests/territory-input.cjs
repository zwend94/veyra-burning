// Native ordinary-input entry and Continue for recovered district arrangements.
// The already-liberated district and elapsed play/job counters are explicit
// fixtures. No direct mission-service calls, movement teleport or reward edits.
const path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
  const wait=ms=>p.waitForTimeout(ms),run=s=>p.evaluate(s=>{for(let i=0;i<s*30;i++)if(!VB.G.frozen)VB.step(1/30)},s);
  const press=async sel=>{await(phone?p.tap(sel):p.click(sel));await wait(180);};
  async function inject(){
    if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
    if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
    await p.addScriptTag({path:path.join(__dirname,'talkkit.js')});
    await p.waitForFunction(()=>window.H,null,{polling:50});
  }
  const talk=async()=>{const ok=await p.evaluate(()=>H.talk('tamsin'));await run(.2);await wait(250);return ok;};
  async function pick(text){
    for(let i=0;i<12;i++){
      const options=await p.locator('.talk button.opt').all();
      for(const opt of options)if(await opt.isVisible()&&!(await opt.isDisabled())&&(await opt.textContent()).includes(text)){
        if(phone)await opt.tap();else await opt.click();await wait(180);await run(.2);return true;
      }
      const next=p.locator('.talk button.next');
      if(await next.isVisible())await press('.talk button.next');else await wait(150);
    }
    return false;
  }
  await p.evaluate(()=>{
    const {G}=VB;G.story=99;VB.missions.start();G.joined=true;G.flags.flown=1;delete G.flags.won;
    G.flags.posts={halden:7};delete G.flags.turf;G.credits=1000;VB.spawnAt('halden','city');
  });
  await inject();await run(2);
  p.ok(await talk(),'ordinary input walk and talk to Tamsin');
  p.ok(await pick('Arrange a free district'),'free-district arrangement is an actual NPC option');
  const name=await p.evaluate(()=>VB.G.places.find(x=>x.id==='halden'&&x.zone==='city').name);
  p.ok(await pick(name),'select the already-free Halden district');
  p.ok(await pick('A neighbourhood watch'),'choose existing neighbourhood watch arrangement');
  p.ok(await pick('Good luck to it.'),'complete the authored conversation');await run(2);
  const arranged=await p.evaluate(()=>({arr:VB.G.flags.turf?.arr?.halden,credits:VB.G.credits,watch:VB.G.ents.filter(x=>x.alive&&x.name==='Neighbourhood watch').length,posts:VB.G.flags.posts.halden}));
  p.ok(arranged.arr==='watch'&&arranged.credits===1000&&arranged.watch===2&&arranged.posts===7,'real persisted arrangement, two visible local watch actors and no phantom reward '+JSON.stringify(arranged));
  await p.shot('territory-entry-'+tag);
  // Advance the already-earned game's time/job counters, not the warning
  // itself: the original scheduler must create its own warning.
  await p.evaluate(()=>{const {G}=VB;G.journal.stats.time=G.flags.turf.since.halden+3601;G.journal.stats.jobs=10;G.flags.turf.next=10;});
  await run(3);
  const warning=await p.evaluate(()=>VB.G.flags.turf?.threat);
  p.ok(warning?.town==='halden','actual scheduler creates a Halden warning');
  p.ok(await talk(),'ordinary input revisit to Tamsin');
  p.ok(await pick('Defend '+name),'actual offered defence entry');await run(.5);
  const entered=await p.evaluate(()=>({title:VB.missions.jobTitle(),objective:VB.missions.jobObjective(),credits:VB.G.credits,threat:VB.G.flags.turf?.threat,posts:VB.G.flags.posts.halden}));
  p.ok(entered.title==='Hold '+name&&entered.objective&&entered.credits===1000&&entered.threat?.town==='halden'&&entered.posts===7,'actual defence job starts, no advance payment or post loss '+JSON.stringify(entered));
  if(phone)p.ok(await p.evaluate(()=>B.used.stick&&B.used.act),'on-screen stick and action button actually used');
  await p.evaluate(()=>VB.G.api.save());await p.reload({waitUntil:'commit'});
  await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await wait(240);
  const next=p.getByRole('button',{name:'Continue',exact:true});if(phone)await next.tap();else await next.click();
  await p.waitForFunction(()=>VB.G.mode==='foot',null,{timeout:15000,polling:100});await run(.2);
  const resumed=await p.evaluate(()=>({title:VB.missions.jobTitle(),credits:VB.G.credits,threat:VB.G.flags.turf?.threat,arr:VB.G.flags.turf?.arr?.halden,posts:VB.G.flags.posts.halden}));
  p.ok(resumed.title===entered.title&&resumed.credits===entered.credits&&JSON.stringify(resumed.threat)===JSON.stringify(entered.threat)&&resumed.arr==='watch'&&resumed.posts===7,'ordinary Continue retains the live defence checkpoint, choice and exact credits '+JSON.stringify(resumed));
  await p.shot('territory-resume-'+tag);
},phone?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1)});
