// Exact registered orbit and fixed perspectives for A/B visual/art/resource
// comparison. This fixture is not a substitute for ordinary flight/docking.
const path=require('node:path'),{open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),tag=phone?'phone':'desktop',mode=process.argv.includes('before')?'before':'after';
const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
(async()=>{const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone});let failed=0;
 try{await p.startHalden();await p.evaluate(()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.flags.orbit=1;VB.missions.start();VB.spawnAt('cinder','space');const craft=VB.G.vehicles.find(v=>v.owned);VB.enter(craft);for(let i=0;i<300&&VB.G.mode!=='fly';i++)VB.step(1/30);});
 for(const [name,eye,target] of [['capital-system',[1800,2050,-4560],[1350,1670,-5150]],['upper-hulls',[7100,2180,-4510],[6500,1720,-5050]],['commercial-yard',[4450,1890,2450],[3800,1500,1800]]]){
   const stats=await p.evaluate(async([eye,target])=>{const {G,cam,renderer}=VB,v=G.veh,V=cam.position.constructor;const cameraEye=new V(...eye),aim=new V(...target),back=cameraEye.clone().sub(aim).normalize();v.pos.copy(cameraEye).addScaledVector(back,260);v.vel.set(0,0,0);v.thr=0;v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(v.pos,aim,new V(0,1,0)));
   for(let i=0;i<30;i++){VB.step(1/30);if(i%5===0)await new Promise(r=>setTimeout(r,10));}cam.position.set(...eye);cam.lookAt(new V(...target));cam.updateMatrixWorld();VB.draw();const i=renderer.info,{zoneRoot}=await import('/js/world.js');let fittings=0;zoneRoot('space').traverse(o=>{if(o.visible&&['fleet-sensor-mast','fleet-armour-bay','fleet-radiator','fleet-gantry','fleet-dome'].includes(o.userData.placementId)&&o.position.distanceTo(cam.position)<1200)fittings++;});return {zone:G.zone,panorama:zoneRoot('space').getObjectByName('Dominion orbital panorama')?.children.length||0,fittings,draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};},[eye,target]);
   const ok=stats.zone==='space'&&Object.keys(limits).every(k=>stats[k]!=null&&stats[k]<=limits[k])&&(mode==='before'||(stats.panorama===14&&(name==='commercial-yard'||stats.fittings>=2)));if(!ok)failed++;
   console.log(ok?'ok':'FAIL',name,JSON.stringify(stats));await p.screenshot({path:path.join(__dirname,'shots','veyra-orbital-'+mode+'-'+tag+'-'+name+'.png')});
 }
 if(p.errs.length)failed++;if(failed)process.exitCode=1;
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
