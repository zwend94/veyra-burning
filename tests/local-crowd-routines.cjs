// Native Glass Market/Canopy routines; existing arrival fixture, followed
// by actual ordinary-input walks and existing dialogue/relationship events.
// This does not claim uninterrupted live GPU or campaign/travel acceptance.
const path=require('path'),touch=process.argv[2]==='touch',tag=touch?'rounds-touch':'rounds-desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms),press=async sel=>{await(touch?p.tap(sel):p.click(sel));await wait(220)};
 if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.waitForFunction(()=>!!window.PILOT,null,{polling:50});
 const boot=()=>p.evaluate(async()=>{window.Rounds=await import('/js/civilian-routines.js');VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=2000;VB.G.heat=0;VB.G.joined=false;delete VB.G.flags.won});
 const sim=s=>p.evaluate(s=>{for(let i=0;i<s*30;i++)if(!VB.G.frozen)VB.step(1/30)},s);
 const click=async text=>{
  for(let i=0;i<8;i++){const sel=`.talk button.opt:has-text("${text}")`;if(await p.locator(sel).first().isVisible()){await press(sel);return true}
   if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await wait(200)}
  return false;
 };
 const page=async()=>{if(await p.locator('.talk button.next').isVisible())await press('.talk button.next')};
 const select=async id=>p.evaluate(id=>{
  const place=VB.G.places.find(q=>q.id===id&&q.zone==='city'),pos=VB.P.pos;
  const near=place.people.filter(a=>!a.in&&!a.down&&a.routine?.label&&!VB.G.flags.met?.[id+'/'+a.name]&&
    !place.people.some(b=>b!==a&&b.name===a.name)&&!Object.values(VB.G.npcs).some(b=>b.name===a.name))
    .sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z));
  return near[0]?.name||null;
 },id);
 const walk=async(id,name)=>p.evaluate(async([id,name])=>{
  const place=VB.G.places.find(q=>q.id===id&&q.zone==='city'),person=place.people.find(a=>a.name===name);
  if(!person)return false;
  const ok=()=>B.prompt().includes('Talk to '+name);
  const pilot=await PILOT;await pilot.walk(()=>({x:person.x,y:person.y,z:person.z}),ok,90);
  B.key('KeyW',false);B.key('ShiftLeft',false);return ok();
 },[id,name]);
 const use=async()=>{if(touch)await p.evaluate(()=>B.tap('KeyE'));else await p.keyboard.press('KeyE');await sim(.2);await wait(350);await page()};
 const say=()=>p.evaluate(()=>document.querySelector('.talk .say')?.textContent||'');
 await boot();
 for(const id of ['glass','canopy']){
  const arrival=await p.evaluate(async id=>{
    const pl=VB.G.places.find(q=>q.id===id&&q.zone==='city'),before=!!Rounds.routinePlan(pl),original=pl.people.length;
    VB.spawnAt(id,'city');VB.env.t=.05;for(let i=0;i<40;i++)VB.step(.05);
    const plan=Rounds.routinePlan(pl),key=id==='glass'?'plaza':'garden';
    const stop=plan?.stops[key]?.targets?.[0],node=stop&&pl.nodes[stop.target];
    if(!node)return {before,original,reached:false,why:'missing native central stop'};
    const start=VB.P.pos.clone(),target={x:node[0],y:node[1],z:node[2]},near=()=>Math.hypot(VB.P.pos.x-target.x,VB.P.pos.z-target.z)<4;
    await(await PILOT).walk(()=>target,near,180);B.key('KeyW',false);B.key('ShiftLeft',false);
    return {before,original,reached:near(),walked:Math.hypot(VB.P.pos.x-start.x,VB.P.pos.z-start.z),targetDistance:Math.hypot(VB.P.pos.x-target.x,VB.P.pos.z-target.z),target,position:VB.P.pos.toArray()};
  },id);
  p.ok(arrival.reached&&arrival.walked>10,'ordinary input walk from native arrival to central public stop '+id+' '+JSON.stringify(arrival));
  const data=await p.evaluate(([id,arrival])=>{
    const pl=VB.G.places.find(q=>q.id===id&&q.zone==='city'),{before,original}=arrival;
    // The original ambient system recycles offscreen walkers beyond 88m.
    // Observe at a real central public destination reached by normal walking,
    // rather than expect far-offscreen routines to complete at the outer pad.
    const names=new Set(),arrived=new Set(),start=VB.G.time;
    // Observe a full native routine window, not just a screenshot of the
    // initial spawn queue 18s in. Individual original dwell can last 20s
    // even before a first route, and the wider district graph is traversed
    // at ordinary civilian speed.
    for(let i=0;i<2400;i++){
      VB.step(.05);
      if(i%20)continue;
      for(const q of pl.people)if(q.routine?.label){names.add(q.routine.label);if(q.routine.at&&q.wait>0)arrived.add(q.routine.at)}
    }
    const folks=pl.people.filter(q=>q.routine),plan=Rounds.routinePlan(pl);
    return {before,original,after:pl.people.length,count:folks.length,labels:[...names],arrived:[...arrived],stops:Object.keys(plan?.stops||{}),elapsed:VB.G.time-start};
  },[id,arrival]);
  p.ok(data.original===data.after&&data.count>0&&data.labels.length>=2&&data.arrived.length>=1,'existing native crowd schedules and distinct destinations '+id+' '+JSON.stringify(data));
  await p.shot(tag+'-'+id+'-street');
  const name=await select(id);p.ok(!!name&&await walk(id,name),'ordinary input walk to scheduled '+id+' resident');
  await use();p.ok(/on my way|short pause|market|fittings|hot bowl|terraces|growing beds|paths|water/i.test(await say()),'native occupational route dialogue '+id);
  await p.shot(tag+'-'+id+'-resident');
  const cr=await p.evaluate(()=>VB.G.credits),named=id+'/'+name;
  p.ok(await click('Here, for your trouble'),'existing one-time paid street interaction '+id);
  await page();await click('Mind how you go.');
  p.ok(await p.evaluate(([k,c])=>VB.G.flags.met?.[k]===1&&VB.G.credits===c-25,[named,cr]),'existing payment and local memory recorded '+id);
  p.ok(await walk(id,name),'ordinary revisit '+id);await use();
  p.ok(/remember/.test(await say()),'existing meaningful interaction recognized '+id);
  await click('Leave');await sim(.1);
 }
 if(touch)p.ok(await p.evaluate(()=>B.used.stick&&B.used.act),'native touch controls used');
 p.ok(await p.evaluate(()=>VB.G.zone==='city'&&VB.G.mode==='foot'&&!VB.G.frozen),'ordinary control restored');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1)});
