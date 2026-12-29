// The real Votive recovery, surveyed walking path, regional NPC and
// actual commerce interface. Verify loaded approved assets and cleanup.
const assert=require('node:assert/strict'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms),shader=[];
 p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 await p.evaluate(()=>{VB.G.flags.chandra={step:9,response:'publish',reform:'review'};VB.G.credits=5000;VB.spawnAt('chandra-votive','chandra');});await p.settleScene();
 if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'ordinary mobile joystick moves');}
 const walk=async goal=>p.evaluate(async goal=>{
  const {height,waterAt}=await import('/js/chandra-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
  const start=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>!waterAt(x,z)&&solid(x,height(x,z)+1.1,z,.55,.7).length===0;
  const route=boundedGroundPath(start,goal,{clear,center:[0,12],step:2,extent:180});if(!route)return {ok:false,start,goal};
  let leg=1,frames=0;
  try{while(leg<route.length&&frames++<7000){const [x,z]=route[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);if(d<.9){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}
  finally{B.key('KeyW',false);B.sim(.1);}
  return {ok:leg===route.length,leg,n:route.length,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 const arrive=async goal=>{const r=await walk(goal);p.ok(r.ok,'ordinary route '+JSON.stringify(r));assert.ok(r.ok);};
 const tap=async el=>{await el.waitFor({timeout:8000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const stats=async n=>{
  await p.shot('ceramic-'+tag+'-'+n);
  const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const l=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(l).every(k=>m[k]!=null&&m[k]<=l[k]),'unchanged strict '+n+' '+JSON.stringify(m));
 };
 await arrive([0,84]);await arrive([52,68]);await wait(800);await run(.2);await stats('vault-frontage');
 await arrive([52,45]);await wait(1300);await run(.2);
 const models=await p.evaluate(async()=>{const {roots}=await import('/js/world.js');return roots.chandra.children.find(g=>g.name==='placed models')?.children.map(g=>g.userData.placementId).sort();});
 p.ok(JSON.stringify(models)===JSON.stringify(['chandra-garden-arcade','chandra-garden-arcade','market-arcade','table-set','table-set']),'actual five registered original GLB models mounted '+JSON.stringify(models));await stats('vault-interior');
 // Optional source-pinned comparison uses the actual arrived position and
 // native settings, not an injected asset or detached showroom scene.
 if(process.argv.includes('--quality')){
  const original=await p.evaluate(()=>VB.G.quality),labels=['Low','Medium','High'];const view=await p.evaluate(()=>({eye:[VB.P.pos.x,VB.P.pos.y+1.65,VB.P.pos.z],at:[42,2.2,56.8]}));
  const setQuality=async q=>{if(phone)await p.tap('[data-act="menu"]');else await p.keyboard.press('KeyP');await run(.16);for(const name of ['Settings',labels[q],'Back','Resume'])await tap(p.getByRole('button',{name,exact:true}));await run(.2);assert.equal(await p.evaluate(()=>VB.G.quality),q);};
  for(const q of [0,1,2,0]){
   await setQuality(q);const desired='chandra-garden-arcade'+(q===0?'':q===1?'-medium':'-high');
   for(let i=0;i<35;i++){if(await p.evaluate(async id=>{const {roots}=await import('/js/world.js');return roots.chandra.children.find(g=>g.name==='placed models')?.children.filter(o=>o.userData.assetVariantId===id).length===2;},desired))break;await run(.12);await wait(75);}
   const proof=await p.evaluate(async({desired,view})=>{const {roots,solid}=await import('/js/world.js'),{V3}=await import('/js/core.js');const meshes=roots.chandra.children.find(g=>g.name==='placed models')?.children||[];let draws=0,triangles=0;for(const o of meshes)o.traverseVisible(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});VB.cam.position.fromArray(view.eye);VB.cam.lookAt(V3(...view.at));VB.cam.updateMatrixWorld();return {draws,triangles,ids:meshes.map(o=>o.userData.assetVariantId),pair:meshes.filter(o=>o.userData.assetVariantId===desired).length,collision:solid(52,.65,45,.35,.6).length};},{desired,view});
   p.ok(proof.pair===2&&proof.ids.length===5&&proof.draws===15&&!proof.collision,'actual civic simultaneous quality geometry/collision q'+q+' '+JSON.stringify(proof));await stats('arcade-quality-q'+q);
  }
  if(original!==0)await setQuality(original);await run(.3);
 }

 p.ok(await p.evaluate(()=>B.prompt().includes('Rill Venn')),'ordinary merchant prompt');if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);
 for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));
 await tap(p.locator('.talk .opts button').filter({hasText:'Browse wares'}));await p.waitForSelector('.sheeted.shop');const cr=await p.evaluate(()=>VB.G.credits);
 await tap(p.locator('[data-k="row-medkit"]'));await tap(p.locator('[data-k="do-buy"]'));p.ok(await p.evaluate(cr=>VB.G.credits<cr,cr),'ordinary market purchase');await p.shot('ceramic-'+tag+'-shop');await tap(p.locator('[data-k="close"]'));
 await arrive([52,84]);await arrive([0,118]);await run(.2);const gone=await p.evaluate(async()=>{const {roots}=await import('/js/world.js');return roots.chandra.children.find(g=>g.name==='placed models')?.children.length;});p.ok(gone===0,'local market leases release away from district');p.ok(p.errs.length===0&&shader.length===0,'no page or shader errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
