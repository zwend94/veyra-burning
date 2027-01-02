// Focused real DOM layout fixture. Existing game, no live FPS claim.
const assert=require('node:assert/strict'), {open}=require('./lib.cjs');
const sizes={small:[320,568],phone:[390,844],large:[430,932]};
const name=process.argv[2]||'phone',[w,h]=sizes[name];
(async()=>{
 const [b,p]=await open({w,h,touch:true,tap:true});
 try{
  await p.startHalden();await p.sim(.25);
  await p.evaluate(()=>{VB.G.credits=12345678;VB.G.heat=5;VB.step(.05);});
  async function geometry(orient,mode){
   await p.setViewportSize({width:orient==='portrait'?w:h,height:orient==='portrait'?h:w});
   await p.evaluate(()=>{VB.size();VB.step(.05);VB.ui.radio('','');VB.ui.banner('');});
   // Clear the previous important banner and let routine cards finish before
   // introducing a controlled simultaneous set on the actual game HUD.
   await p.waitForTimeout(5000);
   if(orient==='portrait'&&mode==='foot')await p.getByRole('button',{name:'Mission',exact:true}).tap();
   const labels={routine:'Routine ledger receipt '+name+' '+orient+' '+mode};
   await p.evaluate(({routine})=>{
     VB.ui.toast(routine,'info');
     VB.ui.banner('Mission assigned','A new chapter is available','mission-assigned');
   },labels);
   const r=await p.evaluate(()=>{
     const rect=e=>{if(!e||e.hidden||!e.getClientRects().length)return null;const a=e.getBoundingClientRect();return {x:a.x,y:a.y,w:a.width,h:a.height};};
     const get=s=>rect(document.querySelector(s));
     return {screen:[innerWidth,innerHeight],mode:VB.G.mode,radar:get('#hud .radar'),credits:get('#hud .credits'),heat:get('#hud .heat'),objectives:get('#hud .tl'),health:get('#hud .bl'),telemetry:get('#hud .br'),menu:get('.tb[data-act="menu"]'),map:get('.tb[data-act="map"]'),more:get('.touch-more'),banner:get('.banner.subtitle'),feed:get('.toasts'),cards:[...document.querySelectorAll('.toasts .toast')].map(rect)};
   });
   assert.equal(r.mode,mode);
   const overlap=(a,b)=>a&&b&&a.w>0&&b.w>0&&a.h>0&&b.h>0&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1;
   for(const a of ['radar','credits','heat'])for(const m of ['menu','map','more'])assert.ok(!overlap(r[a],r[m]),a+' overlaps '+m+' '+JSON.stringify(r));
   for(const a of ['radar','credits','heat','menu','map','more','banner'])assert.ok(!overlap(r[a],r.feed),a+' overlaps routine feed '+JSON.stringify(r));
   for(const m of ['radar','credits','heat','menu','map','more','objectives','health','telemetry'])assert.ok(!overlap(r.banner,r[m]),'banner overlaps '+m+' '+JSON.stringify(r));
   assert.ok(r.banner&&r.banner.w>120&&r.banner.h>0);
   assert.ok(r.feed.w<=r.screen[0]*.4+1&&r.cards.length<=3);
   const seenBefore=await p.locator('.toasts').getByText(labels.routine,{exact:true}).count()>0;
   await p.shot('notification-lanes-'+name+'-'+orient+'-'+mode);
   // Closing by the actual UI banner API should immediately drain any card
   // queued by the narrow landscape while the important message was visible.
   await p.evaluate(()=>VB.ui.banner(''));
   // A queue can contain earlier cards. Demand actual visibility during or
   // after the banner, not an immediate jump ahead of older messages.
   if(!seenBefore) await p.locator('.toasts').getByText(labels.routine,{exact:true}).waitFor({state:'visible',timeout:12000});
   if(orient==='portrait'&&mode==='foot'){const collapse=p.getByRole('button',{name:'Collapse mission'});if(await collapse.isVisible())await collapse.tap();}
   console.log('PASS',name,orient,mode,JSON.stringify(r));
  }
  await geometry('portrait','foot');await geometry('landscape','foot');
  await p.evaluate(()=>{const v=VB.G.vehicles.find(v=>v.owned);VB.enter(v);VB.step(.15);});
  await geometry('portrait','fly');await geometry('landscape','fly');
  // Open-world orbit is a separate rendering context but shares flight UI.
  await p.evaluate(()=>VB.G.api.toSpace());await p.waitForFunction(()=>!VB.G.crossing&&VB.G.zone==='space',null,{polling:100,timeout:20000});
  await geometry('landscape','fly');
  assert.equal(p.errs.length,0);console.log('PASS zero page errors');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
