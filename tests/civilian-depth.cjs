// Actual browser surface: scheduled Halden errands, ordinary-input storefront
// visit, purchase, save/Continue/revisit; actual native keyboard or touch controls. The skipped-story setup is not counted as campaign acceptance.
const path=require('path'),touch=process.argv[2]==='touch',tag=touch?'civilian-depth-touch':'civilian-depth-desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms),press=async sel=>{await(touch?p.tap(sel):p.click(sel));await wait(180)},key=k=>press(`[data-k="${k}"]`);
 const bootPilot=async()=>{
   if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
   await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
   if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
   await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
   await p.evaluate(async()=>{window.C=await import('/js/commerce.js');window.S=await import('/js/storefronts.js');window.R=await import('/js/rpg.js')});
 };
 const run=s=>p.evaluate(s=>{for(let i=0;i<s*30;i++)if(!VB.G.frozen)VB.step(1/30)},s);
 const walk=()=>p.evaluate(async()=>{
   const at=S.stallList().find(s=>s.id==='s_halden'),ok=()=>/Browse Croy/.test(B.prompt());
   const pilot=await PILOT;await pilot.walk(()=>at,ok,150);
   for(const k of ['KeyW','ShiftLeft'])B.key(k,false);return ok();
 });
 const use=async()=>{if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(350)};
 const greeting=()=>p.evaluate(()=>document.querySelector('.counter-greeting')?.textContent||'');
 const say=()=>p.evaluate(()=>document.querySelector('.talk .say')?.textContent||'');
 const page=async()=>{if(await p.locator('.talk button.next').isVisible())await press('.talk button.next')};
 const clickDialogue=async text=>{
   for(let i=0;i<5;i++){
     const sel=`.talk button.opt:has-text("${text}")`;
     if(await p.locator(sel).first().isVisible()){await press(sel);return true}
     await page();await wait(100);
   }return false;
 };
 const findWalker=async()=>p.evaluate(()=>{
   const people=VB.G.places.find(q=>q.id==='halden').people, pos=VB.P.pos;
   const near=people.filter(a=>!a.in&&!a.down&&a.routine?.label&&!VB.G.flags.met?.['halden/'+a.name]&&!people.some(b=>b!==a&&b.name===a.name)
       &&!Object.values(VB.G.npcs).some(b=>b.name===a.name))
       .sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z));
   return near[0]?.name||null;
 });
 const walkWalker=async name=>p.evaluate(async name=>{
   const a=VB.G.places.find(q=>q.id==='halden').people.find(x=>x.name===name);
   if(!a)return false;
   const ok=()=>B.prompt().includes('Talk to '+name), pilot=await PILOT;
   await pilot.walk(()=>({x:a.x,y:a.y,z:a.z}),ok,90);
   for(const k of ['KeyW','ShiftLeft']) B.key(k,false);
   return ok();
 },name);
 await p.evaluate(()=>{VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=1500;VB.G.heat=0;VB.G.joined=false;delete VB.G.flags.won;VB.spawnAt('halden')});
 await bootPilot();await run(1);
 const evidence=await p.evaluate(async()=>{
   const pl=VB.G.places.find(q=>q.id==='halden'),folk=pl.people.filter(a=>a.routine);
   const before=folk.map(a=>[a.x,a.z]);const names=new Set();
   for(let i=0;i<240;i++){VB.step(.05);for(const a of folk)if(a.routine.label)names.add(a.routine.label)}
   return {count:folk.length,moved:folk.filter((a,i)=>Math.hypot(a.x-before[i][0],a.z-before[i][1])>1).length,destinations:[...names]};
 });
 p.ok(evidence.count>0&&evidence.moved>0&&evidence.destinations.length>1,`existing pedestrians route and move: ${JSON.stringify(evidence)}`);
 await p.shot(tag+'-street');
 const resident=await findWalker();
 p.ok(!!resident&&await walkWalker(resident),'walk to an existing scheduled civilian');
 await use();await page();
 p.ok(/on my way to|short pause by|lift does not care|work board|late shift|between the clinic|do my rounds/i.test(await say()),'actual conversation uses occupation and live route');
 await p.shot(tag+'-resident-context');
 const beforeDeal=await p.evaluate(()=>VB.G.credits), metKey='halden/'+resident;
 p.ok(await clickDialogue('Here, for your trouble'),'use an existing meaningful street interaction');
 await page();await clickDialogue('Mind how you go.');
 const afterDeal=await p.evaluate(k=>({v:VB.G.flags.met?.[k],cr:VB.G.credits}),metKey);
 p.ok(afterDeal.v===1&&afterDeal.cr===beforeDeal-25,'existing deal actually charges once and records memory');
 p.ok(await walkWalker(resident),'revisit the same existing civilian');await use();await page();
 p.ok(/We have had our dealings before. I remember/i.test(await say()),'actual completed interaction changes civilian dialogue');
 await p.shot(tag+'-resident-recognition');
 await press('.talk header button:has-text("Leave")');await run(.2);
 p.ok(await walk(),'walked to the existing Corner Store');await use();
 p.ok(/Tea on the left/.test(await greeting()),'first counter visit has local contextual greeting');
 await p.shot(tag+'-first-visit');
 const before=await p.evaluate(()=>({credits:VB.G.credits,tea:R.itemCount('bitterleaf')}));
 await key('row-bitterleaf');await key('do-buy');
 const after=await p.evaluate(()=>({credits:VB.G.credits,tea:R.itemCount('bitterleaf')}));
 p.ok(after.credits<before.credits&&after.tea===before.tea+1,'existing real purchase and inventory transaction succeeds');
 await key('close');await run(.2);await p.evaluate(()=>VB.G.api.save());
 await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 await press('text=Continue');await wait(600);await bootPilot();await run(1);
 const restored=await p.evaluate(k=>({credits:VB.G.credits,tea:R.itemCount('bitterleaf'),seen:VB.G.flags.merch?.s_halden?.seen,met:VB.G.flags.met?.[k]}),metKey);
 p.ok(restored.credits===after.credits&&restored.tea===after.tea&&restored.seen===1&&restored.met===1,'Format-2 Continue preserves purchase, counter visit and actual civilian deal');
 p.ok(await walk(),'walked back to the same existing counter');await use();
 p.ok(/You found the corner again/.test(await greeting()),'return greeting acknowledges remembered visit');
 await p.shot(tag+'-return-visit');
 if(touch)p.ok(await p.evaluate(()=>!!B.used.stick),'virtual joystick drove the ordinary mobile walk');
 await key('close');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.log(e);process.exit(1)});
