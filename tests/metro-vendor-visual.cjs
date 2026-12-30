// Existing native Lamp Stall: deterministic starting position and matched
// camera, followed by real ordinary input and visible quality controls.
// No injected GLBs or changed collision. --baseline runs the original source.
const path=require('node:path');
const phone=process.argv.includes('phone'),baseline=process.argv.includes('--baseline'),tag=(baseline?'baseline-':'')+(phone?'phone':'desktop');
const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};
require('./lib.cjs').run(async p=>{
 const labels=['Low','Medium','High'];
 const click=async name=>{const b=p.getByRole('button',{name,exact:true});await b.waitFor({timeout:5000});await p.waitForTimeout(200);return phone?b.tap():b.click();};
 async function quality(q){
  if(phone)await p.tap('[data-act="menu"]');else await p.keyboard.press('KeyP');
  await p.sim(.16);await click('Settings');await click(labels[q]);await click('Back');await click('Resume');await p.sim(.15);
  p.ok(await p.evaluate(()=>VB.G.quality)===q,'ordinary quality selection '+labels[q]);
 }
 await quality(0);
 const setup=await p.evaluate(async()=>{
  const {placePlayer}=await import('/js/player.js'),P=await import('/js/metro-plan.js');
  const row=P.parts.find(p=>p.slot==='market-vendor'&&p.at&&p.d==='tacet');
  VB.spawnAt('tacet','city');
  const [x,y,z]=row.at;placePlayer(x,y,z+6.4,0);
  return {target:row.at,eye:[x,y+1.65,z+3.2],aim:[x,y+1.39,z]};
 });
 await p.settleScene();
 const before=await p.evaluate(()=>VB.P.pos.toArray());
 if(phone){
  const r=await p.locator('#tl-stick').boundingBox(),x=r.x+r.width*.5,y=r.y+r.height*.55,c=await p.context().newCDPSession(p);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-32}]});
  try{await p.sim(.38);}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
 }else{await p.keyboard.down('KeyW');await p.sim(.38);await p.keyboard.up('KeyW');}
 await p.sim(.12);
 const walked=await p.evaluate(before=>({distance:Math.hypot(VB.P.pos.x-before[0],VB.P.pos.z-before[2]),mode:VB.G.mode,alive:VB.P.alive,footY:VB.P.body.p.y}),before);
 p.ok(walked.distance>.2&&walked.mode==='foot'&&walked.alive&&Math.abs(walked.footY-180)<.1,'ordinary deck walk '+JSON.stringify(walked));
 const gpu=await p.evaluate(()=>{const gl=VB.renderer.getContext(),i=gl.getExtension('WEBGL_debug_renderer_info');return i?gl.getParameter(i.UNMASKED_RENDERER_WEBGL):null;});console.log('GPU',gpu);
 await quality(2);
 const result=await p.evaluate(async({setup,baseline})=>{
  const {G,P,cam,env,scene,renderer}=VB,{THREE,V3}=await import('/js/core.js'),M=await import('/js/metro.js'),W=await import('/js/world.js');
  const group=()=>scene.getObjectByName('dominion-quarter');
  const triangles=g=>g?.children.reduce((n,o)=>n+o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0)??0;
  const native=()=>group()?.getObjectByName('market-vendor-base')??group()?.children.find(g=>g.children.length===9&&g.children.every(o=>o.isInstancedMesh&&o.count===5)&&triangles(g)===21000);
  const detail=()=>group()?.getObjectByName('market-vendor-detail');
  for(let i=0;i<150;i++){env.t=.06;env.force=0;VB.step(1/30);await new Promise(r=>setTimeout(r,30));if(native()&&(baseline||detail())&&i>45)break;}
  for(let i=0;i<30;i++){env.t=.06;env.force=0;VB.step(1/30);}
  const ordinaryEye=cam.position.toArray(),ordinaryDetail=triangles(detail()),ordinaryBase=triangles(native());
  cam.position.fromArray(setup.eye);cam.lookAt(V3(...setup.aim));cam.updateMatrixWorld();scene.updateMatrixWorld(true);
  const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const visible=detail()?.children.filter(o=>frustum.intersectsObject(o)).length??0;
  const solid=W.solid(setup.target[0],setup.target[1]+.7,setup.target[2],1,1).map(b=>[b.x0,b.x1,b.y0,b.y1,b.z0,b.z1]);
  VB.draw();const r=renderer.info,s=M.metroStats();
  return {draws:r.render.calls,ktris:Math.round(r.render.triangles/1000),geometries:r.memory.geometries,textures:r.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,ordinaryEye,ordinaryDetail,ordinaryBase,visible,solid,stats:s,quality:G.quality,alive:P.alive,mode:G.mode,fixedEye:cam.position.toArray()};
 },{setup,baseline});
 console.log('LAMP_STALL_FIXED',JSON.stringify(result));
 p.ok(result.ordinaryBase===(baseline?21000:16800)&&result.ordinaryDetail===(baseline?0:5348)&&result.alive&&result.mode==='foot'&&result.quality===2,'real native model submitted during ordinary High camera');
 if(!baseline)p.ok(result.visible===2,'both exact material batches visible in fixed camera frustum');
 p.ok(result.stats.assetTriangles-result.stats.kitTriangles<=90000&&result.stats.kitTriangles<=18000,'original native Metro allowances');
 p.ok(Object.entries(limits).every(([k,max])=>result[k]!=null&&result[k]<=max),'original device ceilings '+JSON.stringify(limits));
 await p.screenshot({path:path.join(__dirname,'shots',tag+'-market-vendor-high.png')});
 await quality(0);
 const low=await p.evaluate(async()=>{
  const {assetResources}=await import('/js/asset-library.js'),M=await import('/js/metro.js');
  for(let i=0;i<60;i++){VB.step(1/30);if(i%5===0)await new Promise(r=>setTimeout(r,20));}
  return {slots:M.metroStats().assetSlots,details:M.metroStats().details,leases:assetResources().leases};
 });
 p.ok(!low.slots.length&&!low.details.length,'ordinary Low selection removes all Metro library instances');
 await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();await p.sim(1);
 p.ok(!(await p.evaluate(()=>!!VB.scene.getObjectByName('market-vendor-detail'))),'departure leaves no vendor detail');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
