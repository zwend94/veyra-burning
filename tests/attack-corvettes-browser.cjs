// Native UI witness for the two authored Veyran attack corvettes, not the full
// proposed 50-vessel roster. Stage an earned Cinder/credit checkpoint and one
// target range encounter; buy, fit, deploy, fly/dock, walk to real crew/service/
// helm, fire and steer with actual inputs, Continue and depart normally.
// node tests/attack-corvettes-browser.cjs desktop|phone a|b [planet]
const assert=require('node:assert/strict'),path=require('node:path');
const touch=process.argv[2]==='phone', suffix=process.argv[3]||'a';
assert.ok(['a','b'].includes(suffix),'choose a (Needlewatch) or b (Wardstone)');
// suite.cjs preserves its legacy numeric budget argument; direct CLI may
// place the planet immediately after the variant.
const planet=(/^\d+$/.test(process.argv[4]||'')?process.argv[5]:process.argv[4])||'veyra';assert.ok(['veyra','kharuun','elyndra','chandra','habes'].includes(planet));
const hull=planet+'-attack-corvette-'+suffix,other=planet+'-attack-corvette-'+(suffix==='a'?'b':'a');
// Published fixture prices are independent of the runtime definitions.
const prices={veyra:[225000,255000],kharuun:[228000,257000],elyndra:[233000,264000],chandra:[238000,269000],habes:[242000,279000]}[planet];
const mod=suffix==='a'?'engines':'armour',tag=`${planet}-attack-corvette-${suffix}-${touch?'phone':'desktop'}`;
require('./lib.cjs').run(async p=>{
  const run=s=>p.sim(s,1/30),pause=ms=>p.waitForTimeout(ms);
  const click=async l=>{await l.scrollIntoViewIfNeeded();await(touch?l.tap():l.click());await pause(230);};
  const key=k=>click(p.locator(`.sheet [data-k="${k}"]`).first());
  const input=async(code,id)=>{if(touch)await p.tap(`[data-act="${id}"]`);else await p.keyboard.press(code);await run(.18);await pause(300);};
  const act=()=>input('KeyE','act');
  const scripts=async()=>{if(!await p.evaluate(()=>!!window.B))await p.addScriptTag({path:path.join(__dirname,'bot.js')});if(!await p.evaluate(()=>!!window.PILOT))await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});};
  const walk=(goal,re='',radius=re?3:1.8)=>p.evaluate(async([goal,re,radius])=>{const q=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<radius&&(!re||new RegExp(re).test(B.prompt()));const ok=await q.walk(()=>at,stop,240);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;},[goal,re,radius]);
  const berth=()=>p.evaluate(()=>VB.G.places.find(p=>p.id==='owned-capital-berth')?.id);
  const spot=n=>p.evaluate(n=>VB.G.places.find(p=>p.id==='owned-capital-berth').spots[n].toArray(),n);
  const to=async(n,re)=>assert.ok(await walk(await spot(n),re),`walking to ${n}: ${re}`);
  const pad=()=>p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());
  const measure=async(label)=>{const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const cap=touch?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};assert.ok(Object.keys(cap).every(k=>m[k]!=null&&m[k]<=cap[k]),label+' '+JSON.stringify(m));console.log(label,JSON.stringify(m));return m;};
  const close=async()=>{const b=p.locator('.sheet [data-k="close"]:visible').first(),leave=p.getByRole('button',{name:'Leave',exact:true}).first();if(await b.count())await click(b);else if(await leave.count())await click(leave);else throw Error('no ordinary close control');await run(.3);};
  await scripts();
  const def=await p.evaluate(async id=>{const {ATTACK_CORVETTE_DEFS}=await import('/js/attack-corvette-definitions.js'),{G}=VB;G.story=99;G.flags.orbit=G.flags.flown=1;G.credits=600000;VB.missions.start();(await import('/js/rpg.js')).addItem('medkit',3);VB.spawnAt('cinder','space');return ATTACK_CORVETTE_DEFS[id];},hull);
  await run(.5);assert.ok(await walk(await p.evaluate(()=>VB.G.api.terminalAt('cinder').toArray()),'Open the hangar'));
  await act();await key('tab-yard');await key('buy-capital-'+planet+'-attack-corvette-a');
  assert.equal(await p.evaluate(()=>VB.G.credits),600000-prices[0],'original published first-hull price');
  await key('buy-capital-'+planet+'-attack-corvette-b');
  const cash=await p.evaluate(()=>VB.G.credits);assert.equal(cash,600000-prices[0]-prices[1],'both authored corvettes bought once at published prices');
  if(planet==='veyra')assert.equal(cash,120000,'preserved original Veyran purchase witness');
  await key('deploy-capital-'+planet+'-attack-corvette-a');if(suffix==='b')await key('deploy-capital-'+planet+'-attack-corvette-b');
  assert.deepEqual(await p.evaluate(()=>({active:VB.G.flags.capitalFleet.active,credits:VB.G.credits,owned:Object.keys(VB.G.flags.capitalFleet.owned).sort()})),{active:hull,credits:cash,owned:[hull,other].sort()});
  await key('tab-squadron');if(await p.locator(`.sheet [data-k="open-${hull}"]`).count())await key('open-'+hull);
  await key('fit-'+mod);
  const fitted=await p.evaluate(({hull,mod})=>({credits:VB.G.credits,mods:VB.G.flags.capitalCommand.hulls[hull].mods}),{hull,mod});
  assert.ok(fitted.mods.includes(mod));assert.equal(fitted.credits,cash-(suffix==='a'?18000:22000));
  await key('close');await run(.5);assert.ok(await walk(await pad(),'Board'));await act();await run(4.3);assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
  await input('KeyM','map');const row=p.locator('.places li').filter({hasText:def.name+' • your ship'});assert.equal(await row.count(),1);await click(row.getByRole('button',{name:/skip drive/i}));
  await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});await run(.18);assert.match(await p.evaluate(()=>B.prompt()),/Dock at/);await act();await run(7);
  assert.equal(await berth(),'owned-capital-berth');assert.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'));await measure('hangar');await p.shot(tag+'-hangar');
  // Locker is an actual personal ship inventory interaction, not a state edit.
  if(touch){await p.tap('[data-act="menu"]');await run(.2);await pause(220);await click(p.locator('button:has-text("Character and pack")'));}else await input('KeyI');
  await p.waitForSelector('.char');await key('tab-inventory');await key('inv-f-capital');await key('cl-stow-bmedkit');
  assert.equal(await p.evaluate(id=>VB.G.flags.capitalLockers?.[id]?.bag?.[0]?.id,hull),'medkit');await key('close');await run(.3);
  // Distinct existing station action and duty crew. Select an ordinary clear
  // approach from actual native placement, then walk there rather than teleport.
  const crew=await p.evaluate(async()=>{const {deck}=await import('/js/capital-frame.js'),{solid}=await import('/js/world.js');const q=deck.berth.pl.people.find(q=>q.capitalDuty.role==='navigator'),points=Object.values(deck.berth.pl.spots).filter(v=>v.y===q.y),tot=deck.berth.pl.people.length;for(let i=0;i<24;i++){const a=i*Math.PI/12,x=q.x+Math.sin(a)*2,z=q.z+Math.cos(a)*2;if(solid(x,q.y+1,z,.45,.8).length||points.some(v=>Math.hypot(v.x-x,v.z-z)<3.15))continue;return {name:q.name,point:[x,q.y,z],at:[q.x,q.y,q.z],count:tot};}throw Error('no crew approach');});
  assert.ok(crew.count>=6);assert.ok(await walk(crew.point,'',.45),'ordinary crew approach '+crew.name);await p.evaluate(([x,y,z])=>{for(let i=0;i<30;i++){B.face(x,y+1.4,z,.5);VB.step(1/30);}},crew.at);const actualCrew=await p.evaluate(()=>({prompt:B.prompt(),pos:VB.P.pos.toArray()}));assert.ok(actualCrew.prompt.includes('Talk to '+crew.name),'actual crew prompt '+JSON.stringify({crew,actualCrew}));await act();assert.match(await p.locator('.talk').textContent(),/Navigation officer|passage chart/);await click(p.getByRole('button',{name:'Leave',exact:true}));await run(.3);
  await to(def.station,suffix==='a'?'Read the contract board':'Use the workshop');await act();await p.locator('.sheet:visible').waitFor({timeout:12000});assert.match(await p.locator('.sheet:visible .head h2').textContent(),suffix==='a'?/Contracts/:/Stores/i,'role-specific actual service opens');await p.shot(tag+'-service');await close();
  await to('briefCapitalHelm','Take the helm');await act();await run(.4);
  const panel=p.locator('.fleet-panel'),helm=p.locator('.helm-panel');assert.ok(await panel.isVisible()&&await helm.isVisible(),'actual physical captain seat and fleet controls');
  const seat=await p.evaluate(async()=>{const {captainHelmPose}=await import('/js/capital-viewport.js'),{deck}=await import('/js/capital-frame.js'),f=VB.G.armada.flag,rig=VB.P.rig,{seat,eye}=captainHelmPose(deck.berth);rig.updateMatrixWorld(true);return {hull:deck.berth.id,max:f.max,profile:f.profile,seat:seat.toArray(),mode:VB.G.mode,seated:rig.userData.a.sit,visible:rig.visible,onScene:rig.parent===VB.G.sceneRoot,seatError:rig.userData.j.hips.getWorldPosition(seat.clone()).distanceTo(seat),eyeError:VB.cam.position.distanceTo(eye),parts:f.parts.map(p=>({id:p.id,pos:p.pos}))};});
  assert.equal(seat.hull,hull);assert.ok(seat.seat.every(Number.isFinite)&&seat.seated>.99&&seat.visible&&seat.onScene&&seat.seatError<.02&&seat.eyeError<.02,JSON.stringify(seat));assert.ok(Math.abs(seat.profile.speed-def.combat.speed*(suffix==='a'?1.2:.9))<1e-6);
  for(const [id,pos] of Object.entries(def.mountLocations))assert.deepEqual(seat.parts.find(p=>p.id===id).pos,pos,'registered native hardpoint '+id);
  // Staged hostile range target only; the player must select and fire through
  // ordinary controls. A corvette's primary mount and missile are sufficient.
  await p.evaluate(()=>{const fleet=VB.G.armada,f=fleet.flag,t=fleet.battle.add({hull:'horizon',model:'horizon',name:'Attack trial target',faction:'pirate',angry:true,tough:8,pos:f.at.clone()});t.hold=true;t.at.copy(f.at);t.at.add(new VB.P.pos.constructor(30,0,-1000).applyQuaternion(f.q));});
  await run(3.5);if(touch)await click(panel.getByRole('button',{name:'Target'}));else await input('KeyR');await run(.8);
  const sample=()=>p.evaluate(async()=>{const {bolts}=await import('/js/fx.js'),{capitalSupply}=await import('/js/capital-command.js'),G=VB.G,r=G.armada.report();return {mark:r.mark?.name,locked:r.locked,stores:capitalSupply(G).now,bolts:bolts.filter(s=>s.on&&s.own?.vessel===r.flag).map(s=>({core:s.core,type:s.ordnance})),position:r.flag.at.toArray(),speed:r.flag.speed};});
  let state=await sample();assert.equal(state.mark,'Attack trial target');assert.ok(state.locked>=1);
  if(touch)await click(panel.getByRole('button',{name:/^Primary/}));else await p.mouse.click(480,270,{button:'left'});await run(.14);assert.ok((await sample()).bolts.some(b=>b.core&&!b.type),'actual manual primary volley');
  await run(1.9);if(touch)await click(panel.getByRole('button',{name:/^Fire secondary:/}));else await p.mouse.click(480,270,{button:'right'});await run(.14);assert.equal(state.stores-(await sample()).stores,2,'actual missile fired, native stores consumed');
  await p.shot(tag+'-helm-combat');await measure('helm combat');
  // Remove only the synthetic range target as fixture teardown. Ownership,
  // fitted modules and the player's real commands/ammunition are untouched.
  await p.evaluate(()=>{const f=VB.G.armada,t=f.battle.vessels.find(v=>v.name==='Attack trial target');if(t)f.battle.remove(t);});await run(2);
  const beforeMove=await sample();if(!touch){await p.keyboard.down('KeyW');await run(5);await p.keyboard.up('KeyW');}else{const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-55}]});await run(5);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
  const moved=await sample();assert.ok(Math.hypot(...moved.position.map((v,i)=>v-beforeMove.position[i]))>30,'manual throttle translates the role hull');assert.ok(Math.abs(moved.speed)<=seat.max+1e-6,'within actual authored role speed cap');
  if(touch)await click(helm.getByRole('button',{name:'Leave the wheel'}));else await act();await run(.5);
  assert.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'),'ordinary helm exit returns to owned bridge');
  const saved=await p.evaluate(async({hull,mod})=>{VB.G.api.save();const {capitalSupply}=await import('/js/capital-command.js');return {slot:localStorage.getItem('veyra-burning-2-slot1'),credits:VB.G.credits,stores:capitalSupply(VB.G).now,mods:VB.G.flags.capitalCommand.hulls[hull].mods,owned:Object.keys(VB.G.flags.capitalFleet.owned).sort(),locker:VB.G.flags.capitalLockers[hull].bag};},{hull,mod});assert.ok(saved.slot);
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await click(p.getByRole('button',{name:/^Continue$/}).first());await p.settleScene();await scripts();
  const restored=await p.evaluate(async id=>{const {capitalSupply}=await import('/js/capital-command.js');return {credits:VB.G.credits,stores:capitalSupply(VB.G).now,mods:VB.G.flags.capitalCommand.hulls[id].mods,owned:Object.keys(VB.G.flags.capitalFleet.owned).sort(),locker:VB.G.flags.capitalLockers[id].bag,active:VB.G.flags.capitalFleet.active,crew:VB.G.places.find(p=>p.id==='owned-capital-berth').people.length}},hull);
  assert.equal(restored.active,hull);assert.equal(restored.crew,crew.count);for(const k of ['credits','stores','mods','owned','locker'])assert.deepEqual(restored[k],saved[k],'Continue retains '+k);await measure('Continue');
  assert.ok(await p.evaluate(g=>{for(let i=0;i<360&&!/Board/.test(B.prompt());i++){B.face(g[0],g[1]+.4,g[2],.5);B.key('KeyW',true);VB.step(1/30);}B.key('KeyW',false);return /Board/.test(B.prompt());},await pad()),'walk back to parked craft');await act();await run(4.3);assert.ok(await p.evaluate(()=>VB.G.mode==='fly'&&!!VB.G.veh?.owned),'ordinary departure');assert.equal(p.errs.length,0);
  console.log('PASS attack corvette actual UI',JSON.stringify({hull,profile:seat.profile,max:seat.max,role:def.role,crew,restored,touch}));
},touch?{w:844,h:390,touch:true,tap:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]}:{w:960,h:540,freePointer:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]}).catch(e=>{console.error(e);process.exitCode=1;});
