// REVIEW ONLY. Candidate ordinary flight with the existing Highwater recovery
// and bot input helper. No ship position/rotation or camera teleport after spawn.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const shader=[];p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 await p.evaluate(async()=>{VB.G.flags.kharuun={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7},green:{step:6,account:'shared',allocation:'essential',term:'cooperative'}};VB.G.credits=5000;await VB.spawnAt('highwater-court','kharuun');});
 await p.waitForFunction(()=>VB.G.zone==='kharuun'&&VB.G.mode==='foot',null,{timeout:12000});await p.settleScene();
 const approached=await p.evaluate(async()=>{
  const ship=VB.G.vehicles.find(v=>v.owned&&v.parked&&!v.ground);if(!ship)return {ok:false,why:'no parked craft'};
  window.ownGreenFlightShip=ship;const pilot=await PILOT;
  const ok=await pilot.walk(()=>ship.pos,()=>/Board/i.test(B.prompt()),120);
  return {ok,prompt:B.prompt(),ship:ship.pos.toArray(),player:VB.P.pos.toArray()};
 });
 p.ok(approached.ok,'ordinary parked craft approach '+JSON.stringify(approached));assert.ok(approached.ok);
 await p.keyboard.press('KeyE');await p.sim(.2);
 const result=await p.evaluate(async()=>{
  const {G,cam,P}=VB,{THREE,V3}=await import('/js/core.js'),ship=window.ownGreenFlightShip;
  if(G.mode!=='fly'||G.veh!==ship)return {ok:false,why:'normal Board did not enter owned ship',mode:G.mode};
  const rows=()=>G.ents.filter(e=>e.zone==='kharuun'&&e.kind==='ship'&&e.faction==='civil'&&e.alive);
  const target=V3(1800,280,1100),look=V3(1775,150,560);let t=0,peak=0;const samples=[];
  const measure=label=>{VB.draw();cam.updateMatrixWorld(true);const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),i=VB.renderer.info;return {label,mode:G.mode,zone:G.zone,ship:ship.pos.toArray(),camera:cam.position.toArray(),roles:rows().map(e=>{e.group.updateMatrixWorld(true);let meshes=0;e.group.traverse(o=>{if(o.isMesh&&o.visible&&fr.intersectsObject(o))meshes++;});return {name:e.name,meshes,passive:e.passive&&!e.mission};}),draws:i.render.calls,triangles:i.render.triangles,geometries:i.memory.geometries,textures:i.memory.textures,jsHeapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};};
  try{
   // Normal vertical lift before ordinary flight controls, then move to
   // the same vicinity as the fixed aerial diagnostic (without seeding it).
   B.key('Space',true);while(ship.pos.y<155&&t<12&&G.mode==='fly'){B.sim(.1);t+=.1;peak=Math.max(peak,rows().length);}
   B.key('Space',false);if(ship.pos.y<140)return {ok:false,why:'ordinary climb did not reach safe altitude',pos:ship.pos.toArray()};
   let leg=0;while(ship.pos.distanceTo(target)>100&&leg<45&&G.mode==='fly'&&G.zone==='kharuun'){B.flyTo(target,.47);B.sim(.1);leg+=.1;peak=Math.max(peak,rows().length);if(Math.round(leg*10)%30===0)await new Promise(r=>setTimeout(r,0));}
   if(ship.pos.distanceTo(target)>150||G.mode!=='fly'||G.zone!=='kharuun')return{ok:false,why:'ordinary approach did not reach green aerial vicinity',pos:ship.pos.toArray(),leg};
   samples.push(measure('arrival-turn'));
   const view=()=>cam.getWorldDirection(V3()).dot(look.clone().sub(cam.position).normalize());
   for(let i=0;i<240&&G.mode==='fly'&&G.zone==='kharuun';i++){
    B.flyTo(look,.24);B.sim(.1);peak=Math.max(peak,rows().length);
    if(i%20===0&&view()>.6)samples.push(measure('green-ordinary-flight-'+i));
    if(samples.length>=7)break;
    if(i%30===0)await new Promise(r=>setTimeout(r,0));
   }
   return{ok:G.mode==='fly'&&G.veh===ship&&samples.length>=3&&P.alive,peak,samples,actualCamera:true};
  }finally{for(const k of ['KeyW','KeyS','Space','ShiftLeft'])B.key(k,false);}
 });
 const limits={draws:225,triangles:1460000,geometries:540,textures:100,jsHeapMiB:245};
 const samples=result.samples||[],bad=samples.flatMap(s=>Object.keys(limits).filter(k=>s[k]==null||s[k]>limits[k]).map(k=>({label:s.label,metric:k,value:s[k],limit:limits[k]})));
 console.log('ordinary flight metric evidence',JSON.stringify({result,limits,bad}));await p.shot('kharuun-green-traffic-ordinary-flight');
 fs.writeFileSync(path.join(__dirname,'shots','kharuun-green-traffic-ordinary-flight.json'),JSON.stringify({source:process.env.KHARUUN_REVIEW_SOURCE,approached,result,limits,bad,shaderErrors:shader,pageErrors:p.errs},null,2));
 p.ok(result.ok,'ordinary owned flight reached the green precinct aerial vicinity');p.ok(result.peak===2,'actual native two-craft ceiling and visible region');p.ok(samples.some(s=>s.roles.some(e=>e.meshes>0&&e.passive)),'civilian craft in ordinary chase camera');p.ok(bad.length===0,'unchanged ordinary desktop budgets '+JSON.stringify(bad));p.ok(!p.errs.length&&!shader.length,'no actual page/shader errors');
},{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
