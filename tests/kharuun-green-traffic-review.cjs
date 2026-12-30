// REVIEW ONLY. One desktop capture from the existing registered Highwater
// recovery and ordinary input route. Exact pinned source trees are external.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const kind=process.argv[2],candidate=kind==='after',shots=path.join(__dirname,'shots');
assert.ok(['before','after'].includes(kind));
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const shader=[];p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 await p.evaluate(async()=>{
  VB.G.flags.kharuun={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7},green:{step:6,account:'shared',allocation:'essential',term:'cooperative'}};
  VB.G.credits=5000;await VB.spawnAt('highwater-court','kharuun');
 });
 await p.waitForFunction(()=>VB.G.zone==='kharuun'&&VB.G.mode==='foot',null,{timeout:12000});await p.settleScene();
 // Existing Highwater walk fixture: same registered start, route solver and
 // ordinary KeyW input; no aircraft placement, motion or destination seeding.
 const ordinary=await p.evaluate(async()=>{
  const goal=[1940,565],{height}=await import('/js/khland.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
  const start=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>solid(x,height(x,z)+1.1,z,.55,.7).length===0;
  const route=boundedGroundPath(start,goal,{clear,center:[1940,565],step:2,extent:100});if(!route)return {ok:false,start,goal};
  let leg=1,frames=0;
  try{while(leg<route.length&&frames++<4000){const [x,z]=route[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);if(d<.9){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}
  finally{B.key('KeyW',false);B.sim(.1);}
  return {ok:leg===route.length,start,pos:VB.P.pos.toArray(),frames};
 });
 p.ok(ordinary.ok,'ordinary Highwater walk '+JSON.stringify(ordinary));assert.ok(ordinary.ok);
 const result=await p.evaluate(async()=>{
  const {G,cam}=VB,{THREE,V3}=await import('/js/core.js'),{roots,solid}=await import('/js/world.js'),{height}=await import('/js/khland.js');
  const sample=()=>G.ents.filter(e=>e.zone==='kharuun'&&e.faction==='civil'&&e.kind==='ship'&&e.alive);
  let peak=0,clear=true,safe=true,roles=new Set(),life=new Set();
  for(let i=0;i<480;i++){VB.step(1/30);if(i%15===0){const rows=sample();peak=Math.max(peak,rows.length);for(const e of rows){roles.add(e.name);life.add(e);safe&&=e.passive===true&&!e.mission&&!e.keep;clear&&=solid(e.pos.x,e.pos.y,e.pos.z,e.r).length===0&&e.pos.y-height(e.pos.x,e.pos.z)>e.r;}}if(i%30===0)await new Promise(r=>setTimeout(r,0));}
  const stat=()=>{const i=VB.renderer.info;return{draws:i.render.calls,triangles:i.render.triangles,geometries:i.memory.geometries,textures:i.memory.textures,jsHeapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};};
  VB.draw();const gameplay=stat();
  VB.env.t=.075;
  // Fixed identical overview camera for evidence; gameplay/player stays on
  // the ordinary walked destination and no traffic positions are touched.
  cam.position.copy(V3(1800,280,1100));cam.lookAt(V3(1775,150,560));cam.updateMatrixWorld(true);cam.updateProjectionMatrix();
  const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const visible=sample().map(e=>{e.group.updateMatrixWorld(true);let meshes=0;e.group.traverse(o=>{if(o.isMesh&&o.visible&&frustum.intersectsObject(o))meshes++;});return{name:e.name,type:e.type,pos:e.pos.toArray(),meshes,attached:e.group.parent===roots.kharuun&&roots.kharuun.visible&&e.group.visible};});
  VB.draw();window.trafficEvidenceActors=[...life];
  return {roles:[...roles].sort(),peak,safe,clear,visible,gameplay,pose:{position:cam.position.toArray(),quaternion:cam.quaternion.toArray(),cameraFov:cam.fov,viewport:[innerWidth,innerHeight]},render:stat()};
 });
 await p.screenshot({path:path.join(shots,'kharuun-traffic-review-'+kind+'.png')});
 console.log('traffic evidence',JSON.stringify(result));
 if(candidate){
  p.ok(result.peak===2&&result.safe&&result.clear,'native roles passive and bounded in actual surface play');p.ok(result.visible.length===2&&result.visible.every(e=>e.attached&&e.meshes>0),'both actual native role meshes in matched camera frustum '+JSON.stringify(result.visible));p.ok(result.roles.includes('Green precinct water-supply freighter')&&result.roles.includes('Highwater maintenance shuttle'),'distinct water supply and maintenance routes');
 }else p.ok(result.peak===0&&result.visible.length===0,'baseline has no civilian green precinct actors');
 // Actual registered recovery and normal zone teardown, not a claimed
 // ordinary 2 km walk or orbit flight. Capture detached group ownership.
 await p.evaluate(async()=>{await VB.spawnAt('ashwater','kharuun');});await p.settleScene();await p.sim(.3);
 const localClear=await p.evaluate(()=>window.trafficEvidenceActors.every(e=>!e.group.parent&&!VB.G.ents.includes(e)));
 await p.evaluate(async()=>{await VB.spawnAt('halden','city');});await p.waitForFunction(()=>VB.G.zone==='city',null,{timeout:12000});await p.settleScene();
 const departed=await p.evaluate(()=>window.trafficEvidenceActors.every(e=>!e.group.parent&&!VB.G.ents.includes(e)));
 p.ok(localClear&&departed,'actual native groups removed after registered recovery outside region and zone teardown');
 p.ok(shader.length===0&&p.errs.length===0,'zero actual page/shader errors');
 fs.writeFileSync(path.join(shots,'kharuun-traffic-review-'+kind+'.json'),JSON.stringify({source:process.env.KHARUUN_REVIEW_SOURCE,ordinary,...result,localClear,departed,shaderErrors:shader,pageErrors:p.errs},null,2));
},{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
