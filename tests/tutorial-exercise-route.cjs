module.exports=async(p,phone,site,{advancedOnly=false}={})=>{
  const dialog=p.getByRole('dialog',{name:"Wayfarer’s Codex",exact:true});
  const press=async q=>{if(phone)await q.tap();else await q.click();await p.waitForTimeout(240);};
  const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);};
  const positionTerminal=async()=>{
    await p.evaluate(async q=>{const {placePlayer}=await import('/js/player.js');placePlayer(q.approach[0],q.approach[1],q.approach[2],q.yaw+Math.PI);},site);
    await p.sim(.12);
  };
  const openPractice=async()=>{
    await positionTerminal();await use();await dialog.waitFor();
    await p.waitForTimeout(240);
    const practiceTab=dialog.locator('header').getByRole('button',{name:/^Practice/});
    if(await practiceTab.isVisible())await press(practiceTab);
    await dialog.locator('.practice-list').waitFor({state:'visible'});
  };
  const lesson=id=>dialog.locator('[data-exercise="wayfarer-'+id+'"]');
  const start=async id=>{await press(lesson(id).getByRole('button',{name:'Start practice',exact:true}));};
  const finish=async id=>{
    await openPractice();p.ok(await lesson(id).getAttribute('data-status')==='complete',id+' native success witnessed in the physical archive');
  };
  const shop=async label=>{
    await p.evaluate(async label=>{
      const h=VB.G.handles.find(h=>h.label===label);
      if(!h)throw Error('Missing native counter: '+label);
      const {placePlayer}=await import('/js/player.js');placePlayer(h.pos.x,h.pos.y,h.pos.z,0);
    },label);await p.sim(.18);
    const prompt=await p.evaluate(async()=>{const {interaction}=await import('/js/player.js');return interaction()?.t;});
    p.ok(prompt===label,'existing real counter reachable: '+label);
    await use();await p.waitForSelector('.sheeted.shop');
    // Existing sheets ignore click events within the first 180 ms so the
    // opening tap cannot also buy or change tabs. Wait past that guard.
    await p.waitForTimeout(240);
  };
  const key=k=>press(p.locator('.sheeted [data-k="'+k+'"]').first());
  const gearKey=k=>press(p.locator('.char [data-k="'+k+'"]').first());
  // Only fixture state: no exercises, transactions, credits, completion or
  // equipment changes are injected after this point. Travel between existing
  // physical points is staged; all lesson actions are actual user inputs.
  const initial=await p.evaluate(async()=>{
    const R=await import('/js/rpg.js');VB.G.credits=10000;VB.G.cargo.scrap=8;
    const item=R.give('work_coat');return {uid:item.uid,credits:VB.G.credits,crafted:R.rpgState().stats.crafted||0};
  });
  if(!advancedOnly){
  await openPractice();
  p.ok(await dialog.locator('[data-exercise]').count()===10,'all ten bounded interactive practice tasks visible');
  if(!process.env.NO_SHOTS)await p.shot('wayfarer-practice-'+(phone?'phone':'desktop'));
  await start('waypoint');
  await dialog.getByRole('searchbox').fill('flight');await p.waitForTimeout(200);
  await press(dialog.getByRole('button',{name:'Set waypoint',exact:true}).first());
  await dialog.waitFor({state:'hidden'});
  p.ok(await p.evaluate(()=>!!VB.G.waypoint?.label),'ordinary archive waypoint set');
  await finish('waypoint');
  await start('equip');await dialog.waitFor({state:'hidden'});
  if(phone){await p.tap('[data-act="menu"]');await p.sim(.2);await p.waitForTimeout(220);await press(p.getByRole('button',{name:'Character and pack'}));}
  else {await p.keyboard.press('KeyI');await p.sim(.2);}
  await p.waitForSelector('.char');await p.waitForTimeout(240);await gearKey('tab-gear');await gearKey('item-'+initial.uid);
  p.ok(await p.evaluate(async uid=>(await import('/js/rpg.js')).rpgState().equipped.coat===uid,initial.uid),'actual Equipment UI equipped the owned item');
  await gearKey('close');
  await finish('equip');await start('loadout');await dialog.waitFor({state:'hidden'});
  if(phone){await p.tap('[data-act="menu"]');await p.sim(.2);await p.waitForTimeout(220);await press(p.getByRole('button',{name:'Character and pack'}));}
  else {await p.keyboard.press('KeyI');await p.sim(.2);}
  await p.waitForSelector('.char');await p.waitForTimeout(240);await gearKey('tab-gear');
  await p.getByRole('textbox',{name:'Loadout name'}).fill('Wayfarer exercise');
  await gearKey('save-loadout');
  p.ok(await p.evaluate(async uid=>(await import('/js/rpg.js')).rpgState().loadouts.some(q=>q.name==='Wayfarer exercise'&&q.equipped.coat===uid),initial.uid),'actual saved loadout contains fitted piece');
  await gearKey('close');await finish('loadout');await start('buy');await dialog.waitFor({state:'hidden'});
  await shop("Browse Odessa's parts stores");const getMoney=()=>p.evaluate(()=>VB.G.credits);
  await key('row-repair_kit');await key('do-buy');
  const bought=await getMoney();p.ok(bought<initial.credits,'merchant purchase spends ordinary credits');
  await key('close');await finish('buy');await start('sell');await dialog.waitFor({state:'hidden'});
  await shop("Browse Odessa's parts stores");await key('tab-sell');
  await p.waitForSelector('.sheeted [data-k="tab-sell"][aria-pressed="true"]');
  await key('row-repair_kit');await key('do-sell');
  const sold=await getMoney();p.ok(sold>bought&&sold<initial.credits,'merchant sale returns normal proceeds below purchase price');
  await key('close');await finish('sell');await start('craft');await dialog.waitFor({state:'hidden'});
  await shop("Work at Odessa's bench");await key('row-cord_grip');await key('do-craft');
  p.ok(await p.evaluate(async n=>{const R=await import('/js/rpg.js');return R.rpgState().stats.crafted===n+1&&VB.G.cargo.scrap===5;},initial.crafted),'existing bench consumes materials and crafts once');
  await key('close');await finish('craft');
  p.ok(await dialog.locator('[data-exercise][data-status="complete"]').count()===6,'all six lessons independently completed with actual native actions');
  // Reset an already-completed lesson, confirm no credit adjustment, cancel.
  const purse=await getMoney();await press(lesson('buy').getByRole('button',{name:'Practice again',exact:true}));
  await openPractice();p.ok(await lesson('buy').getAttribute('data-status')==='active','replay requires another real action');
  await press(lesson('buy').getByRole('button',{name:'Cancel practice',exact:true}));
  p.ok(await lesson('buy').getAttribute('data-status')==='ready'&&await getMoney()===purse,'cancel leaves economy unchanged');
  await press(dialog.getByRole('button',{name:'Close',exact:true}));
  }
  // Advanced fixture grants prerequisites only (earned-skill budget, owned
  // cosmetic and prior loadout when running this slice alone). The subsequent
  // four lesson completions still require actual ordinary UI actions.
  const before=await p.evaluate(async({uid,advancedOnly})=>{
    const R=await import('/js/rpg.js');
    if(advancedOnly){R.equip(uid);R.saveLoadout('Wayfarer exercise');}
    VB.G.flags.blade=1;R.grantBladeColor('azure');R.selectBladeColor('emerald');
    R.addXp(600,'fixture');return {points:R.rpgState().points,rank:R.rank('grip'),quality:R.itemQuality(R.rpgState().inventory.find(i=>i.uid===uid)),scrap:VB.G.cargo.scrap,credits:VB.G.credits};
  },{uid:initial.uid,advancedOnly});
  const openCharacter=async(tab='gear')=>{
    if(phone){await p.tap('[data-act="menu"]');await p.sim(.2);await p.waitForTimeout(220);await press(p.getByRole('button',{name:'Character and pack'}));}
    else{await p.keyboard.press('KeyI');await p.sim(.2);}
    await p.waitForSelector('.char');await p.waitForTimeout(240);await gearKey('tab-'+tab);
  };
  await openPractice();await start('skill');await dialog.waitFor({state:'hidden'});
  await openCharacter('skills');await gearKey('learn-grip');
  p.ok(await p.evaluate(async b=>{const R=await import('/js/rpg.js');return R.rank('grip')===b.rank+1&&R.rpgState().points===b.points-1;},before),'actual skill learns exactly one rank at one earned point');
  await gearKey('close');await finish('skill');await start('apply-loadout');await dialog.waitFor({state:'hidden'});
  // A no-op apply must not mark this lesson complete; actual changed
  // loadout restoration exercises the equipment authority.
  await openCharacter();await gearKey('apply-loadout-Wayfarer exercise');await gearKey('close');await openPractice();
  p.ok(await lesson('apply-loadout').getAttribute('data-status')==='active','unchanged loadout does not complete practice');
  await press(dialog.getByRole('button',{name:'Close',exact:true}));
  await openCharacter();await gearKey('off-coat');await gearKey('apply-loadout-Wayfarer exercise');
  p.ok(await p.evaluate(async uid=>(await import('/js/rpg.js')).rpgState().equipped.coat===uid,initial.uid),'native application restores displaced equipment');
  await gearKey('close');await finish('apply-loadout');await start('appearance');await dialog.waitFor({state:'hidden'});
  // Selecting the already-selected hue is not a visible change.
  await openCharacter();await gearKey('blade-color-emerald');await gearKey('close');await openPractice();
  p.ok(await lesson('appearance').getAttribute('data-status')==='active','same appearance does not complete practice');
  await press(dialog.getByRole('button',{name:'Close',exact:true}));
  await openCharacter();await gearKey('blade-color-azure');
  p.ok(await p.evaluate(async()=>(await import('/js/rpg.js')).currentBladeColor().id==='azure'),'actual owned hue selection changes cosmetic state');
  await gearKey('close');await finish('appearance');await start('upgrade');await dialog.waitFor({state:'hidden'});
  await shop("Work at Odessa's bench");await key('tab-equipment');
  await p.waitForSelector('.sheeted [data-k="tab-equipment"][aria-pressed="true"]');await key('row-equipment-'+initial.uid);await key('upgrade-equipment');
  p.ok(await p.evaluate(async({uid,b})=>{const R=await import('/js/rpg.js'),it=R.rpgState().inventory.find(i=>i.uid===uid);return R.itemQuality(it)!==b.quality&&VB.G.credits<b.credits&&VB.G.cargo.scrap<b.scrap;},{uid:initial.uid,b:before}),'actual equipment improve changes quality, spends real credits and scrap');
  await key('close');await finish('upgrade');
  for(const id of ['skill','apply-loadout','appearance','upgrade'])p.ok(await lesson(id).getAttribute('data-status')==='complete','advanced practice persisted in this session: '+id);
  if(!process.env.NO_SHOTS)await p.shot('wayfarer-advanced-practice-'+(phone?'phone':'desktop'));
  await press(dialog.getByRole('button',{name:'Close',exact:true}));
};
