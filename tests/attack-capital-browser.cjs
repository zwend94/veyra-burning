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
 await input('KeyM','map');const row=p.locator('.places li').filter({hasText:d.name+' • your ship'});assert.equal(await row.count(),1);const preSkip=()=>p.evaluate(async()=>{const {deck}=await import('/js/capital-frame.js'),{chartFacility}=await import('/js/orbit-facilities.js'),p=deck.berth?.pl,c=deck.berth?.cap,g=VB.G,r=c&&chartFacility('owned-capital-berth',c,deck.berth.def);return {mode:g.mode,zone:g.zone,skip:!!g.skip,prompt:B.prompt(),at:c?.at?.toArray(),pos:c?.pos?.toArray(),radius:c?.r,alive:c?.alive,dying:c?.dying,flag:g.armada?.flag?.ref,veh:g.veh?.pos?.toArray(),plZone:p?.zone,arrival:r?.arrival?.toArray(),live:r?.liveArrival?.()?.arrival?.toArray(),toasts:[...document.querySelectorAll('.toast, .radio')].map(x=>x.innerText).slice(-8)};});console.log('BEFORE SKIP',JSON.stringify(await preSkip()));console.log('RADIUS MODEL',JSON.stringify(await p.evaluate(async id=>{const {THREE,V3,scratchKits}=await import('/js/core.js'),{buildCapital}=await import('/js/capitals.js'),{builderName}=await import('/js/capital-hulls.js'),{deck}=await import('/js/capital-frame.js'),{releaseMesh}=await import('/js/hull-stream.js');const raw=g=>{const rows=[];g.traverse(o=>{if(o.geometry){const a=o.geometry.attributes.position;let max=0,pt=null;for(let i=0;i<a.count;i++){const v=[a.getX(i),a.getY(i),a.getZ(i)],r=Math.hypot(...v);if(r>max){max=r;pt=v;}}rows.push({name:o.name,max,pt,type:a.array.constructor.name,count:a.count});}});return rows;};const m=scratchKits(()=>buildCapital(builderName(id),0)),g=new THREE.Group();g.add(m.fore,m.aft);const out={freshRadius:m.r,raw:raw(g),currentRadius:deck.berth.cap.r,current:raw(deck.berth.cap.group),bounds:new THREE.Box3().setFromObject(g).getSize(V3()).toArray()};releaseMesh(g);return out;},hull)));await click(row.getByRole('button',{name:/skip drive/i}));console.log('AFTER SKIP',JSON.stringify(await preSkip()));
 await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});
 const dockState=()=>p.evaluate(async()=>{const {deck}=await import('/js/capital-frame.js'),{groundAt,solid}=await import('/js/world.js'),{G,P}=VB,b=deck.berth,pl=b?.pl,v=G.veh,pad=pl?.pads[0];return {mode:G.mode,docked:G.api.dockedAt(),prompt:B.prompt(),crossing:G.crossing,skip:!!G.skip,riding:deck.riding,aboard:deck.aboard,player:P.pos.toArray(),veh:v?.pos.toArray(),vHull:v?.hull,parked:G.vehicles.find(x=>x.owned)?.pos.toArray(),mouth:pl?.mouth.toArray(),pad:pad?.toArray(),ground:pad&&groundAt(pad.x,pad.y+2,pad.z),near:pad&&solid(pad.x+4,pad.y+1,pad.z,.45,.8).map(x=>[x.x0,x.y0,x.z0,x.x1,x.y1,x.z1]),dockBounds:b?.cap.dock.bounds,contains:pl?.contains?.(P.pos),place:G.api.placeAt(P.pos)?.id};});
 await sim(.18);assert.match(await p.evaluate(()=>B.prompt()),/Dock at/);console.log('DOCK BEFORE',JSON.stringify(await dockState()));await act();console.log('AFTER ACT',JSON.stringify(await dockState()));await sim(7);console.log('AFTER 7',JSON.stringify(await dockState()));await p.shot(tag+'-dock-diagnostic');
 assert.equal(await berth(),'owned-capital-berth');assert.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'));
 await measure('hangar');await p.shot(tag+'-hangar');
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
