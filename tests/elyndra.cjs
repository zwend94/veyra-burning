// Browser acceptance fixture. Placement shortcuts isolate the new region callbacks;
// the map, prompt choices and ferry are exercised through UI events. A manual
// round trip by flight/landing remains required in addition to this fixture.
const assert=require('node:assert/strict');
const {run}=require('./lib.cjs');
const phone=process.argv.includes('phone');
run(async p=>{
 const wait=ms=>p.waitForTimeout(ms);
 const act=async(label,choice)=>p.evaluate(async ([label,choice])=>{
   const h=VB.G.handles.find(h=>h.label===label);if(!h)throw Error('Missing handle: '+label);
   VB.P.body.p.copy(h.pos).add(new VB.P.pos.constructor(0,.1,1.4));B.sim(.25);B.face(h.pos.x,h.pos.y+1,h.pos.z,1);B.sim(.1);
   const prompt=document.querySelector('.prompt span')?.textContent ?? B.prompt();
   if(prompt!==label)throw Error('Wrong prompt: '+prompt+' vs '+label);
   B.tap('KeyE');VB.step(.1);await new Promise(r=>setTimeout(r,260));VB.step(.1);
   for(let i=0;i<30&&VB.ui.isOpen();i++){
     const next=[...document.querySelectorAll('.talk button.next')].find(b=>b.offsetParent);if(next)next.click();else {const opts=[...document.querySelectorAll('.talk .opts button')],want=opts.find(b=>b.offsetParent&&b.textContent.includes(choice));if(!want)throw Error('Missing dialogue choice '+choice);want.click();break;}
     await new Promise(r=>setTimeout(r,200));VB.step(.1);
   }
   await new Promise(r=>setTimeout(r,260));VB.step(.1);
 },[label,choice]);
 const regions=await p.evaluate(()=>import('/js/elyndra-data.js').then(m=>m.REGIONS));
 await p.evaluate(async()=>{await VB.spawnAt('crownwater','elyndra');});await p.settleScene();await p.shot('elyndra-crownwater-'+(phone?'phone':'desktop'));
 await act('Talk to '+regions[0].person,'Accept the open charter');p.ok(await p.evaluate(()=>VB.G.flags.elyndra.step===1),'charter accepted on foot');
 await act('Take a public ferry','Verdant Reach');p.ok(await p.evaluate(()=>VB.G.last==='verdant-reach'&&VB.G.lastZone==='elyndra'),'ferry advances scoped recovery');
 for(const r of regions.slice(1)){await p.evaluate(id=>VB.spawnAt(id,'elyndra'),r.id);await wait(250);await act(r.task,'Enter the observation');p.ok(await p.evaluate(i=>VB.G.flags.elyndra.step===i,r.act+1),'valid observation '+r.name);await p.shot('elyndra-'+r.id+'-'+(phone?'phone':'desktop'));}
 await p.evaluate(()=>VB.spawnAt('crownwater','elyndra'));await p.settleScene();
 // The existing placement fixture isolates a physical witness. The new
 // review branch is opened with actual desktop/touch interaction and its
 // successive visible pages and final option are operated normally.
 const click=loc=>phone?loc.tap():loc.click(),sere='Talk to '+regions[0].person;
 await p.evaluate(label=>{const h=VB.G.handles.find(q=>q.label===label);VB.P.body.p.copy(h.pos).add(new VB.P.pos.constructor(0,.1,1.4));B.sim(.25);B.face(h.pos.x,h.pos.y+1,h.pos.z,1);B.sim(.1);},sere);
 const beforeReview=await p.evaluate(()=>({step:VB.G.flags.elyndra.step,credits:VB.G.credits}));
 assert.equal(beforeReview.step,6);
 assert.match(await p.locator('.msgs .prompt').innerText(),/Talk to Keeper Sere Iral/);
 if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);
 const pick=async(label,pageChecks=[])=>{
  const option=p.locator('.talk .opts button').filter({hasText:label}),next=p.locator('.talk .next');let page=0;
  for(let i=0;i<16&&!await option.isVisible();i++){
   if(page<pageChecks.length){const line=await p.locator('.talk .say').innerText();if(line.includes(pageChecks[page]))page++;}
   if(await next.isVisible())await click(next);
   await wait(180);
  }
  if(page<pageChecks.length&&await p.locator('.talk .say').innerText().then(t=>t.includes(pageChecks[page])))page++;
  assert.equal(page,pageChecks.length,'all comparison pages shown');
  await click(option);await p.sim(.15);await wait(200);
 };
 await pick('Compare the consequences');
 await pick('Return to the recommendation',['Verdant Reach','Shattered Coast','Drowned Archive']);
 assert.deepEqual(await p.evaluate(()=>({step:VB.G.flags.elyndra.step,credits:VB.G.credits})),beforeReview);
 await pick('Seal vulnerable locations');
 p.ok(await p.evaluate(()=>VB.G.flags.elyndra.step===7&&VB.G.flags.elyndra.choice==='sealed'),'four-act charter completed after reading consequences');
 await p.evaluate(()=>VB.spawnAt('open-water-station','elyndra-orbit'));await p.settleScene();await p.shot('elyndra-orbit-'+(phone?'phone':'desktop'));
 const saved=await p.evaluate(()=>({zone:VB.G.zone,lastZone:VB.G.lastZone,choice:VB.G.flags.elyndra.choice,hush:VB.G.flags.hush}));assert.equal(saved.zone,'elyndra-orbit');assert.equal(saved.choice,'sealed');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true});
