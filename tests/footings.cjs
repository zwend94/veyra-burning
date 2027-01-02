// The Footings: walk graph and collision, all five lifts both ways, the vendor and both jobs, the map and old saves, played through input.
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: require('path').join(__dirname, 'pilot.js') });
  await p.evaluate(async () => {
    const { G, P } = VB; window.W = await import('/js/world.js'); const pilot = await PILOT;
    G.story = 99; VB.missions.start(); G.joined = true; G.credits = 500; for (const k of ['met_blade', 'met_hush']) G.flags[k] = 1; VB.spawnAt('footings');
    const wait = ms => new Promise(r => setTimeout(r, ms)), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
    const run = s => { for (let i = 0; i < s * 30; i++) { P.hp = P.maxHp; if (!G.frozen) VB.step(1 / 30); } };
    const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    window.H = { run, prompt, pl: G.api.place('footings'),
      async use(at, re, max = 90) {
        const walked=await pilot.walk(() => at, () => re.test(prompt()) && flat(P.pos, at) < 4, max);
        if (!re.test(prompt()) || flat(P.pos,at)>=4){window.__footingUseFailure={at:[at.x,at.y,at.z],re:String(re),walked,player:P.pos.toArray(),alive:P.alive,zone:G.zone,mode:G.mode,frozen:G.frozen,open:VB.ui.isOpen(),prompt:prompt(),stalls:pilot.T?.stalls?.slice(-4)};return false;} B.key('KeyW', false); B.tap('KeyE'); run(.1); await wait(700); run(.3); return true;
      },
      async click(re) {
        for (let i = 0; i < 12; i++) {
          await wait(250);
          const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.disabled && re.test(b.innerText)); if (b) { b.click(); await wait(250); run(.2); return true; }
          const n = document.querySelector('.talk button.next'); if (!n || !n.offsetParent) return false; n.click();
        }
        return false;
      },
      async talkOut() { for (let i = 0; i < 12 && VB.ui.isOpen(); i++) { B.tap('KeyE'); await wait(250); run(.1); } },
      npc: id => { const n = G.npcs[id]; return { x: n.pos.x, y: n.pos.y, z: n.pos.z }; },
      async job(id, ask) { const name=G.npcs[id].name;const escaped=name.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&'); if (!(await H.use(H.npc(id), new RegExp('Talk to '+escaped)))) return 'no prompt'; if (!(await H.click(ask))) return 'no offer'; if (!(await H.click(/Take the job/))) return 'not taken'; run(.5); return VB.missions.jobTitle(); },
      // shoot whatever the job put up, closing in when there is no clear shot
      async fight(secs = 90) {
        for (let t = 0; t < secs * 10; t++) {
          const foes = G.ents.filter(e => e.alive && e.kind === 'troop').sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos)), e = foes[0]; if (!e) break;
          P.hp = P.maxHp; const see = W.lineClear(P.pos.clone().setY(P.pos.y + .4), e.pos), d = e.pos.distanceTo(P.pos);
          if (see && d < 30) { B.key('KeyW', false); B.face(e.pos.x, e.pos.y, e.pos.z); B.mouse(0, P.energy < .8); for (let i = 0; i < 3; i++) VB.step(1 / 30); }
          else { B.mouse(0, false); await pilot.walk(() => ({ x: e.pos.x, y: e.pos.y - 1.1, z: e.pos.z }), () => e.pos.distanceTo(P.pos) < 14, 3); }
          if (!(t % 20)) await wait(0);
        }
        B.mouse(0, false); B.key('KeyW', false); run(.5); return !G.ents.some(e => e.alive && e.kind === 'troop');
      },
    };
  });

  const world = await p.evaluate(() => {
    const { pl } = H, seen = new Set([0]); for (const i of seen) for (const j of pl.links[i]) seen.add(j);
    const inside = pl.nodes.filter(n => pl.boxes.some(b => n[0] > b.x0 - .4 && n[0] < b.x1 + .4 && n[2] > b.z0 - .4 && n[2] < b.z1 + .4 && b.y1 > n[1] + .3 && b.y0 < n[1] + 1.8)).length;
    let tris = 0, signs = 0; pl.group.traverse(m => { if (!m.isMesh) return; tris += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3; if (m.material.map) signs++; });
    return { nodes: pl.nodes.length, reached: seen.size, inside, tris: Math.round(tris), signs, lamps: pl.lamps.length, pillar: W.solid(pl.x + 12, pl.y + 5, pl.z, .2).length > 0, floor: Object.values(pl.spots).every(q => Math.abs(W.groundAt(q.x, q.y + .5, q.z) - q.y) < .3) };
  });
  p.ok(world.reached === world.nodes && !world.inside, `walk graph in one piece and clear of walls ${JSON.stringify(world)}`);
  p.ok(world.pillar && world.floor && world.lamps <= 14 && world.tris < 130000, 'pillar is solid, floor under every spot, within lamp and triangle limits');

  // each lift: ride up from the Footings, then walk back to the gate and ride down again
  const gates = [];
  for (let i = 0; i < 5; i++) {
    const r = await p.evaluate(async i => {
      const { G, P } = VB, names = ['footings', 'sump', 'silt', 'deeps'];
      const lifts = G.handles.filter(h => /^Lift (down to|up to)/.test(h.label) && G.handles.some(q => q.label === 'Lift down to the Footings'));
      const downs = lifts.filter(h => h.label === 'Lift down to the Footings'), ups = downs.map(h => G.handles[G.handles.indexOf(h) + 1]);
      const up = ups[i], down = downs[i], where = () => G.api.placeAt(P.pos)?.id;
      if (where() !== 'footings') return { fail: 'not in the Footings at the start: ' + where() };
      const a = await H.use(up.pos, /Lift up to/); const above = where(), ay = Math.round(P.pos.y);
      H.run(1); const b = await H.use(down.pos, /Lift down to the Footings/); H.run(1);
      return { a, above, ay, b, back: where(), label: up.label, gate: [Math.round(down.pos.x), Math.round(down.pos.z)] };
    }, i);
    gates.push(String(r.gate));
    p.ok(r.a && r.b && r.back === 'footings' && r.above !== 'footings', `lift ${i + 1} ${JSON.stringify(r)}`);
  }

  p.ok(new Set(gates).size === 5, `five separate gates ${gates.join(' ')}`);
  const bowl = await p.evaluate(async () => {
    const at = await H.use(H.npc('mabry'), /Talk to/), had = VB.G.credits, bought = await H.click(/A hot bowl/); await H.talkOut(); if (VB.ui.isOpen()) VB.ui.close(); H.run(.5);
    return { at, bought, spent: had - VB.G.credits };
  });
  p.ok(bowl.at && bowl.bought && bowl.spent > 0, `the vendor sells a bowl ${JSON.stringify(bowl)}`);
  const lamps = await p.evaluate(async () => {
    const got = await H.job('dessa', /lamps out/); await H.talkOut();
    for (const k of ['lamp1', 'lamp2', 'lamp3']) await H.use(H.pl.spots[k], /Fit the fuse/);
    const won = await H.fight(); H.run(2); return { got, won, left: VB.missions.jobTitle() || null };
  });
  p.ok(lamps.got === 'Lights out' && lamps.won && !lamps.left, `lamp job played to the end ${JSON.stringify(lamps)}`);
  await p.emulateMedia({reducedMotion:'reduce'});
  const pump = await p.evaluate(async () => {
    const {G}=VB,F=await import('/js/factions.js');
    const say=()=>{const el=document.querySelector('.talk .say span:not(.ghost)');return el?.getBoundingClientRect().height>0?el.textContent:'';};
    const pre=await H.use(H.npc('corm'), /Talk to Old Corm/);
    const offered=pre&&await H.click(/happened to the water/),brief=say();
    const base=Number(/It pays (\d+)\./.exec(brief)?.[1]),free=!F.members().length;
    const taken=offered&&await H.click(/Take the job/);
    H.run(.5);const got=taken?VB.missions.jobTitle():null;await H.talkOut();
    // Walk to actual encounter activation. The old impossible /nothing/
    // prompt consumed an arbitrary 25 simulated seconds, and fight() could
    // report success when the wave had not spawned at all.
    const pilot = await PILOT, job = () => VB.missions.jobObjective();
    const engaged = await pilot.walk(() => H.pl.spots.den, () => /^\d+ left$/.test(job()?.sub || ''), 60);
    const won = engaged && await H.fight(); H.run(.5);
    const cleared = job()?.text === 'Take the pump head from behind the shack';
    // After the yard is cleared, use the actual collision-checked pedestrian
    // route from the current player position to the pump. The native route
    // diagnostic reproduces the prior logged position, without altering job
    // state, encounter health, timing limits or the original interaction.
    const lift = cleared && await (async()=>{
      const {G,P}=VB,{V3}=await import('/js/core.js'),{lineClear}=await import('/js/world.js');
      const {liveWalkRoute,walkTurn}=await import('/tests/ordinary-route-driver.js');
      const at=H.pl.spots.pump,pts=liveWalkRoute(H.pl.nodes,H.pl.links,P.body.p,at,V3,lineClear);
      const ready=()=>/pump head/i.test(H.prompt())&&Math.hypot(P.pos.x-at.x,P.pos.z-at.z)<4;
      if(!pts&&!ready())return false;
      let i=0,n=0;try{
       while(!ready()&&i<(pts?.length||0)&&n<1800&&P.alive&&G.mode==='foot'&&!G.frozen&&!VB.ui.isOpen()){
        const [x,y,z]=pts[i];if(Math.hypot(x-P.body.p.x,z-P.body.p.z)<.8){i++;continue;}
        B.look(walkTurn(P,G,x,z),0);B.key('KeyW',true);VB.step(.05);n++;if(n%30===0)await new Promise(r=>setTimeout(r));
       }
      }finally{B.key('KeyW',false);B.key('ShiftLeft',false);}
      if(!ready()||!P.alive)return false;B.tap('KeyE');H.run(.1);await new Promise(r=>setTimeout(r,700));H.run(.3);return true;
    })();
    const carrying = job()?.text === 'Carry it back to Corm';
    const before=G.credits,bonus=free?F.jobBonus(base):0,tip=G.flags.tip?Math.round(base*.05):0;
    const back = carrying && await H.use(H.npc('corm'), /pump head/i), delivered=say();
    const heard=await H.click(/Who gets the water/), priority=say();
    await H.talkOut(); H.run(2);
    const paid=G.credits-before;
    const again=await H.use(H.npc('corm'), /Talk to Old Corm/);
    const revisitBefore=G.credits,read=again&&await H.click(/How do the water queues work/),context=say();
    await H.talkOut();H.run(.2);
    const unchanged=G.credits===revisitBefore&&!VB.missions.jobTitle();
    return { got, engaged, won, cleared, lift, carrying, back, left: VB.missions.jobTitle() || null, failure:window.__footingUseFailure,
      brief,base,bonus,tip,paid,delivered,heard,priority,read,context,unchanged };
  });
  p.ok(pump.got === 'The pump head' && pump.engaged && pump.won && pump.cleared && pump.lift && pump.carrying && pump.back && !pump.left, `pump job played to the end ${JSON.stringify(pump)}`);
  p.ok(/Dominion counts permits.*families down here queue for water.*Recover the actual fitting/.test(pump.brief),'actual occupation-era civilian recovery briefing');
  p.ok(pump.base>0&&pump.paid===pump.base+pump.bonus+pump.tip,'existing exact pump reward, free agent bonus and tip only');
  p.ok(/missing head.*check the seal/.test(pump.delivered)&&pump.heard&&/kitchen, the clinic.*No one ought to buy their place/.test(pump.priority),'actual delivery acknowledges returned part and civilian needs');
  p.ok(pump.read&&/Dominion counts permits.*families down here queue for water/.test(pump.context)&&pump.unchanged,'ordinary read-only water context after settlement creates no new job or payout');

  const map = await p.evaluate(async () => { B.tap('KeyM'); H.run(.1); await new Promise(r => setTimeout(r, 400)); return { names: [...document.querySelectorAll('.places b')].filter(b => /Footings|Sump/.test(b.innerText)).map(b => b.innerText) }; });
  p.ok(map.names.length >= 2, `the map lists the Footings beside the Sump ${JSON.stringify(map)}`); await p.screenshot({ path: require('path').join(__dirname, 'shots', 'footings-map.png') });
  const save = await p.evaluate(async () => { B.tap('KeyM'); H.run(.3); return { last: VB.G.last, v: JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /save|slot|veyra/i.test(k) && JSON.parse(localStorage.getItem(k) || 'null')?.v === 2)) || 'null')?.v }; });
  p.ok(save.last === 'footings' && save.v === 2, `saved in format 2 in the Footings ${JSON.stringify(save)}`);
});
