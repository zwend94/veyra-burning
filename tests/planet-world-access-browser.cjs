// Bounded ordinary input witness for remote planetary access. The initial
// Copper Ledger checkpoint is a declared setup; capital profile also stages
// the existing yard's funds/story threshold, never a gate outcome or ship.
// Everything after initial checkpoint uses normal maps, Settings and controls
// except one explicitly identified stale-call safety probe.
const assert=require('node:assert/strict'),path=require('node:path');
const phone=process.argv.includes('phone'),capital=process.argv.includes('capital'),tag=(capital?'capital-':'small-')+(phone?'phone':'desktop');
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const click=async l=>{await l.waitFor({timeout:10000});await l.scrollIntoViewIfNeeded();await(phone?l.tap():l.click());await wait(230);};
 const button=name=>p.getByRole('button',{name,exact:true});
 const input=async(key,id)=>{if(phone)await p.locator('.tb[data-act="'+id+'"]').tap();else await p.keyboard.press(key);await run(.18);await wait(350);};
 const key=k=>click(p.locator('[data-k="'+k+'"]'));
 const pilot=async reload=>{if(reload){await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:15000});}if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});};await pilot(false);
 const state=()=>p.evaluate(()=>JSON.stringify({credits:VB.G.credits,story:VB.G.story,flags:VB.G.flags,ship:VB.G.ship,cargo:VB.G.cargo}));
 const pref=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-set')||'{}').worldAccess);
 const paused=async f=>{await input('KeyP','menu');await click(button('Settings'));const before=await state();await f();assert.equal(await state(),before,'settings do not mutate progress/ownership');await click(button('Back'));await click(button('Resume'));await run(.2);};
 const mode=async(id,label)=>{await click(button(label));assert.equal((await pref()).mode,id);assert.equal(await button(label).getAttribute('aria-pressed'),'true');};
 const select=async(choice,world)=>{await click(button(choice+' '+world+' orbital arrival'));assert.equal((await pref()).overrides['planet:'+world.toLowerCase()],choice==='Lock'?'locked':'unlocked');};
 const walk=async(goal,re)=>{const res=await p.evaluate(async([goal,re])=>{const q=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>new RegExp(re).test(B.prompt())&&Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<3.2;const ok=await q.walk(()=>at,stop,120);B.key('KeyW',false);B.key('ShiftLeft',false);return {ok,prompt:B.prompt()};},[goal,re]);assert.ok(res.ok,JSON.stringify(res));};
 const board=async direct=>{const pad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());if(direct){assert.equal(await p.evaluate(g=>{for(let i=0;i<360&&!/Board/.test(B.prompt());i++){B.face(g[0],g[1]+.4,g[2],.5);B.key('KeyW',true);VB.step(1/30);}B.key('KeyW',false);return /Board/.test(B.prompt());},pad),true);}else await walk(pad,'Board');await input('KeyE','act');await run(4.5);assert.equal(await p.evaluate(()=>VB.G.mode),'fly');};
 const chart=async(name)=>{await input('KeyM','map');const row=p.locator('.places li').filter({has:p.locator('b').getByText(name,{exact:true})});await row.waitFor({timeout:10000});assert.equal(await row.count(),1);return row;};
 const plot=async(name)=>{const row=await chart(name);await click(row.getByRole('button',{name:/skip drive/i}));assert.equal(await p.evaluate(()=>VB.G.skip?.name),name);};
 const complete=async()=>{await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});await run(.18);assert.equal(await p.evaluate(()=>!!VB.G.skip),false);};
 // The skip drive already refuses close local destinations. Use ordinary
 // flight controls from the actual arrival pose when the station is nearby.
 const approachLocal=async name=>{
   const row=await chart(name),skip=row.getByRole('button',{name:/skip drive/i});
   if(await skip.count()){await click(skip);await complete();return;}
   await click(button('Close'));
   const witness=await p.evaluate(async name=>{
     const {G,P}=VB,pl=G.places.find(q=>q.zone===G.zone&&q.name===name&&q.cap);
     if(!pl?.mouth)return {ok:false,reason:'registered local mouth missing'};
     const start=G.veh.pos.distanceTo(pl.mouth),re='Dock at '+name;
     let ticks=0;
     while(ticks<3600&&G.mode==='fly'&&P.alive&&!B.prompt().includes(re)){
       const dist=G.veh.pos.distanceTo(pl.mouth);B.flyTo(pl.mouth,dist<1300?.18:.5);VB.step(1/30);
       if(++ticks%30===0)await new Promise(r=>setTimeout(r,0));
     }
     B.key('KeyW',false);B.key('KeyS',false);
     return {ok:B.prompt().includes(re),start,end:G.veh?.pos.distanceTo(pl.mouth),ticks,prompt:B.prompt(),zone:G.zone};
   },name);assert.ok(witness.ok,JSON.stringify(witness));console.log('local station ordinary control witness',JSON.stringify(witness));
 };
 const zone=()=>p.evaluate(()=>VB.G.zone);
 const dock=async name=>{assert.ok(await p.evaluate(n=>B.prompt().includes('Dock at '+n),name),'registered local station dock prompt');await input('KeyE','act');await run(8);assert.equal(await p.evaluate(()=>VB.G.mode),'foot');};
 await p.evaluate(async capital=>{const {G}=VB;G.story=99;G.flags.orbit=G.flags.flown=1;if(capital)G.credits=600000;VB.missions.start();await VB.spawnAt('copper-ledger','kharuun-orbit');},capital);await p.settleScene();await run(.5);
 // All registered worlds appear by stable ID, including Veyra whose surface
 // zone is legacy "city", and no fake/dormant expansion is a target.
 await paused(async()=>{await mode('developer-override','Developer Override');for(const w of ['Veyra','Kharuun','Elyndra','Chandra','Habes'])assert.equal(await button('Lock '+w+' orbital arrival').count(),1);await select('Lock','Elyndra');});
 if(!capital){
  await board(false);await p.evaluate(()=>{window.worldAccessCraft=VB.G.veh;});
  const row=await chart('Elyndra');assert.equal(await row.getByRole('button',{name:/skip drive/i}).count(),0);await click(row.locator('b'));await p.locator('.pick').getByText(/Elyndra orbital arrival is locked in World Access/).first().waitFor();await p.shot('planet-access-denial-'+tag);await click(button('Close'));
  // Real stale dispatch probe: invoke existing public skip action with the
  // genuine chart descriptor, while that exact route is now locked.
  const invalid=await p.evaluate(async()=>{const U=await import('/js/universe.js'),M=await import('/js/mapdata.js'),P=await import('/js/player.js'),r=M.planetChartRow(VB.G.zone,U.surfaceFor('elyndra'));P.skipTo(r.p,r.skipRadius,r.name,r.heading,r.arrival,r.transferPlanet);return {skip:!!VB.G.skip,zone:VB.G.zone,same:VB.G.veh===worldAccessCraft};});assert.deepEqual(invalid,{skip:false,zone:'kharuun-orbit',same:true});
  await paused(()=>mode('open-world','Open World'));await plot('Elyndra');
  // Change settings through the actual Pause UI while the drive is spooling;
  // arrival must recheck current mode, not remember the chart-time decision.
  await paused(()=>mode('developer-override','Developer Override'));await complete();assert.equal(await zone(),'kharuun-orbit');assert.equal(await p.evaluate(()=>VB.G.veh===worldAccessCraft),true);await p.locator('.toasts .toast').filter({hasText:/Elyndra orbital arrival is locked in World Access/}).first().waitFor({timeout:45000});
  await paused(()=>mode('open-world','Open World'));await plot('Elyndra');await complete();assert.equal(await zone(),'elyndra-orbit');assert.equal(await p.evaluate(()=>VB.G.veh===worldAccessCraft),true);
  await paused(()=>mode('developer-override','Developer Override'));assert.equal((await pref()).overrides['planet:elyndra'],'locked');
  // Local docking and saved recovery are not restricted by a remote entry lock.
  await approachLocal('Open Water Observatory');await dock('Open Water Observatory');
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await click(p.getByRole('button',{name:/^Continue$/i}));await p.waitForFunction(()=>VB.G.zone==='elyndra-orbit'&&VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{timeout:20000,polling:50});await pilot(true);await run(.5);assert.equal((await pref()).overrides['planet:elyndra'],'locked');
  await board(false);await plot('Kharuun');await complete();assert.equal(await zone(),'kharuun-orbit');await p.shot('planet-access-return-'+tag);
 }else{
  const at=await p.evaluate(()=>VB.G.api.terminalAt('copper-ledger').toArray());await walk(at,'Open the hangar');await input('KeyE','act');await key('tab-yard');await click(p.locator('[data-k="buy-capital-resolute"]'));assert.equal(await p.evaluate(()=>VB.G.flags.capitalFleet.active),'resolute');await key('close');
  await board(false);await plot('Resolute • your ship');await complete();await dock('Resolute');
  const nav=await p.evaluate(()=>VB.G.places.find(q=>q.id==='owned-capital-berth').spots.briefCapitalNav.toArray());await walk(nav,'Plot a capital passage');
  const capitalState=()=>p.evaluate(async()=>{const C=await import('/js/capital-command.js');return {zone:VB.G.zone,credits:VB.G.credits,ledger:JSON.stringify(VB.G.flags.capitalFleet),store:C.capitalSupply(VB.G).now,craft:VB.G.vehicles.filter(v=>v.owned).length,berths:VB.G.places.filter(q=>q.id==='owned-capital-berth').length};});
  const findJump=async destination=>{await input('KeyE','act');const dialog=p.getByRole('dialog',{name:'Capital navigation'}),jump=dialog.getByRole('button',{name:new RegExp('Jump to '+destination,'i')}),next=dialog.getByRole('button',{name:'Next',exact:true});await dialog.waitFor();for(let n=0;n<4&&!await jump.isVisible();n++)await click(next);await jump.waitFor();return{dialog,jump};};
  let choice=await findJump('Elyndra');assert.equal(await choice.jump.isDisabled(),true);assert.match(await choice.jump.innerText(),/locked in World Access/);await p.shot('planet-access-denial-'+tag);const denied=await capitalState();await click(choice.dialog.getByRole('button',{name:'Leave',exact:true}));await run(.25);assert.deepEqual(await capitalState(),denied);
  await paused(()=>mode('open-world','Open World'));choice=await findJump('Elyndra');assert.equal(await choice.jump.isEnabled(),true);await click(choice.jump);await p.waitForFunction(()=>VB.G.zone==='elyndra-orbit'&&!VB.G.crossing,null,{timeout:20000,polling:50});await run(.4);const moved=await capitalState();assert.equal(moved.credits,denied.credits);assert.equal(moved.craft,1);assert.equal(moved.berths,1);assert.ok(moved.store<denied.store,'stores spent only on successful passage');
  await paused(()=>mode('developer-override','Developer Override'));choice=await findJump('Kharuun');assert.equal(await choice.jump.isEnabled(),true,'locked current planet never prevents departure');await click(choice.jump);await p.waitForFunction(()=>VB.G.zone==='kharuun-orbit'&&!VB.G.crossing,null,{timeout:20000,polling:50});await run(.4);const returned=await capitalState();assert.equal(returned.credits,denied.credits);assert.equal(returned.craft,1);assert.equal(returned.berths,1);assert.equal(await p.evaluate(()=>VB.G.flags.capitalFleet.active),'resolute');await p.shot('planet-access-return-'+tag);
 }
 assert.equal(p.errs.length,0);if(phone)assert.ok(await p.evaluate(()=>!!B.used?.stick),'real mobile joystick witness');
 console.log('PASS ordinary registered-world access, safe departure and preservation',tag);
},{w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true}).catch(e=>{console.error(e);process.exitCode=1;});
