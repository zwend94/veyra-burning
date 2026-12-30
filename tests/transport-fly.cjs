// A landed craft on Kharuun (ore lighter) is hired, flown on the freighter hull's handling, landed, and handed back.
const path = require('path');
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
  await p.evaluate(async () => { await VB.spawnAt('ashwater', 'kharuun'); });
  await p.evaluate(async () => { const { height } = await import('/js/khland.js'); VB.P.body.p.set(532, height(532, 426) + 1, 426 - 14); VB.P.pos.copy(VB.P.body.p); });
  const find = () => p.evaluate(() => VB.G.vehicles.find(v => !v.ground && v.D?.name === 'Ore lighter')?.type);
  let t = null; for (let i = 0; i < 40 && !t; i++) { await p.sim(.25); await p.waitForTimeout(120); t = await find(); }
  p.ok(t === 'freighter', 'ore lighter promoted onto the freighter hull (' + t + ')');
  await p.evaluate(() => { VB.G.credits = 5000; VB.P.body.p.copy(VB.G.vehicles.find(v => v.D?.name === 'Ore lighter').pos).y += 1; VB.P.pos.copy(VB.P.body.p); VB.G.handles.find(h => /Board the Ore lighter/.test(h.label)).f(); });
  for (let i = 0; i < 6 && !(await p.locator('.talk .opts').isVisible()); i++) { await p.waitForTimeout(220); const n = p.locator('.talk .next'); if (await n.isVisible()) await n.click(); }
  await p.locator('.talk .opts button').filter({ hasText: /Hire for/ }).first().click(); await p.sim(.3);
  p.ok(await p.evaluate(() => VB.G.mode === 'fly' && VB.G.veh?.D?.name === 'Ore lighter'), 'hired craft boarded in flight mode');
  const s0 = await p.evaluate(() => VB.G.veh.pos.clone());
  await p.evaluate(() => B.key('KeyW', true)); await p.sim(4); await p.evaluate(() => B.key('KeyW', false));
  const r = await p.evaluate(s => ({ d: VB.G.veh.pos.distanceTo(s), speed: VB.G.veh.vel.length() }), s0);
  p.ok(r.d > 30 && r.speed > 5, 'lighter flies under throttle (' + r.d.toFixed(1) + ' m, ' + r.speed.toFixed(1) + ' m/s)');
  await p.settleScene?.(); await p.shot('transport-ore-lighter-flight');
  // land with the ordinary land command, then get out
  await p.evaluate(() => { VB.G.veh.vel.set(0, 0, 0); VB.G.veh.thr = 0; });
  await p.evaluate(() => B.tap('KeyE')); await p.sim(1);   await p.sim(5); 
  await p.evaluate(() => B.tap('KeyE')); await p.sim(.6);
  const out = await p.evaluate(() => ({ mode: VB.G.mode, still: VB.G.vehicles.some(v => v.D?.name === 'Ore lighter') }));
  p.ok(out.mode === 'foot' && out.still, 'landed, got out (' + out.mode + ')');
  await p.evaluate(() => { VB.G.flags.econ = VB.G.flags.econ || {}; VB.G.flags.econ.clock = (VB.G.flags.econ.clock || 0) + 2000; });
  await p.sim(.6);
  p.ok(await p.evaluate(() => !VB.G.vehicles.some(v => v.D?.name === 'Ore lighter')), 'hire ended: craft handed back, lease released');
}, { w: 960, h: 540 });
