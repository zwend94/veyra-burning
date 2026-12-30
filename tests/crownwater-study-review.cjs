// Review-only exact candidate: registered recovery, then one starting pose
// immediately outside the original hall. Real player walking and choices;
// charter accepted through Sere, no seeded study or rewards.
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const imports=()=>p.evaluate(async()=>{window.R=await import('/js/rpg.js');});
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.credits=5000;VB.missions.start();await VB.spawnAt('crownwater','elyndra');const {placePlayer}=await import('/js/player.js');placePlayer(0,8,-30,0);});
 await p.settleScene();await imports();
 const walk=async goal=>p.evaluate(async ([x,z])=>{
  let i=0;
  while(i++<1800&&VB.G.mode==='foot'){
   const dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,d=Math.hypot(dx,dz);
   if(d<.45){B.key('KeyW',false);VB.step(.05);return{ok:true,frames:i,pos:VB.P.pos.toArray(),prompt:B.prompt()};}
   const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);B.key('KeyW',Math.abs(e)<.4);VB.step(.05);
   if(i%30===0)await new Promise(r=>setTimeout(r));
  }B.key('KeyW',false);return{ok:false,frames:i,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 const arrive=async (goal,label='')=>{const a=await walk(goal);p.ok(a.ok&&(!label||a.prompt.includes(label)),'ordinary route '+JSON.stringify(a));if(!a.ok||label&&!a.prompt.includes(label))throw Error('physical route/prompt failed');};
 const use=async()=>{await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 const choose=async label=>{const row=p.locator('.talk .opts button').filter({hasText:label});for(let i=0;i<12&&!(await row.isVisible());i++){const next=p.locator('.talk .next');if(await next.isVisible()){await wait(220);await next.click();await run(.1);}await wait(200);}await row.waitFor({timeout:7000});await wait(240);p.ok((await row.innerText()).includes(label),'actual choice '+label);await row.click();await run(.15);await wait(260);};
 const state=()=>p.evaluate(()=>{const f=VB.G.flags.elyndra;return{step:f.step,read:f.sideRead,done:f.sideDone,service:f.service,credits:VB.G.credits,xp:R.rpgSave().xp};});
 const init=await state();p.ok(init.read===0&&init.done===0&&init.step===0,'no study or charter seeded '+JSON.stringify(init));if(init.read||init.done||init.step)throw Error('study starting state not fresh');
 await p.shot('crownwater-study-door');
 await arrive([0,-57],'Read the public study copy');await p.shot('crownwater-study-hall');await use();await choose('Record this reading');
 const read=await state();p.ok(read.read===1&&read.done===0&&read.credits===init.credits,'physical evidence read, no payout '+JSON.stringify(read));
 // Exit the hall, then route around the existing colonnade post at z=-17.
 await arrive([0,-30]);await arrive([3,-23]);await arrive([3,-13]);await arrive([0,-9],'Talk to Keeper Sere Iral');
 await use();await choose('Accept the open charter');p.ok((await state()).step===1,'ordinary initial charter accepted');await run(.2);
 // The native prompt is reaffirmed rather than invoking a callback directly.
 p.ok(await p.evaluate(()=>B.prompt().includes('Talk to Keeper Sere Iral')),'native keeper prompt retained');await use();await choose('Present field study: Terms of publication');
 const before=await state();await choose('Publish the method and anonymised readings');const after=await state();
 p.ok(after.done===1&&after.service===before.service+1&&after.credits===before.credits+160&&after.xp===before.xp+55,'single existing study payout '+JSON.stringify({before,after}));await p.shot('crownwater-study-submitted');
 await use();for(let i=0;i<8&&await p.locator('.talk .next').isVisible();i++){await wait(220);await p.locator('.talk .next').click();await run(.1);await wait(220);}
 p.ok(await p.locator('.talk .opts button').filter({hasText:'Present field study: Terms of publication'}).count()===0,'study cannot be submitted twice');await choose('Leave');p.ok(JSON.stringify(await state())===JSON.stringify(after),'no duplicate reward');
 await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await wait(620);await imports();await run(.4);const restored=await state();
 p.ok(JSON.stringify(restored)===JSON.stringify(after),'actual Continue preserves earned study and payout '+JSON.stringify(restored));p.ok(!p.errs.length,'zero page errors');
},{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
