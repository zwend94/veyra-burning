// REVIEW ONLY: real Open Water dispatch loop from an existing registered dock
// recovery checkpoint. All subsequent walking, map selection, flight, actions,
// receipt, and Continue use ordinary touch controls; no mission state injection.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('./lib.cjs').run(async p=>{
 const evidence={source:process.env.OPEN_WATER_REVIEW_SOURCE,stages:[],shots:[]};
 const record=()=>fs.writeFileSync(path.join(__dirname,'shots','open-water-dispatch.json'),JSON.stringify(evidence,null,2));
 const state=()=>p.evaluate(async()=>{
  const {G,P}=VB,{operationStage}=await import('/js/orbital-ledger.js'),{journalSave}=await import('/js/journal.js');
  const stage=operationStage(G.flags,'elyndra-orbit','ocean-drift'),saved=Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k))).map(s=>({stage:operationStage(s.flags,'elyndra-orbit','ocean-drift'),credits:s.credits,xp:s.rpgx?.rpg?.xp,zone:s.lastZone,last:s.last}));
  return {stage,zone:G.zone,mode:G.mode,last:G.last,docked:G.api.dockedAt(),credits:G.credits,xp:G.rpg.xp,standing:G.rpg.standing?.traders??0,alive:P.alive,heat:G.heat,missions:G.ents.filter(e=>e.alive&&e.mission&&e.zone===G.zone).length,log:journalSave().log.map(q=>q.text),position:P.pos.toArray(),saved,used:window.B?.used,blocked:window.B?.blocked};
 });
 const phase=async(name,n)=>{const s=await state();console.log(name,JSON.stringify(s));evidence.stages.push({name,...s});record();assert.equal(s.stage,n,name);assert.ok(s.alive,name+' alive');assert.ok(s.saved.some(q=>q.stage===n&&q.credits===s.credits)||n===0,name+' actual Format2 save');return s;};
 const shot=async name=>{await p.shot('open-water-dispatch-'+name);evidence.shots.push(name);record();};
 const tap=async action=>{await p.tap('[data-act="'+action+'"]');await p.sim(.2);};
 const act=async()=>{await p.evaluate(()=>{B.tap('KeyE');B.sim(.2)});};
 const skip=async(name)=>{
  await tap('map');await p.locator('canvas.chart').waitFor();await p.waitForTimeout(240);
  const row=p.locator('.places li').filter({has:p.getByText(name,{exact:true})});
  const button=row.getByRole('button',{name:/skip drive/i});await button.waitFor({timeout:8000});await button.tap();
  assert.ok(await p.evaluate(()=>VB.G.skip),'normal visible chart Skip drive to '+name);
  await p.sim(4.6);await p.settleScene();
  assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
  assert.equal(await p.evaluate(()=>VB.G.skip),null);
 };
 const walkHandle=async label=>{
  const r=await p.evaluate(async label=>{
   const {G,P}=VB,{groundAt,solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js'),pilot=await PILOT;
   const h=G.handles.filter(q=>q.zone===G.zone&&q.label===label).sort((a,b)=>a.pos.distanceToSquared(P.pos)-b.pos.distanceToSquared(P.pos))[0];if(!h)return {ok:false,why:'missing ordinary handle',prompt:B.prompt()};
   const floor=h.pos.y,begin=[P.pos.x,P.pos.z],goal=[h.pos.x,h.pos.z],clear=(x,z)=>Math.abs(groundAt(x,floor+2,z)-floor)<.06&&solid(x,floor+1,z,.5,.75).length===0;
   const path=boundedGroundPath(begin,goal,{clear,center:[(begin[0]+goal[0])/2,(begin[1]+goal[1])/2],step:2,extent:100});if(!path)return {ok:false,why:'no bounded ground path',begin,goal,prompt:B.prompt()};
   try{
    for(const [x,z] of path.slice(1)){if(B.prompt().includes(label))break;const t=h.pos.clone().set(x,floor,z),ok=await pilot.walk(()=>t,()=>Math.hypot(P.pos.x-x,P.pos.z-z)<1.3||B.prompt().includes(label),15);if(!ok)return{ok:false,why:'actual walk did not reach path',pos:P.pos.toArray(),goal:[x,z],prompt:B.prompt()};}
    const ok=B.prompt().includes(label)||await pilot.walk(()=>h.pos,()=>B.prompt().includes(label),20);
    return{ok,prompt:B.prompt(),distance:P.pos.distanceTo(h.pos),position:P.pos.toArray(),used:B.used};
   }finally{pilot.free();}
  },label);console.log('ordinary walk',label,JSON.stringify(r));assert.ok(r.ok,label+' actual ordinary prompt');return r;
 };
 const board=async()=>{
  const r=await p.evaluate(async()=>{
   const {G,P}=VB,pilot=await PILOT,ship=G.vehicles.find(v=>v.owned&&v.parked&&v.zone===G.zone);if(!ship)return{ok:false,why:'no owned parked ship'};
   const side=ship.pos.clone();side.x-=4.9;try{const ok=await pilot.walk(()=>side,()=>B.prompt().includes('Board the Kestrel'),30);return{ok,prompt:B.prompt(),position:P.pos.toArray(),ship:ship.pos.toArray()};}finally{pilot.free();}
  });console.log('ordinary board',JSON.stringify(r));assert.ok(r.ok,'ordinary walk to owned ship');
  await act();await p.sim(4.6);await p.settleScene();assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
 };
 const flyToPrompt=async(label,targetKind)=>{
  const r=await p.evaluate(async({label,targetKind})=>{
   const {G,P}=VB,v=G.veh,{orbitFor}=await import('/js/universe.js');
   const target=targetKind==='dock'?G.places.find(q=>q.id==='open-water-station').mouth:orbitFor(G.zone).operations.marker()?.pos;
   if(!target||!v)return{ok:false,why:'missing real target'};
   let t=0;const ready=()=>B.prompt().includes(label)&&v.vel.length()<=48;
   try{
    while(!ready()&&G.mode==='fly'&&P.alive&&t<125){const d=v.pos.distanceTo(target);B.flyTo(target,d>300?.35:d>130?.19:.10);B.sim(.08);t+=.08;if(Math.round(t/.08)%8===0)await new Promise(r=>setTimeout(r,0));}
    return{ok:ready(),prompt:B.prompt(),distance:v.pos.distanceTo(target),speed:v.vel.length(),elapsed:t,used:B.used,blocked:B.blocked,position:v.pos.toArray(),hull:v.hull};
   }finally{B.flyTo(target,0);for(const k of ['KeyW','KeyS','Space','ShiftLeft'])B.key(k,false);}
  },{label,targetKind});console.log('ordinary flight',label,JSON.stringify(r));assert.ok(r.ok,'actual flight and slow prompt '+label);return r;
 };
 try{
  await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.ship='kestrel';VB.G.credits=2000;await VB.spawnAt('open-water-station','elyndra-orbit');});await p.settleScene();
  const initial=await phase('registered-recovery',0);assert.equal(initial.last,'open-water-station');assert.equal(initial.mode,'foot');
  await walkHandle('Read Open Water Observatory dispatch');await act();await phase('accepted',1);await shot('accepted');
  await board();await skip('Released sensor canister');
  await flyToPrompt('Recover the manifest','survey');const acquired=await phase('beacon',2);await act();await phase('recovered',3);await shot('recovered');
  await skip('Open Water Observatory');await flyToPrompt('Dock at Open Water Observatory','dock');await act();await p.sim(7);await p.settleScene();assert.equal(await p.evaluate(()=>VB.G.api.dockedAt()),'open-water-station');assert.equal(await p.evaluate(()=>VB.G.mode),'foot');
  await walkHandle('Turn in the manifest');const before=await state();await act();const settled=await phase('settled',4);
  assert.equal(settled.credits,before.credits+540);assert.equal(settled.xp,before.xp+90);assert.equal(settled.standing,before.standing+2);assert.ok(settled.log.some(t=>t.includes('returned the manifest to Open Water Observatory')));assert.equal(settled.heat,initial.heat);assert.equal(settled.missions,initial.missions);
  await shot('settled');assert.ok(settled.used?.stick&&settled.used?.thr&&settled.used?.act,'actual touch stick/throttle/action used');
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:100,timeout:15000});await p.settleScene();
  const restored=await phase('actual-continue',4);assert.equal(restored.zone,'elyndra-orbit');assert.equal(restored.last,'open-water-station');assert.equal(restored.credits,settled.credits);assert.equal(restored.xp,settled.xp);assert.equal(restored.standing,settled.standing);assert.ok(restored.log.some(t=>t.includes('returned the manifest to Open Water Observatory')));
  const scene=await p.evaluate(async()=>{VB.draw();const {zoneRoot}=await import('/js/world.js'),i=VB.renderer.info;return{camera:VB.cam.position.toArray(),player:VB.P.pos.toArray(),gap:VB.cam.position.distanceTo(VB.P.pos),root:zoneRoot(VB.G.zone).visible,draws:i.render.calls,triangles:i.render.triangles,geometries:i.memory.geometries,textures:i.memory.textures,jsHeapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  evidence.restoredScene=scene;console.log('actual restored scene',JSON.stringify(scene));record();assert.ok(scene.root&&scene.gap<200,'drawn camera returns to registered dock recovery');
  const limits={draws:210,triangles:1460000,geometries:550,textures:85,jsHeapMiB:260};assert.ok(Object.keys(limits).every(k=>scene[k]!=null&&scene[k]<=limits[k]),'existing strict phone bounds');
  await shot('continued');assert.equal(p.errs.length,0);console.log('PASS ordinary touch Open Water receipt and Continue');
 }catch(e){evidence.failure=String(e);try{evidence.final=await state();await shot('failure');}catch{}record();throw e;}
},{w:844,h:390,touch:true,tap:true}).catch(e=>{console.error(e);process.exitCode=1;});
