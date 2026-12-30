// Review-only: valid post-sitting saved checkpoint plus declared regional starts.
// All local progress is earned by walking, real action and displayed options;
// the fixture does not claim ordinary inter-region flight or unseeded campaign.
const assert=require('node:assert/strict'),path=require('node:path');
const phone=process.argv.includes('phone'),device=phone?'phone':'desktop',policy=phone?'paired':'public';
const order=phone?['glass','redscar']:['redscar','glass'];
const {open}=require('./lib.cjs');
(async()=>{
 const [b,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone});
 try{
  const wait=(n=250)=>p.waitForTimeout(n);
  const visibleClick=async loc=>{
    await loc.waitFor({state:'visible',timeout:8000});await loc.scrollIntoViewIfNeeded();await wait();
    const hit=await loc.evaluate(el=>{const q=el.getBoundingClientRect(),x=q.x+q.width/2,y=q.y+q.height/2;return !el.disabled&&el.contains(document.elementFromPoint(x,y))?{x,y}:null;});
    assert.ok(hit,'actual visible enabled raw input target');
    if(phone)await p.touchscreen.tap(hit.x,hit.y);else await p.mouse.click(hit.x,hit.y);
    await p.sim(.2);await wait();
  };
  const boot=()=>p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  const bot=async()=>{
    if(!await p.evaluate(()=>!!window.B)){await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});}
  };
  const cont=async()=>{
    await visibleClick(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForFunction(()=>VB.G.mode==='foot'&&VB.G.zone==='kharuun'&&!VB.ui.isOpen(),null,{polling:50,timeout:30000});await p.settleScene();await bot();
  };
  const read=()=>p.evaluate(async()=>{
    const W=await import('/js/local-work.js'),R=await import('/js/rpg.js'),J=await import('/js/journal.js'),Rel=await import('/js/relations.js');
    return {carry:VB.G.flags.kharuun.sharedCarry??null,prior:Object.fromEntries(['step','choice','act2','act3','act4','act5'].map(k=>[k,VB.G.flags.kharuun[k]])),green:VB.G.flags.kharuun.green??null,credits:VB.G.credits,xp:R.rpgSave().xp,load:W.load(),tanks:{redscar:W.tank('redscar'),glass:W.tank('glass')},last:VB.G.last,lastZone:VB.G.lastZone,rel:Object.fromEntries(['redscar_witness','glass_clerk','kharuun-oren'].map(k=>[k,Rel.value(k)])),codex:J.journalSave().codex,log:J.journalSave().log,granted:VB.G.flags.granted?.['kharuun-shared-carry']??null,alive:VB.P.alive};
  });
  const settled={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7}};
  await p.evaluate(async settled=>{
    const {stow}=await import('/js/saves.js');const save=stow({v:2,story:1,ship:'kestrel',last:'redscar',lastZone:'kharuun',owned:['kestrel'],flags:{flown:1,kharuun:settled},credits:3000});
    localStorage.clear();localStorage.setItem('veyra-burning-2-slot1',JSON.stringify(save));
  },settled);
  await p.reload({waitUntil:'commit'});await boot();await cont();
  console.log('declared valid recovery start',JSON.stringify({last:(await read()).last,prior:settled,policy,order}));
  const initial=await read();assert.deepEqual(initial.prior,settled);assert.equal(initial.carry,null);assert.equal(initial.last,'redscar');
  if(phone){
   const box=await p.locator('#tl-stick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.55,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await p.sim(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
   const moved=await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2]),old);assert.ok(moved>.2,'trusted native thumb moves');console.log('trusted joystick',moved);
  }
  const region=async id=>{console.log('declared regional recovery fixture',id);await p.evaluate(async id=>await VB.spawnAt(id,'kharuun'),id);await p.settleScene();assert.equal(await p.evaluate(()=>VB.G.last),id);};
  const action=async()=>{if(phone)await visibleClick(p.locator('[data-act="act"]'));else{await p.keyboard.press('KeyE');await p.sim(.2);await wait();}};
  const choice=t=>p.locator('.talk .opts button').filter({hasText:t});
  let displayed=[];const remember=async()=>{const say=p.locator('.talk .say');if(await say.isVisible()){const t=await say.innerText();if(!displayed.includes(t))displayed.push(t);}};
  const reveal=async t=>{displayed=[];let loc=choice(t);for(let i=0;i<18&&!(await loc.isVisible());i++){await remember();const next=p.locator('.talk .next');if(await next.isVisible())await visibleClick(next);else await wait();}await loc.waitFor({state:'visible',timeout:8000});await remember();return loc;};
  const select=async t=>visibleClick(await reveal(t));
  const walk=async(kind,id,exterior=null)=>{const result=await p.evaluate(async([kind,id,exterior])=>{
    const {sites}=await import('/js/work-boards.js'),{height}=await import('/js/khland.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
    const handle=()=>kind==='talk'?VB.G.handles.find(h=>h.zone==='kharuun'&&h.label===id):sites.find(s=>s.kind===kind&&s.id===id&&s.zone==='kharuun')?.handle;
    let h=handle();if(!h)return {ok:false,why:'native handle missing',kind,id};
    const start=[VB.P.pos.x,VB.P.pos.z],cur=()=>[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>!solid(x,height(x,z)+1.1,z,.43,.75).length,near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    let frames=0,walked=0;
    const waypoint=async goal=>{let before=cur();const route=boundedGroundPath(before,goal,{clear,center:[(before[0]+goal[0])/2,(before[1]+goal[1])/2],step:2,extent:Math.max(80,Math.abs(before[0]-goal[0])/2+50,Math.abs(before[1]-goal[1])/2+50)});
      if(!route)return false;
      let leg=1;
      try{while(leg<route.length&&frames++<6500&&VB.P.alive&&VB.G.mode==='foot'&&!VB.ui.isOpen()){
       const [x,z]=route[leg],dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,d=Math.hypot(dx,dz);if(d<.45){leg++;continue;}
       const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);B.key('KeyW',Math.abs(e)<.4);let last=cur();VB.step(.05);walked+=near(last,cur());if(frames%30===0)await new Promise(r=>setTimeout(r,0));
      }}finally{B.key('KeyW',false);VB.step(.05);}
      return leg===route.length;
    };
    if(exterior&&near(cur(),exterior)>.6&&!await waypoint(exterior))return {ok:false,why:'exterior approach blocked',kind,id,start,at:cur(),frames};
    const goals=Array.from({length:16},(_,i)=>[h.pos.x+Math.sin(i*Math.PI/8)*1.65,h.pos.z+Math.cos(i*Math.PI/8)*1.65]).filter(q=>clear(...q)).sort((a,b)=>near(cur(),a)-near(cur(),b));
    // Surveyed existing shelters prefer the original usable centre aisle.
    if(exterior){const n=[h.pos.x,h.pos.z];if(clear(...n))goals.unshift(n);}
    for(const goal of goals.slice(0,6)){
     if(!await waypoint(goal))continue;
     h=handle();
     for(let i=0;i<15;i++){B.face(h.pos.x,h.pos.y+.6,h.pos.z,.65);VB.step(1/30);}
     if(B.prompt().includes(h.label))return {ok:true,kind,id,expected:h.label,prompt:B.prompt(),start,end:cur(),walked,frames,used:B.used,blocked:B.blocked};
    }
    return {ok:false,kind,id,expected:h.label,prompt:B.prompt(),start,end:cur(),walked,frames,used:B.used,blocked:B.blocked,mode:VB.G.mode,alive:VB.P.alive};
  },[kind,id,exterior]);console.log('ordinary local route',JSON.stringify(result));assert.ok(result.ok,JSON.stringify(result));assert.ok(result.walked>0);if(phone)assert.ok(result.used?.stick&&!Object.values(result.blocked||{}).some(Boolean));await action();};
  const opts=await p.evaluate(()=>import('/js/kh-shared-carry.js').then(m=>m.CARRY_OPTS));
  const labels={redscar:'Read the canyon wash notice',glass:'Inspect the salvage sorting register'},exteriors={redscar:[1159,-192],glass:[487,-387]};
  const metrics=async n=>{await p.shot('shared-carry-'+device+'-'+n);const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};console.log('ordinary scene resource '+n,JSON.stringify({m,limits}));assert.ok(Object.keys(limits).every(k=>m[k]!=null&&m[k]<=limits[k]),'unchanged standard limits '+n+' '+JSON.stringify(m));};
  await walk('talk','Talk to Route witness Ressa Darr');await select(opts.start);
  assert.equal((await read()).carry.step,1);
  await walk('talk',labels.redscar,exteriors.redscar);const low=await reveal(opts.redscar);assert.ok(await low.isDisabled(),'unfilled reserve not available');assert.equal((await read()).carry.seen,0);await select('Leave');
  await region('ashwater');await walk('pump','ashwater');const filled=await read();assert.ok(filled.load>=95,'ordinary pump fills water');console.log('actual fill',filled.load);
  let seen=0;
  for(const id of order){
   await region(id);await walk('tank',id);await p.waitForSelector('.sheeted');
   const before=await read();assert.ok(before.load>=40&&before.tanks[id]<45);
   await visibleClick(p.locator('.sheeted [data-k="pour-40"]'));
   const actual=await read(),receipt=await p.locator('.sheeted [role="status"]').innerText();
   const paid=Number(receipt.match(/40 litres in, (\d+) cr/)?.[1]);assert.ok(Number.isFinite(paid),receipt);
   assert.equal(actual.credits,before.credits+paid);assert.equal(actual.xp,before.xp+10);assert.ok(actual.tanks[id]>=45);console.log('actual water receipt',JSON.stringify({id,before:before.tanks[id],after:actual.tanks[id],carry:actual.load,paid,receipt}));
   await visibleClick(p.locator('.sheeted [data-k="close"]'));
   await walk('talk',labels[id],exteriors[id]);const c=await reveal(opts[id]);assert.ok(!await c.isDisabled());assert.ok(await choice('Browse the shared').isVisible(),'existing shared merchant remains visible');
   await metrics(id+'-observed');await visibleClick(c);
   seen|=id==='redscar'?1:2;assert.equal((await read()).carry.seen,seen);
   assert.equal((await read()).carry.step,seen===3?2:1);
   if(seen!==3){
     const partial=await read();await p.reload({waitUntil:'commit'});await boot();await cont();
     const restored=await read();assert.deepEqual(restored.carry,partial.carry);assert.equal(restored.credits,partial.credits);assert.equal(restored.xp,partial.xp);assert.equal(restored.last,id);assert.ok(restored.log.some(l=>l.text.includes('observed holding water')));
     console.log('actual partial Continue',JSON.stringify({carry:restored.carry,last:restored.last,credits:restored.credits,load:restored.load}));
   }
  }
  await region('highwater-court');await walk('talk','Talk to Civic Custodian Oren Vale');const option=await reveal(opts[policy]);assert.ok(await choice(opts[policy==='public'?'paired':'public']).isVisible());
  await metrics('court-choice');const before=await read();await visibleClick(option);
  const earned=await read();assert.deepEqual(earned.carry,{step:3,seen:3,choice:policy});assert.deepEqual(earned.prior,settled);assert.equal(earned.green,null);assert.equal(earned.credits,before.credits+80);assert.equal(earned.xp,before.xp+35);assert.equal(earned.granted,1);
  assert.ok(earned.codex.includes('kharuun-shared-carry-'+policy));assert.ok(!earned.codex.includes('kharuun-shared-carry-'+(policy==='public'?'paired':'public')));
  assert.deepEqual(earned.rel,policy==='public'?{redscar_witness:8,glass_clerk:7,'kharuun-oren':5}:{redscar_witness:5,glass_clerk:5,'kharuun-oren':9});
  assert.ok(earned.log.some(l=>policy==='public'?l.text.includes('public holding-status report'):l.text.includes('independent dated readiness')));
  console.log('actual court decision',JSON.stringify({policy,credits:[before.credits,earned.credits],xp:[before.xp,earned.xp],rel:earned.rel,carry:earned.carry}));
  await p.reload({waitUntil:'commit'});await boot();await cont();const restored=await read();
  for(const k of ['carry','prior','credits','xp','rel','codex','granted','last','lastZone','green'])assert.deepEqual(restored[k],earned[k],k+' persisted after actual Continue');
  assert.equal(restored.last,'highwater-court');await p.shot('shared-carry-'+device+'-continue');
  await walk('talk','Talk to Civic Custodian Oren Vale');await reveal('Leave');assert.equal(await choice(opts[policy]).count(),0,'no duplicate choice');
  assert.ok(policy==='public'?/public holding-status report/.test(displayed.join(' ')):/independent dated readiness/.test(displayed.join(' ')),displayed.join(' '));
  await select('Leave');const final=await read();assert.equal(final.credits,earned.credits);assert.equal(final.xp,earned.xp);assert.deepEqual(final.carry,earned.carry);assert.deepEqual(p.errs,[]);
  console.log('actual completed Continue and no duplicate',JSON.stringify({carry:final.carry,last:final.last,credits:final.credits,xp:final.xp,errors:p.errs}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
