// Geographic-specific acceptance. Each scenario begins at an explicit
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
 const stats=async n=>{await p.shot('archipelago-'+tag+'-'+n);const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const l=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(l).every(k=>m[k]!=null&&m[k]<=l[k]),'unchanged strict '+n+' '+JSON.stringify(m));};
 const use=async(label,option)=>{p.ok(await p.evaluate(label=>B.prompt().includes(label),label),'ordinary '+label);if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));await tap(p.locator('.talk .opts button').filter({hasText:option}));};
 const phoneMove=async()=>{if(!phone)return;const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'ordinary mobile joystick moves on actual original recovery');};
 const cases=[
  ['verdant-reach','verdant-headland-trail','verdant-high-canopy','Warden Tal Vesk','Record only the habitat conditions','witness-terminal'],
  ['shattered-coast','shattered-east-trail','shattered-east-watch','Surveyor Ivo Sel','Publish the marked hazard without asserting ownership','glass-expanse-salvage'],
  ['silent-basin','cinder-saddle-trail','cinder-saddle-watch','Thermal Keeper Dana Myr','Record the paired uncertainty and retain the warning','pump-skid'],
  ['crownwater','crownwater-reef-trail','pelagic-reef-overlook','Cartographer Ria Lom','Publish the deep route and mark the nursery for quiet observation','zenith-hub-observatory-console']
 ];
 let count=0;
 for(const [recovery,trail,id,npc,option,model] of cases){
  await start(recovery);if(!count)await phoneMove();await walkTrail(trail);await wait(800);await run(.2);
  const loc=sites.find(q=>q.id===id);
  const loaded=await p.evaluate(async([model,loc])=>{const {roots}=await import('/js/world.js');const g=roots.elyndra.children.find(g=>g.name==='placed models');return g?.children.filter(o=>Math.hypot(o.position.x-loc.x,o.position.z-loc.z)<20).map(o=>o.userData.placementId);},[model,loc]);
  p.ok(loaded?.includes('elyndra-field-canopy')&&loaded.includes(model),'actual remote shelter and instrument '+JSON.stringify(loaded));
  await stats(id);await use('Talk to '+npc,option);count++;p.ok(await p.evaluate(count=>VB.G.flags.elyndra.archipelagoSurvey.count===count,count),'actual field observation persisted');
 }
 await use('Talk to Cartographer Ria Lom','File the four regional observations as a public field map');
 p.ok(await p.evaluate(()=>VB.G.flags.elyndra.archipelagoSurvey.reported&&VB.G.flags.elyndra.compact.accord==='review'),'field map filed with original heat accord preserved');
 await walkTrail('pelagic-lagoon-descent');
 // Actual boardwalk deck support over water deliberately does not use the
 // dry-ground planner. Follow its surveyed centerline through ordinary keys.
 for(const x of [371,367,363,359,355,350]){const goal=[x,platform.z],r=await p.evaluate(async goal=>{let i=0;try{for(;i<1800;i++){const d=Math.hypot(VB.P.pos.x-goal[0],VB.P.pos.z-goal[1]);if(d<.65)return {ok:true,pos:VB.P.pos.toArray()};B.face(goal[0],VB.P.pos.y,goal[1],.65);B.key('KeyW',true);VB.step(.05);if(i%20===0)await new Promise(r=>setTimeout(r,0));}}finally{B.key('KeyW',false);B.sim(.1);}return {ok:false,pos:VB.P.pos.toArray()};},goal);
 p.ok(r.ok&&r.pos[1]>2.5,'ordinary physical offshore boardwalk '+JSON.stringify(r));assert.ok(r.ok);}
 await stats('offshore-platform');await use('Record the lagoon depth','Enter the tidal depth observation');
 const out=await p.evaluate(()=>({f:VB.G.flags.elyndra,rel:VB.G.flags.rel,saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))}));
 p.ok(out.f.archipelagoSurvey.platform&&out.f.archipelagoSurvey.count===4&&out.f.archipelagoSurvey.reported&&out.f.choice==='sealed'&&out.rel['elyndra-ria-lom'].seen['archipelago-report']===1,'all actual choices, first charter and earned relationship persist');p.ok(out.saved.some(s=>s.flags?.elyndra?.archipelagoSurvey?.reported&&s.flags.elyndra.archipelagoSurvey.platform),'actual format-2 save carries geographic map and offshore report');p.ok(p.errs.length===0&&shader.length===0,'zero page or shader errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
