// Focused acceptance of the renewal recap and recorded return explanation.
// A saved stage-seven court record and direct nearby placement are declared
// fixtures; the player uses the actual key/touch action and dialogue controls.
const assert=require('node:assert/strict'),phone=process.argv.includes('phone');
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const fixture=await p.evaluate(async phone=>{
  const {COURT_SPOTS}=await import('/js/habes-court.js'),{height}=await import('/js/habes-data.js'),{solid}=await import('/js/world.js');
  const c={step:7,seen:31,marriage:phone?'refuse':'letters',pilots:phone?'refuse':'seat',order:phone?'publish':'quiet'};
  VB.G.flags.habes={step:7,evidence:15,choice:'audit'};
  VB.G.flags.habesCourt=c;VB.G.credits=5000;
  await VB.spawnAt('glassmere','habes');
  return {c,spot:COURT_SPOTS.council};
 },phone);
 await p.settleScene();
 const prompt=await p.evaluate(async([x,z])=>{
  const {height}=await import('/js/habes-data.js'),{solid}=await import('/js/world.js'),y=height(x,z);
  if(solid(x,y+1,z,.32,.8).length)throw Error('invalid seeded court standing point');
  VB.G.api.placeAtPoint(x,y+.05,z);for(let n=0;n<20;n++)VB.step(1/30);VB.draw();
  return B.prompt();
 },fixture.spot);
 assert.match(prompt,/Convene the renewal council/);
 console.log('Fixture',phone?'phone':'desktop',JSON.stringify(fixture),prompt);
 async function tap(el){await el.waitFor({timeout:8000});await wait(150);if(phone)await el.tap();else await el.click();await run(.13);await wait(120);}
 const open=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(250);for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await tap(p.locator('.talk .next'));return p.locator('.talk .say').innerText();};
 const check=text=>{
  assert.match(text,phone?/refused a public betrothal/:/letters remain on record/);
  assert.match(text,phone?/without a formal role or council seat/:/pilots’ chair stands/);
  assert.match(text,phone?/unsigned order hangs in the public gallery/:/unsigned order remains sealed/);
  assert.ok(!/written role without a council vote/.test(text),'recap must not grant the unchosen role');
 };
 const line=await open();check(line);
 await tap(p.locator('.talk .opts button').filter({hasText:'Close the council'}));
 const closed=await p.evaluate(()=>({flags:VB.G.flags.habesCourt,credits:VB.G.credits,notes:VB.G.journal.log.map(l=>l.text)}));
 assert.deepEqual(closed.flags,{...fixture.c,step:8});
 assert.equal(closed.credits,7200);
 const recorded=closed.notes.find(t=>t.startsWith('The Written Balance:'));
 assert.ok(recorded);check(recorded);
 const after=await open();check(after);
 assert.equal(await p.locator('.talk .opts button').filter({hasText:'Close the council'}).count(),0,'closed account cannot repurchase or revise');
 await tap(p.locator('.talk header button'));
 assert.equal(await p.evaluate(()=>VB.G.credits),7200);
 p.ok(!p.errs.length,'actual '+(phone?'touch':'keyboard')+' renewal and revisit show exact decisions; no duplicate credits or page errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
