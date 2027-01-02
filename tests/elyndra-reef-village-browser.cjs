// Reef-village focused acceptance. Each scenario begins at an explicit
// existing registered recovery fixture; all new traversal and interactions
// are normal player input. This is not a claim of a full normal flight replay.
const assert=require('node:assert/strict'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms),shader=[];
 p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 const {trails,sites,platform}=await p.evaluate(()=>import('/js/elyndra-archipelago.js').then(m=>({trails:m.GEOGRAPHIC_TRAILS,sites:m.GEOGRAPHIC_SITES,platform:m.LAGOON_PLATFORM})));
 await p.evaluate(()=>{VB.G.flags.elyndra={step:7,choice:'sealed',surveys:63,service:6,compact:{step:5,witness:'redact',custody:'joint',accord:'review'}};VB.G.credits=5000;});
 const start=async id=>{await p.evaluate(id=>VB.spawnAt(id,'elyndra'),id);await p.settleScene();};
 const walk=goal=>p.evaluate(async goal=>{
  const {groundHeight}=await import('/js/elyndra-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
  const begin=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>groundHeight(x,z)>1&&solid(x,groundHeight(x,z)+1.0,z,.52,.7).length===0;
  const route=boundedGroundPath(begin,goal,{clear,center:[(begin[0]+goal[0])/2,(begin[1]+goal[1])/2],step:2,extent:Math.max(100,Math.abs(begin[0]-goal[0])/2+50,Math.abs(begin[1]-goal[1])/2+50)});if(!route)return{ok:false,begin,goal};
  let leg=1,frames=0;
  try{while(leg<route.length&&frames++<8500){const [x,z]=route[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);if(d<.78){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}
  finally{B.key('KeyW',false);B.sim(.1);}
  return{ok:leg===route.length,leg,n:route.length,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 const arrive=async goal=>{const r=await walk(goal);p.ok(r.ok,'ordinary geographic route '+JSON.stringify(r));assert.ok(r.ok);};
 const walkTrail=async id=>{const t=trails.find(r=>r.id===id);for(const [x,z] of t.points)await arrive([x,z]);};
 const tap=async el=>{await el.waitFor({timeout:8000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const stats=async n=>{await p.shot('reef-village-'+tag+'-'+n);const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const l=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(l).every(k=>m[k]!=null&&m[k]<=l[k]),'unchanged strict '+n+' '+JSON.stringify(m));};
 const use=async(label,option)=>{p.ok(await p.evaluate(label=>B.prompt().includes(label),label),'ordinary '+label);if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));await tap(p.locator('.talk .opts button').filter({hasText:option}));};
 const phoneMove=async()=>{if(!phone)return;const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'ordinary mobile joystick moves on actual original recovery');};
 await start('crownwater');await phoneMove();await walkTrail('crownwater-reef-trail');
 const original=await p.evaluate(()=>VB.G.flags.elyndra.compact.accord);assert.equal(original,'review');
 const {hall,lab,kitchen}=await p.evaluate(()=>import('/js/elyndra-reef-village-data.js').then(m=>m.VILLAGE_SPOTS));
 const steps=async points=>{for(const q of points)await arrive(q);};
 const mounted=async(q,model)=>{await wait(650);await run(.3);const models=await p.evaluate(async q=>{const {roots}=await import('/js/world.js');const g=roots.elyndra.children.find(g=>g.name==='placed models');return g?.children.filter(o=>Math.hypot(o.position.x-q.x,o.position.z-q.z)<12).map(o=>o.userData.placementId);},q);p.ok(models?.includes(model),'actual registered village model '+JSON.stringify(models));};
 await steps([[367,207],[356,213],[356,226],[hall.x,hall.z]]);await mounted(hall,'holo-table');await stats('assembly');await use('Talk to Assembly Keeper Nera Sen','Accept the terrace mooring duty');
 await steps([[356,226],[364,226],[369,222],[375,220],[lab.x,lab.z]]);await mounted(lab,'zenith-hub-observatory-console');await stats('calibration');await use('Talk to Instrument Attendant Tovin Arel','File the reading and retain calibration uncertainty');
 await steps([[375,220],[369,222],[369,228],[369,232],[372,233],[kitchen.x,kitchen.z]]);await mounted(kitchen,'table-set');await stats('kitchen');await use('Talk to Kitchen Steward Mira Voss','Share dry lockers with residents and licensed boats');
 await steps([[372,233],[369,232],[369,228],[364,226],[356,226],[hall.x,hall.z]]);await use('Talk to Assembly Keeper Nera Sen','File the terrace mooring duty');
 const out=await p.evaluate(()=>({f:VB.G.flags.elyndra,rel:VB.G.flags.rel,saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))}));
 p.ok(out.f.reefVillage.policy==='shared'&&out.f.reefVillage.visits===1&&out.f.compact.accord==='review'&&out.f.choice==='sealed'&&out.rel['elyndra-nera-sen'].seen['terrace-first-duty']===1,'new actual local civic decision, charter and relation retained');
 p.ok(out.saved.some(s=>s.flags?.elyndra?.reefVillage?.policy==='shared'),'actual format-2 save preserves the local allocation decision');
 await stats('return');p.ok(p.errs.length===0&&shader.length===0,'no page or shader errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
