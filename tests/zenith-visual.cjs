// Source-pinned visual comparison. Camera/starting station/deck poses are capture
// fixtures, not flight or elevator acceptance. Movement uses production input.
const assert=require('node:assert/strict'),{run}=require('./lib.cjs');
const phone=process.argv[2]==='phone',variant=process.env.VB_ZENITH_BASELINE?'before':'after',tag='zenith-'+(phone?'phone':'desktop')+'-'+variant;
run(async p=>{
  await p.evaluate(()=>{VB.G.story=99;VB.G.flags.orbit=1;VB.missions.start();VB.spawnAt('zenith','space');});
  await p.sim(.5);
  await p.evaluate(()=>{const c=VB.caps.zenith.pos;VB.cam.position.set(c.x+205,c.y+135,c.z+282);VB.cam.lookAt(c.x,c.y+24,c.z-10);VB.cam.updateMatrixWorld();});
  await p.shot(tag+'-exterior');
  const setPose=async(point)=>p.evaluate(async point=>{const {zenithPoint}=await import('/js/zenith.js'),{placePlayer}=await import('/js/player.js'),v=zenithPoint(point);placePlayer(v.x,v.y,v.z,0);VB.step(1/30);},point);
  await setPose('marketGate');await p.sim(.6);await p.waitForTimeout(500);await p.shot(tag+'-arrival');
  const before=await p.evaluate(()=>VB.P.pos.toArray());
  if(phone){
    const r=await p.locator('#tl-stick').boundingBox();assert.ok(r);
    const c=await p.context().newCDPSession(p),x=r.x+r.width/2,y=r.y+r.height/2;
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-36}]});
    try{await p.sim(.9);}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
  }else{await p.keyboard.down('KeyW');try{await p.sim(.9);}finally{await p.keyboard.up('KeyW');}}
  const after=await p.evaluate(()=>VB.P.pos.toArray());
  p.ok(Math.hypot(after[0]-before[0],after[2]-before[2])>1,'ordinary native movement through arrival');p.ok(Math.abs(after[1]-before[1])<.3,'floor stays stable');
  await setPose('marketCorner');await p.sim(.6);await p.waitForTimeout(800);
  if(variant==='after')p.ok(await p.evaluate(()=>VB.caps.zenith.group.children.some(c=>c.name==='Zenith retail batched displays'&&c.children.every(m=>m.isInstancedMesh&&m.count===11))),'all 11 retail models batched in actual station');
  await p.shot(tag+'-market');
  for(const deck of ['undercurrent','meridian','exchange','crown','grand']){
    await setPose('hub-'+deck+'-aisle');await p.sim(.6);await p.waitForTimeout(300);await p.shot(tag+'-'+deck);
    await p.evaluate(async id=>{const {HUB_DISTRICTS}=await import('/js/zenith-hub.js');const {placePlayer}=await import('/js/player.js'),d=HUB_DISTRICTS.find(x=>x.id===id),c=VB.caps.zenith.pos;placePlayer(c.x+15,c.y+d.y,c.z+10,0);VB.step(1/30);},deck);await p.sim(.6);await p.waitForTimeout(300);
    if(variant==='after')p.ok(await p.evaluate(id=>VB.caps.zenith.group.children.filter(o=>o.name.startsWith('Zenith occupied forecourt')).length===1&&VB.caps.zenith.group.children.some(o=>o.name==='Zenith occupied forecourt '+id),deck),'exactly this occupied deck is streamed');
    await p.evaluate(async id=>{const {HUB_DISTRICTS}=await import('/js/zenith-hub.js'),d=HUB_DISTRICTS.find(x=>x.id===id),c=VB.caps.zenith.pos;VB.cam.position.set(c.x+14,c.y+d.y+2.8,c.z+8);VB.cam.lookAt(c.x,c.y+d.y+2.1,c.z-45);VB.cam.updateMatrixWorld();},deck);await p.shot(tag+'-'+deck+'-front');
  }
  p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.zone==='space'),'still in ordinary station gameplay after captures');
},{w:phone?402:1280,h:phone?844:800,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exitCode=1});
