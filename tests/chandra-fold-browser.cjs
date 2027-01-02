// Registered recovery checkpoint after the original civic hearing, then
// actual ordinary input western roads, practices, dialogue, shop/property and save.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const walk=async(goal,label='')=>p.evaluate(async([goal,label])=>{const {height}=await import('/js/chandra-data.js'),pilot=await PILOT,at=new VB.P.pos.constructor(goal[0],height(...goal),goal[1]),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(label?2.9:1.65)&&(!label||B.prompt().includes(label));return await pilot.walk(()=>at,stop,110);},[goal,label]);
 const go=async(pts)=>{for(const pt of pts){const ok=await walk(pt);p.ok(ok,'ordinary path '+pt.join(',')+' '+JSON.stringify(await p.evaluate(()=>VB.P.pos.toArray())));assert.ok(ok);}};
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 const tap=async el=>{await el.waitFor({timeout:7000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const choose=async t=>{const next=p.locator('.talk .next');for(let i=0;i<12&&await next.isVisible();i++)await tap(next);await tap(p.locator('.talk .opts button').filter({hasText:t}));};
 const interact=async(goal,label)=>{const ok=await walk(goal,label);p.ok(ok,'ordinary '+label);assert.ok(ok);await use();};
 const speak=async(goal,label,choice)=>{await interact(goal,label);await choose(choice);};
 const stats=async n=>{
  await p.shot('chandra-fold-'+tag+'-'+n);
  const s=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const session=await p.context().newCDPSession(p),heap=await session.send('Runtime.getHeapUsage');await session.detach();console.log('PRECISE',n,JSON.stringify(heap));
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(lim).every(k=>s[k]!=null&&s[k]<=lim[k]),'unchanged strict '+n+' '+JSON.stringify(s));
 };
 await p.evaluate(()=>{VB.G.flags.chandra={step:9,response:'mediate',reform:'sunset'};VB.G.credits=5000;return VB.spawnAt('chandra-orchard','chandra');});await p.settleScene();
 const {WILD_SITES:S,WILD_ROAD:R}=await p.evaluate(()=>import('/js/chandra-wilds-data.js').then(m=>({WILD_SITES:m.WILD_SITES,WILD_ROAD:m.WILD_ROAD})));
 if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,cdp=await p.context().newCDPSession(p),old=await p.evaluate(()=>VB.P.pos.toArray());await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'actual visible mobile joystick at Orchard');}
 // Walk around the open public hall and along the marked spur.
 await go([[-336,245],[-319,245],[-310,223],[-310,205],[-309,171],[-320,160],...R.slice(0,9)]);
 await speak(S.reader,'Talk to Archivist Isha Drenn','Open The Unwritten Margin');await stats('margin-grove');
 await go([[-410,-158],[-415,-166]]);await speak(S.recorder,'Talk to Surveyor Vel Tern','Record the indistinguishable grooves and conflicting dates');
 await go([[-415,-166],[-410,-158]]);await speak(S.reader,'Talk to Archivist Isha Drenn','Seal workers’ identities, retain public measurements');
 await go([[-410,-158],[-415,-166],[-421,-190],[-440,-231]]);
 await speak(S.sanctuary,'Inspect the contemporary path markers','Trace the modern markers');await stats('approach');
 await go([[-445,-248]]);
 await speak(S.keeper,'Talk to Keeper Lor Harin','Observe the eastern light through the ribs');await stats('folded-sky');
 await speak(S.keeper,'Talk to Keeper Lor Harin','Compare the empty place where a marker once stood');
 await speak(S.keeper,'Talk to Keeper Lor Harin','Choose a counted observation practice');
 await go([[-445,-248],[-440,-231],[-421,-190],[-415,-166],[-410,-158]]);
 await speak(S.reader,'Talk to Archivist Isha Drenn','Open scheduled supervised visits');
 const state=await p.evaluate(()=>({f:VB.G.flags.chandra,rel:VB.G.flags.rel['chandra-isha'],r:VB.G.flags.granted['chandra-folded-sky']}));
 p.ok(state.f.fold.step===6&&state.f.fold.practice==='count'&&state.f.fold.access==='supervised'&&state.f.response==='mediate'&&state.f.reform==='sunset'&&state.r===1&&state.rel.seen['fold-resolution'],'three meaningful local decisions and old hearing preserved');
 await speak(S.reader,'Talk to Archivist Isha Drenn','Invite Isha as your recurring field adviser');
 await go([[-410,-145],[-432,-145]]);await interact(S.market,'Browse Margin Refuge Provisions');await p.waitForSelector('.sheeted.shop');const old=await p.evaluate(()=>VB.G.credits);
 await tap(p.locator('[data-k="row-medkit"]'));await tap(p.locator('[data-k="do-buy"]'));p.ok(await p.evaluate(old=>VB.G.credits<old,old),'ordinary purchase in shared market');await p.shot('chandra-fold-'+tag+'-market');await tap(p.locator('[data-k="close"]'));
 await go([[-475,-139],[-480,-139]]);await speak(S.lodge,'Visit Margin Refuge Lodge','Buy it (1150 cr)');p.ok(await p.evaluate(()=>VB.G.flags.homes.own.includes('chandra-margin-lodge')),'normal property purchase');
 await p.shot('chandra-fold-'+tag+'-lodge');
 const saved=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k))));
 p.ok(saved.some(s=>s.flags?.chandra?.fold?.access==='supervised'&&s.flags?.homes?.own?.includes('chandra-margin-lodge')),'actual format-2 save carries choices and property');
 p.ok(p.errs.length===0,'zero page errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
