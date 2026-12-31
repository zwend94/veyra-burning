// Staged Book VIII checkpoint: actual mission verbs, order/calm gates and cleanup.
// Coordinates are set by the fixture; this is not ordinary flight or hardware QA.
require('./lib.cjs').run(async p => {
  const results = await p.evaluate(async () => {
    const { G, P, missions } = VB, { BOOK } = await import('/js/saga-books.js');
    const CV = await import('/js/convergence-state.js');
    const { SKY } = await import('/js/saga-places.js');
    const need = new Set(), add = id => (BOOK[id]?.needs || []).forEach(n => {
      if (n !== 'cv' && !need.has(n)) { need.add(n); add(n); }
    });
    add('clock');
    const seed = Object.fromEntries([...need].map(id => [id, { done: BOOK[id].chapters.length,
      picks: Object.fromEntries(Object.entries(BOOK[id].picks).map(([key, values]) => [key, values[0]])),
    }]));
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    const run = (secs = .2) => { for (let i = 0; i < Math.round(secs * 30); i++) if (!G.frozen) VB.step(1/30); };
    const put = pos => { G.veh.pos.copy(pos); G.veh.vel.set(0,0,0); G.veh.thr = 0; P.pos.copy(pos); };
    const center = () => G.veh.pos.clone().set(...SKY.space[4]);
    G.story = 1;
    G.flags.convergence = { v: 1, heard: true, done: [...CV.KINDS], picks: {}, resolution: 'open' };
    if (G.mode !== 'fly') { VB.enter(G.vehicles.find(v=>v.type===G.ship)); run(.2); }
    VB.setZone('space'); await wait(150); run(.4);
    const out = [];
    for (const ending of ['lit','out','false']) {
      G.flags.saga = { v: 1, heard: [], books: structuredClone(seed) };
      G.flags.saga.books.lamps.picks.ending = ending;
      const before=JSON.stringify(G.flags.saga.books), credits=G.credits;
      missions.start(0,{job:{kind:'sg_clock1',seed:502,i:1,free:false,reward:BOOK.clock.chapters[0].reward}});
      let step;
      for(let j=0;j<80;j++){run(.1);await wait(15);step=missions.jobStep()?.real;if(step?.marker)break;}
      if(!step?.marker || G.zone!=='space' || !G.veh)throw Error('clock passage cannot mount '+ending);
      const initial=step.verb;
      let rejected=false, marks=0, cleaned=true;
      if(ending==='out'){
        // Mount the actual ring set away from every ring, then attempt the last
        // mark first. It cannot substitute for the first independent fix.
        put(center().add({x:0,y:0,z:1000}));run(.2);
        const ring=step.d.r;
        if(!ring || ring.m.length!==3)throw Error('dark passage lacked its three rings');
        put(ring.pts[2]);run(.2);
        rejected=ring.next===0 && missions.jobState()?.i===1;
        for(let i=0;i<ring.pts.length;i++){
          put(ring.pts[i]);run(.25);
          if(ring.next===i+1)marks++;
        }
        run(.1);
        cleaned=ring.m.every(mesh=>!mesh.parent);
      } else if(ending==='false'){
        const mark=step.marker().pos;
        // Simulated displacement while inside radius: the quiet timer must not
        // complete just because the ship sits within the waypoint at each frame.
        for(let i=0;i<195;i++){put(mark.clone().add({x:i%2?30:-30,y:0,z:0}));run(1/30);}
        rejected=missions.jobState()?.i===1 && (step.d?.t||0)<6;
        put(mark);run(6.5);
      } else {
        const mark=step.marker().pos;
        put(mark.clone().add({x:0,y:0,z:500}));run(3.3);
        put(mark);run(1);
        rejected=missions.jobState()?.i===1;
        put(mark);run(2.5);
      }
      const reached=missions.jobState()?.i===2, next=missions.jobObjective()?.text;
      const unchanged=JSON.stringify(G.flags.saga.books)===before && G.credits===credits;
      missions.start(0);run(.2);
      out.push({ending,initial,rejected,marks,cleaned,reached,next,unchanged});
    }
    return out;
  });
  for(const d of results){
    const want={lit:'fly',out:'course',false:'quiet'}[d.ending];
    p.ok(d.initial===want,d.ending+' mounted actual '+want);
    p.ok(d.rejected,d.ending+' rejects incomplete capture');
    p.ok(d.reached && d.next?.includes('two clocks'),d.ending+' advances to common evidence step '+JSON.stringify(d));
    p.ok(d.cleaned && d.unchanged && (d.ending!=='out'||d.marks===3),d.ending+' cleanup/order and no save/reward mutation');
  }
}).catch(err=>{console.error(err);process.exit(1)});
