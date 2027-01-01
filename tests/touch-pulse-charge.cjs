// Normal touch-only pulse-charge control. Existing earned-Hush checkpoint
// shows the complete secondary-control layout; real touch events use charge.
const assert=require('node:assert/strict');
const {open}=require('./lib.cjs');
(async()=>{
  const init=()=>{localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'halden',lastZone:'city',ship:'kestrel',owned:['kestrel'],flags:{orbit:1,flown:1,hush:1,blade:1}}));};
  const [b,p]=await open({w:844,h:390,touch:true,tap:true,freePointer:true,init:[init]});
  const more=p.getByRole('button',{name:'More touch controls'}),pulse=p.locator('[data-act="charge"]');
  try{
    await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.settleScene();
    assert.equal(await p.evaluate(()=>VB.G.mode),'foot');assert.equal(await pulse.count(),1);assert.ok(!await pulse.isVisible());
    await more.tap();assert.ok(await pulse.isVisible());
    for(const [w,h] of [[320,568],[568,320],[390,844],[844,390],[430,932],[932,430]]){
      await p.setViewportSize({width:w,height:h});await p.sim(.15);
      const layout=await pulse.evaluate(el=>{const q=el.getBoundingClientRect(), visible=e=>e!==el&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';const hit=[...document.querySelectorAll('#touch button')].filter(visible).filter(e=>{const r=e.getBoundingClientRect();return q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top;}).map(e=>e.dataset.act||e.textContent);return {inside:q.left>=0&&q.top>=0&&q.right<=innerWidth&&q.bottom<=innerHeight,wide:q.width>=44&&q.height>=44,hit,center:document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)?.closest('button')===el};});
      assert.deepEqual(layout,{inside:true,wide:true,hit:[],center:true},`${w}x${h} actual pointer layout ${JSON.stringify(layout)}`);
    }
    await p.setViewportSize({width:844,height:390});await p.sim(.15);
    const sample=()=>p.evaluate(async()=>{const {bolts}=await import('/js/fx.js');return {charges:VB.P.charges,pulses:bolts.filter(q=>q.own===VB.P&&q.boom===6).length};});
    const before=await sample();assert.ok(before.charges>0);assert.match(await pulse.getAttribute('aria-label'),new RegExp(`${before.charges} available`));
    const press=()=>pulse.evaluate(el=>{const r=el.getBoundingClientRect(),t=new Touch({identifier:64,target:el,clientX:r.x+r.width/2,clientY:r.y+r.height/2});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[t],changedTouches:[t]}));for(let i=0;i<30;i++)VB.step(1/60);el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],changedTouches:[t]}));VB.step(1/60);});
    await press();const one=await sample();assert.equal(one.charges,before.charges-1);assert.equal(one.pulses,before.pulses+1,'native pooled pulse allocation');assert.match(await pulse.getAttribute('aria-label'),new RegExp(`${one.charges} available`));
    for(let i=0;i<one.charges;i++)await press();const exhausted=await sample();assert.equal(exhausted.charges,0);assert.match(await pulse.getAttribute('class'),/dim/);await press();assert.deepEqual(await sample(),exhausted,'exhausted pulse never creates another charge/projectile');
    await p.shot('touch-pulse-charge');
    await more.tap();assert.ok(!await pulse.isVisible());
    await p.evaluate(()=>VB.enter(VB.G.vehicles.find(v=>v.owned)));await p.sim(.2);assert.equal(await p.evaluate(()=>VB.G.mode),'fly');await more.tap();assert.ok(!await pulse.isVisible(),'ground charge never overlaps flight controls');assert.equal(p.errs.length,0);
    console.log('PASS six touch viewport layouts, existing Pulse Charge action, count, held gesture, depleted rejection and flight hiding');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
