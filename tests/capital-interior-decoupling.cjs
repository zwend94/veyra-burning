// Paired baseline/candidate diagnostic. Same fixture and seed on each tree.
// Run: node tests/capital-interior-decoupling.cjs desktop|phone [report.json]
// Only initial campaign is staged; all subsequent navigation uses ordinary inputs.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), { createHash }=require('node:crypto');
const { execFileSync } = require('node:child_process');
const { open, rendererName } = require('./lib.cjs');
const phone = process.argv[2] === 'phone', profile = phone ? 'phone' : 'desktop';
const out = process.argv[3] || path.join(__dirname, 'shots', `capital-interior-decoupling-${profile}.json`);
const hull = 'eternity', zone = 'kharuun-orbit';
const limits = phone ? { draws:210, triangles:1460000, geometries:550, textures:85, heapMiB:260 }
  : { draws:225, triangles:1460000, geometries:540, textures:100, heapMiB:245 };
const git = (...args) => execFileSync('git', args, {cwd:path.join(__dirname,'..'),encoding:'utf8'}).trim();
const slotKey = 'veyra-burning-2-slot1';
const seed = {v:2,story:99,step:0,last:'owned-capital-berth',lastZone:zone,ship:'kestrel',owned:['kestrel'],credits:50000,
  flags:{orbit:1,flown:1,capitalFleet:{owned:{[hull]:{owned:true}},active:hull,zone},
    capitalLockers:{[hull]:{gear:[],bag:[{id:'medkit',n:2}]}}}};
const init = new Function(`if (!localStorage.getItem(${JSON.stringify(slotKey)})) { localStorage.setItem(${JSON.stringify(slotKey)},${JSON.stringify(JSON.stringify(seed))}); localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0})); }`);
const report = {commit:git('rev-parse','HEAD'),tree:git('rev-parse','HEAD^{tree}'),profile,quality:0,limits,rows:[],
  scope:'Seeded ordinary owned-berth Continue; actual input thereafter; manual deterministic 60-frame CPU submit + simulation samples; unforced JS heap; GPU descriptor estimates are not residency. Software Chromium is not hardware FPS.'};
