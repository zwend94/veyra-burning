// Actual phone controls on the production transport service; positioning next to
// the stand is a fixture shortcut, board/drive/exit/reboard use visible controls.
const path = require('path');
require('./lib.cjs').run(async p => {
  for (const file of ['bot.js', 'touchbot.js']) await p.addScriptTag({ path: path.join(__dirname, file) });
  await p.evaluate(async () => { await VB.spawnAt('glassmere', 'habes'); VB.G.credits = 5000; });
  await p.evaluate(async () => { const { height } = await import('/js/habes-data.js'); VB.P.body.p.set(45, height(45, 90) + 1, 82); VB.P.pos.copy(VB.P.body.p); });
  let v = false;
  for (let i = 0; i < 40 && !v; i++) { await p.sim(.25); await p.waitForTimeout(100); v = await p.evaluate(() => VB.G.vehicles.some(v => v.type === 'transport-ground-street-taxi')); }
  p.ok(v, 'phone taxi promoted');
  await p.evaluate(() => { const v = VB.G.vehicles.find(v => v.type === 'transport-ground-street-taxi'); VB.P.body.p.set(v.pos.x+2,v.pos.y-v.D.rest+.05,v.pos.z); VB.P.pos.copy(VB.P.body.p).y+=1.1; });
  await p.sim(.2); await p.evaluate(() => B.tap('KeyE')); await p.sim(.15);
  const reveal = async () => { for(let i=0;i<6 && !(await p.locator('.talk .opts').isVisible());i++){await p.waitForTimeout(200);const n=p.locator('.talk .next');if(await n.isVisible())await n.tap();} };
  await reveal(); const hire=p.locator('.talk .opts button').filter({hasText:/Hire for/}); await hire.first().waitFor({timeout:5000});
  await hire.first().tap(); await p.sim(.25);
  const paid=await p.evaluate(()=>VB.G.credits); p.ok(paid<5000 && await p.evaluate(()=>VB.G.mode==='drive'),'hired with visible touch prompt and button');
  const start=await p.evaluate(()=>VB.G.veh.pos.toArray());
  await p.evaluate(()=>B.key('KeyW',true)); await p.sim(2.5); await p.evaluate(()=>B.key('KeyW',false));
  p.ok(await p.evaluate(s=>VB.G.veh.pos.distanceTo(new VB.P.pos.constructor(...s))>8,start),'moved by the visible throttle');
  await p.evaluate(()=>B.tap('KeyE')); await p.sim(.4);
  p.ok(await p.evaluate(()=>VB.G.mode==='foot'),'disembarked through touch action');
  await p.evaluate(()=>B.tap('KeyE')); await p.sim(.15); await reveal();
  p.ok(await p.locator('.talk').innerText().then(t=>t.includes('Current hire')), 'current hire menu shown at parked location');
  const board=p.locator('.talk .opts button').filter({hasText:/Board/}); await board.first().waitFor({timeout:5000}); await board.first().tap(); await p.sim(.25);
  p.ok(await p.evaluate(c=>VB.G.mode==='drive'&& VB.G.credits===c,paid),'reboarded current hire at its new position without a second charge');
  p.ok(await p.evaluate(()=>B.used.act>=2 && B.used.thr===1 && !B.blocked.act),'touch action and throttle were visible and unobstructed');
  await p.shot('transport-touch-reboard');
}, {w:844,h:390,touch:true,tap:true});
