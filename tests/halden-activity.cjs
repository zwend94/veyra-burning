// Halden Terrace civilian simulation, public transit, vehicle access, re-entry, and mobile controls.
const path = require('path');
const touch = process.argv.includes('phone') || process.argv.includes('touch');
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
  await p.evaluate(async () => { VB.G.credits = 500; await VB.spawnAt('halden'); });
  await p.sim(1.0);

  // 1. Verify Halden activity mounted: speeder traffic, occupational workers, transit stops
  const init = await p.evaluate(async () => {
    const m = await import('/js/halden-activity.js');
    const st = m.haldenActivityState();
    return st ? { cars: st.cars.length, workers: st.workers.length, shown: st.shown } : null;
  });
  p.ok(init && init.cars === 5 && init.workers === 6 && init.shown, 'Halden traffic, freight & occupational workers active');

  // 2. Walk to East Arrival Gate transit stop, board, select Broken Compass & Market, verify arrival & fare
  await p.evaluate(() => { VB.P.body.p.set(268, 0.5, 144); VB.P.pos.copy(VB.P.body.p); });
  await p.sim(0.4);
  await p.evaluate(() => {
    const h = VB.G.handles.find(q => /Board Halden Transit \(East Arrival Gate\)/.test(q.label));
    if (h) h.f();
  });
  for (let i = 0; i < 6 && !(await p.locator('.talk .opts').isVisible()); i++) await p.waitForTimeout(200);
  await p.locator('.talk .opts button').filter({ hasText: /Broken Compass/ }).first().click();
  await p.sim(0.8);
  const atCompass = await p.evaluate(() => ({
    x: VB.P.pos.x, z: VB.P.pos.z, mode: VB.G.mode, credits: VB.G.credits,
  }));
  p.ok(Math.hypot(atCompass.x - 135, atCompass.z - 118) < 4 && atCompass.mode === 'foot', 'arrived at Broken Compass & Market on foot');
  p.ok(atCompass.credits === 496, 'local transit fare deducted (4 cr)');

  // 3. Hail & drive Terrace Runabout from East Arrival Gate
  await p.evaluate(() => { VB.P.body.p.set(268, 0.5, 144); VB.P.pos.copy(VB.P.body.p); });
  await p.sim(0.4);
  await p.evaluate(() => {
    const h = VB.G.handles.find(q => /Board Halden Transit \(East Arrival Gate\)/.test(q.label));
    if (h) h.f();
  });
  for (let i = 0; i < 6 && !(await p.locator('.talk .opts').isVisible()); i++) await p.waitForTimeout(200);
  await p.locator('.talk .opts button').filter({ hasText: /Hail Terrace Runabout/ }).first().click();
  await p.sim(0.4);
  const s0 = await p.evaluate(() => VB.G.veh?.pos.clone());
  p.ok(!!s0 && (await p.evaluate(() => VB.G.mode === 'drive')), 'boarded Terrace Runabout in drive mode');
  if (touch) {
    await p.evaluate(() => { VB.inp.thr = 1; });
    await p.sim(1.5);
    await p.evaluate(() => { VB.inp.thr = null; });
  } else {
    await p.evaluate(() => B.key('KeyW', true));
    await p.sim(1.5);
    await p.evaluate(() => B.key('KeyW', false));
  }
  const dist = await p.evaluate(s => VB.G.veh ? VB.G.veh.pos.distanceTo(s) : 0, s0);
  p.ok(dist > 4, 'Terrace Runabout drives on Halden streets (' + dist.toFixed(1) + ' m)');
  await p.evaluate(() => B.tap('KeyE'));
  await p.sim(0.4);
  p.ok(await p.evaluate(() => VB.G.mode === 'foot'), 'exited runabout back to foot');

  // 4. District re-entry lifecycle (space -> city)
  await p.evaluate(async () => { await VB.setZone('space'); });
  await p.sim(0.5);
  const offCity = await p.evaluate(async () => (await import('/js/halden-activity.js')).haldenActivityState());
  p.ok(offCity === null, 'Halden activity released on leaving city');
  await p.evaluate(async () => { await VB.spawnAt('halden'); });
  await p.sim(0.6);
  const reEntered = await p.evaluate(async () => (await import('/js/halden-activity.js')).haldenActivityState()?.shown);
  p.ok(reEntered === true, 'Halden activity cleanly re-mounted on district re-entry');
}, { w: touch ? 390 : 960, h: touch ? 844 : 540, touch });
