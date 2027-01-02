// Flying with thumbs: the Speed slider sets and keeps the throttle, steering does not change it, Boost is separate, and nothing overlaps on phone or tablet.
const lib = require('./lib.cjs');
const SIZES = [['phone', 390, 844], ['phone-wide', 844, 390], ['tablet', 820, 1180], ['tablet-wide', 1180, 820]];
// Review-only diagnostic: ordinary UI/boarding, never set player/ship transforms.
async function ownershipReview(){
  const assert=require('node:assert/strict'),path=require('node:path');
  const [b,p]=await lib.open({w:844,h:390,touch:true,tap:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]});
  const button=name=>p.getByRole('button',{name,exact:true});
  const tap=async el=>{await el.waitFor({timeout:15000});await el.scrollIntoViewIfNeeded();await el.tap();await p.sim(.12);await p.waitForTimeout(220);};
  const action=act=>tap(p.locator('.tb[data-act="'+act+'"]'));
  const state=()=>p.evaluate(()=>{const {G}=VB, v=G.veh, x=document.getElementById('tl-stick'), y=document.getElementById('tl-thr');return {
    mode:G.mode,zone:G.zone,ui:VB.ui.isOpen(),frozen:G.frozen,stickOn:x.classList.contains('on'),leverOn:y.classList.contains('on'),
    tx:B.inp.tx,ty:B.inp.ty,thr:B.inp.thr,vehicleThr:v?.thr??null,pos:v?.pos.toArray()??null,q:v?.q.toArray()??null,
    vel:v?.vel.length()??null,prompt:B.prompt(),same:v===window.ownershipCraft
  };});
  const board=async()=>{
    const r=await p.evaluate(async()=>{const L=await PILOT;await L.board();return {mode:VB.G.mode,prompt:B.prompt(),owned:VB.G.veh?.owned};});
    assert.equal(r.mode,'fly',JSON.stringify(r));assert.equal(r.owned,true);await p.sim(.2);
  };
  try{
    // Use the ordinary existing historical Skip only to set up this isolated
    // flight diagnostic. Every vehicle transition below is actual input.
    await tap(button('Begin story'));await tap(button('Skip briefing'));
    await p.waitForFunction(()=>VB.G.mode==='fly'&&!VB.ui.isOpen(),null,{timeout:15000});await action('menu');
    await tap(button('Skip to Halden Terrace'));await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{timeout:15000});
    await p.settleScene();
    for(const f of ['bot.js','touchbot.js','pilot.js']){await p.addScriptTag({path:path.join(__dirname,f)});if(f==='bot.js')await p.waitForFunction(()=>window.B?.inp);}
    await board();
    await p.evaluate(()=>{window.ownershipCraft=VB.G.veh;});
    const first=await state();assert.ok(/Land/.test(first.prompt),JSON.stringify(first));
    await action('act');await p.sim(3);assert.equal((await state()).mode,'foot','ordinary Land exits owned craft');
    await board();assert.equal((await state()).same,true,'same owned craft reboarded');
    await p.evaluate(()=>{window.ownershipStarts=[];for(const id of ['tl-stick','tl-thr']){const el=document.getElementById(id);el.addEventListener('touchstart',e=>{for(const t of e.changedTouches){const top=document.elementFromPoint(t.clientX,t.clientY);ownershipStarts.push({control:id,id:t.identifier,x:t.clientX,y:t.clientY,reachable:!!top&&el.contains(top)});}},true);}});
    // Existing adapter holds both real drawn controls. Target is relative
    // to current real pose and does not mutate the vehicle or mission.
    const hold=async(throttle,offset)=>p.evaluate(([throttle,offset])=>{const v=VB.G.veh;B.flyTo(v.pos.clone().add(new VB.P.pos.constructor(...offset).applyQuaternion(v.q)),throttle);VB.step(.1);},[throttle,offset]);
    await hold(.45,[250,100,-500]);const held=await state();
    assert.ok(held.stickOn&&held.leverOn&&Math.abs(held.tx)+Math.abs(held.ty)>.05&&Math.abs(held.thr-.45)<.04,JSON.stringify(held));
    const originalIDs=await p.evaluate(()=>ownershipStarts.slice());
    assert.equal(originalIDs.length,2);assert.ok(originalIDs.every(x=>x.reachable),'actual drawn starts are reachable');
    await p.shot('touch-ownership-held');
    // Real Pause is a legitimate production releaseAll transition.
    await action('menu');let cancelled=await state();
    assert.ok(cancelled.ui&&cancelled.frozen&&!cancelled.stickOn&&!cancelled.leverOn&&cancelled.tx===0&&cancelled.ty===0&&cancelled.thr===null,JSON.stringify(cancelled));
    await tap(button('Resume'));const resumed=await state();assert.equal(resumed.mode,'fly');assert.equal(resumed.same,true);assert.equal(resumed.ui,false);
    // Hit-test the real drawn controls before asking the ordinary adapter
    // to re-acquire. The prior diagnostic proved the old 40%-width guess
    // hit the separate slider; visible ring/lever were all reachable.
    const geometry=await p.evaluate(()=>{
      const st=document.getElementById('tl-stick'),ring=st.querySelector('i'),th=document.getElementById('tl-thr');
      const r=st.getBoundingClientRect(),g=ring.getBoundingClientRect(),l=th.getBoundingClientRect();
      const box=b=>({left:b.left,top:b.top,right:b.right,bottom:b.bottom,width:b.width,height:b.height});
      const hit=(el,x,y)=>{const n=document.elementFromPoint(x,y);return {x,y,reachable:!!n&&el.contains(n),top:n?{tag:n.tagName,id:n.id||null,act:n.dataset?.act||null,class:n.className||null}:null};};
      const stick=[],lever=[];
      for(const a of [.25,.5,.75])for(const b of [.25,.5,.75])stick.push(hit(st,g.left+g.width*a,g.top+g.height*b));
      for(const u of [.15,.25,.5,.75,.85])lever.push({...hit(th,l.left+l.width/2,l.bottom-14-u*(l.height-28)),u});
      const oldPoint=hit(st,r.left+r.width*.4,r.bottom-95);
      const point=stick.find(p=>p.reachable&&hit(st,p.x-25,p.y-15).reachable);
      const target=lever.find(p=>p.u===.25&&p.reachable);
      return {stickRect:box(r),visibleRing:box(g),leverRect:box(l),stick,lever,oldPoint,point:point||null,target:target||null};
    });
    console.log('TOUCH REACHABILITY MAP',JSON.stringify(geometry));
    assert.ok(geometry.stick.every(x=>x.reachable)&&geometry.lever.every(x=>x.reachable)&&geometry.point&&geometry.target,'all sampled visible ring and lever points remain reachable');
    // Same adapter now sends new actual touchstart IDs, not stale moves.
    await hold(.8,[-250,80,-500]);await p.sim(.6);
    const fresh=await state(),freshIDs=await p.evaluate(()=>ownershipStarts.slice());
    const counts=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));
    const motion=await p.evaluate(before=>{const v=VB.G.veh;return {turn:v.q.angleTo(v.q.clone().fromArray(before.q)),movement:v.pos.distanceTo(v.pos.clone().fromArray(before.pos))};},resumed);
    await p.shot('touch-ownership-adapter-reacquired');
    const newIDs=freshIDs.slice(originalIDs.length);
    assert.equal(newIDs.length,2,'one actual new finger per drawn control');
    assert.ok(newIDs.every(x=>x.reachable)&&newIDs.every(x=>!originalIDs.some(y=>y.id===x.id)),'new reachable touchstart identities, not stale moves');
    assert.ok(fresh.stickOn&&fresh.leverOn&&Math.abs(fresh.tx)+Math.abs(fresh.ty)>.05&&Math.abs(fresh.thr-.8)<.03&&Math.abs(fresh.vehicleThr-.8)<.03&&motion.turn>.005&&motion.movement>.1,'ordinary adapter reacquires actual throttle and attitude');
    assert.ok(counts.used.reacquireStick>0&&counts.used.reacquireThrottle>0,'observed both real engine-owned releases and renewed controls');
    await p.evaluate(()=>B.releaseFlightTouch());
    const ended=await state();await p.shot('touch-ownership-adapter-released');
    const result={first,held,cancelled,resumed,geometry,originalIDs,newIDs,fresh,motion,counts,ended};
    require('node:fs').writeFileSync(path.join(__dirname,'shots','touch-ownership-review.json'),JSON.stringify(result));
    console.log('TOUCH OWNERSHIP ADAPTER REGRESSION',JSON.stringify(result));
    assert.ok(!ended.stickOn&&!ended.leverOn&&ended.tx===0&&ended.ty===0&&ended.thr===null&&Math.abs(ended.vehicleThr-.8)<.03,'actual new touch release returns controls to idle and retains set throttle');
    assert.equal(Object.values(counts.blocked).reduce((a,b)=>a+b,0),0,'no blocked drawn controls');
    assert.deepEqual(p.errs,[]);
    console.log('PASS actual touch Board/Land/reboard/Pause/Resume, new reachable adapter IDs, throttle/steering and release');
  }finally{await b.close();}
}
if(process.argv.includes('ownership-review'))ownershipReview().catch(e=>{console.error(e);process.exit(1);});
else lib.run(async p => {
  await p.evaluate(() => {
    window.T = { run: s => { for (let i = 0; i < s * 60; i++) VB.step(1 / 60); },
      send: (el, type, x, y, id = 1) => { const t = { identifier: id, clientX: x, clientY: y }, e = new Event(type, { bubbles: true, cancelable: true }); e.changedTouches = [t]; el.dispatchEvent(e); },
      lever: () => document.getElementById('tl-thr'), at: u => { const b = T.lever().getBoundingClientRect(); return [b.left + b.width / 2, b.bottom - 14 - u * (b.height - 28)]; },
      set: u => { T.send(T.lever(), 'touchstart', ...T.at(.5), 5); T.run(1 / 60); T.send(T.lever(), 'touchmove', ...T.at(u), 5); T.run(1 / 30); T.send(T.lever(), 'touchend', ...T.at(u), 5); T.run(1 / 60); },
      steer: (dx, dy, s) => { const st = document.getElementById('tl-stick'), b = st.getBoundingClientRect(), x = b.left + 80, y = b.bottom - 90; T.send(st, 'touchstart', x, y, 9); T.send(st, 'touchmove', x + dx, y + dy, 9); T.run(s); T.send(st, 'touchend', x + dx, y + dy, 9); } };
  });
  // The shared fixture pauses RAF and Skip changes gameplay mode before HUD paint.
  // Observe both sides of a normal step; keep the original visibility assertion.
  const modeSnapshot = () => p.evaluate(() => ({ game: VB.G.mode, hud: document.body.dataset.mode, slider: getComputedStyle(T.lever()).display }));
  const before = await modeSnapshot();
  await p.sim(.1);
  const settled = await modeSnapshot();
  console.log('foot transition ordinary step', JSON.stringify({ before, settled }));
  p.ok(settled.game === 'foot' && settled.hud === 'foot', 'foot game and HUD agree after ordinary step');
  const r = await p.evaluate(() => {
    const { G } = VB, o = { foot: getComputedStyle(T.lever()).display }; VB.enter(G.vehicles.find(v => v.owned)); T.run(.1); const v = G.veh, clear = () => { v.pos.set(400, 1500, 400); v.q.set(0, 0, 0, 1); v.hull = v.hullMax; };
    clear(); T.steer(20, 0, 3); o.auto = v.thr; clear(); T.set(.3); o.set = v.thr; T.run(2); o.kept = v.thr; const yaw = v.q.y; T.steer(30, 0, 2); o.steered = v.thr; o.turned = Math.abs(v.q.y - yaw);
    clear(); T.run(3); o.slow = v.vel.length(); T.set(1); clear(); T.run(4); o.fast = v.vel.length(); T.set(0); clear(); T.run(5); o.stop = v.vel.length();
    const b = document.querySelector('[data-act="boost"]'); v.boost = 1; b.dispatchEvent(new Event('touchstart')); T.run(1.5); o.boost = v.vel.length(); b.dispatchEvent(new Event('touchend')); T.run(4); o.after = v.vel.length(); o.thrAfter = v.thr;
    const f = document.querySelector('[data-act="fire"]'); clear(); T.run(1); v.q.set(0, 0, 0, 1); T.send(f, 'touchstart', 300, 300, 3); for (let i = 1; i < 20; i++) { T.send(f, 'touchmove', 300 + i * 5, 300, 3); T.run(1 / 60); } T.send(f, 'touchend', 400, 300, 3); o.fireAim = Math.abs(v.q.y); return o;
  });
  console.log(JSON.stringify(r)); p.ok(r.foot === 'none', 'no slider on foot'); p.ok(r.auto > .5, 'steering alone still gets a new pilot moving');
  p.ok(Math.abs(r.set - .3) < .03 && Math.abs(r.kept - .3) < .03 && Math.abs(r.steered - .3) < .03 && r.turned > .05, 'the throttle stays where it is put, through steering'); p.ok(r.fast > r.slow * 2 && r.stop < 3, 'slow, fast and stopped are three different speeds');
  p.ok(r.boost > 20 && r.after < 5 && r.thrAfter === 0, 'boost is a burst: the ship returns to the set speed'); p.ok(r.fireAim > .02, 'dragging the Fire thumb steers');
  const reset = await p.evaluate(() => {
    const st = document.getElementById('tl-stick'), lever = T.lever(), b = st.getBoundingClientRect(), x = b.left + 80, y = b.bottom - 90;
    T.send(st, 'touchstart', x, y, 91); T.send(st, 'touchmove', x + 20, y, 91);
    T.send(lever, 'touchstart', ...T.at(.7), 92); T.run(.1);
    const held = st.classList.contains('on') && lever.classList.contains('on');
    window.dispatchEvent(new Event('blur'));
    const released = !st.classList.contains('on') && !lever.classList.contains('on');
    T.send(st, 'touchstart', x, y, 93); T.send(st, 'touchmove', x + 20, y, 93);
    T.send(lever, 'touchstart', ...T.at(.4), 94); T.run(.1);
    T.send(st, 'touchend', x, y, 91); T.send(lever, 'touchcancel', ...T.at(.7), 92);
    const recovered = st.classList.contains('on') && lever.classList.contains('on') && Math.abs(VB.G.veh.thr - .4) < .03;
    T.send(st, 'touchend', x + 20, y, 93); T.send(lever, 'touchend', ...T.at(.4), 94); T.run(.1);
    return { held, released, recovered, ended: !st.classList.contains('on') && !lever.classList.contains('on') && Math.abs(VB.G.veh.thr - .4) < .03 };
  });
  p.ok(reset.held && reset.released && reset.recovered && reset.ended, `new touch ownership after blur and stale release, persistent set speed ${JSON.stringify(reset)}`);
  const boostReset = await p.evaluate(() => {
    const button = document.querySelector('[data-act="boost"]'), v = VB.G.veh;
    const b = button.getBoundingClientRect(), x = b.left + b.width/2, y = b.top + b.height/2;
    T.send(button, 'touchstart', x, y, 101); T.run(.1);
    window.dispatchEvent(new Event('blur')); T.run(.1);
    T.send(button, 'touchstart', x, y, 102);
    T.send(button, 'touchcancel', x, y, 101);
    const before = v.boost; T.run(.2); const after = v.boost;
    T.send(button, 'touchend', x, y, 102); T.run(.2);
    return { before, after, released: v.boost };
  });
  p.ok(boostReset.after < boostReset.before && boostReset.released > boostReset.after, 'fresh Boost remains active after stale cancellation, then releases ' + JSON.stringify(boostReset));
  for (const [name, width, height] of SIZES) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(150); await p.evaluate(() => { T.set(.6); T.run(.1); VB.draw(); }); await p.shot('touchfly-' + name);
    const bad = await p.evaluate(() => { const ring = document.querySelector('#tl-stick i'), l = [T.lever(), ring, ...document.querySelectorAll('.tb')].filter(e => getComputedStyle(e).display !== 'none' && e.offsetWidth).map(e => [e.id || e.dataset.act || 'stick', e.getBoundingClientRect(), e]), out = [];
      l.forEach(([n, a], i) => { if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) out.push(n + ' off screen'); for (const [m, b] of l.slice(i + 1)) if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6) out.push(n + ' over ' + m); }); return out; });
    p.ok(!bad.length, `${name}: controls fit and do not overlap ${bad.join(', ')}`);
  }
}, { touch: true }).catch(e => { console.log(e); process.exit(1); });
