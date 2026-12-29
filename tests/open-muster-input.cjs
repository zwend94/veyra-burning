// Two legitimate scoped chapter checkpoints. Ordinary movement, chart skip,
// dock, disembark, NPC interactions, choice and Continue are native controls.
// The separate original lifecycle fixture tests the fictional combat branches.
const path=require('path'),touch=process.argv[2]==='phone',tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
  const step=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
  const click=async l=>{await(touch?l.tap():l.click());await wait(230);await step(.15);};
  const input=async(k,id)=>{if(touch)await p.tap('[data-act="'+id+'"]');else await p.keyboard.press(k);await step(.15);await wait(300);};
  const pilot=async(reload=false)=>{if(reload){await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:10000});}await p.addScriptTag({path:path.join(__dirname,'pilot.js')});if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});};
  const walk=async(pos,re='')=>p.evaluate(async([pos,re])=>{const at=new VB.P.pos.constructor(...pos),q=await PILOT;q.T.careful=true;const stop=()=>VB.ui.isOpen()||Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(re?3.2:1.8)&&(!re||new RegExp(re).test(B.prompt()));const yes=await q.walk(()=>at,stop,120);B.key('KeyW',false);B.key('ShiftLeft',false);return yes;},[pos,re]);
  const state=()=>p.evaluate(()=>({zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive,dock:VB.G.api.dockedAt(),credits:VB.G.credits,align:VB.G.rpg.align,job:VB.missions.jobTitle(),objective:VB.missions.jobObjective(),m:VB.G.flags.road?.muster,mounts:VB.G.places.filter(q=>q.id==='writ').length,party:VB.G.ents.filter(e=>e.name==='Captain Orrin').map(e=>({alive:e.alive,hull:e.hull})),module:VB.G.mods.includes('deflector')}));
  const measure=async label=>{const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const limits=touch?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(limits).every(k=>m[k]!=null&&m[k]<=limits[k]),'unchanged resource ceilings '+label+' '+JSON.stringify(m));};
  const choose=async re=>{for(let i=0;i<20;i++){await wait(120);const opt=p.locator('.talk button.opt').filter({hasText:re}).first();if(await opt.isVisible()){await click(opt);return true;}const next=p.locator('.talk button.next').first();if(await next.isVisible()){await click(next);continue;}const opts=p.locator('.talk button.opt:visible');if(await opts.count()===1){await click(opts.first());continue;}if(!await p.locator('.talk').count())return false;}return false;};
  const read=async()=>{for(let i=0;i<16;i++){await wait(120);if(!await p.locator('.talk').count())return true;const next=p.locator('.talk button.next').first();if(await next.isVisible()){await click(next);continue;}const opts=p.locator('.talk button.opt:visible');if(await opts.count()===1){await click(opts.first());continue;}if(!await p.locator('.talk:visible').count())return true;return false;}return false;};
  await pilot();
  // Begin in the canonical Ashwater checkpoint; two other answers earned in
  // the initial save fixture, Hadda is not yet asked or paid.
  await p.evaluate(()=>{const {G}=VB;G.story=2;G.joined=true;G.credits=3000;G.flags={flown:1,orbit:1,kharuun:{step:5},road:{heard:1,way:'fee',got:1,kept:'room',end:'well',muster:{heard:1,looked:1,ans:{varro:'yes',hale:'yes'}}}};VB.spawnAt('ashwater','kharuun');VB.missions.start(0,{job:{kind:'road_muster',seed:1729,i:1,reward:500,free:false}});});await step(.7);
  const hadda=await p.evaluate(()=>VB.G.handles.find(h=>h.zone==='kharuun'&&h.label==='Ask Warden Hadda Roun about the Writ')?.pos.toArray());p.ok(Array.isArray(hadda),'actual specific mission interaction exists at the canonical Warden plaza');
  p.ok(await walk(hadda,'Ask Warden Hadda Roun about the Writ'),'ordinary route from Ashwater arrival to Hadda');p.ok(await p.evaluate(()=>/Ask Warden Hadda Roun about the Writ/.test(B.prompt())),'mission prompt wins over the ordinary Warden conversation only while relevant');
  await input('KeyE','act');p.ok(await choose(/Take it, gladly/),'actual mission dialogue accepts Warden help');p.ok(await read(),'dialogue closes');await step(.4);const answered=await state();p.ok(answered.m.ans.hadda==='yes'&&answered.credits===3000&&answered.job==='The Muster','earned answer once; no premature payment or completion');p.ok(await p.evaluate(()=>!VB.G.handles.some(h=>h.label==='Ask Warden Hadda Roun about the Writ')),'temporary priority released so native Warden remains available');
  await p.shot('muster-hadda-'+tag);if(touch)p.ok(await p.evaluate(()=>!!B.used?.stick),'real phone joystick movement');
  // Second scoped fixture starts at the public Cinder berth after the existing
  // authored diplomatic meeting and broken-drive stage have been earned.
  await p.evaluate(()=>{const {G}=VB;G.flags.road.muster={...G.flags.road.muster,called:1,plan:'told',ready:1,broken:1};VB.spawnAt('cinder','space');VB.missions.start(0,{job:{kind:'road_bridge',seed:577,i:1,reward:1500,free:false}});});await step(.5);
  p.ok((await state()).mounts===1,'single actual Writ available only in local orbit');
  const pad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());p.ok(await walk(pad,'Board'),'ordinary walk to ship');await input('KeyE','act');await step(4.3);p.ok((await state()).mode==='fly','normal boarding/departure');
  await input('KeyM','map');const row=p.locator('.places li').filter({hasText:'The Writ'});p.ok(await row.count()===1,'exact native chart row');await click(row.getByRole('button',{name:/skip drive/i}));await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});await step(.18);p.ok(await p.evaluate(()=>/Dock at The Writ/.test(B.prompt())),'actual allowed docking after earned checkpoint');await input('KeyE','act');await step(7);const arrived=await state();p.ok(arrived.alive&&arrived.mode==='foot'&&arrived.dock==='writ'&&arrived.mounts===1,'ordinary physical docking and disembarkation alive');
  await p.shot('muster-native-dock-'+tag);await measure('Writ dock');
  const presentation=await p.evaluate(()=>{const pl=VB.G.places.find(q=>q.id==='writ');return {quality:VB.G.quality,rigs:VB.G.ents.filter(e=>e.kind==='troop'&&e.faction==='dominion'&&e.zone==='space'&&Math.abs(e.pos.x-pl.x)<45&&e.pos.z>pl.mouth.z-153&&e.pos.z<pl.mouth.z).map(e=>{let cast=0,proxy=0;e.group.traverse(o=>{if(o.isMesh&&o.castShadow)cast++;if(o.isMesh&&o.material?.colorWrite===false)proxy++;});return {name:e.name,cast,proxy};})};});
  p.ok(presentation.rigs.some(e=>e.name==='Captain Orrin')&&presentation.rigs.every(e=>presentation.quality>0?e.cast===1&&e.proxy===1:e.proxy===0),'local exact quest rig shadows do not multiply draws/resources '+JSON.stringify(presentation));

  // The genuine dock save, not a synthetic localStorage mutation, must recover
  // the dynamically registered native berth prior to normal saved-place lookup.
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await click(p.getByRole('button',{name:/continue/i}).first());await step(.55);await pilot(true);
  const restored=await state();p.ok(restored.dock==='writ'&&restored.zone==='space'&&restored.alive&&restored.job==='The Writ'&&restored.mounts===1&&restored.m.broken,'actual Continue restores native Writ and the same live job, never Halden fallback');
  const officer=await p.evaluate(()=>VB.G.ents.find(e=>e.name==='Captain Orrin'&&e.alive)?.pos.toArray());p.ok(Array.isArray(officer),'real aboard character mounted');
  // Walk the physical authored nodes around the parked craft and through the
  // axial doorway/corridor, not the optional Hadda shortcut or position injection.
  // The captain opens her conversation through normal approach proximity.
  const quietCrew=await p.evaluate(()=>{const pl=VB.G.places.find(q=>q.id==='writ');return VB.G.ents.filter(e=>e.kind==='troop'&&e.faction==='dominion'&&e.zone==='space'&&Math.abs(e.pos.x-pl.x)<45&&e.pos.z>pl.mouth.z-153&&e.pos.z<pl.mouth.z).map(e=>({name:e.name,calm:e.calm>0,angry:e.angry,alert:e.alert}));});
  p.ok(quietCrew.some(e=>e.name==='Captain Orrin')&&quietCrew.every(e=>e.calm&&!e.angry&&!e.alert),'earned Warden-assisted corridor is quiet without preempting the authored choice');
  const route=await p.evaluate(async()=>{const {deck}=await import('/js/open-muster.js'),pl=VB.G.places.find(q=>q.id==='writ');return [[13,22],[12,-8],[10,-26],[0,-28],[0,-45],[0,-56],[0,-68],[0,-80]].map(([x,z])=>deck(pl,x,z).toArray());});
  let reached=true;
  for(const node of route){if(!await walk(node)){reached=false;break;}if(await p.evaluate(()=>VB.ui.isOpen()))break;}
  if(reached)reached=await walk(officer);
  const arrival=await p.evaluate(async()=>({zone:VB.G.zone,mode:VB.G.mode,dock:VB.G.api.dockedAt(),pos:VB.P.pos.toArray(),captain:VB.G.ents.find(e=>e.name==='Captain Orrin')?.pos.toArray(),talk:document.querySelector('.talk')?.getAttribute('aria-label'),stalls:(await PILOT).T.stalls?.slice(-3)}));
  p.ok(reached&&arrival.zone==='space'&&arrival.mode==='foot'&&arrival.dock==='writ'&&arrival.talk==='Captain Orrin','walked ordinary deck corridor to Captain Orrin '+JSON.stringify(arrival));
  if(!reached||arrival.dock!=='writ'||arrival.talk!=='Captain Orrin')throw new Error('Writ ordinary body did not reach the actual captain dialogue; stop before dependent allocation checks');
  await step(.5);
  p.ok(await choose(/Ask her to stand down/),'actual noncombat choice in the cabin');await step(1.4);
  const surrendered=await state();p.ok(surrendered.m.taken&&surrendered.align===Math.min(100,restored.align+4),'captain yielded through authored dialogue and alignment earned once, no damage injection');
  // The parley can open 17m from the captain; the separate allocation desk
  // requires ordinary approach within 8m (or the actual 3.4m interaction).
  // The prior fixture opened parley at 16.65m, then waited ~12.65m from the desk.
  const desk=await p.evaluate(()=>{const h=VB.G.handles.find(h=>h.zone==='space'&&h.label==='Decide about the Writ');return h?.pos.toArray();});
  p.ok(Array.isArray(desk),'actual next allocation desk interaction registered after the earned captain choice');
  if(!Array.isArray(desk))throw new Error('Writ allocation desk unavailable after earned checkpoint');
  const approached=await walk(desk,'Decide about the Writ');await step(.35);
  if(await p.evaluate(()=>!VB.ui.isOpen()&&/Decide about the Writ/.test(B.prompt())))await input('KeyE','act');
  const allocationArrival=await p.evaluate(desk=>({dock:VB.G.api.dockedAt(),dialog:document.querySelector('.talk')?.getAttribute('aria-label'),distance:VB.P.pos.distanceTo(new VB.P.pos.constructor(...desk)),pos:VB.P.pos.toArray(),prompt:B.prompt()}),desk);
  p.ok(approached&&allocationArrival.dock==='writ'&&['Captain Orrin','The Writ'].includes(allocationArrival.dialog)&&allocationArrival.distance<=8.1,'ordinary physical approach opens the actual allocation desk conversation '+JSON.stringify(allocationArrival));
  if(!approached||!['Captain Orrin','The Writ'].includes(allocationArrival.dialog))throw new Error('Writ allocation desk was not reached by ordinary input');
  p.ok(await choose(/Open her holds to the city/),'ordinary final allocation choice');await step(2);p.ok(await read(),'ordinary farewell dialogue closes');await step(1.3);
  const done=await state();p.ok(done.m.end==='holds'&&done.mounts===1&&done.dock==='writ'&&done.job===null&&done.credits>=restored.credits+1500&&done.module,'earned final outcome once, remains physically aboard');
  await p.shot('muster-holds-'+tag);await measure('Writ completed');
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await click(p.getByRole('button',{name:/continue/i}).first());await step(.65);
  const replay=await state();p.ok(replay.dock==='writ'&&replay.m.end==='holds'&&replay.credits===done.credits&&replay.align===done.align&&replay.module&&replay.job===null&&replay.mounts===1,'settled outcome persists; no re-offer, duplicate payment, or duplicate mount');
},{w:touch?390:960,h:touch?844:540,touch,tap:touch}).catch(e=>{console.error(e);process.exit(1);});
