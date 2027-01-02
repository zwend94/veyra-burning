// Existing cantina approach: exact matched camera witness followed by real
// movement and normal interaction with Brannik in both browser profiles.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),before=process.argv.includes('baseline'),tag='halden-compass-'+(before?'baseline':'candidate')+'-'+(phone?'phone':'desktop');
require('./lib.cjs').run(async p=>{
 await p.evaluate(()=>{VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=500;VB.spawnAt('halden');const at=VB.G.api.spot('cantinaOut');VB.P.pos.copy(at);VB.step(1/30);});await p.settleScene();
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
 console.log('COMPASS EXTERIOR',JSON.stringify(metadata));await p.screenshot({path:'tests/shots/'+tag+'-street.png'});
 const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
 assert.equal(metadata.mass.wall,0x8a4232,'exact original cantina hall selected');
 assert.ok(Object.keys(limits).every(k=>metadata[k]!=null&&metadata[k]<=limits[k]),'existing Halden profile budgets');
 if(before)return;
 await p.evaluate(()=>VB.step(1/30));const approached=await p.evaluate(()=>H.talk('brannik'));assert.ok(approached,'ordinary input through original entrance to Brannik');await p.waitForSelector('.talk');
 await p.screenshot({path:'tests/shots/'+tag+'-inside.png'});const witness=await p.evaluate(()=>({name:VB.G.npcs.brannik.name,pos:VB.P.pos.toArray(),mode:VB.G.mode,zone:VB.G.zone,text:document.querySelector('.talk')?.innerText.slice(0,200)}));
 console.log('COMPASS ORDINARY',JSON.stringify(witness));assert.ok(witness.text&&witness.mode==='foot'&&witness.zone==='city');assert.equal(p.errs.length,0);
},phone?{w:844,h:390,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exitCode=1});
