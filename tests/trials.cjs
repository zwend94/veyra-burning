// Time trials: courses in open air, records and ghosts, cleaning a bad save, and one course flown ring by ring.
require('./lib.cjs').run(async p => {
  await p.evaluate(async () => {
    const { G, P } = VB; window.T = await import('/js/trials.js'); window.W = await import('/js/world.js'); window.C = await import('/js/core.js');
    G.story = 99; VB.missions.start(); VB.spawnAt('halden');
    window.H = { run: s => { for (let i = 0; i < s * 30; i++) { P.hp = P.maxHp; VB.step(1 / 30); } } };
  });
  const list = await p.evaluate(() => T.courses().map(c => ({ id: c.id, n: c.pts.length, len: c.length, gold: c.gold, bronze: c.bronze, limit: c.limit, low: Math.min(...c.pts.map(q => q.y)), high: Math.max(...c.pts.map(q => q.y)),
    near: Math.min(...c.pts.flatMap(q => VB.G.places.filter(pl => pl.zone === 'city' && pl.y < 1000).map(pl => Math.hypot(q.x - pl.x, q.z - pl.z)))) })));
  p.ok(list.length === 6 && list.every(c => c.n > 4 && c.len > 2000 && c.len < 5000), `six courses of a flyable length ${JSON.stringify(list)}`);
  p.ok(list.every(c => c.low >= 120 && c.high <= 420 && c.near > 130), 'every ring is between 120 and 420 m and clear of district centres');
  p.ok(list.every(c => c.gold < c.bronze && c.bronze <= c.limit && c.limit < 120), 'medal times are in order and inside the ghost cap');
  p.ok(await p.evaluate(() => JSON.stringify(T.courses()) === JSON.stringify(T.courses())), 'courses are the same every time');

  // straight flight between rings must not touch anything solid
  const hit = await p.evaluate(() => T.courses().flatMap(c => c.pts.slice(1).flatMap((b, i) => { const a = c.pts[i], n = Math.ceil(a.distanceTo(b) / 8), bad = []; for (let k = 0; k <= n; k++) { const q = a.clone().lerp(b, k / n); if (W.solid(q.x, q.y, q.z, 8).length) { bad.push([c.id, i, Math.round(q.x), Math.round(q.y), Math.round(q.z)]); break; } } return bad; })));
  p.ok(!hit.length, `every leg is open air ${JSON.stringify(hit.slice(0, 6))}`);

  const clean = await p.evaluate(() => [null, 5, [], { terrace: 3 }, { terrace: { t: -1, ghost: [] } }, { nope: { t: 9, ghost: [] } }].map(v => Object.keys(T.cleanTrials(v)).length).concat(T.cleanTrials({ terrace: { t: 40, ghost: [1.5, 2] } }).terrace.ghost.length));
  p.ok(clean.every(n => n === 0), `bad records are dropped ${JSON.stringify(clean)}`);

  // fly a course by placing the ship in each ring: this checks timing, records and the ghost, not handling
  const fly = () => p.evaluate(() => {
    const { G, P } = VB, c = T.courses()[0];
    const go = q => { const v = G.veh; v.pos.copy(q); P.pos.copy(q); v.vel?.set(0, 0, 0); H.run(.6); };
    go(c.pts[0]); for (const q of c.pts.slice(1)) go(q); H.run(.5);
    return { rec: T.best(c.id), credits: G.credits };
  });
  await p.evaluate(() => { const c = T.courses()[0], v = VB.G.vehicles.find(q => q.type === VB.G.ship); VB.enter(v); H.run(1); });
  const start = () => p.evaluate(() => { VB.missions.startTrial('terrace'); H.run(.2); });
  await start(); const cr = await p.evaluate(() => VB.G.credits), one = await fly();
  p.ok(one.rec && one.rec.t > 0 && one.rec.ghost.length > 6 && one.rec.ghost.length <= 720 && one.rec.ghost.every(Number.isInteger), `a finished run is recorded with its ghost ${JSON.stringify(one.rec && { t: one.rec.t, n: one.rec.ghost.length })}`);
  p.ok(one.credits > cr, 'and paid');
  await start(); await p.evaluate(() => { const c = T.courses()[0], v = VB.G.veh; v.pos.copy(c.pts[0]); VB.P.pos.copy(c.pts[0]); H.run(1); }); await p.shot('trials-ghost');
  const saved = await p.evaluate(() => { VB.G.api.save(); return JSON.parse(localStorage.getItem('veyra-burning-2-slot1') || '{}').flags?.trials?.terrace?.t; });
  p.ok(saved === one.rec.t, 'the save holds the record');
}).catch(e => { console.log(e); process.exit(1); });
