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
  const unchanged=save=>{for(const key of ['credits','owned','fleet','ship','cargo','mods','upgrades'])assert.deepEqual(save[key],base[key],key+' unchanged by rehearsal');assert.deepEqual(save.rpgx?.rpg,base.rpgx?.rpg);assert.deepEqual(save.flags.capitalFleet,base.flags.capitalFleet);assert.equal(save.flags.hush,undefined);assert.equal(save.flags.blade,undefined);};
  const tally=await p.evaluate(async()=>{let t=0;for(;t<25&&VB.prologue.stage==='survey'&&VB.P.alive;t+=.06){const m=VB.prologue.markers()[0];if(B.prompt().includes('Inspect the tally')){B.key('KeyW',false);B.tap('KeyE');B.sim(.06);return {dialog:VB.ui.isOpen(),used:B.used,blocked:B.blocked,t};}const err=B.face(m.pos.x,m.pos.y+1.2,m.pos.z,.7);B.key('KeyW',err<.24);B.sim(.06);if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));}B.key('KeyW',false);return {dialog:VB.ui.isOpen(),t};});assert.equal(tally.dialog,true,JSON.stringify(tally));
  for(let i=0;i<7&&await p.locator('.talk button.next:visible').count();i++)await click(p.locator('.talk button.next:visible'));
  await click(p.locator('.talk button.opt').filter({hasText:'Practise defensive footwork first'}));assert.equal(await stage(),'reliefDodge');unchanged(await local());await p.settleScene();
  const walk=await p.evaluate(()=>{const start=VB.P.pos.clone();B.face(22,VB.P.pos.y,110,.8);B.key('KeyW',true);B.sim(.7);B.key('KeyW',false);B.sim(.2);return {stage:VB.prologue.stage,d:VB.P.pos.distanceTo(start),used:B.used,blocked:B.blocked};});assert.equal(walk.stage,'reliefDodge','ordinary walking alone not a receipt');assert.ok(walk.d>.5,JSON.stringify(walk));
  await pause();await click(btn('Restart prologue checkpoint'));await p.settleScene();assert.equal(await stage(),'reliefDodge');
  const dash=await p.evaluate(()=>{B.sim(1.5);const start=VB.P.pos.clone();for(let i=0;i<15;i++){B.face(22,VB.P.pos.y,110,.8);B.sim(.04);}B.key('KeyW',true);B.tap('KeyC');B.sim(.05);const active=VB.P.dodge;for(let i=0;i<20&&VB.prologue.stage==='reliefDodge';i++)B.sim(.05);B.key('KeyW',false);B.sim(.04);return {stage:VB.prologue.stage,active,d:Math.hypot(VB.P.pos.x-start.x,VB.P.pos.z-start.z),used:B.used,blocked:B.blocked};});assert.equal(dash.stage,'reliefGuard',JSON.stringify(dash));assert.ok(dash.active>0&&dash.d>=1,JSON.stringify(dash));if(touch)assert.ok(dash.used?.down&&dash.used?.stick&&!dash.blocked?.down,'actual drawn touch dash and stick');
  unchanged(await local());assert.equal((await local()).flags.prologue,'reliefGuard');await p.shot('historical-footwork-'+(touch?'phone':'desktop')+'-guard');
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await boot();assert.equal(await stage(),'reliefGuard');unchanged(await local());
  const wrong=await p.evaluate(()=>{B.tap('KeyQ');B.sim(.15);B.mouse(2,true);B.sim(.8);const gunAim=VB.P.aim;B.mouse(2,false);B.sim(.08);B.tap('KeyQ');B.sim(.1);B.mouse(2,true);B.sim(.04);B.mouse(2,false);B.sim(.15);return {stage:VB.prologue.stage,gunAim,weapon:VB.P.weapon,used:B.used,blocked:B.blocked};});assert.equal(wrong.stage,'reliefGuard','gun aim and brief guard are not a receipt');assert.ok(wrong.gunAim>.8&&wrong.weapon===3,JSON.stringify(wrong));
  const guard=await p.evaluate(()=>{B.mouse(2,true);B.sim(.16);const blocking=VB.P.blocking;let t=0;while(t<2&&VB.prologue.stage==='reliefGuard'){B.sim(.05);t+=.05;}B.mouse(2,false);B.sim(.04);return {stage:VB.prologue.stage,blocking,t,used:B.used,blocked:B.blocked};});assert.equal(guard.stage,'defend',JSON.stringify(guard));assert.equal(guard.blocking,true,'real blade guard raised');if(touch)assert.ok(guard.used?.aim&&!guard.blocked?.aim,'actual drawn touch guard');
  unchanged(await local());assert.deepEqual(await p.evaluate(()=>VB.G.ents.filter(e=>e.alive&&e.prologue&&e.faction==='pirate').map(e=>e.type).sort()),['thug','wisp']);
  await pause();await click(btn('Skip to Halden Terrace'));await p.waitForFunction(()=>VB.prologue.stage===null&&VB.G.mode==='foot'&&VB.G.zone==='city',null,{polling:100,timeout:30000});const final=await local();assert.equal(final.flags.prologue,undefined);unchanged(final);assert.equal(p.errs.length,0);
  console.log('PASS staged actual '+(touch?'touch':'desktop')+' historical footwork: ordinary walking/gun aim/brief guard rejected, real dash and sustained blade stance, Retry/Continue, original defense activated, Skip and unchanged campaign state',JSON.stringify({tally,walk,dash,wrong,guard}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
