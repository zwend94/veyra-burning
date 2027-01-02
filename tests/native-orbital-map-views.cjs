// Matched actual orbital appearance at the registered skip-drive arrival radius.
// Usage: node tests/native-orbital-map-views.cjs [desktop|phone] [before|after]
// The recovery and comparison cameras are fixtures, not an unseeded flight test.
const path=require('node:path'),fs=require('node:fs'),{open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),label=process.argv.includes('before')?'before':'after',device=phone?'phone':'desktop';
(async()=>{
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,freePointer:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]});
 const shaderErrors=[];p.on('console',m=>{if(/shader error|GL_INVALID|VALIDATE_STATUS/i.test(m.text()))shaderErrors.push(m.text().slice(0,400));});
 try {
  await p.startHalden();
  const results=[];
  for(const id of ['kharuun','elyndra']){
   const info=await p.evaluate(async ([id,phone])=>{
    const {G,P,cam,renderer}=VB,{surfaceFor}=await import('/js/universe.js'),{zoneRoot}=await import('/js/world.js'),planet=surfaceFor(id),site=G.places.find(q=>q.zone===planet.orbit&&q.spots?.spawn&&q.pads?.length);
    G.quality=phone?0:2;VB.remake();const loadStart=performance.now();await VB.spawnAt(site.id,planet.orbit);const loadMs=Math.round(performance.now()-loadStart);for(let i=0;i<12;i++)VB.step(1/30);
    const craft=G.vehicles.find(q=>q.owned);VB.enter(craft);for(let i=0;i<250&&G.mode!=='fly';i++)VB.step(1/30);
    if(G.zone!==planet.orbit||G.mode!=='fly'||G.veh!==craft)throw Error('Native flight entry failed '+id);
    const globe=zoneRoot(planet.orbit).getObjectByName('local-planet-globe');if(!globe)throw Error('Local globe missing '+id);
    const tex=globe.material.uniforms.uMap.value,center=planet.celestial.position,arrival=planet.orbitArrival;
    cam.position.copy(arrival);cam.lookAt(center);cam.far=130000;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    for(const e of document.querySelectorAll('.toast,.banner,.radio')) e.style.display='none';VB.draw();
    return {id,site:site.id,zone:G.zone,quality:G.quality,loadMs,width:tex.image.width,height:tex.image.height,mapBytes:tex.image.data.byteLength,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMiB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576*10)/10,alive:P.alive};
   },[id,phone]);
   results.push(info);console.log(JSON.stringify(info));
   await p.screenshot({path:path.join(__dirname,'shots',`orbital-map-${label}-${id}-${device}.png`),timeout:120000});
  }
  // The two distant discs in the actual Veyra orbit keep their registered
  // directions and map widths, even after leaving both local globes.
  await p.evaluate(async()=>{const {G}=VB;await VB.spawnAt('cinder','space');for(let i=0;i<12;i++)VB.step(1/30);const craft=G.vehicles.find(q=>q.owned);VB.enter(craft);for(let i=0;i<250&&G.mode!=='fly';i++)VB.step(1/30);});
  for(const id of ['kharuun','elyndra']){
   const info=await p.evaluate(async id=>{
    const {G,P,cam,renderer}=VB,{sightings}=await import('/js/celestial.js'),s=sightings('space').find(q=>q.id===id),disc=VB.scene.getObjectByName('celestial:'+id);
    if(G.zone!=='space'||!s||!disc?.visible)throw Error('Missing actual distant disc '+id);
    const V=P.pos.constructor;cam.lookAt(cam.position.clone().add(new V(s.dir.x,s.dir.y,s.dir.z)));cam.updateMatrixWorld();VB.draw();
    return {id,distant:true,angle:s.angle,width:disc.material.uniforms.uMap.value.image.width,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMiB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576*10)/10,alive:P.alive};
   },id);results.push(info);console.log(JSON.stringify(info));
   await p.screenshot({path:path.join(__dirname,'shots',`orbital-map-${label}-${id}-remote-${device}.png`),timeout:120000});
  }
  fs.writeFileSync(path.join(__dirname,'shots',`orbital-map-${label}-${device}.json`),JSON.stringify(results,null,2));
  const limits=phone?{draws:210,triangles:1460000,geometries:550,textures:85,heapMiB:260}:{draws:225,triangles:1460000,geometries:540,textures:100,heapMiB:245};
  const failures=results.flatMap(q=>Object.entries(limits).filter(([k,n])=>q[k]>n).map(([k,n])=>`${q.id} ${k}: ${q[k]}>${n}`));
  if(label==='after'&&results.some(q=>q.width!==(q.distant?(phone?192:512):(phone?256:512))))failures.push('native/remote map width mismatch');
  if(p.errs.length||shaderErrors.length||results.some(q=>!q.alive)||failures.length)throw Error(JSON.stringify({pageErrors:p.errs,shaderErrors,failures}));
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
