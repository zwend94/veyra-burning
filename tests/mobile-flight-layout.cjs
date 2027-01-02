// Actual gameplay presentation checkpoints; no claim of physical hardware acceptance.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
(async()=>{
  const [b,p] = await open({w:390,h:844,touch:true,tap:true});
  const more = p.getByRole('button',{name:'More touch controls'}),sys=p.getByRole('button',{name:'Flight systems',exact:true});
  const controls = async () => p.evaluate(()=>{
    const r=e=>{const q=e.getBoundingClientRect();return {x:q.x,y:q.y,w:q.width,h:q.height}};
    const visible=e=>!e.hidden&&getComputedStyle(e).display!=='none';
    const c={};
    for(const e of document.querySelectorAll('#touch .tb,#tl-thr,#tl-stick i,#flightsys:not([hidden]) #flightsys-toggle')) if(visible(e)) c[e.dataset.act||e.id||e.className||'stick']=r(e);
    c.lane=r(document.querySelector('.flight-markers'));
    return c;
  });
  const overlaps=(a,b)=>a.x<b.x+b.w-.5&&a.x+a.w>b.x+.5&&a.y<b.y+b.h-.5&&a.y+a.h>b.y+.5;
  const check=async(w,h,expanded)=>{
    const {lane,...c}=await controls();
    for(const key of ['jump','down','boost','fire','missile','target','act']) assert.ok(c[key],key+' visible');
    assert.equal(c.jump.x,c.down.x,'Up directly above Down');
    assert.ok(c.jump.y+c.jump.h<=c.down.y);
    assert.equal(c.boost.x,c.jump.x,'Boost in movement group');
    assert.equal(c.missile.x,c.target.x,'Missile/Target combat column');
    assert.ok(c.fire.w>c.target.w&&c.fire.w>c.missile.w);
    assert.ok(c.act.y+c.act.h+20<=c.fire.y,'Land separated from Fire');
    assert.ok(lane.w>0&&lane.h>0);
    for(const [name,a] of Object.entries(c)){
      assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=w+.5&&a.y+a.h<=h+.5,name+' viewport');
      assert.ok(!overlaps(lane,a),name+' outside marker lane');
      for(const [other,b] of Object.entries(c)) if(name<other) assert.ok(!overlaps(a,b),name+' overlaps '+other);
    }
    // Sample the actual stylesheet with the same marker DOM as ui.js. Check
    // readable short labels/distance and compact bounds without rewriting
    // live mission state or the flight marker projection.
    const sample=await p.evaluate(()=>{
      const layer=document.querySelector('.flight-markers');
      const mode=document.body.dataset.mode, wasTouch=document.body.classList.contains('touch');
      const measure=(kind,off=false)=>{
        const e=document.createElement('div');e.className='mk k-'+kind+(['story','job'].includes(kind)?' important':'')+(off?' off':'');
        e.innerHTML='<i class="ic"></i><i class="ar"></i><span><b>Landing flats</b><small>259 m</small></span>';
        e.style.left=layer.clientWidth/2+'px';e.style.top=layer.clientHeight/2+'px';layer.append(e);
        const r=q=>q.getBoundingClientRect(), name=e.querySelector('b'),dist=e.querySelector('small'),label=e.querySelector('span'),icon=e.querySelector(off?'.ar':'.ic');
        const z={iconWidth:icon.offsetWidth,labelWidth:label.offsetWidth,nameSize:parseFloat(getComputedStyle(name).fontSize),distSize:parseFloat(getComputedStyle(dist).fontSize),nameFull:name.scrollWidth<=name.clientWidth+1,distFull:dist.scrollWidth<=dist.clientWidth+1,inside:r(label).left>=r(layer).left-.5&&r(label).right<=r(layer).right+.5,dist:dist.textContent,color:getComputedStyle(icon).backgroundColor};
        e.remove();return z;
      };
      try{
        const story=measure('story'), job=measure('job'), arrow=measure('story',true), enemy=measure('enemy');
        document.body.classList.remove('touch');const desktop=measure('story');
        document.body.classList.toggle('touch',wasTouch);document.body.dataset.mode='foot';const foot=measure('story');
        return {story,job,arrow,enemy,desktop,foot};
      }finally{document.body.classList.toggle('touch',wasTouch);document.body.dataset.mode=mode;}
    });
    for(const q of [sample.story,sample.job]){
      assert.equal(q.iconWidth,8);assert.equal(q.nameSize,12);assert.equal(q.distSize,11);
      assert.ok(q.nameFull&&q.distFull&&q.inside,'short marker label and distance readable in lane');
      assert.equal(q.dist,'259 m');assert.ok(q.labelWidth<=76);
    }
    assert.equal(sample.arrow.iconWidth,16);
    assert.equal(sample.desktop.iconWidth,10);assert.equal(sample.desktop.nameSize,13);assert.equal(sample.desktop.distSize,12);
    for(const q of [sample.foot,sample.enemy]){assert.equal(q.iconWidth,10);assert.equal(q.nameSize,12);assert.equal(q.distSize,11);}
    assert.ok(sample.enemy.labelWidth<=60,'secondary touch marker fits compact 60px maximum, no 90px fixed width');
    assert.notEqual(sample.story.color,sample.enemy.color);
    if(expanded){
      assert.ok(c.roll&&c.flip,'secondary flight controls reachable');
      for(const k of ['roll','flip']) assert.ok(c[k].x>w/2,k+' on the right side');
      assert.ok(c.roll.y+c.roll.h<=c.act.y&&c.flip.y+c.flip.h<=c.act.y,'Roll and Flip above Land');
    }
    assert.ok(c['tl-thr'].h>=(h>w?120:140),'tall Speed slider');
    assert.ok(c['tl-thr'].x<w/2,'Speed slider on the left');
  };
  try {
    await p.startHalden();
    await p.evaluate(()=>VB.enter(VB.G.vehicles.find(v=>v.owned))); await p.sim(.2);
    assert.equal(await p.locator('#hud .alt').getAttribute('hidden'),null,'surface altitude shown');
    for(const [w,h] of [[390,844],[320,568],[430,932],[844,390],[568,320]]){
      await p.setViewportSize({width:w,height:h}); await p.sim(.12);
      await check(w,h,false);assert.equal(await sys.getAttribute('aria-expanded'),'false');assert.equal(await p.locator('#flight-system-actions').isVisible(),false);await p.shot('flight-layout-'+w+'x'+h);
      await more.tap(); await p.sim(.12); await check(w,h,true); await p.shot('flight-layout-'+w+'x'+h+'-more');
      await sys.tap();await p.sim(.12);assert.equal(await more.getAttribute('aria-expanded'),'false','systems and secondary controls do not compete');
      assert.equal(await sys.getAttribute('aria-expanded'),'true');assert.ok(await p.locator('#flight-system-actions').isVisible());
      const boxes=await p.evaluate(()=>{
        const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,r:b.right,b:b.bottom,w:b.width,h:b.height};};
        const visible=e=>e&&!e.closest('[hidden]')&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0;
        const row=document.querySelector('#flight-system-actions'),panel=r(row),overlap=(a,b)=>a.x<b.r-.5&&a.r>b.x+.5&&a.y<b.b-.5&&a.b>b.y+.5;
        const blockers=[...document.querySelectorAll('#touch .tb,#tl-thr,#tl-thr span,#tl-stick i,#hud .radar,#hud .ret,.prompt,#hud .tl,#flightsys-toggle')].filter(visible);
        return {panel,overlaps:blockers.filter(e=>overlap(panel,r(e))).map(e=>e.dataset.act||e.id||e.className),controls:[...row.querySelectorAll('button')].map(e=>{const b=r(e);return {key:e.dataset.sys,w:b.w,h:b.h};}),lane:r(document.querySelector('.flight-markers'))};
      });
      assert.deepEqual(boxes.overlaps,[],JSON.stringify({w,h,boxes}));assert.ok(boxes.panel.x>w/2&&boxes.panel.r<=w&&boxes.panel.b<=h,JSON.stringify(boxes));
      assert.equal(boxes.controls.length,5);assert.ok(boxes.controls.every(b=>b.w>=44&&b.h>=44),JSON.stringify(boxes));
      assert.ok(boxes.lane.r<=boxes.panel.x+1,'marker lane clears the opened system controls');
      await p.shot('flight-layout-'+w+'x'+h+'-systems');
      await more.tap();await p.sim(.12);assert.equal(await sys.getAttribute('aria-expanded'),'false');assert.equal(await p.locator('#flight-system-actions').isVisible(),false);await check(w,h,true);
      await more.tap();
    }
    await p.evaluate(()=>VB.G.api.toSpace());
    await p.waitForFunction(()=>!VB.G.crossing&&VB.G.zone==='space',null,{timeout:20000});
    await p.sim(.2); await p.setViewportSize({width:390,height:844}); await p.sim(.12);
    assert.notEqual(await p.locator('#hud .alt').getAttribute('hidden'),null,'orbit altitude hidden');
    await check(390,844,false); await p.shot('flight-layout-orbit');
    // Two independent simultaneous touches use the existing input handlers.
    const c=await controls(), session=await p.context().newCDPSession(p), point=(r,id)=>({x:r.x+r.w/2,y:r.y+r.h/2,id});
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(c.jump,1)]});
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(c.jump,1),point(c.fire,2)]});
    const state=()=>p.evaluate(async()=>{const {down}=await import('/js/input.js');return [down('jump'),down('fire')]});
    assert.deepEqual(await state(),[true,true]);
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.deepEqual(await state(),[false,false]);
    assert.equal(p.errs.length,0);
    console.log('ok    mobile flight five viewports, mutually exclusive systems/expanded controls, orbit and simultaneous touches');
  }finally{await b.close()}
  // Fresh authored flight coaching is an additional actual-input geometry regression.
  const guideCoach=require('./flight-coach-visibility.cjs');
  for(const profile of ['wide','portrait']) await guideCoach(profile);
})().catch(e=>{console.error(e);process.exit(1)});
