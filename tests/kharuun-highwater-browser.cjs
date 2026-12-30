// Real Highwater recovery through its civic forum and newly furnished
// ceremonial garden; shared ordinary controls, trade, collision, cleanup.
const assert=require('node:assert/strict'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms),shader=[];
 p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 await p.evaluate(async()=>{VB.G.flags.kharuun={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7},green:{step:6,account:'shared',allocation:'essential',term:'cooperative'}};VB.G.credits=5000;await VB.spawnAt('highwater-court','kharuun');});await p.settleScene();
 if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'ordinary mobile joystick moves');}
 const walk=async goal=>p.evaluate(async goal=>{
  const {height}=await import('/js/khland.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
  const start=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>solid(x,height(x,z)+1.1,z,.55,.7).length===0;
  const route=boundedGroundPath(start,goal,{clear,center:[1940,565],step:2,extent:100});if(!route)return {ok:false,start,goal};
  let leg=1,frames=0;
  try{while(leg<route.length&&frames++<7000){const [x,z]=route[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);if(d<.9){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}
  finally{B.key('KeyW',false);B.sim(.1);}
  return {ok:leg===route.length,leg,n:route.length,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 const arrive=async goal=>{const r=await walk(goal);p.ok(r.ok,'ordinary route '+JSON.stringify(r));assert.ok(r.ok);};
 const tap=async el=>{await el.waitFor({timeout:8000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const stats=async n=>{await p.shot('highwater-'+tag+'-'+n);const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const l=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(l).every(k=>m[k]!=null&&m[k]<=l[k]),'unchanged strict '+n+' '+JSON.stringify(m));};
 const act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 await arrive([1940,565]);await stats('civic-dome');await arrive([1940,550]);p.ok(await p.evaluate(()=>B.prompt().includes('Oren Vale')),'ordinary civic custodian prompt');await act();
 for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));await tap(p.locator('.talk .opts button').filter({hasText:'Set up a public engineering study bench'}));p.ok(await p.evaluate(()=>VB.G.flags.kharuun.green.court==='study'),'actual persistent civic study choice');
 await arrive([1940,565]);await arrive([1942,597]);await wait(800);await run(.2);await arrive([1942,607]);await arrive([1945,613]);await wait(800);await run(.2);
 const actual=await p.evaluate(async()=>{const {roots}=await import('/js/world.js');return roots.kharuun.children.find(g=>g.name==='placed models').children.filter(g=>g.position.z>=603&&g.visible).map(g=>g.userData.placementId).sort();});
 p.ok(JSON.stringify(actual)===JSON.stringify(['chandra-garden-arcade','chandra-garden-arcade','civic-plaza-pool','street-tree','table-set']),'all five actual local approved visual leases '+JSON.stringify(actual));await stats('public-garden');
 await arrive([1942,607]);await arrive([1942,597]);await arrive([1940,565]);await arrive([1958,588]);p.ok(await p.evaluate(()=>B.prompt().includes('Highwater Court Provisions')),'ordinary regional merchant access');await act();await p.waitForSelector('.sheeted.shop');const cr=await p.evaluate(()=>VB.G.credits);await tap(p.locator('[data-k="row-medkit"]'));await tap(p.locator('[data-k="do-buy"]'));p.ok(await p.evaluate(cr=>VB.G.credits<cr,cr),'actual existing market purchase');await tap(p.locator('[data-k="close"]'));
 p.ok(p.errs.length===0&&shader.length===0,'zero page/shader errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
