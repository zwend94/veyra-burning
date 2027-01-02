// Paid ownership and starting consumables are initial fixtures. All subsequent
// board/chart/dock/locker transfers, public yard selection and Continue use UI.
const path=require('path'),touch=process.argv[2]==='phone',tag=touch?'locker-phone':'locker-desktop';
require('./lib.cjs').run(async p=>{
  const run=s=>p.sim(s,1/30),pause=ms=>p.waitForTimeout(ms);
  const click=async l=>{await(touch?l.tap():l.click());await pause(230);};
  const press=s=>click(p.locator(s)),key=k=>press('[data-k="'+k+'"]');
  const input=async(key,id)=>{if(touch)await p.tap('[data-act="'+id+'"]');else await p.keyboard.press(key);await run(.18);await pause(400);};
  const pilot=async()=>{await p.addScriptTag({path:path.join(__dirname,'pilot.js')});if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});};
  const walk=async (goal,re='')=>p.evaluate(async([goal,re])=>{const q=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(re?3:1.8)&&(!re||new RegExp(re).test(B.prompt()));const ok=await q.walk(()=>at,stop,120);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;},[goal,re]);
  const state=()=>p.evaluate(()=>({active:VB.G.flags.capitalFleet.active,zone:VB.G.zone,mode:VB.G.mode,dock:VB.G.api.dockedAt(),locker:VB.G.flags.capitalLockers||{},medkit:R.itemCount('medkit'),tea:R.itemCount('bitterleaf'),gear:R.rpgState().inventory.some(g=>g.uid===window.fixtureGear),small:VB.G.flags.locker,homes:VB.G.flags.homes,credits:VB.G.credits,ship:VB.G.ship,owned:VB.G.vehicles.filter(v=>v.owned).length}));
  const pack=async()=>{if(touch){await p.tap('[data-act="menu"]');await run(.2);await pause(220);await press('button:has-text("Character and pack")');}else{await p.keyboard.press('KeyI');await run(.2);}await p.waitForSelector('.char');await pause(260);await key('tab-inventory');};
  const board=async()=>{const pad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());p.ok(await walk(pad,'Board'),'ordinary walk to the same small ship');await input('KeyE','act');await run(4.3);p.ok(await p.evaluate(()=>VB.G.mode==='fly'),'normal boarding and departure');};
  const dock=async name=>{await input('KeyM','map');const row=p.locator('.places li').filter({hasText:name});p.ok(await row.count()===1,'exactly one chart row '+name);await click(row.getByRole('button',{name:/skip drive/i}));await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});await run(.18);p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&!VB.G.skip&&/Dock at/.test(B.prompt())),'ordinary dock prompt '+name);await input('KeyE','act');await run(7);p.ok(await p.evaluate(()=>VB.G.mode==='foot'),'actual disembarkation '+name);};
  await pilot();
  await p.evaluate(async()=>{window.R=await import('/js/rpg.js');const {G}=VB;G.story=99;G.flags.orbit=G.flags.flown=1;G.credits=600000;G.flags.capitalFleet={active:'wayfarer',owned:{wayfarer:{owned:true,zone:'kharuun-orbit'},bastion:{owned:true,zone:'kharuun-orbit'}},zone:'kharuun-orbit'};G.flags.locker={gear:[],bag:[{id:'bitterleaf',n:1}]};R.rpgState().bag=[];R.addItem('medkit',3);R.addItem('bitterleaf',2);window.fixtureGear=R.give('work_coat').uid;VB.missions.start();VB.spawnAt('copper-ledger','kharuun-orbit');});await run(.5);
  const before=await state();await pack();p.ok(await p.locator('[data-k="inv-f-capital"]').count()===0,'public station has no remote private locker');await key('close');
  await board();await dock('Wayfarer • your ship');await pack();await key('inv-f-capital');
  p.ok((await p.locator('.char .body').innerText()).includes('Wayfarer locker 0/48'),'private hull and actual capacity displayed');
  const uid=await p.evaluate(()=>fixtureGear);await key('cl-stow-bmedkit');await key('cl-stow-g'+uid);const first=await state();
  p.ok(first.medkit===2&&!first.gear&&first.locker.wayfarer.bag[0].n===1&&first.locker.wayfarer.gear[0].uid===uid,'ordinary pack transfers consumable and actual gear into owned locker');
  await p.shot(tag+'-wayfarer');await key('close');
  await board();await dock('Copper Ledger Station');await pack();p.ok(await p.locator('[data-k="inv-f-capital"]').count()===0,'leaving berth hides private locker despite ownership');await key('close');
  const at=await p.evaluate(()=>VB.G.api.terminalAt('copper-ledger').toArray());p.ok(await walk(at,'Open the hangar'),'ordinary walk to public hangar');await input('KeyE','act');await key('tab-yard');await key('deploy-capital-bastion');await key('close');
  await board();await dock('Bastion • your ship');await pack();await key('inv-f-capital');
  p.ok((await p.locator('.char .body').innerText()).includes('Bastion locker 0/40'),'switching paid hull does not share inventory');await key('cl-stow-bbitterleaf');const second=await state();
  p.ok(second.tea===1&&second.locker.bastion.bag[0].n===1&&JSON.stringify(second.locker.wayfarer)===JSON.stringify(first.locker.wayfarer),'Bastion stores only its own item; inactive Wayfarer remains unchanged');
  await p.shot(tag+'-bastion');await key('close');
  if(touch)p.ok(await p.evaluate(()=>!!B.used?.stick),'phone walked using actual on-screen joystick');
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await click(p.getByRole('button',{name:/continue/i}).first());await run(.4);await p.evaluate(async()=>{window.R=await import('/js/rpg.js')});await pack();await key('inv-f-capital');
  const restored=await state();p.ok(restored.active==='bastion'&&restored.dock==='owned-capital-berth'&&restored.zone==='kharuun-orbit'&&JSON.stringify(restored.locker)===JSON.stringify(second.locker),'actual Continue restores both distinct lockers and same native berth');
  await key('cl-take-bbitterleaf');const after=await state();
  p.ok(after.tea===2&&after.medkit===2&&after.locker.bastion.bag.length===0&&JSON.stringify(after.locker.wayfarer)===JSON.stringify(first.locker.wayfarer),'actual retrieval restores exactly one item without duplicating inactive gear');
  p.ok(after.credits===before.credits&&after.ship===before.ship&&after.owned===1&&JSON.stringify(after.small)===JSON.stringify(before.small)&&JSON.stringify(after.homes)===JSON.stringify(before.homes),'no currency, small craft, existing locker or residence mutated');
  await key('close');p.ok(await p.evaluate(()=>!VB.G.frozen&&!VB.ui.isOpen()),'normal controls restored');
},{w:touch?390:800,h:touch?844:450,touch,tap:touch}).catch(e=>{console.error(e);process.exit(1);});
