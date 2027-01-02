// Staged actual mission-runner witness: only Evenhand's existing deck-four
// rescue checkpoint per completed Book VI outcome. Not a full natural trip.
const phone = process.argv.includes('phone');
require('./lib.cjs').run(async p=>{
  const results=[];
  for (const ending of ['given','taught','voted']) {
    const r=await p.evaluate(async ending=>{
      const {G,P,missions,renderer}=VB,{BOOK}=await import('/js/saga-books.js'),CV=await import('/js/convergence-state.js');
      const wait=ms=>new Promise(r=>setTimeout(r,ms)), step=(n=1,dt=1/30)=>{for(let i=0;i<n;i++)VB.step(dt);};
      missions.start();
      const need=new Set(),add=id=>(BOOK[id]?.needs||[]).forEach(n=>{if(n!=='cv'&&!need.has(n)){need.add(n);add(n);}});add('lamps');
      const choose=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v[0]]));
      G.story=1;G.flags.convergence={v:1,done:[...CV.KINDS],picks:choose(CV.PICKS),resolution:'open',heard:true};
      G.flags.saga={v:1,heard:['lamps'],books:Object.fromEntries([...need].map(n=>[n,{done:BOOK[n].chapters.length,picks:choose(BOOK[n].picks)}]))};
      G.flags.saga.books.company.picks.ending=ending;
      const record=JSON.stringify(G.flags.saga.books.company),credits=G.credits;
      await VB.spawnAt('chandra-parallax','chandra-orbit');
      const craft=G.vehicles.find(v=>v.owned);VB.enter(craft);
      for(let i=0;i<300&&G.mode!=='fly';i++)step();step(30);
      if(G.mode!=='fly'||G.zone!=='chandra-orbit')throw Error('cannot stage orbital departure '+G.zone+' '+G.mode);
      missions.start(0,{job:{kind:'sg_lamps1',seed:7123,i:3,free:true,reward:BOOK.lamps.chapters[0].reward}});
      let real;
      for(let i=0;i<150;i++){step(3);await wait(8);real=missions.jobStep()?.real;if(real?.verb==='escort')break;}
      if(real?.verb!=='escort'||missions.jobState()?.i!==3)throw Error('cannot restore Evenhand escort '+JSON.stringify(missions.jobState()));
      const from=real.marker().pos;
      craft.pos.copy(from).add({x:0,y:100,z:190});craft.vel.set(0,0,0);craft.thr=0;P.pos.copy(craft.pos);
      const before=new Set(G.ents);step(15);
      const boat=G.ents.find(e=>e.alive&&e.name==='Deck four boats'),allies=G.ents.filter(e=>e.alive&&e.name==='Undermist Post Courier'&&e.faction==='kindling');
      if(!boat)throw Error('rescue boats did not materialize');
      const stats={hull:boat.hullMax,shield:boat.shieldMax,ally:allies.length},speed=[];
      for(let i=0;i<12;i++){step();speed.push(boat.dest.distanceTo(boat.pos)*.12);}
      speed.sort((a,b)=>a-b);stats.speed=speed[Math.floor(speed.length/2)];
      // Stage the existing ferry forty percent down the authored route to
      // observe its real wave and any volunteer's ordinary AI, without replaying travel.
      // Authored rescue destination is the same sky marker plus this offset.
      const to=from.clone().add({x:-1200,y:80,z:1100});
      boat.pos.copy(from.clone().lerp(to,.42));boat.vel?.set(0,0,0);step(6);
      const foes=real.d.foes.filter(e=>e.alive),ally=allies[0];let targeted=false,fired=false,burst=ally?.ai?.burst||0;
      if(ally)for(let i=0;i<240&&ally.alive&&foes.some(e=>e.alive);i++){step(3);const aimed=foes.includes(ally.ai.tgt),now=ally.ai.burst||0;targeted||=aimed;fired||=aimed&&now>burst;burst=now;if(fired)break;}
      VB.draw();const info=renderer.info;
      const metrics={draws:info.render.calls,ktris:Math.round(info.render.triangles/1000),geometries:info.memory.geometries,textures:info.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
      const scoped=G.ents.filter(e=>!before.has(e)&&[boat,...allies,...foes].includes(e));
      missions.abandonJob();step(6);
      return {ending,stats,foes:foes.length,targeted,fired,metrics,cleanup:scoped.every(e=>!G.ents.includes(e)&&!e.group?.parent),
        record:record===JSON.stringify(G.flags.saga.books.company),credits:credits===G.credits,
        done:G.flags.saga.books.lamps?.done||0,job:missions.jobTitle(),quality:G.quality};
    },ending);
    results.push(r);console.log(JSON.stringify(r));
    const [ally,shield,speed]=ending==='given'?[1,280,28]:ending==='taught'?[0,400,28]:[0,280,34];
    p.ok(r.stats.hull===1500&&r.stats.ally===ally&&r.stats.shield===shield&&Math.abs(r.stats.speed-speed)<1.5,ending+' projects exactly its temporary rescue parameter');
    p.ok(r.foes===(phone?2:3),ending+' preserves original quality-tier salvage wave');
    if(ally)p.ok(r.targeted&&r.fired,'named courier engages the real salvors before player damage');
    const limit=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
    p.ok(Object.entries(limit).every(([k,v])=>r.metrics[k]!==null&&r.metrics[k]<=v),ending+' staged render within unchanged device ceilings');
    p.ok(r.cleanup&&r.record&&r.credits&&!r.done&&!r.job,ending+' abandon clears encounter without recording completion, spending, or changing Company');
  }
  p.ok(results[2].stats.speed>results[0].stats.speed+4,'voted lane marks produce a measurable faster escort');
}, phone ? {w:844,h:390,touch:true} : {}).catch(e=>{console.log(e);process.exit(1)});
