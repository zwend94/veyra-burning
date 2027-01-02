// Real ordinary player input from registered post-charter recovery at Crownwater.
// Physical walking, public ferry, authored dialogue, commerce and persistence;
// no direct placement at interaction handles. Starts after existing charter as a test fixture.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const walk=async(goal,label='')=>p.evaluate(async([goal,label])=>{
  const pilot=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(label?2.9:1.85)&&(!label||B.prompt().includes(label));
  return await pilot.walk(()=>at,stop,100);
 },[goal,label]);
 const go=async(pts)=>{for(const pt of pts){const ok=await walk(pt);p.ok(ok,'ordinary path '+pt.join(',')+' '+JSON.stringify(await p.evaluate(()=>VB.P.pos.toArray())));assert.ok(ok);}};
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 const tap=async el=>{await el.waitFor({timeout:7000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const choose=async t=>{const next=p.locator('.talk .next');if(await next.isVisible())await tap(next);await tap(p.locator('.talk .opts button').filter({hasText:t}));};
 const speak=async(goal,label,choice)=>{const ok=await walk(goal,label);p.ok(ok,'ordinary '+label);assert.ok(ok);await use();await choose(choice);};
 const stats=async n=>{
  await p.shot('elyndra-compact-'+tag+'-'+n);
  const s=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(lim).every(k=>s[k]!=null&&s[k]<=lim[k]),'unchanged strict '+n+' '+JSON.stringify(s));
 };
 await p.evaluate(async()=>{VB.G.flags.elyndra={step:7,choice:'sealed',surveys:63,service:6};VB.G.credits=5000;await VB.spawnAt('crownwater','elyndra');});await p.settleScene();
 const spots=await p.evaluate(()=>import('/js/elyndra-geography.js').then(m=>m.EXPEDITION_SPOTS));
 if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,cdp=await p.context().newCDPSession(p),old=await p.evaluate(()=>VB.P.pos.toArray());await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'actual visible mobile joystick moves on quay');}
 const coast=[[-29,8,25],[-8,8,28],[29,8,33],[56,8,38],[86,8,46],[98,8,49]];
 await go(coast);await stats('waterfront');
 await speak(spots.researcher,'Talk to Hydrographer Mera Senn','Open The Heat Between');await stats('research-hall');
 p.ok(await p.evaluate(()=>VB.G.flags.elyndra.compact.step===1),'compact opened after existing charter');
 await go(coast.slice().reverse());await speak([-15,8,10],'Take a public ferry','Silent Basin');
 p.ok(await p.evaluate(()=>VB.G.last==='silent-basin'),'normal public ferry to Silent Basin');
 await go([[-757,18,605],[-743,18,609],[-712,18,609],[-700,18,634],[-700,18,658]]);
 await speak(spots.barometer,'Read the paired geothermal gauge','Record the difference and time stamps');await stats('cinder-steps');
 await speak(spots.witness,'Talk to Witness Iren Voss','Seal witness names');await stats('sanctuary');
 await go([[-700,18,722],[-700,18,738]]);
 await speak(spots.steward,'Talk to Heat Steward Nera Aven','Use a jointly inspected two-key ledger');await stats('vesper');
 await speak(spots.overlook,'Read the overlook survey plate','Record the observation without an attribution');
 const partial=await p.evaluate(()=>VB.G.flags.elyndra.compact);
 p.ok(partial.step===4&&partial.witness==='redact'&&partial.custody==='joint'&&(partial.seen&2),'two decisions and actual discoverable record');
 await go([[-700,18,738],[-700,18,722],[-700,18,690],[-700,18,655],[-700,18,632],[-712,18,609],[-743,18,609],[-757,18,605]]);
 await speak([-745,18,580],'Take a public ferry','Crownwater');p.ok(await p.evaluate(()=>VB.G.last==='crownwater'),'ordinary ferry return to capital');
 await go(coast);await speak(spots.researcher,'Talk to Hydrographer Mera Senn','Commission a protected paired review');
 const ended=await p.evaluate(()=>({state:VB.G.flags.elyndra.compact,first:VB.G.flags.elyndra.choice,reward:VB.G.flags.granted['elyndra-heat-accord'],relation:VB.G.flags.rel['elyndra-mera']}));
 p.ok(ended.state.step===5&&ended.state.accord==='review'&&ended.first==='sealed'&&ended.reward===1&&ended.relation?.seen['heat-accord']===1,'third durable decision, actual unique reward, prior charter preserved');
 // Real save-upgrade round trip; no alternate game engine or world writes.
 const recovered=await p.evaluate(async()=>{const {upgrade}=await import('/js/saves.js'),{VEH}=await import('/js/ships.js');return upgrade(JSON.parse(JSON.stringify({v:2,story:VB.G.story,ship:VB.G.ship,last:'crownwater',lastZone:'elyndra',flags:VB.G.flags})),VEH)?.flags;});
 p.ok(recovered?.elyndra?.compact?.accord==='review'&&recovered.rel['elyndra-mera']?.seen['heat-accord']===1,'format-2 outcome and relationship round trip');
 await go([[98,8,49],[86,8,45]]);
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
