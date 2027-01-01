// Exact exterior collision and docking from a staged earned orbital checkpoint.
// Desktop input and native touch throttle/Act are actual. The fixture positions
// the owned craft for each approach; the optional foot route uses the existing
// input-only pilot helper. No claim of a natural campaign or hardware timing.
// node tests/zenith-exterior-browser.cjs [phone]
const assert=require('node:assert/strict'),path=require('node:path'),{run}=require('./lib.cjs');
const phone=process.argv.includes('phone'),tag='zenith-exterior-'+(phone?'phone':'desktop');
run(async p=>{
  const sim=s=>p.sim(s,1/30),pause=ms=>p.waitForTimeout(ms);
  const act=async()=>{if(phone)await p.locator('#touch [data-act=act]').tap();else await p.keyboard.press('KeyE');await sim(.2);await pause(260);};
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const start=at=>p.evaluate(at=>{const {G}=VB;if(G.mode!=='fly'){VB.spawnAt('zenith','space');B.sim(.5);const v=G.vehicles.find(v=>v.owned&&v.zone==='space');VB.enter(v);for(let i=0;i<80&&G.mode!=='fly';i++)B.sim(.25);}
    const v=G.vehicles.find(v=>v.owned&&v.zone==='space'),c=VB.caps.zenith.pos;v.pos.set(c.x+at[0],c.y+at[1],c.z+at[2]);v.q.set(0,0,0,1);v.vel.set(0,0,0);v.thr=0;v.hull=v.hullMax;B.sim(.6);return G.mode;},at);
  const resources=()=>p.evaluate(()=>{VB.draw();const shell=VB.caps.zenith.group.getObjectByName('Zenith exterior'),ids=[];shell.traverse(o=>{if(o.isMesh)ids.push(o.geometry.uuid);});const i=VB.renderer.info;return {shellIds:ids,draws:i.render.calls,triangles:i.render.triangles,geometries:i.memory.geometries,textures:i.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  await p.evaluate(()=>{VB.G.story=99;VB.G.flags.orbit=1;});
  assert.equal(await start([330,30,-40]),'fly','flying beside station');
  if(phone){
    await p.evaluate(()=>{const v=VB.G.veh,c=VB.caps.zenith.pos.clone().add({x:0,y:23,z:-40});v.q.setFromUnitVectors(v.pos.clone().set(0,0,-1),c.sub(v.pos).normalize());v.thr=0;VB.step(1/30);});
    const b=await p.locator('#tl-thr').boundingBox(),x=b.x+b.width*.5,y=b.y+14+(b.height-28)*.42,cdp=await p.context().newCDPSession(p);
    assert.ok(await p.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest('#tl-thr'),{x,y}),'native throttle receives touch');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sim(.1);
    assert.ok(await p.evaluate(()=>VB.G.veh.thr>.1),'touch throttle actually changes thrust');
    const side=await p.evaluate(async()=>{let least=1e9;const c=VB.caps.zenith.pos.clone().add({x:0,y:23,z:-40}),v=VB.G.veh;for(let i=0;i<260&&VB.G.mode==='fly';i++){B.sim(.1);least=Math.min(least,v.pos.distanceTo(c));if(i%20===0)await new Promise(r=>setTimeout(r));}return {least:Math.round(least),mode:VB.G.mode,alive:VB.P.alive};});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
    assert.ok(side.least>90&&side.least<150,'touch hull collision '+JSON.stringify(side));
  }else{
    const side=await p.evaluate(async()=>{const {G}=VB,v=G.vehicles.find(v=>v.owned&&v.zone==='space'),c=VB.caps.zenith.pos.clone().add({x:0,y:23,z:-40});let least=1e9;for(let i=0;i<260&&G.mode==='fly';i++){B.flyTo(c,.18);B.sim(.1);least=Math.min(least,v.pos.distanceTo(c));if(i%20===0)await new Promise(r=>setTimeout(r));}B.key('KeyW',false);B.key('KeyS',false);return {least:Math.round(least),mode:G.mode,alive:VB.P.alive};});
    assert.ok(side.least>90&&side.least<150,'desktop hull collision '+JSON.stringify(side));
  }
  const dock=async(label,position)=>{
    assert.equal(await start(position),'fly');await p.evaluate(()=>{const v=VB.G.veh;v.q.set(0,1,0,0);v.vel.set(0,0,0);B.sim(1.2);});
    await p.shot(tag+'-'+label+'-approach');
    assert.match(await p.evaluate(()=>B.prompt()),/Dock at/,'ordinary '+label+' approach offers docking');
    const hull=await p.evaluate(()=>{window.zenithTrialCraft=VB.G.veh;return zenithTrialCraft.hull;});
    await act();
    const ended=await p.evaluate(async()=>{const {G}=VB,v=zenithTrialCraft,c=VB.caps.zenith.pos.clone().add({x:0,y:23,z:-40});let least=1e9,n=0;for(;n<1100;n++){B.sim(.1);if(v.pos.z<c.z+90)least=Math.min(least,v.pos.distanceTo(c));if(G.mode==='foot'||v.landed)break;if(n%20===0)await new Promise(r=>setTimeout(r));}return {mode:G.mode,docked:G.api.dockedAt?.(),least:Math.round(least),secs:n/10,hull:v.hull};});
    assert.ok(ended.least>112,label+' clears shell '+JSON.stringify(ended));assert.equal(ended.hull,hull,label+' unchanged hull');
    await p.settleScene();
    assert.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='zenith'&&zenithTrialCraft.owned),label+' set down in actual Zenith bay');
    await p.shot(tag+'-'+label+'-bay');return resources();
  };
  const depart=async label=>{
    const ok=await p.evaluate(async()=>{const q=await PILOT,at=zenithTrialCraft.pos;const yes=await q.walk(()=>at,()=>/Board/.test(B.prompt()),120);B.key('KeyW',false);return yes&&/Board/.test(B.prompt());});
    assert.ok(ok,label+' reaches actual boarding prompt');await act();await sim(5.5);await pause(250);
    assert.ok(await p.evaluate(()=>VB.G.mode==='fly'&&VB.G.veh===zenithTrialCraft),label+' ordinary departure in same owned craft');
  };
  const before=await dock('rear',[40,60,-330]);await depart('rear');
  const after=await dock('underside',[0,-180,-40]);await depart('underside');
  assert.deepEqual(after.shellIds,before.shellIds,'identical static shell meshes across repeated docking/launch');
  assert.equal(p.errs.length,0);console.log('PASS Zenith rear and near-underside docking/departure, genuine '+(phone?'touch throttle and taps':'desktop input')+', stable shell identity',JSON.stringify({before:{...before,shellIds:before.shellIds.length},after:{...after,shellIds:after.shellIds.length}}));
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exitCode=1;});
