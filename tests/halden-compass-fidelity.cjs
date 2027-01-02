// Existing cantina approach: exact matched camera witness followed by real
// movement and normal interaction with Brannik in both browser profiles.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),before=process.argv.includes('baseline'),tag='halden-compass-'+(before?'baseline':'candidate')+'-'+(phone?'phone':'desktop');
require('./lib.cjs').run(async p=>{
 await p.evaluate(async()=>{VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=500;await VB.spawnAt('halden');});await p.settleScene();
 await p.evaluate(async()=>{const {placePlayer}=await import('/js/player.js'),at=VB.G.api.spot('cantinaOut');placePlayer(at.x,at.y,at.z,0);for(let i=0;i<30;i++)VB.step(1/30);});
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 for(const f of ['pilot.js','talkkit.js'])await p.addScriptTag({path:path.join(__dirname,f)});await p.waitForFunction(()=>window.H,null,{timeout:20000,polling:100});
 const metadata=await p.evaluate(()=>{
 const {G,cam,P}=VB,place=G.places.find(p=>p.id==='halden'),at=G.api.spot('cantinaOut');
 const mass=place.masses.filter(m=>m.kind==='hall').sort((a,b)=>Math.hypot(place.group.position.x+a.x-at.x,place.group.position.z+a.z-at.z)-Math.hypot(place.group.position.x+b.x-at.x,place.group.position.z+b.z-at.z))[0];
 const cx=place.group.position.x+mass.x,cz=place.group.position.z+mass.z,cy=place.group.position.y;
 const s=Math.sin(mass.yaw),c=Math.cos(mass.yaw);
 cam.position.set(cx+s*31,cy+4.9,cz+c*31);cam.lookAt(cx+s*13,cy+4.8,cz+c*13);cam.updateMatrixWorld();VB.draw();
 const i=VB.renderer.info;
 return {mass,centre:[cx,cy,cz],at:at.toArray(),camera:cam.position.toArray(),draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?performance.memory.usedJSHeapSize/1048576:null};
 });
 console.log('COMPASS EXTERIOR STRESS',JSON.stringify(metadata));await p.screenshot({path:'tests/shots/'+tag+'-street.png'});
 const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
 assert.equal(metadata.mass.wall,0x8a4232,'exact original cantina hall selected');
 // Retain the wide stress route as diagnostic in BOTH revisions. It is not
 // a substitute for the mandatory ordinary route profile gate below.
 const widePass=Object.keys(limits).every(k=>metadata[k]!=null&&metadata[k]<=limits[k]);console.log('COMPASS WIDE STRESS LIMIT',JSON.stringify({widePass,limits,metrics:metadata}));
 const metrics=()=>p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?performance.memory.usedJSHeapSize/1048576:null};});
 const ordinary=await p.evaluate(async({centre})=>{B.face(centre[0],centre[1]+2.5,centre[2],1);for(let i=0;i<30;i++)VB.step(1/30);return {pos:VB.P.pos.toArray(),cam:VB.cam.position.toArray(),fov:VB.cam.fov};},metadata);
 assert.ok(Math.hypot(ordinary.pos[0]-metadata.at[0],ordinary.pos[2]-metadata.at[2])<1.5,'actual native cantina approach, not landing pad');const ordinaryStats=await metrics();console.log('COMPASS DEFAULT CAMERA',JSON.stringify({ordinary,metrics:ordinaryStats}));
 await p.screenshot({path:'tests/shots/'+tag+'-ordinary-street.png'});
 const actualCourtRigs=await p.evaluate(async()=>{const {G,P,renderer}=VB,{figureMat}=await import('/js/people.js'),ids=['halden-listener-neret','halden-listener-sivi'],rows=ids.map(id=>{const n=G.npcs[id],g=n.group;let visibleBody=0;g.traverseVisible(m=>{if(m.isMesh&&m.material===figureMat)visibleBody++;});return {id,name:n.name,dist:n.pos.distanceTo(P.pos),visible:g.visible,eligible:n.haldenRigBatch,shadow:!!g.getObjectByName('namedRigShadow'),visibleBody,color:0};});const direct=renderer.renderBufferDirect;
   renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
     const before=renderer.info.render.calls,result=direct.call(this,camera,scene,geometry,material,object,group),inc=renderer.info.render.calls-before;
     if(inc>0&&!material.isMeshDepthMaterial&&!material.isMeshDistanceMaterial){for(let a=object;a;a=a.parent){const row=rows.find(r=>G.npcs[r.id].group===a);if(row){row.color+=inc;break;}}}return result;
   };
   try{VB.draw();}finally{renderer.renderBufferDirect=direct;}
   return {draws:renderer.info.render.calls,rows};
 });console.log('COMPASS COURT BATCH EXACT '+JSON.stringify(actualCourtRigs));
 assert.ok(actualCourtRigs.rows.every(q=>q.visible&&q.eligible&&q.shadow&&q.visibleBody===1&&q.dist>125&&q.dist<155),JSON.stringify(actualCourtRigs));
 if(phone)assert.ok(actualCourtRigs.rows.every(q=>q.color>0&&q.color<=2)&&actualCourtRigs.draws<=210,'same camera native named actor batch removes excess submissions '+JSON.stringify(actualCourtRigs));
 const originalFov=ordinary.fov;
 await p.evaluate(({centre,mass})=>{const [x,y,z]=centre,s=Math.sin(mass.yaw),c=Math.cos(mass.yaw);VB.cam.position.set(x+s*35,y+4.9,z+c*35);VB.cam.lookAt(x+s*13,y+4.8,z+c*13);VB.cam.fov=42;VB.cam.updateProjectionMatrix();VB.cam.updateMatrixWorld();},metadata);
 const detail=await metrics();console.log('COMPASS DETAIL FRAME (visual only)',JSON.stringify(detail));
 await p.screenshot({path:'tests/shots/'+tag+'-detail.png'});
 await p.evaluate(fov=>{VB.cam.fov=fov;VB.cam.updateProjectionMatrix();VB.step(1/30);},originalFov);
 const approached=await p.evaluate(()=>H.talk('brannik'));assert.ok(approached,'ordinary input through original entrance to Brannik');await p.waitForSelector('.talk');
 await p.screenshot({path:'tests/shots/'+tag+'-inside.png'});const witness=await p.evaluate(()=>({name:VB.G.npcs.brannik.name,pos:VB.P.pos.toArray(),mode:VB.G.mode,zone:VB.G.zone,text:document.querySelector('.talk')?.innerText.slice(0,200)}));
 console.log('COMPASS ORDINARY',JSON.stringify(witness));assert.ok(witness.text&&witness.mode==='foot'&&witness.zone==='city');
 const insideStats=await metrics();console.log('COMPASS ORDINARY INSIDE',JSON.stringify(insideStats));
 for(const [name,m] of [['ordinary street',ordinaryStats],['ordinary interior',insideStats]])assert.ok(Object.keys(limits).every(k=>m[k]!=null&&m[k]<=limits[k]),'unchanged Halden profile budgets '+name+' '+JSON.stringify(m));
 assert.equal(p.errs.length,0);
},phone?{w:844,h:390,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exitCode=1});
