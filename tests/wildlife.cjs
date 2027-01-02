// The wild animals of the underworld (js/wildlife.js): lamp-moths, gutter-skitters and drain-hounds.
// node tests/wildlife.cjs
// The player is placed by hand (the walk there is covered by footings.cjs and deeplevels.cjs); the hound is shot with the
// real mouse and the real weapon, and its bite is taken through P.hit like any other.
const { run } = require('./lib.cjs');
run(async p => {
  const R = await p.evaluate(async () => {
    const W = await import('/js/wildlife.js'), J = await import('/js/journal.js'), { G, P } = VB, wait = ms => new Promise(r => setTimeout(r, ms));
    window.T = { W, J, wait };
    const sim = s => B.sim(s);
    G.story = 99; VB.missions.start(); G.joined = true; G.flags.blade = G.flags.blade || 0;
    const out = {};
    // 1. arrive in the Footings: the wildlife is made for the place
    VB.spawnAt('footings'); sim(1.2);
    const w = W.wild(); out.footings = W.wildHere(); out.inEnts = G.ents.filter(e => e.kind === 'beast').length;
    out.den = w.hounds.map(h => [Math.round(h.den.x), Math.round(h.den.z)]);
    out.minArrive = Math.min(...w.hounds.map(h => Math.hypot(h.b.p.x - P.pos.x, h.b.p.z - P.pos.z)));
    // 2. a skitter bolts when someone walks up to it
    const k = w.skit[0]; P.body.p.set(k.x + 3, k.y + .05, k.z); sim(.4);
    out.skitFlee = w.skit.some(s => s.flee > 0);
    // 3. the hound watches, warns, then charges as the player closes in
    const h = w.hounds[0], at = d => { P.body.p.set(h.b.p.x + d, h.b.p.y + .05, h.b.p.z); P.body.v.set(0, 0, 0); sim(.3); };
    at(30); out.far = h.st;
    at(13); out.watch = h.st;
    at(7); out.warn = h.st;
    G.safe = false; const hp0 = P.hp; for (let i = 0; i < 60 && h.st !== 'charge'; i++) { at(3.5); } out.charge = h.st;
    for (let i = 0; i < 90 && P.hp >= hp0; i++) { P.body.p.set(h.b.p.x + 1.1, h.b.p.y + .05, h.b.p.z); sim(.1); }
    out.bitten = P.hp < hp0; out.hurtBy = Math.round(hp0 - P.hp);
    // 4. shoot it, by mouse: face it, hold the button, until it is down (or the hide is too thick for the time)
    P.hp = P.maxHp; if (G.mode !== 'foot') out.mode = G.mode;
    const xp0 = VB.G.rpg.xp, kills0 = J.journalState().stats.beastKills || 0; let t = 0;
    while (h.alive && t < 25) { P.body.p.set(h.b.p.x + 6, h.b.p.y + .05, h.b.p.z); P.body.v.set(0, 0, 0); P.hp = P.maxHp; B.face(h.pos.x, h.pos.y + .1, h.pos.z, 1); B.mouse(0, true); sim(.1); t += .1; }
    B.mouse(0, false); sim(.5);
    out.shot = !h.alive; out.shotSeconds = Math.round(t * 10) / 10; out.xp = VB.G.rpg.xp - xp0; out.kills = (J.journalState().stats.beastKills || 0) - kills0;
    out.removed = !G.ents.includes(h) && !h.group.parent;
    // 5. the codex has all three after a visit
    out.codex = ['lampmoth', 'skitter', 'drainhound'].map(id => J.unlocked(id));
    out.save = (() => { try { G.api.save(); return true; } catch (e) { return String(e); } })();
    // 6. leaving takes the animals with it, and coming back makes them fresh
    VB.spawnAt('halden'); sim(1.2); out.gone = W.wild() === null && G.ents.filter(e => e.kind === 'beast').length === 0;
    VB.spawnAt('footings'); sim(1.2); out.again = W.wildHere();
    return out;
  });
  console.log(JSON.stringify(R));
  p.ok(R.footings && R.footings.moths === 16 && R.footings.skitters === 5 && R.footings.hounds === 2, `the Footings gets sixteen moths, five skitters and two hounds ${JSON.stringify(R.footings)}`);
  p.ok(R.inEnts === 2, `hounds are in G.ents as beasts (${R.inEnts})`);
  p.ok(R.minArrive > 24, `no hound sleeps near where the player arrives (${Math.round(R.minArrive)} m)`);
  p.ok(R.skitFlee, 'a skitter bolts when walked up to');
  p.ok(R.far === 'rest' && R.watch === 'watch' && R.warn === 'warn', `the hound rests far off, watches at 13 m and growls at 7 m (${R.far}, ${R.watch}, ${R.warn})`);
  p.ok(R.charge === 'charge' && R.bitten, `it charges and bites (${R.charge}, took ${R.hurtBy})`);
  p.ok(R.shot && R.xp > 0 && R.kills === 1 && R.removed, `it can be shot down with the mouse and the weapon, in ${R.shotSeconds}s, for xp ${R.xp}, and is removed`);
  p.ok(R.codex.every(Boolean), `the codex records all three ${JSON.stringify(R.codex)}`);
  p.ok(R.save === true, 'saving with the animals about works');
  p.ok(R.gone, 'leaving takes them away');
  p.ok(R.again && R.again.hounds === 2, `coming back makes fresh hounds ${JSON.stringify(R.again)}`);
  const view = await p.evaluate(() => { VB.spawnAt('footings'); B.sim(1); const h = T.W.wild().hounds[0]; VB.env.t = 0; VB.P.body.p.set(h.b.p.x + 4.5, h.b.p.y + .05, h.b.p.z); VB.P.body.v.set(0, 0, 0); B.sim(.2); B.face(h.pos.x, h.pos.y + .3, h.pos.z, 1); B.sim(.5); h.st = 'warn'; B.sim(.1); return { at: VB.G.api.placeAt(VB.P.pos)?.id, y: Math.round(VB.P.pos.y), hound: h.st, d: Math.round(Math.hypot(h.b.p.x - VB.P.pos.x, h.b.p.z - VB.P.pos.z)) }; });
  console.log(JSON.stringify(view)); p.ok(view.at === 'footings', `the screenshot is taken in the Footings ${JSON.stringify(view)}`);
  await p.shot('wildlife-hound');
});
