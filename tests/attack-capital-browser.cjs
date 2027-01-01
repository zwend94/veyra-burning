// Higher-tier native ship browser acceptance: staged funded public-yard start,
// then real purchase/boarding/service/helm/exit/reload. Software Chromium only.
// node tests/attack-capital-browser.cjs desktop|phone <hull-id>
const assert=require('node:assert/strict'),path=require('node:path');
const touch=process.argv[2]==='phone',hull=process.argv[3]||'veyra-attack-frigate-a';
const tag=hull+'-'+(touch?'phone':'desktop');
require('./lib.cjs').run(async p=>{
 const sim=s=>p.sim(s,1/30),pause=ms=>p.waitForTimeout(ms);
 const click=async l=>{await l.scrollIntoViewIfNeeded();await(touch?l.tap():l.click());await pause(250);};
 const key=k=>click(p.locator(`.sheet [data-k="${k}"]`).first());
 const input=async(code,id)=>{if(touch)await p.tap(`[data-act="${id}"]`);else await p.keyboard.press(code);await sim(.18);await pause(300);};
 const act=()=>input('KeyE','act');
 const scripts=async()=>{if(!await p.evaluate(()=>!!window.B))await p.addScriptTag({path:path.join(__dirname,'bot.js')});if(!await p.evaluate(()=>!!window.PILOT))await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});};
 const walk=(goal,re='',r=re?3:1.8)=>p.evaluate(async([goal,re,r])=>{const q=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<r&&(!re||new RegExp(re).test(B.prompt()));const ok=await q.walk(()=>at,stop,300);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;},[goal,re,r]);
 const berth=()=>p.evaluate(()=>VB.G.places.find(p=>p.id==='owned-capital-berth')?.id);
 const spot=n=>p.evaluate(n=>VB.G.places.find(p=>p.id==='owned-capital-berth').spots[n].toArray(),n);
 const to=async(n,re)=>assert.ok(await walk(await spot(n),re),`walking to ${n}: ${re}`);
 const pad=()=>p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());
 const measure=async(label)=>{const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const cap=touch?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};
  assert.ok(Object.keys(cap).every(k=>m[k]!=null&&m[k]<=cap[k]),label+' '+JSON.stringify(m));console.log(label,JSON.stringify(m));return m;};
 const close=async()=>{const b=p.locator('.sheet [data-k="close"]:visible').first(),leave=p.getByRole('button',{name:'Leave',exact:true}).first();if(await b.count())await click(b);else if(await leave.count())await click(leave);else throw Error('no ordinary close control');await sim(.3);};
 await scripts();
 const plan=await p.evaluate(async id=>{const {ATTACK_CAPITAL_DEFS:defs}=await import('/js/attack-capital-definitions.js'),{G}=VB,d=defs[id];if(!d)throw Error('unknown candidate '+id);
  const tiers=['frigate','cruiser','carrier','dreadnought'],ids=tiers.slice(0,d.rank-2).map(t=>'veyra-attack-'+t+'-a').concat(id);
  G.story=99;G.flags.orbit=G.flags.flown=1;G.credits=50000000;VB.missions.start();VB.spawnAt('cinder','space');
  return {d,ids,cost:ids.reduce((n,k)=>n+defs[k].price,0)};},hull);
 const {d,ids,cost}=plan;
 await sim(.5);assert.ok(await walk(await p.evaluate(()=>VB.G.api.terminalAt('cinder').toArray()),'Open the hangar'));
 await act();await key('tab-yard');for(const id of ids)await key('buy-capital-'+id);
 assert.deepEqual(await p.evaluate(()=>({active:VB.G.flags.capitalFleet.active,credits:VB.G.credits,owned:Object.keys(VB.G.flags.capitalFleet.owned).sort()})),{active:hull,credits:50000000-cost,owned:[...ids].sort()});
 if(ids.length>1){await key('deploy-capital-'+ids[0]);await key('deploy-capital-'+hull);}
 await key('close');await sim(.5);assert.ok(await walk(await pad(),'Board'));await act();await sim(4.3);assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
 await input('KeyM','map');const row=p.locator('.places li').filter({hasText:d.name+' • your ship'});assert.equal(await row.count(),1);await click(row.getByRole('button',{name:/skip drive/i}));assert.ok(await p.evaluate(()=>!!VB.G.skip),'actual selected capital Skip starts');
 await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});
 await sim(.18);assert.ok(await p.evaluate(name=>!VB.G.skip&&B.prompt().includes('Dock at '+name),d.name),'actual selected capital is the dock target');await act();await sim(7);
 assert.equal(await berth(),'owned-capital-berth');assert.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'));
 await measure('hangar');await p.shot(tag+'-hangar');
 if(process.env.VB_HALL_GALLERY==='1'){
  const route=await p.evaluate(async()=>{
   const {deck}=await import('/js/capital-frame.js'),{deckPlan}=await import('/js/capital-minimap.js');
   const b=deck.berth,r=deckPlan(b).rooms.find(r=>r.id==='passage0'),o=b.cap.pos;
   return {x:o.x+(r.x0+r.x1)/2,y:b.pl.y,z:o.z+(r.z0+r.z1)/2};
  });
  assert.ok(await walk([route.x,route.y,route.z],'',.9),'ordinary route into first deck hall');
  await p.evaluate(async q=>{for(let i=0;i<6;i++){B.face(q.x,q.y+2.2,q.z-7,.95);VB.step(1/30);await new Promise(r=>setTimeout(r,0));}},route);
  await sim(.2);await p.shot(tag+'-regional-hall-fore');
  await p.evaluate(async q=>{for(let i=0;i<8;i++){B.face(q.x+2.98,q.y+2.95,q.z,.95);VB.step(1/30);await new Promise(r=>setTimeout(r,0));}},route);
  await sim(.2);await p.shot(tag+'-regional-hall-directory');await measure('regional hall');
 }
 // Long deck navigation uses ordinary DOM input solver (also in touch profile).
 // Touch service activation and helm movement are actual mobile controls.
 const servicePrompt=d.station==='briefCapitalOps'?'Read the contract board':'Use the workshop';
 await to(d.station,servicePrompt);await p.shot(tag+'-service-room');await act();await p.locator('.sheet:visible').waitFor({timeout:12000});
 assert.match(await p.locator('.sheet:visible .head h2').textContent(),d.station==='briefCapitalOps'?/Contracts/:/Stores/i);
 await p.shot(tag+'-service');await close();await to('briefCapitalHelm','Take the helm');await act();await sim(.4);
 const helm=p.locator('.helm-panel');assert.ok(await helm.isVisible(),'native physical helm');
 const seat=await p.evaluate(async()=>{const {captainHelmPose}=await import('/js/capital-viewport.js'),{deck}=await import('/js/capital-frame.js'),f=VB.G.armada.flag,rig=VB.P.rig,{seat,eye}=captainHelmPose(deck.berth);rig.updateMatrixWorld(true);return {hull:deck.berth.id,profile:f.profile,seat:seat.toArray(),seated:rig.userData.a.sit,visible:rig.visible,onScene:rig.parent===VB.G.sceneRoot,seatError:rig.userData.j.hips.getWorldPosition(seat.clone()).distanceTo(seat),eyeError:VB.cam.position.distanceTo(eye),position:f.at.toArray()};});
 assert.equal(seat.hull,hull);assert.ok(seat.seated>.99&&seat.visible&&seat.onScene&&seat.seatError<.02&&seat.eyeError<.02,JSON.stringify(seat));
 assert.equal(seat.profile.rank,d.rank);assert.equal(seat.profile.speed,d.combat.speed);
 await p.shot(tag+'-helm');await measure('helm');
 if(touch){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,c=await p.context().newCDPSession(p);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-55}]});await sim(5);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
 else {await p.keyboard.down('KeyW');await sim(5);await p.keyboard.up('KeyW');}
 const moved=await p.evaluate(()=>VB.G.armada.flag.at.toArray());assert.ok(Math.hypot(...moved.map((v,i)=>v-seat.position[i]))>8,'actual movement at helm');
 if(touch)await click(helm.getByRole('button',{name:'Leave the wheel'}));else await act();await sim(.5);
 assert.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'),'safe moving helm exit');await p.shot(tag+'-bridge-on-foot');
 const saved=await p.evaluate(()=>{VB.G.api.save();return {slot:localStorage.getItem('veyra-burning-2-slot1'),credits:VB.G.credits,owned:Object.keys(VB.G.flags.capitalFleet.owned).sort(),active:VB.G.flags.capitalFleet.active};});assert.ok(saved.slot);
 await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});
 await click(p.getByRole('button',{name:/^Continue$/}).first());await p.settleScene();await scripts();
 const restored=await p.evaluate(()=>({credits:VB.G.credits,owned:Object.keys(VB.G.flags.capitalFleet.owned).sort(),active:VB.G.flags.capitalFleet.active,mode:VB.G.mode,docked:VB.G.api.dockedAt()}));
 assert.deepEqual(restored,{credits:saved.credits,owned:saved.owned,active:hull,mode:'foot',docked:'owned-capital-berth'});
 await measure('Continue');
 // Matched view of actual registered native shell at Low/Medium/High, with
 // fixed camera/lighting from an isolated review scene. Separate from the
 // ordinary gameplay frames above; not a claim of hardware performance.
 if(process.env.VB_HULL_GALLERY==='1'){
  for(const q of [0,1,2]){
   const geo=await p.evaluate(async({id,q})=>{
    const {THREE,V3,scratchKits}=await import('/js/core.js'),{buildCapital}=await import('/js/capitals.js'),{builderName}=await import('/js/capital-hulls.js'),{releaseMesh}=await import('/js/hull-stream.js');
    const m=scratchKits(()=>buildCapital(builderName(id),q)),g=new THREE.Group(),s=new THREE.Scene();g.add(m.fore,m.aft);s.add(g);s.background=new THREE.Color(0x101b2b);
    const b=new THREE.Box3().setFromObject(g),size=b.getSize(V3()),mid=b.getCenter(V3()),camera=new THREE.PerspectiveCamera(42,VB.renderer.domElement.width/VB.renderer.domElement.height,1,15000);
    camera.position.copy(mid).add(V3(size.z*.72,size.z*.38,size.z*.8));camera.lookAt(mid);
    s.add(new THREE.HemisphereLight(0xd9edff,0x3e3a43,2.5));const key=new THREE.DirectionalLight(0xfff0d5,3);key.position.set(900,1500,-800);s.add(key);
    VB.renderer.info.reset();VB.renderer.render(s,camera);const count={...VB.renderer.info.render};const img=VB.renderer.domElement.toDataURL('image/png');releaseMesh(g);
    return {img,draws:count.calls,tris:count.triangles,size:size.toArray()};
   },{id:hull,q});
   require('node:fs').writeFileSync(path.join(__dirname,'shots',tag+'-native-quality-'+q+'.png'),Buffer.from(geo.img.split(',')[1],'base64'));
   console.log('matched shell',q,JSON.stringify({draws:geo.draws,tris:geo.tris,size:geo.size}));
  }
 }
 assert.equal(p.errs.length,0);console.log('PASS higher-tier actual UI',JSON.stringify({hull,touch,role:d.role,restored}));
},touch?{w:844,h:390,touch:true,tap:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]}:{w:960,h:540,freePointer:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]}).catch(e=>{console.error(e);process.exitCode=1;});
