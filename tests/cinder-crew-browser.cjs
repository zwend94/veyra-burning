// Registered Long Patience start checkpoint, then actual ship approach, player movement/dialogue,
// model streaming and boarding. Desktop and touch-sized ordinary controls.
const path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const wait=ms=>p.waitForTimeout(ms),run=s=>p.sim(s,1/30);
 const walk=async(goal,re='')=>p.evaluate(async([goal,re])=>{
  const q=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(re?2.9:1.75)&&(!re||new RegExp(re).test(B.prompt()));
  const ok=await q.walk(()=>at,stop,100);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;
 },[goal,re]);
 const acts=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(300);};
 const press=async text=>{
  const click=async el=>{await el.waitFor({timeout:5000});await wait(220);if(phone)await el.tap();else await el.click();await run(.1);await wait(220);};
  if(text==='Leave')return click(p.locator('.talk header button').filter({hasText:'Leave'}));
  const next=p.locator('.talk .next');if(await next.isVisible())await click(next);
  return click(p.locator('.talk .opts button').filter({hasText:text}));
 };
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.orbit=1;VB.G.flags.flown=1;VB.missions.start();VB.spawnAt('patience','space');window.Crew=await import('/js/cinder-crew.js');window.World=await import('/js/world.js');});
 await run(.5);
 const departurePad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());
 p.ok(await walk(departurePad,'Board'),'ordinary ship approach at registered starting station');await acts();await run(5);
 p.ok(await p.evaluate(()=>VB.G.mode==='fly'),'ordinary start ship departure');
 if(phone)await p.tap('[data-act="map"]');else await p.keyboard.press('KeyM');await run(.2);await wait(250);
 const cinder=p.locator('.places li').filter({hasText:'Cinder Dock'}).getByRole('button',{name:/skip drive/i});
 await (phone?cinder.tap():cinder.click());
 await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});await run(.35);
 p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&!VB.G.skip&&/Dock at Cinder Dock/.test(B.prompt())),'normal chart arrival at Cinder docking approach');
 await acts();await run(7);
 p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='cinder'),'actual docking at Cinder Dock through normal controls');
 const snapshot=()=>p.evaluate(()=>({credits:VB.G.credits,ship:VB.G.vehicles.find(v=>v.owned)?.type,owned:[...VB.G.owned].sort(),story:VB.G.story,inventory:JSON.parse(JSON.stringify([VB.G.rpg?.inventory,VB.G.rpg?.bag,VB.G.rpg?.equipped,VB.G.cargo])),time:VB.G.time,flags:JSON.parse(JSON.stringify(VB.G.flags))}));
 const stable=v=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):Array.isArray(v)?v.map(stable):v;
 const equal=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
 const changed=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!equal(a[k],b[k]));
 // Economy time continues while talking. Predict the exact passive update
 // using the existing pure simulation and measured elapsed game time; do not
 // disregard the economy record or permit a fabricated reward/market change.
 const approx=(a,b)=>{
   if(typeof a==='number'&&typeof b==='number')return Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
   if(a&&b&&typeof a==='object'&&typeof b==='object')return Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&approx(a[k],b[k]));
   return a===b;
 };
 const verifyDialogue=async(before,after,label)=>{
   const a=structuredClone(before),b=structuredClone(after),old=a.flags.tips?.talk,now=b.flags.tips?.talk,elapsed=b.time-a.time;
   const coach=old===now||now==='done';if(old!==now&&coach){a.flags.tips??={};a.flags.tips.talk='done';}
   const expected=await p.evaluate(async({flags,elapsed})=>{
      const E=await import('/js/economy.js');
      // Test route is well within an existing market event window. Unexpected
      // event creation is not ignored or normalized.
      E.tick(flags,elapsed,()=>{throw new Error('Unexpected economy event boundary during this dialogue')});
      return {econ:flags.econ,drift:flags.drift};
   },{flags:a.flags,elapsed});
   const passive=elapsed>=0&&approx(expected.econ,b.flags.econ)&&approx(expected.drift,b.flags.drift);
   if(passive){a.flags.econ=b.flags.econ;a.flags.drift=b.flags.drift;a.time=b.time;}
   p.ok(coach&&passive&&equal(a,b),label+' preserves all state except verified ordinary coach and passive economy timing '+JSON.stringify({flagsChanged:changed(a.flags,b.flags),coachBefore:old,coachAfter:now,passive,elapsed}));
 };
 const before=await snapshot();
 if(phone){
  const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,cdp=await p.context().newCDPSession(p),old=await p.evaluate(()=>VB.P.pos.toArray());
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-55}]});await run(.7);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
  p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.35,old),'native phone joystick moves on Cinder deck');
 }
 const g=await p.evaluate(()=>{const q=VB.G.places.find(x=>x.id==='cinder'),z=q.cap.pos.z+q.cap.dock.mouth[2]-35;return {path:[[8,24],[8,-1],[-12,-1],[-15,-10]].map(([x,a])=>[q.cap.pos.x+x,q.y,z+a]),actors:Crew.cinderCrewRows(q).slice(1).map(x=>[x.at[0],x.y,x.at[1]])};});
 for(const pt of g.path.slice(0,-1))p.ok(await walk(pt),'walk clear service approach '+pt.join(','));
 const mounts=()=>p.evaluate(()=>{const a=[];World.zoneRoot('space').traverse(o=>{if(['crooked-lantern','sefna-arel','ilan-oss'].includes(o.userData.placementId))a.push(o.userData.placementId)});return a.sort();});
 for(let i=0;i<30&&(await mounts()).length!==3;i++){await wait(200);await run(.15);}
 p.ok((await mounts()).length===3,'all three native GLBs loaded '+JSON.stringify(await mounts()));
 p.ok(await walk(g.actors[1],'Talk to Ilan Oss'),'ordinary pilot prompt');
 const pilotBefore=await snapshot();await p.shot('cinder-crew-pilot-'+tag);await acts();
 p.ok(await p.getByText('Ilan Oss',{exact:true}).count()>0,'original pilot dialogue opens');
 await press('Tell me about the Crooked Lantern.');
 p.ok(await p.locator('.talk .say').textContent().then(t=>/stubborn radiator/.test(t)),'player receives authored freighter story');
 await press('Leave');await verifyDialogue(pilotBefore,await snapshot(),'pilot conversation');
 p.ok(await walk(g.actors[0],'Talk to Sefna Arel'),'ordinary mechanic prompt');
 const mechanicBefore=await snapshot();await p.shot('cinder-crew-mechanic-'+tag);await acts();
 p.ok(await p.getByText('Sefna Arel',{exact:true}).count()>0,'original mechanic dialogue opens');
 await press('Why is the ship built like that?');
 p.ok(await p.locator('.talk .say').textContent().then(t=>/cargo boxes are not twins/.test(t)),'mechanic explains original asymmetric craft');
 await press('Leave');await verifyDialogue(mechanicBefore,await snapshot(),'mechanic conversation');
 const after=await snapshot();
 p.ok(before.credits===after.credits&&before.ship===after.ship&&equal(before.owned,after.owned)&&before.story===after.story&&equal(before.inventory,after.inventory),
   'whole walk/encounter preserves ownership/credits/story/inventory; ordinary route changed flags '+JSON.stringify(changed(before.flags,after.flags)));
 // Optional explicitly consented follow-up: both native residents are
 // approached via the same ordinary input, not a direct dialogue callback.
 const policy=phone?'hold':'check',opts=await p.evaluate(()=>Crew.BEARING_OPTIONS),initialMoney=await p.evaluate(()=>VB.G.credits);
 p.ok(await walk(g.actors[0],'Talk to Sefna Arel'),'ordinary mechanic follow-up approach');await acts();await press(opts.start);
 p.ok(await p.evaluate(()=>Crew.bearingRecord().step===1),'only explicit mechanic consent opens the follow-up');await press('Leave');
 p.ok(await walk(g.actors[1],'Talk to Ilan Oss'),'ordinary pilot follow-up approach');await acts();await press(opts.hear);
 p.ok(await p.evaluate(()=>Crew.bearingRecord().step===2),'independent pilot account recorded');await press('Leave');
 p.ok(await walk(g.actors[0],'Talk to Sefna Arel'),'ordinary return to mechanic');await acts();await press(opts[policy]);
 const follow=await p.evaluate(async policy=>{const Rel=await import('/js/relations.js'),J=await import('/js/journal.js');return{record:Crew.bearingRecord(),sefna:Rel.value('sefna-arel'),ilan:Rel.value('ilan-oss'),entry:J.unlocked('cinder-bearing-'+policy),money:VB.G.credits,saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))}},policy);
 p.ok(follow.record.step===3&&follow.record.choice===policy&&follow.sefna===(policy==='check'?9:13)&&follow.ilan===(policy==='check'?13:9)&&follow.entry&&follow.money===initialMoney,'selected persistent contact outcome without a monetary reward');
 p.ok(follow.saved.some(s=>s.flags?.rel?.['sefna-arel']?.seen?.['bearing:'+policy]===1&&s.flags?.rel?.['ilan-oss']?.seen?.['bearing:'+policy]===1),'actual format-2 save preserves both consenting contacts');await p.shot('cinder-bearing-'+tag);await press('Leave');
 for(const [i,name] of [[0,'Sefna Arel'],[1,'Ilan Oss']]){
  p.ok(await walk(g.actors[i],'Talk to '+name),'ordinary return to '+name);await acts();
  const reply=await p.locator('.talk .say').textContent();p.ok((policy==='check'?/conditional|honest estimate/:/slot we could not use|slot can go/).test(reply),'actual remembered outcome from '+name);
  for(let j=0;j<12&&await p.locator('.talk .next').isVisible();j++){const next=p.locator('.talk .next');if(phone)await next.tap();else await next.click();await run(.1);await wait(220);}
  for(const t of Object.values(opts))p.ok(await p.locator('.talk .opts button').filter({hasText:t}).count()===0,'consent choice unavailable on revisit '+name);
  await press('Leave');
 }
 p.ok(await p.evaluate(initialMoney=>VB.G.credits===initialMoney,initialMoney),'no repeat payout');
 // Reposition by ordinary walking to see the original non-symmetric cabin and bow.
 const front=await p.evaluate(()=>{const q=VB.G.places.find(x=>x.id==='cinder'),z=q.cap.pos.z+q.cap.dock.mouth[2]-35;return[q.cap.pos.x-20,q.y,z-28];});
 p.ok(await walk(front),'ordinary walk to safe forward viewing angle');
 // Aim view from natural player position toward the parked model and capture.
 await p.evaluate(()=>{const target=Crew.cinderCrewRows(VB.G.places.find(x=>x.id==='cinder'))[0],at=new VB.P.pos.constructor(target.at[0],target.y+2,target.at[1]);for(let i=0;i<12;i++){B.face(at.x,at.y,at.z);VB.step(1/30);}});
 await run(.45);await p.shot('cinder-lantern-'+tag);
 const stats=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
 const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
 p.ok(Object.keys(limits).every(k=>stats[k]!=null&&stats[k]<=limits[k]),'unchanged strict resources '+JSON.stringify(stats));
 for(const pt of [g.path[2],g.path[1],g.path[0]])p.ok(await walk(pt),'return to public landing');
 const pad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());
 p.ok(await walk(pad,'Board'),'ordinary ship boarding stays available');await acts();await run(5);
 p.ok(await p.evaluate(()=>VB.G.mode==='fly'),'departure works');
 p.ok((await mounts()).length===0,'all three native GLB leases evicted on ordinary departure');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1)});
