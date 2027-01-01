// Exact-pose Low-tier software diagnostic and functional archive regression.
// Run both the control tree (VB_CITY_CONTROL=1) and candidate using pinned
// Playwright; all heap samples before the final optional GC are unforced.
// Staged spawn/approach fixture is not an ordinary interplanetary journey:
// initial move, the real descent state machine and the final Quit/Continue
// remain ordinary gameplay/input. The script's timer quantiles are not FPS.
const assert=require('node:assert/strict');
const {open,rendererName}=require('./lib.cjs');
const phone=process.argv.includes('phone'),control=process.env.VB_CITY_CONTROL==='1';
const mib=v=>Number.isFinite(v)?+(v/1048576).toFixed(2):null;
(async()=>{
 const [b,p]=await open(phone?{w:844,h:390,touch:true,tap:true,freePointer:true}:{w:960,h:540,freePointer:true});
 try{
 const cdp=await p.context().newCDPSession(p),rows=[];
 const sample=async name=>{
  await p.waitForTimeout(450);await p.sim(.2,1/30);await p.evaluate(()=>VB.draw());
  const heap=await cdp.send('Runtime.getHeapUsage');
  const value=await p.evaluate(async()=>{
   const {roots}=await import('/js/world.js'),city=await import('/js/city.js'),r=VB.renderer.info,m=performance.memory,seen=new Set();
   let bytes=0;roots.city.traverse(o=>{const g=o.geometry;if(!g)return;for(const a of [...Object.values(g.attributes),g.index,o.instanceMatrix,o.instanceColor]){
     const b=(a?.array??a?.data?.array)?.buffer;if(b&&!seen.has(b)){seen.add(b);bytes+=b.byteLength;}
   }});
   const estimates=VB.graphicsResources().estimatedBytes;
   return {quality:VB.G.quality,zone:VB.G.zone,place:VB.G.last,mode:VB.G.mode,pos:VB.P.pos.toArray(),
    draws:r.render.calls,triangles:r.render.triangles,geometries:r.memory.geometries,textures:r.memory.textures,programs:r.programs.length,
    heapMiB:m?Math.round(m.usedJSHeapSize/10485.76)/100:null,cityBackingMiB:Math.round(bytes/10485.76)/100,cityVisible:roots.city.visible,
    gpuEstimateMiB:Object.fromEntries(Object.entries(estimates).map(([k,v])=>[k,Math.round(v/10485.76)/100])),
    archive:city.cityStaticMemory?.()??null};
  });
  const row={name,...value,cdpUsedMiB:mib(heap.usedSize),cdpBackingMiB:mib(heap.backingStorageSize),cdpEmbedderMiB:mib(heap.embedderHeapUsedSize)};
  rows.push(row);console.log('UNFORCED '+JSON.stringify(row));
  assert.equal(value.quality,0);assert(value.draws>0);
  assert(value.heapMiB===null||value.heapMiB<=(phone?260:245),'unchanged existing heap limit');
  return row;
 };
 const spawn=async(id,zone)=>{await p.evaluate(async([id,zone])=>{const pl=VB.G.places.find(q=>id?q.id===id:q.zone===zone);assertPlace(pl);await VB.spawnAt(pl.id,pl.zone);function assertPlace(q){if(!q)throw Error('missing place '+id);}},[id,zone]);await p.settleScene();};
 const witness=async fresh=>p.evaluate(fresh=>{
  const hash=a=>{const v=new Uint8Array(a.array.buffer,a.array.byteOffset,a.array.byteLength);let h=2166136261;for(let i=0;i<v.length;i++)h=Math.imul(h^v[i],16777619);return h>>>0;};
  if(fresh){
   window.cityWitness=[];
   for(const id of ['halden','glass','court','canopy','sump','footings']){
    const pl=VB.G.places.find(q=>q.id===id);let mesh=null;
    pl.group.traverse(o=>{if(o.geometry&&o.geometry.attributes.normal?.array instanceof Int8Array&&!o.isSkinnedMesh&&!o.isInstancedMesh&&(!mesh||o.geometry.attributes.position.array.byteLength>mesh.geometry.attributes.position.array.byteLength))mesh=o;});
    if(!mesh)throw Error('No authored packed geometry at '+id);
    const g=mesh.geometry;g.computeBoundingBox();g.computeBoundingSphere();
    const attrs=[...Object.entries(g.attributes),['index',g.index]].filter(([,a])=>a);
    window.cityWitness.push({id,mesh,g,box:g.boundingBox,sphere:g.boundingSphere,attrs:attrs.map(([key,a])=>({key,a,type:a.array.constructor.name,count:a.count,normalized:a.normalized,bytes:a.array.byteLength,hash:hash(a)}))});
   }
   return window.cityWitness.length;
  }
  return window.cityWitness.every(r=>r.mesh.geometry===r.g&&r.g.boundingBox===r.box&&r.g.boundingSphere===r.sphere&&r.attrs.every(x=>{
    const a=x.key==='index'?r.g.index:r.g.attributes[x.key];return a===x.a&&a.array.constructor.name===x.type&&a.count===x.count&&a.normalized===x.normalized&&a.array.byteLength===x.bytes&&hash(a)===x.hash;
  }));
 },fresh);
 await p.startHalden();await p.evaluate(()=>{VB.G.quality=0;VB.remake();});await sample('Halden entry');
 const before=await p.evaluate(()=>VB.P.pos.toArray());
 if(phone){const r=await p.locator('#tl-stick').boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.55;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await p.sim(.8,1/30);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }else{await p.keyboard.down('KeyW');await p.sim(.8,1/30);await p.keyboard.up('KeyW');}
 const walk=await sample('Halden ordinary walk');assert(Math.hypot(walk.pos[0]-before[0],walk.pos[2]-before[2])>.2);
 assert.equal(await witness(true),6);
 for(const [id,zone] of [['ashwater','kharuun'],[null,'elyndra'],['chandra-sevenbridge','chandra'],['glassmere','habes'],['cinder','space']]){
  await spawn(id,zone);
  if(zone==='kharuun')await p.waitForTimeout(6500); // identical control/candidate settling, no forced GC
  const row=await sample('staged '+zone);assert.equal(row.zone,zone);assert.equal(row.cityVisible,false);
  if(!control){assert(!row.archive.pending,'archive finished by matched first offworld sample');assert(row.archive.originalBytes-row.archive.archiveBytes>=20*1048576,'actual static backing savings');}
 }
 // Context recreation while all archived city meshes are hidden. No geometry
 // can need its retired GPU buffer until the complete exact city return.
 const context=await p.evaluate(async()=>{
  const renderer=VB.renderer,gl=renderer.getContext(),ext=gl.getExtension('WEBGL_lose_context');if(!ext)return {available:false};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  renderer.forceContextLoss();for(let i=0;i<40&&!gl.isContextLost();i++)await wait(25);
  if(!gl.isContextLost())throw Error('context-loss event unavailable');
  await wait(150);renderer.forceContextRestore();
  for(let i=0;i<200&&gl.isContextLost();i++)await wait(25);
  if(gl.isContextLost())throw Error('context did not restore');
  await wait(200);VB.draw();return {available:true,draws:renderer.info.render.calls};
 });
 console.log('CONTEXT '+JSON.stringify(context));if(context.available)assert(context.draws>0);
 // Stage an owned Kestrel at the real atmospheric entry threshold, then
 // exercise the original flight state machine and fade at ordinary ticks.
 const crossing=await p.evaluate(async()=>{
  const {surfaceFor}=await import('/js/universe.js'),world=surfaceFor('city'),ship=VB.G.vehicles.find(v=>v.owned);
  const wait=ms=>new Promise(r=>setTimeout(r,ms));VB.enter(ship);
  // Dock boarding first enters a real auto-launch path. Do not overwrite
  // that path: let the ship clear the berth and finish before staging the
  // atmospheric approach at the normal upper entry boundary.
  for(let i=0;i<400&&VB.G.mode==='auto';i++){VB.step(1/30);if(i%12===0)await wait(0);}
  if(VB.G.mode!=='fly'||VB.G.veh!==ship)throw Error('ordinary dock launch did not finish');
  ship.pos.copy(world.center);ship.pos.y+=world.entryRadius-10;ship.vel.set(0,0,0);
  const City=await import('/js/city.js'),renderer=VB.renderer,originalRender=renderer.render;
  let last=performance.now(),gaps=[],steps=[],frames=0,drawn=0,opaqueSkipped=0,renderCount=0,drawSpans=[],fadeStart=null,fadeOpaque=null,restoreSeen=null,restoreDone=null;
  renderer.render=function(...args){renderCount++;return originalRender.apply(this,args);};
  const timer=setInterval(()=>{const now=performance.now();gaps.push(now-last);last=now;},10);
  const start=performance.now();
  try{for(let i=0;i<800&&(VB.G.zone!=='city'||VB.G.crossing);i++){
   const t=performance.now();VB.step(1/60);steps.push(performance.now()-t);
   const cover=document.querySelector('.fade'),on=cover?.classList.contains('on'),opacity=Number(cover?getComputedStyle(cover).opacity:0),archive=City.cityStaticMemory?.();
   if(on&&fadeStart==null)fadeStart=performance.now()-start;if(on&&opacity>=.999&&fadeOpaque==null)fadeOpaque=performance.now()-start;
   if(archive?.pending&&restoreSeen==null)restoreSeen=performance.now()-start;if(restoreSeen!=null&&!archive?.pending&&restoreDone==null)restoreDone=performance.now()-start;
   if(i%6===0){
    const n=renderCount,fade=document.querySelector('.fade');
    const covered=City.cityStaticMemory?.().pending&&fade?.classList.contains('on')&&Number(getComputedStyle(fade).opacity)>=.999;
    const at=performance.now()-start,beforeDraw=performance.now(),zone=VB.G.zone;VB.draw();frames++;drawSpans.push({at,zone,opacity:opacity,covered:!!covered,rendered:renderCount>n,wallMs:performance.now()-beforeDraw});if(renderCount>n)drawn++;else if(covered)opaqueSkipped++;
    if(covered&&renderCount!==n)throw Error('submitted invisible orbital draws during fully covered city restoration');
   }await wait(10);
  }}finally{clearInterval(timer);renderer.render=originalRender;}
  const quantile=(data,q)=>{data.sort((a,b)=>a-b);return +(data[Math.max(0,Math.ceil(data.length*q)-1)]??0).toFixed(2);};
  return {zone:VB.G.zone,crossing:!!VB.G.crossing,mode:VB.G.mode,elapsedMs:performance.now()-start,frames,drawn,opaqueSkipped,fadeStart,fadeOpaque,restoreSeen,restoreDone,drawSpans,
   eventLoop:{count:gaps.length,p50:quantile(gaps,.5),p95:quantile(gaps,.95),p99:quantile(gaps,.99),max:quantile(gaps,1)},
   jsStep:{count:steps.length,p50:quantile(steps,.5),p95:quantile(steps,.95),p99:quantile(steps,.99),max:quantile(steps,1)}};
 });
 console.log('DESCENT '+JSON.stringify(crossing));assert.equal(crossing.zone,'city');assert.equal(crossing.crossing,false);assert.equal(crossing.mode,'fly');assert(crossing.frames>0&&crossing.drawn>0);assert(await witness(false),'actual return restores the same six geometry objects, bounds, attributes and bytes');
 await spawn('halden','city');const returned=await sample('staged city');assert.equal(returned.cityVisible,true);if(!control)assert.equal(returned.archive.attributes,0);
 // A rapid asynchronous departure followed by checkpoint recovery must not
 // leave a stale packing task alive or expose a partially detached city.
 await spawn('ashwater','kharuun');await p.waitForTimeout(100);await spawn('halden','city');await p.waitForTimeout(400);
 assert(await witness(false),'rapid return preserves exact static geometry');
 const recovered=await sample('rapid city recovery');if(!control)assert(!recovered.archive.pending&&recovered.archive.attributes===0);
 await cdp.send('HeapProfiler.collectGarbage');const retainedCity=await cdp.send('Runtime.getHeapUsage');
 console.log('FORCED_GC_CITY_SECONDARY '+JSON.stringify({used:mib(retainedCity.usedSize),backing:mib(retainedCity.backingStorageSize),embedder:mib(retainedCity.embedderHeapUsedSize)}));
 // Actual menu saves then ordinary Continue recovers the same player state.
 const state=()=>p.evaluate(()=>({story:VB.G.story,credits:VB.G.credits,owned:VB.G.owned,ship:VB.G.ship,flags:VB.G.flags,last:VB.G.last,zone:VB.G.zone}));
 if(phone){const menu=p.locator('.tb[data-act="menu"]');await menu.waitFor();await menu.tap();}else await p.keyboard.press('KeyP');
 await p.sim(.18);const saved=await state();const quit=p.getByRole('button',{name:'Quit to title',exact:true});await quit.waitFor();await p.waitForTimeout(240);
 const nav=p.waitForEvent('framenavigated',{predicate:f=>f===p.mainFrame(),timeout:20000});
 if(phone)await quit.tap();else await quit.click();await nav;
 await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 const next=p.getByRole('button',{name:'Continue',exact:true});await next.waitFor();await p.waitForTimeout(240);if(phone)await next.tap();else await next.click();
 if(await p.locator('.slots button').count()){const slot=p.locator('.slots button').first();await p.waitForTimeout(240);if(phone)await slot.tap();else await slot.click();}
 await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:100,timeout:30000});
 assert.deepEqual(await state(),saved,'ordinary Quit/Continue saved state');
 // Secondary retained offworld witness in the fresh game: not part of
 // the earlier unforced sample series and never used to claim its cap.
 await spawn('cinder','space');await p.waitForTimeout(6500);
 const cdp2=await p.context().newCDPSession(p);await cdp2.send('HeapProfiler.collectGarbage');
 const h=await cdp2.send('Runtime.getHeapUsage'),archive=await p.evaluate(async()=>{const c=await import('/js/city.js');return c.cityStaticMemory?.()??null;});
 console.log('FORCED_GC_OFFWORLD_SECONDARY '+JSON.stringify({used:mib(h.usedSize),backing:mib(h.backingStorageSize),embedder:mib(h.embedderHeapUsedSize),archive}));
 if(!control)assert(!archive.pending&&archive.originalBytes-archive.archiveBytes>=20*1048576);
 assert.equal(p.errs.length,0);console.log('RENDERER '+await rendererName(p));
 console.log('PASS static city exact restoration, natural descent state machine, rapid recovery, ordinary save/Continue and unchanged Low heap ceiling');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
