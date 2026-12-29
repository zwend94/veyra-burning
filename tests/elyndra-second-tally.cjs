// Second Tally ordinary player acceptance. An explicit registered Crownwater
// recovery initializes the fixture; subsequent walks, boardwalk and both
// regional ferry transfers use ordinary gameplay. No flight replay claimed.
const assert=require('node:assert/strict'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms),shader=[];
 p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 const {trails,sites,platform}=await p.evaluate(()=>import('/js/elyndra-archipelago.js').then(m=>({trails:m.GEOGRAPHIC_TRAILS,sites:m.GEOGRAPHIC_SITES,platform:m.LAGOON_PLATFORM})));
 await p.evaluate(()=>{VB.G.flags.elyndra={step:0};VB.G.credits=5000;});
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
 const stats=async n=>{await p.shot('second-tally-'+tag+'-'+n);const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const l=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(l).every(k=>m[k]!=null&&m[k]<=l[k]),'unchanged strict '+n+' '+JSON.stringify(m));};
 const use=async(label,option)=>{p.ok(await p.evaluate(label=>B.prompt().includes(label),label),'ordinary '+label);if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));await tap(p.locator('.talk .opts button').filter({hasText:option}));};
 const phoneMove=async()=>{if(!phone)return;const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'ordinary mobile joystick moves on actual original recovery');};
 const tally=await p.evaluate(()=>import('/js/elyndra-second-tally.js').then(m=>m.SECOND_TALLY));
 if(phone)await p.evaluate(()=>{VB.G.flags.convergence={v:1,heard:true,done:['cv_arrivals','cv_kharuun','cv_elyndra'],picks:{elyndra:'sealed'}};});
 const cvBefore=await p.evaluate(()=>JSON.stringify(VB.G.flags.convergence));
 const closeCurrent=async()=>{for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));if(await p.locator('.talk .opts button').filter({hasText:'Leave'}).isVisible())await tap(p.locator('.talk .opts button').filter({hasText:'Leave'}));};
 const reverseTrail=async id=>{const t=trails.find(r=>r.id===id);for(const [x,z] of [...t.points].reverse())await arrive([x,z]);};
 const boardwalk=async xs=>{for(const x of xs){const goal=[x,platform.z],r=await p.evaluate(async goal=>{let i=0;try{for(;i<1800;i++){const d=Math.hypot(VB.P.pos.x-goal[0],VB.P.pos.z-goal[1]);if(d<.65)return {ok:true,pos:VB.P.pos.toArray()};B.face(goal[0],VB.P.pos.y,goal[1],.65);B.key('KeyW',true);VB.step(.05);if(i%20===0)await new Promise(r=>setTimeout(r,0));}}finally{B.key('KeyW',false);B.sim(.1);}return {ok:false,pos:VB.P.pos.toArray()};},goal);p.ok(r.ok&&r.pos[1]>2.5,'ordinary offshore walk '+JSON.stringify(r));assert.ok(r.ok);}};
 await start('crownwater');await phoneMove();await walkTrail('crownwater-reef-trail');
 await use('Talk to Cartographer Ria Lom','Publish the deep route and mark the nursery for quiet observation');
 await use('Talk to Cartographer Ria Lom',tally.start);
 p.ok(await p.evaluate(phone=>VB.G.flags.elyndra.step===0&&VB.G.flags.elyndra.secondTally.step===1&&VB.G.flags.elyndra.secondTally.origin===(phone?'sealed':'local'),phone),'local activity opens without charter or Convergence requirement');
 await walkTrail('pelagic-lagoon-descent');await boardwalk([371,367,363,359,355,350]);
 await use('Record the lagoon depth',tally.badReading);
 p.ok(await p.evaluate(()=>VB.G.flags.elyndra.secondTally.step===1),'false reading inference rejected');await closeCurrent();
 await use('Record the lagoon depth',phone?tally.reading.uncertain:tally.reading.correction);
 p.ok(await p.evaluate(()=>VB.G.flags.elyndra.secondTally.step===2),'independent physical first observation entered');
 await stats('lagoon');await boardwalk([355,359,363,367,371]);
 await reverseTrail('pelagic-lagoon-descent');await reverseTrail('crownwater-reef-trail');await arrive([-15,10]);
 await use('Take a public ferry','Shattered Coast — 30 cr');await p.settleScene();
 p.ok(await p.evaluate(()=>VB.G.last==='shattered-coast'&&VB.G.flags.elyndra.secondTally.step===2),'actual public ferry retained the investigation');
 await walkTrail('shattered-east-trail');await use('Talk to Surveyor Ivo Sel',tally.badWitness);
 p.ok(await p.evaluate(()=>VB.G.flags.elyndra.secondTally.step===2),'false ownership inference rejected');await closeCurrent();
 await use('Talk to Surveyor Ivo Sel',phone?tally.witness.restricted:tally.witness.duplicate);await stats('east-watch');
 await reverseTrail('shattered-east-trail');await arrive([655,-430]);
 await use('Take a public ferry','Crownwater — 30 cr');await p.settleScene();
 p.ok(await p.evaluate(()=>VB.G.last==='crownwater'&&VB.G.flags.elyndra.secondTally.step===3),'return ferry retained both physical evidence accounts');
 await walkTrail('crownwater-reef-trail');
 for(const q of [[367,207],[356,213],[356,226],[347,226]])await arrive(q);
 const funds=await p.evaluate(()=>VB.G.credits),ending=phone?'protect':'publish';
 await use('Talk to Assembly Keeper Nera Sen',tally.ending[ending]);await stats('assembly');
 const out=await p.evaluate(()=>({f:VB.G.flags.elyndra,rel:VB.G.flags.rel,cv:JSON.stringify(VB.G.flags.convergence),credits:VB.G.credits,journal:VB.G.journal,saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))}));
 p.ok(out.f.secondTally.ending===ending&&out.f.step===0&&out.cv===cvBefore&&out.credits===funds+180,'real policy, payment and independent local/galactic state');
 p.ok(out.rel['elyndra-nera-sen'].seen['second-tally']===1&&out.journal.codex.includes(tally.codex[ending]),'earned contact memory and distinct codex');
 p.ok(out.saved.some(s=>s.flags?.elyndra?.secondTally?.ending===ending),'actual saved policy survives format-2 serialization');
 await use('Talk to Assembly Keeper Nera Sen','Leave');p.ok(await p.evaluate(funds=>VB.G.credits===funds+180,funds),'no second payment on revisit');
 p.ok(p.errs.length===0&&shader.length===0,'zero page or shader errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
