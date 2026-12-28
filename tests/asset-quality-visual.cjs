// Native matched quality views, not a showroom: actual game scene, original
// placements/lease manager and visible Settings buttons. Fixture stages the
// player near each real location, then moves through the normal controller.
// The camera is fixed across Low/Medium/High for visual comparison.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const phone=process.argv.includes('phone'),baseline=process.argv.includes('--baseline'),tag=(baseline?'baseline-':'')+(phone?'phone':'desktop');
const subject=process.argv.find(s=>s.startsWith('--single='))?.slice(9);
const subjects=['kharuun-hab','dockhand','crooked-lantern'];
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
 for(const id of [subject]){
   await setQuality(0);
   const setup=await p.evaluate(async id=>{
     const {G,P,cam}=VB,{V3}=await import('/js/core.js'),{placePlayer}=await import('/js/player.js'),{solid}=await import('/js/world.js'),{height}=await import('/js/khland.js');
     const zone=id==='crooked-lantern'?'space':'kharuun',place=zone==='space'?'cinder':'ashwater';
     VB.spawnAt(place,zone);
     const rows=zone==='space'?(await import('/js/cinder-crew.js')).cinderCrewRows(G.places.find(p=>p.zone==='space'&&p.id==='cinder')):(await import('/js/khdressing.js')).KHARUUN_PLACES;
     const row=rows.find(r=>r.id===id),y=row.y??height(...row.at),target=V3(row.at[0],y,row.at[1]);
     const offsets=id==='kharuun-hab'?[9,0,6]:id==='dockhand'?[3,0,-1.2]:[8,0,7];
     const eye=target.clone().add(V3(offsets[0],id==='dockhand'?1.65:2.5,offsets[2]));
     const aim=target.clone().add(V3(0,id==='dockhand'?1.03:id==='kharuun-hab'?1.9:2.05,0));
     // A clear near-field starting position; the tested move is ordinary input,
     // while the authored comparison camera is intentionally deterministic.
     const radial=V3(offsets[0],0,offsets[2]).normalize(),start=target.clone().add(V3(offsets[0]+radial.x*1.9,0,offsets[2]+radial.z*1.9));
     start.y=zone==='space'?y:height(start.x,start.z);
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
   if(id==='dockhand'){
    // Pick an unobstructed real front-side eye under the identical Low base
    // geometry. Each sampled ray must hit the actual native actor first.
    const camera=await p.evaluate(async setup=>{
     const {scene}=VB,{THREE,V3}=await import('/js/core.js'),point=V3(...setup.target);
     scene.updateMatrixWorld(true);const meshes=[];scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o);});
     const isTarget=o=>{for(;o;o=o.parent)if(o.userData.placementId==='dockhand')return true;return false;};
     const attempts=[];
     for(const [x,z] of [[3,-1.2],[3.6,-2.1],[3,-.55],[4.3,-.5],[2.8,-2.7],[3.7,0]]){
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
    p.ok(camera.clear===3,'unoccluded actual dockhand head/torso/leg rays '+JSON.stringify(camera));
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
      let cinder=null;
      if(setup.id==='crooked-lantern'){
        const ids=['crooked-lantern','sefna-arel','ilan-oss'],actors=[];
        scene.traverseVisible(o=>{if(!ids.includes(o.userData.placementId))return;let draws=0,triangles=0;o.traverseVisible(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});const id=o.userData.assetVariantId??o.userData.placementId;actors.push({canonical:o.userData.placementId,id,draws,triangles,bytes:rows.find(a=>a.id===id)?.bytes});});
        cinder={actors,draws:actors.reduce((n,a)=>n+a.draws,0),triangles:actors.reduce((n,a)=>n+a.triangles,0),bytes:actors.reduce((n,a)=>n+a.bytes,0),handles:G.handles.filter(h=>['Talk to Sefna Arel','Talk to Ilan Oss'].includes(h.label)&&h.zone==='space').map(h=>h.label).sort()};
      }
      VB.draw();const r=renderer.info;
      return {cinder,q,id:setup.id,desired,actual:model?.userData.assetVariantId??(model?entry.id:null),triangles,draws,visible,expectedTriangles:def?.triangles,expectedDraws:def?.draws,sceneDraws:r.render.calls,ktris:Math.round(r.render.triangles/1000),geometries:r.memory.geometries,textures:r.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,solid,camera:cam.position.toArray(),quality:G.quality};
    },{setup,q,baseline});
    const {sceneDraws:draws,ktris,geometries,textures,heapMB}=result,metrics={draws,ktris,geometries,textures,heapMB};
    p.ok(result.actual===result.desired&&result.triangles===result.expectedTriangles&&result.draws===result.expectedDraws&&result.visible>0,id+' actual native q'+q+' geometry '+JSON.stringify(result));
    p.ok(Object.entries(limits).every(([k,max])=>metrics[k]!=null&&metrics[k]<=max),id+' q'+q+' original device ceilings '+JSON.stringify(metrics));
    if(result.cinder){const c=result.cinder;p.ok(c.actors.length===3&&c.actors.some(a=>a.id==='sefna-arel')&&c.actors.some(a=>a.id==='ilan-oss')&&c.handles.length===2&&c.draws<=13&&c.triangles<7500&&c.bytes<224*1024,'actual simultaneous local Cinder guard and both original speech handles '+JSON.stringify(c));}
    if(!original)original=result;else p.ok(JSON.stringify(result.solid)===JSON.stringify(original.solid),'same original '+id+' collision in q'+q);
    reports.push(result);heaps.push(await readHeap(id+' q'+q));
    await p.screenshot({path:path.join(__dirname,'shots',tag+'-'+id+'-q'+q+(reports.filter(r=>r.id===id&&r.q===q).length>1?'-return':'')+'.png')});
   }
   const a=reports.filter(r=>r.id===id);
   p.ok(baseline?a.every(r=>r.triangles===a[0].triangles):a[0].triangles<a[1].triangles&&a[1].triangles<a[2].triangles&&a[3].triangles===a[0].triangles,id+(baseline?' unchanged source geometry at every tier':' genuine increasing geometry and return to original low'));

 }
 await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();await p.sim(1,1/30);heaps.push(await readHeap('Halden after quality swaps and departure'));
 p.ok(await p.evaluate(()=>{let count=0;VB.scene.traverseVisible(o=>{if(/-(medium|high)$/.test(o.userData.assetVariantId||''))count++;});return count===0;}),'no detail placement remains visible after zone departure');
 p.ok(shaderErrors.length===0,'no shader errors '+shaderErrors.join('\n'));
 }finally{await cdp.detach();fs.writeFileSync(path.join(__dirname,'shots',tag+'-'+subject+'-asset-quality.json'),JSON.stringify({reports,heaps},null,2));}
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
