// Ferry recovery and real Continue from the public quay. Entry fixture starts
// by the existing ferry desk; the fare, crossing and reload use ordinary UI.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone');
require('./lib.cjs').run(async p=>{
 const click=l=>phone?l.tap():l.click();
 await p.evaluate(async()=>{VB.G.flags.elyndra={step:0};VB.G.credits=500;await VB.spawnAt('crownwater','elyndra');});await p.settleScene();
 await p.evaluate(()=>{VB.G.api.placeAtPoint(-15,8,12);B.face(-15,9.1,10);B.sim(.2);});await p.sim(.2);
 assert.match(await p.evaluate(()=>document.querySelector('.msgs .prompt')?.textContent||''),/Take a public ferry/);
 if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);
 const option=p.locator('.talk .opts button').filter({hasText:'Emberstrand Harbour'});
 for(let i=0;i<8&&!await option.isVisible();i++){const next=p.locator('.talk .next');if(await next.isVisible())await click(next);await p.waitForTimeout(150);}
 await click(option);await p.sim(.3);await p.settleScene();
 assert.ok(await p.evaluate(()=>VB.G.last==='emberstrand-harbour'&&VB.G.lastZone==='elyndra'&&VB.G.credits===470&&VB.P.pos.distanceTo(new VB.P.pos.constructor(-564,5.1,806))<4),'inbound ferry commits actual harbour recovery');
 await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await click(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.G.crossing,null,{polling:100,timeout:20000});await p.settleScene();
 assert.ok(await p.evaluate(()=>VB.G.last==='emberstrand-harbour'&&VB.G.lastZone==='elyndra'&&VB.G.credits===470&&VB.P.pos.distanceTo(new VB.P.pos.constructor(-564,5.1,806))<4),'Continue recovered on dry promenade, not Silent Basin');
 assert.equal(p.errs.length,0);console.log('PASS Emberstrand ferry recovery and Continue',phone?'phone':'desktop');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true}).catch(e=>{console.error(e);process.exit(1)});
