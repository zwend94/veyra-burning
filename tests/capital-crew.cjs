// Actual desktop/touch interactions on a loaded private berth. The checkpoint
// stages owned ship and earned Hush equipment only, not damage/dialogue outcomes.
const assert=require('node:assert/strict');
const {open}=require('./lib.cjs');
const phone=process.argv.includes('phone'), hull=phone?'eternity':'sentinel';
(async()=>{
  const init=new Function(`if(!localStorage.getItem('veyra-burning-2-slot1')){
    localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
    localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'owned-capital-berth',lastZone:'kharuun-orbit',ship:'kestrel',owned:['kestrel'],flags:{orbit:1,flown:1,hush:1,blade:1,capitalFleet:{owned:{${hull}:{owned:true}},active:'${hull}',zone:'kharuun-orbit'}}}));
  }`);
  const [browser,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[init]});
  const use=e=>phone?e.tap():e.click();
  const snapshot=()=>p.evaluate(async()=>{
    const {deck}=await import('/js/capital-frame.js'),{active}=await import('/js/crowd.js');
    const q=deck.berth.pl.people.find(q=>q.capitalDuty.role==='navigator');
    return {person:{hp:q.hp,hurt:q.hurt,down:q.down,name:q.name,x:q.x,z:q.z}, active:active?.id,crew:deck.berth.pl.people.length,heat:VB.G.heat,credits:VB.G.credits,focus:VB.P.focus,energy:VB.P.energy,charges:VB.P.charges,errors:0};
  });
  async function action(key,act,hold=.1){
    if(!phone){await p.keyboard.down(key);await p.sim(hold);await p.keyboard.up(key);await p.sim(.1);return;}
    let el=p.locator(`[data-act="${act}"]:visible`);if(!await el.count())await p.locator('.touch-more').tap();
    assert.ok(await el.count(),`visible touch ${act}`);
    await el.evaluate((el,hold)=>{const r=el.getBoundingClientRect(),t=new Touch({identifier:8,target:el,clientX:r.x+r.width/2,clientY:r.y+r.height/2});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[t],changedTouches:[t]}));for(let i=0;i<Math.round(hold*60);i++)VB.step(1/60);el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],changedTouches:[t]}));},hold);
    await p.sim(.1);
  }
  try{
    await use(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();
    const locate=async dist=>p.evaluate(async dist=>{
      const {deck}=await import('/js/capital-frame.js'),{solid}=await import('/js/world.js');
      const q=deck.berth.pl.people.find(p=>p.capitalDuty.role==='navigator');
      const points=Object.values(deck.berth.pl.spots).filter(v=>v.y===q.y);
      for(let i=0;i<24;i++){const a=i*Math.PI/12,x=q.x+Math.sin(a)*dist,z=q.z+Math.cos(a)*dist;
        if(solid(x,q.y+1,z,.45,.8).length||points.some(v=>Math.hypot(v.x-x,v.z-z)<3.15))continue;
        VB.G.api.placeAtPoint(x,q.y,z);VB.P.camYaw=Math.atan2(x-q.x,z-q.z);VB.P.yaw=VB.P.camYaw+Math.PI;VB.P.camPitch=0;
        return true;
      }return false;
    },dist);
    assert.ok(await locate(1.9),'clear crew conversation approach');await p.sim(.4);
    const initial=await snapshot();assert.equal(initial.active,'owned-capital-berth');
    assert.match(await p.locator('.msgs .prompt').textContent(),new RegExp('Talk to '+initial.person.name));
    if(phone)await p.locator('#touch [data-act=act]').tap();else await p.keyboard.press('KeyE');await p.sim(.2);
    assert.match(await p.locator('.talk').textContent(),/Navigation officer|passage chart/);
    await use(p.getByRole('button',{name:'Done',exact:true}));await p.sim(.3);
    assert.ok(await locate(2.1));await p.sim(.3);
    const before=await snapshot();
    await action('ControlLeft','fire',.85);
    const gun=await snapshot();assert.ok(gun.energy>before.energy,'ordinary firearm consumes heat');await p.sim(.3);
    await action('KeyG','charge',.15);await p.sim(2);
    const charge=await snapshot();assert.ok(charge.charges<before.charges,'ordinary grenade consumes charge');
    await action('KeyF','push',.12);await p.sim(.2);
    const hush=await snapshot();assert.ok(hush.focus<charge.focus,'ordinary Hush consumes focus');
    if(phone){for(let i=0;i<4&&await p.evaluate(()=>VB.P.weapon!==3);i++)await action('KeyQ','missile');}else await action('Digit4','missile');
    assert.equal(await p.evaluate(()=>VB.P.weapon),3,'blade equipped');await p.sim(.3);await action('ControlLeft','fire',.1);await p.sim(.4);
    const after=await snapshot();assert.deepEqual(after.person,before.person,'crew health, station and state unchanged through firearm, explosive, Hush and blade');assert.equal(after.heat,before.heat);assert.equal(after.credits,before.credits);
    await p.shot('capital-crew-'+hull+'-'+(phone?'phone':'desktop'));
    // Negative control: the existing native hostile troop receives damage;
    // the crew marker is not applied to boarding actors.
    const hostile=await p.evaluate(async()=>{const {spawnTroops,removeEnts}=await import('/js/combat.js');const {protectedCrew}=await import('/js/capital-crew.js');const e=spawnTroops('trooper','pirate',[VB.P.body.p.clone().add({x:0,y:0,z:-1})],{alert:true})[0];const hp=e.hull;e.hit(15,VB.P);const result={unprotected:!protectedCrew(e),damaged:e.hull<hp};removeEnts([e]);return result;});assert.deepEqual(hostile,{unprotected:true,damaged:true});
    // Persist and rebuild the actual mounted berth; deterministic ordinary complement.
    await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000});await use(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();
    assert.equal((await snapshot()).crew,initial.crew);assert.equal((await snapshot()).person.name,initial.person.name);
    assert.equal(p.errs.length,0);console.log('PASS crew browser',hull,phone?'touch':'desktop',JSON.stringify({initial,before,after,hostile}));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
