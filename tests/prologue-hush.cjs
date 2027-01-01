// Staged browser acceptance from a valid survey checkpoint. No seeded action,
// teleport or stage write; use the drawn touch controls or ordinary keyboard.
const assert=require('node:assert/strict');
const path=require('node:path');
const {open}=require('./lib.cjs');
const touch=process.argv[2]==='phone';
(async()=>{
 const [b,p]=await open({w:touch?844:960,h:touch?390:640,touch,tap:touch,freePointer:!touch,init:[()=>{
  localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
  if(!localStorage.getItem('veyra-burning-2-slot1'))localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:0,step:0,last:'halden',lastZone:'city',credits:0,ship:'kestrel',owned:['kestrel'],flags:{prologue:'survey'}}));
 }]});
 const click=async e=>{await p.waitForTimeout(220);return touch?e.tap():e.click();},btn=name=>p.getByRole('button',{name,exact:true});
 const local=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1'))),stage=()=>p.evaluate(()=>VB.prologue.stage);
 const boot=async()=>{await click(btn('Continue'));await p.waitForFunction(()=>VB.G.zone==='kharuun'&&VB.G.mode==='foot',null,{polling:100,timeout:90000});await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.settleScene();};
 const pause=async()=>{if(touch)await p.locator('.tb[data-act="menu"]').tap();else await p.keyboard.press('KeyP');await p.sim(.12);await btn('Restart prologue checkpoint').waitFor({timeout:15000});};
 try{
  await boot();assert.equal(await stage(),'survey');const base=await local();
  const unchanged=save=>{for(const key of ['credits','owned','fleet','ship','cargo','mods','upgrades'])assert.deepEqual(save[key],base[key],key+' unchanged by Hush rehearsal');assert.deepEqual(save.rpgx?.rpg,base.rpgx?.rpg);assert.deepEqual(save.flags.capitalFleet,base.flags.capitalFleet);assert.equal(save.flags.hush,undefined);assert.equal(save.flags.blade,undefined);};
  const tally=await p.evaluate(async()=>{let t=0;for(;t<25&&VB.prologue.stage==='survey'&&VB.P.alive;t+=.06){const m=VB.prologue.markers()[0];if(B.prompt().includes('Inspect the tally')){B.key('KeyW',false);B.tap('KeyE');B.sim(.06);return {dialog:VB.ui.isOpen(),used:B.used,blocked:B.blocked,t};}const err=B.face(m.pos.x,m.pos.y+1.2,m.pos.z,.7);B.key('KeyW',err<.24);B.sim(.06);if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));}B.key('KeyW',false);return {dialog:VB.ui.isOpen(),t};});assert.equal(tally.dialog,true,JSON.stringify(tally));
  for(let i=0;i<7&&await p.locator('.talk button.next:visible').count();i++)await click(p.locator('.talk button.next:visible'));

  await click(p.locator('.talk button.opt').filter({hasText:'Practise the borrowed Hush first'}));assert.equal(await stage(),'reliefPull');unchanged(await local());await p.settleScene();
  const miss=await p.evaluate(()=>{for(let i=0;i<12;i++){B.face(VB.P.pos.x,VB.P.pos.y,VB.P.pos.z+50,.8);B.sim(.04);}const focus=VB.P.focus;B.tap('KeyR');B.sim(.12);return {stage:VB.prologue.stage,focus,after:VB.P.focus,used:B.used,blocked:B.blocked};});assert.equal(miss.stage,'reliefPull','empty Pull is not a receipt');
  await pause();await click(btn('Restart prologue checkpoint'));await p.settleScene();assert.equal(await stage(),'reliefPull');
  const wrong=await p.evaluate(()=>{const e=VB.prologue.markers().find(m=>m.entity?.type==='thug').entity;for(let i=0;i<12;i++){B.face(e.pos.x,e.pos.y,e.pos.z,.8);B.sim(.04);}const hull=e.hull;B.tap('KeyF');B.sim(.2);return {stage:VB.prologue.stage,hull,after:e.hull,used:B.used,blocked:B.blocked};});assert.equal(wrong.stage,'reliefPull','real wrong power must not complete Pull');assert.ok(wrong.after<wrong.hull,JSON.stringify(wrong));
  await pause();await click(btn('Restart prologue checkpoint'));await p.settleScene();
  const pull=await p.evaluate(()=>{const e=VB.prologue.markers().find(m=>m.entity?.type==='thug').entity,actors=VB.prologue.markers().map(m=>m.entity);for(let i=0;i<12;i++){B.face(e.pos.x,e.pos.y,e.pos.z,.8);B.sim(.04);}const at=e.pos.clone(),pilot=VB.P.pos.clone(),focus=VB.P.focus;B.tap('KeyR');let t=0;while(t<2&&VB.prologue.stage==='reliefPull'){B.sim(.05);t+=.05;}return {stage:VB.prologue.stage,d:e.pos.distanceTo(at),near:e.pos.distanceTo(pilot)<at.distanceTo(pilot),focus,after:VB.P.focus,same:VB.prologue.markers().every(m=>actors.includes(m.entity)),used:B.used,blocked:B.blocked,t};});assert.equal(pull.stage,'reliefPush',JSON.stringify(pull));assert.ok(pull.d>=.6&&pull.near&&pull.after<pull.focus&&pull.same,JSON.stringify(pull));if(touch)assert.ok(pull.used?.pull&&!pull.blocked?.pull,'actual drawn touch Pull');
  unchanged(await local());assert.equal((await local()).flags.prologue,'reliefPush');await p.shot('historical-hush-'+(touch?'phone':'desktop')+'-push');
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await boot();assert.equal(await stage(),'reliefPush');unchanged(await local());
  const push=await p.evaluate(()=>{const e=VB.prologue.markers().find(m=>m.entity?.type==='thug').entity,actors=VB.prologue.markers().map(m=>m.entity);for(let i=0;i<12;i++){B.face(e.pos.x,e.pos.y,e.pos.z,.8);B.sim(.04);}const at=e.pos.clone(),pilot=VB.P.pos.clone(),focus=VB.P.focus;B.tap('KeyF');let t=0;while(t<2&&VB.prologue.stage==='reliefPush'){B.sim(.05);t+=.05;}return {stage:VB.prologue.stage,d:e.pos.distanceTo(at),away:e.pos.distanceTo(pilot)>at.distanceTo(pilot),focus,after:VB.P.focus,same:VB.prologue.markers().length===2&&VB.prologue.markers().every(m=>actors.includes(m.entity)),used:B.used,blocked:B.blocked,t};});assert.equal(push.stage,'defend',JSON.stringify(push));assert.ok(push.d>=.6&&push.away&&push.after<push.focus&&push.same,JSON.stringify(push));if(touch)assert.ok(push.used?.push&&!push.blocked?.push,'actual drawn touch Push');
  unchanged(await local());assert.deepEqual(await p.evaluate(()=>VB.G.ents.filter(e=>e.alive&&e.prologue&&e.faction==='pirate').map(e=>e.type).sort()),['thug','wisp']);
  await pause();await click(btn('Skip to Halden Terrace'));await p.waitForFunction(()=>VB.prologue.stage===null&&VB.G.mode==='foot'&&VB.G.zone==='city',null,{polling:100,timeout:30000});const final=await local();assert.equal(final.flags.prologue,undefined);unchanged(final);assert.equal(p.errs.length,0);
  console.log('PASS staged actual '+(touch?'touch':'desktop')+' historical Hush: misses and wrong power rejected; real native pull and push displacement, Retry/Continue, original defense actors retained, Skip and unchanged campaign state',JSON.stringify({tally,miss,wrong,pull,push}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
