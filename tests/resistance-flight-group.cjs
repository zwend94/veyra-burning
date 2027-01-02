// First Blood from a staged prior-campaign record; all subsequent deck
// conversation, launch, convoy combat and return use the ordinary controls.
// The prior Sallow choice is independently covered by first-watch tests.
const phone=process.argv.includes('phone'),relief=process.argv.includes('relief'),path=require('node:path');
const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heap:260}:{draws:225,ktris:1460,geometries:540,textures:100,heap:245}; // unchanged tests/budget.cjs profile ceilings
require('./lib.cjs').run(async p=>{
  const before=await p.go(async relief=>{
    const {G,missions}=VB;delete G.flags.act1;G.story=3;G.joined=true;G.flags.watchPublic=relief;G.flags.flown=1;
    await VB.spawnAt('patience');await new Promise(r=>setTimeout(r,400));missions.start(0);
    return {story:G.story,credits:G.credits,zone:G.zone,mode:G.mode,quality:G.quality};
  },relief);
  p.ok(before.story===3&&before.zone==='space'&&before.mode==='foot'&&before.quality===(phone?0:2),'staged actual Long Patience deck; ordinary controls from here');
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const result=await p.go(async relief=>{
    const {G,P,missions,renderer}=VB,{hostile}=await import('/js/combat.js'), L=await PILOT;
    const names=['Finch Two','Finch Three','Finch Four',...(relief?['Relief Finch']:[])], waves={}, ids=new Set(), readings=[];
    const seen=()=>{
      const text=missions.objective()?.sub||'', match=/Wave (\d) of 2\. Haulers/.exec(text);
      const wing=G.ents.filter(e=>e.kind==='ship'&&names.includes(e.name)), haulers=G.ents.filter(e=>e.kind==='ship'&&e.name==='Refugee hauler');
      [...wing,...haulers].forEach(e=>ids.add(e.id));
      if(match&&!waves[match[1]]&&wing.length){
        const wave=+match[1], alive=wing.filter(e=>e.alive), target=alive.filter(e=>e.target?.alive);
        // Observe actual native targeting and friendliness, not a mocked assignment.
        waves[wave]={names:wing.map(e=>e.name),haulers:haulers.length,alive:alive.length,targets:target.map(e=>[e.name,e.target.faction,hostile(e,e.target)]),friendly:alive.every(e=>!hostile(e,G.player)),text};
        VB.draw();readings.push({wave,draws:renderer.info.render.calls,ktris:Math.round(renderer.info.render.triangles/1000),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heap:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null});
      }
      return G.story>=4;
    };
    const r=await L.play(4,330000,1800,seen);seen();
    return {done:r.done,t:r.t,deaths:r.deaths,now:r.now,waves,readings,story:G.story,credits:G.credits,remaining:G.ents.filter(e=>ids.has(e.id)&&e.alive).length,touch:window.B?.used};
  },relief);
  console.log('SORTIE',JSON.stringify(result));
  p.ok(result.done&&result.story===4&&result.credits>=before.credits+900,'ordinary Deke briefing, launch, two waves, return and original reward');
  const expected=['Finch Two','Finch Three','Finch Four',...(relief?['Relief Finch']:[])];
  p.ok(JSON.stringify(result.waves[0]?.names)===JSON.stringify(expected)&&result.waves[0]?.haulers===3,'exact original convoy and named bounded wing at launch');
  for(const n of [1,2]){const w=result.waves[n];p.ok(!!w&&w.friendly&&w.targets.length>0&&w.targets.every(t=>t[1]==='dominion'&&t[2]),'actual friendly Finch flight engages only its hostile wave '+n);}
  p.ok(result.remaining===0,'existing mission bag releases all sortie entities');
  for(const r of result.readings)p.ok(Object.entries(limits).every(([k,v])=>r[k]==null||r[k]<=v),'unchanged software resource ceilings for actual wave '+r.wave+' '+JSON.stringify(r));
  if(phone)p.ok(Object.values(result.touch||{}).some(n=>n>0),'ordinary native touch inputs used');
  await p.shot('resistance-finches-'+(phone?'phone':'desktop'));
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exitCode=1;});
