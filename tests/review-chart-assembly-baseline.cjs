// Initial registered Chart Assembly arrival only. All archive readings, trips and filing use ordinary controls.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms), tap=async sel=>{await (phone?p.tap(sel):p.click(sel));await wait(170);};
 await p.evaluate(async()=>{
  VB.G.story=99;VB.G.flags.flown=1;await VB.spawnAt('chart-assembly','elyndra-orbit');
  window.O=await import('/js/universe.js');window.L=await import('/js/orbital-ledger.js');window.R=await import('/js/rpg.js');
  window.opState=id=>L.operationStage(VB.G.flags,'elyndra-orbit',id);
 });
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.sim(.5);await p.settleScene();

 const origin=await p.evaluate(async()=>{const {orbitOrigin}=await import('/js/orbit-interiors.js');return orbitOrigin(VB.G.places.find(p=>p.id==='chart-assembly'&&p.zone==='elyndra-orbit'));});
 const go=async points=>{for(const [x,z] of points){const r=await p.evaluate(async([o,x,z])=>{const target=new VB.P.pos.constructor(o[0]+x,o[1],o[2]+z),q=await PILOT,ok=await q.walk(()=>target,()=>Math.hypot(VB.P.pos.x-target.x,VB.P.pos.z-target.z)<1.6,95);for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);return{ok,relative:[VB.P.pos.x-o[0],VB.P.pos.y-o[1],VB.P.pos.z-o[2]],used:B.used};},[origin,x,z]);assert.ok(r.ok,'ordinary archive interior walk '+JSON.stringify({target:[x,z],...r}));}};
 const enterRoom=()=>go([[0,-26],[0,-80],[0,-101],[8,-100]]);
 const leaveRoom=()=>go([[0,-101],[0,-80],[0,-26]]);

 await enterRoom();await p.sim(.7);await wait(250);await p.sim(.3);
 const result=await p.evaluate(o=>{const {cam,renderer,draw}=VB;cam.position.set(o[0]+10.5,o[1]+2.8,o[2]-99.5);cam.lookAt(o[0]+20.39,o[1]+3.4,o[2]-94);cam.updateMatrixWorld();draw();const m=renderer.info;return{draws:m.render.calls,ktris:Math.round(m.render.triangles/1000),geometries:m.memory.geometries,textures:m.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(2):null};},origin);console.log('MATCHED BASELINE',tag,JSON.stringify(result));await p.shot('chart-archive-'+tag+'-baseline');assert.equal(p.errs.length,0);
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1)});
