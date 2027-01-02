// Plays legacy-compatible missions through input only, from each start to
// end. Revised checkpoints may also be selected explicitly; baseline mode
// remains independent. Missions numbered 1-8 as players see them.
// Optional `phone` runs the same input-only route with the existing touch driver.
const n=(+process.argv[2]||1)-1,secs=+process.argv[3]||85,revised=process.argv.includes('revised'),phone=process.argv.includes('phone'),START=['halden','halden','halden','patience','patience','patience','patience','patience'],path=require('path'),fs=require('fs');
require('./lib.cjs').run(async p=>{
  await p.evaluate(async([n,at,revised,phone])=>{
    const G=VB.G;
    // This staged prior-chapter history serves focused later-mission tests,
    // never substitutes for the actual one-save fresh route. No new
    // equipment, money, opponent defeat or state jumps after setup.
    if(revised){
      const prior=[{}, {awake:1,firstPush:1}, {bladeCut:1,bladeGuard:1,commonFrame:1,bladeTone:'amber'}, {mentor:'listen'}, {hunter:1}, {sanctuaryPush:1,sanctuaryPull:1,sanctuary:'shared'}, {evidence:'witnesses'}, {apprentice:1}];
      G.flags.act1=Object.assign({route:1},...prior.slice(0,n+1));if(n>=1)G.flags.hush=1;if(n>=2){G.flags.blade=1;G.flags.hushQ=1;}
    }else delete G.flags.act1;
    G.story=n;G.joined=n>1;G.flags.flown=1;if(n>6)G.flags.breached=G.flags.gensOpen=G.flags.gensDead=true;if(phone)await VB.spawnAt(at);else VB.spawnAt(at);VB.missions.start();
  },[n,START[n],revised,phone]);
  // tally what hurts the player, so a death or failure has a cause
  await p.evaluate(()=>{const P=VB.P,hit=P.hit;window.HURT={};P.hit=(dmg,own,dir)=>{const sum=()=>P.hp+(VB.G.veh?Math.max(0,VB.G.veh.hull)+Math.max(0,VB.G.veh.shield):0),alive=P.alive,was=sum();hit(dmg,own,dir);const lost=was-sum();if(alive&&lost>0){const k=(VB.G.mode==='fly'?'ship ':'foot ')+(own?.type||'crash');HURT[k]=Math.round((HURT[k]||0)+lost);}};});
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const r=await p.evaluate(async([n,ms,revised])=>{const pilot=await PILOT;if(revised)pilot.T.careful=true;return pilot.play(n+1,ms,revised?2200:1500);},[n,secs*1000,revised]);
  for(const l of r.log)console.log('  '+String(l.s).padStart(4)+'s  '+l.step+'  (hp '+l.hp+(l.hull==null?'':', hull '+l.hull)+', deaths '+l.deaths+')');
  for(const s of r.stalls||[])console.log('  STUCK',JSON.stringify(s));
  const {log,now,...sum}=r;console.log(JSON.stringify(sum));if(!r.done||r.deaths)console.log('DAMAGE',JSON.stringify(await p.evaluate(()=>HURT)));if(!r.done)console.log('STOPPED AT',JSON.stringify(now));
  const basename='campaign'+(revised?'-revised':'')+(n+1)+(phone?'-phone':'');
  fs.mkdirSync(path.join(__dirname,'shots'),{recursive:true});fs.writeFileSync(path.join(__dirname,'shots',basename+'.json'),JSON.stringify(r));await p.shot(basename);
  p.ok(r.done,'mission '+(n+1)+(revised?' revised':'')+' finished with input alone in '+r.t+'s of game time, '+r.deaths+' deaths');
  if(phone){const input=await p.evaluate(()=>({used:B.used,blocked:B.blocked,heat:VB.G.heat}));console.log('THUMBS',JSON.stringify(input));p.ok(input.used.stick>0&&input.used.act>0,'actual touch stick and Use control used');if(n===5)p.ok(input.heat===0&&r.heatWait>0&&r.heatWaitStart>=3&&r.heatWaitMin===0,'native Court heat fell to zero before actual Moth report');}
  if(revised&&n>=6){const f=await p.evaluate(()=>({story:VB.G.story,act1:VB.G.flags.act1,won:VB.G.flags.won}));console.log('REVISED LATE CHAPTER',JSON.stringify(f));p.ok(n===6?f.story===7&&f.act1.apprentice===1:f.story===8&&f.act1.malekEncounter===1&&!!f.act1.malek&&f.act1.aftermath===1&&f.won,'all authored late chapter gates and original victory were actually earned');}
},phone?{w:844,h:390,touch:true,tap:true}:undefined).catch(e=>{console.log(e);process.exit(1);});
