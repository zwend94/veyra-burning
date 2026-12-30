// A deferred world over a real network: a failed scene download leaves the
// player in place and playable, a retry arrives, and Continue restores a save
// made there after a full page reload.
require('./lib.cjs').run(async p => {
  const state = () => p.evaluate(() => { for (let i = 0; i < 30; i++) VB.step(1 / 60); VB.draw(); const { G, P } = VB; return { zone: G.zone, mode: G.mode, last: G.last, alive: P.alive, credits: G.credits, busy: !!G.crossing, y: Math.round(P.pos.y) }; });
  const travel = () => p.evaluate(() => Promise.resolve(VB.spawnAt('crownwater', 'elyndra')).then(r => r !== false));
  const before = await state();
  let deny = true, requests = 0;
  await p.route('**/js/elyndra-scene.js*', r => { requests++; return deny ? r.abort() : r.continue(); });
  p.ok(await travel() === false && requests === 1, 'the refused download is reported to the caller');
  const held = await state();
  p.ok(JSON.stringify(held) === JSON.stringify(before), 'the player stays where they were ' + JSON.stringify(held));
  deny = false;
  p.ok(await travel() && requests === 2, 'the retry fetches the scene again');
  await p.evaluate(() => { VB.G.credits = 1234; VB.G.api.save(); });
  const there = await state();
  p.ok(there.zone === 'elyndra' && there.last === 'crownwater' && there.alive && !there.busy, 'arrived at Crownwater ' + JSON.stringify(there));
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.getByRole('button', { name: 'Continue', exact: true }).click();
  await p.waitForFunction(() => VB.G.zone === 'elyndra' && VB.G.mode === 'foot', null, { polling: 100, timeout: 30000 });
  const back = await state();
  p.ok(JSON.stringify(back) === JSON.stringify(there), 'Continue restores the same place and purse ' + JSON.stringify(back));
}, { w: 960, h: 540 }).catch(e => { console.error(e); process.exit(1); });
