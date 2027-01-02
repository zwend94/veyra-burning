// Emberstrand actual shared heat chart: real sampled observations, ordinary
// station and paid research interactions, Format-2 Continue, unchanged budgets.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.evaluate(()=>{window.movementKeys=0;addEventListener('keydown',e=>{if(/^Key[WASD]$/.test(e.code))window.movementKeys++;});});
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const walk=async(goal,label='')=>p.evaluate(async([goal,label])=>{
  const pilot=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(label?2.9:1.85)&&(!label||B.prompt().includes(label));
  return await pilot.walk(()=>at,stop,100);
 },[goal,label]);
 const go=async pts=>{for(const pt of pts){const ok=await walk(pt);const at=await p.evaluate(()=>VB.P.pos.toArray().map(n=>+n.toFixed(1)));p.ok(ok,'ordinary path '+pt.join(',')+' '+JSON.stringify(at));assert.ok(ok);}};
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 const tap=async el=>{await el.waitFor({timeout:7000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const choose=async t=>{const next=p.locator('.talk .next');if(await next.isVisible())await tap(next);await tap(p.locator('.talk .opts button').filter({hasText:t}));};
 const speak=async(goal,label,choice)=>{const ok=await walk(goal,label);p.ok(ok,'ordinary '+label);assert.ok(ok);await use();await choose(choice);};
 const stats=async n=>{
  await run(1.5);await wait(900);await run(.3);await p.shot('elyndra-harbour-'+tag+'-'+n);
  const s=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  console.log('STATS',tag,n,JSON.stringify(s));
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(lim).every(k=>s[k]!=null&&s[k]<=lim[k]),'unchanged strict '+n+' '+JSON.stringify(s));
 };

 await p.evaluate(async()=>{
   const {G,enter,step}=VB,wait=ms=>new Promise(r=>setTimeout(r,ms));
   const settle=async()=>{for(let i=0;i<300&&G.crossing;i++)await wait(20);if(G.crossing)throw Error('transition not settled');};
   enter(G.vehicles.find(v=>v.owned));G.api.toSpace();await settle();G.api.openMap();await wait(250);
   const row=[...document.querySelectorAll('.places li')].find(li=>li.querySelector('b')?.textContent==='Elyndra');
   const btn=[...(row?.querySelectorAll('button')||[])].find(b=>/skip drive/i.test(b.textContent));if(!btn)throw Error('no Elyndra skip');btn.click();await wait(300);
   for(let i=0;i<900&&G.skip;i++){step(1/60);if(i%30===0)await wait(0);}if(G.zone!=='elyndra-orbit')throw Error('skip failed '+G.zone);
 });

 await p.evaluate(async()=>{const {G,step}=VB,wait=ms=>new Promise(r=>setTimeout(r,ms));const {surfaceFor}=await import('/js/universe.js'),planet=surfaceFor('elyndra');G.veh.pos.copy(planet.center);G.veh.pos.z+=planet.entryRadius-10;G.veh.vel.set(0,0,0);for(let i=0;i<3&&!G.crossing;i++)step(1/60);for(let i=0;i<300&&G.crossing;i++)await wait(20);if(G.zone!=='elyndra'||G.crossing)throw Error('descent failed '+G.zone);for(let i=0;i<45;i++)step(1/30);await VB.spawnAt('emberstrand-harbour','elyndra');});
 await p.settleScene();
 p.ok(await p.evaluate(()=>VB.G.zone==='elyndra'&&VB.G.mode==='foot'&&VB.G.last==='emberstrand-harbour'&&Math.hypot(VB.P.pos.x+564,VB.P.pos.z-806)<3),'actual loaded Emberstrand arrival');
 const data=await p.evaluate(async()=>{const {ventReadings}=await import('/js/elyndra-harbour-state.js'),{VENTS}=await import('/js/elyndra-harbour-data.js');return {day:Math.floor(Date.now()/86400000),readings:ventReadings(Math.floor(Date.now()/86400000)),vents:VENTS,credits:VB.G.credits};});
 const board=async(mask,filed,label)=>{
  // Fixed witnessed camera inside actual station after the ordinary walk.
  await run(.65);
  const v=await p.evaluate(async()=>{const {liveDisplayStats}=await import('/js/live-displays.js');const {cam,draw,renderer}=VB;cam.position.set(-521,6.8,793);cam.lookAt(-521,5.2,781);cam.updateMatrixWorld();draw();const s=liveDisplayStats(),i=renderer.info;return {page:s.pages.find(x=>x?.title==='TIDE & EMBER · VENT SURVEY'),showing:s.showing,draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(2):null};});
  assert.ok(v.showing.includes('elyndra:emberstrand-vent-survey'),'actual shared atlas holder');
  assert.equal(v.page?.sub,filed?'FILED · 3/3':`${[0,1,2].filter(i=>mask&1<<i).length}/3 SAMPLES · TODAY`);
  assert.deepEqual(v.page.rows,data.readings.map((r,i)=>[r.name,mask&1<<i?`${r.heat.toFixed(1)} °C · ${r.sulphur} ppm`:'Awaiting sample',mask&1<<i?'':'dim']));
  console.log('ACTUAL BOARD',tag,label,JSON.stringify(v));
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};
  assert.ok(Object.keys(lim).every(k=>v[k]!=null&&v[k]<=lim[k]),'unchanged station ceilings '+JSON.stringify(v));
  await p.shot('emberstrand-heat-'+tag+'-'+label);
 };
 const station=async()=>{await go([[-521,4,806],[-521,4,795],[-521,4,791]]);};
 const exit=async()=>{await go([[-521,4,795],[-521,4,806]]);};
 await station();await board(0,false,'before');await exit();
 await go([[-569,4,806]]);await speak(data.vents[0].at,'Sample the '+data.vents[0].name,'Take a sample');assert.equal(await p.evaluate(()=>VB.G.flags.elyndra?.harbour?.vents?.mask),1);
 await go([[-569,4,806]]);await station();await board(1,false,'partial');await exit();
 await go([[-566,4,806],[-566,4,821]]);await speak(data.vents[1].at,'Sample the '+data.vents[1].name,'Take a sample');assert.equal(await p.evaluate(()=>VB.G.flags.elyndra.harbour.vents.mask),3);
 await go([[-566,4,821],[-566,4,806],[-495,4,806]]);await speak(data.vents[2].at,'Sample the '+data.vents[2].name,'Take a sample');assert.equal(await p.evaluate(()=>VB.G.flags.elyndra.harbour.vents.mask),7);
 await go([[-495,4,806]]);await station();await board(7,false,'sampled');
 const hot=data.readings.find(r=>r.hot);await speak([-521,4,784],'Use the station research bench','Flag the '+hot.name+' as running hot');
 const paid=await p.evaluate(()=>({credits:VB.G.credits,vent:VB.G.flags.elyndra.harbour.vents}));
 assert.deepEqual(paid.vent,{day:data.day,mask:7,done:true});assert.equal(paid.credits,data.credits+130);
 await board(7,true,'filed');await use();const next=p.locator('.talk .next');if(await next.isVisible())await tap(next);
 assert.equal(await p.locator('.talk .opts button').filter({hasText:'running hot'}).count(),0,'no repeat payout offer');await tap(p.locator('.talk .opts button').filter({hasText:'Leave'}));
 assert.ok(await p.evaluate(()=>!window.movementKeys&&(!B.used||B.used.stick===1))||!phone,'ordinary touch locomotion');
 await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await tap(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForTimeout(900);await run(.5);await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.G.crossing,null,{polling:50,timeout:20000});await p.settleScene();
 const continued=await p.evaluate(()=>({credits:VB.G.credits,vent:VB.G.flags.elyndra?.harbour?.vents,last:VB.G.last,zone:VB.G.zone}));
 assert.deepEqual(continued,{...paid,last:'emberstrand-harbour',zone:'elyndra'});console.log('CONTINUE',tag,JSON.stringify(continued));
 assert.equal(p.errs.length,0);
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true}).catch(e=>{console.error(e);process.exit(1);});
