// Matched actual Low desktop / landscape-touch controls. A known clear
// approach heading/altitude is staged after ordinary launch; propulsion,
// movement, camera, LOD, recovery and saves use the actual runtime.
const assert=require('node:assert/strict');
const {open,rendererName}=require('./lib.cjs');
const phone=process.argv.includes('phone'),control=process.env.VB_DETAIL_CONTROL==='1';
const mib=n=>Number.isFinite(n)?+(n/1048576).toFixed(2):null;
(async()=>{
 const [b,p]=await open(phone?{w:844,h:390,touch:true,tap:true,freePointer:true}:{w:960,h:540,freePointer:true});
 try{
 const cdp=await p.context().newCDPSession(p);
 await p.startHalden();await p.evaluate(()=>{VB.G.quality=0;VB.remake();});
 const sample=async name=>{
  await p.sim(.2);await p.evaluate(()=>VB.draw());const heap=await cdp.send('Runtime.getHeapUsage');
  const row=await p.evaluate(async()=>{
   const city=await import('/js/city.js'),r=VB.renderer.info,seen=new Set(),roots=(await import('/js/world.js')).roots;
   let bytes=0;roots.city.traverse(o=>{if(!o.geometry)return;for(const a of [...Object.values(o.geometry.attributes),o.geometry.index]){
    const buf=a?.array?.buffer??a?.data?.array?.buffer;if(buf&&!seen.has(buf)){seen.add(buf);bytes+=buf.byteLength;}
   }});
   return {mode:VB.G.mode,zone:VB.G.zone,last:VB.G.last,pos:VB.P.pos.toArray(),heapMiB:performance.memory?.usedJSHeapSize/1048576??null,
    draws:r.render.calls,triangles:r.render.triangles,cityBackingMiB:bytes/1048576,detail:city.cityDetailMemory?.()??null,whole:city.cityStaticMemory()};
  });
  row.cdpUsedMiB=mib(heap.usedSize);row.cdpBackingMiB=mib(heap.backingStorageSize);row.name=name;
  console.log('DETAIL_SAMPLE '+JSON.stringify(row));assert(row.heapMiB===null||row.heapMiB<=(phone?260:245));assert(row.draws>0);return row;
 };
 await sample('initial');await p.evaluate(()=>{
  const hash=a=>{const bytes=new Uint8Array(a.array.buffer,a.array.byteOffset,a.array.byteLength);let h=2166136261;for(let i=0;i<bytes.length;i++)h=Math.imul(h^bytes[i],16777619);return h>>>0;};
  window.detailWitness=VB.G.places.filter(p=>p.zone==='city'&&p.group?.userData.detail).map(p=>{
   const root=p.group.userData.detail,rows=[];root.traverse(o=>{if(!o.geometry)return;
    for(const [name,a] of [...Object.entries(o.geometry.attributes),['index',o.geometry.index]])if(a)rows.push({o,g:o.geometry,name,a,type:a.array.constructor,count:a.count,bytes:a.array.byteLength,hash:hash(a)});
   });return {id:p.id,root,rows};
  });
  window.visibleWitness=(full=false)=>!full&&VB.G.zone!=='city'||detailWitness.every(q=>!full&&!q.root.visible||q.rows.every(x=>{
   const a=x.name==='index'?x.g.index:x.g.attributes[x.name];return x.o.geometry===x.g&&a===x.a&&a.array.constructor===x.type&&a.count===x.count&&a.array.byteLength===x.bytes&&(!full||hash(a)===x.hash);
  }));
 });
 const settle=async secs=>p.evaluate(async secs=>{
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),start=performance.now();
  while(performance.now()-start<secs*1000){for(let i=0;i<6;i++)VB.step(1/60);if(!visibleWitness())throw Error('visible geometry backing missing');await wait(40);}
 },secs);
 await settle(10);
 const resting=await sample('settled Halden');
 if(!control)assert(resting.detail.originalBytes-resting.detail.archiveBytes>=5*1048576,'actual hidden detail backing saving');
 assert(await p.evaluate(()=>visibleWitness()));
 const start=resting.pos;
 if(phone){
  const r=await p.locator('#tl-stick').boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.55;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-45}]});
  await p.sim(1.2);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }else{await p.keyboard.down('KeyW');await p.keyboard.down('ShiftLeft');await p.sim(1.2);await p.keyboard.up('ShiftLeft');await p.keyboard.up('KeyW');}
 const walk=await sample('ordinary ground movement');assert(Math.hypot(walk.pos[0]-start[0],walk.pos[2]-start[2])>1);
 assert(await p.evaluate(()=>visibleWitness()));
 // Board through the ordinary launch sequence; turn toward Canopy from a
 // staged safe-altitude approach, then use real boost and throttle input.
 await p.evaluate(()=>VB.enter(VB.G.vehicles.find(v=>v.owned)));
 await p.evaluate(async()=>{for(let i=0;i<500&&VB.G.mode==='auto';i++){VB.step(1/30);if(i%12===0)await new Promise(r=>setTimeout(r,10));}if(VB.G.mode!=='fly')throw Error('ordinary launch did not finish');});
 await p.evaluate(()=>{
  const v=VB.G.veh,h=VB.G.places.find(p=>p.id==='halden'),c=VB.G.places.find(p=>p.id==='canopy'),V=v.pos.constructor;
  v.pos.set(h.x,c.y+360,h.z);v.vel.set(0,0,0);const toward=new V(c.x-h.x,0,c.z-h.z).normalize();
  v.q.setFromUnitVectors(new V(0,0,-1),toward);v.thr=0;VB.step(1/30);
 });
 await settle(2);
 const before=await sample('staged approach before input');
 let pointBoost=null;
 if(phone){
  const thr=await p.locator('#tl-thr').boundingBox(),boost=await p.locator('#touch [data-act=boost]').boundingBox();
  const t={x:thr.x+thr.width/2,y:thr.y+thr.height*.5,id:1},high={...t,y:thr.y+thr.height*.06};
  pointBoost={x:boost.x+boost.width/2,y:boost.y+boost.height/2,id:2};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[t]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[high]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[high,pointBoost]});
 }else{await p.keyboard.down('KeyW');await p.keyboard.down('ShiftLeft');}
 const flight=await p.evaluate(async()=>{
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),v=VB.G.veh,c=VB.G.places.find(p=>p.id==='canopy'),first=v.pos.clone(),d=()=>Math.hypot(v.pos.x-c.x,v.pos.y-c.y,v.pos.z-c.z);
  let min=d(),maxSpeed=0,steps=0,frames=0;while(steps<1000&&d()>650&&VB.G.veh===v&&VB.G.mode==='fly'){
   for(let i=0;i<3;i++){VB.step(1/60);steps++;min=Math.min(d(),min);maxSpeed=Math.max(maxSpeed,v.vel.length());}
   if(!visibleWitness())throw Error('visible geometry backing absent during boosted approach');
   if(steps%90===0){VB.draw();frames++;if(!visibleWitness())throw Error('visible geometry backing absent after draw');}
   await wait(15);
  }VB.draw();return {distance:v.pos.distanceTo(first),min,maxSpeed,steps,frames,alive:VB.P.alive,zone:VB.G.zone,mode:VB.G.mode};
 });
 if(phone)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 else{await p.keyboard.up('ShiftLeft');await p.keyboard.up('KeyW');}
 console.log('DETAIL_FLIGHT '+JSON.stringify(flight));assert(flight.alive&&flight.zone==='city'&&flight.mode==='fly'&&flight.maxSpeed>100&&flight.distance>800);assert(flight.min<742,'fly within original detail visibility threshold');
 const arrived=await sample('ordinary boosted arrival');assert(await p.evaluate(()=>visibleWitness()));if(!control)assert.equal(arrived.detail.visibleRecoveries,before.detail.visibleRecoveries,'ordinary fast approach never requires emergency synchronous restore');
 // Staged recovery to a distant place is the original spawn/Continue path,
 // not an artificially opened detail group. Catch first visible frame.
 await p.evaluate(()=>VB.spawnAt('canopy','city'));await p.settleScene();await settle(10);
 const beforeJump=await sample('settled Canopy');
 const direct=await p.evaluate(async()=>{
  const start=performance.now();await VB.spawnAt('halden','city');VB.step(1/60);VB.draw();
  return {elapsed:performance.now()-start,visible:visibleWitness()};
 });
 console.log('DETAIL_RECOVERY '+JSON.stringify(direct));assert(direct.visible);await sample('direct Halden recovery');
 // Normal offworld archive owns all local records on departure. Preserve
 // former unchanged whole-city restore invariant and exact identity.
 await p.evaluate(()=>VB.spawnAt('ashwater','kharuun'));await p.settleScene();await settle(7);
 const outside=await sample('offworld transfer');
 if(!control){assert.equal(outside.detail.attributes,0);assert(outside.whole.originalBytes-outside.whole.archiveBytes>=20*1048576);}
 await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();
 assert(await p.evaluate(()=>visibleWitness(true)),'exact whole city restored after both archive owners');
 const recovered=await sample('full return');assert.equal(recovered.whole.attributes,0);
 // Ordinary settings menu save/Continue, fresh app restoration.
 if(phone){const menu=p.locator('.tb[data-act="menu"]');await menu.waitFor();await menu.tap();}else await p.keyboard.press('KeyP');
 await p.sim(.18);const save=()=>p.evaluate(()=>({story:VB.G.story,credits:VB.G.credits,owned:VB.G.owned,ship:VB.G.ship,flags:VB.G.flags,last:VB.G.last,zone:VB.G.zone}));
 const saved=await save(),quit=p.getByRole('button',{name:'Quit to title',exact:true});await quit.waitFor();await p.waitForTimeout(240);
 const nav=p.waitForEvent('framenavigated',{predicate:f=>f===p.mainFrame(),timeout:20000});if(phone)await quit.tap();else await quit.click();await nav;
 await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});const next=p.getByRole('button',{name:'Continue',exact:true});await next.waitFor();await p.waitForTimeout(220);if(phone)await next.tap();else await next.click();
 if(await p.locator('.slots button').count()){const slot=p.locator('.slots button').first();await p.waitForTimeout(240);if(phone)await slot.tap();else await slot.click();}
 await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:100,timeout:30000});assert.deepEqual(await save(),saved);
 await p.sim(.35);await p.evaluate(()=>VB.draw());assert.equal(p.errs.length,0);console.log('PASS hidden detail ordinary ground/boosted flight, teleport/return, exact full geometry restoration and save/Continue',await rendererName(p));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
