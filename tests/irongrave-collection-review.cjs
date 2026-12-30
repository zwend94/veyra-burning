// Review-only exact candidate: start at existing public hall doorway.
// Ordinary walking, interaction, merchant UI and Continue thereafter.
const path=require('node:path');
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const imports=()=>p.evaluate(async()=>{window.R=await import('/js/rpg.js');window.C=await import('/js/commerce.js');});
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.credits=5000;VB.missions.start();await VB.spawnAt('irongrave','kharuun');const {height}=await import('/js/khland.js'),{placePlayer}=await import('/js/player.js');placePlayer(516,height(516,399),399,0);});
 await p.settleScene();await imports();
 const walk=async goal=>p.evaluate(async ([x,z])=>{
  let i=0;
  while(i++<1200&&VB.G.mode==='foot'){
   const dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,d=Math.hypot(dx,dz);
   if(d<.45){B.key('KeyW',false);VB.step(.05);return{ok:true,frames:i,pos:VB.P.pos.toArray(),prompt:B.prompt()};}
   const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);B.key('KeyW',Math.abs(e)<.4);VB.step(.05);
   if(i%30===0)await new Promise(r=>setTimeout(r));
  }B.key('KeyW',false);return{ok:false,frames:i,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 await p.shot('irongrave-door');const arrival=await walk([516,415]);p.ok(arrival.ok&&/Inspect public reclamation counter/.test(arrival.prompt),'ordinary entrance to native public service '+JSON.stringify(arrival));if(!arrival.ok)throw Error('hall inaccessible');
 await p.shot('irongrave-interior');await p.keyboard.press('KeyE');await run(.2);await wait(250);
 const option=p.locator('.talk .opts button').filter({hasText:'Browse the shared Irongrave supply register'});
 for(let i=0;i<8&&!(await option.isVisible());i++){if(await p.locator('.talk button.next').isVisible())await p.locator('.talk button.next').click();await wait(220);}
 await option.click();await p.waitForSelector('.sheeted.shop');p.ok(/Irongrave Supply/.test(await p.locator('.sheeted h2').innerText()),'shared existing merchant opens');
 const state=()=>p.evaluate(()=>{const e=C.listing('irongrave_supply').find(e=>e.id==='repair_kit');return{cr:VB.G.credits,qty:R.itemCount('repair_kit'),left:e.left,price:e.price};});
 const before=await state();await wait(240);await p.click('[data-k="row-repair_kit"]');await wait(220);const selected=await p.locator('[data-k="row-repair_kit"]').getAttribute('aria-pressed'),total=await p.locator('.shop .total').innerText(),quoted=await p.locator('[data-k="row-repair_kit"] em').innerText();p.ok(selected==='true'&&total.includes(String(before.price))&&quoted.includes(String(before.price))&&before.left>0,'native exact SKU selected before purchase '+JSON.stringify({selected,total,quoted,before}));if(selected!=='true'||!total.includes(String(before.price))||!quoted.includes(String(before.price))||before.left<=0)throw Error('exact SKU/quote not selected');await p.click('[data-k="do-buy"]');await wait(230);const after=await state();
 p.ok(after.qty===before.qty+1&&after.cr===before.cr-before.price&&after.left===before.left-1,'actual paid purchase '+JSON.stringify({before,after}));
 await p.shot('irongrave-commerce');await p.click('[data-k="close"]');await run(.2);
 const out=await walk([516,399]);p.ok(out.ok,'ordinary return through original door '+JSON.stringify(out));
 await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await wait(600);await imports();await run(.4);
 const restored=await state();p.ok(restored.cr===after.cr&&restored.qty===after.qty&&restored.left===after.left&&restored.price===after.price,'actual Continue preserves transaction '+JSON.stringify(restored));
 p.ok(!p.errs.length,'zero page errors');
},{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
