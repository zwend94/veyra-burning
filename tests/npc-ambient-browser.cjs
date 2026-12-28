// Ordinary street door, local keeper prompt and desktop/touch dialogue controls.
// Local origin never invokes the production Gateway; fallback is real authored text.
const path=require('node:path'),phone=process.argv[2]==='phone',tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 let requests=0;p.on('request',q=>{if(q.url().includes('/api/npc-ambient'))requests++;});
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 await p.addScriptTag({path:path.join(__dirname,'talkkit.js')});
 await p.waitForFunction(()=>!!window.H,null,{polling:50});
 const visit=await p.evaluate(async()=>{
   const {G,P}=VB,I=await import('/js/interiors.js');
   G.story=99;VB.missions.start();G.flags.flown=1;G.credits=5000;G.heat=0;
   const r=I.roomById('hawser');VB.spawnAt(r.home);H.run(.3);
   // roomById exposes a live Vector3 (roomList alone serializes arrays).
   const door=await H.use(r.door.front,/Go into The Slack Hawser/,90);
   await H.wait(900);H.run(.3);
   const inside=I.indoors()?.id==='hawser';if(!door||!inside)return {door,inside,pos:P.pos.toArray(),prompt:B.prompt()};
   const use=r.uses.find(x=>String(typeof x.label==='function'?x.label():x.label).includes('Ilse'));
   const talk=await H.use(use.pos,/Talk to Ilse/,45);
   return {door,inside,talk,mode:G.mode,shown:VB.ui.isOpen(),prompt:B.prompt()};
 });
 p.ok(visit.door&&visit.inside&&visit.talk&&visit.shown,'ordinary door and keeper interaction '+JSON.stringify(visit));if(!visit.talk)throw Error('ordinary keeper interaction failed');
 const click=async name=>{for(let i=0;i<14;i++){const opt=p.locator('.talk button.opt').filter({hasText:name}).first();if(await opt.isVisible()){await(phone?opt.tap():opt.click());await p.waitForTimeout(250);return true;}const next=p.locator('.talk button.next');if(await next.isVisible())await(phone?next.tap():next.click());else await p.waitForTimeout(250);}return false;};
 const snap=()=>p.evaluate(()=>({cr:VB.G.credits,tip:VB.G.flags.tip??null,story:VB.G.story,flags:JSON.stringify(VB.G.flags),job:VB.missions.jobTitle()}));
 const before=await snap();p.ok(await click('Ask about local life (optional AI)'),'explicit opt-in menu player action');
 const actual=await p.evaluate(()=>({line:document.querySelector('.talk .say')?.textContent,source:document.querySelector('.talk .say')?.dataset.ambientSource,options:[...document.querySelectorAll('.talk .opt')].map(x=>x.innerText)}));
 p.ok(actual.line==='Dockers drink here, so drink like you have a shift in the morning.'&&actual.source==='authored','immediate authored fallback '+JSON.stringify(actual));
 p.ok(await p.locator('.talk .opt').filter({hasText:'Back to drinks'}).isVisible(),'drink menu return available');
 await p.shot('npc-ambient-authored-'+tag);
 p.ok(JSON.stringify(await snap())===JSON.stringify(before),'ambient talk makes no save, credit, tip or story change');
 p.ok(await click('Back to drinks'),'native return to original bar menu');p.ok(await click('Leave'),'native close');
 p.ok(await p.evaluate(()=>!VB.ui.isOpen()),'normal controls restored');p.ok(requests===0,'non-production exact fixture made no Gateway ingress request');
 if(phone)p.ok(await p.evaluate(()=>B.used.act),'native touch action exercised for keeper interaction');
},{w:phone?390:960,h:phone?844:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
