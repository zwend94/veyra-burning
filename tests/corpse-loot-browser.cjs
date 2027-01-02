// Staged actual game actor deaths, ordinary controls and transfer, Continue and underworld body.
const assert=require('node:assert/strict'),path=require('node:path'),touch=process.argv[2]==='phone';
require('./lib.cjs').run(async p=>{
 await p.emulateMedia({reducedMotion:'reduce'});
 const cdp=touch?await p.context().newCDPSession(p):null;
 const state=()=>p.evaluate(async()=>{const L=await import('/js/corpse-loot.js'),R=await import('/js/rpg.js'),b=L.corpseBodies().find(x=>x.key===window.bodyKey);return {body:!!b,visible:!!b?.entity.group.parent,dead:b&&!b.entity.alive,contents:b?.record.drops||[],pos:b?.handle?.pos.toArray(),cargo:VB.G.cargo.scrap||0,inv:R.rpgState().inventory.length,med:R.itemCount('medkit'),hide:R.itemCount('drainhound_hide'),credits:VB.G.credits,stored:VB.G.flags.corpseLoot?.[window.bodyKey]};});
 const target=()=>p.evaluate(()=>{const e=window.fixtureEnemy;return e&&{alive:e.alive,pos:e.pos.toArray()};});
 const aim=async()=>p.evaluate(touch=>{const e=window.fixtureEnemy,P=VB.P;if(!e?.alive)return;if(!touch){B.face(e.pos.x,e.pos.y+.2,e.pos.z,.85);return;}const c=VB.cam.position,dx=e.pos.x-c.x,dz=e.pos.z-c.z;P.camYaw=Math.atan2(-dx,-dz);P.camPitch=Math.atan2(e.pos.y-c.y,Math.hypot(dx,dz));},touch);
 const fire=async()=>{
   if(touch){const box=await p.locator('#touch [data-act="fire"]').boundingBox();assert.ok(box);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await p.sim(.22);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   else{await p.evaluate(()=>{B.mouse(2,true);B.mouse(0,true);});await p.sim(.22);await p.evaluate(()=>{B.mouse(0,false);B.mouse(2,false);});}
   await p.sim(.25);
 };
 const shoot=async()=>{await p.evaluate(()=>{window.oldRandom=Math.random;Math.random=()=>0;});try{for(let i=0;i<30&&(await target())?.alive;i++){await aim();await fire();}}finally{await p.evaluate(()=>{Math.random=window.oldRandom;delete window.oldRandom;});}const dead=!(await target())?.alive;if(!dead)console.log('fire diagnostic',await p.evaluate(()=>({hull:fixtureEnemy.hull,player:VB.P.pos.toArray(),enemy:fixtureEnemy.pos.toArray(),yaw:VB.P.camYaw,pitch:VB.P.camPitch,energy:VB.P.energy,inputs:B.inp.held,prompt:document.querySelector('.prompt')?.textContent})));return dead;};
 const approach=async()=>{
   const first=await state();assert.ok(first.pos,'physical body has a nearby handle');let moved=0;
   for(let i=0;i<35;i++){
    const d=await p.evaluate(pos=>{const P=VB.P,dx=pos[0]-P.pos.x,dz=pos[2]-P.pos.z;P.camYaw=Math.atan2(-dx,-dz);P.camPitch=0;return Math.hypot(dx,dz);},first.pos);
    if(d<2.1)break;
    if(touch){const box=await p.locator('#tl-stick').boundingBox();assert.ok(box);const x=box.x+box.width/2,y=box.y+box.height/2;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-48}]});await p.sim(.2);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    else{await p.keyboard.down('KeyW');await p.sim(.2);await p.keyboard.up('KeyW');}
    moved++;
   }
   await p.sim(.2);const reached=await p.evaluate(pos=>({distance:Math.hypot(pos[0]-VB.P.pos.x,pos[2]-VB.P.pos.z),dy:pos[1]-VB.P.body.p.y,prompt:document.querySelector('.prompt')?.textContent,promptVisible:!document.querySelector('.prompt')?.hidden,player:VB.P.pos.toArray(),body:pos,mode:VB.G.mode}),first.pos);console.log('approach witness',JSON.stringify(reached));assert.ok(reached.distance<=3&&Math.abs(reached.dy)<=3.2&&reached.promptVisible&&/Search|Inspect/.test(reached.prompt),'actual body prompt reached before action');return moved;
 };
 const use=async()=>{assert.ok(await p.locator('.prompt').isVisible(),'corpse prompt visible');assert.match(await p.locator('.prompt').textContent(),/Search|Inspect/,'physical corpse is selected by ordinary prompt');if(touch)await p.tap('#touch [data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.15);await p.locator('.panel').first().waitFor({timeout:6000});await p.waitForTimeout(240);};
 const pick=async text=>{const q=p.locator('.panel .opt').filter({hasText:text}).first();await q.waitFor({timeout:5000});if(touch)await q.tap();else await q.click();await p.waitForTimeout(240);await p.sim(.1);};
 await p.evaluate(async()=>{
  const G=VB.G,P=VB.P,R=await import('/js/rpg.js');
  // A staged later campaign state and one real authored-type enemy, not a
  // claimed fresh-playthrough of Broken Compass. Death still uses actual fire.
  G.story=2;VB.missions.start();R.rpgLoad(undefined);R.addItem('medkit',3);
  while(R.give('work_coat')){}G.cargo={scrap:R.holdSize()};P.weapon=0;P.energy=0;P.hot=false;
  const W=await import('/js/world.js'),at=P.body.p.clone();let spot=null;
  for(let i=0;i<24&&!spot;i++){
   const angle=P.camYaw+i*Math.PI/12,dx=-Math.sin(angle),dz=-Math.cos(angle),x=at.x+dx*6,z=at.z+dz*6,y=W.groundAt(x,at.y+1.2,z);
   if(Math.abs(y-at.y)>.5||G.handles.some(h=>h.zone==='city'&&Math.hypot(h.pos.x-x,h.pos.z-z)<4))continue;
   let open=true;for(let d=.5;d<=6;d+=.5)if(W.solid(at.x+dx*d,at.y+.9,at.z+dz*d,.4,.7).length){open=false;break;}
   if(open)spot={x,y,z};
  }
  if(!spot)throw Error('No real clear six-metre ground path near staged start');
  window.fixtureEnemy=G.api.spawnTroops('trooper','dominion',[spot],{corpseKey:'broken-compass-patrol'})[0];
  fixtureEnemy.hull=1;fixtureEnemy.cd=1e9;fixtureEnemy.angry=true;window.bodyKey='person:broken-compass-patrol:0';
 });
 const before=await state();assert.equal(await shoot(),true,'ordinary fire kills actual troop');await p.sim(.6);for(let i=0;i<20&&!(await state()).pos;i++)await p.sim(.2);
 const fallen=await state();assert.ok(fallen.body&&fallen.visible&&fallen.dead);assert.ok(fallen.contents.length>=3);assert.equal(fallen.cargo,before.cargo);assert.equal(fallen.inv,before.inv);assert.equal(fallen.med,before.med);assert.equal(fallen.credits,before.credits+15);
 p.ok(true,'actual death creates physical body, no auto loot, original credit payout');
 const steps=await approach();p.ok(steps>0,'ordinary movement approached fallen body');await p.shot('corpse-'+process.argv[2]+'-body');await use();
 assert.match(await p.locator('.panel header').innerText(),/Body contents/);
 await pick('Take all');assert.deepEqual((await state()).contents,fallen.contents,'full pack and hold retain exact loot');await p.shot('corpse-'+process.argv[2]+'-full');
 await p.evaluate(async()=>{const R=await import('/js/rpg.js');VB.G.cargo.scrap--;R.rpgState().inventory.pop();});
 await pick('Take all');let partial=await state();assert.equal(partial.cargo,before.cargo);assert.equal(partial.inv,before.inv);assert.equal(partial.contents.length,1);assert.equal(partial.contents[0].kind,'item');
 await pick('Leave');await p.evaluate(()=>VB.G.api.save());
 await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 const resume=p.getByRole('button',{name:'Continue',exact:true});await resume.waitFor({timeout:15000});if(touch)await resume.tap();else await resume.click();
 await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:30000});
 await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});
 await p.evaluate(()=>{window.bodyKey='person:broken-compass-patrol:0';});await p.sim(1);
 const restored=await state();assert.ok(restored.body&&restored.visible);assert.deepEqual(restored.contents,partial.contents);assert.equal(restored.inv,partial.inv);assert.equal(restored.cargo,partial.cargo);
 await p.evaluate(async()=>{const R=await import('/js/rpg.js');R.takeItem('medkit',1);});await approach();await use();await pick('Take all');assert.equal((await state()).med,before.med);assert.deepEqual((await state()).contents,[]);
 await pick('Leave');await use();assert.equal(await p.locator('.panel .opt').filter({hasText:'Take all'}).count(),0);await pick('Leave');
 p.ok(true,'ordinary Continue restores only remaining contents; repeated action cannot duplicate');
 // Actual underworld hound actor at its existing den; stage near the wildlife
 // rather than report a full route from the terrace.
 await p.evaluate(async()=>{const R=await import('/js/rpg.js');R.rpgState().inventory.pop();await VB.spawnAt('footings');});
 await p.sim(1);
 const hound=await p.evaluate(async()=>{const W=await import('/js/wildlife.js'),C=await import('/js/world.js'),G=VB.G,P=VB.P,h=W.hounds()[0];if(!h)return false;
  let spot=null;for(let i=0;i<16&&!spot;i++){const a=i*Math.PI/8,dx=Math.sin(a),dz=Math.cos(a),x=h.b.p.x+dx*5,z=h.b.p.z+dz*5,y=C.groundAt(x,h.b.p.y+1.2,z);if(Math.abs(y-h.b.p.y)>.5)continue;let open=true;for(let d=.5;d<=5;d+=.5)if(C.solid(h.b.p.x+dx*d,h.b.p.y+.9,h.b.p.z+dz*d,.4,.7).length){open=false;break;}if(open)spot={x,y,z};}
  if(!spot)return false;G.api.placeAtPoint(spot.x,spot.y,spot.z);P.weapon=0;P.energy=0;P.hot=false;h.hull=1;h.cd=1e9;window.fixtureEnemy=h;window.bodyKey=h.corpseKey;return true;});
 assert.equal(hound,true,'actual den hound is present');assert.equal(await shoot(),true,'ordinary fire kills actual attackable beast');await p.sim(.6);for(let i=0;i<20&&!(await state()).pos;i++)await p.sim(.2);
 const wildBody=await state();assert.ok(wildBody.body&&wildBody.visible&&wildBody.dead);assert.equal(wildBody.hide,0);assert.deepEqual(wildBody.contents,[{kind:'item',id:'drainhound_hide',n:1}]);
 await approach();await use();await pick('Take all');assert.equal((await state()).hide,1);assert.deepEqual((await state()).contents,[]);await p.shot('corpse-'+process.argv[2]+'-hound');await pick('Leave');
 p.ok(true,'actual attackable den hound leaves physical body and one real pack part');
},touch?{w:844,h:390,touch:true,tap:true}:{w:1100,h:620}).then(()=>process.exit(process.exitCode||0));
