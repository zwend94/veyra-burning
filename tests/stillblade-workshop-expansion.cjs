// Actual physical Odessa counter, real desktop pointer/native touch, then
// staged open-arena strikes using the newly crafted frames. Prior chapter and
// level/resources are explicit fixtures; no craft/equip/upgrade/save shortcut.
const assert=require('node:assert/strict'),phone=process.argv[2]==='phone',singles=process.argv.includes('singles');
const choices=singles?['lantern','horizon']:['countercurrent','twinwake'],designs=choices.map(c=>'workshop_'+c+'_t4'),componentTier=singles?3:2;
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
 for(const recipe of ['form_'+designs[0],'form_'+designs[1],'tune_blade_workshop_crystal_t'+componentTier,'tune_blade_workshop_hilt_t'+componentTier,'tone_azure']){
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
 await openGear();
 const guardStats=()=>p.evaluate(()=>({window:R.stat('deflectWindow',.25),contribution:['blade','grip'].reduce((n,k)=>n+(R.equippedItem(k)?.fx.deflectWindow||0),0)}));
 const beforeGuard=await guardStats();await gearKey('item-'+crystal);await gearKey('item-'+hilt);
 assert.equal(await p.evaluate(()=>R.equippedItem('blade')?.id),'blade_workshop_crystal_t'+componentTier);assert.equal(await p.evaluate(()=>R.equippedItem('grip')?.id),'blade_workshop_hilt_t'+componentTier);
 const afterGuard=await guardStats();if(singles){assert.ok(afterGuard.contribution>beforeGuard.contribution);assert.ok(Math.abs(afterGuard.window-beforeGuard.window-afterGuard.contribution+beforeGuard.contribution)<1e-8);}
 await choose(choices[0],designs[0]);await p.shot('stillblade-workshop-'+(singles?'short':'staff')+'-'+tag);await gearKey('close');
 const prepareArena=async()=>{
   await p.evaluate(async singles=>{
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
     window.hitFixtures=[make(1.5),make(-1.5),...(singles?[make(2.7)]:[])];window.pinStep=s=>{for(let i=0;i<Math.round(s*60);i++){for(const {e,at} of hitFixtures){e.b.p.copy(at);e.b.v.set(0,0,0);e.pos.set(at.x,at.y+1.1,at.z);e.cd=999;}VB.step(1/60);}};
   },singles);
   if(phone){for(let i=0;i<7&&await p.evaluate(()=>VB.P.weapon)!==3;i++){await p.tap('[data-act="missile"]');await p.sim(.18);}}
   else await p.keyboard.press('Digit4');
   await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen()&&!VB.G.safe);await p.evaluate(()=>pinStep(.55));assert.equal(await p.evaluate(()=>VB.P.weapon),3);
 };
 const strike=async id=>{
   await prepareArena();
   if(phone)await p.tap('[data-act="fire"]');
   else{ // Ctrl is the existing desktop fire binding; the initial mouse click after an overlay may only reacquire pointer lock.
     await p.keyboard.down('ControlLeft');await p.evaluate(()=>pinStep(.08));await p.keyboard.up('ControlLeft');}
   const timing=singles?await p.evaluate(async()=>{
     const {swingPose}=await import('/js/melee.js');let first=-1,last=-1,kind=null;
     for(let i=0;i<75;i++){pinStep(1/60);const pose=swingPose();if(pose){if(first<0){first=i;kind=pose.kind;}last=i;}else if(first>=0)break;}
     return {first,last,frames:last-first+1,kind};
   }):(await p.evaluate(s=>pinStep(s),phone ? .95 : .9),null);
   const w=await p.evaluate(()=>({id:R.currentBladeForm().id,form:VB.P.rig.userData.bladeForm,drawn:VB.P.bladeK,extra:!!VB.P.rig.userData.j.bladeOff,front:1000-hitFixtures[0].e.hull,rear:1000-hitFixtures[1].e.hull,far:hitFixtures[2]?1000-hitFixtures[2].e.hull:null,practice:R.bladeMastery(),hue:R.currentBladeColor().id,actualLength:VB.P.rig.userData.j.blade?.userData.len,profile:{...R.currentBladeForm().profile}}));
   if(singles){assert.equal(timing.kind,0);assert.ok(timing.first>=0&&timing.frames>4);w.timing=timing;}
   assert.equal(w.id,id);assert.ok(w.drawn>.9&&w.front>0&&w.practice>=1,JSON.stringify(w));assert.equal(w.hue,'azure');
   await p.shot('stillblade-workshop-'+id+'-'+tag);return w;
 };
 // A controlled incoming ordinary game bolt traverses the real collision and
 // guard resolver. Input is the actual Aim button/key; no direct guard/hit call.
 const guard=async()=>{
   await p.evaluate(()=>pinStep(.65));
   const cdp=phone?await p.context().newCDPSession(p):null;
   if(phone){
     const box=await p.locator('[data-act="aim"]').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
     assert.equal(await p.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest('[data-act="aim"]'),{x,y}),true);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:41}]});
   }else await p.keyboard.down('KeyU');
   const witness=await p.evaluate(async()=>{
     const {G,P}=VB,{FORM_BY_ID}=await import('/js/stillblade-forms.js'),{bolt,clearBolts}=await import('/js/fx.js');
     pinStep(1/60);if(!P.blocking)throw Error('ordinary block did not raise');
     const guardStart=G.time,base=R.stat('deflectWindow',.25),short=base*FORM_BY_ID.workshop_lantern_t4.profile.deflect,long=base*FORM_BY_ID.workshop_horizon_t4.profile.deflect;
     const impactFrames=Math.floor(long*60)+1; if(!(impactFrames/60>long&&impactFrames/60<short))throw Error('fixture cannot separate real guard windows');
     pinStep((impactFrames-1)/60);clearBolts();
     const owner=hitFixtures[0].e,dir=owner.pos.clone().sub(P.pos);dir.y=0;dir.normalize();
     const from=P.pos.clone().addScaledVector(dir,1.25),hp=P.hp,focus=P.focus;
     const shot=bolt(from,dir.clone().negate(),75,{dmg:5,own:owner,fac:owner.faction,col:0xa56bff,w:.07,len:1.1,life:1.4});
     pinStep(1/60);
     return {form:R.currentBladeForm().id,short,long,impact:impactFrames/60,actualElapsed:G.time-guardStart,turned:shot.own===P,stopped:!shot.on&&shot.own===owner,hp,hpAfter:P.hp,focus,focusAfter:P.focus,raising:P.blocking};
   });
   if(phone)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up('KeyU');
   await p.evaluate(()=>pinStep(.3));assert.equal(await p.evaluate(()=>VB.P.blocking),false);
   assert.ok(witness.raising&&witness.hp===witness.hpAfter&&(witness.turned||witness.stopped),JSON.stringify(witness));
   return witness;
 };
 const staff=await strike(designs[0]);
 let g1=null,g2=null;
 if(singles){
   assert.ok(staff.front>0&&staff.far===0&&staff.rear===0&&!staff.extra,JSON.stringify(staff));
   g1=await guard();assert.ok(g1.turned&&!g1.stopped,JSON.stringify(g1));
 }else assert.ok(staff.rear>0&&!staff.extra);
 await p.evaluate(()=>VB.G.api.removeEnts(VB.G.ents.filter(e=>e.kind==='troop')));
 await openGear();await choose(choices[1],designs[1]);await gearKey('close');
 const dual=await strike(designs[1]);
 if(singles){
   assert.ok(dual.front>staff.front&&dual.far>0&&dual.rear===0&&!dual.extra,JSON.stringify({staff,dual}));
   assert.ok(dual.timing.frames>staff.timing.frames&&dual.actualLength>staff.actualLength,JSON.stringify({staff,dual}));
   g2=await guard();assert.ok(g2.stopped&&!g2.turned,JSON.stringify(g2));
 }else assert.ok(dual.extra&&dual.rear===0);
 await p.evaluate(()=>VB.G.api.removeEnts(VB.G.ents.filter(e=>e.kind==='troop')));
 await p.evaluate(()=>VB.G.api.save());await p.reload({waitUntil:'commit'});
 await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 const next=p.getByRole('button',{name:'Continue',exact:true});await next.waitFor();await p.waitForTimeout(240);await press(next);await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:20000});await p.settleScene();
 const restored=await p.evaluate(async()=>{const R=await import('/js/rpg.js');return {form:R.currentBladeForm().id,hue:R.currentBladeColor().id,crystal:R.equippedItem('blade')?.uid,hilt:R.equippedItem('grip')?.uid};});
 assert.deepEqual(restored,{form:designs[1],hue:'azure',crystal,hilt});
 console.log(JSON.stringify({receipts,staff,dual,restored,beforeGuard,afterGuard,g1,g2,actualInputs:tag,singles}));
},phone?{touch:true,tap:true,w:844,h:390}:{w:960,h:540}).catch(e=>{console.error(e);process.exit(1);});
