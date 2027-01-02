// Actual neighbourhood-watch actor from the existing territory arrangement;
// staged ordinary liberated district, not a new civilian attackability system.
const assert=require('node:assert/strict'),touch=process.argv[2]==='phone';
require('./lib.cjs').run(async p=>{
 await p.emulateMedia({reducedMotion:'reduce'});
 const cdp=touch?await p.context().newCDPSession(p):null;
 await p.evaluate(async()=>{const G=VB.G,R=await import('/js/rpg.js');G.story=99;VB.missions.start();G.joined=true;G.flags.posts={halden:7};G.flags.turf={arr:{halden:'watch'},since:{halden:0}};G.heat=0;R.rpgLoad(undefined);await VB.spawnAt('halden');});
 await p.sim(3);const placed=await p.evaluate(async()=>{
  const G=VB.G,P=VB.P,W=await import('/js/world.js'),Crowd=await import('/js/crowd.js'),watch=G.ents.filter(q=>q.alive&&q.kind==='troop'&&q.faction==='civil'&&q.name==='Neighbourhood watch');
  let spot=null,e=null;for(const candidate of watch){e=candidate;for(let i=0;i<24&&!spot;i++){const a=i*Math.PI/12,dx=Math.sin(a),dz=Math.cos(a),x=e.b.p.x+dx*5,z=e.b.p.z+dz*5,y=W.groundAt(x,e.b.p.y+1.2,z);if(Math.abs(y-e.b.p.y)>.5||G.handles.some(h=>h.zone==='city'&&Math.hypot(h.pos.x-e.b.p.x,h.pos.z-e.b.p.z)<2))continue;let clear=true;for(let d=.5;d<=5;d+=.5)if(W.solid(e.b.p.x+dx*d,e.b.p.y+.9,e.b.p.z+dz*d,.4,.7).length){clear=false;break;}const muzzle=VB.P.pos.clone().set(x,y+1.35,z),ray=e.pos.clone().sub(muzzle),length=ray.length();if(clear&&Crowd.personOnRay(muzzle,ray.normalize(),length+.5,.25))clear=false;if(clear&&watch.every(other=>other===e||Array.from({length:10},(_,k)=>.5+k*.5).every(d=>Math.hypot(other.b.p.x-e.b.p.x-dx*d,other.b.p.z-e.b.p.z-dz*d)>1)))spot={x,y,z};}if(spot)break;}
  if(!spot||!e)return false;
  // Fixture stages the initial position and health only; weapon input and
  // body approach/interaction afterward are the actual ordinary controls.
  G.api.placeAtPoint(spot.x,spot.y,spot.z);P.weapon=0;P.energy=0;P.hot=false;e.hull=1;e.cd=1e9;window.civ=e;return true;
 });
 assert.ok(placed,'real territory watch actor and collision-clear initial stance');
 const state=()=>p.evaluate(async()=>{const G=VB.G,L=await import('/js/corpse-loot.js'),R=await import('/js/rpg.js'),b=L.corpseBodies().find(x=>x.entity===window.civ);return {alive:civ.alive,body:!!b,visible:!!b?.entity.group.parent,drops:b?.record.drops||[],pos:b?.handle?.pos.toArray(),credits:G.credits,xp:R.rpgState().xp,align:R.rpgState().align,traders:R.rpgState().standing.traders,heat:G.heat,inventory:R.packUsed(),cargo:{...G.cargo}};});
 const before=await state();await p.evaluate(()=>{window.oldRandom=Math.random;Math.random=()=>0;window.oldCivilHurt=VB.G.civHurt;window.collateral=[];VB.G.civHurt=(q,down)=>{window.collateral.push({name:q.name,down:!!down});return window.oldCivilHurt(q,down);};});
 try{for(let i=0;i<30&&(await state()).alive;i++){
  await p.evaluate(t=>{const e=window.civ,P=VB.P;const c=VB.cam.position,dx=e.pos.x-c.x,dz=e.pos.z-c.z;P.camYaw=Math.atan2(-dx,-dz);P.camPitch=Math.atan2(e.pos.y-c.y,Math.hypot(dx,dz));},touch);
  if(touch){const box=await p.locator('#touch [data-act="fire"]').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await p.sim(.22);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else{await p.keyboard.down('ControlLeft');try{await p.sim(.22);}finally{await p.keyboard.up('ControlLeft');}}
  await p.sim(.25);
 }}finally{await p.evaluate(()=>{Math.random=window.oldRandom;delete window.oldRandom;VB.G.civHurt=window.oldCivilHurt;delete window.oldCivilHurt;});}
 const dead=await state();const collateral=await p.evaluate(()=>window.collateral);console.log('civil death witness',JSON.stringify({before,dead,collateral}));assert.deepEqual(collateral,[],'existing incidental civilian ray remains intact; fixture must isolate casualty');assert.ok(!dead.alive&&dead.body&&dead.visible);assert.deepEqual(dead.drops,[]);
 assert.equal(dead.credits,before.credits);assert.equal(dead.xp,before.xp);assert.equal(dead.inventory,before.inventory);assert.deepEqual(dead.cargo,before.cargo);
 assert.equal(dead.align,before.align-10);assert.equal(dead.traders,before.traders-6);assert.ok(dead.heat>=1.5);
 for(let i=0;i<20&&!(await state()).pos;i++)await p.sim(.2);
 const body=(await state()).pos;assert.ok(body);
 for(let i=0;i<35;i++){
  const d=await p.evaluate(pos=>{const P=VB.P,dx=pos[0]-P.pos.x,dz=pos[2]-P.pos.z;P.camYaw=Math.atan2(-dx,-dz);P.camPitch=0;return Math.hypot(dx,dz);},body);if(d<2.1)break;
  if(touch){const box=await p.locator('#tl-stick').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-48}]});await p.sim(.2);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else{await p.keyboard.down('KeyW');await p.sim(.2);await p.keyboard.up('KeyW');}
 }
 await p.sim(.2);const prompt=await p.locator('.prompt').textContent();assert.ok(await p.locator('.prompt').isVisible());assert.match(prompt,/Inspect body of Neighbourhood watch/);
 if(touch)await p.tap('#touch [data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.15);await p.locator('.panel').first().waitFor({timeout:6000});await p.waitForTimeout(240);
 assert.match(await p.locator('.panel .say').innerText(),/no remaining contents/);assert.equal(await p.locator('.panel .opt').filter({hasText:'Take all'}).count(),0);
 await p.shot('civilian-corpse-'+process.argv[2]);
 const after=await state();assert.equal(after.credits,before.credits);assert.equal(after.xp,before.xp);assert.equal(after.inventory,before.inventory);assert.deepEqual(after.cargo,before.cargo);
 p.ok(true,'actual civil troop casualty leaves inspectable empty body, exact existing harm/standing/heat, no material/credit/XP incentive');
},touch?{w:844,h:390,touch:true,tap:true}:{w:1100,h:620}).then(()=>process.exit(process.exitCode||0));
