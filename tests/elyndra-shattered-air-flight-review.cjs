// REVIEW ONLY. Registered Shattered Coast recovery, then ordinary boarding and flight.
// No position, rotation, mission or camera changes after spawn.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const shader=[];p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 await p.evaluate(async()=>{VB.G.flags.elyndra={step:7,choice:'sealed',surveys:63,service:6};await VB.spawnAt('shattered-coast','elyndra');});
 await p.waitForFunction(()=>VB.G.zone==='elyndra'&&VB.G.mode==='foot',null,{timeout:12000});await p.settleScene();
 const approached=await p.evaluate(async()=>{
  const ship=VB.G.vehicles.find(v=>v.owned&&v.parked&&!v.ground);if(!ship)return {ok:false,why:'no parked craft'};
  window.ownRegionalShip=ship;const pilot=await PILOT;
  const ok=await pilot.walk(()=>ship.pos,()=>/Board/i.test(B.prompt()),120);
  return {ok,prompt:B.prompt(),ship:ship.pos.toArray(),player:VB.P.pos.toArray()};
 });
 assert.ok(approached.ok,JSON.stringify(approached));await p.keyboard.press('KeyE');await p.sim(.2);
 const limits={draws:225,triangles:1460000,geometries:540,textures:100,jsHeapMiB:245};
 const evidence={source:process.env.ELYNDRA_REVIEW_SOURCE,approached,limits,legs:[],errors:[]};
 for(const [name,target,look] of [['Shattered',[800,290,-220],[1120,220,-500]]]){
  const leg=await p.evaluate(async({name,target,look})=>{
   const {G,cam,P}=VB,{THREE,V3}=await import('/js/core.js'),ship=window.ownRegionalShip;
   const targetV=V3(...target),lookV=V3(...look),rows=()=>G.ents.filter(e=>e.zone==='elyndra'&&e.kind==='ship'&&e.faction==='civil'&&e.alive);
   const our=e=>/Crownwater coastal supply|Skyroot research|Drowned Archive instrument|Verdant Reach conservation|Shattered Coast licensed|Silent Basin site/.test(e.name);
   if(G.mode!=='fly'||G.veh!==ship)return {ok:false,why:'normal Board did not enter owned ship',mode:G.mode};
   let peak=0,localPeak=0,t=0,visible=false;const samples=[];
   const count=()=>{peak=Math.max(peak,rows().length);localPeak=Math.max(localPeak,rows().filter(our).length);};
   const measure=label=>{VB.draw();cam.updateMatrixWorld(true);const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),i=VB.renderer.info;return {label,zone:G.zone,ship:ship.pos.toArray(),camera:cam.position.toArray(),roles:rows().filter(our).map(e=>{e.group.updateMatrixWorld(true);let meshes=0;e.group.traverse(o=>{if(o.isMesh&&o.visible&&fr.intersectsObject(o))meshes++;});return {name:e.name,meshes,passive:e.passive&&!e.mission,position:e.pos.toArray()};}),draws:i.render.calls,triangles:i.render.triangles,geometries:i.memory.geometries,textures:i.memory.textures,jsHeapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};};
   try{
    B.key('Space',true);while(ship.pos.y<targetV.y-20&&t<20&&G.mode==='fly'){B.sim(.1);t+=.1;count();}
    B.key('Space',false);
    let s=0;while(ship.pos.distanceTo(targetV)>100&&s<45&&G.mode==='fly'&&G.zone==='elyndra'){B.flyTo(targetV,.44);B.sim(.1);s+=.1;count();if(Math.round(s*10)%30===0)await new Promise(r=>setTimeout(r,0));}
    if(ship.pos.distanceTo(targetV)>150||G.zone!=='elyndra')return {ok:false,why:'ordinary approach failed',position:ship.pos.toArray(),peak,localPeak};
    samples.push(measure('arrival'));
    for(let j=0;j<280&&G.mode==='fly'&&G.zone==='elyndra';j++){
     B.flyTo(lookV,.18);B.sim(.1);count();
     if(j%15===0){const m=measure(name+'-'+j);samples.push(m);visible=m.roles.some(e=>e.name.startsWith(name)&&e.meshes>0&&e.passive);if(visible&&samples.length>=3)break;}
     if(j%30===0)await new Promise(r=>setTimeout(r,0));
    }
    return {ok:G.mode==='fly'&&G.veh===ship&&P.alive,visible,peak,localPeak,samples};
   }finally{for(const k of ['KeyW','KeyS','Space','ShiftLeft'])B.key(k,false);}
  },{name,target,look});
  evidence.legs.push({name,...leg});console.log('ordinary '+name,JSON.stringify(leg));await p.shot('elyndra-shattered-air-review-'+name);
 }
 const cleanup=await p.evaluate(async()=>{
  const {G,P}=VB,ship=window.ownRegionalShip,ours=()=>G.ents.filter(e=>e.zone==='elyndra'&&e.kind==='ship'&&/Crownwater coastal supply|Skyroot research|Drowned Archive instrument|Verdant Reach conservation|Shattered Coast licensed|Silent Basin site/.test(e.name));
  const before=ours().length;let t=0;
  try{B.key('Space',true);while(G.zone==='elyndra'&&G.mode==='fly'&&t<70){B.sim(.1);t+=.1;if(Math.round(t*10)%30===0)await new Promise(r=>setTimeout(r,0));}}finally{B.key('Space',false);B.key('KeyW',false);B.key('KeyS',false);}
  for(let i=0;i<300&&G.crossing;i++)await new Promise(r=>setTimeout(r,20));
  return{zone:G.zone,alive:P.alive,before,remaining:ours().length,elapsed:t,position:ship.pos.toArray()};
 });evidence.cleanup=cleanup;console.log('ordinary cleanup',JSON.stringify(cleanup));
 const bad=evidence.legs.flatMap(l=>(l.samples||[]).flatMap(s=>Object.keys(limits).filter(k=>s[k]==null||s[k]>limits[k]).map(k=>({name:l.name,label:s.label,metric:k,value:s[k],limit:limits[k]}))));
 evidence.bad=bad;evidence.errors=[...shader,...p.errs];fs.writeFileSync(path.join(__dirname,'shots','elyndra-shattered-air-review.json'),JSON.stringify(evidence,null,2));
 p.ok(evidence.legs.every(l=>l.ok&&l.visible&&l.localPeak<=2&&l.peak<=5),'ordinary Shattered regional freight in camera and native caps');
 p.ok(cleanup.zone==='elyndra-orbit'&&cleanup.remaining===0&&cleanup.alive,'ordinary atmospheric departure releases all regional actors');
 p.ok(bad.length===0,'unchanged ordinary desktop budgets '+JSON.stringify(bad));p.ok(!evidence.errors.length,'no page/shader errors');
},{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
