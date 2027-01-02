// Staged Halden witness checkpoint, then ordinary Use and dialogue. Tests the
// clue/marker bridge; does not claim unseeded traversal or physical hardware.
const assert = require('node:assert/strict'), { open } = require('./lib.cjs');
(async () => {
  const [browser, p] = await open({w:1280,h:720});
  try {
    await p.startHalden();
    const fixture = await p.evaluate(async () => {
      const { G, missions } = VB;
      G.story = 1;
      G.flags.convergence = {v:1,heard:true,first:true,done:[],picks:{},resolution:null};
      VB.spawnAt('halden'); await new Promise(r=>setTimeout(r,900));
      missions.start(0,{job:{kind:'cv_arrivals',seed:1,i:2}});
      for(let n=0;n<30;n++) VB.step(1/30);
      const m=missions.markers().find(m=>m.kind==='job');
      const {standable}=await import('/js/metro-plan.js');
      const points=[[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]];
      for(const [dx,dz] of points){
        const x=m.pos.x+dx,z=m.pos.z+dz;if(!standable(x,z,m.pos.y))continue;
        G.api.placeAtPoint(x,m.pos.y+.3,z);
        for(let n=0;n<20;n++) VB.step(1/30);
        VB.draw();
        const prompt=document.querySelector('.prompt')?.textContent;
        if(prompt?.includes('Wedge Antlers'))return {marker:m.label,prompt,credits:G.credits};
      }
      throw Error('Could not stage a standable witness interaction point');
    });
    assert.equal(fixture.marker,'Wedge Antlers');
    assert.match(fixture.prompt,/Wedge Antlers/);
    await p.keyboard.down('KeyE'); await p.sim(.08); await p.keyboard.up('KeyE'); await p.sim(.12);
    let heard=false, chose=false;
    for(let n=0;n<40;n++){
      await p.waitForTimeout(150);
      const state=await p.evaluate(()=>({open:VB.ui.isOpen(),text:document.querySelector('.talk')?.textContent,job:VB.missions.jobState?.()}));
      if(state.text?.includes('Nobody needs my name to follow the tender’s emergency beacon in Veyra orbit'))heard=true;
      if(!state.open && state.job?.i===3)break;
      if(!state.open){await p.sim(.3);continue;}
      const hide=p.locator('.talk button.opt:visible:not([disabled])').filter({hasText:'Say nothing. I never met you'}).first();
      if(await hide.count()){await hide.click();chose=true;}
      else {
        const next=p.locator('.talk button.next:visible').first(), opt=p.locator('.talk button.opt:visible:not([disabled])').first();
        if(await next.count())await next.click();else if(await opt.count())await opt.click();
      }
      await p.sim(.2);
    }
    const end=await p.evaluate(()=>{const {G,missions}=VB,m=missions.markers().find(m=>m.kind==='job');return {job:missions.jobState(),text:missions.jobObjective().text,mark:m.label,zone:m.zone,pos:m.pos.toArray(),witness:G.flags.convergence.picks.witness,done:G.flags.convergence.done,credits:G.credits};});
    console.log('ACTUAL',JSON.stringify({heard,chose,end}));
    assert.ok(heard&&chose,'the visible hidden-witness response explicitly provides an independent beacon');
    assert.equal(end.job.i,3);
    assert.match(end.text,/tender emergency beacon in Veyra orbit/);
    assert.equal(end.mark,'Drifting tender');assert.equal(end.zone,'space');assert.deepEqual(end.pos,[1200,420,1600]);
    assert.equal(end.witness,'hidden');assert.deepEqual(end.done,[]);assert.equal(end.credits,fixture.credits);
    assert.equal(p.errs.length,0);
    console.log('PASS: actual Use + visible choice; hidden witness → tender beacon objective and real orbit marker, unchanged credits/progression, zero page errors',JSON.stringify(end));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
