// Halden Terrace street traffic, transit, shared vehicle promotion, lifecycle and mobile controls.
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

  // 2. Use the marked local stop by ordinary action, then select a destination.
  await p.evaluate(() => { VB.P.body.p.set(135, 0.5, 118); VB.P.pos.copy(VB.P.body.p); B.sim(.4); });
  p.ok(/Board Halden Transit/.test(await p.evaluate(() => B.prompt())), 'transit prompt is reachable on the pedestrian stop');
  if (touch) await p.tap('[data-act="act"]'); else await p.evaluate(() => B.tap('KeyE'));
  await p.sim(.2);
  for (let i = 0; i < 8 && !(await p.locator('.talk .opts').isVisible()); i++) {
    await p.waitForTimeout(180); const next = p.locator('.talk .next'); if (await next.isVisible()) await next.click();
  }
  await p.locator('.talk .opts button').filter({ hasText: /Concord Road North Gate/ }).first().click();
  await p.waitForTimeout(600);
  const atGate = await p.evaluate(() => ({
    x: VB.P.pos.x, z: VB.P.pos.z, mode: VB.G.mode, credits: VB.G.credits,
  }));
  p.ok(Math.hypot(atGate.x - 92, atGate.z - 60) < 4 && atGate.mode === 'foot', 'arrived at the selected local stop on foot');
  p.ok(atGate.credits === 496, 'local transit fare deducted once (4 cr)');

  // 3. Promote a street speeder through transport-runtime, hire, drive and exit it.
  await p.evaluate(async () => {
    const M = await import('/js/halden-activity.js'), c = M.haldenActivityState().cars.find(q => !q.freight);
    VB.P.body.p.set(c.pose.x + 3, .5, c.pose.z); VB.P.pos.copy(VB.P.body.p); B.sim(.4);
  });
  await p.evaluate(() => { B.tap('KeyE'); B.sim(.3); });
  let board = false;
  for (let i = 0; i < 30; i++) {
    await p.waitForTimeout(100); await p.sim(.1);
    board = await p.evaluate(() => VB.G.handles.some(h => /Board the Terrace runabout/.test(h.label) && h.pos.distanceTo(VB.P.pos) < 8));
    if (board) break;
  }
  p.ok(board, 'shared transport runtime promotes the active street car');
  if (touch) await p.tap('[data-act="act"]'); else await p.evaluate(() => B.tap('KeyE'));
  await p.sim(.3);
  for (let i = 0; i < 8 && !(await p.locator('.talk .opts').isVisible()); i++) {
    await p.waitForTimeout(180); const next = p.locator('.talk .next'); if (await next.isVisible()) await next.click();
  }
  await p.locator('.talk .opts button').filter({ hasText: /Hire for/ }).first().click();
  await p.sim(.4);
  const s0 = await p.evaluate(() => VB.G.veh?.pos.clone());
  p.ok(!!s0 && (await p.evaluate(() => VB.G.mode === 'drive')), 'boarded Terrace Runabout in drive mode');
  await p.evaluate(() => B.key('KeyW', true));
  await p.sim(1.5);
  await p.evaluate(() => B.key('KeyW', false));
  const dist = await p.evaluate(s => VB.G.veh ? VB.G.veh.pos.distanceTo(s) : 0, s0);
  p.ok(dist > 4, 'Terrace Runabout drives on Halden streets (' + dist.toFixed(1) + ' m)');
  await p.evaluate(() => B.tap('KeyE'));
  await p.sim(0.4);
  p.ok(await p.evaluate(() => VB.G.mode === 'foot'), 'exited runabout back to foot');

  // 4. District re-entry lifecycle (space -> city)
  const originalPeople = await p.evaluate(() => VB.G.places.find(q => q.id === 'halden').people.length);
  await p.evaluate(async () => { await VB.setZone('space'); });
  await p.sim(0.5);
  const offCity = await p.evaluate(async () => (await import('/js/halden-activity.js')).haldenActivityState());
  p.ok(offCity === null, 'Halden activity released on leaving city');
  await p.evaluate(async () => { await VB.spawnAt('halden'); });
  await p.sim(0.6);
  const reEntered = await p.evaluate(async () => {
    const state = (await import('/js/halden-activity.js')).haldenActivityState(), pl = VB.G.places.find(q => q.id === 'halden');
    return { shown: state?.shown, workers: state?.workers.length, people: pl.people.length };
  });
  p.ok(reEntered.shown && reEntered.workers === 6 && reEntered.people === originalPeople, 'Halden activity re-mounts without retaining station actors');
}, touch ? { w: 390, h: 844, touch: true, tap: true } : { w: 960, h: 540 });
