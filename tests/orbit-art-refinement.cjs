// Exact native orbit render comparison and ordinary chart/Chandra arrival.
// Only initial board/ascent and comparison camera are fixtures; all planet
// route choices, skip execution, physical descent and landing use input.
const assert=require('node:assert/strict'),path=require('node:path');
const {run}=require('./lib.cjs');
const phone=process.argv.includes('phone'),device=phone?'phone':'desktop';
run(async p=>{
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 const click=loc=>phone?loc.tap():loc.click(),wait=ms=>p.waitForTimeout(ms);
 await p.evaluate(async()=>{
   const {G,enter}=VB; enter(G.vehicles.find(v=>v.owned)); await G.api.toSpace();
   window.orbitArtCraft=G.veh;
 });
 await wait(900);await p.sim(.25);
 p.ok(await p.evaluate(()=>VB.G.zone==='space'&&VB.G.veh===orbitArtCraft),'initial orbit fixture carries existing craft');
 const jump=async name=>{
   await p.evaluate(()=>{B.tap('KeyM');B.sim(.12);});
   await wait(240);
   const row=p.locator('.map .places li').filter({has:p.locator('b',{hasText:new RegExp('^'+name+'$')})});
   await click(row.getByRole('button',{name:/skip drive/i}));
   await p.evaluate(async()=>{
     const wait=ms=>new Promise(r=>setTimeout(r,ms));
     for(let i=0;i<900&&VB.G.skip;i++){B.sim(.05);if(!(i%20))await wait(0);}
   });await wait(760);await p.sim(.15);
   p.ok(await p.evaluate(n=>VB.G.zone===n.toLowerCase()+'-orbit'&&VB.G.veh===orbitArtCraft&&!VB.G.skip,name),name+' navigated through actual chart and same ship');
 };
 const capture=async name=>{
   const info=await p.evaluate(async([name,phone])=>{
     const {G,cam,renderer}=VB,{surfaceFor}=await import('/js/universe.js'),world=surfaceFor(name),radius=world.celestial.radius,V=cam.position.constructor;
     const {roots}=await import('/js/world.js');const globe=roots[G.zone].getObjectByName('local-planet-globe');
     if(!globe)throw Error('local orbit globe not mounted '+name);
     const ring=globe.getObjectByName('local-original-ring');
     window.artCamera={p:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov,near:cam.near,far:cam.far};
     cam.position.copy(world.center).add(new V(1.1,.7,2.35).normalize().multiplyScalar(radius*(phone?8.5:3.75)));
     cam.lookAt(world.center);cam.near=1;cam.far=130000;cam.fov=55;cam.updateProjectionMatrix();cam.updateMatrixWorld();
     VB.draw();
     return {world:name,ring:!!ring,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures};
   },[name.toLowerCase(),phone]);
   p.ok(info.ring===(name==='Chandra'),'only Chandra local ring actually mounted');
   console.log('ORBIT ART',JSON.stringify(info));await p.shot('orbital-'+device+'-'+name.toLowerCase());
   await p.evaluate(()=>{const {cam}=VB,s=window.artCamera;cam.position.copy(s.p);cam.quaternion.copy(s.q);cam.fov=s.fov;cam.near=s.near;cam.far=s.far;cam.updateProjectionMatrix();cam.updateMatrixWorld();delete window.artCamera;});
 };
 for(const name of ['Elyndra','Habes','Chandra']){await jump(name);await capture(name);}
 // Ordinary input direct from the registered Chandra chart arrival. No position
 // writes or scene jumps after the selected destination.
 const descent=await p.evaluate(async()=>{
   const {G}=VB,{surfaceFor}=await import('/js/universe.js'),world=surfaceFor('chandra'),wait=ms=>new Promise(r=>setTimeout(r,ms));
   for(let i=0;i<1800&&G.zone==='chandra-orbit'&&!G.crossing&&VB.P.alive;i++){
     B.flyTo(world.center,.68);B.sim(.06);if(!(i%20))await wait(0);
   }
   for(let i=0;i<200&&G.crossing;i++)await wait(20);
   return {zone:G.zone,mode:G.mode,alive:VB.P.alive,same:G.veh===orbitArtCraft,pos:G.veh?.pos.toArray()};
 });
 console.log('DESCENT',JSON.stringify(descent));
 assert.ok(descent.zone==='chandra'&&descent.mode==='fly'&&descent.same&&descent.alive,'regular approach triggers descent with pilot controls and same ship');
 await wait(800);
 const landing=await p.evaluate(async()=>{
   const {G,P}=VB,V=P.pos.constructor,{groundAt}=await import('/js/world.js'),wait=ms=>new Promise(r=>setTimeout(r,ms));
   const pad=G.places.find(q=>q.zone==='chandra'&&q.id==='chandra-votive').pads[0];
   let preLandingGround=null;
   for(let i=0;i<2400&&G.mode==='fly'&&P.alive;i++){
     const v=G.veh,d=Math.hypot(v.pos.x-pad.x,v.pos.z-pad.z),y=v.pos.y-pad.y;
     if(/\bLand\b/.test(B.prompt())&&d<75){
       // Read the exact ground used by tryLand before its parked ship box
       // exists. Measuring afterwards would hit the ship's own roof.
       const ground=groundAt(v.pos.x,v.pos.y+1,v.pos.z);
       B.key('KeyW',false);B.key('KeyS',false);B.key('KeyC',false);B.tap('KeyE');B.sim(.12);
       if(G.mode==='auto'||G.mode==='foot')preLandingGround=ground;
     }
     else {
       if(d<28&&y<260){B.flyTo(new V(pad.x,pad.y+20,pad.z),.03);B.key('KeyS',true);B.key('KeyC',true);}
       else{B.key('KeyC',false);B.flyTo(new V(pad.x,pad.y+(d>180?75:24),pad.z),Math.min(.7,Math.max(.055,Math.hypot(d,y)/300)));}
       B.sim(.06);
     }
     if(!(i%20))await wait(0);
   }
   for(let i=0;i<180&&G.mode==='auto';i++){B.sim(.06);if(!(i%15))await wait(0);}
   B.key('KeyW',false);B.key('KeyS',false);B.key('KeyC',false);
   const ship=orbitArtCraft;
   return {zone:G.zone,mode:G.mode,alive:P.alive,parked:ship.parked,remaining:G.veh===null,pos:ship.pos.toArray(),ground:preLandingGround,gap:preLandingGround===null?null:ship.pos.y-preLandingGround-ship.D.rest,used:B.used,blocked:B.blocked};
 });
 console.log('LANDING',JSON.stringify(landing));
 p.ok(landing.zone==='chandra'&&landing.mode==='foot'&&landing.parked&&landing.remaining&&landing.alive&&landing.ground!==null&&Math.abs(landing.gap)<.12,'ordinary physical land, disembark and same owned craft retained');
 if(phone)p.ok(!!landing.used?.thr&&!!landing.used?.stick&&!!landing.used?.act,'actual touch throttle, steer and Land controls used');
 await p.shot('orbital-'+device+'-chandra-physical-land');
},{w:phone?390:1280,h:phone?844:800,touch:phone,tap:phone,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]}).catch(e=>{console.error(e);process.exitCode=1});
