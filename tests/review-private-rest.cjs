// Review only: valid owned-Sentinel Format-2 recovery. Ordinary walk/action;
// controlled injured vitals and replacement flags test the real delayed fade,
// not combat or a natural second-slot menu journey.
const assert=require('node:assert/strict'),path=require('node:path');
const phone=process.argv.includes('phone'),baseline=process.argv.includes('baseline'),tag=(baseline?'baseline-':'candidate-')+(phone?'phone':'desktop'),violations=[];
const {open}=require('./lib.cjs');
(async()=>{
 const [b,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone});
 try{
  const wait=(n=250)=>p.waitForTimeout(n);
  const click=async loc=>{
    await loc.waitFor({state:'visible',timeout:8000});await loc.scrollIntoViewIfNeeded();await wait();
    const hit=await loc.evaluate(el=>{const q=el.getBoundingClientRect(),x=q.x+q.width/2,y=q.y+q.height/2;return !el.disabled&&el.contains(document.elementFromPoint(x,y))?{x,y}:null;});assert.ok(hit,'actual enabled visible input');
    if(phone)await p.touchscreen.tap(hit.x,hit.y);else await p.mouse.click(hit.x,hit.y);await p.sim(.1);
  };
  const boot=()=>p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  const addBot=async()=>{if(!await p.evaluate(()=>!!window.B)){await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});}};
  const cont=async()=>{await click(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForFunction(()=>VB.G.mode==='foot'&&VB.G.zone==='space'&&VB.G.api.dockedAt()==='owned-capital-berth'&&!VB.ui.isOpen(),null,{polling:50,timeout:30000});await p.settleScene();await addBot();};
  await p.evaluate(async()=>{const {stow}=await import('/js/saves.js');const save=stow({v:2,story:99,ship:'kestrel',last:'owned-capital-berth',lastZone:'space',owned:['kestrel'],flags:{flown:1,orbit:1,capitalFleet:{active:'sentinel',owned:{sentinel:{owned:true}}}},credits:50000,cargo:{ore:2}});localStorage.clear();localStorage.setItem('veyra-burning-2-slot1',JSON.stringify(save));});
  await p.reload({waitUntil:'commit'});await boot();await cont();
  const status=()=>p.evaluate(()=>({mode:VB.G.mode,zone:VB.G.zone,dock:VB.G.api.dockedAt(),last:VB.G.last,lastZone:VB.G.lastZone,credits:VB.G.credits,owned:VB.G.owned,ship:VB.G.ship,cargo:VB.G.cargo,fleet:VB.G.flags.capitalFleet,oneShip:VB.G.vehicles.filter(v=>v.owned).length,alive:VB.P.alive,savedAt:VB.G.savedAt??null,busy:VB.G.api.busy(),heat:VB.G.heat,fight:VB.G.fight,since:VB.P.since,vitals:[VB.P.hp,VB.P.focus,VB.P.charges],max:[VB.P.maxHp,VB.P.focusMax,VB.P.chargeMax??3],raw:localStorage.getItem('veyra-burning-2-slot1')}));
  const ledger=s=>Object.fromEntries(['zone','dock','last','lastZone','credits','owned','ship','cargo','fleet','oneShip','alive'].map(k=>[k,s[k]]));
  const origin=await status();assert.equal(origin.fleet.active,'sentinel');assert.equal(origin.credits,50000);assert.equal(origin.oneShip,1);console.log('declared valid owned berth checkpoint',JSON.stringify(ledger(origin)));
  if(phone){const q=await p.locator('#tl-stick').boundingBox(),x=q.x+q.width*.5,y=q.y+q.height*.55,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await p.sim(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
   const moved=await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2]),old);assert.ok(moved>.2,'trusted phone thumb movement');console.log('trusted joystick',moved);
  }
  const walkBunk=async()=>{
   const v=await p.evaluate(async()=>{
    const p=VB.G.places.find(q=>q.id==='owned-capital-berth'),c=p.cap.pos,initial=VB.P.pos.toArray(),h=VB.G.handles.find(h=>h.label==='Rest in your bunk'&&h.zone===VB.G.zone);
    if(!h)return {ok:false,why:'real bunk absent'};
    const spot=p.spots.briefCapitalBunk.clone().sub(c);
    const steps=[[0,15],[0,-5],[0,-30],[0,-48],[0,-65],[-9.2,-65],[-10,-67],[spot.x+2,spot.z]].map(([x,z])=>[c.x+x,c.z+z]);
    let walked=0,frames=0;
    try{for(const [x,z] of steps){while(frames++<5000&&VB.P.alive&&VB.G.mode==='foot'&&!VB.ui.isOpen()){
      const dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,d=Math.hypot(dx,dz);if(d<.55)break;
      const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);B.key('KeyW',Math.abs(e)<.4);const before=VB.P.pos.toArray();VB.step(.05);walked+=Math.hypot(VB.P.pos.x-before[0],VB.P.pos.z-before[2]);if(frames%30===0)await new Promise(r=>setTimeout(r,0));
     }B.key('KeyW',false);VB.step(.05);if(frames>=5000||!VB.P.alive||VB.G.mode!=='foot'||VB.ui.isOpen())return{ok:false,why:'deck walk blocked',frames,walked,pos:VB.P.pos.toArray(),goal:[x,z],prompt:B.prompt()};}
     for(let i=0;i<12;i++){B.face(h.pos.x,h.pos.y+.4,h.pos.z,.65);VB.step(.05);}
    }finally{B.key('KeyW',false);}
    return {ok:B.prompt().includes(h.label)&&VB.G.api.dockedAt()===p.id,initial,pos:VB.P.pos.toArray(),prompt:B.prompt(),actualRange:VB.P.pos.distanceTo(p.spots.briefCapitalBunk),walked,frames,used:B.used,blocked:B.blocked};
   });
   console.log('ordinary axial deck and bunk approach',JSON.stringify(v));assert.ok(v.ok&&v.actualRange<=4&&v.walked>25,JSON.stringify(v));if(phone)assert.ok(v.used?.stick&&!Object.values(v.blocked||{}).some(Boolean));
  };
  const injury=async()=>p.evaluate(()=>{VB.P.hp=Math.max(1,Math.floor(VB.P.maxHp*.2));VB.P.focus=5;VB.P.charges=0;VB.P.chargeT=0;VB.P.since=12;return {hp:VB.P.hp,focus:VB.P.focus,charges:VB.P.charges};});
  const action=async()=>{if(phone)await click(p.locator('[data-act="act"]'));else{await p.keyboard.press('KeyE');await p.sim(.1);}};
  const fadeOn=()=>p.waitForFunction(()=>document.querySelector('.fade')?.classList.contains('on'),null,{polling:20,timeout:3000});
  const measure=async scene=>{await p.shot('private-rest-'+tag+'-'+scene);const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};console.log('unchanged native resource '+scene,JSON.stringify({m,limits}));for(const k of Object.keys(limits))if(m[k]==null||m[k]>limits[k])violations.push({scene,metric:k,actual:m[k],limit:limits[k]});};
  await walkBunk();await measure('actual-bunk');
  let before=await status();console.log('actual peaceful bunk eligibility',JSON.stringify({heat:before.heat,fight:before.fight,busy:before.busy,since:before.since}));assert.equal(before.busy,false);assert.ok(before.heat<=0 && before.fight<=0,'exact runtime peaceful predicate; fight timer becomes negative while no foes');
  console.log('controlled injured vitals',JSON.stringify(await injury()));
  if(!baseline){
  await action();await fadeOn();
  // Reproduce actual async fade while changing only the flags object. Current
  // fixtures do not use a manual callback or write the replacement to storage.
  const stale=await p.evaluate(()=>{const G=VB.G;window.restOrigin=G.flags;G.flags=structuredClone(G.flags);G.flags.restReviewOnly=true;return {vitals:[VB.P.hp,VB.P.focus,VB.P.charges],savedAt:G.savedAt??null,raw:localStorage.getItem('veyra-burning-2-slot1')};});
  await wait(850);const afterStale=await status();
  assert.deepEqual(afterStale.vitals,stale.vitals,'real old fade cannot refill replacement flags session');assert.equal(afterStale.savedAt,stale.savedAt,'no stale save timestamp');assert.equal(afterStale.raw,stale.raw,'no stale save bytes');
  console.log('actual fade replacement-slot guard',JSON.stringify({vitals:afterStale.vitals,savedAt:afterStale.savedAt,rawUnchanged:afterStale.raw===stale.raw}));
  // A true slot switch owns its own fade. This isolated fixture did not run
  // beginPrepared, so explicitly restore its seeded flags and clear the overlay.
  await p.evaluate(async()=>{VB.G.flags=window.restOrigin;delete window.restOrigin;await VB.ui.fade(false,0);});await wait(250);
  }
  await p.sim(.15);await injury();before=await status();assert.equal(before.busy,false);
  await action();await fadeOn();await p.waitForFunction(()=>VB.P.hp===VB.P.maxHp&&VB.P.focus===VB.P.focusMax&&VB.P.charges===(VB.P.chargeMax??3),null,{polling:50,timeout:5000});await wait(1400);
  const after=await status();assert.deepEqual(after.vitals,after.max);assert.deepEqual(ledger(after),ledger(origin));assert.notEqual(after.raw,before.raw,'actual save emitted');assert.ok(after.savedAt!=null);console.log('actual valid rest and save',JSON.stringify({before:before.vitals,after:after.vitals,save:[before.savedAt,after.savedAt],ledger:ledger(after)}));
  if(!baseline){await p.sim(.1);await action();await wait(750);const again=await status();assert.equal(again.savedAt,after.savedAt,'already-rested action cannot save again');assert.equal(again.raw,after.raw,'already-rested no duplicate save');assert.deepEqual(again.vitals,again.max);}
  await p.reload({waitUntil:'commit'});await boot();await cont();const restored=await status();assert.deepEqual(ledger(restored),ledger(after),'actual Continue retains the private berth, active hull and ordinary ship/cargo/credits');
  assert.equal(await p.evaluate(()=>!!VB.G.flags.restReviewOnly),false);await p.shot('private-rest-'+tag+'-continue');await walkBunk();await measure('continued-bunk');
  assert.deepEqual(p.errs,[]);console.log('actual Continue and ordinary bunk accessible',JSON.stringify({ledger:ledger(restored),vitals:restored.vitals,errors:p.errs}));
  console.log('strict original resource violations (no waiver)',JSON.stringify(violations));assert.deepEqual(violations,[],'strict original resource ceilings must pass');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
