// The five kinds of local work and the people screen, in the real game: placed on clear ground a person can reach, drawn, and used
// through their own handles and buttons. node tests/local-work.cjs [city|kharuun|worlds] [phone]
const part = process.argv[2] || 'all', phone = process.argv[3] === 'phone', does = k => part === 'all' || part === k;
require('./lib.cjs').run(async p => {
  // spawn, let the place settle, build its boards and look at one
  const at = (place, zone, kind, id) => p.evaluate(async ([place, zone, kind, id]) => {
    const { G, P, step, env } = VB, W = await import('/js/work-boards.js'), { solid, groundAt } = await import('/js/world.js'), { placePlayer } = await import('/js/player.js');
    env.t = .3; env.force = 0; VB.spawnAt(place, zone); for (let i = 0; i < 12; i++) { step(1 / 30); await new Promise(r => setTimeout(r, 10)); }
    const s = W.sites.find(q => q.kind === kind && (id == null || q.id === id)); if (!s) return { built: W.sites.map(q => q.kind + ':' + q.id) };
    const spawn = P.pos.clone(), dx = spawn.x - s.pos.x, dz = spawn.z - s.pos.z, L = Math.hypot(dx, dz) || 1, x = s.pos.x + dx / L * 2.2, z = s.pos.z + dz / L * 2.2, y = groundAt(x, s.pos.y + 1, z);
    placePlayer(x, y, z, Math.atan2(dx, dz)); for (let i = 0; i < 20; i++) step(1 / 30);
    return { all: W.sites.filter(q => q.zone === zone).length, far: L, level: Math.abs(y - s.pos.y), clear: !solid(x, y + 1.2, z, .4, .8).length, visible: s.group.visible, label: s.handle.label, zone: s.handle.zone, reach: P.pos.distanceTo(s.handle.pos), prompt: document.body.innerText.includes(s.handle.label), alive: P.alive };
  }, [place, zone, kind, id]);
  const use = (kind, id) => p.evaluate(async ([kind, id]) => { const W = await import('/js/work-boards.js'); W.sites.find(q => q.kind === kind && (id == null || q.id === id)).handle.f(); await new Promise(r => setTimeout(r, 260)); return document.querySelector('.sheeted')?.innerText || ''; }, [kind, id]);
  const press = k => p.evaluate(async k => { const b = document.querySelector(`.sheeted [data-k="${k}"]`); if (!b || b.disabled) return null; b.click(); await new Promise(r => setTimeout(r, 60)); return document.querySelector('.sheeted')?.innerText || 'closed'; }, k);
  const view = name => p.shot(`local-work-${name}${phone ? '-phone' : ''}`);
  // the thing itself, from eye height and a few steps back
  const look = (kind, id) => p.evaluate(async ([kind, id]) => { const W = await import('/js/work-boards.js'), s = W.sites.find(q => q.kind === kind && (id == null || q.id === id)), a = s.group.rotation.y + .5, { cam, step, draw } = VB; step(1 / 30); step(.45); cam.position.set(s.pos.x + Math.sin(a) * 5.5, s.pos.y + 2.4, s.pos.z + Math.cos(a) * 5.5); cam.lookAt(s.pos.x, s.pos.y + 1.2, s.pos.z); cam.updateMatrixWorld(); }, [kind, id]);
  const good = (o, what) => p.ok(o.visible && o.clear && o.alive && o.level < .8 && o.far < 40 && o.reach < 3.4 && o.zone, `${what} stands on clear ground by the arrival point: ${JSON.stringify(o)}`);

  let o, t;
  if (does('city')) {
  o = await at('rows-tally', 'city', 'stop', 'rows-tally'); good(o, 'the round post'); p.ok(o.all === 5, 'a post at all five neighborhoods'); await look('stop', 'rows-tally'); await view('round');
  await use('stop', 'rows-tally');
  const lap = await p.evaluate(async () => {
    const { G, step } = VB, W = await import('/js/work-boards.js'), L = await import('/js/local-work.js'), { placePlayer } = await import('/js/player.js'), had = G.credits, marks = [];
    for (const id of L.STOPS) { const s = W.sites.find(q => q.id === id); marks.push(W.workMarkers()[0]?.label); placePlayer(s.pos.x + 3, s.pos.y + .2, s.pos.z, 0); for (let i = 0; i < 60 && W.roundNow()?.left[0] === id; i++) step(1 / 30); for (let i = 0; i < 90; i++) step(1 / 30); }
    return { over: !W.roundNow(), made: G.credits - had, will: L.goodwill('rows-paper'), best: L.work('round').best, marks };
  });
  p.ok(lap.over && lap.made >= 160 && lap.will === 2 && lap.best > 5, 'five doors in order finish a round: ' + JSON.stringify(lap));

  }
  if (does('kharuun')) {
  o = await at('ashwater', 'kharuun', 'pump', 'ashwater'); good(o, 'the pump'); p.ok(o.all === 6, 'two pumps and four tanks: ' + o.all); await use('pump', 'ashwater'); await look('pump', 'ashwater'); await view('pump');
  for (const id of ['glass', 'redscar', 'irongrave', 'reach']) { o = await at(id, 'kharuun', 'tank', id); good(o, id + ' tank'); }
  t = await use('tank', 'reach'); p.ok(/You carry \d+ litres/.test(t), 'the tank screen opens'); await view('tank-screen'); t = await press('pour-40'); p.ok(/40 litres in/.test(t || ''), 'water is poured: ' + (t || '').slice(0, 160)); await press('close'); await look('tank', 'reach'); await view('tank');

  // Independent post-sitting fixture: use each existing native regional
  // recovery point, then ordinary walking/action and real water-board UI.
  // These regional starts are explicit; this does not claim flight replay.
  const oldActs=await p.evaluate(()=>{VB.G.flags.kharuun={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7}};VB.G.flags.work={water:{tanks:{},load:0,at:0}};return JSON.stringify(VB.G.flags.kharuun);});
  const opts=await p.evaluate(()=>import('/js/kh-shared-carry.js').then(m=>m.CARRY_OPTS)),policy=phone?'paired':'public';
  const wait=ms=>p.waitForTimeout(ms),run=s=>p.sim(s,1/30),tap=async el=>{await el.waitFor({timeout:8000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
  const action=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);};
  const readyTalk=async()=>{for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));};
  const selectTalk=async text=>{await readyTalk();await tap(p.locator('.talk .opts button').filter({hasText:text}));};
  const startRegion=async id=>{await p.evaluate(id=>VB.spawnAt(id,'kharuun'),id);await p.settleScene();};
  const ordinary=async(kind,id)=>{const result=await p.evaluate(async([kind,id])=>{
   const {sites}=await import('/js/work-boards.js'),{height}=await import('/js/khland.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
   const h=kind==='talk'?VB.G.handles.find(o=>o.zone==='kharuun'&&o.label===id):sites.find(o=>o.kind===kind&&o.id===id&&o.zone==='kharuun')?.handle;
   if(!h)return {ok:false,why:'native handle missing',kind,id};
   const start=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>!solid(x,height(x,z)+1.1,z,.52,.75).length;
   const goals=Array.from({length:16},(_,i)=>[h.pos.x+Math.sin(i*Math.PI/8)*1.8,h.pos.z+Math.cos(i*Math.PI/8)*1.8]).filter(q=>clear(...q)).sort((a,b)=>Math.hypot(a[0]-start[0],a[1]-start[1])-Math.hypot(b[0]-start[0],b[1]-start[1]));
   let path=null;for(const goal of goals){path=boundedGroundPath(start,goal,{clear,center:[(start[0]+goal[0])/2,(start[1]+goal[1])/2],step:2,extent:Math.max(80,Math.abs(start[0]-goal[0])/2+50,Math.abs(start[1]-goal[1])/2+50)});if(path)break;}
   if(!path)return {ok:false,why:'no surveyed path',kind,id,start};
   let leg=1,frames=0;try{while(leg<path.length&&frames++<6500){const [x,z]=path[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);if(d<.6){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}
   finally{B.key('KeyW',false);B.sim(.1);}
   for(let i=0;i<12;i++){B.face(h.pos.x,VB.P.pos.y,h.pos.z,.65);VB.step(1/30);}
   const expected=h.label,prompt=B.prompt().trim().replace(/^E\s+/,'');return {ok:leg===path.length&&prompt===expected,kind,id,expected,prompt,walked:Math.hypot(VB.P.pos.x-start[0],VB.P.pos.z-start[1])};
  },[kind,id]);p.ok(result.ok,'ordinary local Shared Carry approach '+JSON.stringify(result));if(!result.ok)throw new Error('ordinary Shared Carry route failed: '+JSON.stringify(result));await action();};
  await startRegion('redscar');
  if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,session=await p.context().newCDPSession(p),before=await p.evaluate(()=>VB.P.pos.toArray());await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();p.ok(await p.evaluate(before=>Math.hypot(VB.P.pos.x-before[0],VB.P.pos.z-before[2])>.2,before),'ordinary mobile joystick moves at Redscar recovery');}
  await ordinary('talk','Talk to Route witness Ressa Darr');await selectTalk(opts.start);
  p.ok(await p.evaluate(()=>VB.G.flags.kharuun.sharedCarry.step===1),'actual local contact starts optional water support');
  await ordinary('talk','Read the canyon wash notice');await readyTalk();p.ok(await p.locator('.talk .opts button').filter({hasText:opts.redscar}).isDisabled(),'unfilled actual tank cannot certify readiness');await tap(p.locator('.talk header button'));
  await startRegion('ashwater');await ordinary('pump','ashwater');p.ok(await p.evaluate(async()=> (await import('/js/local-work.js')).load()>85),'ordinary pump interaction actually fills carried water');
  for(const [id,label] of [['redscar','Read the canyon wash notice'],['glass','Inspect the salvage sorting register']]){
   await startRegion(id);await ordinary('tank',id);await p.waitForSelector('.sheeted');await tap(p.locator('.sheeted [data-k="pour-40"], .sheeted [data-k="pour-all"]').first());
   p.ok(await p.evaluate(async id=>(await import('/js/local-work.js')).tank(id)>=45,id),'ordinary water board reaches holding reserve: '+id);await tap(p.locator('.sheeted [data-k="close"]'));
   await ordinary('talk',label);await selectTalk(opts[id]);await view('shared-carry-'+id);
  }
  p.ok(await p.evaluate(()=>VB.G.flags.kharuun.sharedCarry.step===2),'both distinct real water observations recorded');
  await startRegion('highwater-court');const before=await p.evaluate(()=>VB.G.credits);await ordinary('talk','Talk to Civic Custodian Oren Vale');await selectTalk(opts[policy]);await view('shared-carry-outcome');
  const out=await p.evaluate(()=>{const {sharedCarry,...prior}=VB.G.flags.kharuun;return {sharedCarry,prior:JSON.stringify(Object.fromEntries(['step','choice','act2','act3','act4','act5'].map(k=>[k,prior[k]]))),credits:VB.G.credits,saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))};});
  p.ok(out.sharedCarry.step===3&&out.sharedCarry.choice===policy&&out.prior===oldActs&&out.credits===before+80,'real court choice, original settlement, exact bounded payment');
  p.ok(out.saved.some(s=>s.flags?.kharuun?.sharedCarry?.choice===policy),'actual saved regional outcome');
  await ordinary('talk','Talk to Civic Custodian Oren Vale');await readyTalk();p.ok(await p.locator('.talk .opts button').filter({hasText:opts[policy]}).count()===0,'completed activity cannot repeat');await tap(p.locator('.talk header button'));p.ok(await p.evaluate(before=>VB.G.credits===before+80,before),'revisit does not pay again');


  }
  if (does('worlds')) {
  for (const i of [0, 1, 2]) { o = await at('shattered-coast', 'elyndra', 'bed', i); good(o, 'reef bed ' + i); }
  t = await use('bed', 2); await view('bed-screen'); const answer = await p.evaluate(async () => (await import('/js/local-work.js')).reading(2)[1]); t = await press('act-' + answer); p.ok(/Right\./.test(t || ''), 'reading the bed answers it'); await press('close'); await look('bed', 2); await view('bed');

  o = await at('chandra-votive', 'chandra', 'stand'); good(o, 'the petition stand'); t = await use('stand'); await view('petition');
  const v = await p.evaluate(async () => { const L = await import('/js/local-work.js'); return L.verdictOf(L.petitionOf()); }); t = await press('rule-' + v); p.ok(/sound ruling/.test(t || ''), 'the right ruling is recognised'); p.ok(await press('rule-0') === null, 'and only one a day'); await press('close'); await look('stand'); await view('stand');

  o = await at('glassmere', 'habes', 'table'); good(o, 'the season table');
  await p.evaluate(async () => { const L = await import('/js/local-work.js'), R = await import('/js/rpg.js'); for (const k of ['steam_bun', 'dock_stout', 'coag_spray', 'circuit', 'liner_brass', 'yard_patch']) R.addItem(k, 1); });
  t = await use('table'); await view('court'); const first = await p.evaluate(() => document.querySelector('.sheeted [data-k^="give-"]')?.dataset.k); t = first && await press(first); p.ok(/is pleased/.test(t || ''), 'a house takes its gift: ' + first); await press('close'); await look('table'); await view('table');
  // the contracts screen lists all five and marks the one on this world
  await p.evaluate(async () => { VB.G.waypoint = null; VB.G.api.contracts(); await new Promise(r => setTimeout(r, 500)); });
  t = await p.evaluate(() => document.querySelector('.sheeted')?.innerText || ''); p.ok(/Local work/.test(t) && /water round/i.test(t) && /court season/i.test(t), 'the contracts screen lists local work'); await press('mark-court');
  p.ok(await p.evaluate(() => VB.G.waypoint?.label === 'The court season' && !document.querySelector('[data-k="mark-reef"]')), 'and marks the one on this world only'); await press('close');

  }
  if (does('city')) { // the people screen, from the character screen's own button
  await p.evaluate(async () => { const Rel = await import('/js/relations.js'), R = await import('/js/rpg.js'); Rel.nudge('tamsin', 32, 'test'); Rel.nudge('habes-dara', 4, 'test'); R.addItem('night_coffee', 1); (await import('/js/rpgui.js')).openCharacter(() => { VB.G.frozen = false; }, { tab: 'factions' }); });
  await p.waitForTimeout(250);
  await p.evaluate(async () => { document.querySelector('.char [data-k="contacts"]').click(); await new Promise(r => setTimeout(r, 400)); });
  t = await p.evaluate(() => document.querySelector('.sheeted')?.innerText || ''); p.ok(/Tamsin/.test(t) && /Friend/.test(t), 'the people screen opens on people met'); await view('people');
  await press('who-tamsin'); t = await p.evaluate(() => document.querySelector('.sheeted')?.innerText || ''); p.ok(/cell drop/.test(t) && /Give/.test(t), 'one person, their favor and gifts'); await view('person');
  t = await press('give-night_coffee'); p.ok(/\(\+\d+\)/.test(t || ''), 'a gift lands: ' + (t || '').slice(0, 200)); await press('close');
  p.ok(await p.evaluate(() => !VB.G.frozen && !document.querySelector('.sheeted')), 'play goes on afterwards');
  }
}, phone ? { w: 844, h: 390, touch: true, tap: true } : { w: 960, h: 540 });
