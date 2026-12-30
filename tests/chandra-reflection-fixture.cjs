// Called by the existing Chandra desktop/touch travel regression after
// its unchanged scene-handle lifecycle assertions. This fixture starts at
// the actual registered hamlet landing/recovery point; all new interaction
// and movement use normal input. Phone movement uses the real touch stick.
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async function reflectionFixture(p,phone){
 const wait=ms=>p.waitForTimeout(ms),run=s=>p.sim(s,1/30),tag=phone?'phone':'desktop';
 const {sites,points,start,cancel,code}=await p.evaluate(async()=>{const n=await import('/js/chandra-northern-data.js'),r=await import('/js/chandra-reflection.js');return{sites:n.NORTHERN_SITES,points:r.REFLECTION_POINTS,start:r.REFLECTION_START,cancel:r.REFLECTION_CANCEL,code:r.REFLECTION_CODEX};});
 await p.evaluate(phone=>{VB.G.flags.chandra={step:0};VB.G.credits=5000;if(phone)VB.G.flags.convergence={v:1,heard:true,done:['cv_arrivals','cv_kharuun','cv_chandra'],picks:{chandra:'voices'}};return VB.spawnAt('chandra-watershed-hamlet','chandra');},phone);
 await p.settleScene();
 await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const cvBefore=await p.evaluate(()=>JSON.stringify(VB.G.flags.convergence));
 const tap=async el=>{await el.waitFor({timeout:8000});await wait(200);if(phone)await el.tap();else await el.click();await run(.13);await wait(200);};
 const use=async(label,option)=>{assert.ok(await p.evaluate(label=>B.prompt().includes(label),label),'ordinary prompt '+label);if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(220);if(option){for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));await tap(p.locator('.talk .opts button').filter({hasText:option}));}};
 let cdp=null,stick=null;
 if(phone){cdp=await p.context().newCDPSession(p);const b=await p.locator('#tl-stick').boundingBox();stick={x:b.x+b.width*.5,y:b.y+b.height*.55};}
 const walk=async(q,label)=>{
  if(!phone){const ok=await p.evaluate(async([q,label])=>{const {height}=await import('/js/chandra-data.js'),pilot=await PILOT,at=new VB.P.pos.constructor(q[0],height(...q),q[1]);return pilot.walk(()=>at,()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<1.65&&B.prompt().includes(label),90);},[q,label]);assert.ok(ok,'ordinary desktop walk '+label);return;}
  const route=await p.evaluate(async q=>{const {height}=await import('/js/chandra-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');const a=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>height(x,z)>1&&solid(x,height(x,z)+1,z,.46,.75).length===0;return boundedGroundPath(a,q,{clear,center:[(a[0]+q[0])/2,(a[1]+q[1])/2],step:1.5,extent:60});},q);
  assert.ok(route,'touch path '+label);
  const initial=await p.evaluate(()=>VB.P.pos.toArray());let moved=false;
  for(const pt of route.slice(1)){
    let arrived=false;
    for(let i=0;i<140;i++){
      const d=await p.evaluate(pt=>{B.face(pt[0],VB.P.pos.y,pt[1],.9);return Math.hypot(VB.P.pos.x-pt[0],VB.P.pos.z-pt[1]);},pt);if(d<.7){arrived=true;break;}
      // Real touch start, move, step and end. Release before reorienting
      // so the camera heading and joystick cannot leave a held key.
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x,y:stick.y}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:stick.x,y:stick.y-35}]});
      await run(.18);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});moved=true;
    }assert.ok(arrived,'ordinary touch route '+label+' '+pt.join(','));
  }
  assert.ok(!moved||await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,initial),'actual joystick moved');
  assert.ok(await p.evaluate(label=>B.prompt().includes(label),label),'ordinary touch prompt '+label);
 };
 try{
  await walk(sites.village,'Talk to Mira Solen');await use('Talk to Mira Solen','Publish observations; protect the fragile site');
  const oldNorthern=await p.evaluate(()=>JSON.stringify(VB.G.flags.chandra.northern)),funds=await p.evaluate(()=>VB.G.credits);
  await use('Talk to Mira Solen',start);
  assert.ok(await p.evaluate(phone=>VB.G.flags.chandra.northern.reflection.origin===(phone?'voices':'local')&&VB.G.flags.chandra.step===0,phone),'local circuit available without first campaign/Convergence gate');
  // Use the real Mira action to abandon, then restart. The original sequence
  // below still tests ordinary physical movement, wrong order and partial save.
  await use('Talk to Mira Solen',cancel);
  assert.ok(await p.evaluate(funds=>VB.G.flags.chandra.northern.reflection.step===0&&VB.G.credits===funds&&!VB.G.handles.some(h=>h.zone==='chandra'&&/^Set the (ground|shade|sky) mark$/.test(h.label))&&Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).some(k=>JSON.parse(localStorage.getItem(k)).flags?.chandra?.northern?.reflection?.step===0),funds),'ordinary Mira abandonment saves and clears inlays without reward');
  await use('Talk to Mira Solen',start);
  await walk(points.shade.at,points.shade.label);await use(points.shade.label);
  assert.ok(await p.evaluate(()=>VB.G.flags.chandra.northern.reflection.index===0&&VB.G.flags.chandra.northern.reflection.attempts===1),'incorrect physical order safely resets');
  await walk(points.ground.at,points.ground.label);await use(points.ground.label);
  assert.ok(await p.evaluate(()=>VB.G.flags.chandra.northern.reflection.index===1&&Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).some(k=>JSON.parse(localStorage.getItem(k)).flags?.chandra?.northern?.reflection?.index===1)),'actual partial sequence saved');
  await p.shot('chandra-reflection-'+tag+'-circle');
  await walk(points.shade.at,points.shade.label);await use(points.shade.label);await walk(points.sky.at,points.sky.label);await use(points.sky.label);
  const out=await p.evaluate(()=>{const {reflection,...north}=VB.G.flags.chandra.northern;return{reflection,north:JSON.stringify(north),step:VB.G.flags.chandra.step,credits:VB.G.credits,cv:JSON.stringify(VB.G.flags.convergence),journal:VB.G.journal,rel:VB.G.flags.rel,saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))};});
  assert.ok(out.reflection.step===2&&out.reflection.attempts===1&&out.credits===funds+90&&out.north===oldNorthern&&out.step===0&&out.cv===cvBefore,'ordinary ordered circuit completed and existing progression retained');
  assert.ok(out.journal.codex.includes(code)&&out.rel['chandra-north-mira'].seen['north-reflection-complete']===1,'earned codex and contact memory');
  assert.ok(out.saved.some(s=>s.flags?.chandra?.northern?.reflection?.step===2),'actual completed format-2 save');
  assert.ok(await p.evaluate(()=>!VB.G.handles.some(h=>h.zone==='chandra'&&/^Set the (ground|shade|sky) mark$/.test(h.label))),'completed marks no longer prompt or repay');
  await walk(sites.village,'Talk to Mira Solen');await use('Talk to Mira Solen','Leave');
  assert.equal(await p.evaluate(()=>VB.G.credits),funds+90,'return contact does not repay');
  await p.shot('chandra-reflection-'+tag+'-complete');
  const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  assert.ok(Object.keys(lim).every(k=>m[k]!=null&&m[k]<=lim[k]),'unchanged native region limits '+JSON.stringify(m));
  console.log('ok    Chandra reflection ordinary '+tag+' physical marks, wrong-order reset, partial and completed save, one reward, revisited contact '+JSON.stringify(m));
 }finally{if(cdp)await cdp.detach();}
};
