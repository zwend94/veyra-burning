// Use actual desktop pointer and native phone taps, with a bounded set-up
// inventory and credits. Do not teleport during the UI interaction assertions.
const touch=process.argv[2]==='phone',tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const press=async s=>{await (touch?p.tap(s):p.click(s));await p.waitForTimeout(220);};
 const key=k=>press('[data-k="'+k+'"]');
 await p.evaluate(async()=>{window.R=await import('/js/rpg.js');const {G}=VB;G.story=99;VB.missions.start();G.credits=10000;G.cargo.scrap=8;R.addXp(5000,'fixture');G.flags.blade=G.flags.hush=1;for(const id of ['veyra_work_coat','veyra_work_head','veyra_work_hands'])R.give(id);});
 if(touch){await p.tap('[data-act="menu"]');await p.sim(.2);await p.waitForTimeout(220);await press('button:has-text("Character and pack")');}
 else{await p.keyboard.press('KeyI');await p.sim(.2);}
 await key('tab-gear');
 await p.waitForFunction(()=>+document.querySelector('.gear-preview canvas')?.dataset.frames>0,null,{timeout:30000});
 const uid=await p.evaluate(()=>R.rpgState().inventory.find(i=>i.id==='veyra_work_coat').uid);
 await p.shot('rpg-'+tag+'-before');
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
 await p.shot('rpg-'+tag+'-workshop');await key('close');
 p.ok(await p.evaluate(()=>!document.querySelector('.gear-preview')&&!VB.G.frozen),'preview disposed and ordinary controls restored');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1);});
