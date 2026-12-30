// Review-only candidate purchase diagnostic, not a second rendered comparison.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {open}=require('./lib.cjs');const phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
(async()=>{
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,tap:phone});const out=path.join(__dirname,'shots','chart-purchase-'+tag);
 const evidence={source:process.env.CHART_REVIEW_SOURCE,tag};
 const record=()=>fs.writeFileSync(out+'.json',JSON.stringify(evidence,null,2));
 const state=()=>p.evaluate(async()=>{
  const R=await import('/js/rpg.js'),C=await import('/js/commerce.js'),G=VB.G,q=C.listing('chart-assembly-supply').find(x=>x.id==='repair_kit');
  const got=G.flags.merch?.['chart-assembly-supply']?.got?.[q.key]??0;
  const button=document.querySelector('.sheeted.shop [data-k="do-buy"]'),row=document.querySelector('.sheeted.shop [data-k="row-repair_kit"]');
  const saved=Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k))).map(s=>({credits:s.credits,got:s.flags?.merch?.['chart-assembly-supply']?.got?.[q.key]??0,items:[...(s.rpgx?.rpg?.bag||[]),...(s.flags?.ext?.bag||[])].filter(x=>x.id==='repair_kit').reduce((n,x)=>n+x.n,0)}));
  return {credits:G.credits,items:R.itemCount('repair_kit'),quote:{key:q.key,name:q.name,price:q.price,left:q.left,max:q.max,ok:q.ok,why:q.why},got,pack:R.packRoom(),selected:row?.getAttribute('aria-pressed'),disabled:button?.getAttribute('aria-disabled'),quantity:document.querySelector('.sheeted.shop .qty b')?.textContent??'1',message:document.querySelector('.sheeted.shop .msg')?.textContent,saved,used:B.used};
 });
 try{
  await p.startHalden();await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp);
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.ship='kestrel';VB.G.credits=2000;await VB.spawnAt('chart-assembly','elyndra-orbit');});
  await p.settleScene();
  await p.evaluate(async()=>{const pl=VB.G.places.find(q=>q.id==='chart-assembly'&&q.zone===VB.G.zone),{placePlayer}=await import('/js/player.js');placePlayer(pl.pos.x-8,pl.y,pl.pos.z+24,Math.PI);B.sim(.5);});
  evidence.approach=await p.evaluate(async()=>{const {G,P}=VB,h=G.handles.find(h=>h.zone===G.zone&&h.label==='Browse Chart Assembly Supply'),pilot=await PILOT;const ok=await pilot.walk(()=>h.pos,()=>/Browse Chart Assembly Supply/.test(B.prompt()),30);pilot.free();return{ok,prompt:B.prompt(),distance:P.pos.distanceTo(h.pos),alive:P.alive,used:B.used};});
  console.log('approach',JSON.stringify(evidence.approach));assert.ok(evidence.approach.ok&&evidence.approach.alive);
  await p.evaluate(()=>{B.tap('KeyE');B.sim(.2)});await p.waitForFunction(()=>[...document.querySelectorAll('.sheeted h2')].some(e=>e.offsetParent&&e.textContent.trim()==='Chart Assembly Supply'),null,{timeout:10000});
  evidence.open=await state();console.log('open',JSON.stringify(evidence.open));record();
  const tap=async locator=>{await (phone?locator.tap():locator.click());await p.waitForTimeout(200);};
  await tap(p.locator('.sheeted.shop [data-k="row-repair_kit"]'));
  evidence.before=await state();console.log('selected',JSON.stringify(evidence.before));record();
  const prior=evidence.before;assert.ok(prior.quote.ok&&prior.quote.left>0&&prior.quote.max>=1&&prior.selected==='true'&&prior.disabled==='false'&&prior.quantity==='1','expected registered eligible one-item quote before ordinary purchase');
  await tap(p.locator('.sheeted.shop [data-k="do-buy"]'));
  evidence.afterImmediate=await state();console.log('after immediate',JSON.stringify(evidence.afterImmediate));record();
  await p.waitForFunction(async before=>{const R=await import('/js/rpg.js'),G=VB.G;return G.credits===before.credits-before.quote.price&&R.itemCount('repair_kit')===before.items+1&&G.flags.merch?.['chart-assembly-supply']?.got?.repair_kit===before.got+1;},prior,{timeout:6000});
  evidence.after=await state();console.log('after settled',JSON.stringify(evidence.after));record();
  assert.equal(evidence.after.quote.left,prior.quote.left-1);
  assert.ok(evidence.after.saved.some(s=>s.credits===prior.credits-prior.quote.price&&s.got===prior.got+1&&s.items===prior.items+1),'ordinary purchase persisted in actual Format-2 local save');
  if(phone)assert.ok(evidence.after.used?.stick&&evidence.after.used?.act,'touch movement/action actually used');
  assert.equal(p.errs.length,0);
 }catch(e){evidence.failure=String(e);try{evidence.final=await state();console.log('failed with state',JSON.stringify(evidence.final));}catch(err){evidence.finalError=String(err);}record();throw e;}
 finally{await p.screenshot({path:out+'.png'}).catch(()=>{});await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
