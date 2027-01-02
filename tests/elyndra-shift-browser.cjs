// Actual normal controls from Crownwater recovery through each staffed
// coastal annex, charter remains complete; real shop and housing choices.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const walk=async(goal,label='')=>p.evaluate(async([goal,label])=>{const pilot=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(label?2.9:1.65)&&(!label||B.prompt().includes(label));return await pilot.walk(()=>at,stop,110);},[goal,label]);
 // The annex route is surveyed against actual collision. For local
 // waypoints use ordinary key events directly rather than a heuristic
 // that can head back to the old central city graph on a corner.
 const direct=async goal=>p.evaluate(async goal=>{const at=new VB.P.pos.constructor(...goal),near=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<.75,wait=()=>new Promise(r=>setTimeout(r,0));try{for(let i=0;i<1100&&!near();i++){if(VB.G.mode!=='foot'||!VB.P.alive||VB.ui.isOpen())return false;B.face(at.x,VB.P.pos.y,at.z,.52);B.key('KeyW',true);VB.step(1/30);if(i%3===0)await wait();}return near();}finally{B.key('KeyW',false);B.key('ShiftLeft',false);}},goal);
 const go=async(pts)=>{for(const pt of pts){const ok=await direct(pt);p.ok(ok,'ordinary path '+pt.join(',')+' '+JSON.stringify(await p.evaluate(()=>VB.P.pos.toArray())));assert.ok(ok);}};
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 const tap=async el=>{await el.waitFor({timeout:7000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const choose=async t=>{const next=p.locator('.talk .next');for(let i=0;i<12&&await next.isVisible();i++)await tap(next);await tap(p.locator('.talk .opts button').filter({hasText:t}));};
 const interact=async(goal,label)=>{const ok=await walk(goal,label);p.ok(ok,'ordinary '+label);assert.ok(ok);await use();};
 const speak=async(goal,label,choice)=>{await interact(goal,label);await choose(choice);};
 const stats=async n=>{
  await p.shot('elyndra-shift-'+tag+'-'+n);
  const s=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const session=await p.context().newCDPSession(p),heap=await session.send('Runtime.getHeapUsage');await session.detach();console.log('PRECISE',n,JSON.stringify(heap));
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(lim).every(k=>s[k]!=null&&s[k]<=lim[k]),'unchanged strict '+n+' '+JSON.stringify(s));
 };
 await p.evaluate(async()=>{VB.G.flags.elyndra={step:7,choice:'sealed',surveys:63,service:6};VB.G.credits=5000;await VB.spawnAt('crownwater','elyndra');});await p.settleScene();
 const S=await p.evaluate(()=>import('/js/elyndra-shift.js').then(m=>m.SHIFT_SPOTS));
 if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,cdp=await p.context().newCDPSession(p),old=await p.evaluate(()=>VB.P.pos.toArray());await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'ordinary visible mobile joystick moves on Crownwater quay');}
 const q=(x,z)=>[x,8,z],origin=[[-29,25],[-8,28],[29,33],[56,38],[86,46],[98,49],[98,44],[117,44],[117,49],[117,69],[117,89],[117,111],[116,115]].map(a=>q(...a));
 await go(origin);await speak(S.fara,'Talk to Shift Lead Fara Menn','Accept the Pelagic working shift');await stats('operations');
 await go([[116,124],[116,115],[94,115],[94,116],[59,116]].map(a=>q(...a)));
 await speak(S.sal,'Talk to Instrument Keeper Sal Tiran','Record that the comparison has an unknown interval');await stats('specimen');
 await go([[59,115.5],[72,115.5],[75,137],[63,137]].map(a=>q(...a)));await interact(S.orla,'Talk to Deck Dispatcher Orla Verr');await choose('Record two departed crates');
 p.ok(await p.evaluate(()=>VB.G.flags.elyndra.coastalShift.step===2),'incorrect evidence cannot advance or earn');await choose('Leave');
 await speak(S.orla,'Talk to Deck Dispatcher Orla Verr','Record one tagged departure');await stats('packing');
 await go([[63,137],[75,137],[94,137],[94,115],[116,115]].map(a=>q(...a)));await speak(S.fara,'Talk to Shift Lead Fara Menn','File the working shift');
 p.ok(await p.evaluate(()=>VB.G.flags.elyndra.coastalShift.visits===1&&VB.G.flags.elyndra.choice==='sealed'&&VB.G.flags.rel['elyndra-fara'].seen['pelagic-shift-first-report']===1),'daily shift actual reward and earned relationship, original charter unaffected');
 await go([[116,124],[116,115],[94,115],[94,137],[94,149],[131,149]].map(a=>q(...a)));await speak(S.pell,'Talk to Tea Steward Pell Tove','Take a short rest');await stats('crew-court');
 await go([[131,149],[94,149],[94,115],[116,115],[117,111],[117,99],[117,94]].map(a=>q(...a)));
 await interact([126,8,94],'Browse Pelagic Outfitters');await p.waitForSelector('.sheeted.shop');const cr=await p.evaluate(()=>VB.G.credits);
 await tap(p.locator('[data-k="row-medkit"]'));await tap(p.locator('[data-k="do-buy"]'));p.ok(await p.evaluate(cr=>VB.G.credits<cr,cr),'actual shared merchant purchase');await p.shot('elyndra-shift-'+tag+'-market');await tap(p.locator('[data-k="close"]'));
 await go([[117,94],[117,89],[117,69],[117,49],[117,44],[98,44],[82,46],[82,86],[85,94],[76,94]].map(a=>q(...a)));
 await speak([76,8,104],'Pelagic Quay Suite','Buy it (1450 cr)');p.ok(await p.evaluate(()=>VB.G.flags.homes.own.includes('elyndra-pelagic-suite')),'actual registered Pelagic residence purchase');
 const saved=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k))));
 p.ok(saved.some(s=>s.flags?.elyndra?.coastalShift?.visits===1&&s.flags?.homes?.own?.includes('elyndra-pelagic-suite')),'actual format-2 save carries shift and property');
 p.ok(p.errs.length===0,'zero page errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
