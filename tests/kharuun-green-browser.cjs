// Enter from a registered green recovery after the existing five acts.
// All further walks, decisions, market and house actions are ordinary inputs.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const walk=async(goal,label='')=>p.evaluate(async([goal,label])=>{const {height}=await import('/js/khland.js'),pilot=await PILOT,at=new VB.P.pos.constructor(goal[0],height(...goal),goal[1]),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(label?2.9:1.65)&&(!label||B.prompt().includes(label));return await pilot.walk(()=>at,stop,120);},[goal,label]);
 const go=async(pts)=>{for(const pt of pts){const ok=await walk(pt);p.ok(ok,'ordinary path '+pt.join(',')+' '+JSON.stringify(await p.evaluate(()=>VB.P.pos.toArray())));assert.ok(ok);}};
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 const tap=async el=>{await el.waitFor({timeout:7000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const choose=async t=>{const next=p.locator('.talk .next');for(let i=0;i<12&&await next.isVisible();i++)await tap(next);await tap(p.locator('.talk .opts button').filter({hasText:t}));};
 const interact=async(goal,label)=>{const ok=await walk(goal,label);p.ok(ok,'ordinary '+label);assert.ok(ok);await use();};
 const speak=async(goal,label,choice)=>{await interact(goal,label);await choose(choice);};
 const stats=async n=>{
  await p.shot('kharuun-green-'+tag+'-'+n);
  const s=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const session=await p.context().newCDPSession(p),heap=await session.send('Runtime.getHeapUsage');await session.detach();console.log('PRECISE',n,JSON.stringify(heap));
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(lim).every(k=>s[k]!=null&&s[k]<=lim[k]),'unchanged strict '+n+' '+JSON.stringify(s));
 };
 await p.evaluate(async()=>{VB.G.flags.kharuun={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7}};VB.G.credits=5000;await VB.spawnAt('aureate-terrace','kharuun');});await p.settleScene();
 const {GREEN,GREEN_ROADS}=await p.evaluate(()=>import('/js/khgreen-data.js').then(m=>({GREEN:m.GREEN,GREEN_ROADS:m.GREEN_ROADS})));
 const xy=q=>[q.x,q.z],a=GREEN[0],b=GREEN[1];
 if(phone){const v=await p.locator('#tl-stick').boundingBox(),x=v.x+v.width*.5,y=v.y+v.height*.55,cdp=await p.context().newCDPSession(p),old=await p.evaluate(()=>VB.P.pos.toArray());await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'actual visible mobile joystick in Aureate arriving plaza');}
 const route=GREEN_ROADS[1],split=(r)=>{const a=[];for(let i=1;i<r.length;i++){const [x,z]=r[i-1],[X,Z]=r[i],n=Math.ceil(Math.hypot(X-x,Z-z)/30);for(let j=1;j<=n;j++)a.push([x+(X-x)*j/n,z+(Z-z)*j/n]);}return a;};
 await go([[a.x,a.z]]);await speak(xy(a.contact),'Talk to Merchant representative Vela Norr','Open The Common Step');await stats('aureate-hall');
 await go([[a.x,a.z],[a.x+23,a.z],[a.x+25,a.z-12]]);await speak(xy(a.record),'Read Aureate Terrace maintenance record','Record the independently witnessed count');await go([[a.x+25,a.z-12],[a.x+23,a.z],[a.x,a.z]]);
 await speak(xy(a.contact),'Talk to Merchant representative Vela Norr','Keep independent matched public entries');
 await go([[a.x,a.z],...split(route)]);await stats('highwater-arrival');
 await go([[b.x+23,b.z],[b.x+25,b.z-10]]);await speak(xy(b.record),'Read Highwater Court maintenance record','Record the independently witnessed count');await go([[b.x+25,b.z-10],[b.x+23,b.z],[b.x,b.z]]);
 await speak(xy(b.contact),'Talk to Civic Custodian Oren Vale','Prioritize the household reserve with maintenance protection');await stats('highwater-hall');
 await go([[b.x,b.z],...split([...route].reverse())]);await speak(xy(a.contact),'Talk to Merchant representative Vela Norr','Recognize a cooperative supply term');
 const out=await p.evaluate(()=>({f:VB.G.flags.kharuun,g:VB.G.flags.granted['kharuun-green-term'],r:VB.G.flags.rel['kharuun-vela']}));p.ok(out.f.green.step===6&&out.f.green.term==='cooperative'&&out.f.green.account==='shared'&&out.f.green.allocation==='essential'&&out.f.act5.choice==='brokered'&&out.g===1&&out.r.seen['green-term'],'three decisions, credit, relationship, original basin settlement unchanged');
 await speak(xy(a.contact),'Talk to Merchant representative Vela Norr','Invite Vela as your recurring local contact');
 await speak(xy(a.contact),'Talk to Merchant representative Vela Norr','Reserve the alcove for cooperatively posted supplies');
 await go([[a.x,a.z],[a.x,a.z+34],[a.x+15,a.z+34],[a.x+25,a.z+34],[a.x+32,a.z+34]]);await stats('aureate-supplies');
 p.ok(await p.evaluate(()=>VB.G.flags.kharuun.green.alcove==='supplies'),'actual dialogue changes public supply allotment');
 await go([[a.x+25,a.z+34],[a.x+15,a.z+34],[a.x,a.z+34],[a.x,a.z]]);

 await go([[a.x,a.z]]);await interact(xy(a.market),'Browse Aureate Terrace Provisions');await p.waitForSelector('.sheeted.shop');const cr=await p.evaluate(()=>VB.G.credits);
 await tap(p.locator('[data-k="row-medkit"]'));await tap(p.locator('[data-k="do-buy"]'));p.ok(await p.evaluate(cr=>VB.G.credits<cr,cr),'ordinary shared merchant purchase');await p.shot('kharuun-green-'+tag+'-market');await tap(p.locator('[data-k="close"]'));
 await go([[a.x,a.z],[a.home.x,a.home.z-9]]);await speak(xy(a.home),'Visit Aureate Terrace Guesthouse','Buy it (1350 cr)');p.ok(await p.evaluate(()=>VB.G.flags.homes.own.includes('aureate-terrace-home')),'registered residence purchase');await p.shot('kharuun-green-'+tag+'-guesthouse');
 // Purchase deliberately opens the shared residence interface 40ms later.
 // Observe the actual owned room and close it using its real input before
 // checking physical egress; do not walk while a modal freezes gameplay.
 await p.waitForSelector('.sheeted');p.ok(await p.locator('.sheeted').getByText('Aureate Terrace Guesthouse',{exact:true}).first().isVisible(),'actual purchased residence sheet opens');await tap(p.locator('.sheeted [data-k="close"]'));p.ok(await p.locator('.sheeted').count()===0,'ordinary residence close returns input');
 // Exit the house through the exact narrow central door via ordinary
 // movement keys; the general city pilot can incorrectly steer to
 // the old outdoor node when the purchase dialogue ends.
 const exit=await p.evaluate(async goal=>{const {height}=await import('/js/khland.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');const start=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>!solid(x,height(x,z)+1.1,z,.55,.7).length;const path=boundedGroundPath(start,goal,{clear,center:[1640,545],step:1,extent:75});if(!path)return {ok:false,start};let leg=1,frames=0;try{while(leg<path.length&&frames++<2500){const [x,z]=path[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);if(d<.55){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}finally{B.key('KeyW',false);B.sim(.1);}return {ok:leg===path.length,leg,n:path.length,pos:VB.P.pos.toArray()};},[a.home.x,a.home.z-11]);
 p.ok(exit.ok,'ordinary surveyed guesthouse egress '+JSON.stringify(exit));assert.ok(exit.ok);
 await go([[a.x,a.z],...split(route)]);await speak(xy(b.contact),'Talk to Civic Custodian Oren Vale','Set up a public engineering study bench');
 await go([[b.x,b.z],[b.x-29,b.z],[b.x-36,b.z+10],[b.x-36,b.z+18],[b.x-36,b.z+24],[b.x-36,b.z+26]]);await stats('highwater-study');
 p.ok(await p.evaluate(()=>VB.G.flags.kharuun.green.court==='study'),'actual dialogue changes engineering study space');
 const saved=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k))));
 p.ok(saved.some(s=>s.flags?.kharuun?.green?.term==='cooperative'&&s.flags?.kharuun?.green?.alcove==='supplies'&&s.flags?.kharuun?.green?.court==='study'&&s.flags?.homes?.own?.includes('aureate-terrace-home')),'actual format-2 save carries choices and ownership');
 p.ok(p.errs.length===0,'zero page errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
