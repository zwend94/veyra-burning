// Actual walking to the existing Halden property and the normal pack/stash UI.
// Only the starting wallet and test inventory are supplied; no direct purchase
// or storage call is used to drive the ordinary-input path.
const path=require('node:path'),touch=process.argv.includes('phone'),tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms), press=async sel=>{await (touch?p.tap(sel):p.click(sel));await wait(190);}, key=k=>press(`.sheeted [data-k="${k}"]`);
 await p.evaluate(async()=>{
  window.S=await import('/js/safehouse.js');window.R=await import('/js/rpg.js');
  VB.G.story=99;VB.G.flags.flown=1;VB.G.credits=20000;VB.missions.start();VB.spawnAt('halden');
  R.addItem('chit',7);R.addItem('lamp_key',1);
  window.storedCoat=R.give('work_coat');window.wornGear=R.give('work_boots');
  R.equip(wornGear.uid);
 });
 if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.sim(.5);
 const walked=await p.evaluate(async()=>{
  const door=S.doorList().find(q=>q.id==='halden'),q=await PILOT,V=VB.P.pos.constructor,at=new V(...door.front);
  const ok=await q.walk(()=>at,()=>/Room over the Bakery.*for sale/i.test(B.prompt()),90);
  for(const k of ['KeyW','KeyA','KeyS','KeyD','ShiftLeft'])B.key(k,false);
  return {ok,prompt:B.prompt(),distance:VB.P.pos.distanceTo(at),used:B.used};
 });
 p.ok(walked.ok&&walked.distance<4.5&&(!touch||walked.used?.stick),'ordinary approach to actual property '+JSON.stringify(walked));
 if(!walked.ok)throw Error('Could not reach existing Halden property');
 if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await wait(350);
 for(let n=0;n<6&&!await p.locator('.panel .opt:has-text("Buy it")').count();n++){const go=p.locator('.panel .next:visible');if(await go.count())await press('.panel .next:visible');else await wait(150);}
 await press('.panel .opt:has-text("Buy it")');await wait(350);
 const bought=await p.evaluate(()=>({owned:S.owned('halden'),credits:VB.G.credits,frozen:VB.G.frozen,title:document.querySelector('.sheeted h2')?.textContent}));
 p.ok(bought.owned&&bought.credits===18600&&bought.frozen&&/Bakery/.test(bought.title),'actual ownership purchase '+JSON.stringify(bought));
 const directory=await p.evaluate(()=>({text:document.querySelector('.sheeted .body')?.innerText,credits:VB.G.credits,owned:S.ownedResidenceDirectory().length}));
 p.ok(/Your residences \(1\)/.test(directory.text)&&/Room over the Bakery/.test(directory.text)&&/Veyra/.test(directory.text)&&/Current residence/.test(directory.text)&&directory.credits===18600&&directory.owned===1,'actual owned-property directory after ordinary purchase '+JSON.stringify(directory));
 await p.shot(tag+'-residence-directory');
 await key('tab-travel');
 const travel=await p.evaluate(()=>({here:document.querySelector('[data-k="go-halden"]')?.textContent,hereDisabled:document.querySelector('[data-k="go-halden"]')?.disabled,unowned:document.querySelector('[data-k="go-sump"]')?.disabled,remote:!!document.querySelector('[data-k="go-zenith"]')}));
 p.ok(travel.here==='You are here'&&travel.hereDisabled&&travel.unowned&&!travel.remote,'only eligible other local homes can offer travel '+JSON.stringify(travel));
 await key('tab-stash');
 const uid=await p.evaluate(()=>({coat:storedCoat.uid,boots:wornGear.uid}));
 await key('stash-filter-gear');
 const gear=await p.evaluate(({coat,boots})=>({coal:!!document.querySelector(`[data-k="g${coat}"]`),worn:document.querySelector(`[data-k="g${boots}"]`)?.disabled,chit:!!document.querySelector('[data-k="Ichit"]'),active:document.querySelector('[data-k="stash-filter-gear"]')?.getAttribute('aria-pressed')}),uid);
 p.ok(gear.coal&&gear.worn&&!gear.chit&&gear.active==='true','gear filter and equipped protection '+JSON.stringify(gear));
 await key('g'+uid.coat);
 await key('stash-filter-valuable');await key('Ichit');
 const kept=await p.evaluate(()=>({pack:R.itemCount('chit'),stored:S.homes().bag.find(e=>e.id==='chit')?.n,status:document.querySelector('.sheeted [role="status"]')?.textContent,gear:S.homes().gear.some(e=>e.id==='work_coat'),quest:R.itemCount('lamp_key')}));
 p.ok(kept.pack===0&&kept.stored===7&&kept.gear&&kept.quest===1&&/Stored 7/.test(kept.status),'filter transfers actual quantities and status '+JSON.stringify(kept));await p.shot(tag+'-stash-filtered');
 await key('tchit');await key('stash-filter-quest');
 const mission=await p.evaluate(()=>({cards:[...document.querySelectorAll('.sheeted .side .card')].map(e=>e.textContent),store:!!document.querySelector('[data-k="ilamp_key"]'),stash:document.querySelector('.sheeted .body')?.textContent}));
 p.ok(mission.cards.some(n=>/Lamp key/i.test(n))&&!mission.store&&/No stored items/.test(mission.stash),'mission objects remain protected '+JSON.stringify(mission));
 await key('stash-filter-all');
 const transfer=await p.evaluate(()=>({pack:R.itemCount('chit'),stored:S.homes().bag.find(e=>e.id==='chit')?.n}));
 p.ok(transfer.pack===1&&transfer.stored===6,'withdrawal conserved total');
 await p.shot(tag+'-stash-all');
 if(touch){
  const layout=await p.evaluate(()=>{
   const q=document.querySelector('.sheeted .residence-stash'),s=q.querySelector('.side'),b=q.querySelector('.body');
   return {packBottom:s.getBoundingClientRect().bottom,stashTop:b.getBoundingClientRect().top,scrollHeight:q.scrollHeight,clientHeight:q.clientHeight,jump:q.querySelector('[data-k="stash-jump"]').offsetParent!==null};
  });
  p.ok(layout.stashTop>=layout.packBottom&&layout.scrollHeight>layout.clientHeight&&layout.jump,'one mobile scroll column, no card overlap '+JSON.stringify(layout));
  await key('stash-jump');
  p.ok(await p.evaluate(()=>{const q=document.querySelector('.sheeted .residence-stash'),b=q.querySelector('.body'),r=q.getBoundingClientRect(),br=b.getBoundingClientRect();return q.scrollTop>0&&br.top<r.bottom&&br.bottom>r.top;}),'jump to stash scrolls to usable locker');
  await p.shot(tag+'-stash-scrolled');await key('stash-back-pack');
  p.ok(await p.evaluate(()=>document.querySelector('.sheeted .residence-stash').scrollTop<20),'back to pack returns to the filter and inventory capacity');
 }
 await key('close');await p.sim(.2);
 const before=await p.evaluate(()=>({own:S.owned('halden'),stored:S.homes().bag.find(e=>e.id==='chit')?.n,pack:R.itemCount('chit'),credits:VB.G.credits,alive:VB.P.alive,frozen:!!VB.G.frozen,mode:VB.G.mode,modal:VB.ui.isOpen()}));
 p.ok(!before.frozen&&before.alive&&before.mode==='foot'&&!before.modal,'closing restored ordinary controls');
 await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await press('button:has-text("Continue")');await wait(500);
 // The engine intentionally uses truthiness for the optional frozen flag;
 // a newly restored session starts undefined, the closed sheet assigns false.
 const after=await p.evaluate(async()=>{const S=await import('/js/safehouse.js'),R=await import('/js/rpg.js');return {own:S.owned('halden'),stored:S.homes().bag.find(e=>e.id==='chit')?.n,pack:R.itemCount('chit'),credits:VB.G.credits,alive:VB.P.alive,frozen:!!VB.G.frozen,mode:VB.G.mode,modal:VB.ui.isOpen()};});
 p.ok(JSON.stringify(after)===JSON.stringify(before)&&!after.frozen&&after.mode==='foot'&&!after.modal,'normal close/save/Continue restores exact ownership, counts, wallet and playable state '+JSON.stringify({before,after}));
},{w:touch?390:960,h:touch?844:540,touch,tap:touch}).catch(e=>{console.error(e);process.exit(1)});
