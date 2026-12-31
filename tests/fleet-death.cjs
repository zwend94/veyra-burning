// Shot down in your own craft in the middle of a fleet action: you come to in the same orbit, and the ships fight on.
const { run } = require('./lib.cjs');
run(async p => {
  await p.evaluate(async () => {
    const C = await import('/js/capital-command.js'), G = VB.G; G.story = 99; G.flags.orbit = G.flags.flown = 1; G.flags.capitalFleet = { owned: { horizon: { owned: true } }, active: 'horizon' };
    G.flags.capitalCommand = { hulls: { horizon: { wing: ['superiority', 'interceptor', 'bomber'].map((k, i) => ({ id: i + 1, k })) } }, next: 20 }; for (const h of ['aegis', 'aegis', 'aegis']) C.addEscort(G, h);
    VB.missions.start(); await VB.spawnAt('owned-capital-berth', 'space');
  });
  await p.sim(3, 1 / 20);
  await p.evaluate(() => { const f = VB.G.armada; f.begin('veyra-cordon'); f.action.at.copy(f.flag.at).x += 2600; f.setOrder('attack'); f.setOrder('attack', f.flag.ref); f.setWing('attack'); const v = VB.G.vehicles.find(q => q.owned); VB.G.api.placeAtPoint(v.pos.x + 6, v.pos.y, v.pos.z); });
  await p.sim(.3, 1 / 20); await p.keyboard.press('KeyE'); await p.sim(9, 1 / 20);
  const look = () => p.evaluate(() => { const G = VB.G, f = G.armada; return { mode: G.mode, zone: G.zone, alive: VB.P.alive, hot: f.battle.hot, phase: f.action?.phase, result: f.action?.result, armed: f.battle.vessels.filter(v => v.alive).every(v => v.stations?.list().some(e => e.alive && G.ents.includes(e))), ships: f.battle.vessels.length, foe: f.action?.foes.reduce((n, v) => n + v.hullShare, 0) }; });
  let s = await look(); for (let i = 0; i < 20 && s.phase !== 'fight'; i++) { await p.sim(1, 1 / 20); s = await look(); }
  p.ok(s.mode === 'fly' && s.phase === 'fight' && s.hot && s.armed, 'flying in the fight ' + JSON.stringify(s));
  await p.evaluate(() => { VB.P.hit(1e5); VB.P.hit(1e5); }); await p.sim(.2, 1 / 20); p.ok(!(await look()).alive, 'shot down');
  for (let i = 0; i < 40; i++) { await p.sim(.5, 1 / 20); await p.waitForTimeout(100); s = await look(); if (s.alive) break; const b = await p.$('button.btn:visible'); if (b && await b.isVisible()) { await p.shot('fleet-death'); await b.click(); } }
  await p.sim(1.5, 1 / 20); const back = await look();
  p.ok(back.alive && back.zone === 'space' && back.phase === 'fight' && !back.result && back.hot && back.armed, 'back in the same fight, every ship armed ' + JSON.stringify(back));
  await p.sim(25, 1 / 15); s = await look(); p.ok(s.result || s.foe < back.foe || s.ships !== back.ships, 'and it goes on without you ' + JSON.stringify(s));
}).then(() => process.exit(process.exitCode || 0));
