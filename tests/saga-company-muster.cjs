// Staged checkpoint: the actual Book VI encounter is mounted for each completed
// Book V ending; no claim of ordinary flight/combat, hardware or full campaign.
require('./lib.cjs').run(async p => {
  const r = await p.evaluate(async () => {
    const { G, P, missions } = VB;
    const { BOOK } = await import('/js/saga-books.js');
    const CV = await import('/js/convergence-state.js');
    const need = new Set(), add = id => (BOOK[id]?.needs || []).forEach(n => {
      if (n !== 'cv' && !need.has(n)) { need.add(n); add(n); }
    });
    add('company');
    const seed = Object.fromEntries([...need].map(id => [id, {
      done: BOOK[id].chapters.length,
      picks: Object.fromEntries(Object.entries(BOOK[id].picks).map(([key, values]) => [key, values[0]])),
    }]));
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    const run = (secs = .2) => { for (let i = 0; i < Math.round(secs * 30); i++) if (!G.frozen) VB.step(1 / 30); };
    G.story = 1;
    G.flags.convergence = { v: 1, heard: true, done: [...CV.KINDS], picks: {}, resolution: 'open' };
    if (G.mode !== 'fly') { VB.enter(G.vehicles.find(v => v.type === G.ship)); run(.2); }
    VB.setZone('habes-orbit'); await wait(150); run(.4);
    const out = [];
    for (const ending of ['still', 'war', 'noise']) {
      G.flags.saga = { v: 1, heard: [], books: { ...structuredClone(seed), company: { done: 1, picks: { letters: 'carried' } } } };
      G.flags.saga.books.lull.picks.ending = ending;
      const before = JSON.stringify(G.flags.saga.books), credits = G.credits;
      const old = new Set(G.ents);
      missions.start(0, { job: { kind: 'sg_company2', seed: 501, i: 0, free: false, reward: BOOK.company.chapters[1].reward } });
      let step;
      for (let j = 0; j < 80; j++) {
        run(.1); await wait(15); step = missions.jobStep()?.real;
        if (step?.marker) break;
      }
      const mark = step?.marker()?.pos;
      if (!mark || G.zone !== 'habes-orbit' || !G.veh) throw Error('mail route cannot mount '+ending);
      G.veh.pos.copy(mark); G.veh.vel.set(0, 0, 0); G.veh.thr = 0; P.pos.copy(mark);
      run(.3);
      if (!step.d?.ward || !step.d?.foes?.length) throw Error('mail route has no projected encounter '+ending);
      const named = e => e.name || e.label || '';
      const mounted = G.ents.filter(e => !old.has(e) && (step.d.foes.includes(e) || e === step.d.ward || named(e).includes('Senal lane escort')));
      const foeCount = step.d.foes.length, allies = mounted.filter(e => named(e).includes('Senal lane escort')).length;
      const ward = { hull: step.d.ward.hullMax, shield: step.d.ward.shieldMax };
      const unchanged = JSON.stringify(G.flags.saga.books) === before && G.credits === credits;
      const quality = G.quality;
      missions.start(0); run(.2);
      const cleaned = mounted.every(e => e.removed || !G.ents.includes(e));
      out.push({ ending, foeCount, allies, ward, quality, unchanged, cleaned, actors: mounted.length });
    }
    return out;
  });
  for (const d of r) {
    const full = d.ending === 'still' ? 2 : 3;
    p.ok(d.foeCount === (d.quality === 0 ? full - 1 : full), d.ending+' actual raider count '+JSON.stringify(d));
    p.ok(d.allies === (d.ending === 'war' ? 1 : 0), d.ending+' named ally count');
    p.ok(d.ward.hull === 900 && d.ward.shield === (d.ending === 'noise' ? 320 : 200), d.ending+' actual ward capacity');
    p.ok(d.unchanged && d.cleaned && d.actors <= 5, d.ending+' no state/reward mutation and projected resource cleanup');
  }
}).catch(err => { console.error(err); process.exit(1); });
