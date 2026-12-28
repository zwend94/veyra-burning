// Rendered exterior fixture, not a full flight campaign replay. Ordinary ship
// launch establishes the production flight camera; radius-relative views are
// isolated fixture positions. Existing hull and detail share identical camera
// for before/after, no budget threshold changed.
const path=require('node:path'),{open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),tag=phone?'phone':'desktop',lifecycleOnly=process.argv.includes('--lifecycle');
const ceilings=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
(async()=>{
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone});
 const rows=[];let bad=0;const ok=(yes,label)=>{console.log((yes?'ok    ':'FAIL  ')+label);if(!yes)bad++;};
 try{
  await p.startHalden();
  const initial=await p.evaluate(()=>{
   const {G}=VB;G.story=99;G.flags.orbit=1;G.flags.flown=1;G.flags.capitalFleet={active:'sentinel',owned:{sentinel:{owned:true}}};VB.missions.start();VB.spawnAt('cinder','space');
   const v=G.vehicles.find(v=>v.owned);VB.enter(v);
   for(let i=0;i<360&&G.mode!=='fly';i++)VB.step(1/30);
   for(let i=0;i<20;i++)VB.step(1/30);
   return {mode:G.mode,quality:G.quality,far:VB.cam.far,owned:!!VB.caps['owned-capital-berth']};
  });
  ok(initial.mode==='fly'&&initial.quality===(phone?0:2)&&initial.far>=100000&&initial.owned,'production flight projection, default quality and private Sentinel '+JSON.stringify(initial));
  for(const id of lifecycleOnly?['owned-capital-berth']:['meridian','vigil','censure','patience','zenith','owned-capital-berth']){
   const setup=await p.evaluate(async id=>{
    const {G,cam}=VB,{fleetDetail}=await import('/js/space.js');const c=VB.caps[id],v=G.veh,V=cam.position.constructor;
    if(!c||!v)throw Error('native hull or craft missing '+id);
    const dist=id==='zenith'?260:Math.max(105,c.r*1.65),outward=new V(.82,.44,-.76).normalize(),eye=c.pos.clone().addScaledVector(outward,dist);
    // The actual flight camera first establishes near loading; the fixed art
    // view sits 120m in front of the fixture craft, not inside its hull.
    v.pos.copy(eye).addScaledVector(outward,120);v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(eye,c.pos,new V(0,1,0)));v.vel.set(0,0,0);v.thr=0;
    for(let i=0;i<30;i++){VB.step(1/30);if(i%5===0)await new Promise(r=>setTimeout(r,5));}
    await fleetDetail.ready;
    // Ensure the actual global GPU sweeper has observed mounted buffers before
    // the private berth disappears; deterministic retire regression separately
    // checks the two-sweep eviction contract.
    for(let i=0;i<20;i++)VB.step(1/30);
    const meshes=fleetDetail.meshes(c);window.fixtureDetail=meshes;window.fixtureCap=c;window.fixtureEye=eye;
    cam.position.copy(eye);cam.lookAt(c.pos);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();VB.draw();
    const triangles=meshes.reduce((s,m)=>s+m.geometry.attributes.position.count/3,0);
    return {id,n:meshes.length,triangles,shadow:meshes.every(m=>!m.castShadow&&m.userData.noShadow),position:eye.toArray(),quality:G.quality,zone:G.zone};
   },id);
   ok(setup.n>=2&&setup.n<=4&&setup.triangles>2000&&setup.triangles<=20000&&setup.shadow&&setup.zone==='space','actual near-camera runtime-mounted fitted hull '+JSON.stringify(setup));
   // Same real view, unchanged hull; render the procedural baseline for a
   // representative major ship and station to visually isolate improvement.
   const measure=()=>p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
   let before=null;
   if(id==='meridian'||id==='zenith'){
    await p.evaluate(()=>{for(const m of fixtureDetail)m.visible=false;});before=await measure();
    await p.screenshot({path:path.join(__dirname,'shots','fleet-'+tag+'-'+id+'-before.png')});
    await p.evaluate(()=>{for(const m of fixtureDetail)m.visible=true;});
   }
   const after=await measure();
   ok(Object.entries(ceilings).every(([k,max])=>after[k]!=null&&after[k]<=max),'existing resource ceilings '+id+' '+JSON.stringify(after));
   if(before)ok(after.draws>=before.draws&&after.ktris>before.ktris,'visible model contribution at identical camera '+id+' '+JSON.stringify({before,after}));
   await p.screenshot({path:path.join(__dirname,'shots','fleet-'+tag+'-'+id+'-after.png')});
   rows.push({setup,before,after});
  }
  // Same private ship in an offworld registered orbit, after scene unload.
  const offworld=await p.evaluate(async()=>{
   const {G,cam}=VB,{fleetDetail}=await import('/js/space.js');
   const old=fixtureDetail;let disposals=0;const traces=[];for(const m of old)m.geometry.addEventListener('dispose',()=>{disposals++;traces.push({id:m.geometry.id,parent:!!m.parent,stack:new Error().stack?.split('\n').slice(2,9)});});
   G.flags.capitalFleet={active:'sentinel',zone:'kharuun-orbit',owned:{sentinel:{owned:true,zone:'kharuun-orbit'}}};VB.spawnAt('owned-capital-berth','kharuun-orbit');
   const c=G.places.find(p=>p.id==='owned-capital-berth'&&p.zone==='kharuun-orbit').cap,v=G.vehicles.find(v=>v.owned);VB.enter(v);
   for(let i=0;i<360&&G.mode!=='fly';i++)VB.step(1/30);
   const V=cam.position.constructor,outward=new V(.8,.4,-.7).normalize(),eye=c.pos.clone().addScaledVector(outward,Math.max(105,c.r*1.65));v.pos.copy(eye).addScaledVector(outward,120);v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(eye,c.pos,new V(0,1,0)));v.vel.set(0,0,0);v.thr=0;
   for(let i=0;i<30;i++){VB.step(1/30);if(i%5===0)await new Promise(r=>setTimeout(r,5));}
   await fleetDetail.ready;const meshes=fleetDetail.meshes(c);window.offworldHull=c;window.offworldMeshes=meshes;
   cam.position.copy(eye);cam.lookAt(c.pos);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();VB.draw();
   const i=VB.renderer.info;return {zone:G.zone,mode:G.mode,count:meshes.length,oldDisposals:disposals,oldCount:old.length,oldGeometryCount:new Set(old.map(m=>m.geometry)).size,...(disposals!==old.length?{traces}:{}),draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
  });
  ok(offworld.zone==='kharuun-orbit'&&offworld.count>=2&&offworld.count<=4&&offworld.oldDisposals===offworld.oldCount,'same private ship kit in other registered orbit, old meshes disposed exactly once '+JSON.stringify(offworld));
  ok(Object.entries(ceilings).every(([k,max])=>offworld[k]!=null&&offworld[k]<=max),'offworld Sentinel unchanged resource ceilings');
  await p.screenshot({path:path.join(__dirname,'shots','fleet-'+tag+'-sentinel-kharuun.png')});
  const disposed=await p.evaluate(async()=>{const {fleetDetail}=await import('/js/space.js');let n=0;for(const m of offworldMeshes)m.geometry.addEventListener('dispose',()=>n++);VB.setZone('city');return {count:n,wanted:offworldMeshes.length,remaining:fleetDetail.meshes(offworldHull).length,parent:offworldMeshes.some(m=>!!m.parent)};});
  ok(disposed.count===disposed.wanted&&!disposed.remaining&&!disposed.parent,'owned fitting release before parent hull disposal '+JSON.stringify(disposed));
  ok(!p.errs.length,'no uncaught page errors');
  console.log(JSON.stringify({tag,rows,offworld,disposed,bad}));
  if(bad)process.exitCode=1;
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