(async()=>{
 let browser,p,cdp;const priorPageErrors=[];
 const use=async el=>{await el.waitFor({state:'visible',timeout:10000});if(phone)await el.tap();else await el.click();await p.sim(.18,1/30);};
 const panel=name=>p.locator('.helm-panel').getByRole('button',{name});
 const input=async(code,id)=>{if(phone)await use(p.locator(`#touch [data-act="${id}"]`).first());else{await p.keyboard.press(code);await p.sim(.18,1/30);}};
 const setup=async()=>{await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await use(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForFunction(()=>VB.G.zone==='kharuun-orbit'&&VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth',null,{timeout:90000,polling:100});await p.settleScene();await p.addScriptTag({path:path.join(__dirname,'bot.js')});if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.waitForFunction(()=>window.B&&B.inp);};
 const snapshot=()=>p.evaluate(async()=>{
  const {deck}=await import('/js/capital-frame.js'),{groundAt}=await import('/js/world.js'),{captainHelmPose}=await import('/js/capital-viewport.js');
  const {G,P,cam}=VB,b=deck.berth,craft=G.vehicles.find(v=>v.owned),pose=b&&captainHelmPose(b);const flag=G.armada?.report?.();
  const centre=b?.centre;const mooringPoint=centre?deck.at.clone().add(centre.clone().applyQuaternion(deck.q).sub(centre)).toArray():deck.at.toArray();
  let eyeLocal=null,nearSections=[];if(b)deck.world(()=>{b.cap.group.updateWorldMatrix(true,false);const eye=b.cap.group.worldToLocal(cam.position.clone());eyeLocal=eye.toArray();const high=Math.abs(eye.y-b.cap.dock.floorY-8)>40,range=G.quality>0?62:36;nearSections=b.interior.sections.filter(s=>!high&&Math.hypot(Math.max(s.room.x0-eye.x,0,eye.x-s.room.x1),Math.max(s.room.z0-eye.z,0,eye.z-s.room.z1))<range).map(s=>s.room.id);});
  return {mode:G.mode,zone:G.zone,alive:P.alive,quality:G.quality,aboard:deck.aboard,free:deck.free,hull:b?.id,
    mounted:!!b?.cap.group.parent,hullVisible:b?.cap.group.visible,eyeLocal,nearSections,sections:b?.interior.sections.map(s=>({id:s.room.id,kind:s.room.kind,built:!!s.built,visible:!!s.visible})),
    boxes:b?.pl.boxes.length,placeCount:G.places.filter(q=>q.id==='owned-capital-berth').length,docked:G.api.dockedAt(),
    at:deck.at.toArray(),base:deck.base.toArray(),mooringPoint,heading:deck.heading,speed:deck.vel.length(),pos:P.body.p.toArray(),camera:cam.position.toArray(),
    floor:groundAt(P.body.p.x,P.body.p.y+1,P.body.p.z),exit:pose&&P.body.p.distanceTo(pose.approach),prompt:document.querySelector('.prompt')?.textContent||'',
    helm:document.body.classList.contains('helming'),reticle:!!document.querySelector('.helm-reticle')?.offsetParent,
    craft:craft&&{pos:craft.pos.toArray(),wear:craft.hull/craft.hullMax,missiles:craft.missiles,parked:craft.parked},
    owned:G.vehicles.filter(v=>v.owned).length,credits:G.credits,locker:G.flags.capitalLockers?.[b?.id],
    ownership:G.flags.capitalFleet.owned,command:{links:G.flags.capitalCommand?.links||[],hulls:G.flags.capitalCommand?.hulls||{},helm:G.flags.capitalCommand?.helm},
    combat:flag?.flag&&{id:flag.flag.id,mark:flag.mark?.id||null,order:flag.order,form:flag.form,ordnance:flag.ordnance?.name}};
 });
 const measure=async label=>{
   const before=await snapshot();
   const m=await p.evaluate(async()=>{
     const {deck}=await import('/js/capital-frame.js');const {G,scene,renderer}=VB,b=deck.berth;
     const heap=()=>performance.memory?performance.memory.usedJSHeapSize/1048576:null;
     const rows=[],cpu=[];let peakHeap=heap();
     for(let i=0;i<12;i++){VB.step(1/60);VB.draw();}
     for(let i=0;i<60;i++){
       const t=performance.now();VB.step(1/60);const s=performance.now();VB.draw();const e=performance.now();
       cpu.push({step:s-t,submit:e-s,total:e-t});const ri=renderer.info;
       rows.push({draws:ri.render.calls,triangles:ri.render.triangles,geometries:ri.memory.geometries,textures:ri.memory.textures});
       const h=heap();if(h!==null)peakHeap=Math.max(peakHeap??0,h);if(i%12===11)await new Promise(r=>setTimeout(r,0));
     }
     const q=(k)=>{const values=cpu.map(row=>row[k]).sort((a,b)=>a-b),at=p=>+values[Math.ceil(values.length*p)-1].toFixed(3);return {median:at(.5),p95:at(.95),p99:at(.99)};};
     const peak=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,Math.max(...rows.map(r=>r[k]))]));
     peak.heapMiB=peakHeap==null?null:+peakHeap.toFixed(2);
     // One instrumented draw after sampling. Count actual renderer callbacks,
     // not scene membership or .visible after a temporary render transaction.
     const land=new Map(),hullMeshes=new Set(),sections=new Set(),others=new Map(),callbacks=[];
     for(const place of G.places)if(place.zone===G.zone&&place.cap?.group){place.cap.group.traverse(o=>{if(o.isMesh)land.set(o,place===b?.pl?'owned':place.id);});}
     b?.cap.group.traverse(o=>{if(o.isMesh)hullMeshes.add(o);});
     for(const s of b?.interior.sections||[])for(const obj of [s.group,s.root,s.mesh])obj?.traverse?.(o=>{if(o.isMesh)sections.add(o);});
     for(const ent of G.ents)if(ent.alive&&ent.group)ent.group.traverse(o=>{if(o.isMesh)others.set(o,ent.kind||'entity');});
     const witness={owned:0,interior:0,pane:0,otherFacility:0,entity:0,otherScene:0,facilities:{}};
     const visibleBefore=[];for(const place of G.places)if(place.zone===G.zone&&place.cap?.group)visibleBefore.push([place.id,place.cap.group.visible,!!place.cap.group.parent]);
     scene.traverse(o=>{if(!o.isMesh)return;const original=o.onBeforeRender;callbacks.push([o,original]);o.onBeforeRender=function(...args){
       if(o.userData.pane||o.name==='live window')witness.pane++;
       else if(sections.has(o))witness.interior++;
       else if(hullMeshes.has(o))witness.owned++;
       else if(land.has(o)){const id=land.get(o);witness.otherFacility++;witness.facilities[id]=(witness.facilities[id]||0)+1;}
       else if(others.has(o))witness.entity++;else witness.otherScene++;
       return original?.apply(this,args);
     };});
     try{VB.draw();}finally{for(const [o,cb] of callbacks)o.onBeforeRender=cb;}
     const visibleAfter=[];for(const place of G.places)if(place.zone===G.zone&&place.cap?.group)visibleAfter.push([place.id,place.cap.group.visible,!!place.cap.group.parent]);
     const resource=VB.graphicsResources();
     return {peak,final:rows.at(-1),timingsMs:{step:q('step'),submit:q('submit'),total:q('total')},retainedHeapMiB:heap(),
       estimatedMiB:Object.fromEntries(Object.entries(resource.estimatedBytes).map(([k,v])=>[k,+(v/1048576).toFixed(2)])),unknownTextures:resource.unknownTextures,
       submitted:witness,visibleBefore,visibleAfter};
   });
   const after=await snapshot(),heap=await cdp.send('Runtime.getHeapUsage');
   const row={label,before,after,...m,cdpMiB:{used:heap.usedSize/1048576,backingStorage:heap.backingStorageSize==null?null:heap.backingStorageSize/1048576}};
   report.rows.push(row);fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(label,JSON.stringify({peak:row.peak,timingsMs:row.timingsMs,submitted:row.submitted}));
   for(const [k,v] of Object.entries(limits))assert.ok(row.peak[k]!=null&&row.peak[k]<=v,`${label} ${k}: ${row.peak[k]} > ${v}`);
   assert.equal(after.quality,0);assert.equal(after.alive,true);assert.equal(after.hull,hull);assert.ok(after.mounted&&after.placeCount===1);assert.deepEqual(m.visibleAfter,m.visibleBefore,'temporary render visibility restores');
   if(after.helm&&after.free)assert.ok(m.submitted.owned>0,'chase/tactical submits real flagship hull');
   if(after.helm&&!after.free)assert.ok(m.submitted.pane>0,'bridge submits real viewport stencil panes');
   if(after.mode==='foot'&&!after.helm){
     assert.ok(after.aboard&&Math.abs(after.pos[1]-after.floor)<1,'walking remains physically on mounted deck');
     // The actual open hangar is authored in the hull, not a streamed fit-out
     // room. Require room streaming at its exact existing camera radius, not
     // at the spawn pad hundreds of metres away. Preserve floor/berth checks.
     const drawn=after.sections.filter(s=>s.built&&s.visible);
     if(after.nearSections.length)assert.ok(drawn.some(s=>after.nearSections.includes(s.id)),`${label}: nearby fit-out has no visible built section ${JSON.stringify(after.nearSections)}`);
     else assert.equal(drawn.length,0,`${label}: remote fit-out unexpectedly visible in open hangar`);
     if(['enclosed-stores','walked-bridge','moving-helm-exit'].includes(label))assert.ok(after.nearSections.length&&drawn.length,`${label}: expected actual enclosed/bridge section`);
   }
   // Page screenshot waits on the stopped RAF/compositor in hosted desktop
   // Chromium. Capture the exact rendered canvas synchronously at this
   // already-verified camera (not the DOM/HUD); retain the path and method.
   const capture=path.join(path.dirname(out),`${profile}-${label}.png`);
   let err;try{const png=await p.evaluate(()=>{VB.draw();return VB.renderer.domElement.toDataURL('image/png').split(',')[1];});const bytes=Buffer.from(png,'base64');assert.ok(bytes.length>1024&&bytes.subarray(1,4).toString()==='PNG','valid rendered canvas PNG');fs.writeFileSync(capture,bytes);row.capture='canvas-vb.draw';}catch(e){err=String(e);await p.sim(.1);await p.evaluate(()=>VB.draw());await p.screenshot({path:capture,timeout:30000});row.capture='page-fallback';row.canvasCaptureError=err;}
   fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
   return row;
 };
 const walk=async(spot,regex)=>{
    const result=await p.evaluate(async([spot,regex])=>{const pilot=await PILOT,g=VB.G.places.find(q=>q.id==='owned-capital-berth'),v=VB.G.vehicles.find(q=>q.owned);const at=spot==='pad'?{x:v.pos.x,y:v.pos.y-v.D.rest,z:v.pos.z}:g.spots[spot];if(!at)throw Error('Missing berth spot '+spot);const stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<4&&new RegExp(regex,'i').test(B.prompt());const ok=await pilot.walk(()=>at,stop,240);return {ok,prompt:B.prompt(),pos:VB.P.pos.toArray(),target:[at.x,at.y,at.z],walk:pilot.T?.walk,used:B.used||null};},[spot,regex]);
    assert.ok(result.ok,JSON.stringify(result));if(phone)assert.ok(result.used?.stick,'touch walk uses real stick');await p.sim(.25);return result;
 };
 try{
  fs.mkdirSync(path.dirname(out),{recursive:true});[browser,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[init]});cdp=await p.context().newCDPSession(p);
  report.browser=browser.version();report.renderer=await rendererName(p);report.viewport=await p.evaluate(()=>({w:innerWidth,h:innerHeight,dpr:devicePixelRatio}));
  await setup();await measure('arrival');
  await walk('briefCapitalStores','stores');await measure('enclosed-stores');
  await walk('briefCapitalHelm','take the helm');await measure('walked-bridge');await input('KeyE','act');assert.ok(await panel(/View: bridge/).isVisible());
  const start=await snapshot();
  if(phone){const box=await p.locator('#tl-stick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.55;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+25,y:y-50}]});await p.sim(6,1/30);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else{await p.keyboard.down('KeyW');await p.keyboard.down('KeyD');await p.sim(5,1/30);await p.keyboard.up('KeyD');await p.sim(1,1/30);await p.keyboard.up('KeyW');}
  const moving=await snapshot();assert.ok(moving.speed>1&&Math.hypot(...moving.at.map((v,i)=>v-start.at[i]))>30,'ordinary helm motion');
  for(const name of ['bridge','outside','overhead']){
    if(name!=='bridge')await use(panel(/View:/));assert.ok(await panel('View: '+name).isVisible());
    assert.ok(await p.locator('.helm-reticle').isVisible(),'reticle '+name);assert.ok(await p.locator('.fleet-panel').getByRole('button',{name:/Primary:/}).isVisible());
    await measure('helm-'+name);
  }
  await use(panel('Leave the wheel'));await p.sim(.5);const released=await measure('moving-helm-exit');assert.ok(!released.after.helm&&released.after.aboard&&released.after.speed>1&&released.after.exit<2);
  await walk('pad','board');await input('KeyE','act');await p.sim(8,1/30);assert.equal(await p.evaluate(()=>VB.G.mode),'fly');await measure('launched');
  // Normal flight away until the chart offers a local Skip. Keep the exact
  // active berth alive and moving, never position the craft programmatically.
  const away=await p.evaluate(async()=>{const {deck}=await import('/js/capital-frame.js'),v=VB.G.veh,V=v.pos.constructor,goal=v.pos.clone().addScaledVector(new V(0,0,-1).applyQuaternion(v.q),12000);let t=0;while(v.pos.distanceTo(deck.at)<Math.max(3400,deck.berth.cap.r+3000)&&t<90){B.flyTo(goal,.9);B.sim(.1);t+=.1;await new Promise(r=>setTimeout(r,0));}B.key('KeyW',false);B.key('KeyS',false);return {range:v.pos.distanceTo(deck.at),t};});assert.ok(away.t<90&&away.range>=3400,JSON.stringify(away));
  const chartState=()=>p.evaluate(async()=>{const {deck}=await import('/js/capital-frame.js'),{chartFacility,dockDecision}=await import('/js/orbit-facilities.js'),G=VB.G,v=G.veh,pl=deck.berth.pl,c=chartFacility(pl.id,pl.cap,pl),live=c?.liveArrival?.();return {mode:G.mode,zone:G.zone,range:c?.p.distanceTo(v.pos),required:(c?.skipRadius??1400)+1500,live:!!live,mouthRange:deck.toWorld(pl.mouth.clone()).distanceTo(v.pos),dock:dockDecision(pl,G),skip:G.skip&&{t:G.skip.t},prompt:B.prompt(),toast:[...document.querySelectorAll('.toast')].map(n=>n.textContent)};});
  report.chartBefore=await chartState();assert.ok(report.chartBefore.live&&report.chartBefore.range>=report.chartBefore.required,JSON.stringify(report.chartBefore));
  await input('KeyM','map');await p.waitForTimeout(240);const row=p.locator('.places li').filter({hasText:'Eternity • your ship'});await row.waitFor({state:'visible',timeout:10000});const skip=row.getByRole('button',{name:/skip drive/i});await skip.waitFor({state:'visible',timeout:10000});report.chartSelection=await chartState();if(phone)await skip.tap();else await skip.click();
  // Use the same deferred real-time map close/choice as the verified #635
  // route. No simulation advances until the real click has started Skip.
  await p.waitForTimeout(400);try{await p.waitForFunction(()=>!!VB.G.skip,null,{polling:50,timeout:5000});}catch(e){report.chartAfter=await chartState();throw Error('actual chart skip did not initiate '+JSON.stringify(report.chartAfter));}
  report.chartAfter=await chartState();assert.ok(report.chartAfter.skip,'actual chart skip');
  await p.evaluate(async()=>{for(let i=0;i<900&&(VB.G.skip||i<30);i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});await p.sim(.2);
  report.chartArrival=await chartState();assert.match(report.chartArrival.prompt,/Dock at Eternity/i,JSON.stringify(report.chartArrival));assert.ok(report.chartArrival.dock.ok&&report.chartArrival.mouthRange<1000,JSON.stringify(report.chartArrival));
  await measure('return-approach');
  // Measurement consumes 72 live simulation ticks. If the still-moving hull
  // crosses the docking boundary during those ticks, ordinary steering
  // reacquires the prompt; never substitute a teleport or force docking.
  if(!/Dock at Eternity/i.test((await snapshot()).prompt)){
    const approach=await p.evaluate(async()=>{const {deck}=await import('/js/capital-frame.js');let t=0;while(t<30&&!/Dock at Eternity/i.test(B.prompt())&&VB.G.mode==='fly'){const m=deck.toWorld(deck.berth.pl.mouth.clone());B.flyTo(m,.2);B.sim(.1);t+=.1;await new Promise(r=>setTimeout(r,0));}B.key('KeyW',false);B.key('KeyS',false);return {t,prompt:B.prompt()};});assert.match(approach.prompt,/Dock at Eternity/i,JSON.stringify(approach));
  }
  await input('KeyE','act');await p.sim(7,1/30);assert.equal(await p.evaluate(()=>VB.G.api.dockedAt()),'owned-capital-berth');const returned=await measure('returned');
  // The exact game-authoritative save bytes, before actual Quit. Hosted
  // Chromium previously timed out on same-page navigation on both profiles;
  // preserve that fact, and restore the actual bytes in a fresh browser just
  // like capital-crew.cjs and the independent Waterline receipt fixture.
  const raw=await p.evaluate(key=>{VB.G.api.save();return localStorage.getItem(key);},slotKey);assert.ok(raw,'actual Format-2 slot exists');
  const saved=JSON.parse(raw);assert.equal(saved.v,2);assert.equal(saved.last,'owned-capital-berth');assert.equal(saved.lastZone,zone);assert.equal(saved.flags.capitalFleet.active,hull);assert.equal(saved.credits,returned.after.credits);assert.deepEqual(saved.flags.capitalLockers[hull],returned.after.locker);
  const moor=saved.flags.capitalFleet.mooring,helm=saved.flags.capitalCommand.helm;
  assert.ok(Array.isArray(moor)&&moor.length===2&&moor.every(Number.isFinite));assert.ok(helm?.hull===hull&&helm.zone===zone&&Number.isFinite(helm.h)&&Number.isFinite(helm.t),'saved moving helm identity/course');const birth=report.rows[0].after.base;const persistedAt=[birth[0]+moor[0],birth[2]+moor[1]];report.savePose={birth,persistedAt,renderOrigin:returned.after.at,mooringPoint:returned.after.mooringPoint};assert.ok(Math.hypot(persistedAt[0]-returned.after.mooringPoint[0],persistedAt[1]-returned.after.mooringPoint[2])<2,'save records live centre-pivot mooring relative to birth anchor '+JSON.stringify(report.savePose));
  report.save={sha256:createHash('sha256').update(raw).digest('hex'),bytes:Buffer.byteLength(raw),v:saved.v,last:saved.last,lastZone:saved.lastZone,credits:saved.credits,active:saved.flags.capitalFleet.active,moor,helm,ownership:saved.flags.capitalFleet.owned,locker:saved.flags.capitalLockers[hull],links:saved.flags.capitalCommand.links||[]};
  await input('KeyP','menu');const quit=p.getByRole('button',{name:'Quit to title',exact:true});await quit.waitFor({state:'visible'});
  const navigation=p.waitForNavigation({waitUntil:'domcontentloaded',timeout:2000}).then(()=>true,()=>false);
  if(phone)await quit.tap();else await quit.click();report.quit={actualClick:true,domcontentloadedWithin2s:await navigation};priorPageErrors.push(...p.errs);assert.equal(priorPageErrors.length,0);
  await browser.close();browser=null;p=null;
  const restore=new Function(`localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));localStorage.setItem(${JSON.stringify(slotKey)},${JSON.stringify(raw)});`);
  [browser,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[restore]});cdp=await p.context().newCDPSession(p);
  const reloaded=await p.evaluate(key=>localStorage.getItem(key),slotKey);assert.equal(createHash('sha256').update(reloaded).digest('hex'),report.save.sha256,'fresh browser contains only exact persisted slot bytes');
  await setup();const resumed=await snapshot();assert.ok(resumed.aboard&&resumed.docked==='owned-capital-berth'&&resumed.mode==='foot'&&resumed.hull===hull&&resumed.zone===zone);
  assert.ok(Math.hypot(resumed.mooringPoint[0]-persistedAt[0],resumed.mooringPoint[2]-persistedAt[1])<80,'restored moving hull near saved mooring after ordinary setup ticks');assert.ok(Math.abs(Math.atan2(Math.sin(resumed.heading-helm.h),Math.cos(resumed.heading-helm.h)))<.05,'restored heading');assert.ok(Math.abs(resumed.command.helm.t-helm.t)<.05,'restored throttle');
  const restored=await measure('continue');assert.equal(restored.after.credits,returned.after.credits);assert.deepEqual(restored.after.locker,returned.after.locker);assert.deepEqual(restored.after.ownership,returned.after.ownership);assert.deepEqual(restored.after.command.links,returned.after.command.links);assert.equal(restored.after.owned,1);
  assert.equal(p.errs.length,0);report.passed=true;
 }catch(e){report.error=String(e.stack||e);throw e;}
 finally{report.pageErrors=[...priorPageErrors,...(p?.errs||[])];fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');await browser?.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
