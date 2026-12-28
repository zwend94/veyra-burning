// Native matched quality views, not a showroom: actual game scene, original
// placements/lease manager and visible Settings buttons. Fixture stages the
// player near each real location, then moves through the normal controller.
// The camera is fixed across Low/Medium/High for visual comparison.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const phone=process.argv.includes('phone'),baseline=process.argv.includes('--baseline'),tag=(baseline?'baseline-':'')+(phone?'phone':'desktop');
const subject=process.argv.find(s=>s.startsWith('--single='))?.slice(9);
const subjects=['kharuun-hab','dockhand','market-vendor','crooked-lantern','listener-gate','listener-hall','zenith-crown-spire'];
if(!subject){
 const {spawnSync}=require('node:child_process');
 let bad=0;
 for(const id of subjects){
   const result=spawnSync(process.execPath,[__filename,...process.argv.slice(2),'--single='+id],{stdio:'inherit'});
   if(result.status!==0)bad++;
 }
 process.exit(bad?1:0);
}
assert.ok(subjects.includes(subject),'known native scene');
const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
require('./lib.cjs').run(async p=>{
 const labels=['Low','Medium','High'],reports=[];
 const cdp=await p.context().newCDPSession(p);
 const readHeap=async label=>{
  const coarse=await p.evaluate(()=>({used:performance.memory?.usedJSHeapSize??null,total:performance.memory?.totalJSHeapSize??null}));
  const c=await cdp.send('Runtime.getHeapUsage');
  const mb=n=>typeof n==='number'?+(n/1048576).toFixed(2):null;
  const observed={label,coarseUsedMB:mb(coarse.used),coarseTotalMB:mb(coarse.total),cdpUsedMB:mb(c.usedSize),cdpTotalMB:mb(c.totalSize),cdpBackingMB:mb(c.backingStorageSize)};
  console.log('HEAP-DIAGNOSTIC',JSON.stringify(observed));return observed;
 };
 const heaps=[await readHeap('Halden ordinary recovery, before any detail')];
 const click=async (name)=>{const b=p.getByRole('button',{name,exact:true});await b.waitFor({timeout:5000});await p.waitForTimeout(200);return phone?b.tap():b.click();};
 async function setQuality(q){
  if(phone)await p.tap('[data-act="menu"]');else await p.keyboard.press('KeyP');
  await p.sim(.16);await click('Settings');await click(labels[q]);await click('Back');await click('Resume');await p.sim(.15);
  assert.equal(await p.evaluate(()=>VB.G.quality),q,'visible quality setting applies');
 }
 const shaderErrors=[];p.on('console',m=>{if(m.type()==='error'&&/shader|GL_INVALID|INVALID_OPERATION|program/i.test(m.text()))shaderErrors.push(m.text().slice(0,300));});
 try{
 if(subject==='zenith-crown-spire'){
   // Existing production flight entry and native station fitting consumer;
   // deterministic close-up camera is only for matched visual comparison.
   await setQuality(0);
   const setup=await p.evaluate(async()=>{
    const {G,cam}=VB,{V3}=await import('/js/core.js');G.story=99;G.flags.orbit=1;G.flags.flown=1;VB.missions.start();VB.spawnAt('cinder','space');const v=G.vehicles.find(v=>v.owned);VB.enter(v);
    for(let i=0;i<360&&G.mode!=='fly';i++)VB.step(1/30);
    const c=VB.caps.zenith,eye=c.pos.clone().add(V3(80,130,-130)),aim=c.pos.clone().add(V3(0,104,-38)),outward=eye.clone().sub(c.pos).normalize();
    v.pos.copy(eye).addScaledVector(outward,120);v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(eye,aim,V3(0,1,0)));v.vel.set(0,0,0);v.thr=0;
    for(let i=0;i<30;i++){VB.step(1/30);if(i%5===0)await new Promise(r=>setTimeout(r,10));}
    return {mode:G.mode,zone:G.zone,alive:VB.P.alive,eye:eye.toArray(),aim:aim.toArray()};
   });
   p.ok(setup.mode==='fly'&&setup.zone==='space'&&setup.alive,'actual production flight to native Zenith view '+JSON.stringify(setup));
   let original=null;
   for(const q of [0,1,2,0]){
    await setQuality(q);
    const result=await p.evaluate(async({setup,q,baseline})=>{
      const {G,cam,renderer}=VB,{V3}=await import('/js/core.js'),{fleetDetail}=await import('/js/space.js'),{HULLS}=await import('/js/fleet-detail-data.js'),{assetManifest}=await import('/js/asset-library.js');
      const cap=VB.caps.zenith,list=await assetManifest(),id='zenith-crown-spire',desired=baseline||q===0?id:id+(q===1?'-medium':'-high');
      const expectedTriangles=HULLS.zenith.rows.reduce((n,r)=>n+list.find(a=>a.id===(r[0]===id?desired:r[0])).triangles,0);
      for(let i=0;i<30;i++){VB.step(1/30);if(i%5===0)await new Promise(r=>setTimeout(r,20));}await fleetDetail.ready;
      for(let i=0;i<30;i++)VB.step(1/30);
      const meshes=fleetDetail.meshes(cap),actual=meshes[0]?.userData.fleetQualityVariant??(meshes.length?id:null),triangles=meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0);
      // Track these exact resources across the next UI quality change; no
      // fixture insertion, visibility alteration, or forced resource disposal.
      const prior=window.nativeCrownPrevious,retired=prior?.retired??null,priorCount=prior?.count??null;
      const record={count:meshes.length,retired:0};for(const m of meshes)m.geometry.addEventListener('dispose',()=>record.retired++);window.nativeCrownPrevious=record;
      cam.position.fromArray(setup.eye);cam.lookAt(V3(...setup.aim));cam.updateMatrixWorld();VB.draw();const r=renderer.info;
      return {id,q,desired,actual,expectedTriangles,triangles,draws:meshes.length,visible:meshes.every(m=>m.visible&&m.parent),retired,priorCount,solid:cap.boxes.map(b=>[b.x0,b.y0,b.z0,b.x1,b.y1,b.z1]),sceneDraws:r.render.calls,ktris:Math.round(r.render.triangles/1000),geometries:r.memory.geometries,textures:r.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,quality:G.quality,mode:G.mode,camera:cam.position.toArray()};
    },{setup,q,baseline});
    const {sceneDraws:draws,ktris,geometries,textures,heapMB}=result,metrics={draws,ktris,geometries,textures,heapMB};
    p.ok(result.actual===result.desired&&result.triangles===result.expectedTriangles&&result.draws===2&&result.visible&&result.mode==='fly','actual native Zenith q'+q+' '+JSON.stringify({...result,solid:result.solid.length}));
    p.ok(Object.entries(limits).every(([k,max])=>metrics[k]!=null&&metrics[k]<=max),'Zenith q'+q+' original device ceilings '+JSON.stringify(metrics));
    if(original){p.ok(JSON.stringify(result.solid)===JSON.stringify(original.solid),'original Zenith collision unchanged');if(!baseline)p.ok(result.retired===result.priorCount,'previous merged geometry retired once');}else original=result;
    reports.push(result);heaps.push(await readHeap(subject+' q'+q));await p.screenshot({path:path.join(__dirname,'shots',tag+'-'+subject+'-q'+q+(reports.filter(r=>r.q===q).length>1?'-return':'')+'.png')});
   }
   p.ok(baseline?reports.every(r=>r.triangles===reports[0].triangles):reports[0].triangles<reports[1].triangles&&reports[1].triangles<reports[2].triangles&&reports[3].triangles===reports[0].triangles,'Zenith native crown tier geometry and original return');
   const gone=await p.evaluate(async()=>{const {fleetDetail}=await import('/js/space.js'),cap=VB.caps.zenith,old=window.nativeCrownPrevious;VB.spawnAt('halden','city');return {remaining:fleetDetail.meshes(cap).length,retired:old.retired,count:old.count};});p.ok(gone.remaining===0&&gone.retired===gone.count,'native station fitting departure disposal '+JSON.stringify(gone));
 }else for(const id of [subject]){
   await setQuality(0);
   const setup=await p.evaluate(async id=>{
     const {G,P,cam}=VB,{V3}=await import('/js/core.js'),{placePlayer}=await import('/js/player.js'),{solid}=await import('/js/world.js'),{height}=await import('/js/khland.js');
     const zone=id.startsWith('listener-')?'city':id==='crooked-lantern'?'space':'kharuun',place=zone==='city'?'halden':zone==='space'?'cinder':'ashwater';
     VB.spawnAt(place,zone);
     const rows=zone==='city'?(await import('/js/halden-sanctuary-plan.js')).SANCTUARY_MODELS:zone==='space'?(await import('/js/cinder-crew.js')).cinderCrewRows(G.places.find(p=>p.zone==='space'&&p.id==='cinder')):(await import('/js/khdressing.js')).KHARUUN_PLACES;
     const row=rows.find(r=>r.id===id),y=row.y??height(...row.at),target=V3(row.at[0],y,row.at[1]);
     const offsets=id==='listener-gate'?[0,0,20]:id==='listener-hall'?[0,0,-7]:id==='kharuun-hab'?[9,0,6]:id==='dockhand'?[3,0,-1.2]:id==='market-vendor'?[2.8,0,-1.2]:[8,0,7];
     const eye=target.clone().add(V3(offsets[0],zone==='city'?1.85:(id==='dockhand'||id==='market-vendor')?1.65:2.5,offsets[2]));
     const aim=target.clone().add(V3(0,id==='listener-gate'?8:id==='listener-hall'?3.4:(id==='dockhand'||id==='market-vendor')?1.03:id==='kharuun-hab'?1.9:2.05,id==='listener-hall'?4:0));
     // A clear near-field starting position; the tested move is ordinary input,
     // while the authored comparison camera is intentionally deterministic.
     const radial=V3(offsets[0],0,offsets[2]).normalize(),start=target.clone().add(V3(offsets[0]+radial.x*1.9,0,offsets[2]+radial.z*1.9));
     start.y=zone==='city'?0:zone==='space'?y:height(start.x,start.z);
     const yaw=Math.atan2(start.x-target.x,start.z-target.z);
     placePlayer(start.x,start.y,start.z,yaw);
     return {zone,place,id,target:target.toArray(),eye:eye.toArray(),aim:aim.toArray(),start:start.toArray()};
   },id);
   await p.settleScene();
   const before=await p.evaluate(()=>VB.P.pos.toArray());
   if(phone){
    const r=await p.locator('#tl-stick').boundingBox(),x=r.x+r.width*.5,y=r.y+r.height*.55,c=await p.context().newCDPSession(p);
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-32}]});
    try{await p.sim(.38);}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
   }else{await p.keyboard.down('KeyW');await p.sim(.38);await p.keyboard.up('KeyW');}
   await p.sim(.12);
   const walked=await p.evaluate(before=>({distance:Math.hypot(VB.P.pos.x-before[0],VB.P.pos.z-before[2]),mode:VB.G.mode,alive:VB.P.alive}),before);
   p.ok(walked.distance>.2&&walked.mode==='foot'&&walked.alive,id+' normal '+(phone?'touch joystick':'keyboard')+' move '+JSON.stringify(walked));
   if(id==='dockhand'||id==='market-vendor'){
    // Pick an unobstructed real front-side eye under the identical Low base
    // geometry. Each sampled ray must hit the actual native actor first.
    const camera=await p.evaluate(async setup=>{
     const {scene}=VB,{THREE,V3}=await import('/js/core.js'),point=V3(...setup.target);
     scene.updateMatrixWorld(true);const meshes=[];scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o);});
     const isTarget=o=>{for(;o;o=o.parent)if(o.userData.placementId===setup.id)return true;return false;};
     const attempts=[];
     for(const [x,z] of (setup.id==='market-vendor'?[[2.8,-1.2],[-2.8,-1.2],[2.8,-.5],[-2.8,-.5],[3.4,-1.9],[-3.4,-1.9]]:[[3,-1.2],[3.6,-2.1],[3,-.55],[4.3,-.5],[2.8,-2.7],[3.7,0]])){
      const eye=point.clone().add(V3(x,1.62,z));let clear=0;
      for(const y of [1.5,1.15,.82]){
       const d=point.clone().add(V3(0,y,0)).sub(eye),ray=new THREE.Raycaster(eye,d.clone().normalize(),.01,d.length()+.23);
       const hit=ray.intersectObjects(meshes,false)[0];if(hit&&isTarget(hit.object))clear++;
      }
      attempts.push({eye:eye.toArray(),clear});
      if(clear===3)return {eye:eye.toArray(),clear,attempts};
     }
     return {eye:null,clear:0,attempts};
    },setup);
    p.ok(camera.clear===3,'unoccluded actual '+id+' head/torso/leg rays '+JSON.stringify(camera));
    assert.ok(camera.eye,'unobstructed matched camera');setup.eye=camera.eye;
   }
   let original=null;
   for(const q of [0,1,2,0]){
    await setQuality(q);
    const result=await p.evaluate(async({setup,q,baseline})=>{
      const {G,P,cam,env,scene,renderer}=VB,{THREE,V3}=await import('/js/core.js');
      const {assetManifest}=await import('/js/asset-library.js'),rows=await assetManifest(),entry=rows.find(a=>a.id===setup.id);
      const desired=baseline||q===0?entry.id:entry.id+(q===1?'-medium':'-high'),def=rows.find(a=>a.id===desired);
      const point=V3(...setup.target),find=()=>{
        let best=null,d=Infinity;scene.traverseVisible(o=>{
          if(o.userData.placementId!==setup.id)return;const at=o.position.distanceTo(point);
          if(at<d){d=at;best=o;}
        });return best;
      };
      let native;
      for(let i=0;i<70;i++){
        env.t=.06;env.force=0;VB.step(1/30);await new Promise(r=>setTimeout(r,35));
        native=find();if(native&&(native.userData.assetVariantId??entry.id)===desired)break;
      }
      // A normal game-time settling interval allows the existing GPU sweeper
      // to observe the replacement/obsolete resources. No forced GC.
      for(let i=0;i<30;i++){env.t=.06;env.force=0;VB.step(1/30);}
      // Fixed view from the actual native placement after the original frame
      // update; no asset inserted by the fixture and no diagnostic material.
      cam.position.fromArray(setup.eye);cam.lookAt(V3(...setup.aim));cam.updateMatrixWorld();scene.updateMatrixWorld(true);
      const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
      const model=find();let triangles=0,draws=0,visible=0;
      model?.traverseVisible(o=>{if(!o.isMesh)return;draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;if(frustum.intersectsObject(o))visible++;});
      const solid=(await import('/js/world.js')).solid(...[point.x,point.y+.7,point.z,.35,.6]).map(b=>[b.x0,b.y0,b.z0,b.x1,b.y1,b.z1]);
      VB.draw();const r=renderer.info;
      return {q,id:setup.id,desired,actual:model?.userData.assetVariantId??(model?entry.id:null),triangles,draws,visible,expectedTriangles:def?.triangles,expectedDraws:def?.draws,sceneDraws:r.render.calls,ktris:Math.round(r.render.triangles/1000),geometries:r.memory.geometries,textures:r.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,solid,camera:cam.position.toArray(),quality:G.quality};
    },{setup,q,baseline});
    const {sceneDraws:draws,ktris,geometries,textures,heapMB}=result,metrics={draws,ktris,geometries,textures,heapMB};
    p.ok(result.actual===result.desired&&result.triangles===result.expectedTriangles&&result.draws===result.expectedDraws&&result.visible>0,id+' actual native q'+q+' geometry '+JSON.stringify(result));
    p.ok(Object.entries(limits).every(([k,max])=>metrics[k]!=null&&metrics[k]<=max),id+' q'+q+' original device ceilings '+JSON.stringify(metrics));
    if(!original)original=result;else p.ok(JSON.stringify(result.solid)===JSON.stringify(original.solid),'same original '+id+' collision in q'+q);
    reports.push(result);heaps.push(await readHeap(id+' q'+q));
    await p.screenshot({path:path.join(__dirname,'shots',tag+'-'+id+'-q'+q+(reports.filter(r=>r.id===id&&r.q===q).length>1?'-return':'')+'.png')});
   }
   const a=reports.filter(r=>r.id===id);
   p.ok(baseline?a.every(r=>r.triangles===a[0].triangles):a[0].triangles<a[1].triangles&&a[1].triangles<a[2].triangles&&a[3].triangles===a[0].triangles,id+(baseline?' unchanged source geometry at every tier':' genuine increasing geometry and return to original low'));

 }
 if(subject.startsWith('listener-')){await p.evaluate(()=>VB.spawnAt('cinder','space'));await p.settleScene();p.ok(await p.evaluate(()=>{let n=0;VB.scene.traverse(o=>{if(o.userData.placementId?.startsWith('listener-'))n++;});return n===0;}),'actual court zone departure releases native placement visibility');}
 await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();await p.sim(1,1/30);heaps.push(await readHeap('Halden after quality swaps and departure'));
 p.ok(await p.evaluate(()=>{let count=0;VB.scene.traverseVisible(o=>{if(/-(medium|high)$/.test(o.userData.assetVariantId||''))count++;});return count===0;}),'no detail placement remains visible after zone departure');
 p.ok(shaderErrors.length===0,'no shader errors '+shaderErrors.join('\n'));
 }finally{await cdp.detach();fs.writeFileSync(path.join(__dirname,'shots',tag+'-'+subject+'-asset-quality.json'),JSON.stringify({reports,heaps},null,2));}
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
