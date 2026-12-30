// REVIEW ONLY: same registered recovery, ordinary body walking and matched
// actual station cameras on baseline and candidate. No synthetic room mounts.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const touch=process.argv[2]==='phone',side=process.argv[3],tag=touch?'phone':'desktop';
const cases=[['chandra-commonwater-observatory','chandra-orbit','room-workshop',16],['open-water-station','elyndra-orbit','room-quarters',-16]];
require('./lib.cjs').run(async p=>{
 const report={source:process.env.ROOM_REVIEW_SOURCE,side,device:tag,rows:[]},record=()=>fs.writeFileSync(path.join(__dirname,'shots',`room-review-${side}-${tag}.json`),JSON.stringify(report,null,2));
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 const errors=[];p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))errors.push(m.text());});
 const walk=async (id,points)=>p.evaluate(async({id,points})=>{
  const {G,P}=VB,q=await PILOT,pl=G.places.find(v=>v.id===id),c=pl.cap.pos,{groundAt,solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');const history=[];q.T.careful=true;
  const body=P.body; if(body.w!==.36||body.h!==1.8)throw Error('actual body contract changed');const clear=(x,z)=>Math.abs(groundAt(x,pl.y+2,z,body.w)-pl.y)<.1&&solid(x,pl.y+body.h/2,z,body.w,body.h/2-.001).length===0;const actualClear=()=>solid(body.p.x,body.p.y+body.h/2,body.p.z,body.w,body.h/2-.001).length===0;
  try{for(const [x,z] of points){const goal=c.clone().set(c.x+x,pl.y,c.z+z),begin=[P.pos.x,P.pos.z],end=[goal.x,goal.z],route=boundedGroundPath(begin,end,{clear,center:[(begin[0]+end[0])/2,(begin[1]+end[1])/2],step:2,extent:90});if(!route)return{ok:false,history,why:'no existing collision-clear ordinary route',begin,end};
    for(const [X,Z] of route.slice(1,-1)){const step=goal.clone().set(X,pl.y,Z);if(Math.hypot(P.pos.x-X,P.pos.z-Z)<1.3)continue;const reached=await q.walk(()=>step,()=>Math.hypot(P.pos.x-X,P.pos.z-Z)<1.3,25);if(!reached)return{ok:false,history,why:'ordinary intermediate hold',goal:[X,Z],pos:P.pos.toArray()};}
    const inside=()=>Math.abs(P.pos.x-c.x)>14.05&&Math.abs(P.pos.x-c.x)<18&&P.pos.z-c.z>-66.7&&P.pos.z-c.z<-61.3;
    const roomGoal=Math.abs(x)>14&&Math.abs(z+64)<3,done=()=>Math.hypot(P.pos.x-goal.x,P.pos.z-goal.z)<(roomGoal?1.8:2.4)&&(!roomGoal||(inside()&&actualClear()));const ok=done()||await q.walk(()=>goal,done,35);history.push({goal:[x,z],ok,pos:P.pos.toArray(),inside:roomGoal?inside():null,bodyClear:roomGoal?actualClear():null,body:[body.w,body.h]});if(!ok)return{ok:false,history,prompt:B.prompt(),alive:P.alive};}return{ok:true,history,used:B.used,dock:G.api.dockedAt(),alive:P.alive};}finally{q.free();}
 },{id,points});
 const sample=async (id,zone,model,x,tier,fixed)=>p.evaluate(async({id,zone,model,x,tier,fixed,side})=>{
  const {G,P,cam,renderer}=VB,{zoneRoot}=await import('/js/world.js'),pl=G.places.find(q=>q.id===id),c=pl.cap.pos,root=zoneRoot(zone),target=model+(['','-medium','-high'][tier]);
  const found=()=>{let n=null;root.traverse(o=>{if(o.visible&&o.userData.placementId===model&&o.userData.assetVariantId)n=o;});return n;};
  for(let i=0;i<120;i++){VB.step(1/60);if(side==='baseline'||found()?.userData.assetVariantId===target)break;await new Promise(r=>setTimeout(r,25));}
  const n=found(),f=root.getObjectByName(`Service room fallback · ${id}`);if(fixed){cam.position.set(c.x+x*.64,pl.y+2.3,c.z-64);cam.lookAt(c.x+x,pl.y+1.4,c.z-64);cam.updateMatrixWorld();}
  VB.draw();const info=renderer.info;let tris=0,draws=0;n?.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  return {model:n?.userData.assetVariantId??null,fallback:f?.visible??null,draws:info.render.calls,triangles:info.render.triangles,geometries:info.memory.geometries,textures:info.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,modelDraws:draws,modelTriangles:tris,root:root.visible,alive:P.alive,zone:G.zone,dock:G.api.dockedAt(),mode:G.mode,player:P.pos.toArray(),camera:cam.position.toArray(),gl:renderer.getContext().getError()};
 },{id,zone,model,x,tier,fixed,side});
 const limits=touch?{draws:210,triangles:1460000,geometries:550,textures:85,heapMiB:260}:{draws:225,triangles:1460000,geometries:540,textures:100,heapMiB:245};
 for(const [id,zone,model,x] of cases){
  await p.evaluate(async({id,zone})=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.ship='kestrel';VB.G.credits=2000;await VB.spawnAt(id,zone);},{id,zone});await p.settleScene();
  const defaultQ=await p.evaluate(()=>VB.G.quality),expected=touch?0:2;assert.equal(defaultQ,expected,'actual default device tier');
  const approach=await walk(id,[[0,48],[0,5],[0,-5],[0,-43],[0,-65.2],[x<0?-14.7:14.7,-64.4]]);console.log('ordinary approach',id,JSON.stringify(approach));assert.ok(approach.ok&&approach.alive&&approach.dock===id&&approach.history.at(-1).inside&&approach.history.at(-1).bodyClear,id+' ordinary input into actual physical open alcove');if(touch)assert.ok(approach.used?.stick,'actual joystick use');
  const normal=await sample(id,zone,model,x,expected,false);console.log('ordinary measured',id,JSON.stringify(normal));
  assert.ok(normal.root&&normal.alive&&normal.zone===zone&&normal.mode==='foot'&&normal.dock===id&&!normal.gl,'actual current station root and player');
  assert.equal(normal.model,side==='candidate'?model+(touch?'':'-high'):null,'actual runtime model, not decorative assumption');if(side==='candidate'){assert.equal(normal.fallback,false);assert.equal(normal.modelDraws,3);}
  p.ok(Object.keys(limits).every(k=>normal[k]!=null&&normal[k]<=limits[k]),'unchanged ordinary resource ceilings '+id+' '+JSON.stringify(normal));
  const fixed=await sample(id,zone,model,x,expected,true);await p.screenshot({path:path.join(__dirname,'shots',`room-${side}-${tag}-${id}.png`)});assert.ok(!fixed.gl&&fixed.root);report.rows.push({id,expected,approach,normal,fixed});record();
  // Move out using ordinary controls; actual fallback and leases return.
  const depart=await walk(id,[[0,-65.2],[0,-43],[0,-15]]);assert.ok(depart.ok&&depart.alive,'ordinary return to original corridor');
  if(side==='candidate'){for(let i=0;i<30;i++){await p.sim(.1);await p.waitForTimeout(10);}const released=await p.evaluate(({id,zone,model})=>{const root=VB.scene;let held=false;root.traverse(o=>{if(o.userData.placementId===model&&o.userData.assetVariantId)held=true;});return {held,visible:root.getObjectByName(`Service room fallback · ${id}`)?.visible??false};},{id,zone,model});console.log('ordinary evicted',id,JSON.stringify(released));assert.ok(!released.held&&released.visible,'ordinary distance eviction and fallback');report.rows.at(-1).released=released;record();}
 }
 assert.equal(errors.length,0,'no shader errors');assert.equal(p.errs.length,0,'no page errors');record();
},{w:touch?844:960,h:touch?390:540,touch,tap:touch}).catch(e=>{console.error(e);process.exitCode=1;});
