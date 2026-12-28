// Rendered opening-only comparison. Baseline is source-pinned and no acceptance is inferred from it.
const assert=require('node:assert/strict'),{open}=require('./lib.cjs'),device=process.argv[2]||'phone',phone=device==='phone',baseline=process.env.VB_OPENING_BASELINE==='1';
(async()=>{const [b,p]=await open({w:phone?402:1280,h:phone?844:800,touch:phone,tap:phone});
 try{
  const act=async name=>{const button=p.getByRole('button',{name,exact:true});await(phone?button.tap():button.click());await p.waitForTimeout(280);};
  await act('Begin story');await p.getByRole('dialog',{name:'Measured Horizon'}).waitFor({timeout:15000});
  if(!baseline){await p.waitForFunction(()=>VB.preludeVisual?.shot==='reveal'&&VB.preludeVisual.exteriorMounted&&VB.preludeVisual.escortCount===4,null,{timeout:12000});}
  await p.sim(2.5);await p.shot('opening-'+device+(baseline?'-before':'-after')+'-horizon');
  await act('Enter the command deck');await p.sim(.6);await p.shot('opening-'+device+(baseline?'-before':'-after')+'-bridge');
  if(!baseline)assert.equal(await p.evaluate(()=>VB.preludeVisual?.interiorMounted),true,'catalog command deck mounted');
  if(!baseline){
    // Wait beside the already rendered bridge, then use the real dialogue
    // buttons. A late model is allowed on the next cut, never mid-shot.
    await p.waitForFunction(()=>VB.preludeVisual?.captainLoaded,null,{polling:100,timeout:12000});
    await act('Hear Mara’s report');await act('Hear Valech');await p.sim(1.1);
    assert.equal(await p.evaluate(()=>VB.preludeVisual?.shot),'vale');
    assert.equal(await p.evaluate(()=>VB.preludeVisual?.captainMounted),true,'actual skinned captain mounted');
    await p.shot('opening-'+device+'-valech-portrait');
    await act('Read the dispatch');await p.sim(1.1);await p.shot('opening-'+device+'-valech-offer');
  }
  await act('Skip briefing');await p.sim(.4);assert.equal(await p.evaluate(()=>VB.prologue.stage),'flight');assert.equal(await p.evaluate(()=>VB.preludeVisual),null);assert.equal(p.errs.length,0);
  console.log('Opening visuals and ordinary Skip→flight verified',device,baseline?'baseline':'candidate');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
