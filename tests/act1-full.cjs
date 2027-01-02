// One fresh save from Halden, no mission jumps/teleports, no injected
// equipment, rewards, defeat or state. The live prologue skip is used to
// reach the first playable district; separate prologue tests own its flight.
// A bounded run may stop at a real chapter and export its authentic game
// save. A later run imports that unchanged file via Settings and Continue;
// never edit a checkpoint to make it pass.
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),seconds=+process.argv[2]||900;
const stop=+(process.env.VB_ACT1_STOP||8),resume=process.env.VB_ACT1_RESUME,shots=path.join(__dirname,'shots'),liberationWitness=process.env.VB_LIBERATION_WITNESS;
const nextChapterWitness=process.env.VB_LIBERATION_NEXT==='1';
if(liberationWitness&&(!resume||stop!==2))throw Error('Liberation witness requires authentic story1 continue to story2');
if(nextChapterWitness&&(!resume||stop!==3))throw Error('next witness requires authentic earned story2');
if(!Number.isInteger(stop)||stop<1||stop>8)throw Error('invalid Act I stop');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const lib=require('./lib.cjs');
const run=nextChapterWitness?async(fn,o)=>{
  // Authentic continuation starts at the title; no disposable new campaign.
  const [b,p]=await lib.open(o);let bad=0;
  p.ok=(v,label)=>{console.log((v?'ok    ':'FAIL  ')+label);if(!v)bad++;};
  try{await fn(p);p.ok(!p.errs.length,'no page errors');}finally{await b.close();}
  if(bad)process.exitCode=1;
}:lib.run;
run(async p=>{
  const boot=async()=>{await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.waitForTimeout(240);};
  const button=async t=>{await p.waitForTimeout(240);await p.getByRole('button',{name:t,exact:true}).click();};
  let expected=0,incoming=null;
  if(resume){
    const raw=fs.readFileSync(resume,'utf8'),s=JSON.parse(raw);if(s.v!==2||s.flags?.act1?.route!==1||!Number.isInteger(s.story)||s.story<0||s.story>=stop||(s.story===0&&!s.step&&!s.flags.act1.awakeningStep))throw Error('not an authentic prior revised Act I checkpoint in range');
    expected=s.story;incoming=s;console.log('IMPORT AUTHENTIC CHECKPOINT',JSON.stringify({sha256:hash(raw),story:s.story,step:s.step,credits:s.credits}));
    // Title import is the same supported transfer as a player moving a save
    // between browsers. The starter page created by lib.run is throwaway.
    await p.reload();await boot();await button('Settings');
    const [fc]=await Promise.all([p.waitForEvent('filechooser'),button('Import save')]);await fc.setFiles({name:'act1-continuation.json',mimeType:'application/json',buffer:Buffer.from(raw)});
    await p.waitForTimeout(500);await p.reload();await boot();await button('Continue');await p.waitForTimeout(500);await p.sim(.2);
    await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:10000});
  }
  const initial=await p.evaluate(()=>({story:VB.G.story,route:VB.G.flags.act1?.route,zone:VB.G.zone,mode:VB.G.mode,credits:VB.G.credits,flags:VB.G.flags.act1}));
  console.log(resume?'CONTINUED ACT I':'FRESH ACT I',JSON.stringify(initial));
  p.ok(initial.story===expected&&initial.route===1&&initial.mode==='foot'&&(!incoming||(initial.credits===incoming.credits&&Object.entries(incoming.flags.act1).every(([k,v])=>initial.flags[k]===v))),resume?'authentic checkpoint imports and Continues with the original earned progress':'new-game revised route starts on Halden');
  if(initial.story!==expected||initial.route!==1)throw Error('not the requested revised route');
  const witnessState=()=>p.evaluate(async()=>{const {rpgState}=await import('/js/rpg.js'),{journalState}=await import('/js/journal.js'),{G}=VB;return {story:G.story,credits:G.credits,access:G.worldAccess.mode,preference:G.startingCredits,grant:G.flags.startingCreditsGrant,paid:rpgState().stats['cr.starting-credits']||0,chapters:journalState().stats.chapters||0,earned:journalState().stats.earned||0,joined:G.joined,first:G.flags.convergence?.first,objective:VB.missions.objective()?.text,zone:G.zone,mode:G.mode};});
  let earnedOpening=null;
  if(liberationWitness){
    earnedOpening=JSON.parse(fs.readFileSync(liberationWitness,'utf8'));
    const actual=await witnessState();
    // Compare the JSON wire witness, where undefined is represented by an absent key.
    require('node:assert/strict').deepEqual(JSON.parse(JSON.stringify(actual)),earnedOpening,'official exported story1 restores exact natural witness');
    p.ok(actual.story===1&&actual.credits>=10000400&&actual.access==='open-world'&&actual.preference===10000000&&actual.paid===10000000&&actual.grant?.amount===10000000&&actual.first!==true&&/Brannik/.test(actual.objective),'naturally earned tutorial, one-time grant and ordinary Veyra guidance persisted through official save import');
  }
  const nextState=()=>p.evaluate(async()=>{const {rpgState}=await import('/js/rpg.js'),{journalState}=await import('/js/journal.js'),{G}=VB;return {story:G.story,step:VB.missions.step(),credits:G.credits,grant:G.flags.startingCreditsGrant,paid:rpgState().stats['cr.starting-credits']||0,chapters:journalState().stats.chapters||0,earned:journalState().stats.earned||0,mentor:G.flags.act1?.mentor,joined:G.joined,first:G.flags.convergence?.first,access:G.worldAccess.mode,objective:VB.missions.objective()?.text,zone:G.zone,mode:G.mode,docked:G.api.dockedAt(),owned:G.owned};});
  let nextOpening=null;
  if(nextChapterWitness){
    const assert=require('node:assert/strict');nextOpening=await nextState();
    console.log('NATURAL NEXT CHAPTER AUTHENTIC START',JSON.stringify(nextOpening));
    assert.equal(incoming.story,2);assert.equal(incoming.step,0);
    assert.equal(nextOpening.story,2);assert.equal(nextOpening.step,0);assert.equal(nextOpening.credits,incoming.credits);assert.equal(nextOpening.credits,10001805);assert.equal(nextOpening.joined,true);assert.equal(nextOpening.access,'open-world');assert.notEqual(nextOpening.first,true);
    assert.deepEqual(nextOpening.grant,incoming.flags.startingCreditsGrant);assert.deepEqual(nextOpening.grant,{amount:10000000});assert.equal(nextOpening.paid,10000000);assert.equal(nextOpening.chapters,2);assert.equal(nextOpening.earned,1925);assert.equal(nextOpening.mentor,undefined);
    assert.match(nextOpening.objective,/Take a ship up to orbit/);
  }
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  p.on('console',m=>{if(m.text().startsWith('ACT I LIVE'))console.log(m.text());});
  const r=await p.evaluate(async ({seconds,stop,nextChapterWitness})=>{
    const pilot=await PILOT,{G}=VB,chapters=[];pilot.T.careful=true;
    // The revised opening now guides naturally, so no injected completion of a different campaign.
    const {journalState}=await import('/js/journal.js'),{rpgState}=await import('/js/rpg.js');
    let last=-1,lastObj='',lastReport=-30,previous=null,payment=null,flight=null,orbit=null,docking=null,blocker=null,lastMotion=null;
    const snapshot=()=>({story:G.story,step:VB.missions.step(),credits:G.credits,earned:journalState().stats.earned||0,chapters:journalState().stats.chapters||0,paid:rpgState().stats['cr.starting-credits']||0,objective:VB.missions.objective()?.text,zone:G.zone,mode:G.mode,docked:G.api.dockedAt(),vehicle:G.veh?{type:G.veh.type,owned:G.veh.owned,pos:G.veh.pos.toArray()}:null,pos:VB.P.pos.toArray(),mentor:G.flags.act1?.mentor,joined:G.joined,ui:VB.ui.isOpen(),frozen:G.frozen,prompt:B.prompt()});
    const result=await pilot.play(stop,seconds*1000,6800,()=>{
      if(nextChapterWitness){
        const s=snapshot();
        if(!flight&&s.mode==='fly'&&s.zone==='city')flight=s;
        if(!orbit&&s.mode==='fly'&&s.zone==='space')orbit=s;
        if(!docking&&s.mode==='foot'&&s.docked==='patience')docking=s;
        if(!payment&&s.story===3&&previous?.story===2)payment={before:previous,after:s,creditsDelta:s.credits-previous.credits,earnedDelta:s.earned-previous.earned,chaptersDelta:s.chapters-previous.chapters};
        if(!s.ui&&!s.frozen&&['foot','fly'].includes(s.mode)){
          const p=s.vehicle?.pos||s.pos;
          if(!lastMotion||s.mode!==lastMotion.mode||s.zone!==lastMotion.zone||s.objective!==lastMotion.objective||Math.hypot(...p.map((v,i)=>v-lastMotion.pos[i]))>.75)lastMotion={pos:p.slice(),t:pilot.T.t,mode:s.mode,zone:s.zone,objective:s.objective};
          if(pilot.T.t-lastMotion.t>40){blocker={reason:'no physical progress for 40 simulated seconds',snapshot:s};return true;}
        }else lastMotion=null;
        previous=s;
      }
      if(G.story!==last){last=G.story;chapters.push({story:last,flags:JSON.parse(JSON.stringify(G.flags.act1)),credits:G.credits,place:G.api.dockedAt(),zone:G.zone});console.log('ACT I LIVE chapter '+G.story);}
      const obj=B.obj().split(' [')[0];if(obj!==lastObj||pilot.T.t-lastReport>=45){lastObj=obj;lastReport=pilot.T.t;console.log('ACT I LIVE '+Math.round(pilot.T.t)+'s '+G.story+' '+obj+' '+G.zone+'/'+G.mode+' HP '+Math.round(VB.P.hp));}
      return G.story>=stop;
    });
    return {...result,chapters,nextChapter:nextChapterWitness?{flight,orbit,docking,payment,blocker,final:snapshot()}:null,final:{story:G.story,flags:G.flags.act1,won:G.flags.won,hushQ:G.flags.hushQ,blade:G.flags.blade,credits:G.credits}};
  },{seconds,stop,nextChapterWitness});
  for(const l of r.log)console.log('ACT I',l.s+'s',l.step,'HP',l.hp,'hull',l.hull,'deaths',l.deaths);
  for(const c of r.chapters)console.log('CHAPTER',JSON.stringify(c));
  if(!r.done){for(const lock of r.freezeLog||[])console.log('FREEZE OWNER',JSON.stringify(lock));for(const stall of r.stalls?.slice(-15)||[])console.log('STUCK',JSON.stringify(stall));console.log('STOPPED AT',JSON.stringify(r.now));}
  console.log('ACT I FINAL',JSON.stringify(r.final));
  fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,'act1-full-'+expected+'-'+stop+'.json'),JSON.stringify(r));
  const f=r.final.flags||{},requiredByChapter=[['awake','firstPush'],['bladeCut','bladeGuard','commonFrame','bladeTone'],['mentor'],['hunter'],['sanctuaryPush','sanctuaryPull','sanctuary'],['evidence'],['apprentice'],['malek','malekEncounter','aftermath']],required=requiredByChapter.slice(0,stop).flat();
  p.ok(r.done&&r.final.story===stop&&(stop!==8||r.final.won)&&(stop<2||r.final.blade&&r.final.hushQ>=1)&&required.every(k=>!!f[k]),'ordinary input completes requested Act I chapters through '+stop+' with every applicable original/new history');
  let completedOpening=null,completedNext=null;
  if(liberationWitness){
    completedOpening=await witnessState();
    console.log('NATURAL LIBERATION OPERATIONS',JSON.stringify(completedOpening));
    p.ok(r.done&&completedOpening.story===2&&completedOpening.joined===true&&completedOpening.access==='open-world'&&completedOpening.first!==true&&completedOpening.grant?.amount===10000000&&completedOpening.paid===10000000&&completedOpening.chapters===earnedOpening.chapters+1&&completedOpening.earned>=earnedOpening.earned+300&&/orbit/i.test(completedOpening.objective),'authentic continuation completes the full resistance opening chapter, preserves one-time grant and records actual chapter plus any calling rewards');
  }
  if(nextChapterWitness){
    completedNext=await nextState();
    console.log('NATURAL NEXT CHAPTER WITNESS',JSON.stringify({route:r.nextChapter,final:completedNext}));
    const v=r.nextChapter;
    p.ok(!!v.flight&&v.flight.vehicle?.type==='kestrel'&&v.flight.vehicle.owned===true&&!!v.orbit&&v.orbit.vehicle?.type==='kestrel'&&v.orbit.vehicle.owned===true&&!!v.docking,'actual owned Kestrel boards, ascends to orbit and docks Long Patience');
    p.ok(r.done&&completedNext.story===3&&completedNext.step===0&&completedNext.zone==='space'&&completedNext.mode==='foot'&&completedNext.docked==='patience'&&completedNext.joined===true&&['listen','act'].includes(completedNext.mentor)&&/Join Deke on the flight deck/.test(completedNext.objective),'actual Varro plus nested Tollo mentor, stops at first Deke objective before convoy');
    p.ok(!!v.payment&&v.payment.creditsDelta===500&&v.payment.earnedDelta===500&&v.payment.chaptersDelta===1,'exact ordinary 500-credit chapter award once, separately from any earlier travel costs');
    p.ok(completedNext.grant?.amount===10000000&&completedNext.paid===10000000&&completedNext.access==='open-world'&&completedNext.first!==true,'original one-time 10M and access preserved');
    fs.writeFileSync(path.join(shots,'natural-next-chapter-witness.json'),JSON.stringify({initial:nextOpening,route:v,final:completedNext}));
  }
  await p.shot('act1-full-'+expected+'-'+stop);
  // Preserve actual generated save evidence even at a failed time boundary.
  // Failure remains failure; this file is only for legitimate Continue.
  await p.evaluate(()=>VB.G.api.save());await p.reload();await boot();await button('Settings');
  const [dl]=await Promise.all([p.waitForEvent('download'),button('Export save')]);const exported=fs.readFileSync(await dl.path(),'utf8'),ex=JSON.parse(exported);
  fs.writeFileSync(path.join(shots,'act1-continuation.json'),exported);console.log('EXPORTED ACT I CHECKPOINT',JSON.stringify({sha256:hash(exported),story:ex.story,step:ex.step,credits:ex.credits}));
  if(!r.done)return;
  await p.reload();await boot();await button('Continue');const saved=await p.evaluate(()=>({story:VB.G.story,flags:VB.G.flags.act1,won:VB.G.flags.won,credits:VB.G.credits}));
  if(liberationWitness)require('node:assert/strict').deepEqual(await witnessState(),completedOpening,'actual Continue restores exact post-contact funding and objectives without duplicate award');
  if(nextChapterWitness)require('node:assert/strict').deepEqual(await nextState(),completedNext,'actual Continue restores first Deke objective, mentor, exact reward/balance and original grant');
  p.ok(saved.story===stop&&saved.won===r.final.won&&saved.credits===r.final.credits&&required.every(k=>saved.flags[k]===f[k]),'actual Continue restores the revised history and one-time payout for this segment');
},(liberationWitness||nextChapterWitness)?{w:1280,h:800,init:[()=>{if(!localStorage.getItem('veyra-burning-set'))localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));}]}:undefined).catch(e=>{console.log(e);process.exit(1);});
