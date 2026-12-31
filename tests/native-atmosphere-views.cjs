// Matched native-orbit atmosphere art fixture, not an unseeded flight or physical-device test.
// Usage: node tests/native-atmosphere-views.cjs [desktop|phone] [before|after] [close] [world=elyndra]
const path=require('node:path'),fs=require('node:fs'),{open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),close=process.argv.includes('close'),label=(process.argv.includes('before')?'before':'after')+(close?'-close':''),device=phone?'phone':'desktop';
const worlds=process.argv.filter(a=>a.startsWith('world=')).map(a=>a.slice(6));
(async()=>{
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,freePointer:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]});
 const shaderErrors=[];p.on('console',m=>{if(/shader error|GL_INVALID|VALIDATE_STATUS/i.test(m.text()))shaderErrors.push(m.text().slice(0,400));});
 try {
  await p.startHalden();
  const results=[];
  for(const id of worlds.length?worlds:['kharuun','elyndra','chandra']){
   const info=await p.evaluate(async ([id,phone,close])=>{
    const {G,P,cam,renderer}=VB,{surfaceFor}=await import('/js/universe.js'),{zoneRoot}=await import('/js/world.js'),planet=surfaceFor(id),site=G.places.find(q=>q.zone===planet.orbit&&q.spots?.spawn&&q.pads?.length);
    if(!site)throw Error('No native orbital recovery site '+id);
    G.quality=phone?0:2;VB.remake();await VB.spawnAt(site.id,planet.orbit);for(let i=0;i<12;i++)VB.step(1/30);
    const craft=G.vehicles.find(q=>q.owned);VB.enter(craft);for(let i=0;i<250&&G.mode!=='fly';i++)VB.step(1/30);
    if(G.zone!==planet.orbit||G.mode!=='fly'||G.veh!==craft)throw Error('Native flight entry failed '+id);
    const globe=zoneRoot(planet.orbit).getObjectByName('local-planet-globe');if(!globe)throw Error('Local globe missing '+id);
    // Oblique sun-facing view: limb and twilight both appear at the same apparent radius.
    const V=P.pos.constructor,r=planet.celestial.radius,center=planet.celestial.position;
    cam.position.copy(center).addScaledVector(new V(.08,.2,1).normalize(),r*(close?1.16:phone?4.2:3.1));cam.lookAt(close?center.clone().addScaledVector(new V(.92,0,-.073),r*.65):center);cam.far=130000;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    for(const e of document.querySelectorAll('.toast,.banner,.radio')) e.style.display='none';
    VB.draw();
    return {id,site:site.id,zone:G.zone,quality:G.quality,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMiB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576*10)/10,shell:!!globe.getObjectByName('local-atmosphere-shell'),alive:P.alive};
   },[id,phone,close]);
   results.push(info);console.log(JSON.stringify(info));
   await p.screenshot({path:path.join(__dirname,'shots',`atmosphere-${label}-${id}-${device}.png`),timeout:120000});
  }
  fs.writeFileSync(path.join(__dirname,'shots',`atmosphere-${label}-${device}.json`),JSON.stringify(results,null,2));
  // Same strict resource ceilings as tests/budget.cjs; this fixture only
  // covers the affected orbital angles, not the complete budget suite.
  const limits=phone?{draws:210,triangles:1460000,geometries:550,textures:85,heapMiB:260}:{draws:225,triangles:1460000,geometries:540,textures:100,heapMiB:245};
  const failures=results.flatMap(q=>Object.entries(limits).filter(([k,n])=>q[k]>n).map(([k,n])=>`${q.id} ${k}: ${q[k]}>${n}`));
  if(label.startsWith('after')&&results.some(q=>!q.shell))failures.push('native atmosphere shell missing');
  if(p.errs.length||shaderErrors.length||results.some(q=>!q.alive)||failures.length)throw Error(JSON.stringify({pageErrors:p.errs,shaderErrors,failures}));
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
