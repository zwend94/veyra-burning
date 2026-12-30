// QA03: ordinary title/pause/quit/Continue copy for real checkpoint semantics.
// node tests/checkpoint-copy.cjs desktop|phone
const assert=require('node:assert/strict'), {open}=require('./lib.cjs');
const phone=process.argv[2]==='phone';
(async()=>{const[b,p]=await open({w:phone?390:960,h:phone?844:540,touch:phone,tap:phone});
try{
  const text='Continue resumes at your last saved checkpoint, not your exact position.';
  const check=async(name,id)=>{
    const button=p.getByRole('button',{name,exact:true}), note=p.locator('#'+id);
    assert.equal(await button.getAttribute('aria-describedby'),id);
    assert.equal(await note.innerText(),text);
    await note.scrollIntoViewIfNeeded();
    const g=await p.evaluate(id=>{const n=document.getElementById(id),r=n.getBoundingClientRect(),b=document.querySelector('[aria-describedby="'+id+'"]').getBoundingClientRect(),s=getComputedStyle(n);return{note:[r.left,r.top,r.right,r.bottom],button:[b.left,b.top,b.right,b.bottom],w:innerWidth,h:innerHeight,font:parseFloat(s.fontSize),shown:!!n.offsetParent,clip:n.scrollWidth>n.clientWidth+1};},id);
    console.log(name,JSON.stringify(g));
    assert(g.shown&&!g.clip&&g.font>=14&&g.note[0]>=0&&g.note[1]>=0&&g.note[2]<=g.w+1&&g.note[3]<=g.h+1);
    assert(g.note[1]>=g.button[3]-1,'checkpoint note is below and does not obscure its button');
    await p.shot('checkpoint-'+(phone?'phone':'desktop')+'-'+id);
    return button;
  };
  assert.equal(await p.locator('#continue-checkpoint-note').count(),0,'no checkpoint explanation for a fresh empty slot');
  await p.startHalden(); await p.waitForTimeout(240); await p.sim(.15);
  const snap=()=>({credits:VB.G.credits,story:VB.G.story,last:VB.G.last,zone:VB.G.lastZone});
  const before=await p.evaluate(snap);
  if(phone) await p.locator('.tb[data-act="menu"]').tap(); else await p.keyboard.press('KeyP');
  await p.sim(.15); await p.waitForTimeout(240);
  const quit=await check('Quit to title','quit-checkpoint-note');
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),phone?quit.tap():quit.click()]);
  await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await p.waitForTimeout(240);
  const resume=await check('Continue','continue-checkpoint-note');
  if(phone) await resume.tap(); else await resume.click();
  await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:15000});
  assert.deepEqual(await p.evaluate(snap),before);
  assert.equal(p.errs.length,0); console.log('PASS actual pause/quit/Continue, saved checkpoint and campaign snapshot unchanged');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
