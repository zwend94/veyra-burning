// Browser smoke: registered chart skip and atmospheric transition, then
// ordinary recovery spawn on both surface and dock. Full input play remains
// the additional manual acceptance in docs/CHANDRA.md.
const assert=require('node:assert/strict'),{open}=require('./lib.cjs');
(async()=>{
  const phone=process.argv[2]==='phone';
  const [browser,page]=await open({w:640,h:400,touch:phone,tap:phone,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]});
  try{
    await page.startHalden();
    const result=await page.evaluate(async()=>{
      const {G,P,enter,step}=VB,{surfaceFor,orbitFor}=await import('/js/universe.js'),p=surfaceFor('chandra');
      // Hangar terminals are registered at boot and persist across zones.
      const persistent=new Set(G.handles.filter(h=>h.zone==='chandra'));
      const wait=ms=>new Promise(r=>setTimeout(r,ms));
      const settle=async()=>{for(let i=0;i<200&&G.crossing;i++)await wait(20);if(G.crossing)throw Error('crossing not settled');};
      enter(G.vehicles.find(v=>v.owned));G.api.toSpace();await settle();await wait(600);
      const ship=G.veh;G.api.openMap();await wait(220);
      const row=[...document.querySelectorAll('.places li')].find(q=>q.querySelector('b')?.textContent==='Chandra');
      const btn=[...(row?.querySelectorAll('button')||[])].find(b=>/skip drive/i.test(b.textContent));if(!btn)throw Error('No Chandra chart skip');
      btn.click();await wait(300);for(let i=0;i<900&&G.skip;i++){step(1/60);if(!(i%30))await wait(0);}
      if(G.zone!=='chandra-orbit'||G.veh!==ship||G.skip)throw Error('skip did not reach Chandra');
      if(!orbitFor(G.zone).chart().places.some(q=>q.id==='chandra-parallax'&&q.arrival))throw Error('Parallax not charted');
      G.veh.pos.copy(p.center);G.veh.pos.z+=p.entryRadius-10;for(let i=0;i<3&&!G.crossing;i++)step(1/60);await settle();
      const landed=G.zone==='chandra'&&G.handles.some(h=>h.label==='Talk to Clerk Mara Vei');
      await VB.spawnAt('chandra-votive','chandra');step(1/60);VB.draw();const surface=G.last==='chandra-votive'&&G.mode==='foot';
      await VB.spawnAt('chandra-parallax','chandra-orbit');step(1/60);VB.draw();const dock=G.last==='chandra-parallax'&&G.mode==='foot';
      const added=G.handles.filter(h=>h.zone==='chandra'&&!persistent.has(h)).map(h=>h.label);
      const removed=[...persistent].filter(h=>!G.handles.includes(h)).map(h=>h.label);
      return {landed,surface,dock,added,removed,zone:G.zone};
    });
    assert.ok(result.landed&&result.surface&&result.dock,JSON.stringify(result));
    assert.deepEqual(result.added,[], 'surface handles acquired on arrival are released on departure');
    assert.deepEqual(result.removed,[], 'persistent hangar terminals survive the round trip');
    await page.shot('chandra-parallax-'+(process.argv[2]||'desktop'));
    await page.evaluate(async()=>{await VB.spawnAt('chandra-votive','chandra');VB.step(1/60);});await page.shot('chandra-votive-'+(process.argv[2]||'desktop'));
    console.log('ok    Chandra chart skip, descent, registered recoveries and zone cleanup');
    await require('./chandra-reflection-fixture.cjs')(page,phone);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
