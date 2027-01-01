// Staged browser acceptance from a valid survey checkpoint. No seeded action,
// teleport or stage write; use the drawn touch controls or ordinary keyboard.
const assert=require('node:assert/strict');
const path=require('node:path');
const {open}=require('./lib.cjs');
const touch=process.argv[2]==='phone',skipAboard=process.argv[3]==='skip';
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
  const unchanged=save=>{for(const key of ['credits','owned','fleet','ship','cargo','mods','upgrades'])assert.deepEqual(save[key],base[key],key+' unchanged by rover rehearsal');assert.deepEqual(save.rpgx?.rpg,base.rpgx?.rpg);assert.deepEqual(save.flags.capitalFleet,base.flags.capitalFleet);assert.deepEqual(save.flags.kharuun?.ground,base.flags.kharuun?.ground);assert.equal(save.flags.hush,undefined);assert.equal(save.flags.blade,undefined);};
  const tally=await p.evaluate(async()=>{let t=0;for(;t<25&&VB.prologue.stage==='survey'&&VB.P.alive;t+=.06){const m=VB.prologue.markers()[0];if(B.prompt().includes('Inspect the tally')){B.key('KeyW',false);B.tap('KeyE');B.sim(.06);return {dialog:VB.ui.isOpen(),used:B.used,blocked:B.blocked,t};}const err=B.face(m.pos.x,m.pos.y+1.2,m.pos.z,.7);B.key('KeyW',err<.24);B.sim(.06);if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));}B.key('KeyW',false);return {dialog:VB.ui.isOpen(),t};});assert.equal(tally.dialog,true,JSON.stringify(tally));
  for(let i=0;i<7&&await p.locator('.talk button.next:visible').count();i++)await click(p.locator('.talk button.next:visible'));

  await click(p.locator('.talk button.opt').filter({hasText:'Bring the relief runabout forward'}));assert.equal(await stage(),'reliefRover');unchanged(await local());await p.settleScene();
  const roverInfo=()=>p.evaluate(()=>VB.G.vehicles.filter(v=>v.ground&&v.prologue).map(v=>({owner:v.groundOwner||null,owned:v.owned,parked:v.parked,x:v.pos.x,z:v.pos.z})));
  assert.equal((await roverInfo()).length,1,'one native historical rover');assert.equal((await roverInfo())[0].owner,null);assert.equal((await roverInfo())[0].owned,false);
  const board=()=>p.evaluate(async()=>{let t=0;for(;t<25&&VB.G.mode==='foot'&&VB.P.alive;t+=.06){if(B.prompt().includes('Board borrowed Dustrunner')){B.key('KeyW',false);B.tap('KeyE');B.sim(.08);return {mode:VB.G.mode,ride:VB.P.rig.parent===VB.G.veh?.group,used:B.used,blocked:B.blocked,t};}const p=VB.prologue.markers()[0].pos;const err=B.face(p.x,p.y+1,p.z,.7);B.key('KeyW',err<.24);B.sim(.06);if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));}B.key('KeyW',false);return {mode:VB.G.mode,t};});
  let boarding=await board();assert.equal(boarding.mode,'drive',JSON.stringify(boarding));assert.ok(boarding.ride,'pilot seated in actual rover');
  const early=await p.evaluate(()=>{B.tap('KeyE');B.sim(.12);return {mode:VB.G.mode,stage:VB.prologue.stage};});assert.equal(early.mode,'foot');assert.equal(early.stage,'reliefRover','immediate dismount is not completion');
  boarding=await board();assert.equal(boarding.mode,'drive',JSON.stringify(boarding));
  await pause();await click(btn('Restart prologue checkpoint'));await p.settleScene();assert.equal(await stage(),'reliefRover');assert.equal(await p.evaluate(()=>VB.G.mode),'foot');assert.equal((await roverInfo()).length,1,'retry replaces rather than duplicates borrowed vehicle');unchanged(await local());
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await boot();assert.equal(await stage(),'reliefRover');assert.equal((await roverInfo()).length,1);unchanged(await local());
  boarding=await board();assert.equal(boarding.mode,'drive',JSON.stringify(boarding));assert.ok(boarding.ride);
  if(skipAboard){await pause();await click(btn('Skip to Halden Terrace'));await p.waitForFunction(()=>VB.prologue.stage===null&&VB.G.mode==='foot'&&VB.G.zone==='city',null,{polling:100,timeout:30000});assert.equal((await roverInfo()).length,0);assert.ok(await p.evaluate(()=>!!VB.P.rig.parent&&VB.G.veh==null));const final=await local();assert.equal(final.flags.prologue,undefined);unchanged(final);assert.equal(p.errs.length,0);console.log('PASS actual historical rover Skip while aboard, vehicle disposed, pilot retained, ordinary state unchanged');return;}
  const drive=await p.evaluate(touch=>{const v=VB.G.veh,at=v.pos.clone(),goal=VB.prologue.markers()[0].pos.clone();B.key('KeyW',true);let t=0;while(t<10&&Math.hypot(v.pos.x-goal.x,v.pos.z-goal.z)>5){B.sim(.05);t+=.05;}B.key('KeyW',false);if(touch){B.key('KeyS',true);B.key('KeyS',false);}for(let k=0;k<60&&v.vel.length()>3;k++)B.sim(.05);return {mode:VB.G.mode,stage:VB.prologue.stage,d:Math.hypot(v.pos.x-at.x,v.pos.z-at.z),near:Math.hypot(v.pos.x-goal.x,v.pos.z-goal.z),speed:v.vel.length(),used:B.used,blocked:B.blocked,t};},touch);assert.equal(drive.stage,'reliefRover');assert.ok(drive.d>=12&&drive.near<=6&&drive.speed<=3,JSON.stringify(drive));if(touch)assert.ok(drive.used?.thr&&!drive.blocked?.thr,'actual touch speed slider');
  await p.shot('historical-rover-'+(touch?'phone':'desktop')+'-arrived');
  const delivered=await p.evaluate(()=>{const v=VB.G.veh;B.tap('KeyE');B.sim(.15);return {stage:VB.prologue.stage,mode:VB.G.mode,removed:!VB.G.vehicles.includes(v)&&!v.group.parent,playerKept:VB.P.rig.parent!==v.group&&!!VB.P.rig.parent,used:B.used,blocked:B.blocked};});assert.equal(delivered.stage,'defend',JSON.stringify(delivered));assert.equal(delivered.mode,'foot');assert.ok(delivered.removed&&delivered.playerKept,JSON.stringify(delivered));assert.equal((await roverInfo()).length,0);unchanged(await local());assert.deepEqual(await p.evaluate(()=>VB.G.ents.filter(e=>e.alive&&e.prologue&&e.faction==='pirate').map(e=>e.type).sort()),['thug','wisp']);
  await pause();await click(btn('Skip to Halden Terrace'));await p.waitForFunction(()=>VB.prologue.stage===null&&VB.G.mode==='foot'&&VB.G.zone==='city',null,{polling:100,timeout:30000});const final=await local();assert.equal(final.flags.prologue,undefined);unchanged(final);assert.equal((await roverInfo()).length,0);assert.equal(p.errs.length,0);
  console.log('PASS staged actual '+(touch?'touch':'desktop')+' historical rover: native boarding, early dismount rejected, actual drive+stop+safe exit, Retry/Continue/Skip, borrowed model retired and ordinary state unchanged',JSON.stringify({tally,boarding,early,drive,delivered}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
