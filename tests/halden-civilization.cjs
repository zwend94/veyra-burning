// Ordinary desktop/touch input: occupational talk, freight, a garage sale, taxi destination travel and Continue.
const path = require('path'), touch = process.argv[2] === 'phone';
require('./lib.cjs').run(async p => {
  const wait = ms => p.waitForTimeout(ms), press = async sel => { await (touch ? p.tap(sel) : p.click(sel)); await wait(180); };
  const act = async () => { if (touch) await p.tap('[data-act="act"]'); else await p.evaluate(() => B.tap('KeyE')); await p.evaluate(() => B.sim(.2)); await p.waitForTimeout(260); };
  const options = async () => {
    for (let i = 0; i < 8 && !await p.locator('.talk .opts').isVisible(); i++) {
      await wait(180); const next = p.locator('.talk .next'); if (await next.isVisible()) await next.click();
    }
    const shown = await p.locator('.talk .opts').isVisible();
    if (!shown) console.log('transport-dialogue', await p.evaluate(() => ({ prompt: B.prompt(), heat: VB.G.heat, mode: VB.G.mode, zone: VB.G.zone, text: document.body.innerText.slice(-500) })));
    p.ok(shown, 'conversation options are visible');
  };
  const closeTalk = async () => {
    const leave = p.locator('.talk header button').filter({ hasText: /^Leave$/ });
    if (await leave.isVisible()) await press('.talk header button:has-text("Leave")');
  };
  const walkHandle = async label => p.evaluate(async label => {
    const pilot = await PILOT, h = VB.G.handles.find(q => q.label === label);
    if (!h) return false;
    const reached = await pilot.walk(() => ({ x: h.pos.x, y: h.pos.y, z: h.pos.z }), () => B.prompt().includes(label), 180);
    for (const k of ['KeyW', 'ShiftLeft']) B.key(k, false);
    return reached;
  }, label);
  const stageHandle = label => p.evaluate(async label => {
    const { placePlayer } = await import('/js/player.js'), h = VB.G.handles.find(q => q.label === label);
    if (!h || h.pos.y > 100) return false;
    placePlayer(h.pos.x, h.pos.y, h.pos.z, 0); B.sim(.5);
    return B.prompt().includes(label);
  }, label);

  if (!(await p.evaluate(() => !!window.B))) await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
  await p.waitForFunction(() => window.B && B.inp);
  if (touch) await p.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
  await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });

  await p.evaluate(() => {
    VB.G.story = 99; VB.G.flags.flown = 1; VB.G.credits = 3000; VB.G.heat = 0; VB.G.joined = false; VB.G.quality = 0; VB.remake();
    VB.spawnAt('halden');
  });
  await p.evaluate(() => { for (let i = 0; i < 300 && !VB.G.handles.some(h => /freight/.test(h.label)); i++) VB.step(1 / 30); });

  p.ok(await walkHandle('Ask Ilo Brenn about the freight'), 'walks to the apron porter with ordinary input');
  await act(); await options();
  p.ok(/count freight|checkpoint chalk/i.test(await p.locator('.talk .say').textContent()), 'porter explains the live freight work');
  await closeTalk();

  p.ok(await walkHandle('Browse the speeder yard'), 'walks to the existing vehicle sales line');
  await act(); await options();
  const sale = p.locator('.talk .opts .btn').filter({ hasText: /Buy / }).first();
  const buyCredits = await p.evaluate(() => VB.G.credits);
  await sale.click(); await p.waitForTimeout(350);
  const bought = await p.evaluate(() => ({ credits: VB.G.credits, cars: VB.G.flags.garage?.cars || [] }));
  p.ok(bought.credits < buyCredits && bought.cars.length === 1, 'existing garage sale records a real vehicle');

  await p.evaluate(async () => {
    const B = await import('/js/vehicle-berths.js'), y = B.haldenBerthState();
    if (y) y.clock = 7;
    for (let i = 0; i < 5; i++) VB.step(1 / 30);
  });
  p.ok(await stageHandle('Check the freight manifest'), 'arrives at the docked freight curb fixture');
  await act(); await options();
  p.ok(/machine stock|freight/i.test(await p.locator('.talk .say').textContent()), 'freight delivery exposes its current manifest');
  await closeTalk();

  p.ok(await stageHandle('Board the Halden air taxi'), 'arrives at the docked passenger cab fixture');
  await act(); await options();
  const before = await p.evaluate(() => ({ credits: VB.G.credits, flags: Object.keys(VB.G.flags).sort() }));
  await p.locator('.talk .opts .btn').filter({ hasText: /Ride to The Anchorage/ }).click();
  await p.waitForFunction(() => !VB.G.frozen && VB.P.pos.distanceTo(VB.G.api.place('anchorage').pos) < 180, null, { polling: 100, timeout: 10000 });
  const arrived = await p.evaluate(() => ({
    credits: VB.G.credits, mode: VB.G.mode, last: VB.G.last,
    x: VB.P.body.p.x, y: VB.P.body.p.y, z: VB.P.body.p.z,
    flags: Object.keys(VB.G.flags).sort(),
  }));
  p.ok(arrived.credits < before.credits && arrived.mode === 'foot' && Math.abs(arrived.y - 30) < 1, 'taxi charges once and arrives on the approved district deck');
  p.ok(JSON.stringify(arrived.flags) === JSON.stringify(before.flags), 'taxi travel adds no save fields');
  const usedStick = touch && await p.evaluate(() => !!B.used.stick);
  await p.evaluate(() => VB.G.api.save());
  await p.reload();
  await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.getByRole('button', { name: 'Continue', exact: true }).click();
  await p.waitForFunction(() => VB.G.mode === 'foot', null, { polling: 100, timeout: 10000 });
  const restored = await p.evaluate(() => ({ credits: VB.G.credits, cars: VB.G.flags.garage?.cars?.length || 0, near: VB.G.api.placeAt(VB.P.pos)?.id, y: VB.P.body.p.y }));
  p.ok(restored.credits === arrived.credits && restored.cars === 1 && restored.near === 'anchorage' && Math.abs(restored.y - 30) < 1, 'Continue restores fare, vehicle and destination ' + JSON.stringify(restored));
  if (touch) p.ok(usedStick, 'native touch joystick drove the journey approach');

  // Stage only the interplanetary boundary so the real lifecycle hooks run,
  // in addition to the ordinary fare/garage/Continue route above.
  await p.evaluate(async () => { await VB.spawnAt('halden'); for (let i = 0; i < 5; i++) VB.step(1 / 30); });
  const mounted = await p.evaluate(async () => {
    const b = await import('/js/vehicle-berths.js'), a = await import('/js/halden-activity.js'), y = b.haldenBerthState();
    if (!y || !a.haldenActivityState()) return false;
    const disposed = new Set();
    for (const m of y.figureRoot.children) {
      for (const item of [m, m.geometry, m.material, m.customDepthMaterial])
        item.addEventListener('dispose', () => disposed.add(item));
    }
    window.haldenLifecycleWitness = { root: y.figureRoot, group: y.group, disposed, actors: a.haldenActivityState().workers.map(w => w.actor) };
    return y.figureRoot.children.length === 4;
  });
  p.ok(mounted, 'four actual passenger figure pools mounted');
  await p.evaluate(async () => { await VB.setZone('space'); VB.step(1 / 30); });
  const exited = await p.evaluate(async () => {
    const b = await import('/js/vehicle-berths.js'), a = await import('/js/halden-activity.js'), w = window.haldenLifecycleWitness;
    return { empty: w.root.children.length === 0, detached: !w.root.parent && !w.group.parent, disposed: w.disposed.size,
      mounts: !!b.haldenBerthState() || !!a.haldenActivityState(),
      oldActors: VB.G.places.find(p => p.id === 'halden').people.filter(q => w.actors.includes(q)).length };
  });
  p.ok(exited.empty && exited.detached && exited.disposed === 10 && !exited.mounts && exited.oldActors === 0, 'offworld releases owned figure resources and old actors ' + JSON.stringify(exited));
  await p.evaluate(async () => { await VB.spawnAt('halden'); for (let i = 0; i < 5; i++) VB.step(1 / 30); });
  const returned = await p.evaluate(async () => {
    const b = await import('/js/vehicle-berths.js'), a = await import('/js/halden-activity.js'), y = b.haldenBerthState(), s = a.haldenActivityState(), w = window.haldenLifecycleWitness;
    const result = { fresh: y?.figureRoot !== w.root && y?.figureRoot.children.length === 4, actors: s?.workers.length,
      duplicate: s?.pl.people.filter(q => w.actors.includes(q)).length, salesHandles: VB.G.handles.filter(h => /Browse the speeder yard/.test(h.label)).length };
    delete window.haldenLifecycleWitness; return result;
  });
  p.ok(returned.fresh && returned.actors === 6 && !returned.duplicate && returned.salesHandles === 1, 're-entry mounts one fresh yard and occupational roster ' + JSON.stringify(returned));
}, touch ? { w: 390, h: 844, touch: true, tap: true } : { w: 1280, h: 720 });
