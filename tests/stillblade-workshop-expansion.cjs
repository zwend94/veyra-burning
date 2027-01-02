// Actual physical Odessa counter, real desktop pointer/native touch, then
// staged open-arena strikes using the newly crafted frames. Prior chapter and
// level/resources are explicit fixtures; no craft/equip/upgrade/save shortcut.
const assert=require('node:assert/strict'),phone=process.argv[2]==='phone';
require('./lib.cjs').run(async p=>{
 const tag=phone?'phone':'desktop',press=async q=>{await (phone?q.tap():q.click());await p.waitForTimeout(240);};
 const shopKey=k=>press(p.locator('.sheeted.shop [data-k="'+k+'"]').first());
 const gearKey=k=>press(p.locator('.char [data-k="'+k+'"]').first());
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);};
 await p.evaluate(async()=>{
   window.R=await import('/js/rpg.js');const {G}=VB;
   G.flags.blade=G.flags.hush=G.flags.met_blade=G.flags.met_hush=1;R.addXp(R.xpFor(20),'fixture');
   G.credits=100000;G.cargo={scrap:80,ore:80,lumen:80};await VB.spawnAt('halden','city');
 });
 await p.settleScene();
 const bench=async()=>{
   await p.evaluate(async()=>{
     const h=VB.G.handles.find(h=>h.label==="Work at Odessa's bench");if(!h)throw Error("Physical Odessa bench unavailable");
     const {placePlayer}=await import('/js/player.js');placePlayer(h.pos.x,h.pos.y,h.pos.z,0);
   });await p.sim(.18);
   assert.equal(await p.evaluate(async()=>((await import('/js/player.js')).interaction()?.t)),"Work at Odessa's bench");
   await use();await p.waitForSelector('.sheeted.shop');await p.waitForTimeout(250);
 };
 await bench();
 const receipts=[];
 for(const recipe of ['form_workshop_countercurrent_t4','form_workshop_twinwake_t4','tune_blade_workshop_crystal_t2','tune_blade_workshop_hilt_t2','tone_azure']){
   const quote=await p.evaluate(id=>({cost:R.craftCost(id,R.vendorMul('odessa')),wallet:VB.G.credits,needs:R.RECIPES[id].needs,cargo:{...VB.G.cargo},item:R.RECIPES[id].gives.item}),recipe);
   await shopKey('row-'+recipe);await shopKey('do-craft');
   const after=await p.evaluate(id=>({wallet:VB.G.credits,cargo:{...VB.G.cargo},uid:R.rpgState().inventory.find(i=>i.id===R.RECIPES[id].gives.item)?.uid,owned:R.currentBladeColor().id}),recipe);
   assert.equal(after.wallet,quote.wallet-quote.cost);
   for(const [k,n] of Object.entries(quote.needs))assert.equal(after.cargo[k]||0,(quote.cargo[k]||0)-n);
   assert.ok(quote.item?Number.isInteger(after.uid):after.owned==='azure');
   receipts.push({recipe,uid:after.uid,cost:quote.cost});
 }
 const crystal=receipts[2].uid,hilt=receipts[3].uid;
 await shopKey('tab-equipment');
 for(const uid of [crystal,hilt]){
   const before=await p.evaluate(uid=>({quote:R.equipmentQuote(uid,'upgrade'),credits:VB.G.credits,scrap:VB.G.cargo.scrap,fx:{...R.rpgState().inventory.find(i=>i.uid===uid).fx}}),uid);
   assert.ok(before.quote.ok);await shopKey('row-equipment-'+uid);await shopKey('upgrade-equipment');
   const after=await p.evaluate(uid=>({credits:VB.G.credits,scrap:VB.G.cargo.scrap,quality:R.itemQuality(R.rpgState().inventory.find(i=>i.uid===uid)),fx:R.rpgState().inventory.find(i=>i.uid===uid).fx}),uid);
   assert.equal(after.quality,before.quote.quality);assert.equal(after.credits,before.credits-before.quote.cost);assert.equal(after.scrap,before.scrap-before.quote.scrap);assert.notDeepEqual(after.fx,before.fx);
 }
 await p.shot('stillblade-workshop-bench-'+tag);await shopKey('close');
 const openGear=async()=>{
   if(phone){await p.tap('[data-act="menu"]');await p.sim(.2);await p.waitForTimeout(240);await press(p.getByRole('button',{name:'Character and pack'}));}
   else{await p.keyboard.press('KeyI');await p.sim(.2);}
   await p.waitForSelector('.char');await p.waitForTimeout(240);await gearKey('tab-gear');
 };
 const choose=async (archetype,id)=>{
   const group=p.locator('.char details[data-blade-archetype="'+archetype+'"]');
   await group.waitFor();if(await group.getAttribute('open')===null)await press(group.locator('summary'));
   await gearKey('blade-design-'+id);
   assert.equal(await p.evaluate(()=>R.currentBladeForm().id),id);
 };
 await openGear();await gearKey('item-'+crystal);await gearKey('item-'+hilt);
 assert.equal(await p.evaluate(()=>R.equippedItem('blade')?.id),'blade_workshop_crystal_t2');assert.equal(await p.evaluate(()=>R.equippedItem('grip')?.id),'blade_workshop_hilt_t2');
 await choose('countercurrent','workshop_countercurrent_t4');await p.shot('stillblade-workshop-staff-'+tag);await gearKey('close');
 const prepareArena=async()=>{
   await p.evaluate(async()=>{
     const {G,P}=VB,{groundAt,lineClear}=await import('/js/world.js'),{placePlayer}=await import('/js/player.js');
     VB.G.safe=false;G.api.removeEnts(G.ents.filter(e=>e.kind==='troop'));(await import('/js/fx.js')).clearBolts();G.api.clearHeat();
     const V=P.pos.constructor;let spot;
     for(const n of G.places.find(q=>q.id==='halden').nodes){
       for(let k=0;k<24&&!spot;k++){const yaw=k/24*2*Math.PI,x=Math.sin(yaw),z=Math.cos(yaw);const has=d=>Math.abs(groundAt(n[0]+x*d,n[1]+1,n[2]+z*d)-n[1])<.3&&lineClear(new V(n[0],n[1]+1,n[2]),new V(n[0]+x*d,n[1]+1,n[2]+z*d));if([-3,-2,-1,1,2,3,4].every(has))spot={n,x,z,yaw};}
       if(spot)break;
     }
     if(!spot)throw Error('No existing open Halden test space');
     placePlayer(spot.n[0],spot.n[1]+.05,spot.n[2],spot.yaw+Math.PI);P.camYaw=spot.yaw+Math.PI;P.yaw=spot.yaw;
     const make=d=>{
       const e=G.api.spawnTroops('trooper','dominion',[{x:spot.n[0]+spot.x*d,y:spot.n[1],z:spot.n[2]+spot.z*d}],{alert:true})[0];
       e.angry=true;e.hull=e.hullMax=1000;e.cd=999;return {e,at:e.b.p.clone()};
     };
     window.hitFixtures=[make(1.5),make(-1.5)];window.pinStep=s=>{for(let i=0;i<Math.round(s*60);i++){for(const {e,at} of hitFixtures){e.b.p.copy(at);e.b.v.set(0,0,0);e.pos.set(at.x,at.y+1.1,at.z);e.cd=999;}VB.step(1/60);}};
   });
   if(phone){for(let i=0;i<7&&await p.evaluate(()=>VB.P.weapon)!==3;i++){await p.tap('[data-act="missile"]');await p.sim(.18);}}
   else await p.keyboard.press('Digit4');
   await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen()&&!VB.G.safe);await p.evaluate(()=>pinStep(.55));assert.equal(await p.evaluate(()=>VB.P.weapon),3);
 };
 const strike=async id=>{
   await prepareArena();
   if(phone){await p.tap('[data-act="fire"]');await p.evaluate(()=>pinStep(.95));}
   else{ // Ctrl is the existing desktop fire binding; the initial mouse click after an overlay may only reacquire pointer lock.
     await p.keyboard.down('ControlLeft');await p.evaluate(()=>pinStep(.08));await p.keyboard.up('ControlLeft');await p.evaluate(()=>pinStep(.9));}
   const w=await p.evaluate(()=>({id:R.currentBladeForm().id,form:VB.P.rig.userData.bladeForm,drawn:VB.P.bladeK,extra:!!VB.P.rig.userData.j.bladeOff,front:1000-hitFixtures[0].e.hull,rear:1000-hitFixtures[1].e.hull,practice:R.bladeMastery(),hue:R.currentBladeColor().id}));
   assert.equal(w.id,id);assert.ok(w.drawn>.9&&w.front>0&&w.practice>=1,JSON.stringify(w));assert.equal(w.hue,'azure');
   await p.shot('stillblade-workshop-'+id+'-'+tag);return w;
 };
 const staff=await strike('workshop_countercurrent_t4');assert.ok(staff.rear>0&&!staff.extra);
 await p.evaluate(()=>VB.G.api.removeEnts(VB.G.ents.filter(e=>e.kind==='troop')));
 await openGear();await choose('twinwake','workshop_twinwake_t4');await gearKey('close');
 const dual=await strike('workshop_twinwake_t4');assert.ok(dual.extra&&dual.rear===0);
 await p.evaluate(()=>VB.G.api.removeEnts(VB.G.ents.filter(e=>e.kind==='troop')));
 await p.evaluate(()=>VB.G.api.save());await p.reload({waitUntil:'commit'});
 await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 const next=p.getByRole('button',{name:'Continue',exact:true});await next.waitFor();await p.waitForTimeout(240);await press(next);await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:20000});await p.settleScene();
 const restored=await p.evaluate(async()=>{const R=await import('/js/rpg.js');return {form:R.currentBladeForm().id,hue:R.currentBladeColor().id,crystal:R.equippedItem('blade')?.uid,hilt:R.equippedItem('grip')?.uid};});
 assert.deepEqual(restored,{form:'workshop_twinwake_t4',hue:'azure',crystal,hilt});
 console.log(JSON.stringify({receipts,staff,dual,restored,actualInputs:tag}));
},phone?{touch:true,tap:true,w:844,h:390}:{w:960,h:540}).catch(e=>{console.error(e);process.exit(1);});
