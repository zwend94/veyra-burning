// Loot, vendors, crafting, alignment and standing in the running game, then save and load (also of a save from before them).
require('./lib.cjs').run(async p => {
  const settle = () => p.waitForTimeout(230);
  const open = () => p.evaluate(() => VB.ui.isOpen());
  // press the dialogue option whose text matches, paging to the end of the speech first
  const pick = async re => {
    for (let i = 0; i < 12; i++) {
      await settle();
      const hit = await p.evaluate(s => { const b = [...document.querySelectorAll('.talk .opts button')].find(b => b.offsetParent && new RegExp(s).test(b.querySelector('.tx').textContent)); if (!b) return null; const t = b.textContent; if (b.disabled) return 'disabled:' + t; b.click(); return t; }, re);
      if (hit) { await settle(); return hit; }
      await p.keyboard.press('e');
    }
    return null;
  };
  const shut = async () => { if (await p.$('.sheeted [data-k="close"]')) await p.click('.sheeted [data-k="close"]'); for (let i = 0; i < 6 && await open(); i++) { await settle(); await p.keyboard.press('Escape'); } };
  // the merchant screen: click the control with this key
  const press = async k => { await p.click(`.sheeted [data-k="${k}"]`); await settle(); };
  const talk = async (place, id) => { await shut(); await p.evaluate(([place, id]) => { if (VB.G.places.find(q => q.id === place) && VB.G.api.dockedAt() !== place) VB.spawnAt(place); const n = VB.G.npcs[id]; VB.P.body.p.set(n.pos.x + Math.sin(n.yaw) * 2, n.pos.y + .1, n.pos.z + Math.cos(n.yaw) * 2); B.sim(.2); VB.missions.talkTo(id); }, [place, id]); };
  const state = () => p.evaluate(() => ({ align: VB.G.rpg.align, standing: { ...VB.G.rpg.standing }, inv: VB.G.rpg.inventory.map(i => i.name), cargo: { ...VB.G.cargo }, credits: VB.G.credits }));
  await p.evaluate(async () => { window.R = await import('/js/rpg.js'); window.L = await import('/js/lines.js'); VB.G.credits = 50000; VB.G.story = 1; VB.missions.start(); });   // past the first chapter, so Odessa has no story business

  // ---- every material can be had, and both ends of the scale are in reach
  const src = await p.evaluate(() => { const got = new Set([...Object.values(R.DROPS).flatMap(d => d[2]), ...Object.values(R.JOBLOOT).flatMap(Object.keys)]); return { dead: Object.keys(R.MATERIALS).filter(k => !got.has(k)), calm: Object.values(L.CHOICES).reduce((a, c) => a + Math.max(0, ...c.map(q => q[1])), 0), fury: Object.values(L.CHOICES).reduce((a, c) => a + Math.min(0, ...c.map(q => q[1])), 0) }; });
  p.ok(!src.dead.length, 'every material drops somewhere');
  p.ok(src.calm >= 30 && src.fury <= -30, `the dialogue choices alone reach +${src.calm} and ${src.fury}`);

  // ---- loot from real kills: thugs shot with the mouse, then more cut down to make a drop all but certain
  await shut();
  const fight = await p.go(async () => {
    const G = VB.G, P = VB.P, at = G.places.find(q => q.id === 'halden').spots.spawn, fx = -Math.sin(P.camYaw), fz = -Math.cos(P.camYaw);
    const foes = G.api.spawnTroops('thug', 'pirate', [0, 1, 2].map(i => ({ x: at.x + fx * (7 + i), y: at.y, z: at.z + fz * (7 + i) })));
    for (const e of foes) e.cd = 1e9;
    let t = 0; while (t < 40 && foes.some(e => e.alive)) { const e = foes.find(e => e.alive); P.hp = 100; const er = B.face(e.pos.x, e.pos.y + .2, e.pos.z, .6); B.mouse(2, true); B.mouse(0, er < .05); B.sim(.1); t += .1; await new Promise(r => setTimeout(r)); }
    B.mouse(0, false); B.mouse(2, false); const shot = foes.filter(e => !e.alive).length;
    const more = G.api.spawnTroops('thug', 'pirate', Array.from({ length: 40 }, (_, i) => ({ x: at.x + i % 8, y: at.y, z: at.z + (i / 8 | 0) })));
    const C=await import('/js/corpse-loot.js'), originalChoose=VB.ui.choose, originalPos=P.pos.clone();
    let dropped=0,autoGranted=0,dialog=null,claimed=0;
    // Same 40 actual deaths, same material probability bound. Native option
    // callback probe avoids forty duplicate UI animations; the dedicated corpse
    // browser test separately uses ordinary desktop/touch controls.
    VB.ui.choose=o=>{dialog=o;};
    try{
      for(const e of more){
        delete G.cargo.scrap;e.hit(9999,P);if(G.cargo.scrap)autoGranted++;
        const body=C.corpseBodies().find(b=>b.entity===e);
        if(!body?.handle)continue;
        P.pos.copy(body.handle.pos);dialog=null;body.handle.f();
        const take=dialog?.opts.find(o=>o.t==='Take all');if(take){take.f();claimed++;}
        if(G.cargo.scrap)dropped++;
      }
    }finally{VB.ui.choose=originalChoose;P.pos.copy(originalPos);}
    for (const e of foes) if (e.alive) e.hit(9999, P);
    return { shot, dropped, autoGranted, claimed, standing: G.rpg.standing.syndicate, toast: [...document.querySelectorAll('.toast')].map(t => t.textContent).join(' | ') };
  });
  p.ok(fight.shot > 0, `${fight.shot} of 3 thugs shot dead with the mouse`);
  p.ok(fight.autoGranted===0,'none of 40 actual ground deaths automatically added scrap');
  p.ok(fight.claimed>0&&fight.dropped > 0 && fight.dropped < 30, `${fight.dropped} of 40 actual corpses yielded scrap through their interaction; ${fight.claimed} nonempty corpses searched`);
  p.ok(fight.standing < 0, 'killing thugs costs standing with the syndicate');
  const gear = await p.evaluate(() => { VB.G.cargo = {}; const n = VB.G.rpg.inventory.length; for (let i = 0; i < 80 && VB.G.rpg.inventory.length === n; i++) R.lootKill({ type: 'halberd', kind: 'ship' }); const got = VB.G.rpg.inventory.length > n; for (let i = 0; i < 400; i++) R.lootKill({ type: 'bulwark', kind: 'troop' }); return { got, hold: 12 - R.cargoRoom(), inv: VB.G.rpg.inventory.length }; });
  p.ok(gear.got, 'enemies can leave gear');
  p.ok(gear.hold <= 12 && gear.inv <= 40, `hold ${gear.hold}/12 and stash ${gear.inv}/40 are respected`);
  await p.evaluate(() => { VB.G.cargo = {}; VB.G.rpg.inventory = []; });

  // ---- buy and sell at Quill
  await talk('glass', 'quill'); await pick('Browse wares'); await settle(); await p.shot('economy-vendor');
  const c0 = (await state()).credits; await press('row-ware:0'); await press('do-buy'); const s1 = await state();
  p.ok(s1.inv.length === 1 && s1.credits < c0, `bought ${s1.inv[0]} for ${c0 - s1.credits} cr`);
  const uid = await p.evaluate(() => VB.G.rpg.inventory[0]?.uid);
  await press('tab-sell'); await press('row-g' + uid); await press('do-sell'); const s2 = await state();
  p.ok(!s2.inv.length && s2.credits > s1.credits && s2.credits < c0, `sold it back for ${s2.credits - s1.credits} cr, less than it cost`);
  await shut();

  // ---- no vendor can be milked at either end of the standing scale
  const loop = await p.evaluate(() => {
    const out = [];
    for (const v of [-100, -15, 0, 15, 100]) for (const f of R.FACTIONS) { VB.G.rpg.standing[f] = v; const m = R.priceMul(f); for (let t = 0; t < 4; t++) for (let i = 0; i < 20; i++) { const it = R.rollItem(['gun', 'coat', 'blade', 'ship'][i % 4], i * 13 + t, t); if (R.sellPrice(it, m) >= R.buyPrice(it, m)) out.push(`gear ${f} ${v}`); } }
    return out;
  });
  p.ok(!loop.length, 'gear always sells for less than it costs ' + loop.slice(0, 3));
  for (const [v, drift] of [[100, 0], [100, -0.4], [100, 0.4], [-49, 0]]) {
    await p.evaluate(([v, drift]) => { const G = VB.G; G.rpg.standing.traders = v; G.cargo = {}; G.flags.drift = {}; for (const g of ['saltroot', 'coolant', 'lumen', 'medgel']) G.flags.drift['ngozi' + g] = drift; G.credits = 5000; }, [v, drift]);
    await talk('glass', 'ngozi'); await pick('Browse wares');
    for (const g of ['saltroot', 'coolant', 'lumen', 'medgel']) { await press('tab-buy'); await press('row-' + g); await press('do-buy'); await press('tab-sell'); await press('row-c' + g); await press('do-sell'); }
    const after = await state(); await shut();
    p.ok(after.credits < 5000 && !Object.values(after.cargo).some(n => n), `buying and selling back at standing ${v}, drift ${drift} lost ${Math.round(5000 - after.credits)} cr`);
  }
  // -100 is deliberately denied by this nonessential trader. Retain the
  // extreme-standing anti-arbitrage check above (-49 is the last legal
  // integer); here prove both UI operations and the transaction functions
  // refuse every attempted trade without moving stock, money or prices.
  await p.evaluate(() => { const G=VB.G;G.rpg.standing.traders=-100;G.cargo={saltroot:1,coolant:1,lumen:1,medgel:1};G.flags.drift={};G.credits=5000; });
  await talk('glass','ngozi');await pick('Browse wares');
  const hostileState=()=>p.evaluate(()=>JSON.stringify({credits:VB.G.credits,cargo:VB.G.cargo,drift:VB.G.flags.drift,econ:VB.G.flags.econ,merch:VB.G.flags.merch}));
  const hostileBefore=await hostileState();
  for(const g of ['saltroot','coolant','lumen','medgel']){
    await press('tab-buy');await press('row-'+g);
    const buy=await p.locator('.sheeted [data-k="do-buy"]').getAttribute('aria-disabled');
    p.ok(buy==='true'&&/call an enemy/i.test(await p.locator('.sheeted .why').first().textContent()),'hostile trader explicitly refuses buying '+g);
    await p.focus('.sheeted [data-k="do-buy"]');await p.keyboard.press('Enter');await settle();
    await press('tab-sell');await press('row-c'+g);
    const sell=await p.locator('.sheeted [data-k="do-sell"]').getAttribute('aria-disabled');
    p.ok(sell==='true'&&/call an enemy/i.test(await p.locator('.sheeted .why').first().textContent()),'hostile trader explicitly refuses selling '+g);
    await p.focus('.sheeted [data-k="do-sell"]');await p.keyboard.press('Enter');await settle();
    const rejected=await p.evaluate(async g=>{const C=await import('/js/commerce.js');return [C.buy('ngozi',g),C.sell('ngozi',{cargo:g})].every(r=>r.ok===false&&/call an enemy/i.test(r.why));},g);
    p.ok(rejected&&await hostileState()===hostileBefore,'hostile direct/keyboard trade leaves prices and holdings untouched: '+g);
  }
  await shut();
  await p.evaluate(() => { const G = VB.G; for (const f of R.FACTIONS) G.rpg.standing[f] = 0; G.flags.drift = {}; G.cargo = {}; G.credits = 5000; });

  // ---- prices follow standing
  const price = async v => { await shut(); await p.evaluate(v => { VB.G.rpg.standing.traders = v; }, v); await talk('glass', 'quill'); await pick('Browse arms'); let n = 0; for (let i = 0; i < 8 && !n; i++) { await p.keyboard.press('e'); await settle(); n = await p.evaluate(() => +(/\((\d+) cr/.exec(document.querySelector('.talk .opts .tx')?.textContent || '')?.[1] || 0)); } await shut(); return n; };
  const hi = await price(100), lo = await price(-100), mid = await price(0);
  p.ok(hi < mid && mid < lo, `upgrade price ${hi} / ${mid} / ${lo} cr when sworn / neutral / hostile`);

  // ---- crafting through the dialogue
  await talk('halden', 'odessa'); await pick('Craft something'); await settle(); await press('row-cord_grip');
  const short = await p.evaluate(() => document.querySelector('.sheeted .side').textContent); p.ok(/3 scrap \(0\)/.test(short) && /Not enough|Needs|Short/i.test(short), `crafting says why it cannot: ${short}`);
  await shut(); await p.evaluate(() => { VB.G.cargo = { scrap: 7, plating: 1 }; VB.G.credits = 1000; });
  await talk('halden', 'odessa'); await pick('Craft something'); await settle(); await p.shot('economy-craft');
  await press('row-cord_grip'); await press('do-craft'); const k = await state();
  p.ok(k.inv.includes('Cord-wrapped Grip') && k.cargo.scrap === 4 && k.credits === 960, 'wrapped a grip: 3 scrap and 40 cr spent');
  await press('row-work_coat'); await press('do-craft'); const k2 = await state();
  p.ok(k2.inv.includes('Dock Coat') && !k2.cargo.scrap && !k2.cargo.plating, 'stitched a coat');
  await shut();
  await talk('sump', 'grist'); await p.evaluate(() => { VB.G.cargo = { scrap: 4 }; }); await shut();
  await talk('sump', 'grist'); await pick('Craft something'); await settle(); await press('row-press_plate'); await press('do-craft');
  p.ok((await state()).cargo.plating === 1, 'Grist pressed scrap into plating'); await shut();

  // ---- the Gear tab, filled, and fitting a piece moves a rating
  await p.evaluate(() => { VB.G.cargo = { scrap: 3, ore: 2, lumen: 1 }; R.give(R.rollItem('ship', 5, 2)); R.give(R.rollItem('gun', 6, 1)); R.give('first_key'); });
  const hp0 = await p.evaluate(() => VB.P.maxHp);
  await p.keyboard.press('i'); await p.evaluate(() => B.sim(.1)); await settle(); await p.click('[data-k="tab-gear"]'); await settle();
  await p.click('.char .acts button >> nth=1'); await settle(); await p.shot('economy-gear');
  const gearText = await p.evaluate(() => document.querySelector('.char .body').textContent);
  p.ok(/Materials/.test(gearText) && /Belt ore/.test(gearText) && /Dock Coat/.test(gearText), 'Gear tab lists materials and pieces');
  await p.click('[data-k="close"]'); await p.evaluate(() => B.sim(.2));
  p.ok(await p.evaluate(h => VB.P.maxHp > h, hp0), 'fitting the coat raised maximum health');

  // ---- a dialogue choice, a finished chapter, and what they move
  // Explicit revised-route chapter-1 landing checkpoint. The old fixture
  // escaped the Ibb form immediately after Marsh's alignment choice, before
  // the form reply or canonical nested Awakening could complete.
  await shut(); await p.evaluate(async () => { const G = VB.G, {freshAct1}=await import('/js/act1-state.js'); G.story = 0; G.rpg.align = 0; G.flags.act1=freshAct1(); VB.spawnAt('canopy'); VB.missions.start(3); });
  // The general pilot previously followed its camera-offset direction and
  // stale links, stopping far from Marsh. Use the same actual live collision
  // route and body-relative ordinary controls as the verified shop walk;
  // keep the original 75 simulated-second limit and exact action assertion.
  await p.evaluate(()=>B.sim(.1));
  const speakChapter=async label=>p.evaluate(async label=>{
   const {G,P}=VB,m=B.mk();
   if(!m)return {ok:false,why:'missing chapter marker',label};
   const exact=()=>B.prompt().replace(/^E\s+/,'').trim().toLowerCase()===label.toLowerCase()&&P.pos.distanceTo(m.pos)<4;
   const {V3}=await import('/js/core.js'),{lineClear,groundAt}=await import('/js/world.js');
   const {liveWalkRoute,walkTurn}=await import('/tests/ordinary-route-driver.js');
   const pl=G.api.place('canopy'),goal={x:m.pos.x,y:groundAt(m.pos.x,m.pos.y+1.1,m.pos.z),z:m.pos.z};
   const local=Math.hypot(goal.x-P.body.p.x,goal.z-P.body.p.z)<5;
   const pts=local?[[goal.x,goal.y,goal.z]]:liveWalkRoute(pl.nodes,pl.links,P.body.p,goal,V3,lineClear);
   if(!pts&&!exact())return{ok:false,why:'no connected currently clear Canopy route',label};
   let leg=0,n=0;try{
    while(!exact()&&leg<(pts?.length||0)&&n<1500&&P.alive&&G.mode==='foot'&&!G.frozen&&!VB.ui.isOpen()){
     const [x,y,z]=pts[leg],d=Math.hypot(x-P.body.p.x,z-P.body.p.z);
     if(d<.8){leg++;continue;}
     B.look(walkTurn(P,G,x,z),0);B.key('KeyW',true);VB.step(.05);n++;
     if(n%30===0)await new Promise(r=>setTimeout(r));
    }
   }finally{B.key('KeyW',false);B.key('ShiftLeft',false);}
   const reached=exact();if(reached){B.tap('KeyE');B.sim(.1);}
   return {ok:reached&&VB.ui.isOpen(),label,prompt:B.prompt(),position:P.pos.toArray(),marker:m.pos.toArray(),leg,waypoints:pts?.length||0,simulatedSeconds:n*.05};
  },label);
  const a0 = await state(); const delivery=await speakChapter('Talk to Marsh');
  p.ok(delivery.ok,'ordinary Canopy walk gives Marsh the crate '+JSON.stringify(delivery));if(!delivery.ok)throw new Error('Marsh was not reached from the registered Canopy checkpoint');
  p.ok(await p.evaluate(()=>VB.G.story===0&&!VB.G.flags.ibbForm&&!VB.G.flags.granted?.chapter0),'fresh chapter checkpoint has no pre-awarded delivery');
  // The native walk can collect credits before the dialogue (e.g. a lost
  // cargo find); check the dialogue's own transaction boundary, not pre-walk.
  const arrivalState=await state();
  const chose = await pick('Find who burned it'); const a1 = await state();
  p.ok(chose && a1.align === -5 && a1.credits===arrivalState.credits, `a hard answer to Marsh moved alignment to ${a1.align}`);
  const form=await pick('Tear it up'),reply=await pick('Delicious contraband');await p.evaluate(()=>B.sim(.3));
  const formState=await p.evaluate(()=>({story:VB.G.story,choice:VB.G.flags.ibbForm,awakening:VB.G.flags.act1.awakeningStep,granted:!!VB.G.flags.granted?.chapter0,credits:VB.G.credits}));
  p.ok(form&&reply&&formState.story===0&&formState.choice==='torn'&&formState.awakening===1&&!formState.granted&&formState.credits===a1.credits,'political choice opens but does not pay the delivery before Awakening '+JSON.stringify({form,reply,beforeChoiceCredits:a1.credits,arrivalCredits:arrivalState.credits,beforeWalkCredits:a0.credits,formState}));
  if(!form||!reply||formState.awakening!==1)throw new Error('Canonical Marsh form was not completed');
  // Preserve the actual physical bowl interaction rather than setting
  // Hush or chapter flags.
  const arrived=await speakChapter('Linger and listen');
  p.ok(arrived.ok,'ordinary walk opens the Glasshouse Awakening '+JSON.stringify(arrived));if(!arrived.ok)throw new Error('Ordinary Awakening approach failed');
  const heard=await pick('I hear something beneath it'),listened=await pick('Let the sound finish');await p.evaluate(()=>B.sim(.15));
  p.ok(heard&&listened&&await p.evaluate(()=>VB.G.flags.act1.awake===1&&VB.G.flags.act1.awakeningStep===2&&VB.G.story===0),'actual listening reveals Hush without early chapter payment');
  // Listen is available across its interaction radius: the old approach
  // stopped BEHIND Marsh, so Push hit him before resonating with the bowl.
  // Stand on the authored listening spot (between Marsh and the bowl) using
  // normal walking and the same body-relative look driver used by urban routes.
  const stance=await p.evaluate(async()=>{
    const {G,P}=VB,{walkTurn}=await import('/tests/ordinary-route-driver.js');
    const stand=G.api.place('canopy').spots.awakeningStand,m=B.mk();
    let n=0;try{while(Math.hypot(stand.x-P.body.p.x,stand.z-P.body.p.z)>.28&&n++<120){
      B.look(walkTurn(P,G,stand.x,stand.z,1),0);B.key('KeyW',true);VB.step(.05);
    }}finally{B.key('KeyW',false);}
    B.sim(.25);const distance=Math.hypot(stand.x-P.body.p.x,stand.z-P.body.p.z);
    return {ok:distance<.7&&P.alive&&G.mode==='foot',distance,position:P.pos.toArray(),bowl:m.pos.toArray()};
  });
  p.ok(stance.ok,'ordinary walk onto the authored safe listening stance '+JSON.stringify(stance));
  if(!stance.ok)throw new Error('Actual bowl stance could not be reached');
  const pre=await p.evaluate(async()=>{const {startingCreditsPreference}=await import('/js/starting-credits.js');return {credits:VB.G.credits,traders:VB.G.rpg.standing.traders,gear:VB.G.rpg.inventory.map(i=>i.uid),kits:R.itemCount('repair_kit'),xp:VB.G.rpg.xp,chapterXp:R.XP.chapter,starting:startingCreditsPreference(VB.G.startingCredits),pending:VB.G.flags.startingCreditsGrant?.pending===true};});
  const push=await p.evaluate(async()=>{
   const {G,P}=VB,mk=B.mk();if(!mk||!G.flags.hush)return {ok:false,reason:'missing bowl marker or Hush'};
   for(let i=0;i<8;i++){const dx=mk.pos.x-P.pos.x,dz=mk.pos.z-P.pos.z,target=Math.atan2(-dx,-dz),yaw=Math.atan2(Math.sin(target-P.camYaw),Math.cos(target-P.camYaw));B.look(-yaw/(.0022*G.sens),0);B.sim(.1);if(Math.abs(yaw)<.13)break;}
   // A civilian may pass through the cone; wait briefly with normal idle
   // controls instead of clearing NPCs or cancelling their consequences.
   const {eachPerson}=await import('/js/crowd.js'),{lineClear}=await import('/js/world.js'),{V3}=await import('/js/core.js');
   function bystanders(){const hits=[],fx=-Math.sin(P.camYaw),fz=-Math.cos(P.camYaw);
     eachPerson(q=>{const dx=q.x-P.pos.x,dz=q.z-P.pos.z,d=Math.hypot(dx,dz);
       if(d<=14&&Math.abs(q.y+1.1-P.pos.y)<=3&&dx*fx+dz*fz>=d*Math.cos(Math.PI/6)&&lineClear(P.pos.clone().setY(P.pos.y+.4),V3(q.x,q.y+1.1,q.z)))hits.push(q.name);
     });return hits;}
   let near=bystanders();for(let i=0;near.length&&i<30;i++){B.sim(.1);near=bystanders();}
   if(near.length)return {ok:false,reason:'civilian still in actual Push cone',near};
   const harmBefore=G.rpg.stats['align.harm']||0;
   B.tap('KeyF');B.sim(.2);
   return {harmBefore,harmAfter:G.rpg.stats['align.harm']||0,ok:G.story===1&&G.flags.act1.firstPush===1,story:G.story,awake:G.flags.act1.awake,traders:G.rpg.standing.traders,credits:G.credits,gear:G.rpg.inventory.map(i=>i.uid),kits:R.itemCount('repair_kit'),xp:G.rpg.xp,grant:G.flags.granted?.chapter0,startingGrant:G.flags.startingCreditsGrant};
  });
  const earned=await state(),newGear=push.gear?.filter(id=>!pre.gear.includes(id))||[];
  p.ok(earned.standing.traders > a0.standing.traders && earned.inv.length > a0.inv.length, 'finishing chapter 1 moved standing and left gear');
  p.ok(push.ok&&push.awake===1&&push.harmAfter===push.harmBefore&&push.traders===pre.traders+4&&pre.pending&&push.startingGrant?.amount===pre.starting&&push.startingGrant?.pending!==true&&push.credits===pre.credits+400+pre.starting&&newGear.length>=1&&push.kits>=pre.kits+2&&push.xp>=pre.xp+pre.chapterXp&&push.grant===1,'canonical separate chapter payout and configured one-time starting credits, standing, earned gear, XP and gift '+JSON.stringify({pre,push,newGear}));
  await p.evaluate(()=>B.sim(.5));const repeated=await p.evaluate(()=>({story:VB.G.story,credits:VB.G.credits,traders:VB.G.rpg.standing.traders,gear:VB.G.rpg.inventory.map(i=>i.uid),startingGrant:VB.G.flags.startingCreditsGrant}));
  p.ok(repeated.story===1&&repeated.credits===push.credits&&repeated.traders===push.traders&&JSON.stringify(repeated.gear)===JSON.stringify(push.gear)&&repeated.startingGrant?.amount===push.startingGrant?.amount,'completed delivery is not paid again on later ticks');

  // ---- cruelty and kindness in the street
  const person = i => p.evaluate(i => { VB.missions.crowdTalk({ name: 'Tester ' + i, species: 'human', job: 'docker', place: 'halden' }); }, i);
  for (let i = 0; i < 7; i++) { await shut(); await person(i); await pick('Hand over your credits'); }
  await shut(); p.ok((await state()).align <= -30, `shaking people down reaches Fury: ${(await state()).align}`);
  await p.evaluate(() => { VB.G.rpg.align = 0; VB.G.credits = 5000; VB.G.api.clearHeat(); });
  for (let i = 10; i < 25; i++) { await shut(); await person(i); await pick('Here, for your trouble'); }
  await shut(); p.ok((await state()).align >= 30, `giving reaches Calm: ${(await state()).align}`);
  const hurt = await p.evaluate(() => {
    const G = VB.G, P = VB.P; G.api.clearHeat(); G.rpg.align = 0; const at = { x: P.pos.x + 60, y: P.pos.y + 60, z: P.pos.z };
    for (const e of G.api.spawnShips('shuttle', 'civil', 1, at)) e.hit(9999, P); const civil = G.rpg.align;
    G.rpg.align = 0; G.api.clearHeat(); const dom = G.rpg.standing.dominion, f = P.pos;
    const quiet = G.api.spawnTroops('trooper', 'dominion', [{ x: f.x + 5, y: f.y - 1, z: f.z }]); for (const e of quiet) e.hit(9999, P); const unprovoked = G.rpg.align;
    G.rpg.align = 0; const armed = G.api.spawnTroops('trooper', 'dominion', [{ x: f.x + 90, y: f.y - 1, z: f.z }]); for (const e of armed) { e.angry = true; e.hit(9999, P); }
    return { civil, unprovoked, fair: G.rpg.align, dom: G.rpg.standing.dominion - dom };
  });
  p.ok(hurt.civil < -10, `killing a civilian ship is cruel (${hurt.civil})`);
  p.ok(hurt.unprovoked < 0 && hurt.fair === 0, 'cutting down a quiet patrol is cruel, fighting back is not');
  p.ok(hurt.dom < 0 && hurt.dom > -2, `two dead troopers move the Dominion a little (${hurt.dom.toFixed(1)})`);

  // ---- a side job pays in parts and standing
  await p.evaluate(() => { VB.G.api.clearHeat(); VB.G.story = 1; VB.missions.start(); VB.G.cargo = {}; });
  const j0 = await state(); await talk('canopy', 'marsh'); await pick('Need a delivery'); await pick('Take the job');
  const route = await p.evaluate(() => VB.missions.jobTitle());
  for (let i = 0; i < 2; i++) await p.evaluate(() => { const m = VB.missions.markers().find(m => m.kind === 'job'); const pl = VB.G.places.filter(q => q.zone === 'city').sort((a, b) => a.pos.distanceTo(m.pos) - b.pos.distanceTo(m.pos))[0]; VB.spawnAt(pl.id); B.sim(.3); });
  const j1 = await state();
  p.ok(route === 'Courier run' && j1.cargo.scrap >= 1 && j1.standing.traders > j0.standing.traders && j1.align > j0.align, 'a courier run leaves scrap, goodwill and a little Calm');

  // ---- save and load
  await shut();
  const before = await p.evaluate(() => { VB.G.rpg.align = 41; VB.G.api.save(); return { rpg: JSON.stringify(VB.G.rpg), cargo: JSON.stringify(VB.G.cargo), chose: JSON.stringify(VB.G.flags.chose), shop: JSON.stringify(VB.G.flags.shop), met: JSON.stringify(VB.G.flags.met) }; });
  const load = async () => { await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(500); };
  await load();
  const after = await p.evaluate(() => ({ rpg: JSON.stringify(VB.G.rpg), cargo: JSON.stringify(VB.G.cargo), chose: JSON.stringify(VB.G.flags.chose), shop: JSON.stringify(VB.G.flags.shop), met: JSON.stringify(VB.G.flags.met) }));
  const {economySaveComparison:norm}=await import('./economy-save-comparison.js');
  p.ok(norm(after.rpg) === norm(before.rpg), 'gear, alignment and standing survive a reload '+(norm(after.rpg)===norm(before.rpg)?'':JSON.stringify({before:JSON.parse(norm(before.rpg)),after:JSON.parse(norm(after.rpg))})));
  p.ok(after.cargo === before.cargo && after.chose === before.chose && after.shop === before.shop && after.met === before.met, 'materials, choices and vendor stock survive a reload');

  // ---- a save from before any of this
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('veyra-burning-2-slot1')); delete s.rpgx; s.cargo = { saltroot: 2 }; s.flags = {}; s.at = Date.now() + 1e6; /* newer than the running game's, or leaving the page would write over it */ VB.G.api.save = () => {}; localStorage.setItem('veyra-burning-2-slot1', JSON.stringify(s)); });
  await load();
  const old = await p.evaluate(() => { for (let i = 0; i < 30; i++) VB.step(1 / 30); return { r: VB.G.rpg, cargo: VB.G.cargo }; });
  p.ok(!old.r.inventory.length && old.r.align === 0 && Object.values(old.r.standing).every(v => !v) && old.cargo.saltroot === 2, 'an old save loads with a clean sheet and keeps its hold');
}).catch(e => { console.log(e); process.exit(1); });
