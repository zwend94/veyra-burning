// Actual browser fixture: no production narrative or mission hook added.
// Uses the original normal prologue skip to Halden, then registers a
// test-only subtitle/rail moment through G.api.cinematic.
const assert=require('node:assert/strict'),path=require('node:path');
const {open}=require('./lib.cjs');
const touch=process.argv[2]==='phone';
const name=touch?'phone':'desktop';
const id='test.fixture.arrival';
(async()=>{
  const [b,p]=await open({w:touch?390:1280,h:touch?844:800,touch,tap:touch,
    init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]});
  const click=loc=>touch?loc.tap():loc.click(), btn=s=>p.getByRole('button',{name:s,exact:true});
  const now=()=>p.evaluate(()=>({time:VB.G.time,story:VB.G.story,step:VB.missions.step(),pos:VB.P.pos.toArray(),credits:VB.G.credits,mode:VB.G.mode,zone:VB.G.zone,frozen:VB.G.frozen}));
  try{
    await click(btn('Begin story'));await p.waitForTimeout(220);await click(btn('Skip briefing'));
    await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50});
    await p.evaluate(()=>{B.tap('Escape');B.sim(.06);});await p.waitForTimeout(220);await click(btn('Skip to Halden Terrace'));
    await p.sim(.2);assert.equal(await p.evaluate(()=>VB.prologue.active),false);
    const before=await now();
    assert.equal(await p.evaluate(id=>{
      const c=VB.G.api.cinematic;
      return c.register({id,zone:VB.G.zone,title:'Campaign cue fixture',beats:[{who:'Fixture',line:'A presentation only.',action:'Read next'},{line:'Return to gameplay without altering the objective.'}]})&&c.play(id);
    },id),true);
    await p.waitForTimeout(220);
    assert.equal(await p.evaluate(()=>document.pointerLockElement===null),true);
    await p.sim(7);
    const during=await now();assert.deepEqual({...during,frozen:false},{...before,frozen:false});
    await p.shot('campaign-cinematic-'+name);
    await click(btn('Read next'));
    await click(btn('Skip cinematic'));
    const after=await now();assert.deepEqual(after,before,'skipping restores the exact mission checkpoint, player pose and control');
    assert.equal(await p.evaluate(id=>VB.G.api.cinematic.seen(id),id),true);
    const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
    assert.equal(saved.v,2);assert.ok(saved.flags.cinematicSeen.includes(id));assert.equal(saved.flags.prologue,undefined);
    await p.reload({waitUntil:'commit'});
    await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
    await click(btn('Continue'));assert.equal(await p.evaluate(id=>VB.G.api.cinematic.seen(id),id),true);
    assert.equal(await p.evaluate(()=>VB.G.api.cinematic.activeId),null);
    assert.deepEqual(p.errs,[]);
    console.log('ok    '+name+' actual cinematic input, pause/skip/Continue and saved mission checkpoint');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
