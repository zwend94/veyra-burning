// Ordinary new campaign, Settings, and actual tutorial chapter by existing input pilot.
// Prologue opening is skipped using its real button; no tutorial state, credits or flags are staged.
const assert = require('node:assert/strict'), path = require('node:path');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone'), zero = process.argv.includes('zero'), custom = process.argv.includes('custom');
const amount = zero ? 0 : custom ? 1234567 : 10000000;
(async()=>{
 const [b,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[()=>{if(!localStorage.getItem('veyra-burning-set'))localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));}]});
 const button=name=>p.getByRole('button',{name,exact:true});
 const press=async(name)=>{await p.waitForTimeout(210);const el=button(name);await el.scrollIntoViewIfNeeded();if(phone)await el.tap();else await el.click();};
 const boot=async()=>{await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await p.waitForTimeout(250);};
 const settings=async()=>{await press('Settings');const input=p.getByRole('textbox',{name:'Starting Credits',exact:true});await input.waitFor();await input.scrollIntoViewIfNeeded();return input;};
 const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-set')||'{}').startingCredits);
 try {
  assert.equal(await p.getByRole('button',{name:'Wayfarer’s Codex',exact:true}).count(),0,'title flag still off');
  let input=await settings();assert.equal(await input.inputValue(),'10000000');const priorStored=await stored();
  await input.fill('-1');await press('Apply');assert.equal(await input.getAttribute('aria-invalid'),'true');assert.equal(await stored(),priorStored);
  await input.fill('1.5');await press('Apply');assert.equal(await input.getAttribute('aria-invalid'),'true');
  await input.fill('17');await press('Apply');assert.equal(await stored(),17);
  await press('Reset to default');assert.equal(await input.inputValue(),'10000000');assert.equal(await stored(),10000000);
  if(amount!==10000000){await input.fill(String(amount));await press('Apply');}
  assert.equal(await stored(),amount);
  await p.shot('starting-credits-settings-'+(phone?'phone':'desktop')+'-'+amount);console.log('PASS title Settings input, validation and default reset',amount);
  await press('Back');await p.reload();await boot();
  input=await settings();assert.equal(await input.inputValue(),String(amount));await press('Back');
  await press('Begin story');await p.skipStory();
  const start=await p.evaluate(()=>({story:VB.G.story,credits:VB.G.credits,grant:VB.G.flags.startingCreditsGrant,pref:VB.G.startingCredits}));
  assert.equal(start.story,0);assert.deepEqual(start.grant,{pending:true});assert.equal(start.pref,amount);assert.equal(start.credits,0,'no award before tutorial');console.log('PASS actual fresh campaign pre-award',JSON.stringify(start));
  for(const f of ['bot.js',...(phone?['touchbot.js']:[]),'pilot.js']){await p.addScriptTag({path:path.join(__dirname,f)});if(f==='bot.js')await p.waitForFunction(()=>window.B?.inp);}
  const result=await p.evaluate(async()=>{const L=await PILOT;const r=await L.play(1,400000,1500);const {rpgState}=await import('/js/rpg.js');return {done:r.done,now:r.now,t:r.t,story:VB.G.story,credits:VB.G.credits,grant:VB.G.flags.startingCreditsGrant,first:VB.G.flags.convergence?.first,objective:VB.missions.objective(),paid:rpgState().stats['cr.starting-credits']||0};});
  console.log('TUTORIAL',JSON.stringify(result));assert.ok(result.done,JSON.stringify(result.now));assert.equal(result.story,1);assert.notEqual(result.first,true);assert.match(result.objective?.text||'',/Brannik/);assert.deepEqual(result.grant,{amount});assert.equal(result.paid,amount);assert.ok(result.credits>=amount+400,'ordinary chapter reward preserved');
  await p.reload();await boot();input=await settings();await input.fill('99');await press('Apply');assert.equal(await stored(),99);await press('Back');await press('Continue');await p.waitForTimeout(350);await p.sim(.25);
  const resumed=await p.evaluate(()=>({story:VB.G.story,credits:VB.G.credits,grant:VB.G.flags.startingCreditsGrant,pref:VB.G.startingCredits,first:VB.G.flags.convergence?.first,objective:VB.missions.objective()}));
  assert.equal(resumed.story,1);assert.notEqual(resumed.first,true);assert.match(resumed.objective?.text||'',/Brannik/);assert.equal(resumed.credits,result.credits);assert.deepEqual(resumed.grant,{amount});assert.equal(resumed.pref,99);
  assert.equal(p.errs.length,0);
  console.log('PASS ordinary tutorial, amount',amount,'preference persisted, actual Continue and later setting no duplicate');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
