// Actual Silent Basin recovery through old basalt road, monumental gate,
// new public observation court and both contemporary practice records.
const assert=require('node:assert/strict'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop',dialogueOnly=process.argv.includes('--dialogue-only');
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms),shader=[];
 p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 await p.evaluate(async()=>{VB.G.flags.elyndra={step:7,choice:'sealed',surveys:63,service:6,compact:{step:5,witness:'redact',custody:'joint',accord:'review'}};VB.G.credits=5000;await VB.spawnAt('silent-basin','elyndra');});await p.settleScene();
 if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'ordinary mobile joystick moves');}
 const walk=goal=>p.evaluate(async goal=>{
  const {groundHeight}=await import('/js/elyndra-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
  const start=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>groundHeight(x,z)>11&&solid(x,groundHeight(x,z)+1.0,z,.52,.7).length===0;
  const route=boundedGroundPath(start,goal,{clear,center:[-700,680],step:2,extent:140});if(!route)return{ok:false,start,goal};
  let leg=1,frames=0;
  try{while(leg<route.length&&frames++<7000){const [x,z]=route[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);if(d<.85){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}
  finally{B.key('KeyW',false);B.sim(.1);}
  return{ok:leg===route.length,leg,n:route.length,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 const arrive=async goal=>{const r=await walk(goal);p.ok(r.ok,'ordinary route '+JSON.stringify(r));assert.ok(r.ok);};
 const tap=async el=>{await el.waitFor({timeout:8000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const stats=async n=>{await p.shot('cinder-'+tag+'-'+n);const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const l=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(l).every(k=>m[k]!=null&&m[k]<=l[k]),'unchanged strict '+n+' '+JSON.stringify(m));};
 const use=async(label,option,expected)=>{p.ok(await p.evaluate(label=>B.prompt().includes(label),label),'ordinary '+label);if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));if(expected)assert.match(await p.locator('.talk .say').innerText(),expected);await tap(p.locator('.talk .opts button').filter({hasText:option}));};
 // An explicit targeted narrative witness starts on the surveyed Cinder path,
 // not in an arbitrary interior. The normal full route below retains every
 // unchanged performance/visual acceptance assertion.
 if(dialogueOnly){
  await p.evaluate(()=>{VB.G.api.placeAtPoint(-700,18,720);B.sim(.2);});const xp=await p.evaluate(()=>VB.G.rpg.xp);
  for(const q of [[-700,738],[-685,737]])await arrive(q);
  await use('Observe the eastern practice court','Preserve an uncertain observation',/protects the testimony until paired review/);
  for(const q of [[-700,738],[-713,728]])await arrive(q);
  await use('Observe the western chime','Record the paired interval',/kept the uncertain marker interval/);
  for(const q of [[-713,733],[-711,740],[-714,740]])await arrive(q);
  await use('File a Cinder practice observation','Keep the attention interpretation',/Discipline: repeat a procedure.*Attention: remain open/);
  const rec=await p.evaluate(()=>({p:VB.G.flags.elyndra.cinderPractice,compact:VB.G.flags.elyndra.compact,xp:VB.G.rpg.xp,flags:JSON.stringify(VB.G.flags.elyndra),rel:VB.G.flags.rel['elyndra-iren'],saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))}));
  assert.ok(rec.p.visits===1&&rec.p.interpretation==='attention'&&rec.compact.accord==='review'&&rec.xp===xp+35&&rec.rel.seen['cinder-practice-first']===1);
  assert.ok(rec.saved.some(s=>s.flags?.elyndra?.cinderPractice?.interpretation==='attention'));
  await use('File a Cinder practice observation','Leave',/already filed.*Attention: remain open/);
  assert.ok(await p.evaluate(rec=>VB.G.rpg.xp===rec.xp&&JSON.stringify(VB.G.flags.elyndra)===rec.flags,rec));
  p.ok(!shader.length,'no shader errors');console.log('PASS native Cinder path and real narrative dialogues, one reward and acknowledged revisit',tag);return;
 }
 for(const q of [[-757,605],[-743,609],[-712,609],[-700,634],[-700,658]])await arrive(q);
 await wait(600);await run(.2);await stats('monumental-approach');
 await arrive([-700,688]);await arrive([-700,701]);await stats('vaulted-nave');
 for(const q of [[-700,720],[-700,738],[-685,737]])await arrive(q);
 await wait(700);await run(.2);await use('Observe the eastern practice court','Count the visible marker intervals',/protects the testimony until paired review/);await stats('observation-court');
 for(const q of [[-700,738],[-713,728]])await arrive(q);await use('Observe the western chime','Record the paired interval',/counted the visible marker positions/);
 for(const q of [[-713,733],[-711,740],[-714,740]])await arrive(q);await use('File a Cinder practice observation','Keep the attention interpretation',/Discipline: repeat a procedure.*Attention: remain open/);await stats('register');
 const out=await p.evaluate(async()=>{const {roots}=await import('/js/world.js');return{m:roots.elyndra.children.find(g=>g.name==='placed models')?.children.map(o=>o.userData.placementId).sort(),p:VB.G.flags.elyndra.cinderPractice,compact:VB.G.flags.elyndra.compact,rel:VB.G.flags.rel['elyndra-iren'],saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))};});
 p.ok(JSON.stringify(out.m)===JSON.stringify(['listener-chime','listener-gate','listener-practice','table-set']),'all four registered original sanctuary models mounted '+JSON.stringify(out.m));p.ok(out.p.visits===1&&out.p.interpretation==='attention'&&out.compact.accord==='review'&&out.rel.seen['cinder-practice-first']===1,'actual earned choice preserves prior heat settlement');p.ok(out.saved.some(s=>s.flags?.elyndra?.cinderPractice?.visits===1),'actual practice save persisted');p.ok(p.errs.length===0&&shader.length===0,'no page or shader errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
