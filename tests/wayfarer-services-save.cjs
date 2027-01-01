// Supplemental save/Continue witness for the four actual native service lessons.
// The common route stages prerequisites/travel only; the transactions use existing UI.
const assert=require('node:assert/strict');
const phone=process.argv[2]==='phone';
require('./lib.cjs').run(async p=>{
 await p.evaluate(async()=>{VB.G.quality=0;await VB.spawnAt('halden','city');});await p.settleScene();
 const site=await p.evaluate(()=>{const q=VB.wayfarerLocations().find(q=>q.id==='wayfarer:city:odessa-workshop');return {approach:q.p.toArray(),yaw:q.yaw};});
 await require('./tutorial-exercise-route.cjs')(p,phone,site,{servicesOnly:true});
 const snapshot=()=>p.evaluate(async()=>{
   const R=await import('/js/rpg.js'),C=await import('/js/commerce.js'),Rel=await import('/js/relations.js'),B=await import('/js/bonds.js');
   const {myShip}=await import('/js/player.js'),{tutorialExercises}=await import('/js/tutorial-exercises.js');
   const v=myShip();
   if(!v)throw Error('Missing owned craft');
   return {
     balance:VB.G.credits,scrap:VB.G.cargo.scrap,
     consumables:Object.fromEntries(['medkit','vacuum_gin','night_coffee'].map(id=>[id,R.itemCount(id)])),
     gear:R.rpgState().inventory.map(i=>[i.id,i.uid]).sort((a,b)=>String(a[1]).localeCompare(String(b[1]))),
     buyback:C.buybacks('odessa'),
     contact:{standing:Rel.value('tamsin'),gifts:B.giftsGiven('tamsin'),gin:Rel.seen('tamsin','gift:vacuum_gin'),coffee:Rel.seen('tamsin','gift:night_coffee')},
     craft:{type:v.type,hull:v.hull,max:v.hullMax,missiles:v.missiles,rack:v.fit.rack},
     practice:tutorialExercises.progress(VB.G.flags)
   };
 });
 const before=await snapshot();
 p.ok(before.practice.active===null&&before.practice.completed.length===4&&before.contact.gin&&before.contact.coffee,'four genuine service receipts and both gift histories exist before checkpoint');
 const press=async q=>{if(phone)await q.tap();else await q.click();await p.waitForTimeout(240);};
 if(phone)await p.tap('[data-act="menu"]');else await p.keyboard.press('KeyP');
 await p.sim(.2);
 const quit=p.getByRole('dialog',{name:'Paused',exact:true}).getByRole('button',{name:'Quit to title',exact:true});
 await quit.waitFor({timeout:15000});
 // The real menu rejects the opening tap for 180ms; do not let the
 // deterministic stepped clock compress this wall-clock safety interval.
 await p.waitForTimeout(240);
 await Promise.all([p.waitForEvent('framenavigated',{predicate:f=>f===p.mainFrame(),timeout:30000}),press(quit)]);
 await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 const resume=p.getByRole('button',{name:'Continue',exact:true});
 await resume.waitFor({timeout:15000});await p.waitForTimeout(240);await press(resume);
 await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen()&&!VB.G.crossing,{},{timeout:20000});
 await p.settleScene();
 const after=await snapshot();
 const {practice:bp,...bs}=before,{practice:ap,...as}=after;
 console.log('SERVICE CHECKPOINT',JSON.stringify({before,after}));
 p.ok(assert.deepEqual(as,bs)===undefined,'ordinary Quit to title and Continue preserve exact transactions, gift history and repaired ship');
 p.ok(ap.active===null&&ap.completed.length===0,'optional exercise receipts are session-local and restart after Continue');
},phone?{w:760,h:420,tap:true,touch:true}:{w:1280,h:720,freePointer:true});
