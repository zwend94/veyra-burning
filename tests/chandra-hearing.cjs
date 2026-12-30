// Actual input walking and dialogue across registered Chandra sites.
// Initial completed-charter save is an explicit fixture, not campaign completion evidence.
const assert=require('node:assert/strict'),path=require('node:path'),{open}=require('./lib.cjs');
const touch=process.argv[2]==='touch', choice=touch?'record':'evening';
(async()=>{
 const [b,p]=await open(touch?{w:400,h:860,touch:true,tap:true}:{w:960,h:540});
 const btn=s=>p.locator('button.opt').filter({has:p.getByText(s,{exact:true})});
 const click=l=>touch?l.tap():l.click();
 async function pageDialogue(){await p.waitForTimeout(220);for(let i=0;i<12&&await p.locator('button.next').isVisible();i++){await click(p.locator('button.next'));await p.waitForTimeout(190);}assert.ok(await p.locator('button.opt').first().isVisible(),'dialogue pages must reveal actual choices');}
 async function bot(){await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:100});if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});}
 async function walk(site){
  const result=await p.evaluate(async site=>{
   const {SITES,height,waterAt}=await import('/js/chandra-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
   const target=SITES[site],start=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>!waterAt(x,z)&&solid(x,height(x,z)+1.1,z,.55,.7).length===0;
   const route=boundedGroundPath(start,target,{clear,center:[0,12],step:2,extent:180});
   if(!route)throw Error('No walkable surveyed route '+site+' '+JSON.stringify(start));
   let leg=1,frames=0;
   while(leg<route.length&&frames++<7000){
    const [x,z]=route[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);
    if(d<.9){leg++;continue;}
    B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);
    if(frames%30===0)await new Promise(r=>setTimeout(r,0));
   }
   B.key('KeyW',false);B.sim(.1);
   return {site,frames,leg,n:route.length,pos:VB.P.pos.toArray(),prompt:B.prompt()};
  },site);
  console.log('WALK',JSON.stringify(result));assert.equal(result.leg,result.n);
 }
 async function talk(name,site,option){
  await walk(site);assert.match(await p.evaluate(()=>B.prompt()),new RegExp(name));
  await p.evaluate(()=>{B.tap('KeyE');B.sim(.18);});await pageDialogue();
  const q=btn(option);assert.ok(await q.isVisible(),option);await click(q);
  await p.waitForTimeout(240);await p.sim(.15);
 }
 try{
  await p.startHalden();
  await p.evaluate(async()=>{
   const {advance}=await import('/js/chandra-data.js');
   for(const [s,a] of [['assembly','accept'],['ministry','inspect'],['archive','verify'],['university','publish'],['embassy','listen'],['garden','compare'],['assembly','review'],['civic','witness'],['assembly','ratify']])if(!advance(VB.G.flags,s,a))throw Error('fixture advance failed '+s);
   await VB.spawnAt('chandra-votive','chandra');VB.step(.15);
  });
  await p.waitForFunction(()=>!VB.G.crossing,null,{polling:100,timeout:20000});await p.sim(.2);await bot();
  await talk('Rill Venn','market','Ask why the chair is empty');
  assert.equal(await p.evaluate(()=>VB.G.flags.chandra.immersion.hearing.at),1);
  await talk('Auditor Senn Rake','ministry','Inspect the public hearing budget');
  await walk('civic');assert.match(await p.evaluate(()=>B.prompt()),/Ren Sova/);
  const before=await p.evaluate(()=>VB.G.credits);
  await p.evaluate(()=>{B.tap('KeyE');B.sim(.2);});await pageDialogue();
  await p.shot('chandra-hearing-options-'+choice);
  await click(btn(choice==='evening'?'Fund an evening sitting':'Fund recorded testimony'));
  await p.waitForTimeout(240);await p.sim(.15);
  const state=await p.evaluate(()=>({choice:VB.G.flags.chandra.immersion.hearing.choice,credits:VB.G.credits,stage:VB.G.flags.chandra.step,slots:Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)))}));
  assert.equal(state.choice,choice);assert.equal(state.stage,9);assert.equal(state.credits,before+180);assert.ok(state.slots.some(s=>s.flags?.chandra?.immersion?.hearing?.choice===choice));
  // Optional cinematic is earned only after the actual choice.
  await p.evaluate(()=>{B.tap('KeyE');B.sim(.2);});await pageDialogue();
  assert.ok(await btn('View story scene: '+(choice==='evening'?'The late chair':'The chair in the record')).isVisible());
  await p.shot('chandra-hearing-aftermath-'+choice);
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));assert.ok(r.used.stick&&r.used.act>=4&&!Object.values(r.blocked).some(Boolean),JSON.stringify(r));}
  assert.equal(p.errs.length,0);console.log('PASS actual civic walk, chosen policy, saved reward, earned scene and zero page errors',choice);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
