// Existing Three Names follow-up from an explicit saved-ending fixture, not
// a claim to have played the entire quest. Walk/interact through native DOM
// input; the phone variant drives the on-screen stick and action button.
const path=require('path'), touch=process.argv[2]==='touch',tag=touch?'tamsin-followup-touch':'tamsin-followup-desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms),press=async sel=>{await(touch?p.tap(sel):p.click(sel));await wait(180)};
 const run=s=>p.evaluate(s=>{for(let i=0;i<s*30;i++)if(!VB.G.frozen)VB.step(1/30)},s);
 const inject=async()=>{
   if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
   await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
   if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
   await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
   await p.addScriptTag({path:path.join(__dirname,'talkkit.js')});
   await p.waitForFunction(()=>window.H,null,{polling:50});
 };
 const openNamed=async()=>{const ok=await p.evaluate(()=>H.talk('tamsin'));await run(.2);await wait(250);return ok};
 const clickText=async(text)=>{
   for(let i=0;i<6;i++){
     const q=p.locator(`.talk button.opt:has-text("${text}")`).first();
     if(await q.isVisible()){await press(`.talk button.opt:has-text("${text}")`);return true}
     if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await wait(200);
   }return false;
 };
 const snapshot=()=>p.evaluate(()=>({v:VB.G.flags.rel.tamsin.v,follow:!!VB.G.flags.rel.tamsin.seen?.names_followup,end:VB.G.flags.arc.names.end,told:VB.G.flags.arc.names.told,cr:VB.G.credits}));
 await p.evaluate(()=>{const {G}=VB;G.story=99;VB.missions.start();G.flags.flown=1;G.flags.arc={names:{heard:true,end:'stayed',told:'part'}};G.flags.rel={tamsin:{v:40}};G.credits=1000;VB.spawnAt('halden')});
 await inject();await run(1);
 p.ok(await openNamed(),'ordinary-input walk and talk to existing Tamsin');
 p.ok(await clickText('Ask about the three names'),'named follow-up is visible in actual NPC options');
 if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');
 await p.shot(tag+'-choice');
 const before=await snapshot();
 p.ok(await clickText('Tell her what you left out'),'choose acknowledgment');
 p.ok(await clickText('I am sorry.'),'player dialogue continues');
 p.ok(await clickText('We will.'),'complete Tamsin response');
 const after=await snapshot();
 p.ok(after.v===before.v+4&&after.follow&&after.end===before.end&&after.told===before.told&&after.cr===before.cr,'existing relationship changes once, old quest ending and credits unchanged');
 if(touch)p.ok(await p.evaluate(()=>B.used.stick&&B.used.act),'touch stick and use button actually dispatched');
 await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 await press('text=Continue');await wait(400);await inject();await run(1);
 const saved=await snapshot();p.ok(JSON.stringify(saved)===JSON.stringify(after),'saved relationship and past decision restored');
 p.ok(await openNamed(),'ordinary-input revisit to Tamsin');
 await wait(250);if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');
 p.ok(await p.locator('.talk .say').textContent().then(t=>/speak plainly/.test(t)),'new greeting remembers accountability');
 await p.shot(tag+'-remembered');
 p.ok(await clickText('Ask about the three names'),'read-only repeat conversation remains');
 await wait(250);if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');
 p.ok(!(await p.locator('.talk button.opt:has-text("Tell her what you left out")').count()),'one-time relationship choice no longer offered');
 await clickText('Mind how you go.');
 p.ok(JSON.stringify(await snapshot())===JSON.stringify(after),'repeat visit cannot duplicate relationship or reward');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.log(e);process.exit(1)});
