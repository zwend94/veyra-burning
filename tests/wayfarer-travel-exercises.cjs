// Staged location/owned craft fixtures, actual physical terminal and gameplay
// inputs. Neither native gameplay event nor lesson completion is injected.
const assert=require('node:assert/strict');
const path=require('node:path');
const {open}=require('./lib.cjs');
const phone=process.argv[2]==='phone';
(async()=>{
 const init=()=>{if(!localStorage.getItem('veyra-burning-2-slot1')){
   localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
   localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'cinder',lastZone:'space',ship:'kestrel',owned:['kestrel'],credits:50000,flags:{orbit:1,flown:1}}));
 }};
 const [b,p]=await open({w:phone?844:1280,h:phone?390:720,touch:phone,tap:phone,freePointer:true,init:[init]});
 const press=async e=>{await p.waitForTimeout(240);if(phone)await e.tap();else await e.click();await p.sim(.18);};
 const act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.25);};
 const receipt=()=>p.evaluate(async()=>{const {tutorialExercises}=await import('/js/tutorial-exercises.js');return tutorialExercises.progress(VB.G.flags);});
 const dialog=p.getByRole('dialog',{name:'Wayfarer’s Codex',exact:true});
 let refusals=0;
 const lesson=id=>dialog.locator('[data-exercise="wayfarer-'+id+'"]');
 const terminal=async(place,zone)=>{
   await p.evaluate(async([place,zone])=>await VB.spawnAt(place,zone),[place,zone]);await p.settleScene();
   await p.evaluate(async([place,zone])=>{const site=VB.wayfarerLocations().find(q=>q.id==='wayfarer:'+zone+':'+place);if(!site)throw Error('missing physical archive '+place);const {placePlayer}=await import('/js/player.js');placePlayer(site.p.x,site.p.y,site.p.z,site.yaw+Math.PI);},[place,zone]);
   await p.sim(.15);
   const reach=await p.evaluate(async()=>{const {interaction}=await import('/js/player.js'),h=VB.G.handles.find(h=>h.kind==='wayfarer'&&h.zone===VB.G.zone);return {prompt:interaction()?.kind??null,can:h?.canUse(),dist:VB.P.pos.distanceTo(h.pos),feet:VB.P.body.p.y,at:h.pos.y};});
   if(!reach.can){
     // At this exact approach the parked hire can lift the player onto its
     // roof. The real prompt must now be absent (same strict reach as callback).
     // Walk off to clear same-floor support using the original controller.
     assert.ok(reach.dist>=3.1&&reach.prompt!=='wayfarer',JSON.stringify(reach));refusals++;console.log('INACCESSIBLE ARCHIVE REFUSED',JSON.stringify(reach));
     const goals=await p.evaluate(async()=>{const {groundAt,solid}=await import('/js/world.js'),h=VB.G.handles.find(h=>h.kind==='wayfarer'&&h.zone===VB.G.zone),q=h.pos,out=[];
       for(const r of [.8,1.2,1.6,2,2.4,2.65])for(let i=0;i<12;i++){
         const angle=i*Math.PI/6,x=q.x+Math.cos(angle)*r,z=q.z+Math.sin(angle)*r,y=groundAt(x,q.y+1.2,z);
         if(!Number.isFinite(y)||Math.abs(y-q.y)>.4||solid(x,y+.9,z,.32,.86).length)continue;
         out.push([x,y,z]);
       }return out;
     });assert.ok(goals.length,'nearby accessible floor rather than remote terminal activation');
     if(!await p.evaluate(()=>!!window.B?.inp)){await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp);if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});}
     const walked=await p.evaluate(async goals=>{const {interaction}=await import('/js/player.js'),start=VB.P.pos.clone(),traces=[];
       const sample=()=>{const it=interaction(),h=VB.G.handles.find(h=>h.kind==='wayfarer'&&h.zone===VB.G.zone);return {ok:it?.kind==='wayfarer'&&VB.P.body.ground&&Math.abs(VB.P.body.p.y-h.pos.y)<=.8,prompt:it?.t,can:h?.canUse(),dist:VB.P.pos.distanceTo(h.pos),pos:VB.P.pos.toArray(),feet:VB.P.body.p.y,at:h.pos.y,ground:VB.P.body.ground};};
       let spent=0;
       for(const q of goals){
         for(let t=0;t<4;t+=.06){
           if(sample().ok)break;
           const err=B.face(q[0],q[1]+1.1,q[2],.8),d=Math.hypot(VB.P.pos.x-q[0],VB.P.pos.z-q[2]);B.key('KeyW',err<.25&&d>.2);B.sim(.06);spent+=.06;
           if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));
         }
         B.key('KeyW',false);B.sim(.24);const x=sample();traces.push(x);if(x.ok||spent>35)break;
       }return {...sample(),walked:start.distanceTo(VB.P.pos),used:B.used,blocked:B.blocked,traces};
     },goals);
     assert.ok(walked.ok&&walked.walked>.5,'walked off obstruction to actual physical archive reach: '+JSON.stringify(walked));if(phone)assert.ok(walked.used?.stick,'actual touch thumb movement');console.log('ACCESSIBLE SAME FLOOR ROUTE',JSON.stringify(walked));
   }
   assert.equal(await p.evaluate(async()=>(await import('/js/player.js')).interaction()?.kind),'wayfarer');
   let contact=null;
   if(phone){
     // Keep the real Use touch down across a stepped simulation frame. This
     // matches a normal player tap without a stopped-RAF browser coalescing
     // rapid adjacent pointer gestures after a driving-mode transition.
     const box=await p.locator('#touch [data-act="act"]').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
     const before=await p.evaluate(async()=>{const {down}=await import('/js/input.js');return down('act');});
     const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
     const held=await p.evaluate(async()=>{const {down}=await import('/js/input.js');return down('act');});
     await p.sim(.12);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();await p.sim(.13);
     contact={before,held,after:await p.evaluate(async()=>{const {down}=await import('/js/input.js');return down('act');})};
     assert.ok(!contact.before&&contact.held&&!contact.after,'actual Use contact transition '+JSON.stringify(contact));
   }else await act();
   try{await dialog.waitFor({timeout:5000});}catch(error){
     console.log('ARCHIVE CONTACT',JSON.stringify(contact));console.log('ARCHIVE ACTION',JSON.stringify(await p.evaluate(async()=>{const {inp}=await import('/js/input.js'),{interaction}=await import('/js/player.js'),el=document.querySelector('[data-act="act"]'),box=el?.getBoundingClientRect(),top=box&&document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);return {zone:VB.G.zone,mode:VB.G.mode,frozen:VB.G.frozen,alive:VB.P.alive,prompt:interaction()?.t,rendered:document.querySelector('.msgs .prompt')?.textContent,modal:VB.ui.isOpen(),body:document.body.className,top:top?.outerHTML?.slice(0,250),touch:inp.touch,thr:inp.thr,ty:inp.ty};})));await p.shot('travel-archive-refusal-'+(phone?'phone':'desktop'));throw error;
   }await p.waitForTimeout(240);
   const tab=dialog.locator('header').getByRole('button',{name:/^Practice/});if(await tab.isVisible())await press(tab);
   await dialog.locator('.practice-list').waitFor({state:'visible'});
 };
 const start=async(id,place,zone)=>{await terminal(place,zone);await press(lesson(id).getByRole('button',{name:'Start practice',exact:true}));await dialog.waitFor({state:'hidden'});assert.equal((await receipt()).active,'wayfarer-'+id);};
 const confirm=async(id,place,zone)=>{assert.ok((await receipt()).completed.includes('wayfarer-'+id),id+' receipt');await terminal(place,zone);assert.equal(await lesson(id).getAttribute('data-status'),'complete');await press(dialog.getByRole('button',{name:'Close',exact:true}));};
 const boardCraft=async()=>{
   await p.evaluate(async()=>{const {myShip,placePlayer}=await import('/js/player.js'),v=myShip(),{groundAt}=await import('/js/world.js');if(!v?.parked)throw Error('missing parked owned craft');
     // Existing berth/pad approach, not a forced boarding action.
     for(const [dx,dz] of [[2,0],[-2,0],[0,3],[0,-3],[0,0]]){const x=v.pos.x+dx,z=v.pos.z+dz,y=groundAt(x,v.pos.y+1,z);if(!Number.isFinite(y))continue;placePlayer(x,y,z,0);if((await import('/js/player.js')).interaction()?.t.startsWith('Board'))break;}window.practiceCraft=v;});
   await p.sim(.2);assert.match(await p.locator('.msgs .prompt').textContent(),/Board/);await act();await p.sim(5.5);assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
 };
 const hire=async()=>{
   await p.evaluate(async()=>{const {height}=await import('/js/habes-data.js'),{placePlayer}=await import('/js/player.js');placePlayer(45,height(45,82),82,0);});
   let taxi=false;for(let i=0;i<40&&!taxi;i++){await p.sim(.25);await p.waitForTimeout(100);taxi=await p.evaluate(()=>VB.G.vehicles.some(v=>v.type==='transport-ground-street-taxi'));}
   assert.ok(taxi,'native promoted taxi');
   await p.evaluate(async()=>{const v=VB.G.vehicles.find(v=>v.type==='transport-ground-street-taxi'),{placePlayer}=await import('/js/player.js');placePlayer(v.pos.x+2,v.pos.y-v.D.rest,v.pos.z,0);});
   await p.sim(.2);await act();const talk=p.locator('.talk');
   for(let i=0;i<8&&!await talk.locator('.opts').isVisible();i++){const next=talk.locator('.next');if(await next.isVisible())await press(next);else await p.waitForTimeout(150);}
   const pick=talk.locator('.opts button').filter({hasText:/Hire for|Board/}).first();await pick.waitFor({timeout:10000});await press(pick);
   assert.equal(await p.evaluate(()=>VB.G.mode),'drive');
 };
 try{
   await press(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();
   await start('orbital-docking','cinder','space');await boardCraft();
   // A genuine boarding/departure; if needed stage a safe approach near the
   // already registered mouth, then let the real docking computer complete.
   await p.evaluate(async()=>{const v=VB.G.veh,pl=VB.G.places.find(p=>p.id==='cinder'&&p.zone==='space');if(!pl?.mouth)throw Error('missing Cinder mouth');if(v.pos.distanceTo(pl.mouth)>=850)v.pos.copy(pl.mouth).z+=250;v.vel.set(0,0,0);v.thr=0;(await import('/js/player.js')).sync(v);});
   await p.sim(.15);assert.match(await p.locator('.msgs .prompt').textContent(),/Dock at Cinder/);assert.equal((await receipt()).active,'wayfarer-orbital-docking');
   await act();assert.equal((await receipt()).active,'wayfarer-orbital-docking','opening docking animation not a successful arrival');
   await p.sim(10);assert.ok(await p.evaluate(()=>VB.G.mode==='foot'&&window.practiceCraft.parked&&VB.G.vehicles.includes(window.practiceCraft)&&VB.G.api.dockedAt()==='cinder'));
   await confirm('orbital-docking','cinder','space');
   await start('surface-landing','ashwater','kharuun');await boardCraft();
   await p.evaluate(async()=>{const pl=VB.G.places.find(p=>p.id==='ashwater'),pad=pl?.pads?.[0],v=VB.G.veh,{groundAt}=await import('/js/world.js');if(!pad)throw Error('missing landing pad');v.pos.set(pad.x,groundAt(pad.x,pad.y+5,pad.z)+20,pad.z);v.vel.set(0,0,0);v.thr=0;v.q.set(0,0,0,1);(await import('/js/player.js')).sync(v);});
   await p.sim(.12);assert.match(await p.locator('.msgs .prompt').textContent(),/Land/);await act();assert.equal((await receipt()).active,'wayfarer-surface-landing','landing animation start not a receipt');
   await p.sim(3.5);assert.ok(await p.evaluate(()=>VB.G.mode==='foot'&&window.practiceCraft.parked&&VB.G.vehicles.includes(window.practiceCraft)));
   await confirm('surface-landing','ashwater','kharuun');
   await start('ground-drive','glassmere','habes');await hire();
   await p.sim(.5);assert.equal((await receipt()).active,'wayfarer-ground-drive','idle & boarding deny movement receipt');
   const before=await p.evaluate(()=>VB.G.veh.pos.toArray());
   if(phone){
     // Use one real CDP thumb contact and release it before dismounting. The
     // generic bot's throttle latch persists through mode changes, so it is
     // not a suitable driver for this drive-to-foot archive transition.
     const box=await p.locator('#tl-thr').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5;
     const owns=await p.evaluate(([x,y])=>document.querySelector('#tl-thr').contains(document.elementFromPoint(x,y)),[x,y]);assert.ok(owns,'visible unobstructed ground throttle');
     const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
     const speedY=box.y+box.height-14-.45*(box.height-28);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:speedY}]});
     await p.sim(2.8);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
   }else{await p.keyboard.down('KeyW');await p.sim(2.8);await p.keyboard.up('KeyW');}
   assert.ok(await p.evaluate(a=>Math.hypot(VB.G.veh.pos.x-a[0],VB.G.veh.pos.z-a[2])>8,before),'actual controller moved over eight metres');
   await act();assert.equal(await p.evaluate(()=>VB.G.mode),'foot');await confirm('ground-drive','glassmere','habes');
   await start('ground-exit','glassmere','habes');await hire();assert.equal((await receipt()).active,'wayfarer-ground-exit','entering not exiting');
   await act();assert.equal(await p.evaluate(()=>VB.G.mode),'foot');await confirm('ground-exit','glassmere','habes');
   assert.equal((await receipt()).completed.length,4);if(phone)assert.ok(refusals>0,'same phone fixture reproduces obstructed reach refusal');assert.equal(p.errs.length,0);
   console.log('PASS native orbit docking, surface landing, ground driving and safe dismount receipts',phone?'touch':'desktop');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
