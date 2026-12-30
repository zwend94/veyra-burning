// Veyra lane traffic: a lane car beside the player is lent to a drivable copy and handed back to its lane.
const path = require('path');
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
  await p.evaluate(async () => { await VB.spawnAt('halden'); });
  const cars = async () => p.evaluate(async () => (await import('/js/metro.js')).trafficState().length);
  // go to the metro deck and wait for lane traffic to run
  await p.evaluate(async () => { const P = await import('/js/metro-plan.js'); VB.P.body.p.set((P.BLOCK.x0 + P.BLOCK.x1) / 2, P.DECK + 1, (P.BLOCK.z0 + P.BLOCK.z1) / 2); VB.P.pos.copy(VB.P.body.p); });
  let n = 0; for (let i = 0; i < 40 && !n; i++) { await p.sim(.5); await p.waitForTimeout(100); n = await cars(); }
  p.ok(n > 0, 'lane traffic running: ' + n + ' cars');
  const target = await p.evaluate(async () => (await import('/js/metro.js')).trafficState()[0]);
  await p.evaluate(t => { VB.P.body.p.set(t.x + 3, 181, t.z); VB.P.pos.copy(VB.P.body.p); }, target);
  let live = null; for (let i = 0; i < 40 && !live; i++) { await p.sim(.25); await p.waitForTimeout(120); live = await p.evaluate(() => VB.G.vehicles.some(v => v.type === 'transport-terrace-runabout')); }
  p.ok(live, 'lane car promoted to a drivable runabout');
  p.ok(await cars() === n - 1, 'its lane slot is held while the copy exists (' + await cars() + ' of ' + n + ')');
  p.ok(await p.evaluate(() => VB.G.handles.some(h => /Board the Terrace runabout/.test(h.label))), 'boarding prompt offered');
  // hire and drive it on the deck
  await p.evaluate(() => { VB.G.credits = 3000; VB.G.handles.find(h => /Board the Terrace runabout/.test(h.label)).f(); });
  for (let i = 0; i < 6 && !(await p.locator('.talk .opts').isVisible()); i++) { await p.waitForTimeout(220); const nx = p.locator('.talk .next'); if (await nx.isVisible()) await nx.click(); }
  await p.locator('.talk .opts button').filter({ hasText: /Hire for/ }).first().click(); await p.sim(.3);
  const s0 = await p.evaluate(() => VB.G.veh?.pos.clone());
  await p.evaluate(() => B.key('KeyW', true)); await p.sim(2.5); await p.evaluate(() => B.key('KeyW', false));
  const dist = await p.evaluate(s => VB.G.veh ? VB.G.veh.pos.distanceTo(s) : -1, s0);
  p.ok(dist > 5, 'hired lane car drives on the deck (' + dist.toFixed(1) + ' m)');
  await p.evaluate(() => B.tap('KeyE')); await p.sim(.4);
  // hire ends: it is handed back
  await p.evaluate(() => { VB.G.flags.econ = VB.G.flags.econ || {}; VB.G.flags.econ.clock = (VB.G.flags.econ.clock || 0) + 2000; });
  await p.sim(1.5);
  p.ok(await p.evaluate(() => !VB.G.vehicles.some(v => v.type === 'transport-terrace-runabout')), 'copy removed when the hire ends');
  let back = 0; for (let i = 0; i < 20 && back < n; i++) { await p.sim(.5); back = await cars(); }
  p.ok(back >= n - 0, 'lane car returned to traffic (' + back + ')');
  // the fixed props explain themselves
  await p.evaluate(() => { VB.P.body.p.set(-1199, 31, -1236); VB.P.pos.copy(VB.P.body.p); });
  let insp = false; for (let i = 0; i < 20 && !insp; i++) { await p.sim(.25); insp = await p.evaluate(() => VB.G.handles.some(h => /Inspect the Crew transit bus/.test(h.label))); }
  p.ok(insp, 'crew bus offers an explicit refusal');
}, { w: 960, h: 540 });
