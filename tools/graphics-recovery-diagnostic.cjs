// REVIEW ONLY: copied into the pinned runtime's tests/ by the dedicated
// diagnostic workflow. Fixed placement shortcuts are deliberate, not
// ordinary-input completion. No production source, save or quality gate edits.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{open}=require('./lib.cjs');
const [tag,device]=process.argv.slice(2),phone=device==='phone',candidate=tag.startsWith('candidate'),qDefault=phone?0:2;
const shots=path.join(__dirname,'shots'),MiB=n=>Number.isFinite(n)?+(n/1048576).toFixed(3):null;
const pct=(xs,p)=>[...xs].sort((a,b)=>a-b)[Math.max(0,Math.ceil(xs.length*p)-1)];
(async()=>{
 const [browser,p]=await open(phone?{w:844,h:390,touch:true,tap:true}:{w:960,h:540});
 const cdp=await p.context().newCDPSession(p),records=[],errors=[];
 p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS|GL_INVALID/i.test(m.text()))errors.push(m.text());});
 let first,peakUsed=null,peakBacking=null;
 async function rawHeap(){
  const h=await cdp.send('Runtime.getHeapUsage');
  const value={usedMiB:MiB(h.usedSize),totalMiB:MiB(h.totalSize),backingMiB:MiB(h.backingStorageSize),embedderMiB:MiB(h.embedderHeapUsedSize)};
  if(value.usedMiB!=null)peakUsed=Math.max(peakUsed??0,value.usedMiB);
  if(value.backingMiB!=null)peakBacking=Math.max(peakBacking??0,value.backingMiB);return value;
 }
 async function prepare(place,zone,q,kind){
  await p.evaluate(([place,zone,q])=>{const {G}=VB;if(G.mode==='fly')G.mode='foot';G.quality=q;VB.remake();VB.spawnAt(place,zone);},[place,zone,q]);
  await p.settleScene();
  if(kind==='orbit')await p.evaluate(async()=>{
   const {G,enter,step,cam}=VB,wait=ms=>new Promise(r=>setTimeout(r,ms));
   const craft=G.vehicles.find(v=>v.owned);if(!craft)throw Error('No owned craft');
   enter(craft);for(let i=0;i<250&&G.mode!=='fly';i++){step(1/30);if(i%25===0)await wait(0);}
   for(let i=0;i<30;i++)step(1/30);
   if(G.mode!=='fly')throw Error('Native launch did not settle');
  });
 }
 async function capture(label,q,kind,planet,xy){
  const before=await rawHeap();
  const result=await p.evaluate(async({q,kind,planet,xy})=>{
   const {G,P,cam,env,renderer,step}=VB,V=cam.position.constructor;
   if(G.quality!==q){G.quality=q;VB.remake();}
   let eye,look,local;
   if(kind==='surface'){
    const {height}=await import('/js/khland.js'),{placePlayer}=await import('/js/player.js'),[x,z]=xy,h=height(x,z);
    placePlayer(x,h,z,0);eye=new V(x+2,h+2.6,z+5);look=new V(x+7,h+1.3,z-15);
   }else if(kind==='orbit'){
    const {surfaceFor}=await import('/js/universe.js'),{zoneRoot}=await import('/js/world.js');
    local=surfaceFor(planet);if(G.zone!==local.orbit||G.mode!=='fly')throw Error('Wrong actual orbit '+G.zone);
    const r=local.celestial.radius,center=local.celestial.position;
    eye=center.clone().addScaledVector(new V(.08,.2,1).normalize(),r*3.1);look=center.clone();
    if(!zoneRoot(local.orbit).getObjectByName('local-planet-globe'))throw Error('Missing local globe '+planet);
   }else{
    const anchor=G.places.find(pl=>pl.id==='halden');if(!anchor)throw Error('Missing Halden');
    const base=new V(anchor.x,anchor.y,anchor.z);eye=base.clone().add(new V(40,5,45));look=base.clone().add(new V(-20,6,-20));
   }
   const position=()=>{if(kind==='orbit'){G.veh.pos.copy(eye).add(new V(0,-30,0));G.veh.vel.set(0,0,0);G.veh.thr=0;P.pos.copy(G.veh.pos);}};
   const setCam=()=>{cam.position.copy(eye);cam.lookAt(look);cam.updateMatrixWorld();};
   const wait=ms=>new Promise(r=>setTimeout(r,ms));
   for(let i=0;i<100;i++){position();env.t=.075;step(1/30);if(i%20===0)await wait(0);}
   await wait(350);
   const sampleCanvas=document.createElement('canvas');sampleCanvas.width=sampleCanvas.height=1;
   const ctx=sampleCanvas.getContext('2d',{willReadFrequently:true}),times=[],heap=[];
   // Software-synchronized frame (simulation + renderer submission and
   // tiny canvas readback), not hardware GPU present time or 60 Hz proof.
   for(let i=0;i<15;i++){
    const t=performance.now();position();env.t=.075;step(1/30);setCam();VB.draw();
    ctx.drawImage(renderer.domElement,0,0,1,1);ctx.getImageData(0,0,1,1);
    times.push(performance.now()-t);if(performance.memory)heap.push(performance.memory.usedJSHeapSize/1048576);
    if(i%5===0)await wait(0);
   }
   setCam();VB.draw();
   const m=renderer.info.memory,r=renderer.info.render;
   const metric=globe=>{const g=globe?.geometry,tex=globe?.material?.uniforms?.uMap?.value;return g?{triangles:(g.index?.count??g.attributes.position.count)/3,mapWidth:tex?.image?.width??null}:null;};
   const {zoneRoot}=await import('/js/world.js');
   const globe=kind==='orbit'?metric(zoneRoot(local.orbit).getObjectByName('local-planet-globe')):null;
   const backing=new Set(),ownedGeo=new Set();zoneRoot(G.zone).traverse(o=>{const g=o.geometry;if(!g||ownedGeo.has(g))return;ownedGeo.add(g);for(const a of [...Object.values(g.attributes),g.index].filter(Boolean)){const b=(a.array??a.data?.array)?.buffer;if(b)backing.add(b);}});
   const activeZoneBackingMiB=[...backing].reduce((s,b)=>s+b.byteLength,0)/1048576;
   return {quality:G.quality,zone:G.zone,mode:G.mode,eye:eye.toArray(),look:look.toArray(),fov:cam.fov,viewport:[innerWidth,innerHeight],deviceDPR:devicePixelRatio,renderPixelRatio:renderer.getPixelRatio(),times,coarseHeapMiB:performance.memory?performance.memory.usedJSHeapSize/1048576:null,coarsePeakMiB:heap.length?Math.max(...heap):null,draws:r.calls,triangles:r.triangles,geometry:m.geometries,textures:m.textures,activeZoneBackingMiB,activeZoneUniqueGeometry:ownedGeo.size,globe};
  },{q,kind,planet,xy});
  assert.equal(result.quality,q,'actual fixed quality retained');assert.ok(result.times.length===15&&result.times.every(n=>Number.isFinite(n)&&n>0));
  const after=await rawHeap(),row={label,...result,before,after,medianMs:+pct(result.times,.5).toFixed(3),p95Ms:+pct(result.times,.95).toFixed(3),p99Ms:+pct(result.times,.99).toFixed(3)};
  records.push(row);console.log('FIXED',tag,device,JSON.stringify(row));
  fs.writeFileSync(path.join(shots,`graphics-recovery-${tag}-${device}.json`),JSON.stringify({status:'partial',tag,device,first,peakSampledUsedMiB:peakUsed,peakSampledBackingMiB:peakBacking,records,errors:[...p.errs,...errors]},null,2));
  await p.screenshot({path:path.join(shots,`graphics-recovery-${tag}-${device}-${label}.png`)});
 }
 try{
  const webgl=await p.evaluate(()=>{const gl=VB.renderer.getContext(),i=gl.getExtension('WEBGL_debug_renderer_info');return i?gl.getParameter(i.UNMASKED_RENDERER_WEBGL):'unknown';});
  console.log('RENDERER',tag,device,webgl);
  await p.startHalden();await p.settleScene();
  first=await rawHeap();await capture('halden-start',qDefault,'halden');
  await prepare('wells','kharuun',qDefault,'surface');
  for(const q of candidate?[0,1,2,3]:[0,1,2])await capture('terrace-q'+q,q,'surface','kharuun',[1740,330]);
  await prepare('dry-measure','kharuun-orbit',qDefault,'orbit');
  for(const q of candidate?[0,1,2,3]:[0,1,2])await capture('kharuun-orbit-q'+q,q,'orbit','kharuun');
  await prepare('open-water-station','elyndra-orbit',qDefault,'orbit');await capture('elyndra-orbit-q'+qDefault,qDefault,'orbit','elyndra');
  await prepare('chandra-parallax','chandra-orbit',qDefault,'orbit');await capture('chandra-orbit-q'+qDefault,qDefault,'orbit','chandra');
  await prepare('halden','city',qDefault,'halden');await capture('halden-return',qDefault,'halden');
  const last=await rawHeap(),report={status:'complete',tag,device,viewport:phone?[844,390]:[960,540],renderer:webgl,framesPerView:15,first,last,peakSampledUsedMiB:peakUsed,peakSampledBackingMiB:peakBacking,retainedUsedDeltaMiB:+(last.usedMiB-first.usedMiB).toFixed(3),retainedBackingDeltaMiB:last.backingMiB==null||first.backingMiB==null?null:+(last.backingMiB-first.backingMiB).toFixed(3),records,errors:[...p.errs,...errors]};
  fs.writeFileSync(path.join(shots,`graphics-recovery-${tag}-${device}.json`),JSON.stringify(report,null,2));
  assert.equal(p.errs.length+errors.length,0,'no uncaught page/shader errors in fixed diagnostic');
 }finally{await cdp.detach().catch(()=>{});await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
