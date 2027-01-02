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
    }else{
      await p.keyboard.down('n'); await p.sim(.35);
      assert.ok(await p.evaluate(()=>VB.P.aim>.8),'held keyboard aim');
      await p.keyboard.up('n'); await p.sim(.35);
      assert.ok(await p.evaluate(()=>VB.P.aim<.2),'released keyboard aim');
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
    if(touch){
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
    assert.equal(p.errs.length,0);
    console.log('ok    '+device+' title, cinematic, settings/input, objective, subtitle serialization, flight and orbit presentation checkpoints');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
