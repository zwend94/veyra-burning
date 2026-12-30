// Review-only native Odessa lifetime: existing actual Halden NPC, ordinary input
// walk, dialogue and sky-taxi. Software browser evidence, not physical device.
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), {open,rendererName}=require('./lib.cjs');
const phone=process.argv[2]==='phone',tag=phone?'phone':'desktop';
(async()=>{
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,init:[`localStorage.setItem('veyra-burning-set',JSON.stringify({quality:${phone?0:2}}))`]});
 const out={tag,renderer:await rendererName(p),startup:'Existing in-game skip-to-Halden fixture; movement, dialogue and travel use actual inputs'};
 try {
  await p.startHalden();await p.sim(.4);
  await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  await p.evaluate(()=>{window.nativeOdessa=VB.G.npcs.odessa});
  assert.ok(await p.evaluate(()=>!!nativeOdessa?.group.userData.figure),'actual named NPC uses model');
  const walk=()=>p.evaluate(async phone=>{const pilot=await PILOT,old=B.face;if(phone)B.face=(x,y,z)=>{const dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,error=B.ang(VB.P.camYaw,Math.atan2(-dx,-dz));B.look(-error/(.0022*VB.G.sens),0);return Math.abs(error)};try{return await pilot.walk(()=>VB.G.npcs.odessa.pos,()=>/Talk to Odessa/.test(B.prompt()),50)}finally{B.face=old;B.key('KeyW',false);B.key('ShiftLeft',false)}},phone);
  assert.ok(await walk(),'ordinary walked to native Odessa prompt');
  async function waitActive(){return p.evaluate(async()=>{for(let i=0;i<400;i++){if(VB.G.npcs.odessa?.group.userData.figure?.active)return true;VB.step(1/30);await new Promise(r=>setTimeout(r,30))}return false})}
  const snapshot=()=>p.evaluate(async()=>{const L=await import('/js/asset-library.js'),n=window.nativeOdessa,c=VB.G.npcs.odessa,f=n?.group.userData.figure,g=c?.group.userData.figure;VB.draw();return {zone:VB.G.zone,place:VB.G.api.placeAt(VB.P.pos)?.id,mode:VB.G.mode,alive:VB.P.alive,dist:n?.pos.distanceTo(VB.P.pos),visible:n?.group.visible,active:!!f?.active,asset:f?.asset??null,meshes:f?.meshes.length??0,sameRig:c===n,currentActive:!!g?.active,resources:L.assetResources(),draws:VB.renderer.info.render.calls,triangles:VB.renderer.info.render.triangles,geometries:VB.renderer.info.memory.geometries,textures:VB.renderer.info.memory.textures,heapMiB:performance.memory?.usedJSHeapSize/1048576}});
  assert.ok(await waitActive(),'native Odessa loads via existing named rig');
  out.near=await snapshot();await p.shot('native-odessa-near-'+tag);console.log('NEAR',JSON.stringify(out.near));
  if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);assert.ok(await p.evaluate(()=>VB.ui.isOpen()),'ordinary dialogue opens');
  await p.shot('native-odessa-dialogue-'+tag);
  for(let i=0;i<14&&await p.evaluate(()=>VB.ui.isOpen());i++){await p.evaluate(()=>B.tap('KeyE'));await p.sim(.12);await p.waitForTimeout(210)}
  assert.ok(!await p.evaluate(()=>VB.ui.isOpen()),'ordinary dialogue closes');
  async function taxi(place,id){
    const pre=await p.evaluate(()=>({place:VB.G.api.dockedAt(),zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive,heat:VB.G.heat,credits:VB.G.credits,frozen:VB.G.frozen,dialogue:VB.ui.isOpen(),last:VB.G.last}));console.log('TAXI_PRE',id,JSON.stringify(pre));assert.ok(pre.zone==='city'&&pre.mode==='foot'&&pre.alive&&pre.heat<1&&pre.credits>=40&&!pre.dialogue,'fare and access preconditions');
    if(phone)await p.tap('[data-act="map"]');else await p.keyboard.press('KeyM');await p.sim(.2);await p.waitForTimeout(400);
    const button=p.locator(`.map .places li:has(b:text-is("${place}")) button:has-text("sky-taxi")`);assert.equal(await button.count(),1,'one native chart entry');await button.waitFor({timeout:8000});await (phone?button.tap():button.click());
    await p.waitForTimeout(1600);await p.sim(1);
    const post=await p.evaluate(()=>({place:VB.G.api.dockedAt(),zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive,heat:VB.G.heat,credits:VB.G.credits,frozen:VB.G.frozen,dialogue:VB.ui.isOpen(),last:VB.G.last,map:!!document.querySelector('.map'),fade:Number(getComputedStyle(document.querySelector('.fade')).opacity)}));console.log('TAXI_POST',id,JSON.stringify(post));await p.shot('taxi-post-'+id+'-'+tag);assert.equal(post.place,id,'actual district docking');assert.equal(post.credits,pre.credits-40,'actual fare charged');assert.ok(post.zone==='city'&&post.mode==='foot'&&post.alive,'ordinary foot arrival');await p.waitForFunction(()=>!VB.G.frozen&&!VB.ui.isOpen()&&VB.G.mode==='foot'&&VB.P.alive&&!VB.G.crossing&&Number(getComputedStyle(document.querySelector('.fade')).opacity)<.02,null,{polling:100,timeout:8000});await p.settleScene();await p.sim(.5);
  }
  await taxi('Glass Market','glass');
  await p.waitForTimeout(3600);await p.sim(.7);out.far=await snapshot();await p.shot('native-odessa-far-'+tag);console.log('FAR',JSON.stringify(out.far));
  assert.ok(out.far.dist>160&&!out.far.visible,'native actor actually out of view at another district');
  await taxi('Halden Terrace','halden');assert.ok(await walk(),'ordinary return walk to same native actor');assert.ok(await waitActive(),'native model available after return');out.return=await snapshot();await p.shot('native-odessa-return-'+tag);console.log('RETURN',JSON.stringify(out.return));
  // Compare only actual native figure ownership. Other streamed district assets
  // change the aggregate library lease count, which is separately recorded.
  assert.equal(out.far.active,false,'hidden native Odessa must return the worn model lease');
  assert.equal(out.far.meshes,0,'hidden native Odessa must detach streamed meshes');
  assert.equal(p.errs.length,0);
 } catch(e){out.error=e.message;throw e}finally{fs.writeFileSync(path.join(__dirname,'shots','native-odessa-'+tag+'.json'),JSON.stringify(out,null,2));await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
