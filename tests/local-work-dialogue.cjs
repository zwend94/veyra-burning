// Checkpoint and completed assignment state produced by the same local work API;
// the visible crowd interaction is reached by ordinary gameplay walking/input.
const path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const press=async sel=>{await(phone?p.tap(sel):p.click(sel));await p.waitForTimeout(250);};
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await p.waitForTimeout(300);};
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 await p.evaluate(async()=>{window.W=await import('/js/local-work.js');window.C=await import('/js/planetary-crowd.js');VB.G.story=99;VB.G.flags.flown=1;VB.G.heat=0;VB.G.joined=false;delete VB.G.flags.won;VB.missions.start();});
 for(const [zone,place] of [['city','rows-tally'],['chandra','chandra-votive']]){
   const state=await p.evaluate(async ([zone,place])=>{const {G,P}=VB;await VB.spawnAt(place,zone);VB.env.t=.05;for(let i=0;i<35;i++)VB.step(.05);
    if(zone==='city'){const r=W.newRound();W.tickRound(r,78);for(const id of W.STOPS)W.drop(r,id);}
    else{const c=W.petitionOf();W.rule(W.verdictOf(c));}
    const pl=G.places.find(q=>q.id===place&&q.zone===zone),line=C.regionalWorkLine(zone,place,G.flags);
    const folks=pl.people.filter(a=>!a.in&&!a.down&&!a.merchant&&C.regionalWorkGreeting(a,zone,G.flags)===line).sort((a,b)=>Math.hypot(a.x-P.pos.x,a.z-P.pos.z)-Math.hypot(b.x-P.pos.x,b.z-P.pos.z));return {line,name:folks[0]?.name};},[zone,place]);
   p.ok(!!state.line&&!!state.name,'real completed work earned an applicable greeting '+zone+' '+JSON.stringify(state));
   const walked=await p.evaluate(async([zone,place,name])=>{const pl=VB.G.places.find(q=>q.id===place&&q.zone===zone),person=pl.people.find(a=>a.name===name&&!a.in&&!a.down&&!a.merchant);if(!person)return false;const q=await PILOT,ok=()=>B.prompt().includes('Talk to '+name);await q.walk(()=>({x:person.x,y:person.y,z:person.z}),ok,95);B.key('KeyW',false);B.key('ShiftLeft',false);return ok();},[zone,place,state.name]);
   p.ok(walked,'ordinary input walk to '+zone+' civilian');if(!walked)throw Error('civilian walk failed');
   const before=await p.evaluate(()=>({work:JSON.stringify(VB.G.flags.work),credits:VB.G.credits}));
   await use();if(await p.locator('.talk button.next').count())await press('.talk button.next');
   const actual=await p.locator('.talk .say').textContent();p.ok(actual===state.line,'player sees earned local greeting '+zone+' '+actual);await p.shot('regional-dialogue-'+zone+'-'+tag);
   for(let i=0;i<5&&!(await p.locator('.talk button.opt:has-text("Leave")').count());i++){if(await p.locator('.talk button.next').count())await press('.talk button.next');else await p.waitForTimeout(100);}
   await press('.talk button.opt:has-text("Leave")');await p.sim(.2);
   p.ok(await p.evaluate(before=>JSON.stringify(VB.G.flags.work)===before.work&&VB.G.credits===before.credits&&!VB.G.frozen,before),'read-only conversation with normal control restoration');
 }
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1)});
