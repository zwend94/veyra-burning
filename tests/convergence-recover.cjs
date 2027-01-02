// Failure and older saves: dying in a fight, losing the ship you escort, closing a conversation, a finished chapter in a save,
// setting a chapter aside, and what stays open meanwhile. Placement is direct here; convergence-play.cjs is the ordinary-input run.
require('./lib.cjs').run(async p => {
  const at = (kind, i, where, first = true) => p.evaluate(async ([kind, i, where, first]) => {
    const { G, missions } = VB, C = await import('/js/convergence-state.js'); G.story = 1; G.flags.convergence = { v: 1, ...(first ? { first } : {}), heard: true, done: C.KINDS.slice(0, C.KINDS.indexOf(kind)), picks: { witness: 'public', varrow: 'driven' }, resolution: null };
    VB.spawnAt(where); await new Promise(r => setTimeout(r, 900)); missions.start(0, { job: { kind, seed: 1, i } }); for (let j = 0; j < 15; j++) VB.step(1 / 30);
    window.R = { run: s => { for (let j = 0; j < s * 30; j++) VB.step(1 / 30); }, wait: ms => new Promise(r => setTimeout(r, ms)), job: () => missions.jobObjective(), mark: () => missions.markers().find(m => m.kind === 'job'),
      fly(q) { if (G.mode === 'foot') VB.enter(G.vehicles.find(v => v.owned)); G.veh.pos.copy(q); G.veh.vel.set(0, 0, 0); G.veh.thr = 0; VB.P.pos.copy(q); }, near: n => G.ents.filter(e => e.name === n && e.alive) };
  }, [kind, i, where, first]);

  await at('cv_kharuun', 2, 'ashwater');
  const died = await p.evaluate(async () => {
    const { G, P } = VB, m = R.mark(), foes = () => G.ents.filter(e => e.alive && e.type === 'thug').length, o = { step: R.job().text }; G.api.placeAtPoint(m.pos.x - 12, m.pos.y + .5, m.pos.z); R.run(.5); o.foes = foes();
    P.hit(9999); for (let i = 0; i < 40 && !VB.ui.isOpen(); i++) { R.run(.1); await R.wait(60); } o.dead = !P.alive; await R.wait(400); const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && /back up|respawn|continue|try again|wake/i.test(b.innerText)); o.button = b?.innerText; b?.click();
    for (let i = 0; i < 30 && !P.alive; i++) { await R.wait(100); R.run(.1); } await R.wait(500); R.run(.5); o.alive = P.alive; o.after = R.job()?.text; o.picks = G.flags.convergence.picks.witness; o.where = [G.zone, G.mode];
    if (G.zone !== 'kharuun') { VB.spawnAt('ashwater'); await R.wait(900); } G.api.placeAtPoint(m.pos.x - 12, m.pos.y + .5, m.pos.z); R.run(.6); o.again = foes(); return o;
  });
  p.ok(died.foes === 3 && died.dead && died.alive && died.after === died.step && died.picks === 'public' && died.again === 3, 'dying at the pod keeps the chapter, its step and its choices, and the fight is set again: ' + JSON.stringify(died));

  await at('cv_lane', 0, 'halden');
  const lost = await p.evaluate(async () => {
    const { G } = VB, o = {}; R.fly(G.api.playerPos()); VB.setZone('space'); R.run(.2); const at = R.mark().pos.clone(); R.fly(at.clone().add({ x: 0, y: 60, z: 260 })); R.run(1); o.ship = R.near('New Hope').length; o.text = R.job().text;
    R.near('New Hope')[0].hit(99999, null); R.run(1); o.after = R.job().text; o.gone = R.near('New Hope').length; R.fly(at.clone().add({ x: 0, y: 60, z: 260 })); R.run(8); o.again = R.near('New Hope').length; o.hull = R.near('New Hope')[0]?.hull; return o;
  });
  p.ok(lost.ship === 1 && /Hold the lane/.test(lost.text) && /^Join/.test(lost.after) && lost.gone === 0 && lost.again === 1, 'losing the ship sets the crossing out again, not the campaign back: ' + JSON.stringify(lost));

  await at('cv_arrivals', 4, 'halden');
  const shut = await p.evaluate(async () => {
    const o = {}; R.fly(VB.G.api.playerPos()); VB.setZone('space'); R.run(.2); R.fly(R.mark().pos.clone().add({ x: 0, y: 20, z: 110 })); for (let i = 0; i < 40 && !VB.ui.isOpen(); i++) R.run(.1); o.open = VB.ui.isOpen(); await R.wait(400);
    document.querySelector('.talk header button').click(); await R.wait(60); o.closed = !VB.ui.isOpen(); for (let i = 0; i < 90 && !VB.ui.isOpen(); i++) { VB.G.veh.pos.copy(R.mark().pos).z += 110; R.run(.1); } o.again = VB.ui.isOpen(); document.querySelector('.talk header button')?.click(); return o;
  });
  p.ok(shut.open && shut.closed && shut.again, 'leaving the recorder half way plays it again: ' + JSON.stringify(shut));

  const spent = await p.evaluate(async () => { const { G, missions } = VB; G.flags.convergence.done = ['cv_arrivals']; const c = G.credits; missions.start(0, { job: { kind: 'cv_arrivals', seed: 1, i: 6 } }); R.run(.5); return { job: missions.jobTitle?.() ?? null, same: G.credits === c, next: missions.objective()?.text }; });
  p.ok(!spent.job && spent.same && /Water, Signed For/.test(spent.next), 'a finished chapter in a save is not played or paid again: ' + JSON.stringify(spent));

  const opener = () => p.evaluate(async () => {
    const { G, missions } = VB; VB.spawnAt('ashwater'); await R.wait(900); R.run(.5); const hs = G.handles.filter(h => h.zone === 'kharuun' && /Hadda/.test(h.label)); const h = hs[0]; G.api.placeAtPoint(h.pos.x + 1.5, h.pos.y + .3, h.pos.z); R.run(.2); h.f(); await R.wait(400);
    for (let i = 0; i < 5; i++) document.querySelector('.talk button.next:not([hidden])')?.click(); const b = [...document.querySelectorAll('.talk .opts button')].find(b => /What do you need/.test(b.innerText)); const o = { found: !!b, off: b?.disabled, away: missions.away()?.objective()?.title }; document.querySelector('.talk header button')?.click(); return o;
  });
  await p.evaluate(() => { VB.G.flags.convergence = { v: 1, first: true, heard: true, done: [], picks: {}, resolution: null }; VB.missions.start(); }); const held = await opener();
  p.ok(held.found && !held.off && !held.away, 'for a new player Kharuun and its own campaign are open, with its own HUD: ' + JSON.stringify(held));
  const side = await p.evaluate(async () => {
    const { G, missions } = VB, o = {}; VB.spawnAt('halden'); R.run(.2); G.flags.convergence = { v: 1, first: true, heard: true, done: ['cv_arrivals'], picks: {}, resolution: null }; missions.start(0, { job: { kind: 'cv_kharuun', seed: 1, i: 3 } }); R.run(.2);
    o.was = R.job().text; missions.abandonJob(); R.run(8); o.free = !missions.jobTitle(); o.quiet = !VB.ui.isOpen(); o.lead = missions.objective().text; missions.talkTo('odessa'); await R.wait(400);
    for (const re of [/The New Hope/, /Water, Signed For/]) { for (let i = 0; i < 4; i++) document.querySelector('.talk button.next:not([hidden])')?.click(); [...document.querySelectorAll('.talk .opts button')].find(b => re.test(b.innerText))?.click(); await R.wait(400); R.run(.2); } o.back = R.job()?.text; return o;
  });
  p.ok(side.free && side.quiet && /Water, Signed For/.test(side.lead) && side.back === side.was, 'a chapter set aside frees the job slot, does not nag, and resumes where it was: ' + JSON.stringify(side));
  await p.evaluate(() => { VB.G.story = 3; VB.G.joined = true; delete VB.G.flags.convergence; VB.missions.start(); }); const old = await opener();
  const mine = await p.evaluate(() => { VB.spawnAt('halden'); VB.step(.1); return { o: VB.missions.objective()?.title }; });
  p.ok(old.found && !old.off && !old.away && mine.o && !/Convergence/.test(mine.o), 'an older, further save keeps its own campaign and every opening: ' + JSON.stringify({ old, mine }));
}).catch(e => { console.log(e); process.exit(1); });
