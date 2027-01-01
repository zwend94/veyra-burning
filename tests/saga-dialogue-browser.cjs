// Bounded integration witness for saga offers: stage an earned Convergence and
// stands near Odessa, then use actual Use/touch and rendered dialogue controls.
// The preceding campaign and chapter completion are fixtures, NOT natural travel.
// node tests/saga-dialogue-browser.cjs [--phone]
const assert = require('node:assert/strict'), {open} = require('./lib.cjs');
const phone = process.argv.includes('--phone');
(async () => {
  const [browser,p] = await open({w:phone?844:1280,h:phone?390:720,touch:phone,tap:phone});
  const step = async (s=.2) => { await p.sim(s,1/30); await p.waitForTimeout(260); };
  const click = b => phone ? b.tap() : b.click();
  const status = () => p.evaluate(() => ({kind:VB.missions.jobKind(),title:VB.missions.jobTitle(),credits:VB.G.credits,
    record:VB.G.flags.saga||null,available:VB.missions.journal().available.filter(o=>o.id.startsWith('offer:sg_lanterns')).map(o=>o.id)}));
  async function approach() {
    return p.evaluate(async () => {
      const {G,missions}=VB, {standable}=await import('/js/metro-plan.js');
      if (G.zone!=='city') throw Error('Need Halden stage');
      const offer=missions.journal().available.find(o=>o.id.startsWith('offer:sg_lanterns'));
      const q=offer?.pos || G.api.npcPos('odessa');
      if(!q) throw Error('No authored Odessa marker');
      for (const [dx,dz] of [[1.2,0],[-1.2,0],[0,1.2],[0,-1.2],[2,0],[-2,0],[0,2],[0,-2]]) {
        const x=q.x+dx,z=q.z+dz;if(!standable(x,z,q.y))continue;
        G.api.placeAtPoint(x,q.y+.3,z);
        for(let k=0;k<20;k++)VB.step(1/30);VB.draw();
        const prompt=document.querySelector('.prompt')?.textContent||'';
        if(/Odessa/i.test(prompt))return {prompt,pos:G.player.pos.toArray()};
      }
      throw Error('Odessa ordinary interaction prompt not reached from a standable point');
    });
  }
  async function offer(title,kind) {
    assert.match((await approach()).prompt,/Odessa/i);
    if(phone)await p.tap('[data-act="act"]');else {await p.keyboard.down('KeyE');await p.sim(.08);await p.keyboard.up('KeyE');}
    await step();
    let offered=false;
    for(let n=0;n<45;n++){
      if((await status()).kind===kind)break;
      const pick=p.locator('.talk button.opt:visible:not([disabled])').filter({hasText:title}).first();
      const next=p.locator('.talk button.next:visible:not([disabled])').first();
      const accept=p.locator('.talk button.opt:visible:not([disabled])').filter({hasText:'I will go and meet her.'}).first();
      if(await pick.count()){await click(pick);offered=true;}
      else if(await accept.count())await click(accept);
      else if(await next.count())await click(next);
      else if(offered){const response=p.locator('.talk button.opt:visible:not([disabled])').filter({hasNotText:/Another time|Leave/}).first();if(await response.count())await click(response);}
      if(n%10===0)console.log('offer witness',kind,n,await p.evaluate(()=>({dialogue:document.querySelector('.talk')?.innerText?.slice(0,250),job:VB.missions.jobKind()})));
      await step();
    }
    assert.ok(offered,`visible ${title} option`);assert.equal((await status()).kind,kind);
  }
  try{
    await p.startHalden(); await p.settleScene();
    await p.evaluate(async()=>{
      const {G,missions}=VB,CV=await import('/js/convergence-state.js');
      G.story=1;G.flags.convergence={v:1,heard:true,done:[...CV.KINDS],picks:{},resolution:'open'};
      missions.start();for(let k=0;k<20;k++)VB.step(1/30);
    });
    const before=await status();assert.ok(before.available.includes('offer:sg_lanterns1'));
    await offer('Lantern Section','sg_lanterns1');
    await p.evaluate(()=>VB.G.api.save());const accepted=await status();assert.equal(accepted.credits,before.credits);
    await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});
    await click(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();await step(.4);
    const restored=await status();assert.equal(restored.kind,accepted.kind);assert.equal(restored.credits,accepted.credits);assert.deepEqual(restored.record,accepted.record);
    // Explicit completed-chapter checkpoint fixture. The UI must expose chapter 2,
    // not the spent chapter. Synthetic stale-callback regression resides in saga.mjs.
    await p.evaluate(async()=>{const {G,missions}=VB,S=await import('/js/saga-state.js');missions.start();if(!S.finish(G.flags,'sg_lanterns1'))throw Error('fixture completion rejected');for(let k=0;k<20;k++)VB.step(1/30);});
    const spent=await status();assert.ok(!spent.available.includes('offer:sg_lanterns1'));assert.ok(spent.available.includes('offer:sg_lanterns2'));
    await offer('Lantern Section: One Light Late','sg_lanterns2');const after=await status();assert.equal(after.credits,accepted.credits);assert.equal(after.record.books.lanterns.done,1);
    assert.equal(p.errs.length,0);
    console.log('PASS staged earned story, ordinary Use and visible entry/second-chapter choices, Continue, spent offer hidden, no free payout',JSON.stringify({phone,accepted,restored,after}));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
