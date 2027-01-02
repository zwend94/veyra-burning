// One full actual player doorway, indoor walk, commerce, exit and Continue
// journey. Setup positions the player outside the existing native shutter;
// every later move is native ordinary keyboard / touch-stick input.
const path=require('node:path'),touch=process.argv[2]==='phone',tag='shop-portal-'+(touch?'phone':'desktop');
require('./lib.cjs').run(async p=>{
  const pilot=async()=>{
    if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
    if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.evaluate(async()=>{window.I=await import('/js/interiors.js');window.C=await import('/js/commerce.js');window.SI=await import('/js/halden-service-interiors.js');window.R=await import('/js/rpg.js');});
  };
  const points=await p.evaluate(async()=>{
    VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=2000;VB.spawnAt('halden');
    const q=VB.G.places.find(p=>p.id==='halden').nativePortals.find(p=>p.lot===0&&p.face===0);
    if(q.label!=='GREASE & GASKET')throw Error('actual authored store sign unavailable');
    const {placePlayer}=await import('/js/player.js');placePlayer(q.outer.x,q.outer.y,q.outer.z,0);
    return {front:q.front,outer:q.outer};
  });
  await pilot();await p.sim(.5);
  const walk=async target=>{
    const result=await p.evaluate(async target=>{
      let n=0;
      while(n++<1600&&VB.G.mode==='foot'){
        const dx=target.x-VB.P.pos.x,dz=target.z-VB.P.pos.z,d=Math.hypot(dx,dz);
        if(d<.4){B.key('KeyW',false);for(let j=0;j<5;j++)VB.step(.05);return {reached:true,d};}
        const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);
        B.key('KeyW',Math.abs(e)<.4);VB.step(.05);if(n%30===0)await new Promise(r=>setTimeout(r));
      }
      B.key('KeyW',false);return {reached:false,pos:VB.P.pos.toArray()};
    },target);
    p.ok(result.reached,'actual walk '+JSON.stringify(result));if(!result.reached)throw Error('shop portal waypoint unreachable');
  };
  const use=async()=>{if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);};
  const press=async sel=>{if(touch)await p.tap(sel);else await p.click(sel);await p.waitForTimeout(150);},key=k=>press('[data-k="'+k+'"]');
  await p.shot(tag+'-exterior');await walk(points.front);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Enter Grease & Gasket'),'actual original shutter opens through ordinary interaction');
  await use();await p.waitForFunction(()=>I.commerceInteriorView()&&I.indoors()===I.commerceInteriorView(),null,{polling:50,timeout:5000});
  await p.waitForTimeout(600);await p.sim(.4);
  p.ok(await p.evaluate(()=>I.commerceInteriorView().group.visible&&!VB.G.places.some(p=>p.id==='retail:s_halden_grease_gasket')),'actual native room visible without altering saved recovery place');
  const indoorPoints=await p.evaluate(()=>{const r=I.commerceInteriorView(),counter=r.uses.find(u=>u.label==='Talk to Nell Arven').pos,exit=r.spots.exit;return {counter:{x:counter.x,y:counter.y,z:counter.z},exit:{x:exit.x,y:exit.y,z:exit.z}};});
  await p.shot(tag+'-interior');await walk(indoorPoints.counter);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Talk to Nell Arven'),'actual named keeper physically reachable');
  await use();await p.waitForTimeout(250);
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Browse wares")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  await press('.talk .opts button:has-text("Browse wares")');await p.waitForTimeout(350);
  p.ok((await p.locator('.sheeted h2').innerText()).includes('Grease & Gasket'),'actual shared commerce opens inside');
  const state=()=>p.evaluate(()=>({cr:VB.G.credits,qty:VB.G.cargo.scrap||0,left:C.listing('s_halden_grease_gasket').find(e=>e.id==='scrap').left,record:VB.G.flags.merch?.s_halden_grease_gasket,last:VB.G.last,lastZone:VB.G.lastZone}));
  const before=await state();await key('row-scrap');await key('do-buy');const bought=await state();p.ok(bought.qty===before.qty+1&&bought.cr<before.cr&&bought.left===before.left-1,'actual exact scrap purchase');
  await key('tab-sell');await key('row-cscrap');await key('do-sell');const sold=await state();p.ok(sold.qty===before.qty&&sold.cr>bought.cr&&sold.left===bought.left,'actual exact scrap sale');
  await p.shot(tag+'-commerce');await key('close');await p.sim(.2);await walk(indoorPoints.exit);
  p.ok(/Out to Halden/.test(await p.evaluate(()=>B.prompt())),'actual native exit reachable');
  await use();await p.waitForFunction(()=>!I.commerceInteriorView(),null,{polling:50,timeout:5000});await p.waitForTimeout(550);await p.sim(.3);
  p.ok(await p.evaluate(q=>Math.hypot(VB.P.pos.x-q.x,VB.P.pos.z-q.z)<1&&!I.indoors()&&!VB.G.handles.some(h=>h.label==='Talk to Nell Arven'),points.front),'actual fade returns to exact original street and releases stale handle');
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));p.ok(r.used.stick>0&&!Object.values(r.blocked).some(Boolean),'genuine mobile touch-stick controls '+JSON.stringify(r));}
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  const restored=await state();p.ok(restored.cr===sold.cr&&restored.qty===sold.qty&&restored.left===sold.left&&JSON.stringify(restored.record)===JSON.stringify(sold.record)&&restored.last==='halden'&&restored.lastZone==='city','Continue preserves transactions, stock, credits and safe district recovery');
  // A second, native service journey: placement only establishes the initial
  // outside starting point and tired player. All traversal and service
  // interaction use the ordinary device controls and visible dialogue.
  const bunk=await p.evaluate(async()=>{
    const q=VB.G.places.find(p=>p.id==='halden').nativePortals.find(p=>p.label==='NIGHT BUNKS');
    const {placePlayer}=await import('/js/player.js');placePlayer(q.outer.x,q.outer.y,q.outer.z,0);
    VB.P.hp=20;VB.P.focus=5;VB.P.charges=0;
    return {front:q.front,cr:VB.G.credits};
  });
  await p.sim(.2);await walk(bunk.front);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Enter Night Bunks'),'actual native lodging shutter reachable');
  await use();await p.waitForFunction(()=>I.commerceInteriorView()?.kind==='lodging'&&I.indoors()===I.commerceInteriorView(),null,{polling:50,timeout:5000});
  await p.waitForTimeout(600);await p.sim(.3);
  const lodging=await p.evaluate(()=>{const r=I.commerceInteriorView(),bed=r.uses.find(u=>u.label==='Rest in a bunk').pos,exit=r.spots.exit;return {bed:{x:bed.x,y:bed.y,z:bed.z},exit:{x:exit.x,y:exit.y,z:exit.z}};});
  await p.shot(tag+'-night-bunks');await walk(lodging.bed);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Rest in a bunk'),'actual physical bunk interaction reachable');
  await use();await p.waitForTimeout(250);
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Rest until morning")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  const beforeRest=await p.evaluate(()=>VB.G.credits);
  await press('.talk .opts button:has-text("Rest until morning")');await p.waitForTimeout(1250);
  p.ok(await p.evaluate(async cr=>{const {env}=await import('/js/city.js');return VB.G.credits===cr-45&&VB.P.hp===VB.P.maxHp&&VB.P.focus===VB.P.focusMax&&VB.P.charges===(VB.P.chargeMax??3)&&Math.abs(env.t-.8)<.05;},beforeRest),'actual paid rest costs exactly 45 and restores resources');
  await walk(lodging.exit);await use();await p.waitForFunction(()=>!I.commerceInteriorView(),null,{polling:50,timeout:5000});await p.waitForTimeout(550);
  p.ok(await p.evaluate(q=>Math.hypot(VB.P.pos.x-q.x,VB.P.pos.z-q.z)<1&&!I.indoors()&&!VB.G.handles.some(h=>h.label==='Rest in a bunk'),bunk.front),'actual paid rest exit returns to the originating shutter and releases room');
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  p.ok(await p.evaluate(cr=>VB.G.credits===cr-45&&VB.G.last==='halden'&&VB.G.lastZone==='city',beforeRest),'Continue preserves exact paid rest debit and normal Halden recovery');
  // Third journey: the physical dispatch office offers the existing job.
  // Only the initial outside position is fixture setup. Normal input
  // accepts the quote, walks out and Continue restores its exact seed/pay.
  const office=await p.evaluate(async()=>{
    const q=VB.G.places.find(p=>p.id==='halden').nativePortals.find(p=>p.label==='PELL FREIGHT');
    const {placePlayer}=await import('/js/player.js');placePlayer(q.outer.x,q.outer.y,q.outer.z,0);
    return {front:q.front,cr:VB.G.credits,cargo:JSON.stringify(VB.G.cargo)};
  });
  await p.sim(.2);await walk(office.front);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Enter Pell Freight'),'actual native dispatch shutter reachable');
  await use();await p.waitForFunction(()=>I.commerceInteriorView()?.kind==='dispatch'&&I.indoors()===I.commerceInteriorView(),null,{polling:50,timeout:5000});
  await p.waitForTimeout(600);await p.sim(.3);
  const dispatch=await p.evaluate(()=>{const r=I.commerceInteriorView(),desk=r.uses.find(u=>u.label.startsWith('Talk to ')),exit=r.spots.exit;return {label:desk.label,desk:{x:desk.pos.x,y:desk.pos.y,z:desk.pos.z},exit:{x:exit.x,y:exit.y,z:exit.z}};});
  await p.shot(tag+'-pell-freight');await walk(dispatch.desk);
  p.ok((await p.evaluate(()=>B.prompt())).includes(dispatch.label),'actual named dispatcher interaction reachable');
  await use();await p.waitForTimeout(250);
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Take the job")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  const sayText=await p.locator('.talk .say').innerText(),quoted=+sayText.match(/It pays (\d+)\./)?.[1];
  await press('.talk .opts button:has-text("Take the job")');
  const job=await p.evaluate(()=>VB.missions.jobState());
  p.ok(job?.kind==='courier'&&job.reward===quoted&&await p.evaluate(o=>VB.G.credits===o.cr&&JSON.stringify(VB.G.cargo)===o.cargo,office),'actual quoted courier accepted without invented advanced pay or cargo');
  await walk(dispatch.exit);await use();await p.waitForFunction(()=>!I.commerceInteriorView(),null,{polling:50,timeout:5000});await p.waitForTimeout(550);
  p.ok(await p.evaluate(q=>Math.hypot(VB.P.pos.x-q.x,VB.P.pos.z-q.z)<1&&!I.indoors(),office.front),'actual exit returns to dispatcher shutter');
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  await p.waitForTimeout(1200);
  const courierRestored=await p.evaluate(j=>{
    const cur=VB.missions.jobState(),objective=VB.missions.jobObjective();
    const txt=objective?.text||'',ok=cur?.kind==='courier'&&cur.seed===j.seed&&cur.reward===j.reward&&(txt.startsWith('Deliver')||txt.startsWith('Collect'));
    return {ok,cur,txt,objective,expected:j};
  },job);
  p.ok(courierRestored.ok,'Continue restores existing courier quote and stage '+JSON.stringify(courierRestored));

  // Fourth journey: Keys Cut locksmith workshop — physical entry, spare key
  // cutting, master tumbler kit, sealed chit unsealing, exit and Continue.
  const keysSite=await p.evaluate(async()=>{
    const q=VB.G.places.find(p=>p.id==='halden').nativePortals.find(p=>p.label==='KEYS CUT');
    const {placePlayer}=await import('/js/player.js');placePlayer(q.outer.x,q.outer.y,q.outer.z,0);
    R.addItem('chit',1);
    return {front:q.front,cr:VB.G.credits,loot:R.stat('lootMul',1)};
  });
  await p.sim(.2);await walk(keysSite.front);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Enter Keys Cut'),'actual native keys cut shutter reachable');
  await use();await p.waitForFunction(()=>SI.serviceInteriorView()?.kind==='locksmith'&&I.indoors()===SI.serviceInteriorView(),null,{polling:50,timeout:5000});
  await p.waitForTimeout(600);await p.sim(.3);
  const lockShop=await p.evaluate(()=>{const r=SI.serviceInteriorView(),lathe=r.uses.find(u=>u.label==='Use key-cutting lathe'),exit=r.spots.exit;return {lathe:{x:lathe.pos.x,y:lathe.pos.y,z:lathe.pos.z},exit:{x:exit.x,y:exit.y,z:exit.z}};});
  await p.shot(tag+'-keys-cut');await walk(lockShop.lathe);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Use key-cutting lathe'),'actual key-cutting lathe reachable');
  await use();await p.waitForTimeout(250);
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Cut spare Halden passkey")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  await press('.talk .opts button:has-text("Cut spare Halden passkey")');await p.waitForTimeout(250);
  p.ok(await p.evaluate(k=>VB.G.credits===k.cr-65&&Math.abs(R.stat('lootMul',1)-(k.loot+.1))<1e-6&&VB.G.flags.haldenServices?.spareKey===1,keysSite),'spare Halden passkey cuts cleanly and raises salvage yield');
  await use();await p.waitForTimeout(250);
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Unseal credit chit")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  await press('.talk .opts button:has-text("Unseal credit chit")');await p.waitForTimeout(250);
  p.ok(await p.evaluate(k=>VB.G.credits===k.cr-65-15+95&&R.itemCount('chit')===0,keysSite),'unsealing credit chit charges the 15 cr fee, consumes chit and pays 80 cr net');
  await walk(lockShop.exit);await use();await p.waitForFunction(()=>!SI.serviceInteriorView(),null,{polling:50,timeout:5000});await p.waitForTimeout(550);
  p.ok(await p.evaluate(q=>Math.hypot(VB.P.pos.x-q.x,VB.P.pos.z-q.z)<1&&!I.indoors()&&!VB.G.handles.some(h=>h.label==='Use key-cutting lathe'),keysSite.front),'actual keys cut exit returns to shutter and releases room');
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  p.ok(await p.evaluate(k=>VB.G.credits===k.cr+15&&Math.abs(R.stat('lootMul',1)-(k.loot+.1))<1e-6&&VB.G.flags.haldenServices?.spareKey===1&&VB.G.last==='halden',keysSite),'Continue preserves keys cut service state and loot bonus');

  // Fifth journey: Steam Wash hall — physical entry, fouling/health/press
  // service, exit and Continue persistence.
  const washSite=await p.evaluate(async()=>{
    const q=VB.G.places.find(p=>p.id==='halden').nativePortals.find(p=>p.label==='STEAM WASH');
    const {placePlayer}=await import('/js/player.js');placePlayer(q.outer.x,q.outer.y,q.outer.z,0);
    return {front:q.front};
  });
  await p.sim(.2);await walk(washSite.front);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Enter Steam Wash'),'actual native steam wash shutter reachable');
  await use();await p.waitForFunction(()=>SI.serviceInteriorView()?.kind==='wash'&&I.indoors()===SI.serviceInteriorView(),null,{polling:50,timeout:5000});
  await p.waitForTimeout(600);await p.sim(.3);
  const washShop=await p.evaluate(()=>{const r=SI.serviceInteriorView(),press=r.uses.find(u=>u.label==='Use steam press'),exit=r.spots.exit;return {press:{x:press.pos.x,y:press.pos.y,z:press.pos.z},exit:{x:exit.x,y:exit.y,z:exit.z}};});
  await p.shot(tag+'-steam-wash');await walk(washShop.press);
  const washBefore=await p.evaluate(()=>{VB.P.hp=50;VB.P.energy=.6;VB.P.hot=true;return {cr:VB.G.credits,hp:VB.P.hp,regen:R.stat('hpRegen',14),dash:R.stat('dashCooldown',1.1)};});
  p.ok((await p.evaluate(()=>B.prompt())).includes('Use steam press'),'actual steam press reachable');
  await use();await p.waitForTimeout(250);
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Steam wash & press")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  await press('.talk .opts button:has-text("Steam wash & press")');await p.waitForTimeout(1150);
  p.ok(await p.evaluate(w=>VB.G.credits===w.cr-30&&VB.P.hp>=75&&VB.P.energy===0&&VB.P.hot===false&&Math.abs(R.stat('hpRegen',14)-(w.regen+4))<1e-6&&R.stat('dashCooldown',1.1)<w.dash&&VB.G.flags.haldenServices?.washTier===1,washBefore),'steam wash clears fouling, heals and applies timed press bonus');
  await walk(washShop.exit);await use();await p.waitForFunction(()=>!SI.serviceInteriorView(),null,{polling:50,timeout:5000});await p.waitForTimeout(550);
  p.ok(await p.evaluate(q=>Math.hypot(VB.P.pos.x-q.x,VB.P.pos.z-q.z)<1&&!I.indoors()&&!VB.G.handles.some(h=>h.label==='Use steam press'),washSite.front),'actual steam wash exit returns to shutter and releases room');
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  p.ok(await p.evaluate(w=>VB.G.credits===w.cr-30&&Math.abs(R.stat('hpRegen',14)-(w.regen+4))<1e-6&&VB.G.flags.haldenServices?.washTier===1&&VB.G.last==='halden',washBefore),'Continue preserves steam wash bonus and Halden recovery');

  // Sixth journey: native service-labelled market counter (STEAM WASH 10-3)
  // exposes both Browse wares and its advertised Steam-wash service.
  const counterSite=await p.evaluate(async()=>{
    const q=VB.G.places.find(p=>p.id==='halden').nativeCounters.find(c=>c.anchor==='nativeMarket9_2');
    const {placePlayer}=await import('/js/player.js');placePlayer(q.door.x,q.door.y,q.door.z,0);
    return {front:q.front,cr:VB.G.credits};
  });
  await p.sim(.2);await walk(counterSite.front);
  await use();await p.waitForTimeout(250);
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Steam-wash service")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  p.ok(await p.locator('.talk .opts button:has-text("Steam-wash service")').isVisible(),'service-labelled Steam Wash market counter offers Steam-wash service alongside Browse wares');
  await press('.talk .opts button:has-text("Steam-wash service")');await p.waitForTimeout(250);
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Deep decon & waxed seal")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  await press('.talk .opts button:has-text("Deep decon & waxed seal")');await p.waitForTimeout(1150);
  p.ok(await p.evaluate(c=>VB.G.credits===c.cr-55&&VB.G.flags.haldenServices?.washTier===2,counterSite),'service-labelled market counter completes Deep decon & waxed seal');

  // Real Cells Charged shutter and market counterpart use the existing recipe.
  const openChoices=async label=>{
    for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("'+label+'")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
    await press('.talk .opts button:has-text("'+label+'")');await p.waitForTimeout(250);
  };
  const cells=await p.evaluate(async()=>{
    const q=VB.G.places.find(p=>p.id==='halden').nativePortals.find(c=>c.lot===1&&c.face===0);
    if(q.label!=='CELLS CHARGED')throw Error('actual shutter identity mismatch');
    const {placePlayer}=await import('/js/player.js'),{merchant}=await import('/js/merchants.js');
    VB.G.cargo.lumen=1;VB.G.cargo.coolant=1;
    placePlayer(q.outer.x,q.outer.y,q.outer.z,0);
    return {front:q.front,cr:VB.G.credits,qty:R.itemCount('shield_cell'),cost:R.craftCost('cells',merchant('s_halden_shutter_1_0').mul)};
  });
  await p.sim(.2);await walk(cells.front);await use();
  await p.waitForFunction(()=>I.commerceInteriorView()?.def.vendor==='s_halden_shutter_1_0',null,{polling:50,timeout:5000});
  await p.waitForTimeout(550);await p.sim(.3);
  const cellRoom=await p.evaluate(()=>{const r=I.commerceInteriorView(),q=r.uses.find(x=>x.label.startsWith('Talk to ')).pos;return {counter:{x:q.x,y:q.y,z:q.z},exit:{x:r.spots.exit.x,y:r.spots.exit.y,z:r.spots.exit.z}};});
  await walk(cellRoom.counter);await use();await openChoices('Cell charging service');await p.shot(tag+'-cells-quote');await openChoices('Charge a shield cell');
  p.ok(await p.evaluate(c=>VB.G.credits===c.cr-c.cost&&!VB.G.cargo.lumen&&!VB.G.cargo.coolant&&R.itemCount('shield_cell')===c.qty+1,cells),'shutter actual recipe charges materials and credits exactly once');
  await p.sim(.2);await use();await openChoices('Cell charging service');
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Charge a shield cell")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  p.ok(await p.locator('.talk .opts button:has-text("Charge a shield cell")').isDisabled(),'missing materials disables stale repeat');
  await openChoices('Not now');await walk(cellRoom.exit);await use();await p.waitForFunction(()=>!I.commerceInteriorView(),null,{polling:50,timeout:5000});await p.waitForTimeout(550);
  const cellCounter=await p.evaluate(async()=>{
    const q=VB.G.places.find(p=>p.id==='halden').nativeCounters.find(c=>c.anchor==='nativeMarket2_0');
    const {placePlayer}=await import('/js/player.js'),{merchant}=await import('/js/merchants.js');placePlayer(q.door.x,q.door.y,q.door.z,0);
    VB.G.cargo.lumen=1;VB.G.cargo.coolant=1;
    return {front:q.front,cr:VB.G.credits,qty:R.itemCount('shield_cell'),cost:R.craftCost('cells',merchant('s_market_halden_2_0').mul)};
  });
  await p.sim(.2);await walk(cellCounter.front);await use();await openChoices('Cell charging service');await openChoices('Charge a shield cell');
  p.ok(await p.evaluate(c=>VB.G.credits===c.cr-c.cost&&!VB.G.cargo.lumen&&!VB.G.cargo.coolant&&R.itemCount('shield_cell')===c.qty+1,cellCounter),'market counterpart charges real recipe exactly');
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  p.ok(await p.evaluate(c=>VB.G.credits===c.cr-c.cost&&!VB.G.cargo.lumen&&!VB.G.cargo.coolant&&R.itemCount('shield_cell')===c.qty+1&&VB.G.last==='halden',cellCounter),'Continue preserves final paid cell, materials and credits');

  // Real tailored apparel: one shutter plus market, equipped UID and quality
  // survive. The fixtures seed only owned garments and materials.
  const tailoring=await p.evaluate(async()=>{
    const q=VB.G.places.find(p=>p.id==='halden').nativePortals.find(c=>c.lot===8&&c.face===2);
    if(q.label!=='STITCH & PATCH')throw Error('actual tailoring shutter identity mismatch');
    const {placePlayer}=await import('/js/player.js');
    const it=R.give('work_coat');R.equip(it.uid,'coat');VB.G.cargo.scrap=30;
    const quote=R.equipmentQuote(it.uid,'upgrade');
    placePlayer(q.outer.x,q.outer.y,q.outer.z,0);
    return {front:q.front,cr:VB.G.credits,scrap:VB.G.cargo.scrap,uid:it.uid,name:it.name,quote};
  });
  await p.sim(.2);await walk(tailoring.front);await use();
  await p.waitForFunction(()=>I.commerceInteriorView()?.def.vendor==='s_halden_shutter_8_2',null,{polling:50,timeout:5000});await p.waitForTimeout(550);await p.sim(.3);
  const tailoringRoom=await p.evaluate(()=>{const r=I.commerceInteriorView(),q=r.uses.find(x=>x.label.startsWith('Talk to ')).pos;return {counter:{x:q.x,y:q.y,z:q.z},exit:{x:r.spots.exit.x,y:r.spots.exit.y,z:r.spots.exit.z}};});
  await walk(tailoringRoom.counter);await use();await openChoices('Coat and boots alterations');await p.shot(tag+'-tailoring-quote');await openChoices('Alter '+tailoring.name);
  p.ok(await p.evaluate(c=>VB.G.credits===c.cr-c.quote.cost&&VB.G.cargo.scrap===c.scrap-c.quote.scrap&&R.equippedItem('coat')?.uid===c.uid&&R.itemQuality(R.equippedItem('coat'))===c.quote.quality,tailoring),'real tailor alters same coat and charges exact resources');
  await walk(tailoringRoom.exit);await use();await p.waitForFunction(()=>!I.commerceInteriorView(),null,{polling:50,timeout:5000});await p.waitForTimeout(550);
  const bootCounter=await p.evaluate(async()=>{
    const q=VB.G.places.find(p=>p.id==='halden').nativeCounters.find(c=>c.anchor==='nativeMarket23_2');
    const {placePlayer}=await import('/js/player.js'),it=R.give('work_boots');R.equip(it.uid,'boots');placePlayer(q.door.x,q.door.y,q.door.z,0);
    return {front:q.front,cr:VB.G.credits,scrap:VB.G.cargo.scrap,uid:it.uid,name:it.name,quote:R.equipmentQuote(it.uid,'upgrade')};
  });
  await p.sim(.2);await walk(bootCounter.front);await use();await openChoices('Coat and boots alterations');await openChoices('Alter '+bootCounter.name);
  p.ok(await p.evaluate(c=>VB.G.credits===c.cr-c.quote.cost&&VB.G.cargo.scrap===c.scrap-c.quote.scrap&&R.equippedItem('boots')?.uid===c.uid&&R.itemQuality(R.equippedItem('boots'))===c.quote.quality,bootCounter),'market tailor alters same owned boots for exact quoted fee');
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  p.ok(await p.evaluate(({a,b})=>VB.G.credits===b.cr-b.quote.cost&&VB.G.cargo.scrap===b.scrap-b.quote.scrap&&R.equippedItem('boots')?.uid===b.uid&&R.itemQuality(R.equippedItem('boots'))===b.quote.quality&&R.equippedItem('coat')?.uid===a.uid&&R.itemQuality(R.equippedItem('coat'))===a.quote.quality&&VB.G.last==='halden',{a:tailoring,b:bootCounter}),'Continue preserves both original equipped UIDs, altered quality and exact resources');

},touch?{w:400,h:860,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exitCode=1;});
