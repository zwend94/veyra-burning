// Actual keyboard/touch walking and environmental inspection on Habes.
// Each region starts from normal recovery spawn; interregional travel and
// physical GPU performance are separate gates.
const assert=require('node:assert/strict'),path=require('node:path'),{open}=require('./lib.cjs');
const touch=process.argv[2]==='touch';
(async()=>{
 const [b,p]=await open(touch?{w:400,h:860,touch:true,tap:true}:{w:960,h:540});
 const click=l=>touch?l.tap():l.click();
 async function reveal(){
  await p.waitForTimeout(210);
  for(let i=0;i<12&&await p.locator('button.next').isVisible();i++){
   await click(p.locator('button.next'));await p.waitForTimeout(180);
  }
 }
 async function dismiss(){await reveal();const leave=p.locator('.talk header button');await leave.waitFor({timeout:5000});await click(leave);await p.waitForTimeout(230);await p.sim(.12);
 }
 try{
  await p.startHalden();await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:100});
  if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  const sites=await p.evaluate(()=>import('/js/habes-landmarks.js').then(m=>m.HABES_LANDMARKS));
  for(const [i,d] of sites.entries()){
   await p.evaluate(id=>VB.spawnAt(id,'habes'),d.place);
   await p.waitForFunction(()=>!VB.G.crossing&&VB.G.zone==='habes',null,{polling:100,timeout:20000});await p.settleScene();await p.sim(.15);
   const before=await p.evaluate(()=>({credits:VB.G.credits,xp:VB.G.rpg.xp,story:VB.G.story}));
   const walk=await p.evaluate(async d=>{
    const {height,DISTRICTS}=await import('/js/habes-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
    const region=DISTRICTS.find(r=>r.id===d.place),start=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>!solid(x,height(x,z)+1,z,.46,.72).length;
    const route=boundedGroundPath(start,d.point,{clear,center:[region.x,region.z],step:1.5,extent:150});
    if(!route)throw Error('No approach '+d.id+' '+JSON.stringify(start));
    let leg=1,frames=0;
    while(leg<route.length&&frames++<7500){
     const [x,z]=route[leg];if(Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z)<.55){leg++;continue;}
     B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.04);
     if(frames%30===0)await new Promise(r=>setTimeout(r,0));
    }
    B.key('KeyW',false);B.sim(.1);
    B.face(d.point[0],height(...d.point)+.9,d.point[1],.5);B.sim(.12);
    return {leg,n:route.length,frames,prompt:B.prompt(),pos:VB.P.pos.toArray()};
   },d);
   console.log('WALK',d.id,JSON.stringify(walk));assert.equal(walk.leg,walk.n);assert.equal(walk.prompt,touch?d.label:'E '+d.label);
   if(i===sites.length-1)await p.shot('habes-waterfall-environment-'+(touch?'touch':'desktop'));
   await p.evaluate(()=>{B.tap('KeyE');B.sim(.16);});
   await p.getByRole('heading',{name:d.title,exact:true}).waitFor({timeout:5000});
   const after=await p.evaluate(id=>({credits:VB.G.credits,xp:VB.G.rpg.xp,story:VB.G.story,found:VB.G.journal.codex.includes(id),saved:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).some(k=>JSON.parse(localStorage.getItem(k))?.rpgx?.journal?.codex?.includes(id))}),d.id);
   assert.equal(after.xp,before.xp+40);assert.equal(after.credits,before.credits);assert.equal(after.story,before.story);assert.ok(after.found&&after.saved);
   await reveal();assert.equal(await p.locator('.talk .say span').first().textContent(),d.text);
   if(i===sites.length-1)await p.shot('habes-water-measure-'+(touch?'touch':'desktop'));
   await dismiss();
   await p.evaluate(()=>{B.tap('KeyE');B.sim(.15);});await p.getByRole('heading',{name:d.title,exact:true}).waitFor({timeout:5000});
   assert.equal(await p.evaluate(()=>VB.G.rpg.xp),after.xp);await dismiss();
  }
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));assert.ok(r.used.stick&&r.used.act>=6&&!Object.values(r.blocked).some(Boolean),JSON.stringify(r));}
  assert.equal(p.errs.length,0);console.log('PASS three Habes heritage walks, actual interaction, saved Codex and once-only XP, no credits/story mutation or page errors.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
