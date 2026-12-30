// Review-only actual ordinary residence gameplay on exact main. Start at
// registered Votive recovery; only purse and fixture inventory are seeded.
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const imports=()=>p.evaluate(async()=>{window.R=await import('/js/rpg.js');window.S=await import('/js/safehouse.js');});
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.credits=5000;VB.missions.start();await VB.spawnAt('chandra-votive','chandra');});await p.settleScene();await imports();
 const setup=await p.evaluate(()=>{const coat=R.give('work_coat');return{uid:coat?.uid,added:R.addItem('chit',7),already:VB.G.flags.chandra?.residence===true};});
 if(!setup.uid||setup.added!==7||setup.already)throw Error('fresh unowned fixture inventory not prepared: '+JSON.stringify(setup));
 const walk=async goal=>p.evaluate(async([x,z])=>{
  let i=0;
  while(i++<2000&&VB.G.mode==='foot'){
   const dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,d=Math.hypot(dx,dz);
   if(d<.45){B.key('KeyW',false);VB.step(.05);return{ok:true,frames:i,pos:VB.P.pos.toArray(),prompt:B.prompt()};}
   const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);B.key('KeyW',Math.abs(e)<.4);VB.step(.05);
   if(i%30===0)await new Promise(r=>setTimeout(r));
  }
  B.key('KeyW',false);return{ok:false,frames:i,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 const arrive=async(goal,label='')=>{const r=await walk(goal);p.ok(r.ok&&(!label||r.prompt.includes(label)),'ordinary route '+JSON.stringify(r));if(!r.ok||label&&!r.prompt.includes(label))throw Error('ordinary residence access failed');};
 const approach=async()=>{for(const pt of [[0,64],[52,64],[90,64],[110,64]])await arrive(pt);await arrive([110,45],'Visit Votive residence');};
 const use=async()=>{await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 const choose=async label=>{const row=p.locator('.talk .opts button').filter({hasText:label});for(let i=0;i<12&&!(await row.isVisible());i++){const next=p.locator('.talk .next');if(await next.isVisible()){await wait(220);await next.click();await run(.1);}await wait(200);}await row.waitFor({timeout:7000});await wait(240);p.ok((await row.innerText()).includes(label),'actual choice '+label);await row.click();await run(.15);await wait(260);};
 const hit=async b=>b.evaluate(e=>{const r=e.getBoundingClientRect(),at=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);return{rect:{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height},hit:at&&{tag:at.tagName,cls:at.className,key:at.dataset?.k},inTarget:!!at&&(at===e||e.contains(at)),ancestors:[e.parentElement,e.parentElement?.parentElement,e.closest('.side,.body'),e.closest('.sheet'),e.closest('.sheeted')].filter(Boolean).map(q=>{const r=q.getBoundingClientRect(),s=getComputedStyle(q);return{cls:q.className,top:r.top,bottom:r.bottom,height:r.height,scrollTop:q.scrollTop,scrollHeight:q.scrollHeight,clientHeight:q.clientHeight,overflow:s.overflowY,pointerEvents:s.pointerEvents,clipPath:s.clipPath}})}}); 
 const key=async k=>{const b=p.locator('[data-k="'+k+'"]');await b.waitFor({timeout:7000});await wait(240);p.ok(await b.isEnabled(),'actual enabled '+k);if(k==='g'+setup.uid){await p.shot('votive-residence-modal-before');console.log('gear before ordinary scroll',JSON.stringify(await hit(b)));}
  try{await b.click({timeout:2500});console.log('ordinary pointer '+k);}
  catch(err){
   console.log('pointer refused '+k,JSON.stringify(await hit(b)),String(err).slice(0,350));
   await p.shot('votive-residence-pointer-blocked-'+k);
   const box=await b.boundingBox();if(box){await p.mouse.move(Math.max(8,Math.min(952,box.x+box.width/2)),Math.max(8,Math.min(532,box.y+box.height/2)));await p.mouse.wheel(0,450);await wait(240);console.log('after ordinary wheel',JSON.stringify(await hit(b)));}
   try{await b.click({timeout:2500});console.log('ordinary pointer after scroll '+k);}
   catch(err2){p.ok(false,'ordinary pointer still blocked '+k);for(let i=0;i<90;i++){const current=await p.evaluate(()=>document.activeElement?.dataset?.k);if(current===k)break;await p.keyboard.press('Tab');}
    const current=await p.evaluate(()=>document.activeElement?.dataset?.k);p.ok(current===k,'ordinary keyboard reached '+current);if(current!==k)throw Error('keyboard did not reach '+k);console.log('keyboard focus geometry',JSON.stringify(await hit(b)));await p.keyboard.press('Enter');
   }
  }await wait(280);};
 const state=()=>p.evaluate(uid=>({credits:VB.G.credits,owned:VB.G.flags.chandra?.residence===true,pack:R.itemCount('chit'),stash:S.homes().bag.find(q=>q.id==='chit')?.n||0,packCoat:R.rpgState().inventory.some(g=>g.uid===uid),stashCoat:S.homes().gear.some(g=>g.uid===uid),coatPackCount:R.rpgState().inventory.filter(g=>g.id==='work_coat').length,coatStashCount:S.homes().gear.filter(g=>g.id==='work_coat').length,coat:S.homes().coat,ownedHomes:S.ownedResidenceDirectory().map(x=>x.id)}),setup.uid);
 await approach();await p.shot('votive-residence-door');
 const before=await state();await use();await choose('Buy apartment (900)');const bought=await state();p.ok(bought.owned&&bought.credits===before.credits-900&&bought.ownedHomes.filter(x=>x==='votive-apartment').length===1,'ordinary exact 900cr purchase '+JSON.stringify({before,bought}));await use();
 await choose('Open shared locker and wardrobe');await p.waitForSelector('[data-k="tab-stash"]');p.ok(await p.locator('[data-k="tab-wardrobe"]').count()===1&&await p.locator('[data-k="tab-travel"],[data-k="tab-room"]').count()===0,'legacy residence exposes only shared amenities');await key('g'+setup.uid);await key('Ichit');await key('tab-wardrobe');await key('c-dock');await p.shot('votive-residence-wardrobe');await key('close');await run(.2);
 const stored=await state();p.ok(stored.pack===0&&stored.stash===before.pack+before.stash&&stored.stashCoat&&!stored.packCoat&&stored.coat==='dock'&&stored.credits===bought.credits,'actual full non-medkit storage and appearance '+JSON.stringify(stored));
 await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await wait(650);await p.addScriptTag({path:require('node:path').join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B&&B.inp);await imports();await run(.4);
 const restored=await state();p.ok(JSON.stringify(restored)===JSON.stringify(stored),'actual Continue preserves full stash, ownership and wardrobe '+JSON.stringify(restored));
 await approach();await use();for(let i=0;i<8&&await p.locator('.talk .next').isVisible();i++){await wait(220);await p.locator('.talk .next').click();await run(.1);await wait(220);}
 p.ok(await p.locator('.talk .opts button').filter({hasText:'Buy apartment (900)'}).count()===0,'owned residence has no repeat purchase');await choose('Open shared locker and wardrobe');await p.waitForSelector('[data-k="tab-stash"]');await key('Tchit');
 const index=await p.evaluate(uid=>S.homes().gear.findIndex(g=>g.uid===uid),setup.uid);if(index<0)throw Error('saved gear missing');await key('G'+index);await p.shot('votive-residence-retrieved');await key('close');await run(.2);
 const after=await state();p.ok(after.credits===bought.credits&&after.pack===before.pack&&after.stash===before.stash&&after.coatPackCount===before.coatPackCount&&after.coatStashCount===before.coatStashCount&&!after.stashCoat&&after.coat==='dock'&&after.ownedHomes.filter(x=>x==='votive-apartment').length===1,'retrieval preserves inventory and no duplicate charge '+JSON.stringify(after));p.ok(!p.errs.length,'zero page errors');
},{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
