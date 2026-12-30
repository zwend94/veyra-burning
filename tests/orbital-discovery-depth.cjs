// Initial registered Elyndra dock checkpoint only; all further chart choices,
// walking, boarding, skip-drive, final piloted approaches, survey, docking,
// turn-in, archive and Continue use normal gameplay input. No combat route.
const path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms), tap=async sel=>{await (phone?p.tap(sel):p.click(sel));await wait(170);};
 await p.evaluate(async()=>{
  VB.G.story=99;VB.G.flags.flown=1;VB.spawnAt('open-water-station','elyndra-orbit');
  window.O=await import('/js/universe.js');window.L=await import('/js/orbital-ledger.js');window.R=await import('/js/rpg.js');
  window.opState=id=>L.operationStage(VB.G.flags,'elyndra-orbit',id);
 });
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.sim(.5);
 const map=async()=>{
  await p.evaluate(()=>{B.tap('KeyM');B.sim(.2)});await wait(250);
  await p.waitForSelector('.map',{timeout:7000});
 };
 // Phone destinations are a real scrollable bottom sheet. A selected card
 // may reduce the peek list height, so use the visible sheet expander and
 // ordinary touch swipes; never force a covered Playwright locator.
 const touchDestination=async name=>{
  const inspect=()=>p.evaluate(name=>{
   const panel=document.querySelector('.map .panel-list'),list=panel?.querySelector('.places'),row=[...(list?.querySelectorAll('li')||[])].find(el=>el.querySelector('b')?.textContent===name);
   const rect=el=>{const q=el?.getBoundingClientRect();return q?{left:q.left,right:q.right,top:q.top,bottom:q.bottom,width:q.width,height:q.height}:null;};
   if(!row||!list||!panel)return {missing:name};
   const pr=rect(panel),lr=rect(list),rr=rect(row);
   const clipped={left:Math.max(0,pr.left,lr.left),right:Math.min(innerWidth,pr.right,lr.right),top:Math.max(0,pr.top,lr.top),bottom:Math.min(innerHeight,pr.bottom,lr.bottom)};
   let hit=null;
   for(const el of [row.querySelector('b'),row.querySelector('.lvl')]){
    const z=rect(el);if(!z)continue;
    const x=(z.left+z.right)/2,y=(z.top+z.bottom)/2,top=document.elementFromPoint(x,y);
    if(x>=clipped.left&&x<=clipped.right&&y>=clipped.top&&y<=clipped.bottom&&el.contains(top)){hit={x,y};break;}
   }
   return {sheet:panel.dataset.sheet,clipped,row:rr,scrollTop:list.scrollTop,scrollHeight:list.scrollHeight,clientHeight:list.clientHeight,hit};
  },name);
  let v=await inspect();console.log('TOUCH MAP target',name,JSON.stringify(v));
  for(let i=0;!v.hit&&v.sheet!=='open'&&i<2;i++){await p.locator('.map .grip').tap();await wait(250);v=await inspect();}
  // On short landscape screens the selected card can leave the destination
  // list with zero height. Use the actual card's Clear control, scrolling its
  // own viewport first if the button is below the fold. This is an existing
  // ordinary workaround, independently proven on unchanged current main.
  if(!v.hit&&v.clientHeight===0){
   const detail=()=>p.evaluate(()=>{
    const panel=document.querySelector('.map .panel-list'),card=panel.querySelector('.pick'),clear=[...card.querySelectorAll('button')].find(b=>b.textContent.trim()==='Clear');
    const rect=el=>{const r=el?.getBoundingClientRect();return r&&{left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
    if(!clear)return {missing:true};
    const pr=rect(panel),cr=rect(card),br=rect(clear),clip={left:Math.max(0,pr.left,cr.left),right:Math.min(innerWidth,pr.right,cr.right),top:Math.max(0,pr.top,cr.top),bottom:Math.min(innerHeight,pr.bottom,cr.bottom)};
    const x=(br.left+br.right)/2,y=(br.top+br.bottom)/2,hit=clear.contains(document.elementFromPoint(x,y))&&x>=clip.left&&x<=clip.right&&y>=clip.top&&y<=clip.bottom;
    return {clip,clear:br,hit:hit?{x,y}:null};
   });
   let c=await detail();
   if(!c.hit){
    const cdp=await p.context().newCDPSession(p);
    try{for(let i=0;i<5&&!c.hit&&!c.missing;i++){
     const q=c.clip;if(q.bottom-q.top<25)break;
     const down=(c.clear.top+c.clear.bottom)/2>(q.top+q.bottom)/2,x=(q.left+q.right)/2,from=down?q.bottom-8:q.top+8,to=down?q.top+8:q.bottom-8;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:from}]});
     for(let n=1;n<=6;n++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:from+(to-from)*n/6}]});await wait(35);}
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(250);c=await detail();
    }}finally{await cdp.detach();}
   }
   if(!c.hit){await p.shot('phone-map-clear-obstruction');throw Error('ordinary selected detail Clear unavailable '+JSON.stringify(c));}
   await p.touchscreen.tap(c.hit.x,c.hit.y);await wait(250);v=await inspect();
   console.log('TOUCH MAP ordinary Clear restored list',name,JSON.stringify(v));
   if(!v.clientHeight)throw Error('ordinary Clear did not restore list');
  }
  if(!v.hit){
   const cdp=await p.context().newCDPSession(p);
   try {
    for(let i=0;i<12&&!v.hit;i++){
     const q=v.clipped;if(!q||q.bottom-q.top<25||q.right-q.left<20)break;
     const down=(v.row.top+v.row.bottom)/2>(q.top+q.bottom)/2,x=(q.left+q.right)/2,from=down?q.bottom-8:q.top+8,to=down?q.top+8:q.bottom-8;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:from}]});
     for(let n=1;n<=6;n++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:from+(to-from)*n/6}]});await wait(35);}
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(250);v=await inspect();
    }
   }finally{await cdp.detach();}
  }
  console.log('TOUCH MAP final',name,JSON.stringify(v));
  if(!v.hit){await p.shot('phone-map-list-obstruction');throw Error('ordinary visible list touch unavailable '+name+' '+JSON.stringify(v));}
  await p.touchscreen.tap(v.hit.x,v.hit.y);await wait(220);
 };
 const pick=async name=>{
  if(phone)await touchDestination(name);
  else {let sel=`.map .places li:has(b:text-is("${name}")) .lvl`;await tap(sel);}
  return p.evaluate(()=>document.querySelector('.map .pick')?.innerText.replace(/\s+/g,' '));
 };
 const closeMap=()=>tap('.map header .top button:text-is("Close")');
 const start=await p.evaluate(()=>({credits:VB.G.credits,xp:R.rpgState().xp}));
 await map();
 const unknown=await pick('Cloud Reading');
 p.ok(/Unrecorded prospect/.test(unknown)&&!/out of calibration/.test(unknown)&&/90 m.*48 m\/s/.test(unknown),'chart hints at undiscovered reading without revealing lore '+unknown);await p.shot(tag+'-orbit-unrecorded');
 await closeMap();
 const walk=async pattern=>p.evaluate(async pattern=>{
  const {G,P}=VB, re=new RegExp(pattern), h=G.handles.find(h=>h.zone===G.zone&&re.test(h.label));
  const craft=G.vehicles.find(v=>v.owned&&v.parked&&v.zone===G.zone);
  const target=h?.pos || (pattern.includes('Board')&&craft?craft.pos.clone().setY(craft.pos.y-craft.D.rest):null);
  if(!target)return {ok:false,prompt:B.prompt(),missing:pattern};
  const q=await PILOT,ok=await q.walk(()=>target,()=>re.test(B.prompt()),95);
  for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);
  return {ok,prompt:B.prompt(),distance:P.pos.distanceTo(target),used:B.used};
 },pattern);
 const act=async()=>{await p.evaluate(()=>{B.tap('KeyE');B.sim(.2)});await wait(300);};
 let step=await walk('Read Open Water Observatory dispatch');p.ok(step.ok,'ordinary corridor walk to existing dispatch '+JSON.stringify(step));if(!step.ok)throw Error('dispatch inaccessible');
 await act();p.ok(await p.evaluate(()=>opState('ocean-drift')===1),'normal station contact accepts the existing peaceful dispatch');
 step=await walk('Board the Kestrel');p.ok(step.ok,'ordinary walk to parked ship '+JSON.stringify(step));if(!step.ok)throw Error('boarding inaccessible');await act();
 await p.evaluate(async()=>{for(let i=0;i<400&&VB.G.mode!=='fly';i++){B.sim(.08);if(i%20===0)await new Promise(r=>setTimeout(r,5));}});await p.sim(.4);
 p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&VB.G.veh?.owned&&VB.G.zone==='elyndra-orbit'),'normal ship boarding and automated dock departure');
 const skip=async name=>{
  await map();const text=await pick(name);await tap('.map .pick button:text-is("Skip drive")');
  const r=await p.evaluate(async()=>{
   let t=0,started=!!VB.G.skip;while(VB.G.skip&&t<12){B.sim(.08);t+=.08;if(Math.round(t/.08)%8===0)await new Promise(r=>setTimeout(r,8));}
   for(let i=0;i<17;i++)B.sim(.08);
   return {started,finished:!VB.G.skip,zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive};
  });
  p.ok(r.started&&r.finished&&r.alive&&r.mode==='fly'&&r.zone==='elyndra-orbit','normal chart skip to '+name+' '+JSON.stringify(r));if(!r.started||!r.finished)throw Error('skip failed '+name);return text;
 };
 const approach=async(id,prompt)=>p.evaluate(async([id,prompt])=>{
  const {G,P}=VB,re=new RegExp(prompt),site=O.orbitFor(G.zone).chart().places.find(x=>x.id===id),v=G.veh;
  const target=site.p.clone();let t=0;
  while(G.mode==='fly'&&P.alive&&t<50){
   const d=v.pos.distanceTo(target),speed=v.vel.length();if(d<90&&speed<=48&&re.test(B.prompt()))break;
   B.flyTo(target,Math.min(.45,Math.max(0,(d-25)/520)));B.sim(.08);t+=.08;
   if(Math.round(t/.08)%10===0)await new Promise(r=>setTimeout(r,3));
  }
  for(const k of ['KeyW','KeyS','ShiftLeft'])B.key(k,false);
  return {d:v.pos.distanceTo(target),speed:v.vel.length(),prompt:B.prompt(),ready:re.test(B.prompt()),alive:P.alive,used:B.used};
 },[id,prompt]);
 const beforeCloud=await skip('Cloud Reading');p.ok(/Unrecorded prospect/.test(beforeCloud),'uncollected site remains a real skip destination');
 let a=await approach('cloud-reading','Read the Cloud Reading');p.ok(a.ready&&a.d<90&&a.speed<=48&&a.alive,'actual slow flight to observation '+JSON.stringify(a));if(!a.ready)throw Error('survey approach');await act();
 p.ok(await p.evaluate(()=>opState('cloud-reading')===4&&R.rpgState().xp>=0),'actual interaction records discovery');
 await map();const found=await pick('Cloud Reading'),still=await pick('Reef Lens');
 p.ok(/Survey recorded/.test(found)&&/out of calibration/.test(found)&&!/vulnerable habitat coordinates/.test(still)&&/Unrecorded prospect/.test(still),'earned chart lore with other prospect still unspoiled '+JSON.stringify({found,still}));await p.shot(tag+'-orbit-unrecorded-other');await pick('Cloud Reading');await p.shot(tag+'-orbit-recorded');await closeMap();
 await skip('Released sensor canister');
 a=await approach('ocean-drift','Recover the manifest');p.ok(a.ready&&a.d<90&&a.speed<=48&&a.alive&&await p.evaluate(()=>opState('ocean-drift')===2),'real peaceful beacon acquisition and slow recovery '+JSON.stringify(a));if(!a.ready)throw Error('manifest approach');await act();
 p.ok(await p.evaluate(()=>opState('ocean-drift')===3),'actual recovery marks manifest aboard');
 await skip('Open Water Observatory');
 const dock=await p.evaluate(async()=>{
  const {G,P}=VB,pl=G.places.find(q=>q.id==='open-water-station'&&q.zone===G.zone),v=G.veh;let t=0;
  while(G.mode==='fly'&&P.alive&&t<45&&!/Dock at Open Water Observatory/.test(B.prompt())){B.flyTo(pl.mouth,.2);B.sim(.08);t+=.08;if(Math.round(t/.08)%10===0)await new Promise(r=>setTimeout(r,5));}
  return {ready:/Dock at Open Water Observatory/.test(B.prompt()),prompt:B.prompt(),d:v.pos.distanceTo(pl.mouth)};
 });p.ok(dock.ready,'actual station docking prompt '+JSON.stringify(dock));if(!dock.ready)throw Error('dock prompt inaccessible');await act();
 await p.evaluate(async()=>{for(let i=0;i<400&&VB.G.mode!=='foot';i++){B.sim(.08);if(i%20===0)await new Promise(r=>setTimeout(r,5));}});await p.sim(.2);
 p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.recoveryPlace()?.id==='open-water-station'&&VB.P.alive),'ordinary dock and disembark to registered station');
 step=await walk('Turn in the manifest');p.ok(step.ok,'physical approach to manifest counter '+JSON.stringify(step));if(!step.ok)throw Error('return counter inaccessible');await act();
 p.ok(await p.evaluate(()=>opState('ocean-drift')===4),'existing dispatch turned in normally');
 const earned=await p.evaluate(()=>({credits:VB.G.credits,xp:R.rpgState().xp,flags:JSON.stringify(VB.G.flags.orbitalOps),cargo:JSON.stringify(VB.G.cargo)}));
 p.ok(earned.credits===start.credits+540,'exact existing dispatch payment, no new economy');
 await p.sim(.3);await act();
 const next=async()=>{for(let i=0;i<12;i++){const b=p.locator('.talk .next:visible');if(await b.count())await tap('.talk .next:visible');else return;}};
 await next();const contact=await p.locator('.talk .panel').innerText();
 p.ok(/Manifest settled/.test(contact)&&/1 of 2/.test(contact),'settled dispatch exposes earned survey archive '+contact);
 await tap('.talk .opt:has-text("Review survey archive")');
 let pages=[];for(let i=0;i<12;i++){pages.push(await p.locator('.talk .say').textContent());const b=p.locator('.talk .next:visible');if(!await b.count())break;await tap('.talk .next:visible');}
 const archive=pages.join(' ');p.ok(/1 of 2/.test(archive)&&/out of calibration/.test(archive)&&!/vulnerable habitat coordinates/.test(archive),'archive shows only earned reading '+archive);await p.shot(tag+'-orbit-archive');
 await tap('.talk .opt:has-text("Back to dispatch")');await next();
 const returned=await p.locator('.talk .panel').innerText();
 p.ok(/Manifest settled/.test(returned)&&/Review survey archive/.test(returned),'archive Back restores the settled dispatch menu '+returned);
 await tap('.talk .panel header button:text-is("Leave")');await p.sim(.2);
 const reread=await p.evaluate(()=>({credits:VB.G.credits,xp:R.rpgState().xp,flags:JSON.stringify(VB.G.flags.orbitalOps),cargo:JSON.stringify(VB.G.cargo)}));
 p.ok(JSON.stringify(earned)===JSON.stringify(reread)&&await p.evaluate(()=>!VB.G.frozen&&VB.G.mode==='foot'&&VB.P.alive),'archive is read-only, no reward duplication and controls restored');
 // The existing settled desk now offers its ordinary daily standing run.
 // No synthetic operation flags, position changes, combat wins or reward grants.
 const standing=()=>p.evaluate(async()=>{
  const G=VB.G,J=await import('/js/journal.js'),rows=O.orbitFor('elyndra-orbit').chart().places;
  return {stage:L.operationStage(G.flags,'elyndra-orbit','ocean-drift-run'),day:L.runDay(G.flags,'elyndra-orbit','ocean-drift-run'),point:rows.find(s=>s.id==='ocean-drift-run')?.p.toArray()??null,storyPoint:rows.find(s=>s.id==='ocean-drift')?.p.toArray(),credits:G.credits,xp:R.rpgState().xp,standing:R.rpgState().standing.traders??0,mods:[...G.mods],cargo:JSON.stringify(G.cargo),notes:J.journalSave().log.filter(v=>/returned a standing manifest/.test(v.text)).length};
 });
 const beforeRun=await standing();
 p.ok(beforeRun.stage===0&&beforeRun.day===0,'completed story has no preseeded daily run');
 await act();await next();
 p.ok(await p.locator('.talk .opt:has-text("Take today")').count()===1,'actual settled desk offers one daily standing run');
 await tap('.talk .opt:has-text("Take today")');
 const posted=await standing();
 p.ok(posted.stage===1&&posted.day>0&&posted.point&&JSON.stringify(posted.point)!==JSON.stringify(posted.storyPoint)&&posted.credits===beforeRun.credits,'ordinary daily acceptance records day and distinct chart point, no upfront reward '+JSON.stringify(posted));
 step=await walk('Board the Kestrel');p.ok(step.ok,'actual walk to board for standing run '+JSON.stringify(step));if(!step.ok)throw Error('daily boarding inaccessible');await act();
 await p.evaluate(async()=>{for(let i=0;i<400&&VB.G.mode!=='fly';i++){B.sim(.08);if(i%20===0)await new Promise(r=>setTimeout(r,5));}});
 await p.sim(.4);p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&VB.G.veh?.owned&&VB.P.alive),'ordinary daily departure');
 await skip('Released sensor canister (standing run)');
 a=await approach('ocean-drift-run','Recover the manifest');p.ok(a.ready&&a.d<90&&a.speed<=48&&a.alive&&await p.evaluate(()=>opState('ocean-drift-run')===2),'actual standing beacon and slow recovery '+JSON.stringify(a));if(!a.ready)throw Error('standing approach inaccessible');await act();
 p.ok(await p.evaluate(()=>opState('ocean-drift-run')===3),'ordinary daily manifest aboard');
 await skip('Open Water Observatory');
 const dailyDock=await p.evaluate(async()=>{
  const {G,P}=VB,pl=G.places.find(q=>q.id==='open-water-station'&&q.zone===G.zone),v=G.veh;let t=0;
  while(G.mode==='fly'&&P.alive&&t<45&&!/Dock at Open Water Observatory/.test(B.prompt())){B.flyTo(pl.mouth,.2);B.sim(.08);t+=.08;if(Math.round(t/.08)%10===0)await new Promise(r=>setTimeout(r,5));}
  return {ready:/Dock at Open Water Observatory/.test(B.prompt()),prompt:B.prompt(),d:v.pos.distanceTo(pl.mouth)};
 });p.ok(dailyDock.ready,'actual return docking prompt '+JSON.stringify(dailyDock));if(!dailyDock.ready)throw Error('daily return dock inaccessible');await act();
 await p.evaluate(async()=>{for(let i=0;i<400&&VB.G.mode!=='foot';i++){B.sim(.08);if(i%20===0)await new Promise(r=>setTimeout(r,5));}});await p.sim(.2);
 p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.recoveryPlace()?.id==='open-water-station'&&VB.P.alive),'ordinary standing return and disembark');
 step=await walk('Check Open Water Observatory dispatch');p.ok(step.ok,'ordinary return to actual standing desk '+JSON.stringify(step));if(!step.ok)throw Error('standing return inaccessible');await act();
 const paid=await standing();
 p.ok(paid.stage===4&&paid.day===posted.day&&paid.point===null&&paid.credits===beforeRun.credits+216&&paid.xp===beforeRun.xp+36&&paid.standing===beforeRun.standing+1&&JSON.stringify(paid.mods)===JSON.stringify(beforeRun.mods)&&paid.cargo===beforeRun.cargo&&paid.notes===beforeRun.notes+1,'ordinary daily turn-in pays exact 40% credits/XP, +1 standing and one note, no module or cargo '+JSON.stringify(paid));
 await p.shot(tag+'-standing-run-settled');
 await p.sim(.25);await act();await next();
 p.ok(await p.locator('.talk .opt:has-text("Take today")').count()===0&&/Today.s standing run is settled/i.test(await p.locator('.talk .panel').innerText()),'actual same-day desk refuses another run');
 await tap('.talk .panel header button:text-is("Leave")');await p.sim(.2);
 p.ok(JSON.stringify(paid)===JSON.stringify(await standing()),'same-day contact is read-only and cannot duplicate standing reward');
 const stats=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
 const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
 p.ok(Object.keys(limits).every(k=>stats[k]!=null&&stats[k]<=limits[k]),'unchanged strict resource sample at settled dispatch '+JSON.stringify(stats));
 await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await tap('button:has-text("Continue")');await wait(500);await p.sim(.4);
 await p.waitForFunction(()=>{VB.step(1/30);return VB.G.zone==='elyndra-orbit'&&VB.G.mode==='foot'&&!VB.G.crossing&&!VB.ui.isOpen()},null,{polling:50,timeout:30000});
 await p.evaluate(async()=>{window.O=await import('/js/universe.js');window.L=await import('/js/orbital-ledger.js');window.R=await import('/js/rpg.js');window.opState=id=>L.operationStage(VB.G.flags,'elyndra-orbit',id);});
 await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:10000});
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.sim(.4);
 const restored=await p.evaluate(()=>{const G=VB.G,rows=O.orbitFor('elyndra-orbit').chart().places;return {zone:G.zone,credits:G.credits,xp:R.rpgState().xp,manifest:L.operationStage(G.flags,'elyndra-orbit','ocean-drift'),cloud:rows.find(s=>s.id==='cloud-reading').what,reef:rows.find(s=>s.id==='reef-lens').what};});
 p.ok(restored.zone==='elyndra-orbit'&&restored.manifest===4&&restored.cloud==='Survey recorded'&&restored.reef==='Unrecorded prospect'&&restored.credits===paid.credits&&restored.xp===paid.xp,'Continue preserves exact original chart knowledge and standing reward '+JSON.stringify(restored));
 p.ok(JSON.stringify(paid)===JSON.stringify(await standing()),'actual Continue restores settled daily record, accepted day and once-only reward');
 step=await walk('Check Open Water Observatory dispatch');p.ok(step.ok,'ordinary post-Continue dispatch approach '+JSON.stringify(step));if(!step.ok)throw Error('restored desk inaccessible');
 await act();await next();p.ok(await p.locator('.talk .opt:has-text("Take today")').count()===0,'same-day Continue cannot reaccept the settled run');await tap('.talk .panel header button:text-is("Leave")');await p.sim(.2);
 // Controlled UTC clock advancement in the isolated test only; all gameplay
 // choices remain real and the new day must not grant a second reward yet.
 await p.evaluate(day=>{window.restoreStandingClock=Date.now;Date.now=()=>day*864e5+1000;},posted.day+1);
 try {
  await act();await next();p.ok(await p.locator('.talk .opt:has-text("Take today")').count()===1,'next UTC day actually posts a new ordinary offer');await tap('.talk .opt:has-text("Take today")');
  const nextDay=await standing();
  p.ok(nextDay.stage===1&&nextDay.day===posted.day+1&&nextDay.point&&JSON.stringify(nextDay.point)!==JSON.stringify(posted.point)&&JSON.stringify(nextDay.storyPoint)===JSON.stringify(posted.storyPoint)&&nextDay.credits===paid.credits&&nextDay.xp===paid.xp&&nextDay.standing===paid.standing&&nextDay.notes===paid.notes,'ordinary next UTC day accepts distinct run with no premature reward '+JSON.stringify(nextDay));
 } finally {await p.evaluate(()=>{Date.now=window.restoreStandingClock;});}
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1)});
