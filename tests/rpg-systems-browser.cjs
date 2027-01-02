// Use actual desktop pointer and native phone taps, with a bounded set-up
// inventory and credits. Do not teleport during the UI interaction assertions.
const touch=process.argv[2]==='phone',tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const press=async s=>{await (touch?p.tap(s):p.click(s));await p.waitForTimeout(220);};
 const key=k=>press('[data-k="'+k+'"]');
 await p.evaluate(async()=>{window.R=await import('/js/rpg.js');const {G}=VB;G.story=99;VB.missions.start();G.credits=10000;G.cargo.scrap=8;R.addXp(5000,'fixture');G.flags.blade=G.flags.hush=1;for(const id of ['veyra_work_coat','veyra_work_head','veyra_work_hands'])R.give(id);});
 if(touch){await p.tap('[data-act="menu"]');await p.sim(.2);await p.waitForTimeout(220);await press('button:has-text("Character and pack")');}
 else{await p.keyboard.press('KeyI');await p.sim(.2);}
 await p.waitForSelector('.char');await p.waitForTimeout(260);await key('tab-gear');
 await p.waitForFunction(()=>+document.querySelector('.gear-preview canvas')?.dataset.frames>0,null,{timeout:30000});
 const uid=await p.evaluate(()=>R.rpgState().inventory.find(i=>i.id==='veyra_work_coat').uid);
 await p.shot('rpg-'+tag+'-before');
 // Explicit controlled owned-gear fixture: locked until the existing Hush gate,
 // and two distinct actual bay fittings. All subsequent interaction is real input.
 const extra=await p.evaluate(()=>{const relic=R.give('veyra_hush_relic'),plate=R.give('plate_mod'),screen=R.give('screen_mod'),jet=R.give('jet_mod');R.equip(plate.uid,'ship1');R.equip(screen.uid,'ship2');VB.G.flags.hush=0;return {relic:relic.uid,plate:plate.uid,screen:screen.uid,jet:jet.uid,plateName:plate.name,screenName:screen.name};});
 // Every registered slot is reachable and exposes ALL compatible owned pieces
 // immediately, even when the list is empty or the item fails requirements.
 const coverage=await p.evaluate(()=>R.SLOTS.map(k=>({k,uids:R.rpgState().inventory.filter(it=>it.slot===k||(it.slot==='ship'&&['ship1','ship2'].includes(k))).map(it=>String(it.uid)).sort(),eligible:R.rpgState().inventory.filter(it=>(it.slot===k||(it.slot==='ship'&&['ship1','ship2'].includes(k)))&&!R.unmet(R.ITEMS[it.id]?.req)).length})));
 p.ok(await p.locator('.slot-select').count()===coverage.length,'one native button per registered slot with no duplicates');
 for(const {k,uids,eligible} of coverage){
   await key('slot-'+k);
   const panel=p.locator('#gear-matches');
   const seen=await panel.locator('[data-gear-uid]').evaluateAll(rows=>rows.map(row=>row.dataset.gearUid).sort());
   p.ok(JSON.stringify(seen)===JSON.stringify(uids),'exact owned items for '+k+': '+seen.join(','));
   const copy=await panel.innerText();p.ok(copy.includes(uids.length+' owned · '+eligible+' meet requirements'),'owned and eligible count '+k);
   if(!uids.length)p.ok(copy.includes('No compatible owned items'),'empty slot feedback '+k);
   p.ok(await p.evaluate(()=>{const h=document.querySelector('[data-k="gear-match-heading"]'),b=document.querySelector('.char .body');if(!h||!b)return false;const a=h.getBoundingClientRect(),r=b.getBoundingClientRect();return a.top>=r.top-2&&a.bottom<=r.bottom+2&&document.activeElement===h;}),'selected list brought into view and focused '+k);
   p.ok(await p.locator('[data-k="slot-'+k+'"]').getAttribute('aria-pressed')==='true','selected slot indicator '+k);
 }
 await key('clear-slot');p.ok(await p.locator('#gear-matches').count()===0,'show all clears selected-slot list');
 await key('slot-relic');
 const locked=p.locator('[data-k="item-'+extra.relic+'"]'),lockedCard=locked.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," card ")][1]');
 p.ok(await locked.getAttribute('aria-disabled')==='true'&&(await lockedCard.innerText()).includes('The Hush has not found you yet'),'paper doll gives the exact existing Hush requirement before equipping');
 const denied=await p.evaluate(()=>{const G=VB.G,original=G.api.save;window.deniedGear={original,calls:0};G.api.save=(...a)=>{deniedGear.calls++;return original(...a);};return {rpg:R.rpgSave(),rev:R.equipmentRevision(),hp:VB.P.maxHp};});
 // Playwright intentionally refuses clicks on aria-disabled controls. Send
 // ordinary pointer/touch input at its actual visible bounds to prove guard
 // behavior for all input devices; no JS equip call or action bypass.
 await locked.scrollIntoViewIfNeeded();const hit=await locked.boundingBox();if(touch)await p.touchscreen.tap(hit.x+hit.width/2,hit.y+hit.height/2);else await p.mouse.click(hit.x+hit.width/2,hit.y+hit.height/2);
 await p.waitForTimeout(220);
 const kept=await p.evaluate(()=>{const q={rpg:R.rpgSave(),rev:R.equipmentRevision(),hp:VB.P.maxHp,calls:deniedGear.calls};VB.G.api.save=deniedGear.original;delete window.deniedGear;return q;});
 p.ok(kept.calls===0&&kept.rev===denied.rev&&kept.hp===denied.hp&&JSON.stringify(kept.rpg)===JSON.stringify(denied.rpg),'denied equipment changes neither saved state, gameplay stats nor the equipment revision');
 await p.evaluate(()=>{VB.G.flags.hush=1;});await key('tab-gear');await key('item-'+extra.relic);
 p.ok(await p.evaluate(uid=>R.equippedItem('relic')?.uid===uid,extra.relic),'existing gate opens and the same real gear button equips the relic');
 await key('slot-ship2');
 const fit=p.locator('[data-k="item-'+extra.jet+'-ship2"]'),shipCard=fit.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," card ")][1]');
 const comparison=await shipCard.innerText();
 p.ok((await p.locator('#gear-matches').innerText()).includes('Equipped: '+extra.screenName),'selected bay identifies its exact equipped item');
 p.ok((await p.locator('#gear-matches [data-gear-uid="'+extra.plate+'"]').innerText()).includes('equipped in Ship bay 1'),'other-bay item has distinct source marker');
 p.ok(comparison.includes('Bay 2: against your '+extra.screenName)&&!comparison.includes(extra.plateName)&&await shipCard.locator('[data-k="item-'+extra.jet+'-ship1"]').count()===0,'selected bay 2 compares only the actual displaced module and action');
 await key('item-'+extra.jet+'-ship2');
 p.ok((await p.locator('#gear-matches [data-gear-uid="'+extra.jet+'"]').innerText()).includes('equipped here'),'fitted selected item immediately marked current');
 p.ok(await p.evaluate(({plate,jet})=>R.equippedItem('ship1')?.uid===plate&&R.equippedItem('ship2')?.uid===jet,extra),'ordinary selected-bay fit leaves the other bay untouched');

 // Inventory exposes both actual target bays, including the occupied source
 // bay. Move the equipped module through ordinary input and restore both.
 await key('tab-inventory');await key('inv-f-gear');
 const plateFit=p.locator('[data-k="inv-fit-'+extra.plate+'-ship2"]'),plateCard=plateFit.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," card ")][1]');
 const packText=await plateCard.innerText();
 p.ok(packText.includes('Fitted in bay 1. Moving it leaves that bay empty.')&&packText.includes('Bay 1: equipped here')&&packText.includes('Bay 2: against your ' + await p.evaluate(()=>R.equippedItem('ship2').name)),'inventory comparisons identify both actual bays and moving consequence');
 await key('inv-fit-'+extra.plate+'-ship2');
 p.ok(await p.evaluate(({plate})=>!R.equippedItem('ship1')&&R.equippedItem('ship2')?.uid===plate,extra),'moving actual fitted module empties former bay');
 await key('inv-fit-'+extra.plate+'-ship1');await key('inv-fit-'+extra.jet+'-ship2');
 p.ok(await p.evaluate(({plate,jet})=>R.equippedItem('ship1')?.uid===plate&&R.equippedItem('ship2')?.uid===jet,extra),'ordinary Inventory restores both distinct modules');
 await key('tab-gear');

 await key('slot-coat');await key('item-'+uid);
 const state=()=>p.evaluate(()=>({uid:R.equippedItem('coat')?.uid,quality:R.itemQuality(R.equippedItem('coat')),model:VB.P.rig.userData.equipment?.coat?.key,preview:document.querySelector('.gear-preview canvas')?.dataset.equipment,yaw:document.querySelector('.gear-preview canvas')?.dataset.yaw,hp:VB.P.maxHp}));
 const a=await state();p.ok(a.uid===uid&&a.model&&a.preview.includes('coat'),'gear screen equips the actual articulated model and preview');
 await press('button:has-text("Rotate right")');p.ok((await state()).yaw!==a.yaw,'real rendered preview rotates');
 await key('clear-slot');await p.locator('input[aria-label="Loadout name"]').fill('Field');await key('save-loadout');await key('off-coat');p.ok(!(await state()).model,'unequip removes actual character attachment');
 await key('apply-loadout-Field');p.ok((await state()).uid===uid&&!!(await state()).model,'apply loadout restores actual gameplay attachment');
 await p.shot('rpg-'+tag+'-equipped');
 const bounds=await p.evaluate(()=>{const b=document.querySelector('.char .body');const r=b.getBoundingClientRect();return {over:b.scrollWidth-b.clientWidth,offenders:[...b.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>r.right+1).slice(0,8).map(e=>[e.tagName,e.className,e.textContent?.slice(0,50),Math.round(e.getBoundingClientRect().right-r.right)])};});p.ok(bounds.over<=1,'gear fits device '+JSON.stringify(bounds));
 await key('close');
 // Open real workshop interface via registered shop entry; location is a fixture only.
 await p.evaluate(()=>VB.G.api.shop('quill','equipment'));await p.waitForSelector('.shop');await p.waitForTimeout(260);await key('row-equipment-'+uid);p.ok(await p.locator('[data-k="row-equipment-'+uid+'"]').getAttribute('aria-pressed')==='true','workshop row selected after click-through guard');
 const credits=await p.evaluate(()=>VB.G.credits);await key('upgrade-equipment');p.ok(await p.evaluate(([uid,credits])=>R.itemQuality(R.rpgState().inventory.find(i=>i.uid===uid))==='professional'&&VB.G.credits<credits,[uid,credits]),'workshop uses actual credits and improves the selected piece');
 await p.shot('rpg-'+tag+'-workshop');
 await key('tab-buy');await key('row-veyra_local_0');const cr=await p.evaluate(()=>VB.G.credits);await key('do-buy');const sid=await p.evaluate(()=>R.rpgState().inventory.find(i=>i.id==='veyra_local_0')?.uid);
 p.ok(Number.isInteger(sid)&&await p.evaluate(c=>VB.G.credits<c,cr),'actual native vendor sells a new survey instrument');
 // Four real Tier I Quill catalogue entries, purchased through the same merchant
 // UI (not a direct equipment grant). Fixture funds and scene are already declared.
 const gunItems=[['primary','ground_pulse_t1_balanced'],['sidearm','ground_sidearm_t1_balanced'],['scattergun','ground_scattergun_t1_balanced'],['longbolt','ground_longbolt_t1_balanced']],gunUids={};
 for(const [slot,id] of gunItems){const before=await p.evaluate(()=>VB.G.credits);await key('row-'+id);await key('do-buy');
   const row=await p.evaluate(id=>{const it=R.rpgState().inventory.find(i=>i.id===id);return it&&{uid:it.uid,meta:R.weaponItemInfo(it),credits:VB.G.credits};},id);
   p.ok(row&&row.meta.slot===slot&&row.meta.tier===1&&row.meta.variant==='balanced'&&row.credits<before,'real Quill purchase of '+slot);gunUids[slot]=row.uid;
 }
 await key('close');
 p.ok(await p.evaluate(()=>!document.querySelector('.gear-preview')&&!VB.G.frozen),'preview disposed and ordinary controls restored');
 async function openGear(){if(touch){await p.tap('[data-act="menu"]');await p.sim(.2);await p.waitForTimeout(220);await press('button:has-text("Character and pack")');}else{await p.keyboard.press('KeyI');await p.sim(.2);}await p.waitForSelector('.char');await p.waitForTimeout(260);await key('tab-gear');await p.waitForSelector('[data-k="slot-utility"]');}
 await openGear();
 // Staged potentially owned higher-tier item to prove that UI does not hide incompatible requirements.
 const lockedGun=await p.evaluate(()=>{const it=R.give('ground_pulse_t4_specialist');return {uid:it.uid,why:R.unmet(R.ITEMS[it.id].req)};});
 p.ok(!!lockedGun.why,'fixture is owned but requirement-locked');
 for(const [slot,id] of gunItems){await key('slot-'+slot);const panel=p.locator('#gear-matches'),uid=gunUids[slot];
   const uids=await panel.locator('[data-gear-uid]').evaluateAll(rows=>rows.map(e=>Number(e.dataset.gearUid)).sort((a,b)=>a-b));
   p.ok(JSON.stringify(uids)===JSON.stringify(slot==='primary'?[uid,lockedGun.uid].sort((a,b)=>a-b):[uid]),'all and only compatible '+slot+' items');
   const card=panel.locator('[data-gear-uid="'+uid+'"]');p.ok((await card.innerText()).includes('Tier 1 · Balanced'),'canonical tier and variant visible '+slot);
   const expected=await p.evaluate(async uid=>{const M=await import('/js/ground-weapon-profiles.js'),item=R.rpgState().inventory.find(i=>i.uid===uid),meta=R.weaponItemInfo(item),p=M.groundWeaponProfile(M.WEAPON_SLOT_BY_INDEX.indexOf(meta.slot),meta);return {impact:p.dmg.toFixed(1),cadence:p.cd.toFixed(2)+' s',heat:(p.heat*100).toFixed(1)+'%'};},uid);
   for(const [stat,value] of Object.entries(expected))p.ok((await card.locator('[data-weapon-stat="'+stat+'"]').innerText()).includes(value),'authoritative fitted '+stat+' '+slot);
   p.ok((await card.locator('.weapon-baseline').innerText()).includes(slot==='primary'?'No standard weapon':'Compared with standard'),'truthful empty-slot fallback '+slot);
   if(slot==='primary'){const locked=panel.locator('[data-gear-uid="'+lockedGun.uid+'"]');p.ok((await locked.innerText()).includes(lockedGun.why),'exact locked weapon requirement visible');const denied=locked.locator('[data-k="item-'+lockedGun.uid+'"]');p.ok(await denied.getAttribute('aria-disabled')==='true','locked weapon cannot equip');await denied.scrollIntoViewIfNeeded();const hit=await denied.boundingBox();if(touch)await p.touchscreen.tap(hit.x+hit.width/2,hit.y+hit.height/2);else await p.mouse.click(hit.x+hit.width/2,hit.y+hit.height/2);await p.waitForTimeout(220);p.ok(await p.evaluate(()=>!R.equippedItem('primary')),'blocked owned weapon does not equip by direct native input');}
   await key('item-'+uid);p.ok(await p.evaluate(([slot,uid])=>R.equippedItem(slot)?.uid===uid,[slot,uid]),'ordinary selected weapon equip '+slot);
   p.ok((await panel.locator('[data-gear-uid="'+uid+'"]').innerText()).includes('equipped here'),'equipped marker '+slot);
   if(slot==='primary'){const equippedName=await p.evaluate(()=>R.equippedItem('primary').name);p.ok((await panel.locator('[data-gear-uid="'+lockedGun.uid+'"] .weapon-baseline').innerText()).includes(equippedName),'higher-tier locked weapon compares against actual equipped primary');p.ok((await panel.locator('[data-gear-uid="'+lockedGun.uid+'"] [data-weapon-stat="impact"]').innerText()).includes('was '+expected.impact),'actual current profile difference visible');}
   await key('item-'+uid);p.ok(await p.evaluate(slot=>!R.equippedItem(slot),slot),'ordinary selected weapon unequip '+slot);await key('item-'+uid);
 }
 await p.shot('rpg-'+tag+'-weapon-slots');
 await key('slot-utility');await key('item-'+sid);await key('clear-slot');await key('survey-cargo');
 p.ok((await p.locator('.char .body').innerText()).match(/Lost cargo|Marking on a rooftop|No ordinary salvage signals/),'survey tool shows actual discovery feedback, not placeholder text');
 await p.shot('rpg-'+tag+'-scanner');await key('close');
 await p.evaluate(()=>VB.G.api.save());await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});
 await press('button:has-text("Continue")');await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{timeout:30000,polling:100});
 await p.evaluate(async()=>{window.R=await import('/js/rpg.js')});
 p.ok(await p.evaluate(()=>R.equippedItem('coat')?.quality==='professional'&&R.equippedItem('utility')?.id==='veyra_local_0'&&R.rpgState().loadouts.some(l=>l.name==='Field')&&!!VB.P.rig.userData.equipment?.utility),'Continue restores upgraded equipment, scanner, loadout and articulated appearance');
 p.ok(await p.evaluate(({plate,jet,relic})=>R.equippedItem('ship1')?.uid===plate&&R.equippedItem('ship2')?.uid===jet&&R.equippedItem('relic')?.uid===relic,extra),'Continue restores the legitimately equipped relic and the exact two bay choices');
 p.ok(await p.evaluate(uids=>Object.entries(uids).every(([slot,uid])=>R.equippedItem(slot)?.uid===uid),gunUids),'Continue restores all four legitimately purchased weapon slots');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1);});
