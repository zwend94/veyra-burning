// Registered Halden arrival only; all journey/mentor/chime/exit via normal
// walking and keyboard or native touch controls, no teleport into sanctuary.
const path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms),run=s=>p.sim(s,1/30),press=async sel=>{await(phone?p.tap(sel):p.click(sel));await wait(220);};
 const input=async(key,touch)=>{if(phone)await p.tap('[data-act="'+touch+'"]');else await p.keyboard.press(key);await run(.2);await wait(250);};
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;delete VB.G.flags.hush;VB.missions.start();VB.spawnAt('halden','city');window.S=await import('/js/halden-sanctuary-plan.js');window.W=await import('/js/world.js');window.R=await import('/js/rpg.js');});await run(.5);
 const walk=async(x,z,re='')=>{const r=await p.evaluate(async([x,z,re,phone])=>{const {P,G}=VB,q=await PILOT,at={x,y:0,z},ok=()=>Math.hypot(P.pos.x-x,P.pos.z-z)<(re?2.6:1.65)&&(!re||new RegExp(re).test(B.prompt()));
 const originalFace=B.face,originalStep=VB.step,flags=G.flags,losses=[],hasChime=()=>G.handles.some(h=>/Listen at .*chime/.test(h.label));
 // Trace any handle loss. For desktop, walk from avatar coordinates:
 // the shoulder camera is offset (see glassway-walk.cjs), and existing
 // cancellation when the player leaves the actual court must remain intact.
 VB.step=(dt)=>{const had=hasChime(),before=P.body.p.toArray();originalStep(dt);if(had&&!hasChime())losses.push({before,after:P.body.p.toArray(),inside:S.sanctuaryInside(P.body.p),zone:G.zone,mode:G.mode,alive:P.alive,prologue:!!G.prologueActive,sameFlags:flags===G.flags});};
 if(!phone)B.face=(x,y,z)=>{const dx=x-P.pos.x,dz=z-P.pos.z,error=B.ang(P.camYaw,Math.atan2(-dx,-dz));B.look(-error/(.0022*G.sens),0);return Math.abs(error);};
 try{await q.walk(()=>at,ok,100);}finally{B.face=originalFace;VB.step=originalStep;B.key('KeyW',false);B.key('ShiftLeft',false);}return {ok:ok(),point:P.pos.toArray(),body:P.body.p.toArray(),speed:Math.hypot(P.body.v.x,P.body.v.z),prompt:B.prompt(),zone:VB.G.zone,mode:VB.G.mode,alive:P.alive,prologue:!!VB.G.prologueActive,losses,handles:VB.G.handles.filter(h=>/chime/i.test(h.label)).map(h=>({label:h.label,pos:h.pos.toArray(),radius:h.r}))}},[x,z,re,phone]);p.ok(r.ok,'ordinary walk '+x+','+z+' '+JSON.stringify(r));if(!r.ok){await p.shot('court-failed-walk-'+tag);throw Error('walk blocked '+JSON.stringify(r));}await run(.4);};
 const pick=async name=>{for(let i=0;i<7;i++){const el=p.locator('.talk button.opt:has-text("'+name+'")');if(await el.isVisible()){await press('.talk button.opt:has-text("'+name+'")');return;}if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await wait(150);}throw Error('missing dialogue '+name);};
 const measure=async label=>{const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(limits).every(k=>m[k]!=null&&m[k]<=limits[k]),'unchanged strict resource limits '+label+' '+JSON.stringify(m));};
 await input('KeyM','map');p.ok(await p.locator('.places li').filter({hasText:'The Listening Court'}).count()===1,'real map destination');await press('.map header .top button:text-is("Close")');await run(.2);
 // Native Halden east pad -> street x232 -> actual north rail opening.
 for(const [x,z] of [[276,160],[276,184],[232,184],[232,136],[232,88],[232,43.5],[232,31]])await walk(x,z);
 p.ok(await p.evaluate(()=>VB.G.zone==='city'&&VB.G.mode==='foot'&&VB.P.pos.z<40&&VB.P.alive),'physically crossed Halden north edge; no teleport');
 const mounts=()=>p.evaluate(()=>{const out=[];W.zoneRoot('city').traverse(o=>{if(S.SANCTUARY_MODELS.some(r=>r.id===o.userData.placementId&&r.at[0]===o.position.x&&r.at[1]===o.position.z))out.push(o.userData.placementId)});return out;});
 for(let i=0;i<30&&(await mounts()).length!==9;i++){await wait(150);await run(.1);}p.ok((await mounts()).length===9,'all nine original registered GLB placements mounted');await p.shot('listening-court-entry-'+tag);await measure('entry');
 await walk(245,31);await walk(245,34,'Talk to Keeper Neret');await input('KeyE','act');await pick('Begin the three-chime practice');
 console.log('round directly after selection',JSON.stringify(await p.evaluate(()=>({open:VB.ui.isOpen(),body:VB.P.body.p.toArray(),handles:VB.G.handles.filter(h=>/chime/i.test(h.label)).map(h=>({label:h.label,pos:h.pos.toArray()}))}))));
 const before=await p.evaluate(()=>({cr:VB.G.credits,xp:R.rpgState().xp,hush:!!VB.G.flags.hush,story:VB.G.story}));
 await walk(245,30);await walk(232,30);await walk(207,30.9,'Listen at Arrival chime');await input('KeyE','act');await run(2.6);
 await walk(232,30);await walk(232,19);await p.shot('listening-court-nave-'+tag);await measure('nave');await walk(232,8);await walk(236,7.1,'Listen at Hall chime');await input('KeyE','act');await run(3.3);
 await walk(244,7);await walk(246,12);await walk(250,11.1,'Listen at Archive chime');await input('KeyE','act');await run(3.8);p.ok(await p.evaluate(()=>!VB.G.handles.some(h=>/^Listen at .*chime/.test(h.label))),'three physical quiet intervals complete');
 await walk(246,14,'Talk to Sivi');await input('KeyE','act');p.ok(/Listener student/.test(await p.locator('.talk').innerText()),'real student dialogue');await press('.talk header button:text-is("Leave")');await run(.2);await p.shot('listening-court-archive-'+tag);
 await walk(246,30);await walk(245,34,'Talk to Keeper Neret');await input('KeyE','act');p.ok(/heard all three intervals/i.test(await p.locator('.talk .say').textContent()),'mentor acknowledges completed practice');await pick('Begin the three-chime practice');
 await walk(245,30);await walk(232,30);await walk(232,43.5);p.ok(await p.evaluate(()=>!VB.G.handles.some(h=>/^Listen at .*chime/.test(h.label))),'leaving cancels repeated practice');
 p.ok(await p.evaluate(b=>VB.G.credits===b.cr&&R.rpgState().xp===b.xp&&!!VB.G.flags.hush===b.hush&&VB.G.story===b.story&&!VB.G.frozen,before),'practice never changes currency XP Hush story or controls');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1)});
