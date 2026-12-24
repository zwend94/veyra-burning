// Duels, witnesses and who is out of doors.
require('./lib.cjs').run(async p => {
  const r = await p.evaluate(async () => {
    const { G, P, missions } = VB, C = await import('/js/crowd.js'), H = await import('/js/silencer.js'), o = {}, run = (s, f) => { for (let i = 0; i < s * 30; i++) { f?.(); VB.step(1 / 30); } };
    // options appear only after the speech is typed out, which needs animation frames: press Next to the end first
    const pick = async re => { for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 300)); const b = [...document.querySelectorAll('.opt')].find(b => b.offsetParent && !b.disabled && re.test(b.innerText)); if (b) { b.click(); await new Promise(r => setTimeout(r, 300)); return true; } const n = document.querySelector('.talk button.next'); if (!n?.offsetParent) return false; n.click(); } return false; };
    G.story = 99; missions.start(); G.flags.blade = G.flags.met_blade = 1; const pl = id => G.places.find(q => q.id === id);
    VB.env.force = 0; VB.env.rain = 0; VB.env.t = 0; o.noon = C.outdoors(pl('halden')); o.marketNoon = C.outdoors(pl('glass')); VB.env.t = .5; o.night = C.outdoors(pl('halden')); o.marketNight = C.outdoors(pl('glass'));
    VB.spawnAt('halden'); run(1); o.out = pl('halden').people.filter(a => !a.in).length; o.all = pl('halden').people.length; VB.env.t = 0; VB.spawnAt('glass'); run(.5); VB.spawnAt('halden'); run(1); o.outNoon = pl('halden').people.filter(a => !a.in).length;
    // a witness: hurting someone starts the clock, talking stops it
    const folk = pl('halden').people.filter(a => !a.in && !a.down); let q = null; for (const a of folk) if (folk.some(b => b !== a && Math.hypot(a.x - b.x, a.z - b.z) < 20)) { q = a; break; } G.credits = 500; q.hit(5, P); o.seen = !!G.witness; const w = G.witness;
    if (w) { P.body.p.set(w.q.x + 1, w.q.y + .1, w.q.z); P.pos.set(w.q.x + 1, w.q.y + 1.1, w.q.z); w.q.talk = 6; G.api.talkCrowd(w.q); await new Promise(r => setTimeout(r, 300)); document.querySelector('.talk button.next')?.click(); o.title = document.querySelector('.panel')?.innerText.includes('I saw it'); await pick(/60 cr/); o.paid = G.credits; o.quiet = !G.witness; for (let i = 0; i < 8 && VB.ui.isOpen(); i++) { B.tap('KeyE'); await new Promise(r => setTimeout(r, 220)); } run(9); o.heat = G.heat; }
    // a duel: starts, hits softly at the first rank, can be yielded and won
    VB.spawnAt('collegium'); run(.5); o.ranks = H.RANKS.length; const go = async () => { G.api.talk('tobin'); await pick(/Fencing society/); await pick(/Take the job/); run(1); return G.ents.find(e => e.type === 'duelist' && e.alive); };
    const t = G.npcs.tobin.pos; P.body.p.set(t.x, t.y + .1, t.z + 1.5); P.pos.set(t.x, t.y + 1.1, t.z + 1.5); let e = await go(); o.foe = e?.name; o.hp = e?.hullMax; o.dist = e && Math.round(e.pos.distanceTo(P.pos)); o.angry = !!e?.angry;
    P.hp = P.maxHp * .1; run(.2); o.yield = !missions.jobTitle() && P.alive && P.hp > P.maxHp * .5; e = await go(); if (e) { e.stag = 1; e.hit(999, P); run(1); } o.won = G.flags.duels; o.job = missions.jobTitle(); return o;
  });
  console.log(JSON.stringify(r)); p.ok(r.night < r.noon && r.marketNight > r.marketNoon, 'streets empty at night and the market fills'); p.ok(r.out < r.outNoon * .75 && r.outNoon <= r.all, `fewer people out at midnight (${r.out}) than at noon (${r.outNoon})`);
  p.ok(r.seen && r.title && r.paid === 440 && r.quiet && r.heat < .1, 'a witness can be talked out of reporting'); p.ok(r.foe && r.hp === 90 && r.dist < 40 && r.angry, 'the first partner turns up'); p.ok(r.yield, 'falling low yields, it does not kill'); p.ok(r.won === 1 && !r.job, 'winning moves up a rank');
}).catch(e => { console.log(e); process.exit(1); });
