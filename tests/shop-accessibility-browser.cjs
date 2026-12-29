// Browser acceptance of a native signed shop via ordinary walk, conversation,
// real shop purchase/sale and Continue. Setup spawns immediately outside the
// authored doorway; no teleportation or direct transaction calls afterward.
const path=require('node:path'),touch=process.argv[2]==='phone',tag='shop-accessibility-'+(touch?'phone':'desktop');
require('./lib.cjs').run(async p=>{
  const pilot=async()=>{
    if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.evaluate(async()=>{window.H=await import('/js/shop-accessibility.js');window.R=await import('/js/rpg.js');window.C=await import('/js/commerce.js');});
  };
  await p.evaluate(async()=>{
    VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=1500;VB.spawnAt('glass');
    const {hallShopCoverage}=await import('/js/shop-accessibility.js'),{placePlayer}=await import('/js/player.js');
    const row=hallShopCoverage().find(r=>r.id==='s_silk_spice');if(!row)throw Error('Silk and Spice unavailable');
    placePlayer(row.door.x,row.door.y,row.door.z,0);
  });
  await pilot();await p.sim(.5);
  const walk=async target=>{
    const result=await p.evaluate(async target=>{
      let i=0;
      while(i++<1600&&VB.G.mode==='foot'){
        const dx=target.x-VB.P.pos.x,dz=target.z-VB.P.pos.z,d=Math.hypot(dx,dz);
        if(d<.45){B.key('KeyW',false);return {reached:true,d};}
        const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);
        B.key('KeyW',Math.abs(e)<.4);VB.step(.05);
        if(i%30===0)await new Promise(r=>setTimeout(r));
      }
      B.key('KeyW',false);return {reached:false,pos:VB.P.pos.toArray()};
    },target);
    p.ok(result.reached,'actual ordinary walk '+JSON.stringify(result));if(!result.reached)throw Error('shop waypoint inaccessible');
  };
  const row=await p.evaluate(()=>{const {door,front}=H.hallShopCoverage().find(r=>r.id==='s_silk_spice');return {door:{x:door.x,y:door.y,z:door.z},front:{x:front.x,y:front.y,z:front.z}};});
  await p.shot(tag+'-entrance');
  await walk(row.front);p.ok(/Talk to Sela Renn/.test(await p.evaluate(()=>B.prompt())),'native merchant interaction prompt');
  await p.shot(tag+'-interior');
  if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');
  await p.sim(.2);await p.waitForTimeout(250);
  const press=async sel=>{if(touch)await p.tap(sel);else await p.click(sel);await p.waitForTimeout(140);};
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Browse wares")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  await press('.talk .opts button:has-text("Browse wares")');
  await p.waitForTimeout(350);
  p.ok(/Silk and Spice/.test(await p.locator('.sheeted h2').innerText()),'native merchant shop opens');
  const state=()=>p.evaluate(()=>({cr:VB.G.credits,qty:R.itemCount('sunfruit'),left:C.listing('s_silk_spice').find(e=>e.id==='sunfruit').left,merch:VB.G.flags.merch?.s_silk_spice}));
  const key=k=>press('[data-k="'+k+'"]');
  const before=await state();await key('row-sunfruit');await key('do-buy');const bought=await state();
  p.ok(bought.qty===before.qty+1&&bought.cr<before.cr&&bought.left===before.left-1,'actual shop purchase and stock decrement');
  await key('tab-sell');await key('row-sunfruit');await key('do-sell');const sold=await state();
  p.ok(sold.qty===before.qty&&sold.cr>bought.cr&&sold.left===bought.left,'actual sale and persistent stock');
  await p.shot(tag+'-commerce');await key('close');await p.sim(.2);await walk(row.door);
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));p.ok(r.used.stick>0&&!Object.values(r.blocked).some(Boolean),'touch movement actually used ordinary controls '+JSON.stringify(r));}
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  const restored=await state();p.ok(restored.cr===sold.cr&&restored.qty===sold.qty&&restored.left===sold.left&&JSON.stringify(restored.merch)===JSON.stringify(sold.merch),'Continue preserves actual purchase/sale records, stock and credits');
},touch?{w:400,h:860,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exitCode=1;});
