// Staged actual Book IX workshop checkpoint for both completed VIII outcomes.
// This witnesses the real actor deployment and cleanup, not a natural full trip.
const phone=process.argv.includes('phone');
require('./lib.cjs').run(async p=>{
  for(const ending of ['stayed','home']) {
    const r=await p.evaluate(async ending=>{
      const {G,P,missions,renderer}=VB,{BOOK}=await import('/js/saga-books.js'),CV=await import('/js/convergence-state.js');
      const wait=ms=>new Promise(r=>setTimeout(r,ms)),step=(n=1,dt=1/30)=>{for(let i=0;i<n;i++)VB.step(dt);};
      missions.start(); const need=new Set(),add=id=>(BOOK[id]?.needs||[]).forEach(n=>{if(n!=='cv'&&!need.has(n)){need.add(n);add(n);}});add('heirs');
      const choose=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v[0]]));
      G.story=1; G.flags.convergence={v:1,done:[...CV.KINDS],picks:choose(CV.PICKS),resolution:'open',heard:true};
      G.flags.saga={v:1,heard:['heirs'],books:Object.fromEntries([...need].map(n=>[n,{done:BOOK[n].chapters.length,picks:choose(BOOK[n].picks)}]))};
      G.flags.saga.books.clock.picks.ending=ending;G.flags.saga.books.heirs={done:3,picks:{con:'named',ockry:'dealt'}};
      const record=JSON.stringify(G.flags.saga.books.clock),credits=G.credits;
      await VB.spawnAt('chandra-votive','chandra');await wait(300);step(6);
      missions.start(0,{job:{kind:'sg_heirs4',seed:7123,i:1,free:true,reward:BOOK.heirs.chapters[3].reward}});
      let real;
      for(let i=0;i<150;i++){step(3);await wait(8);real=missions.jobStep()?.real;if(real?.verb==='hold')break;}
      if(real?.verb!=='hold'||missions.jobState()?.i!==1)throw Error('cannot restore workshop '+JSON.stringify(missions.jobState()));
      const mark=real.marker().pos, before=new Set(G.ents); G.api.placeAtPoint(mark.x+1,mark.y+.3,mark.z+1.2); step(18);
      const scopedAllies=()=>G.ents.filter(e=>e.faction==='kindling'&&e.pos.distanceTo(mark)<12&&!before.has(e));
      const named=G.ents.find(e=>e.name==='Perr’s harbour watch'&&e.faction==='kindling');
      if(!real.d?.on)throw Error('hold never started');
      // Advance the real hold clock at the authored mark, restoring staged
      // player health to isolate encounter projection from combat ability.
      for(let i=0;i<450&&real.d.wave<2;i++){
        P.hp=P.maxHp;
        if(P.pos.distanceTo(mark)>8)G.api.placeAtPoint(mark.x+1,mark.y+.3,mark.z+1.2);
        step(3,.05); if(i%60===0)await wait(1);
      }
      const foes=real.d.foes.slice(),count=foes.length,waves=real.d.wave, clock=real.d.clock;
      VB.draw();const info=renderer.info;
      const metrics={draws:info.render.calls,ktris:Math.round(info.render.triangles/1000),geometries:info.memory.geometries,textures:info.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
      const scoped=[...scopedAllies(),...foes,...(named?[named]:[])]; missions.abandonJob();step(6);
      return {ending,count,waves,clock,ally:!!named,metrics,cleanup:scoped.every(e=>!G.ents.includes(e)&&!e.group?.parent),record:record===JSON.stringify(G.flags.saga.books.clock),credits:credits===G.credits,done:G.flags.saga.books.heirs?.done,job:missions.jobTitle()};
    },ending);
    console.log(JSON.stringify(r));
    p.ok(r.waves===2&&r.count===(ending==='stayed'?3:4)&&r.ally===(ending==='home'),ending+' projects distinct authored second-wave or adult harbour watch');
    p.ok(r.clock>=39&&r.clock<60,ending+' retains existing hold duration and second-wave timing');
    const limit=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
    p.ok(Object.entries(limit).every(([k,v])=>r.metrics[k]!==null&&r.metrics[k]<=v),ending+' staged render within unchanged device ceilings');
    p.ok(r.cleanup&&r.record&&r.credits&&r.done===3&&!r.job,ending+' abandonment clears encounter without changing previous receipt or completion or credits');
  }
},phone?{w:844,h:390,touch:true}:{}).catch(e=>{console.log(e);process.exit(1)});
