// Actual menu, settings and touch controls; named flight rendering checkpoints are not travel acceptance.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const sizes = { desktop:[1280,800], phone:[390,844], 'phone-wide':[844,390], small:[320,568], 'small-wide':[568,320], large:[430,932], 'large-wide':[932,430] };
const device=process.argv[2]||'desktop', touch=device!=='desktop', [w,h]=sizes[device];
(async()=>{
  const [b,p]=await open({w,h,touch,tap:touch});
  const btn=name=>p.getByRole('button',{name,exact:true});
  const click=loc=>touch?loc.tap():loc.click();
  const show=async name=>p.shot('ux-'+device+'-'+name);
  try{
    assert.equal(await btn('New game').count(),0);
    assert.equal(await btn('Begin story').count(),1);
    await show('title');
    if(!touch){
      await click(btn('Settings')); await p.waitForTimeout(220);
      const aim=p.getByLabel('Keyboard aim binding');
      assert.equal(await aim.inputValue(),'KeyU');
      await aim.selectOption('KeyN');
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-set')).aimKey),'KeyN');
      await p.keyboard.press('Escape'); await p.waitForTimeout(220);
    }
    await click(btn('Begin story'));
    assert.equal(await p.evaluate(()=>VB.prologue.stage),'briefing'); await show('briefing');
    await p.skipStory(); await p.sim(.2);
    assert.equal(await p.evaluate(()=>VB.G.mode),'foot');
    if(touch){
      const mission=p.locator('.mt-g[data-mission="main"] .mt-head'); // the category header is the mission card's show/hide control
      assert.equal(await mission.getAttribute('aria-expanded'),'false');
      assert.ok(await mission.isVisible()); await click(mission);
      assert.equal(await mission.getAttribute('aria-expanded'),'true');
      await click(mission); assert.equal(await mission.getAttribute('aria-expanded'),'false'); // the category header collapses it again
      const more=p.getByRole('button',{name:'More touch controls'});
      assert.equal(await more.getAttribute('aria-expanded'),'false');
      await click(more); assert.equal(await more.getAttribute('aria-expanded'),'true');
      await click(more); assert.equal(await more.getAttribute('aria-expanded'),'false');
      const slots=p.locator('#touch .tb[data-weapon-slot]');assert.equal(await slots.count(),3);
      if(h>w){
        const geometry=await p.evaluate(()=>{
          const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,r:b.right,b:b.bottom,w:b.width,h:b.height};};
          const slots=[...document.querySelectorAll('#touch [data-weapon-slot]')],radar=rect(document.querySelector('#hud .radar'));
          const visible=e=>!e.hidden&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0;
          const others=[...document.querySelectorAll('#touch .tb:not([data-weapon-slot]),#hud .tl,#hud .heat,#hud .credits')].filter(visible);
          const overlap=(a,b)=>a.x<b.r-.5&&a.r>b.x+.5&&a.y<b.b-.5&&a.b>b.y+.5;
          return {radar,slots:slots.map(e=>{const q=rect(e),hit=document.elementFromPoint(q.x+q.w/2,q.y+q.h/2);return {...q,hit:hit===e||e.contains(hit),overlap:others.filter(o=>overlap(q,rect(o))).map(o=>o.dataset.act||o.className)};})};
        });
        assert.ok(geometry.slots.every(q=>q.w>=44&&q.h>=44&&q.x>=0&&q.b<=h&&q.hit&&!q.overlap.length),JSON.stringify(geometry));
        assert.ok(geometry.slots.every((q,j)=>q.r<=geometry.radar.x-4&&q.y>=geometry.radar.y&&q.b<=geometry.radar.b&&(!j||geometry.slots[j-1].r<q.x)),JSON.stringify(geometry));
        assert.ok(geometry.radar.x-geometry.slots[2].r<=8,'last weapon selector immediately beside radar');
        for(const slot of [2,3,1]){const b=p.locator('[data-weapon-slot="'+slot+'"]');await click(b);await p.sim(.15);await p.evaluate(()=>VB.draw());assert.equal(await p.evaluate(()=>VB.P.weapon),slot-1,'ordinary native touch selects weapon '+slot);assert.equal(await b.getAttribute('aria-pressed'),'true');}
        await show('portrait-weapon-slots');
      }else assert.equal(await slots.first().isVisible(),false,'landscape layout unchanged');
    }else{
      await p.keyboard.down('n'); await p.sim(.35);
      assert.ok(await p.evaluate(()=>VB.P.aim>.8),'held keyboard aim');
      await p.keyboard.up('n'); await p.sim(.35);
      assert.ok(await p.evaluate(()=>VB.P.aim<.2),'released keyboard aim');
      const boost=()=>p.evaluate(async()=> (await import('/js/input.js')).down('boost'));
      await p.keyboard.down('ShiftRight');assert.equal(await boost(),true,'right Shift is ordinary sprint/boost');
      await p.keyboard.down('ShiftLeft');await p.keyboard.up('ShiftRight');assert.equal(await boost(),true,'left Shift survives release of right');
      await p.keyboard.up('ShiftLeft');assert.equal(await boost(),false);
      await p.keyboard.down('ShiftLeft');await p.keyboard.down('ShiftRight');await p.keyboard.up('ShiftLeft');assert.equal(await boost(),true,'right Shift survives release of left');
      await p.keyboard.up('ShiftRight');assert.equal(await boost(),false);
      const speed=()=>p.evaluate(()=>Math.hypot(VB.P.body.v.x,VB.P.body.v.z));
      await p.keyboard.down('KeyW');await p.sim(.35);const walking=await speed();await p.keyboard.down('ShiftRight');await p.sim(.35);assert.ok((await speed())>walking+.5,'right Shift increases actual on-foot sprint speed');await p.keyboard.up('ShiftRight');await p.keyboard.up('KeyW');await p.sim(.25);
      await p.mouse.move(w/2,h/2);await p.sim(.1);
      await p.evaluate(()=>{window.wheelEvents=[];document.addEventListener('wheel',e=>wheelEvents.push({prevented:e.defaultPrevented,target:e.target.id}),{passive:true});});
      await p.mouse.wheel(0,-100);await p.waitForTimeout(60);await p.sim(.1);
      assert.equal(await p.evaluate(()=>wheelEvents.at(-1)?.prevented),false,'ordinary ground wheel not captured');
    }
    await show('ground');
    // Explicit presentation fixture with canonical announcement copy. The
    // opening's real chapter-assigned banner can still be active here; isolate
    // the routine-only scenario instead of mistaking that legitimate urgent
    // banner for the district arrival.
    if(touch){
      await p.evaluate(()=>{VB.ui.radio('','');VB.ui.banner('');});
    }
    await p.evaluate(async()=>{const {ADDRESS}=await import('/js/lines.js');VB.ui.radio(ADDRESS.who,ADDRESS.open);VB.ui.banner('Halden Terrace','District arrival');});
    if(touch){
      await p.evaluate(()=>{VB.ui.radio('Dominion patrol','Freighter Second Helping impounded at Halden. The informant has been paid.');});
      assert.equal(await p.locator('.radio.subtitle').isVisible(),false,'routine radio must not center');
      assert.equal(await p.locator('.banner.subtitle').isVisible(),false,'routine arrival must not center');
      const feed=p.locator('.toasts');
      assert.ok((await feed.boundingBox()).width<=w*.4,'compact right feed');
      assert.ok(await feed.locator('.toast').count()<=3,'bounded routine feed');
      await p.evaluate(()=>VB.ui.banner('Mission assigned','A new chapter','mission-assigned'));
      assert.ok(await p.locator('.banner.subtitle').isVisible(),'important mission announcement');
      const important=p.locator('.banner.subtitle');
      const original=await important.innerText();
      assert.match(original,/Mission assigned/);
      await p.evaluate(()=>{VB.ui.radio('Dominion patrol','Freighter Second Helping impounded at Halden. The informant has been paid.');VB.ui.banner('Halden Terrace','District arrival');});
      assert.equal(await important.innerText(),original,'routine message never replaces an important active announcement');
      assert.ok(await important.isVisible(),'important mission announcement stays visible');
      await show('mission-priority');
      await p.waitForTimeout(4100);
      assert.equal(await p.locator('.banner.subtitle').isVisible(),false,'temporary mission announcement');
    }else{
      assert.ok(await p.locator('.radio.subtitle').isVisible());
      assert.equal(await p.locator('.banner.subtitle').isVisible(),false,'subtitle lane exclusive');
      await show('court-subtitle');
      await p.evaluate(()=>{VB.ui.radio('','');});
      assert.ok(await p.locator('.banner.subtitle').isVisible(),'queued district announcement restored');
    }
    await p.evaluate(()=>{VB.ui.banner('');const v=VB.G.vehicles.find(v=>v.owned);VB.enter(v);});
    await p.sim(.2); assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
    if(!touch){
      const throttle=()=>p.evaluate(()=>VB.G.veh.thr), wheel=async delta=>{await p.mouse.wheel(0,delta);await p.waitForTimeout(60);await p.sim(.12);};
      const t0=await throttle();await wheel(-100);const t1=await throttle();assert.ok(t1>t0,'wheel up increases actual throttle');
      assert.equal(await p.evaluate(()=>wheelEvents.at(-1)?.prevented),true,'live flight consumes wheel');
      await wheel(100);assert.ok(Math.abs(await throttle()-t0)<1e-6,'wheel down returns throttle');
      if(t0===0){await wheel(100);assert.equal(await throttle(),0,'ordinary cruise cannot reverse below zero');}
      await p.keyboard.press('KeyP');await p.sim(.1);await p.locator('.pause').waitFor();const paused=await throttle();await wheel(-100);assert.equal(await throttle(),paused,'wheel in pause does not change flight throttle');
      // The real Pause → Map action avoids a synthetic key edge racing the
      // pointer-lock re-acquisition on resuming from Pause.
      await p.waitForTimeout(220);await click(btn('Map'));await p.locator('.map').waitFor();const mapped=await throttle();await wheel(100);assert.equal(await throttle(),mapped,'wheel in map does not change flight throttle');
      await p.waitForTimeout(220);await click(btn('Close'));await p.waitForFunction(()=>!VB.ui.isOpen()&&!VB.G.frozen,null,{timeout:10000});await p.sim(.1);await p.mouse.move(w/2,h/2);
    }
    if(touch){
      assert.equal(await p.locator('#touch [data-weapon-slot]').first().isVisible(),false,'foot weapon selectors not shown in flight');
      assert.ok(await p.locator('#tl-thr').isVisible());
      assert.ok(await p.locator('.tb[data-act="target"]').isVisible());
      assert.ok(await p.locator('.tb[data-act="down"]').isVisible());
      if(!(await p.locator('body').getAttribute('data-coach')||'').split(' ').includes('roll')) assert.equal(await p.locator('.tb[data-act="roll"]').isVisible(),false);
      await click(p.getByRole('button',{name:'More touch controls'}));assert.ok(await p.locator('.tb[data-act="roll"]').isVisible());
      await click(p.getByRole('button',{name:'More touch controls'}));
    }
    await show('atmosphere');
    // Existing registered transition, not evidence of ordinary piloting to space.
    await p.evaluate(()=>VB.G.api.toSpace());
    await p.waitForFunction(()=>!VB.G.crossing&&VB.G.zone==='space',null,{timeout:20000});
    await p.sim(.2); await show('orbit');
    if(!touch){
      await p.mouse.move(w/2,h/2);await p.sim(.05);
      // Above the city, boost has no nearby-surface skim refill. Measure the
      // actual held input and consumption in this ordinary clear-orbit flight.
      const boostState=()=>p.evaluate(async()=>({boost:VB.G.veh.boost,cooldown:VB.G.veh.bl||0,vector:!!VB.G.veh.vector,skip:!!VB.G.skip,crossing:!!VB.G.crossing,held:(await import('/js/input.js')).down('boost')}));
      const before=await boostState();assert.ok(before.boost>0&&before.cooldown<=0&&!before.vector&&!before.skip&&!before.crossing,JSON.stringify(before));
      await p.keyboard.down('ShiftRight');assert.ok((await boostState()).held,'ordinary right Shift held during flight');await p.sim(.35);const after=await boostState();await p.keyboard.up('ShiftRight');assert.ok(after.boost<before.boost,JSON.stringify({before,after}));console.log('actual clear-orbit right Shift witness',JSON.stringify({before,after}));assert.equal((await boostState()).held,false);
      await p.keyboard.press('KeyZ');await p.sim(.1);assert.ok(await p.evaluate(()=>VB.G.veh.vector));
      await p.mouse.wheel(0,100);await p.waitForTimeout(60);await p.sim(.1);assert.ok(await p.evaluate(()=>VB.G.veh.thr<0),'mouse wheel uses existing vector reverse range');
      await p.mouse.wheel(0,-100);await p.waitForTimeout(60);await p.sim(.1);assert.ok(await p.evaluate(()=>Math.abs(VB.G.veh.thr)<1e-6),'opposite wheel restores vector neutral');
      await p.keyboard.press('KeyZ');await p.sim(.1);
    }
    assert.equal(p.errs.length,0);
    console.log('ok    '+device+' title, cinematic, settings/input, objective, subtitle serialization, flight and orbit presentation checkpoints');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
