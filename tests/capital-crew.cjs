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
  let [browser,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[init]});
  const use=e=>phone?e.tap():e.click();
  const snapshot=()=>p.evaluate(async()=>{
    const {deck}=await import('/js/capital-frame.js'),{active}=await import('/js/crowd.js');
    const q=deck.berth.pl.people.find(q=>q.capitalDuty.role==='navigator');
    return {person:{hp:q.hp,hurt:q.hurt,down:q.down,name:q.name,x:q.x,z:q.z}, active:active?.id,crew:deck.berth.pl.people.length,heat:VB.G.heat,credits:VB.G.credits,focus:VB.P.focus,energy:VB.P.energy,charges:VB.P.charges,errors:0};
  });
  const measure=async(label)=>{
    const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heap:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
    const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heap:260}:{draws:225,ktris:1460,geometries:540,textures:100,heap:245};
    assert.ok(Object.keys(limits).every(k=>m[k]!=null&&m[k]<=limits[k]),label+' existing resource ceiling '+JSON.stringify(m));console.log(label,m);return m;
  };
  async function action(key,act,hold=.1){
    if(!phone){await p.keyboard.down(key);const m=await p.evaluate(async hold=>{const {bolts}=await import('/js/fx.js');const prior=new Set(bolts.filter(b=>b.own===VB.P));let peak=VB.P.energy,shot=false;for(let i=0;i<Math.round(hold*60);i++){VB.step(1/60);peak=Math.max(peak,VB.P.energy);shot ||= bolts.some(b=>b.own===VB.P&&!prior.has(b));}return {peak,shot};},hold);await p.keyboard.up(key);await p.sim(.1);return m;}
    const el=()=>p.locator(`[data-act="${act}"]:visible`);if(!await el().count())await p.locator('.touch-more').tap();
    assert.ok(await el().count(),`visible touch ${act}`);
    const m=await el().evaluate(async(el,hold)=>{const {bolts}=await import('/js/fx.js'),r=el.getBoundingClientRect(),t=new Touch({identifier:8,target:el,clientX:r.x+r.width/2,clientY:r.y+r.height/2});const prior=new Set(bolts.filter(b=>b.own===VB.P));let peak=VB.P.energy,shot=false;el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[t],changedTouches:[t]}));for(let i=0;i<Math.round(hold*60);i++){VB.step(1/60);peak=Math.max(peak,VB.P.energy);shot ||= bolts.some(b=>b.own===VB.P&&!prior.has(b));}el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],changedTouches:[t]}));return {peak,shot};},hold);
    await p.sim(.1);return m;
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
    const performance = await p.evaluate(async () => {
      const { deck } = await import('/js/capital-frame.js');
      const q = deck.berth.pl.people.find(p => p.capitalDuty.role === 'navigator');
      return q.perf?.track.clip;
    });
    assert.equal(performance, 'civicTalk', 'the nearby navigator gestures during the real dialogue');
    if (process.argv.includes('record')) await p.shot('capital-crew-animation-' + (phone ? 'phone' : 'desktop'));
    // The ordinary modal suppresses early accidental input for 180 real ms.
    // Simulated frame time does not advance that guard, so await the dwell
    // before one Leave input and verify the game genuinely returns to play.
    await p.getByRole('button',{name:'Leave',exact:true}).waitFor({state:'visible'});
    await p.waitForTimeout(250);
    await use(p.getByRole('button',{name:'Leave',exact:true}));
    await p.waitForFunction(()=>!VB.ui.isOpen(),null,{polling:50,timeout:5000});await p.sim(.3);
    assert.ok(await locate(2.1));await p.sim(.3);
    await p.evaluate(()=>{VB.P.focus=VB.P.focusMax;}); // earned Hush checkpoint restored at full focus
    if(phone){for(let i=0;i<4&&await p.evaluate(()=>VB.P.weapon!==0);i++)await action('KeyQ','missile');}else await action('Digit1','missile');
    await p.sim(.35);assert.equal(await p.evaluate(()=>VB.P.weapon),0);
    const before=await snapshot();
    const gun=await action('ControlLeft','fire',1.1);assert.ok(gun.shot&&gun.peak>before.energy,'ordinary firearm emits real projectile and heat '+JSON.stringify(gun));await p.sim(.3);
    await action('KeyG','charge',.15);await p.sim(2);
    const charge=await snapshot();assert.ok(charge.charges<before.charges,'ordinary desktop or touch grenade consumes charge');
    await action('KeyF','push',.12);await p.sim(.2);
    const hush=await snapshot();assert.ok(hush.focus<charge.focus,'ordinary Hush consumes focus '+JSON.stringify({before:charge.focus,after:hush.focus}));
    if(phone){for(let i=0;i<4&&await p.evaluate(()=>VB.P.weapon!==3);i++)await action('KeyQ','missile');}else await action('Digit4','missile');
    assert.equal(await p.evaluate(()=>VB.P.weapon),3,'blade equipped');await p.sim(.3);await action('ControlLeft','fire',.1);await p.sim(.4);
    const patrol=await p.evaluate(async()=>{const {deck}=await import('/js/capital-frame.js'),crowd=await import('/js/crowd.js');
      // Select a real active duty route clear of the player: a crew member is
      // supposed to yield to the player's body, not force through it to pass a test.
      const pl=deck.berth.pl,clear=q=>q.capitalDuty.route?.every(point=>Math.hypot(point[0]-VB.P.pos.x,point[2]-VB.P.pos.z)>7);
      const q=pl.people.find(p=>clear(p)&&!p.in&&!(p.talk>0));if(!q)return {noClearRoute:true,active:crowd.active?.id,mode:VB.G.mode};
      const before={x:q.x,z:q.z,wait:q.capitalDuty.wait,next:q.capitalDuty.next,active:crowd.active?.id,time:VB.G.time};let moved=0,maxScare=0,maxHurt=0;
      // Cumulative actual movement cannot cancel out if the patrol reverses.
      crowd.scare(VB.P.pos);for(let i=0;i<180;i++){const x=q.x,z=q.z;VB.step(1/60);moved+=Math.hypot(q.x-x,q.z-z);maxScare=Math.max(maxScare,q.scare);maxHurt=Math.max(maxHurt,q.hurt);}
      return {moved,scare:maxScare,hp:q.hp,hurt:maxHurt,before,after:{x:q.x,z:q.z,wait:q.capitalDuty.wait,next:q.capitalDuty.next,active:crowd.active?.id,time:VB.G.time},mode:VB.G.mode,dist:Math.hypot(q.x-VB.P.pos.x,q.z-VB.P.pos.z)};
    });assert.ok(patrol.before?.active==='owned-capital-berth'&&patrol.after?.active==='owned-capital-berth'&&patrol.mode==='foot'&&patrol.dist>3&&patrol.moved>.05&&patrol.scare===0&&patrol.hp===30&&patrol.hurt===0,'clear active patrol continues during ambient gunfire scare '+JSON.stringify(patrol));
    const after=await snapshot();assert.deepEqual(after.person,before.person,'crew health, station and state unchanged through firearm, explosive, Hush and blade');assert.equal(after.heat,before.heat);assert.equal(after.credits,before.credits);
    await measure('crew bridge after combat');await p.shot('capital-crew-'+hull+'-'+(phone?'phone':'desktop'));
    // Negative control: the existing native hostile troop receives damage;
    // the crew marker is not applied to boarding actors.
    const hostile=await p.evaluate(async()=>{const {spawnTroops,removeEnts}=await import('/js/combat.js');const {protectedCrew}=await import('/js/capital-crew.js');const e=spawnTroops('trooper','pirate',[VB.P.body.p.clone().add({x:0,y:0,z:-1})],{alert:true})[0];const hp=e.hull;e.hit(15,VB.P);const result={unprotected:!protectedCrew(e),damaged:e.hull<hp};removeEnts([e]);return result;});assert.deepEqual(hostile,{unprotected:true,damaged:true});
    // Persist and rebuild the actual mounted berth; deterministic ordinary complement.
    const slot=await p.evaluate(()=>{VB.G.api.save();return localStorage.getItem('veyra-burning-2-slot1');});assert.ok(slot,'actual game save slot exists');
    const persisted=JSON.parse(slot);assert.equal(persisted.flags.capitalFleet.active,hull);assert.equal(persisted.last,'owned-capital-berth');
    // Reopen a fresh Chromium page with the exact saved slot bytes. The cloud
    // software browser's same-page reload stalled at boot; transfer only the
    // actual persisted slot to a fresh origin, then use ordinary Continue.
    assert.equal(p.errs.length,0);await browser.close();
    const restore=new Function(`localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));localStorage.setItem('veyra-burning-2-slot1',${JSON.stringify(slot)});`);
    [browser,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[restore]});
    await use(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();
    assert.equal((await snapshot()).crew,initial.crew);assert.equal((await snapshot()).person.name,initial.person.name);await measure('crew rebuilt after Continue');
    assert.equal(p.errs.length,0);console.log('PASS crew browser',hull,phone?'touch':'desktop',JSON.stringify({initial,before,after,hostile,patrol}));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
