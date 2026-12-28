// Isolated authoring capture: actual game renderer, source district builders,
// native GLB leases and exact new collision geometry. This is NOT full city
// acceptance: the neighboring legacy road network is deliberately not mounted.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{open}=require('./lib.cjs');
const profile=process.argv[2]||'desktop',phone=profile==='phone',out=path.join(__dirname,'shots','connected-worlds',profile);
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const [browser,p]=await open(phone?{w:844,h:390,tap:true}:{w:1280,h:720});
 try{
  await p.startHalden();await p.sim(.3);
  const result=await p.evaluate(async phone=>{
   const {THREE,V3}=await import('/js/core.js'),{roots}=await import('/js/world.js'),{DISTRICTS,buildDistrict}=await import('/js/districts.js'),{surfaceCuts}=await import('/js/surface-rails.js'),{compactDistrict,compactRail}=await import('/js/connected-worlds-plan.js'),{mountCompactBoulevard}=await import('/js/compact-boulevard.js'),{mountCompactFrontage}=await import('/js/compact-frontage.js'),{streamCity}=await import('/js/city.js'),{updateSurfaceRoads}=await import('/js/surface-network.js');
   const {renderer,cam,G,scene,env}=VB;G.quality=phone?0:1;VB.remake();env.t=.18;env.force=0;
   for(const e of document.body.children)if(e.tagName!=='CANVAS')e.style.visibility='hidden';
   function frame(eye,look){cam.position.set(...eye);cam.lookAt(...look);cam.updateMatrixWorld(true);VB.draw();return{image:renderer.domElement.toDataURL('image/png'),metrics:{draws:renderer.info.render.calls,ktris:Math.round(renderer.info.render.triangles/1000),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null}};}
   const old={};VB.spawnAt('glass');for(let i=0;i<15;i++)VB.step(1/30);
   for(const [name,eye,look] of [['street',[1920,51,48],[1920,50,-32]],['aerial',[2150,1000,-1500],[2080,45,0]]]){streamCity(V3(...eye),true);updateSurfaceRoads(V3(...eye),G.quality);old[name]=frame(eye,look);}
   // Exact candidate district modules, preserved content and colliders, no
   // hand-painted mock. Hide unrelated legacy world for composition preview;
   // merged-budget evidence must later use all real neighboring city content.
   const visible=roots.city.visible;roots.city.visible=false;
   const candidate=new THREE.Group();scene.add(candidate);
   for(const id of ['glass','anchorage']){const d=DISTRICTS.find(x=>x.id===id);candidate.add(buildDistrict(compactDistrict(d),{railOpenings:surfaceCuts(id).map(compactRail)}).group);}
   // Keep fixed Dominion authored district in the comparable candidate vista.
   const court=DISTRICTS.find(x=>x.id==='court');candidate.add(buildDistrict(court,{surfaceRoads:true}).group);
   const road=mountCompactBoulevard(candidate),front=mountCompactFrontage({root:candidate,interaction:false});
   const views=[['street',[-1120,35,-1252],[-1046,43,-1252]],['interior',[-1082,39,-1262],[-1082,39,-1277]],['aerial',[-560,1000,-2300],[-1280,70,-1280]]];
   front.update(V3(-1082,38,-1269),G.quality);for(let i=0;i<200&&front.stats().pending;i++)await new Promise(r=>setTimeout(r,50));
   const mounted=front.stats();if(mounted.assets.length!==(phone?2:3))throw Error('Missing approved native frontage GLBs: '+JSON.stringify(mounted));
   const after={};for(const [name,eye,look] of views)after[name]=frame(eye,look);
   front.update(V3(0,0,0),G.quality);if(front.stats().assets.length)throw Error('Frontage lease not evicted');
   front.release();road.release();candidate.removeFromParent();candidate.traverse(o=>{if(o.isMesh)o.geometry.dispose();});roots.city.visible=visible;
   return{old,after,mounted,label:'isolated authored pair composition only, not existing full scene budgets or final gameplay'};
  },phone);
  for(const phase of ['old','after'])for(const [name,view] of Object.entries(result[phase])){fs.writeFileSync(path.join(out,phase+'-'+name+'.png'),Buffer.from(view.image.split(',')[1],'base64'));delete view.image;}
  assert.equal(p.errs.length,0,JSON.stringify(p.errs));fs.writeFileSync(path.join(out,'metrics.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
