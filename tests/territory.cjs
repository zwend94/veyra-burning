// Contested districts in the real game: a district freed by fixture, an arrangement chosen by talking, the warning,
// the two waves and the officer, then a post lost by neglect and taken back for nothing, across a save.
require('./lib.cjs').run(async p => {
  p.on('console', m => { if (/^walk/.test(m.text())) console.log(m.text()); });
  await p.evaluate(async () => {
    const { G, P } = VB; window.L = await import('/js/liberation.js');
    G.story = 99; VB.missions.start(); G.joined = true; for (const k of ['met_blade', 'met_hush', 'met_bulwark', 'met_marksman', 'met_wisp', 'met_baton']) G.flags[k] = 1;
    G.flags.posts = { halden: 7 }; VB.spawnAt('halden');
    const { rng } = await import('/js/core.js');
    window.W = {
      async defend(relay) { let x = .001; while ((rng(Math.floor(x * 1e9))() < .5) !== relay) x += .001; const real = Math.random; Math.random = () => x; VB.missions.talkTo('tamsin'); await W.wait(200); const got = await W.click(/Defend/); Math.random = real; W.run(.5); return got; },
      wait: ms => new Promise(r => setTimeout(r, ms)), run(s, safe = true) { for (let i = 0; i < s * 30; i++) { if (safe) P.hp = P.maxHp; if (!G.frozen) VB.step(1 / 30); } },
      async click(re) { for (let i = 0; i < 16; i++) { const b = [...document.querySelectorAll('.talk button.opt')].find(b => b.offsetParent && !b.disabled && re.test(b.innerText)); if (b) { b.click(); await W.wait(120); W.run(.1); return b.innerText.replace(/\s+/g, ' '); } const next = [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent), all = [...document.querySelectorAll('.talk button.opt')].filter(b => b.offsetParent); (next || (all.length === 1 && all[0]))?.click?.(); await W.wait(100); } return null; },
      async close() { for (let i = 0; i < 6 && VB.ui.isOpen(); i++) { (await W.click(/Move along|Good luck|Leave|Not yet|Go on/)) || VB.ui.close?.(); } },
      obj: () => { const q = VB.missions.jobObjective(); return q && `${q.title}: ${q.text}${q.sub ? ' [' + q.sub + ']' : ''}`; },
      go(v) { P.body.p.set(v.x, v.y + .1, v.z); P.body.v.set(0, 0, 0); P.pos.set(v.x, v.y + 1.1, v.z); },
      mark: () => VB.missions.markers().find(m => m.kind === 'job'), use: re => { const h = G.handles.find(h => re.test(h.label || '')); if (h) h.f(); return !!h; },
      named: n => G.ents.filter(e => e.name === n && e.alive), foes: () => G.ents.filter(e => e.alive && e.kind === 'troop' && e.faction === 'dominion'),
    };
  });
  const arranged = await p.evaluate(async () => {
    const { G } = VB, o = {}; VB.missions.talkTo('brannik'); await W.wait(200); o.ask = await W.click(/How should/); o.pick = await W.click(/Kindling cell/); await W.close(); W.run(2);
    o.arr = G.flags.turf?.arr; o.cell = W.named('Kindling cell').length; o.since = G.flags.turf?.since?.halden >= 0; return o;
  });
  p.ok(arranged.ask && arranged.pick && arranged.arr?.halden === 'cell' && arranged.cell === 1 && arranged.since, `Brannik takes the arrangement and the cell stands in the street ${JSON.stringify(arranged)}`);

  const warned = await p.evaluate(async () => {
    const { G } = VB, o = {}; G.journal.stats.time += 4000; G.journal.stats.jobs = 10; G.flags.turf.since.halden = 0; G.flags.turf.next = 10; W.run(3); o.threat = G.flags.turf.threat;
    o.start = await W.defend(false); o.obj = W.obj(); return o;
  });
  p.ok(warned.threat?.town === 'halden' && warned.start && /shelter/.test(warned.obj), `warned by radio, and Tamsin starts the defence ${JSON.stringify(warned)}`);

  // two waves: let each arrive and fight, then finish it off. The resident has to be walked in
  let most = 0; const seen = [];
  for (const i of [0, 1]) {
    const w = await p.evaluate(() => {
      const m = W.mark(); W.go({ x: m.pos.x + 2, y: m.pos.y, z: m.pos.z + 2 }); W.run(.4);
      return { obj: W.obj(), most: VB.G.ents.filter(e => e.alive && e.kind === 'troop' && e.name !== 'Resident').length, foes: W.foes().map(e => e.type).sort(), relay: W.named('Relay operator')[0]?.hull, resident: W.named('Resident').length };
    });
    most = Math.max(most, w.most); seen.push(w); console.log(JSON.stringify(w));
    await p.evaluate(() => { const f = W.foes()[0], P = VB.P; if (f) { P.yaw = Math.atan2(f.pos.x - P.pos.x, f.pos.z - P.pos.z); } W.run(3); });
    await p.shot('territory-wave' + (i + 1));
    seen[i].after = await p.evaluate(() => {
      const { P } = VB; for (const e of W.foes()) e.hit(9999, P); W.run(.5);
      const q = W.named('Resident')[0]; if (q && /Walk the resident/.test(W.obj())) { // go to the shelter and let them come on their own feet
        const s = W.mark().pos, far = Math.hypot(s.x - q.b.p.x, s.z - q.b.p.z); W.go(s); for (let k = 0; k < 30 && /Walk the resident/.test(W.obj()); k++) W.run(1);
        console.log('walk ' + far.toFixed(0) + ' m, left ' + Math.hypot(s.x - q.b.p.x, s.z - q.b.p.z).toFixed(1));
      }
      W.run(.5); return W.obj();
    });
  }
  p.ok(!/Walk the resident|wave|Hold the shelter/i.test(seen[1].after), `both waves end: ${seen.map(w => w.after)}`);
  p.ok(seen.every(w => w.foes.length === 3 && w.resident === 1) && seen[0].foes.join() !== seen[1].foes.join(), `two different waves of three, with someone to keep standing`);
  p.ok(most <= 6, `never more than six troops about (${most})`);
  const done = await p.evaluate(async () => {
    const { G } = VB, o = { obj: W.obj() }; const m = W.mark(); W.go(m.pos); W.run(1); o.officer = W.named('Captured officer').length; o.use = W.use(/captured officer/); await W.wait(200); return o;
  });
  await p.shot('territory-officer');
  const end = await p.evaluate(async () => {
    const { G } = VB, o = {}; o.pick = await W.click(/orders sheet/); await W.close(); W.run(2); o.title = VB.missions.jobTitle(); o.turf = G.flags.turf; o.posts = G.flags.posts.halden; o.heat = G.heat; return o;
  });
  p.ok(done.officer === 1 && done.use && end.pick && !end.title && !end.turf.threat && end.turf.held.halden === 1 && end.turf.officer.halden === 'orders' && end.posts === 7 && !end.heat, `held, the officer settled ${JSON.stringify([done, end])}`);

  // neglect: one post falls, the guards come back, and taking it again pays nothing
  const lost = await p.evaluate(async () => {
    const { G, P } = VB, o = {}; VB.spawnAt('glass'); G.journal.stats.jobs = G.flags.turf.next; W.run(2); o.threat = G.flags.turf.threat?.town; G.journal.stats.jobs += 3; W.run(2); o.bits = G.flags.posts.halden; o.lost = G.flags.turf.lost.halden; G.api.save();
    o.saved = JSON.parse(localStorage.getItem('veyra-burning-2-slot1') || '{}').flags; return o;
  });
  p.ok(lost.threat === 'halden' && [3, 5, 6].includes(lost.bits) && lost.lost !== undefined && lost.saved?.posts?.halden === lost.bits && lost.saved?.turf?.lost?.halden === lost.lost, `ignored, one post falls and the save holds it ${JSON.stringify([lost.threat, lost.bits, lost.lost])}`);
  const back = await p.evaluate(async () => {
    const { G, P } = VB, k = G.flags.turf.lost.halden, o = {}; VB.spawnAt('halden'); const q = () => L.postList().find(q => q.town === 'halden' && q.k === k); W.go({ x: q().front[0], y: q().front[1], z: q().front[2] }); W.run(1);
    o.guards = q().guards?.length || 0; const stats = { ...G.journal.stats }; L.takePost('halden', k); o.again = { bits: G.flags.posts.halden, lost: G.flags.turf.lost.halden, freed: (G.journal.stats.freed | 0) - (stats.freed | 0), posts: (G.journal.stats.posts | 0) - (stats.posts | 0), earned: (G.journal.stats.earned | 0) - (stats.earned | 0) }; return o;
  });
  // the other kind of defence, lost: the relay goes quiet, the job fails and a post falls at once
  const failed = await p.evaluate(async () => {
    const { G, P } = VB, o = {}; VB.spawnAt('halden'); W.run(1.5); G.journal.stats.time += 4000; W.run(1.5); G.flags.turf.next = G.journal.stats.jobs; W.run(2); o.threat = G.flags.turf.threat?.town;
    o.start = await W.defend(true); o.obj = W.obj(); W.go(W.mark().pos); W.run(2); return o;
  });
  await p.shot('territory-relay');
  Object.assign(failed, await p.evaluate(() => {
    const { G } = VB, o = {}, op = W.named('Relay operator')[0]; o.op = !!op;
    if (op) { op.hit(9999, W.foes()[0]); W.run(.5); } o.title = VB.missions.jobTitle(); o.bits = G.flags.posts.halden; o.turf = { threat: G.flags.turf.threat, lost: G.flags.turf.lost.halden }; o.left = W.foes().filter(e => e.missionAngry).length + W.named('Relay operator').length; return o;
  }));
  p.ok(failed.threat === 'halden' && /relay/i.test(failed.obj) && failed.op && !failed.title && failed.bits !== 7 && !failed.turf.threat && failed.turf.lost !== undefined && !failed.left, `a lost relay costs one post and cleans up ${JSON.stringify(failed)}`);
  p.ok(back.guards > 0 && back.again.bits === 7 && back.again.lost === undefined && !back.again.freed && !back.again.posts && !back.again.earned, `guards muster again, and retaking pays nothing twice ${JSON.stringify(back)}`);

  // the other two arrangements, as they stand in the street
  const stands = {};
  for (const id of ['watch', 'market']) {
    stands[id] = await p.evaluate(id => {
      const { G, P, roots } = VB; G.flags.turf.arr.halden = id; G.flags.posts.halden = 7; VB.spawnAt('halden'); W.run(2.5); const near = G.ents.filter(e => e.alive && e.name === 'Neighbourhood watch');
      const h = near[0]; if (h) { const q = G.troopNodes(h.b.p, 3, 14).sort((a, b) => Math.hypot(a[0] - h.b.p.x, a[2] - h.b.p.z) - Math.hypot(b[0] - h.b.p.x, b[2] - h.b.p.z))[0]; if (q) { W.go({ x: q[0], y: q[1], z: q[2] }); P.yaw = Math.atan2(h.b.p.x - q[0], h.b.p.z - q[2]); } W.run(1.5); }
      return { watch: near.length, cell: W.named('Kindling cell').length };
    }, id);
    if (id === 'watch') await p.shot('territory-watch');
  }
  p.ok(stands.watch.watch === 2 && !stands.watch.cell && !stands.market.watch && !stands.market.cell, `the watch stands two, a market stands none ${JSON.stringify(stands)}`);
}).catch(e => { console.log(e); process.exit(1); });
