// Focused staged acceptance of the changed historical aid exercise. Starts
// from the valid saved survey checkpoint; full fresh acceptance lives in
// prologue.cjs. Uses actual movement/Use/Continue/Skip controls on both devices.
const assert=require('node:assert/strict');
const path=require('node:path');
const {open}=require('./lib.cjs');
const touch=process.argv[2]==='phone';
(async()=>{
 const [b,p]=await open({w:touch?844:960,h:touch?390:640,touch,tap:touch,freePointer:!touch,init:[()=>{
  localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
  if(!localStorage.getItem('veyra-burning-2-slot1'))localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:0,step:0,last:'halden',lastZone:'city',credits:0,ship:'kestrel',owned:['kestrel'],flags:{prologue:'survey'}}));
 }]});
 const click=e=>touch?e.tap():e.click(), btn=name=>p.getByRole('button',{name,exact:true});
 const local=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
 const stage=()=>p.evaluate(()=>VB.prologue.stage);
 const boot=async()=>{await click(btn('Continue'));await p.waitForFunction(()=>VB.G.zone==='kharuun'&&VB.G.mode==='foot',null,{polling:100,timeout:90000});await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.settleScene();};
 const approach=async(id,prompt)=>p.evaluate(async({id,prompt})=>{
  let t=0;for(;t<25&&VB.prologue.stage===id&&VB.P.alive;t+=.06){
    const m=VB.prologue.markers()[0];
    if(B.prompt().includes(prompt)){B.key('KeyW',false);B.tap('KeyE');B.sim(.06);return {stage:VB.prologue.stage,dialog:VB.ui.isOpen(),used:B.used,blocked:B.blocked,t};}
    const err=B.face(m.pos.x,m.pos.y+1.2,m.pos.z,.7);B.key('KeyW',err<.24);B.sim(.06);
    if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));
  }
  B.key('KeyW',false);return {stage:VB.prologue.stage,alive:VB.P.alive,pos:VB.P.pos.toArray(),marker:VB.prologue.markers()[0]?.pos.toArray(),prompt:B.prompt(),used:B.used,blocked:B.blocked,t};
 },{id,prompt});
 try{
  await boot();assert.equal(await stage(),'survey');const base=await local();assert.equal(base.credits,0);assert.deepEqual(base.owned,['kestrel']);
  const unchanged=save=>{for(const key of ['credits','owned','fleet','ship','cargo','mods','upgrades'])assert.deepEqual(save[key],base[key],key+' unchanged by aid');assert.deepEqual(save.rpgx?.inventory,base.rpgx?.inventory);assert.deepEqual(save.flags.capitalFleet,base.flags.capitalFleet);assert.equal(save.flags.hush,undefined);assert.equal(save.flags.blade,undefined);};
  const tally=await approach('survey','Inspect the tally');assert.equal(tally.dialog,true,JSON.stringify(tally));
  for(let i=0;i<7&&await p.locator('.talk button.next:visible').count();i++){await p.waitForTimeout(220);await click(p.locator('.talk button.next:visible'));}
  await click(p.locator('.talk button.opt').filter({hasText:'Recover the medical supplies first'}));assert.equal(await stage(),'reliefCollect');unchanged(await local());await p.shot('relief-'+(touch?'phone':'desktop')+'-collect');
  const collected=await approach('reliefCollect','Recover medical supplies');assert.equal(collected.stage,'reliefDeliver',JSON.stringify(collected));if(touch){assert.ok(collected.used.stick);assert.ok(collected.used.act>=2);}
  assert.equal((await local()).flags.prologue,'reliefDeliver');unchanged(await local());
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await boot();assert.equal(await stage(),'reliefDeliver');await p.shot('relief-'+(touch?'phone':'desktop')+'-deliver');
  const delivered=await approach('reliefDeliver','Deliver medical supplies');assert.equal(delivered.stage,'defend',JSON.stringify(delivered));if(touch){assert.ok(delivered.used.stick);assert.ok(delivered.used.act>=1);}
  unchanged(await local());assert.deepEqual(await p.evaluate(()=>VB.G.ents.filter(e=>e.alive&&e.prologue&&e.faction==='pirate').map(e=>e.type).sort()),['thug','wisp']);
  if(touch)await p.locator('.tb[data-act="menu"]').tap();else await p.keyboard.press('KeyP');await p.sim(.12);
  await btn('Skip to Halden Terrace').waitFor({timeout:15000});await p.waitForTimeout(220);await click(btn('Skip to Halden Terrace'));await p.waitForFunction(()=>VB.prologue.stage===null&&VB.G.mode==='foot'&&VB.G.zone==='city',null,{polling:100,timeout:30000});
  const final=await local();assert.equal(final.flags.prologue,undefined);unchanged(final);assert.equal(p.errs.length,0);
  console.log('PASS staged ordinary '+(touch?'touch':'desktop')+' relief: tally choice, physical collection, Continue handover, real defense activation, skip to Halden and unchanged stock inventory/credits/fleet',JSON.stringify({tally,collected,delivered}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
