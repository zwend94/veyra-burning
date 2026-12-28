// Closing checkpoint browser-visual acceptance; the preceding campaign travel
// is a fixture, but the displayed first cut and Skip are actual game controls.
const assert=require('node:assert/strict'),{open}=require('./lib.cjs'),device=process.argv[2]||'phone',phone=device==='phone';
(async()=>{const [b,p]=await open({w:phone?402:1280,h:phone?844:800,touch:phone,tap:phone});
try {
  const act=async name=>{const button=p.getByRole('button',{name,exact:true});await(phone?button.tap():button.click());await p.waitForTimeout(280);};
  await act('Begin story');
  await p.getByRole('dialog',{name:'Measured Horizon'}).waitFor({timeout:15000});
  await p.evaluate(()=>VB.prologue.start('debrief'));
  await p.getByText('Private log · After receipt',{exact:true}).waitFor({timeout:15000});
  // lib.cjs deliberately disables requestAnimationFrame; use clock polling
  // for the asynchronous closing cue, preserving every asset assertion.
  try{await p.waitForFunction(()=>VB.preludeVisual?.shot==='approach'&&VB.preludeVisual.exteriorMounted&&VB.preludeVisual.escortCount===4,null,{polling:100,timeout:12000});}
  catch(e){console.error('Closing visual state',await p.evaluate(()=>VB.preludeVisual));throw e;}
  await p.sim(2.5);await p.shot('closing-'+device+'-detailed-approach');
  await act('Skip closing scene');await p.sim(.5);
  assert.equal(await p.evaluate(()=>VB.prologue.active),false);
  assert.equal(await p.evaluate(()=>VB.preludeVisual),null);
  assert.equal(p.errs.length,0);
  console.log('Closing first exterior detailed hull/escorts and Skip cleanup verified',device);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
