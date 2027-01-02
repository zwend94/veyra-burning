// The existing calling checkpoint is staged, then every echo conversation,
// actual approach, reveal, pickup, draw, guard and combat uses ordinary input.
// Both landscape software profiles use their actual UI; no direct award calls.
const assert=require('node:assert/strict'),path=require('node:path'),touch=process.argv[2]==='phone';
require('./lib.cjs').run(async p=>{
 const tag=touch?'phone':'desktop',press=async q=>{await (touch?q.tap():q.click());await p.waitForTimeout(220);};
 const installPilot=async()=>{
  if(touch)await p.evaluate(()=>{
    // Drive the actual on-screen stick/look and buttons (no keyboard
    // substitution on coarse-pointer fixtures). Pilot provides navigation,
    // the DOM touch controls provide all movement and look values.
    const stick=document.querySelector('#tl-stick'),look=document.querySelector('#tl-look'),held={},keys={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]},buttons={ShiftLeft:'boost',ShiftRight:'boost',Space:'jump',KeyC:'down'},original=B.key;
    let moving=false, origin=null; const events={start:0,move:0,look:0};
    const send=(el,type,id,x,y)=>{const t=new Touch({identifier:id,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}));};
    const center=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];};
    const button=(act,on)=>{const el=document.querySelector('[data-act="'+act+'"]');if(!el)return;const [x,y]=center(el);send(el,on?'touchstart':'touchend',20+['boost','jump','down','fire','aim'].indexOf(act),x,y);};
    B.key=(k,on)=>{
      if(on===!!held[k])return;held[k]=on;
      if(buttons[k]){button(buttons[k],on);return;}if(!keys[k])return original(k,on);
      let x=0,y=0;for(const [key,d] of Object.entries(keys))if(held[key]){x+=d[0];y+=d[1];}
      if(x||y){if(!moving){origin=center(stick);moving=true;send(stick,'touchstart',10,...origin);events.start++;}
        send(stick,'touchmove',10,origin[0]+x*46,origin[1]+y*46);events.move++;
      }else if(moving){send(stick,'touchend',10,...origin);moving=false;origin=null;}
    };
    B.look=(dx,dy)=>{
      const [x,y]=center(look),n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/220));
      for(let i=0;i<n;i++){send(look,'touchstart',11,x,y);send(look,'touchmove',11,x+dx/(2.4*n),y+dy/(2.4*n));send(look,'touchend',11,x,y);events.look++;}
    };
    B.mouse=(b,on)=>button(b===0?'fire':'aim',on);
    window.ACT1_TOUCH_INPUTS=events;
  });

   await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 };
 await installPilot();
 const state=()=>p.evaluate(async()=>{
   const {G,P}=VB,R=await import('/js/rpg.js'),S=await import('/js/stillblade-awakening.js');
   const model=VB.scene.getObjectByName('Hollow Stillblade reveal'),parts=[];
   model?.traverse(o=>{if(o.userData?.stillbladePart)parts.push([o.userData.stillbladePart,o.geometry.uuid]);});
   return {mask:S.echoMask(G.flags),blade:!!G.flags.blade,hush:!!G.flags.hush,objective:B.obj(),prompt:B.prompt(),at:G.api.dockedAt(),zone:G.zone,live:P.alive,
    model:!!model,reveal:model?.userData.on??-1,parts,handle:G.handles.filter(h=>h.label==='Take the stillblade').length,
    frame:R.equippedItem('frame')?.id,uid:R.equippedItem('frame')?.uid,frameCount:R.rpgState().inventory.filter(i=>i.id==='blade_frame_standard').length,
    trial:G.flags.act1?.bladeTrialStep,cut:G.flags.act1?.bladeCut,guard:G.flags.act1?.bladeGuard,hstep:VB.missions.hushStep(),pos:P.pos.toArray(),weapon:P.weapon};
 });
 const walk=async(re,dist=3.4,max=110)=>{
   const ok=await p.evaluate(async({source,dist,max})=>{const pilot=await PILOT,m=B.mk(),rx=new RegExp(source,'i');return !!m&&await pilot.walk(()=>m.pos,()=>Math.hypot(VB.P.pos.x-m.pos.x,VB.P.pos.z-m.pos.z)<dist&&rx.test(B.prompt()),max);},{source:re.source,dist,max});
   if(!ok)throw Error('ordinary walk failed '+re+': '+JSON.stringify(await state()));
 };
 const action=async(key,act,hold=.08)=>{
   if(!touch){await p.keyboard.press(key);await p.sim(.15);return;}
   const e=p.locator('[data-act="'+act+'"]:visible');if(!await e.count())await p.locator('.touch-more').click();
   // Use the existing DOM touch route and preserve a simulated held interval.
   await p.evaluate(({act,hold})=>{const el=document.querySelector('[data-act="'+act+'"]'),r=el.getBoundingClientRect(),t=new Touch({identifier:8,target:el,clientX:r.x+r.width/2,clientY:r.y+r.height/2});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[t],changedTouches:[t]}));B.sim(hold);el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],changedTouches:[t]}));B.sim(.1);},{act,hold});
 };
 const use=async()=>{if(touch){const q=p.locator('[data-act="act"]:visible');await press(q.first());await p.sim(.12);}else await action('KeyE','act');};
 const finishTalk=async()=>{for(let i=0;i<8;i++){await p.waitForTimeout(180);const n=p.locator('.talk button.next:visible');if(await n.count()){await press(n.first());continue;}const o=p.locator('.talk button.opt:visible');if(await o.count()){await press(o.first());continue;}break;}await p.sim(.14);};
 const restore=async()=>{
   await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
   const b=p.getByRole('button',{name:'Continue',exact:true});await b.waitFor();await p.waitForTimeout(240);await press(b);
   await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:20000});await p.sim(.2);
   await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:10000});await installPilot();await p.sim(.25);
 };
 await p.evaluate(async()=>{
   const {G,P}=VB,R=await import('/js/rpg.js');
   VB.ui.close();G.api.clearHeat();G.story=1;G.joined=true;
   G.flags={flown:1,hush:1,blade:0,hushQ:0,hushHeard:1,act1:{route:1,awake:1,firstPush:1,bladeStep:1}};
   R.rpgLoad({xp:R.xpFor(8)});await VB.spawnAt('hollow','city');VB.missions.start(3,{step:3});
   VB.missions.callingJump(0,3);P.hp=P.maxHp;P.focus=P.focusMax;VB.G.api.save();
 });
 await p.sim(.25);
 let q=await state();assert.equal(q.mask,0);assert.equal(q.model,false);assert.equal(q.handle,0);
 // Interruption mid-dialog must not spend the echo. No mission action after
 // this first prompt is replayed by a developer shortcut.
 await walk(/Listen/);await use();await p.waitForSelector('.talk');
 q=await state();assert.equal(q.mask,0);assert.equal(q.model,false);
 await restore();q=await state();assert.equal(q.mask,0);assert.equal(q.model,false);
 for(let i=1;i<=3;i++){
   await walk(/Listen/);await use();await p.waitForSelector('.talk');
   const waiting=await state();assert.equal(waiting.mask.toString(2).split('1').length-1,i-1);assert.equal(waiting.model,false);assert.equal(waiting.handle,0);
   await finishTalk();q=await state();assert.equal(q.mask.toString(2).split('1').length-1,i,JSON.stringify(q));
   if(i<3){assert.equal(q.model,false);assert.equal(q.handle,0);}else{assert.equal(q.mask,7);assert.equal(q.blade,false);}
   if(i===1){await restore();q=await state();assert.equal(q.mask.toString(2).split('1').length-1,1);assert.equal(q.model,false);}
 }
 await p.sim(.1);q=await state();assert.equal(q.model,true,'only completed third echo authorizes reveal');assert.equal(q.handle,0,'no pickup handle before the reveal matures/approach');
 await walk(/Take the stillblade/);q=await state();assert.equal(q.reveal,1);assert.equal(q.handle,1);assert.equal(q.blade,false);
 await p.shot('stillblade-plinth-'+tag);
 const inspect=async label=>{
   const camera=await p.evaluate(async()=>{const {cam}=VB,g=VB.scene.getObjectByName('Hollow Stillblade reveal'),{THREE}=await import('/js/core.js'),from=cam.position.toArray(),quaternion=cam.quaternion.toArray(),fov=cam.fov;g.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(g),v=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()),dir=new THREE.Vector3(1,.45,1).normalize();cam.position.copy(v).addScaledVector(dir,Math.max(2.1,size.length()*1.9));cam.lookAt(v);cam.fov=38;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);return {from,quaternion,fov};});
   await p.shot(label);await p.evaluate(c=>{const {cam}=VB;cam.position.fromArray(c.from);cam.quaternion.fromArray(c.quaternion);cam.fov=c.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);},camera);
 };
 await inspect('stillblade-plinth-inspection-'+tag);
 // Resume at the earned reveal, not the first echo. Same current scene asset
 // is captured before pickup for exact geometry parity with the hand.
 await restore();q=await state();assert.equal(q.mask,7);assert.equal(q.blade,false);await walk(/Take the stillblade/);q=await state();
 assert.equal(q.model,true);assert.equal(q.handle,1);assert.equal(q.reveal,1);const parts=q.parts;
 await use();await p.sim(.25);q=await state();assert.equal(q.blade,true);assert.equal(q.hush,true);assert.equal(q.frame,'blade_frame_standard');assert.equal(q.frameCount,1);assert.equal(q.model,false);assert.equal(q.handle,0);
 const uid=q.uid;
 if(touch){for(let i=0;i<7&&await p.evaluate(()=>VB.P.weapon!==3);i++)await action(null,'missile');}
 else await action('Digit4','missile');
 await p.sim(.45);
 const held=await p.evaluate(()=>{const b=VB.P.rig.userData.j.blade,parts=[];b.traverse(o=>{if(o.userData?.stillbladePart)parts.push([o.userData.stillbladePart,o.geometry.uuid]);});return {asset:b.userData.asset,parts,on:VB.P.bladeK};});
 assert.equal(held.asset,'forged-stillblade-v1');assert.deepEqual(held.parts,parts);assert.ok(held.on>.9);
 if(touch)await action(null,'fire',.06);else{await p.mouse.move(480,270);await p.mouse.down();await p.sim(.05);await p.mouse.up();await p.sim(.4);}
 await p.sim(.3);assert.equal((await state()).cut,1);
 if(touch)await action(null,'aim',.5);else{await p.mouse.down({button:'right'});await p.sim(.5);await p.mouse.up({button:'right'});await p.sim(.1);}
 await p.sim(.2);assert.equal((await state()).guard,1);
 await p.shot('stillblade-drawn-'+tag);
 // Independently verify the earned model's live combat interaction from a
 // legal, reachable position in the canonical live combat arena. The
 // complete third-echo acquisition/cut/guard above used ordinary movement
 // and actions; this separate checkpoint fixture does not assert that the
 // subsequent live patrol pursuit was completed without staging.
 await p.evaluate(()=>VB.G.api.save());await restore();q=await state();
 assert.equal(q.mask,7);assert.equal(q.uid,uid);assert.equal(q.frameCount,1);assert.equal(q.model,false);assert.equal(q.cut,1);assert.equal(q.guard,1);assert.equal(q.hstep,5);
 if(touch){for(let i=0;i<7&&await p.evaluate(()=>VB.P.weapon!==3);i++)await action(null,'missile');}
 else await action('Digit4','missile');
 await p.sim(.35);
 // Use the same verified open 16m arena algorithm as tests/blade.cjs,
 // with an actual canonical trooper (normal health, AI and position)
 // rather than modifying or repeatedly chasing a random live patrol.
 await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();await p.sim(.3);
 if(touch){for(let i=0;i<7&&await p.evaluate(()=>VB.P.weapon!==3);i++)await action(null,'missile');}
 else await action('Digit4','missile');
 await p.sim(.25);
 const staged=await p.evaluate(async()=>{
   const {G,P}=VB,{hostile}=await import('/js/combat.js'),{groundAt,lineClear}=await import('/js/world.js'),{placePlayer}=await import('/js/player.js'),{on}=await import('/js/combat-events.js');
   const V=P.pos.constructor,pl=G.places.find(q=>q.id==='halden');let spot=null;
   for(const n of pl.nodes){
     for(let k=0;k<16&&!spot;k++){
       const an=k/16*6.283,x=Math.sin(an),z=Math.cos(an);
       const open=[-.6,0,.6].every(o=>[.55,1.5].every(h=>lineClear(new V(n[0]+z*o,n[1]+h,n[2]-x*o),new V(n[0]+z*o+x*17,n[1]+h,n[2]-x*o+z*17))));
       if(open&&[2,4,6,8,10,12,14,16].every(d=>Math.abs(groundAt(n[0]+x*d,n[1]+1,n[2]+z*d)-n[1])<.3))spot={p:n,an,x,z};
     }if(spot)break;
   }
   if(!spot)throw Error('legacy blade acceptance arena unavailable');
   placePlayer(spot.p[0],spot.p[1],spot.p[2],spot.an);
   // Ordinary heat authority establishes the staged combat context; the
   // troop is the existing production archetype and is never pinned.
   if(!(G.heat>0))G.api.addHeat(1);
   const e=G.api.spawnTroops('trooper','dominion',[{x:spot.p[0]+spot.x*2,y:spot.p[1],z:spot.p[2]+spot.z*2}],{alert:true})[0];
   if(!e?.alive||!hostile(e,P))throw Error('actual canonical enemy not hostile');
   window.SWORD_FOE=e;window.SWORD_HITS=[];
   window.stopSwordWitness=on('bladeHit',o=>{if(o.e===e)SWORD_HITS.push({dmg:o.dmg,hp:e.hull,kind:o.kind});});
   return {id:e.id||e.name,hull:e.hull,player:spot.p,enemy:e.pos.toArray()};
 });
 const measure=()=>p.evaluate(async()=>{
   const {G,P}=VB,e=SWORD_FOE,{lineClear}=await import('/js/world.js'),{down}=await import('/js/input.js');
   const dx=e.pos.x-P.pos.x,dz=e.pos.z-P.pos.z,d=Math.hypot(dx,dz),a=P.camYaw+Math.PI;
   return {d,dy:e.pos.y-P.pos.y,dot:(dx*Math.sin(a)+dz*Math.cos(a))/(d||1),clear:lineClear(P.pos,e.pos),alive:P.alive,enemy:e.alive,hull:e.hull,hp:P.hp,weapon:P.weapon,block:P.blocking,aim:down('aim'),safe:G.safe,mode:G.mode};
 });
 let approach=await measure(),hit,proof;const attempts=[];
 for(let i=0;i<3;i++){
   // The first position is staged legally; retries are ordinary facing and
   // a short approach, never another placement or target modification.
   if(i)await p.evaluate(async()=>{
     const {G,P}=VB,e=SWORD_FOE;for(let n=0;n<30&&P.alive&&e.alive;n++){const dx=e.pos.x-P.pos.x,dz=e.pos.z-P.pos.z,d=Math.hypot(dx,dz),ey=B.ang(P.camYaw,Math.atan2(-dx,-dz));B.look(-ey/(.0022*G.sens),0);B.key('KeyW',d>2.1&&Math.abs(ey)<.5);B.sim(.035);if(d<2.5)break;}B.key('KeyW',false);
   });
   approach=await measure();
   assert.ok(approach.alive&&approach.enemy&&approach.d<2.65&&Math.abs(approach.dy)<1.8&&approach.clear&&approach.dot>.85&&!approach.block&&!approach.aim&&!approach.safe&&approach.weapon===3&&approach.mode==='foot',JSON.stringify(approach));
   if(touch)await action(null,'fire',.08);
   else{await p.keyboard.down('ControlLeft');await p.sim(.08);await p.keyboard.up('ControlLeft');await p.sim(.55);}
   await p.sim(.35);
   hit=await p.evaluate(()=>({remaining:SWORD_FOE.hull,alive:VB.P.alive,asset:VB.P.rig.userData.j.blade.userData.asset,events:[...SWORD_HITS]}));
   attempts.push({approach,hit});console.log('actual staged canonical sword strike',JSON.stringify(attempts.at(-1)));
   if(hit.remaining<approach.hull&&hit.events.some(e=>e.dmg>0)){proof={before:approach.hull,after:hit.remaining};break;}
   if(!hit.alive)break;
 }
 await p.evaluate(()=>stopSwordWitness());
 assert.ok(proof&&hit.alive,JSON.stringify({staged,attempts}));assert.equal(hit.asset,'forged-stillblade-v1');
 await p.shot('stillblade-actual-strike-'+tag);
 await p.evaluate(()=>VB.G.api.save());await restore();q=await state();assert.equal(q.blade,true);assert.equal(q.uid,uid);assert.equal(q.frameCount,1);assert.equal(q.mask,7);assert.equal(q.model,false);assert.equal(q.handle,0);
 console.log(JSON.stringify({tag,mask:q.mask,uid,plinthHandShared:true,combat:proof,recovered:q.hstep}));
},touch?{touch:true,tap:true,w:844,h:390}:{w:960,h:540}).catch(e=>{console.error(e);process.exit(1);});
