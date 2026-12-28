// Existing Undertow at the Broken Compass, actual UI match and revisit.
// Credits are fictional game-only. No direct payout/game-state mutation.
const path=require('path'),touch=process.argv[2]==='touch',tag=touch?'card-memory-touch':'card-memory-desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms),press=async sel=>{await(touch?p.tap(sel):p.click(sel));await wait(150)},key=k=>press(`[data-k="${k}"]`);
 const run=s=>p.evaluate(s=>{for(let i=0;i<s*30;i++)if(!VB.G.frozen)VB.step(1/30)},s);
 const boot=async()=>{
   if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
   await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
   if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
   await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
   await p.addScriptTag({path:path.join(__dirname,'talkkit.js')});
   await p.waitForFunction(()=>window.H,null,{polling:50});
 };
 const snap=()=>p.evaluate(()=>({cr:VB.G.credits,played:VB.G.flags.cards?.played||0,won:VB.G.flags.cards?.won||0,m:VB.G.flags.cards?.opponents?.brannik||null}));
 const quip=()=>p.evaluate(()=>document.querySelector('.ut p.quip')?.textContent||'');
 const available=async k=>await p.locator(`[data-k="${k}"]`).first().isVisible()&&await p.locator(`[data-k="${k}"]`).first().isEnabled();
 const table=async()=>{
   const reached=await p.evaluate(()=>H.talk('brannik'));if(!reached)return false;
   for(let i=0;i<6;i++){
     const q=p.locator('.talk button.opt:has-text("Play Undertow")');if(await q.isVisible()){await press('.talk button.opt:has-text("Play Undertow")');break}
     const n=p.locator('.talk button.next');if(await n.isVisible())await press('.talk button.next');else await wait(200);
   }
   await p.waitForSelector('.ut',{timeout:5000});
   // openSheet deliberately ignores clicks during its 180ms click-through
   // guard. A real player waits for the opened table before staking.
   await wait(250);return await available('stake-25');
 };
 await p.evaluate(()=>{const {G}=VB;G.story=99;VB.missions.start();G.flags.flown=1;G.credits=500;VB.spawnAt('halden')});
 await boot();await run(1);
 p.ok(await table(),'ordinary-input walk to existing Brannik and choose Undertow');
 const first=await quip(),start=await snap();
 p.ok(/One match/.test(first)&&!start.m,'initial named table presents original greeting');
 if(touch)p.ok(await p.evaluate(()=>B.used.stick&&B.used.act),'native touch stick/action used');
 await key('stake-25');
 p.ok((await snap()).cr===start.cr-25,'named table accepted the initial ante');
 for(let i=0;i<45&&!await available('again');i++){
   if(await available('next'))await key('next');
   else if(await available('doubt'))await key('doubt');
   else if(await available('card-0')){await key('card-0');if(await available('call-shallow'))await key('call-shallow');else if(await available('answer'))await key('answer')}
   else await wait(200);
 }
 p.ok(await available('again'),'full Undertow match settles through ordinary inputs');
 const after=await snap(),result=after.m?.last,back=result==='won'?50:result==='draw'?25:0;
 p.ok(['won','draw','lost'].includes(result)&&after.cr===start.cr-25+back&&after.played===start.played+1&&after.won===start.won+(result==='won'?1:0)&&after.m.played===1&&after.m.won===(result==='won'?1:0),'actual match records exact settled named outcome and original payout once');
 await p.shot(tag+'-settled');
 await key('again');
 const returnLine=await quip();
 p.ok(returnLine!==first&&/last time|Back to take|Another tide/.test(returnLine),'Play again remembers the actual previous result');
 p.ok(JSON.stringify(await snap())===JSON.stringify(after),'Play again opening does not spend or duplicate reward');
 await p.shot(tag+'-remembered');
 await key('stake-25');await key('close');await run(.3);
 const forfeited=await snap();
 p.ok(forfeited.cr===after.cr-25&&forfeited.m.last==='forfeit'&&forfeited.m.played===2&&forfeited.m.won===after.m.won,'actual forfeit retains the original ante and records return history');
 await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 await press('text=Continue');await wait(450);await boot();await run(1);
 p.ok(JSON.stringify(await snap())===JSON.stringify(forfeited),'Format-2 Continue restores named table history and original credits');
 p.ok(await table(),'ordinary-input return to Brannik');
 p.ok(/left the ante/.test(await quip()),'existing opponent acknowledges earlier forfeiture after reload');
 await p.shot(tag+'-returned');
 await key('close');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.log(e);process.exit(1)});
