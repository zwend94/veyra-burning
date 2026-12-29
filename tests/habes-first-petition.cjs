// Focused ordinary player acceptance for the post-renewal petition.
// Registered regional landing/recovery fixtures isolate each new interaction;
// all approaches and dialogue inputs are ordinary. This is not a full flight replay.
const assert=require('node:assert/strict'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms),shader=[];
 p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 const {spots,petition}=await p.evaluate(async()=>({spots:(await import('/js/habes-court.js')).COURT_SPOTS,petition:(await import('/js/habes-petition.js')).PETITION}));
 await p.evaluate(phone=>{
  VB.G.flags.habes={step:7,evidence:15,choice:'audit'};
  VB.G.flags.habesCourt={step:8,seen:31,marriage:phone?'letters':'refuse',pilots:phone?'role':'seat',order:phone?'quiet':'publish'};
  if(phone)VB.G.flags.convergence={v:1,heard:true,done:['cv_arrivals','cv_kharuun','cv_habes'],picks:{habes:'plain'}};
  VB.G.credits=5000;
 },phone);
 const cvBefore=await p.evaluate(()=>JSON.stringify(VB.G.flags.convergence)),courtBefore=await p.evaluate(()=>JSON.stringify(VB.G.flags.habesCourt));
 const start=async id=>{await p.evaluate(id=>VB.spawnAt(id,'habes'),id);await p.settleScene();};
 const walk=goal=>p.evaluate(async goal=>{
  const {height}=await import('/js/habes-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
  const begin=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>height(x,z)>-1&&solid(x,height(x,z)+1,z,.55,.75).length===0;
  const route=boundedGroundPath(begin,goal,{clear,center:[(begin[0]+goal[0])/2,(begin[1]+goal[1])/2],step:2,extent:Math.max(100,Math.abs(begin[0]-goal[0])/2+55,Math.abs(begin[1]-goal[1])/2+55)});if(!route)return{ok:false,begin,goal};
  let leg=1,frames=0;try{while(leg<route.length&&frames++<8500){const [x,z]=route[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);if(d<.78){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}
  finally{B.key('KeyW',false);B.sim(.1);}
  return{ok:leg===route.length,leg,n:route.length,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 const arrive=async key=>{const r=await walk(spots[key]);p.ok(r.ok,'ordinary native walk '+key+' '+JSON.stringify(r));assert.ok(r.ok);};
 const tap=async el=>{await el.waitFor({timeout:8000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const use=async(label,option)=>{p.ok(await p.evaluate(label=>B.prompt().includes(label),label),'ordinary '+label);if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));await tap(p.locator('.talk .opts button').filter({hasText:option}));};
 const stats=async n=>{await p.shot('first-petition-'+tag+'-'+n);const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const l=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(l).every(k=>m[k]!=null&&m[k]<=l[k]),'unchanged strict '+n+' '+JSON.stringify(m));};
 if(phone){await start('tessivar-quay');const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'ordinary touch joystick moves at registered landing');}
 else await start('tessivar-quay');
 await arrive('odile');await use('Talk to Harbour master Odile Varre',petition.start);
 p.ok(await p.evaluate(phone=>VB.G.flags.habesCourt.petition.step===1&&VB.G.flags.habesCourt.petition.origin===(phone?'plain':'local'),phone),'petition opens on local court record with optional galactic context');
 // Witnesses may be heard in either order. Desktop hears Wenna first,
 // mobile hears Tarn first, proving both independent orders.
 if(phone){await arrive('tarn');await use('Talk to Tarn Tessivar',petition.transit.shifts);}
 await start('aulren-terrace');await arrive('wenna');await use('Talk to Wenna Aulren',phone?petition.water.reserve:petition.water.capacity);await stats('reservoir');
 if(!phone){await start('tessivar-quay');await arrive('tarn');await use('Talk to Tarn Tessivar',petition.transit.passengers);}
 p.ok(await p.evaluate(()=>VB.G.flags.habesCourt.petition.step===2),'both independent accounts recorded in chosen order');
 await start('glassmere');await arrive('council');const ruling=phone?'rota':'waitlist',credits=await p.evaluate(()=>VB.G.credits);
 await use('Convene the renewal council',petition.ruling[ruling]);await stats('council');
 p.ok(await p.evaluate(credits=>VB.G.flags.habesCourt.petition.step===3&&VB.G.credits===credits,credits),'public ruling precedes actual harbour verification; no premature reward');
 await start('tessivar-quay');await arrive('odile');await use('Talk to Harbour master Odile Varre',petition.verify);await stats('harbour');
 const out=await p.evaluate(()=>{const {petition,...court}=VB.G.flags.habesCourt;return{petition,court:JSON.stringify(court),cv:JSON.stringify(VB.G.flags.convergence),credits:VB.G.credits,rel:VB.G.flags.rel,journal:VB.G.journal,saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))};});
 p.ok(out.petition.step===4&&out.petition.ruling===ruling&&out.court===courtBefore&&out.cv===cvBefore&&out.credits===credits+150,'enacted outcome and exact prior court/galactic state preserved');
 p.ok(out.rel['habes-odile'].seen['first-petition-filed']===1&&out.journal.codex.includes(petition.codex[ruling]),'earned relationship and distinct codex');
 p.ok(out.saved.some(s=>s.flags?.habesCourt?.petition?.ruling===ruling),'actual format-2 save contains enacted register');
 await use('Talk to Harbour master Odile Varre','Leave');p.ok(await p.evaluate(credits=>VB.G.credits===credits+150,credits),'revisit pays nothing again');
 p.ok(p.errs.length===0&&shader.length===0,'zero page or shader errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
