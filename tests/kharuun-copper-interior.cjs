// Registered starting checkpoint only. Walk, merchant UI, departure and chart
// redocking use normal controls; local asset mounts are real GLBs.
const path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const wait=ms=>p.waitForTimeout(ms),run=s=>p.sim(s,1/30),act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(300);};
  const press=async sel=>{if(phone)await p.tap(sel);else await p.click(sel);await wait(200);};
  const walk=async (goal,re='')=>p.evaluate(async([goal,re])=>{
    const q=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(re?3:1.8)&&(!re||new RegExp(re).test(B.prompt()));
    const ok=await q.walk(()=>at,stop,120);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;
  },[goal,re]);
  await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.orbit=1;VB.G.flags.flown=1;VB.missions.start();VB.spawnAt('copper-ledger','kharuun-orbit');window.W=await import('/js/world.js');window.CI=await import('/js/khdressing.js');});await run(.5);
  if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,cdp=await p.context().newCDPSession(p),old=await p.evaluate(()=>VB.P.pos.toArray());await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-55}]});await run(.7);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.4,old),'native phone joystick responds in public hangar');}
  const pts=await p.evaluate(()=>{const q=VB.G.places.find(p=>p.id==='copper-ledger');return [[0,15],[0,-5],[0,-30],[0,-48],[8,-59]].map(([x,z])=>[q.pos.x+x,q.y,q.pos.z+z]);});
  for(const pt of pts.slice(0,-1))p.ok(await walk(pt),'walk existing axial corridor '+pt.join(','));
  p.ok(await walk(pts.at(-1),'Browse Copper Ledger Stores'),'physical approach to existing public store');
  const mounts=()=>p.evaluate(()=>{const out=[];W.zoneRoot('kharuun-orbit').traverse(o=>{if(CI.COPPER_INTERIOR_PLACES.some(r=>r.id===o.userData.placementId&&Math.abs(r.at[0]-o.position.x)<.1&&Math.abs(r.at[1]-o.position.z)<.1))out.push(o.userData.placementId)});return out;});
  // Streaming can only occur when the eye is near; advance frames while real assets resolve.
  for(let i=0;i<30&&(await mounts()).length!==4;i++){await wait(200);await run(.15);}
  const found=await mounts();p.ok(found.length===4,'four actual GLB scene mounts '+JSON.stringify(found));
  const stats=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(limits).every(k=>stats[k]!=null&&stats[k]<=limits[k]),'unchanged strict resources '+JSON.stringify(stats));
  await p.shot('copper-store-'+tag);await act();p.ok(/Copper Ledger Stores/.test(await p.locator('.sheeted h2').textContent()),'existing store opens via ordinary interaction');await press('[data-k="close"]');await run(.25);
  for(const pt of pts.slice(0,-1).reverse())p.ok(await walk(pt),'return through clear corridor');
  const pad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());p.ok(await walk(pad,'Board'),'ordinary ship boarding remains available');await act();await run(5);p.ok(await p.evaluate(()=>VB.G.mode==='fly'),'normal clear departure');
  if(phone)await p.tap('[data-act="map"]');else await p.keyboard.press('KeyM');await run(.2);await wait(250);
  const row=p.locator('.places li').filter({hasText:'Dry Measure'});await (phone?row.getByRole('button',{name:/skip drive/i}).tap():row.getByRole('button',{name:/skip drive/i}).click());
  await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});await run(.35);
  p.ok((await mounts()).length===0,'close-range fixtures evicted after real chart flight');p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&!VB.G.skip&&/Dock at Dry Measure/.test(B.prompt())),'unchanged chart and dock approach');await act();await run(7);p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='dry-measure'),'ordinary docking at another station');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1)});
