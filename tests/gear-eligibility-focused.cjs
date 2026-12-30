// Gear UI regression negative control and targeted actual input route.
const touch=process.argv[2]==='phone',tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const press=async s=>{await (touch?p.tap(s):p.click(s));await p.waitForTimeout(220);};
 const key=k=>press('[data-k="'+k+'"]');
 const extra=await p.evaluate(async()=>{
  window.R=await import('/js/rpg.js');const {G}=VB;G.story=99;VB.missions.start();R.addXp(5000,'fixture');G.flags.blade=G.flags.hush=1;
  const relic=R.give('veyra_hush_relic'),plate=R.give('plate_mod'),screen=R.give('screen_mod'),jet=R.give('jet_mod');R.equip(plate.uid,'ship1');R.equip(screen.uid,'ship2');G.flags.hush=0;
  return {relic:relic.uid,plate:plate.uid,screen:screen.uid,jet:jet.uid,plateName:plate.name,screenName:screen.name};
 });
 if(touch){await p.tap('[data-act="menu"]');await p.sim(.2);await p.waitForTimeout(220);await press('button:has-text("Character and pack")');}else{await p.keyboard.press('KeyI');await p.sim(.2);}
 await p.waitForSelector('.char');await p.waitForTimeout(260);await key('tab-gear');await key('slot-relic');
 const locked=p.locator('[data-k="item-'+extra.relic+'"]'),lockedCard=locked.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," card ")][1]');
 const lockedText=await lockedCard.innerText(),lockedARIA=await locked.getAttribute('aria-disabled');console.log('LOCKED',JSON.stringify({lockedText,lockedARIA}));
 p.ok(lockedARIA==='true'&&lockedText.includes('The Hush has not found you yet'),'existing prerequisite is visible before equip');
 const denied=await p.evaluate(()=>{const G=VB.G,original=G.api.save;window.deniedGear={original,calls:0};G.api.save=(...a)=>{deniedGear.calls++;return original(...a);};return {rpg:R.rpgSave(),rev:R.equipmentRevision(),hp:VB.P.maxHp,credits:G.credits};});
 await locked.scrollIntoViewIfNeeded();const hit=await locked.boundingBox();if(touch)await p.touchscreen.tap(hit.x+hit.width/2,hit.y+hit.height/2);else await p.mouse.click(hit.x+hit.width/2,hit.y+hit.height/2);
 await p.waitForTimeout(220);
 const kept=await p.evaluate(()=>{const q={rpg:R.rpgSave(),rev:R.equipmentRevision(),hp:VB.P.maxHp,credits:VB.G.credits,calls:deniedGear.calls};VB.G.api.save=deniedGear.original;delete window.deniedGear;return q;});
 console.log('DENIED',JSON.stringify({calls:kept.calls,rev:[denied.rev,kept.rev],hp:[denied.hp,kept.hp],credits:[denied.credits,kept.credits],same:JSON.stringify(kept.rpg)===JSON.stringify(denied.rpg)}));
 p.ok(kept.calls===0&&kept.rev===denied.rev&&kept.hp===denied.hp&&kept.credits===denied.credits&&JSON.stringify(kept.rpg)===JSON.stringify(denied.rpg),'denied equip has no gameplay or save callback');
 await p.evaluate(()=>{VB.G.flags.hush=1;});await key('tab-gear');await key('item-'+extra.relic);
 p.ok(await p.evaluate(uid=>R.equippedItem('relic')?.uid===uid,extra.relic),'existing unlocked relic equips by ordinary input');
 await key('slot-ship2');
 const fit=p.locator('[data-k="item-'+extra.jet+'-ship2"]'),shipCard=fit.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," card ")][1]');
 const comparison=await shipCard.innerText(),bay1=await shipCard.locator('[data-k="item-'+extra.jet+'-ship1"]').count();console.log('BAY2',JSON.stringify({comparison,bay1,plateName:extra.plateName,screenName:extra.screenName}));
 p.ok(comparison.includes('Bay 2: against your '+extra.screenName)&&!comparison.includes(extra.plateName)&&bay1===0,'selected bay 2 compares only actual displaced module and action');
 await p.shot('gear-recovery-'+tag+'-bay2');
 await key('item-'+extra.jet+'-ship2');p.ok(await p.evaluate(({plate,jet})=>R.equippedItem('ship1')?.uid===plate&&R.equippedItem('ship2')?.uid===jet,extra),'actual selected-bay fit keeps bay1');
 const bounds=await p.evaluate(()=>{const b=document.querySelector('.char .body');return {over:b.scrollWidth-b.clientWidth};});p.ok(bounds.over<=1,'gear fits device '+JSON.stringify(bounds));
 await key('close');p.ok(await p.evaluate(()=>!document.querySelector('.gear-preview')&&!VB.G.frozen),'preview disposed and ordinary controls restored');
 await p.evaluate(()=>VB.G.api.save());await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await press('button:has-text("Continue")');await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{timeout:30000,polling:100});
 await p.evaluate(async()=>{window.R=await import('/js/rpg.js')});
 p.ok(await p.evaluate(({plate,jet,relic})=>R.equippedItem('ship1')?.uid===plate&&R.equippedItem('ship2')?.uid===jet&&R.equippedItem('relic')?.uid===relic,extra),'Continue restores exact legitimate fittings and relic');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1);});
