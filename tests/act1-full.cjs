// One fresh save from Halden, no mission jumps/teleports, no injected
// equipment, rewards, defeat or state. The live prologue skip is used to
// reach the first playable district; separate prologue tests own its flight.
// A bounded run may stop at a real chapter and export its authentic game
// save. A later run imports that unchanged file via Settings and Continue;
// never edit a checkpoint to make it pass.
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),seconds=+process.argv[2]||900;
const stop=+(process.env.VB_ACT1_STOP||8),resume=process.env.VB_ACT1_RESUME,shots=path.join(__dirname,'shots'),liberationWitness=process.env.VB_LIBERATION_WITNESS;
const liberationTouch=process.env.VB_LIBERATION_TOUCH==='1';
if(liberationWitness&&(!resume||stop!==2))throw Error('Liberation witness requires authentic story1 continue to story2');
if(liberationTouch&&!liberationWitness)throw Error('touch continuation requires the authentic Liberation witness');
if(!Number.isInteger(stop)||stop<1||stop>8)throw Error('invalid Act I stop');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const lib=require('./lib.cjs');
// Mobile continuation begins at the title and imports directly; no throwaway
// keyboard-driven prologue is needed. Other existing lib.run routes unchanged.
const run=liberationTouch?async(fn,o)=>{
  const [b,p]=await lib.open(o);let bad=0;
  p.ok=(v,label)=>{console.log((v?'ok    ':'FAIL  ')+label);if(!v)bad++;};
  try{await fn(p);p.ok(!p.errs.length,'no page errors');}finally{await b.close();}
  if(bad)process.exitCode=1;
}:lib.run;
run(async p=>{
  const boot=async()=>{await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.waitForTimeout(240);};
  const button=async t=>{await p.waitForTimeout(240);const el=p.getByRole('button',{name:t,exact:true});await el.scrollIntoViewIfNeeded();if(liberationTouch)await el.tap();else await el.click();};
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
    if(liberationTouch){
      await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
      // Landscape touch selects the blade through the drawn Swap control
      // rather than abstract keyboard indices. Each regular simulation
      // step may cycle one slot, just as the original pilot selects by input.
      await p.evaluate(()=>{const tap=B.tap;B.tap=key=>{
        const desired=key==='Digit1'?0:key==='Digit4'?3:null;
        if(desired!==null){if(VB.P.weapon!==desired)tap('KeyQ');return;}
        return tap(key);
      };});
    }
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
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  p.on('console',m=>{if(m.text().startsWith('ACT I LIVE'))console.log(m.text());});
  if(process.env.VB_LIBERATION_SUMP==='1'){
    const assert=require('node:assert/strict');
    p.on('console',m=>{if(m.text().startsWith('SUMP LIVE'))console.log(m.text());});
    const r=await p.evaluate(async({seconds})=>{
      const L=await PILOT,{G,P}=VB,{solid}=await import('/js/world.js'),{down}=await import('/js/input.js');L.T.careful=true;
      const deadline=performance.now()+seconds*1000,V=P.pos.constructor,pocket=new V(-534.804600137228,143.03100552150576,527.7118016287104);
      let craft=null,arrived=false,blocker=null,flightStarted=null,lastPos=null,lastMoved=null,lastReport=-99,trapped=false,escaped=false;
      const samples=[],escape=[];
      const snap=()=>{const v=G.veh,st=document.getElementById('tl-stick'),th=document.getElementById('tl-thr'),m=B.mk();return {t:Math.round(L.T.t*10)/10,objective:B.obj().split(' [')[0],mode:G.mode,zone:G.zone,place:G.api.placeAt(P.pos)?.id??null,last:G.last,pos:P.pos.toArray(),marker:m?.pos.toArray()??null,craft:v?{type:v.type,owned:v.owned,pos:v.pos.toArray(),velocity:v.vel.length(),velocityXYZ:v.vel.toArray(),thr:v.thr,parked:v.parked}:null,axes:[B.inp.tx,B.inp.ty],touchThr:B.inp.thr,stick:st?.classList.contains('on'),lever:th?.classList.contains('on'),up:down('jump'),boost:down('boost'),prompt:B.prompt(),frozen:G.frozen,ui:VB.ui.isOpen(),alive:P.alive,used:{...B.used},blocked:{...B.blocked}};};
      const record=label=>{const s=snap();escape.push({label,...s});console.log('SUMP LIVE',JSON.stringify({label,...s}));return s;};
      const watch=()=>{
        const s=snap();
        if(G.mode==='fly'&&G.veh&&s.objective.includes('Follow the sound to the edge of the Sump')){
          if(!craft){craft=G.veh;flightStarted=s;lastPos=craft.pos.clone();lastMoved=L.T.t;}
          if(G.veh!==craft||!craft.owned){blocker='unexpected different/non-owned aircraft';return true;}
          if(craft.pos.distanceTo(lastPos)>.75){lastPos.copy(craft.pos);lastMoved=L.T.t;}
          if(!escaped&&craft.pos.distanceTo(pocket)<.1&&L.T.t-lastMoved>3){trapped=true;record('actual known pocket, normal direct approach');return true;}
          if(L.T.t-lastMoved>30){blocker='aircraft made no physical movement for 30 simulated seconds';return true;}
        }
        if(craft&&G.mode==='foot'&&!G.veh&&craft.parked&&G.vehicles.includes(craft)&&G.zone==='city'&&(s.place==='sump'||G.last==='sump')){arrived=true;return true;}
        if(!P.alive&&craft){blocker='player died during Sump aircraft approach';return true;}
        if(L.T.t-lastReport>=20){lastReport=L.T.t;samples.push(s);console.log('SUMP LIVE',JSON.stringify(s));}
        return G.story>=2;
      };
      let result=await L.play(2,Math.max(1,deadline-performance.now()),600,watch);
      let contacts=[];
      if(trapped&&!blocker&&!arrived){
        const p0=craft.pos.clone(),radius=craft.D.r*.55;
        // Read exact live nearby collision boxes, never alter them, the
        // player, the craft or the mission. Three source boxes were found
        // beforehand at the observed roof pocket.
        contacts=solid(p0.x,p0.y,p0.z,radius+.1).filter(b=>!b.foot).map(b=>{
          const n=new V(p0.x-Math.max(b.x0,Math.min(p0.x,b.x1)),p0.y-Math.max(b.y0,Math.min(p0.y,b.y1)),p0.z-Math.max(b.z0,Math.min(p0.z,b.z1))),d=n.length();
          return {box:{x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1,z0:b.z0,z1:b.z1},radius,d,normal:d?n.multiplyScalar(1/d).toArray():null};
        });console.log('SUMP LIVE',JSON.stringify({label:'actual collision contact candidates',contacts}));
        // A real player can stop forward speed, lift both old thumbs, and
        // hold the drawn Up control. No movement/state assignment.
        B.releaseFlightTouch();B.key('ShiftLeft',false);B.key('KeyS',false);B.key('KeyS',true);B.key('Space',true);
        await L.tick(.1);record('ordinary Speed zero and Up held');
        if(!down('jump')||Math.abs(craft.thr)>.03||down('boost'))blocker='actual visible zero throttle/Up control did not engage';
        const liftStart=L.T.t;
        while(!blocker&&craft.pos.y<170&&L.T.t-liftStart<5&&performance.now()<deadline&&P.alive&&G.mode==='fly'){
          await L.tick(.1);if(Math.round((L.T.t-liftStart)*10)%5===0)record('ordinary vertical lift');
        }
        B.key('Space',false);B.key('KeyS',false);B.releaseFlightTouch();
        record('vertical escape result');
        if(!blocker&&(craft.pos.y<170||!P.alive||G.mode!=='fly'))blocker='ordinary Up could not clear the exact roof pocket';
        if(!blocker){
          // Maintain a safe ordinary heading above the roof, until well
          // clear of its footprint. This is a test driver's steering goal,
          // not a game waypoint/position or fabricated progress.
          const m=B.mk(),d=m.pos.clone().sub(p0).setY(0).normalize(),target=p0.clone().addScaledVector(d,120);target.y=Math.max(175,craft.pos.y);
          const time=L.T.t;let travelled=0;
          while(travelled<100&&L.T.t-time<25&&performance.now()<deadline&&P.alive&&G.mode==='fly'){
            B.flyTo(target,.3);B.key('Space',craft.pos.y<170);
            await L.tick(.1);travelled=(craft.pos.x-p0.x)*d.x+(craft.pos.z-p0.z)*d.z;
            if(Math.round((L.T.t-time)*10)%10===0)record('ordinary safe horizontal reorientation');
          }
          B.key('Space',false);B.releaseFlightTouch();record('cleared rooftop footprint');
          if(travelled<100||craft.pos.y<150||!P.alive||G.mode!=='fly')blocker='ordinary heading did not clear the rooftop footprint';
          else{escaped=true;lastPos=craft.pos.clone();lastMoved=L.T.t;result=await L.play(2,Math.max(1,deadline-performance.now()),600,watch);}
        }
      }
      return {result,arrived,blocker,flightStarted,end:snap(),samples,trapped,escaped,contacts,escape,landed:!!craft&&craft.parked&&G.vehicles.includes(craft)};
    },{seconds});
    console.log('SUMP AIRCRAFT RESULT',JSON.stringify(r));
    await p.shot('natural-sump-aircraft-'+(r.arrived?'arrived':'stopped'));
    fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,'sump-aircraft-witness.json'),JSON.stringify(r));
    const progression=await witnessState();
    p.ok(!r.trapped||r.escaped,'actual collision pocket escaped through ordinary controls when encountered');
    p.ok(!!r.flightStarted&&r.flightStarted.craft.owned&&r.arrived&&r.landed&&!r.blocker&&r.end.mode==='foot'&&r.end.last==='sump','actual owned aircraft flies to Sump and physically lands on ordinary input');
    p.ok(r.result.log.some(x=>/Brannik/.test(x.step))&&r.result.log.some(x=>/Tamsin/.test(x.step))&&r.result.log.some(x=>/patrol interrupts/.test(x.step))&&r.flightStarted?.objective.includes('Follow the sound'),'authentic prior Brannik, Tamsin, patrol and real Sump aircraft objective');
    p.ok(r.end.used.stick>0&&r.end.used.act>0&&r.end.used.fire>0&&r.end.used.thr>0,'actual drawn touch movement, Use, Fire and Speed used, no keyboard gameplay fallback');
    p.ok(progression.story===1&&progression.access==='open-world'&&progression.grant?.amount===10000000&&progression.paid===10000000&&progression.chapters===earnedOpening.chapters&&progression.first!==true,'ordinary funding/progression unchanged by vehicle arrival');
    // Preserve the game's actual checkpoint even on a failed route. Never
    // synthesize a save; title Settings exports normal autosaved progress.
    await p.reload();await boot();await button('Settings');
    const [dl]=await Promise.all([p.waitForEvent('download'),button('Export save')]);const exported=fs.readFileSync(await dl.path(),'utf8'),ex=JSON.parse(exported);
    fs.writeFileSync(path.join(shots,'sump-aircraft-continuation.json'),exported);
    console.log('EXPORTED SUMP CHECKPOINT',JSON.stringify({sha256:hash(exported),story:ex.story,step:ex.step,last:ex.last,credits:ex.credits}));
    if(r.arrived){
      assert.equal(ex.story,1);assert.equal(ex.last,'sump');assert.equal(ex.credits,progression.credits);assert.deepEqual(ex.flags.startingCreditsGrant,progression.grant);
      await p.reload();await boot();await button('Continue');await p.waitForTimeout(350);await p.sim(.3);
      assert.deepEqual(await witnessState(),progression,'ordinary Continue preserves Sump arrival, one-time grant and actual earned balance');
      console.log('PASS NATURAL SUMP AIRCRAFT LANDING AND CONTINUE');
    }
    return;
  }
  const r=await p.evaluate(async ({seconds,stop})=>{
    const pilot=await PILOT,{G}=VB,chapters=[];pilot.T.careful=true;
    // The revised opening now guides naturally, so no injected completion of a different campaign.
    let last=-1,lastObj='',lastReport=-30;const result=await pilot.play(stop,seconds*1000,6800,()=>{
      if(G.story!==last){last=G.story;chapters.push({story:last,flags:JSON.parse(JSON.stringify(G.flags.act1)),credits:G.credits,place:G.api.dockedAt(),zone:G.zone});console.log('ACT I LIVE chapter '+G.story);}
      const obj=B.obj().split(' [')[0];if(obj!==lastObj||pilot.T.t-lastReport>=45){lastObj=obj;lastReport=pilot.T.t;console.log('ACT I LIVE '+Math.round(pilot.T.t)+'s '+G.story+' '+obj+' '+G.zone+'/'+G.mode+' HP '+Math.round(VB.P.hp));}
      return G.story>=stop;
    });
    return {...result,chapters,final:{story:G.story,flags:G.flags.act1,won:G.flags.won,hushQ:G.flags.hushQ,blade:G.flags.blade,credits:G.credits}};
  },{seconds,stop});
  if(liberationTouch){const controls=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));console.log('NATURAL LIBERATION TOUCH',JSON.stringify(controls));p.ok(['stick','act','map','fire','aim','missile'].every(k=>controls.used[k]>0),'actual drawn touch walk, use, map, combat and Swap exercised');}
  for(const l of r.log)console.log('ACT I',l.s+'s',l.step,'HP',l.hp,'hull',l.hull,'deaths',l.deaths);
  for(const c of r.chapters)console.log('CHAPTER',JSON.stringify(c));
  if(!r.done){for(const lock of r.freezeLog||[])console.log('FREEZE OWNER',JSON.stringify(lock));for(const stall of r.stalls?.slice(-15)||[])console.log('STUCK',JSON.stringify(stall));console.log('STOPPED AT',JSON.stringify(r.now));}
  console.log('ACT I FINAL',JSON.stringify(r.final));
  fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,'act1-full-'+expected+'-'+stop+'.json'),JSON.stringify(r));
  const f=r.final.flags||{},requiredByChapter=[['awake','firstPush'],['bladeCut','bladeGuard','commonFrame','bladeTone'],['mentor'],['hunter'],['sanctuaryPush','sanctuaryPull','sanctuary'],['evidence'],['apprentice'],['malek','malekEncounter','aftermath']],required=requiredByChapter.slice(0,stop).flat();
  p.ok(r.done&&r.final.story===stop&&(stop!==8||r.final.won)&&(stop<2||r.final.blade&&r.final.hushQ>=1)&&required.every(k=>!!f[k]),'ordinary input completes requested Act I chapters through '+stop+' with every applicable original/new history');
  let completedOpening=null;
  if(liberationWitness){
    completedOpening=await witnessState();
    console.log('NATURAL LIBERATION OPERATIONS',JSON.stringify(completedOpening));
    p.ok(r.done&&completedOpening.story===2&&completedOpening.joined===true&&completedOpening.access==='open-world'&&completedOpening.first!==true&&completedOpening.grant?.amount===10000000&&completedOpening.paid===10000000&&completedOpening.chapters===earnedOpening.chapters+1&&completedOpening.earned>=earnedOpening.earned+300&&/orbit/i.test(completedOpening.objective),'authentic continuation completes the full resistance opening chapter, preserves one-time grant and records actual chapter plus any calling rewards');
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
  p.ok(saved.story===stop&&saved.won===r.final.won&&saved.credits===r.final.credits&&required.every(k=>saved.flags[k]===f[k]),'actual Continue restores the revised history and one-time payout for this segment');
},liberationWitness?{w:liberationTouch?844:1280,h:liberationTouch?390:800,touch:liberationTouch,tap:liberationTouch,init:[()=>{if(!localStorage.getItem('veyra-burning-set'))localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));}]}:undefined).catch(e=>{console.log(e);process.exit(1);});
