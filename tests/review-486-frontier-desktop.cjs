// Review-only ordinary shelter input after a declared exterior start.
const assert=require('node:assert/strict'),path=require('node:path');
const phone=process.argv.includes('phone'),device=phone?'phone':'desktop',id=phone?'redscar':'glass',
 label=phone?'Read the canyon wash notice':'Inspect the salvage sorting register',
 name=phone?'Redscar Canyon':'Glass Expanse',mid=id+'_supply',start=phone?[1159,-192]:[487,-387],target=phone?[1159,-210]:[487,-366];
const {open}=require('./lib.cjs');
(async()=>{
 const [b,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone});
 try{
  const wait=(n=250)=>p.waitForTimeout(n);
  const visibleClick=async loc=>{
   await loc.waitFor({state:'visible',timeout:8000});await loc.scrollIntoViewIfNeeded();await wait();
   const hit=await loc.evaluate(el=>{const q=el.getBoundingClientRect(),x=q.x+q.width/2,y=q.y+q.height/2;return el.contains(document.elementFromPoint(x,y))?{x,y}:null;});
   assert.ok(hit,'visible intended raw input target');
   if(phone)await p.touchscreen.tap(hit.x,hit.y);else await p.mouse.click(hit.x,hit.y);
   await p.sim(.2);await wait();
  };
  const boot=()=>p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  const cont=async()=>{await visibleClick(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForFunction(()=>VB.G.mode==='foot'&&VB.G.zone==='kharuun'&&!VB.ui.isOpen(),null,{polling:50,timeout:20000});await p.settleScene();};
  await p.evaluate(async id=>{
   const {stow}=await import('/js/saves.js');const save=stow({v:2,story:1,ship:'kestrel',last:id,lastZone:'kharuun',owned:['kestrel'],flags:{flown:1,kharuun:{step:0}},credits:2000});
   localStorage.clear();localStorage.setItem('veyra-burning-2-slot1',JSON.stringify(save));
  },id);
  await p.reload();await boot();await cont();
  assert.equal(await p.evaluate(()=>VB.G.last),id);
  await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  // Only the starting pose is set, at the original exterior entrance (not inside).
  await p.evaluate(async start=>{const {placePlayer}=await import('/js/player.js'),{height}=await import('/js/khland.js');placePlayer(start[0],height(...start),start[1],0);},start);await p.sim(.35);
  const walk=async q=>{
   const out=await p.evaluate(async q=>{
    const from=VB.P.pos.toArray();let i=0,dist=0;
    try{while(i++<900&&VB.P.alive&&VB.G.mode==='foot'&&!VB.ui.isOpen()){
     const dx=q[0]-VB.P.pos.x,dz=q[1]-VB.P.pos.z,d=Math.hypot(dx,dz);if(d<.55){B.key('KeyW',false);VB.step(.05);return {ok:true,from,to:VB.P.pos.toArray(),d:Math.hypot(VB.P.pos.x-from[0],VB.P.pos.z-from[2]),used:B.used,blocked:B.blocked};}
     const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);B.key('KeyW',Math.abs(e)<.4);VB.step(.05);if(i%30===0)await new Promise(r=>setTimeout(r,0));
    }return {ok:false,from,to:VB.P.pos.toArray(),i,mode:VB.G.mode,prompt:B.prompt(),used:B.used,blocked:B.blocked};}
    finally{B.key('KeyW',false);}
   },q);console.log('ordinary movement',JSON.stringify(out));assert.ok(out.ok);assert.ok(out.d>=13);if(phone)assert.ok(out.used?.stick&&!Object.values(out.blocked||{}).some(Boolean));
  };
  await p.shot('frontier-'+device+'-exterior');await walk(target);
  const prompt=await p.evaluate(()=>B.prompt());assert.ok(prompt.includes(label),prompt);
  if(phone)await visibleClick(p.locator('[data-act="act"]'));else{await p.keyboard.press('KeyE');await p.sim(.2);await wait();}
  const next=p.locator('.talk .next'),option=p.locator('.talk .opts button').filter({hasText:'Browse the shared '+name+' supply register'});
  for(let i=0;i<12&&!(await option.isVisible());i++){if(await next.isVisible())await visibleClick(next);else await wait();}
  await visibleClick(option);await p.waitForSelector('.sheeted.shop');
  await p.waitForFunction(()=>document.pointerLockElement===null,null,{polling:50,timeout:3000});
  await p.evaluate(()=>{window.reviewClicks=[];document.addEventListener('click',e=>reviewClicks.push({key:e.target.dataset?.k||e.target.closest?.('[data-k]')?.dataset.k||null,tag:e.target.tagName,trusted:e.isTrusted}),true);});
  assert.ok((await p.locator('.sheeted h2').innerText()).includes(name+' Supply'));
  const read=()=>p.evaluate(async mid=>{const C=await import('/js/commerce.js'),R=await import('/js/rpg.js');const l=C.listing(mid).find(e=>e.id==='steam_bun'),o=C.offers(mid).find(e=>e.id==='steam_bun'&&e.ref.item==='steam_bun');return {credits:VB.G.credits,n:R.itemCount('steam_bun'),stock:l.left,buy:l.price,sell:o?.price??null,record:VB.G.flags.merch?.[mid],last:VB.G.last,zone:VB.G.zone};},mid);
  const key=k=>visibleClick(p.locator('[data-k="'+k+'"]'));
  const pre=await read();await key('row-steam_bun');await key('do-buy');const bought=await read();
  const captures=await p.evaluate(()=>({pointer:document.pointerLockElement?.id||null,clicks:reviewClicks}));
  console.log('actual desktop modal pointer proof',JSON.stringify(captures));assert.equal(captures.pointer,null);assert.ok(captures.clicks.some(e=>e.key==='do-buy'&&e.trusted),'trusted Buy event reached its intended button');
  assert.equal(bought.credits,pre.credits-pre.buy);assert.equal(bought.n,pre.n+1);assert.equal(bought.stock,pre.stock-1);
  await key('tab-sell');await key('row-steam_bun');await key('do-sell');const sold=await read();const saleEvents=await p.evaluate(()=>reviewClicks);console.log('actual sale button events',JSON.stringify(saleEvents));assert.ok(saleEvents.some(e=>e.key==='do-sell'&&e.trusted),'trusted Sell event reached its intended button');
  assert.equal(sold.credits,bought.credits+bought.sell);assert.equal(sold.n,pre.n);assert.equal(sold.stock,bought.stock);
  console.log('actual shared merchant receipt',JSON.stringify({pre,bought,sold}));await p.shot('frontier-'+device+'-receipt');
  await key('close');await p.sim(.25);await walk(start);await p.shot('frontier-'+device+'-return');
  await p.reload();await boot();await cont();const restored=await read();
  assert.equal(restored.credits,sold.credits);assert.equal(restored.n,sold.n);assert.equal(restored.stock,sold.stock);assert.deepEqual(restored.record,sold.record);assert.equal(restored.last,id);assert.equal(restored.zone,'kharuun');
  console.log('actual Continue',JSON.stringify(restored));assert.deepEqual(p.errs,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
