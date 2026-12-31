// The largest fleet in its heaviest action, then the same door in and out again: draw calls, triangles, GPU objects and live
// heap stay inside the shipped budget (tests/budget.cjs; 200 MiB Low target on phone), and nothing is left behind.
// Frame cost here is script time only, on a software renderer. Arguments: desktop | phone.
const touch = process.argv[2] === 'phone', LIMIT = touch ? { draws: 210, ktris: 1460, geometries: 550, textures: 85, heap: 200 } : { draws: 225, ktris: 1460, geometries: 540, textures: 100, heap: 245 };
require('./lib.cjs').run(async p => {
  const cdp = await p.context().newCDPSession(p), heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); const h = await cdp.send('Runtime.getHeapUsage'); return Math.round((h.usedSize + (h.backingStorageSize || 0)) / 1048576); };
  await p.evaluate(async () => {
    const C = await import('/js/capital-command.js'), G = VB.G; G.story = 99; G.flags.orbit = G.flags.flown = 1; G.flags.capitalFleet = { owned: { eternity: { owned: true } }, active: 'eternity' };
    G.flags.capitalCommand = { hulls: { eternity: { mods: ['hangar'], wing: Array.from({ length: 18 }, (_, i) => ({ id: i + 1, k: ['superiority', 'bomber', 'interceptor'][i % 3] })) } }, next: 20 };
    for (const [h, n] of [['ark', 2], ['imperium', 4], ['aegis', 6], ['bastion', 6]]) for (let i = 0; i < n; i++) C.addEscort(G, h);
    VB.missions.start(); await VB.spawnAt('owned-capital-berth', 'space');
  });
  const read = async () => ({ ...await p.evaluate(() => {
    const f = VB.G.armada, i = VB.renderer.info; VB.draw();
    return { draws: i.render.calls, ktris: Math.round(i.render.triangles / 1000), geometries: i.memory.geometries, textures: i.memory.textures, ships: f.battle.vessels.length, own: f.own.length, up: f.report().wings.up, hot: f.hot };
  }), heap: await heap() });
  // What a captain really sees: the bridge, the outside and the overhead view from the wheel, worst of the three.
  const seen = async () => { const out = []; for (const v of ['bridge', 'chase', 'tactical']) { out.push(await read()); if (process.env.VB_SHOT) await p.shot(`fleet-load-${v}-${touch ? 'phone' : 'desktop'}`); if (touch) await p.getByRole('button', { name: /^View/ }).tap(); else await p.keyboard.press('KeyV'); await p.sim(.3, 1 / 12); } return out.reduce((a, b) => Object.fromEntries(Object.keys(a).map(k => [k, typeof a[k] === 'number' ? Math.max(a[k], b[k]) : b[k]]))); };
  const wheel = async () => { await p.evaluate(() => { const G = VB.G, h = G.places.find(q => q.id === 'owned-capital-berth').spots.briefCapitalHelm; G.api.placeAtPoint(h.x, h.y, h.z + 1); VB.P.camYaw = 0; }); await p.sim(.3, 1 / 12); if (touch) await p.tap('#touch [data-act="act"]'); else await p.keyboard.press('KeyE'); await p.sim(.3, 1 / 12); if (!await p.evaluate(() => document.body.classList.contains('helming'))) p.ok(false, 'could not take the wheel'); };
  const step = () => p.evaluate(() => { const f = VB.G.armada, t = []; for (let i = 0; i < 120; i++) { const a = performance.now(); f.update(1 / 30); t.push(performance.now() - a); } t.sort((a, b) => a - b); return { p50: +t[60].toFixed(2), p95: +t[114].toFixed(2), max: +t[119].toFixed(2) }; });
  await p.sim(12, 1 / 12); await wheel(); const peace = await seen(); console.log('  peace ' + JSON.stringify(peace));
  p.ok(peace.own >= (touch ? 7 : 11) && peace.own < 19, peace.own + ' of 19 ships sail at once; the rest wait in reserve');
  const laps = [];
  for (let lap = 0; lap < (+process.env.VB_LAPS || 4); lap++) {
    await p.evaluate(() => { const f = VB.G.armada; f.begin('veyra-cordon'); f.action.at.copy(f.flag.at).x += 3200; f.setOrder('attack'); f.setWing('attack'); });
    await p.sim(9, 1 / 12); await p.evaluate(() => VB.G.armada.setWing('attack')); await p.sim(5, 1 / 12);
    if (!lap) { const war = await seen(), cost = await step(); console.log('  battle ' + JSON.stringify(war) + ' script ms ' + JSON.stringify(cost)); 
      p.ok(war.hot && war.up > 3, war.ships + ' ships and ' + war.up + ' of your fighters are in it');
      for (const k of Object.keys(LIMIT)) p.ok(war[k] <= LIMIT[k], `battle ${k} ${war[k]} within ${LIMIT[k]}`);
      p.ok(cost.p95 < 8, 'the fight costs ' + cost.p50 + ' ms a step, p95 ' + cost.p95); }
    await p.evaluate(async () => { VB.G.armada.abandon(); await VB.spawnAt('halden', 'city'); }); await p.sim(2, 1 / 12);
    p.ok(await p.evaluate(() => !VB.G.armada.battle.vessels.length && !VB.G.ents.some(e => e.vessel || e.home?.faction === 'player')), 'nothing of the fleet stays behind in the city');
    await p.evaluate(async () => { await VB.spawnAt('owned-capital-berth', 'space'); }); await p.sim(12, 1 / 12); laps.push(await read()); console.log('  back ' + JSON.stringify(laps.at(-1)));
  }
  const a = laps[1], c = laps.at(-1); // the first round fills caches
  p.ok(laps.every(l => l.heap <= LIMIT.heap), 'every round stays within ' + LIMIT.heap + ' MiB');
  p.ok(c.geometries <= a.geometries * 1.08 + 12 && c.textures <= a.textures + 8 && c.heap <= a.heap + 4, laps.length + ' rounds leave no trace, live heap ' + laps.map(l => l.heap).join(', '));
}, touch ? { w: 844, h: 390, touch: true, tap: true } : { w: 960, h: 540 }).then(() => process.exit());
