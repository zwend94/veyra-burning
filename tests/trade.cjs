// Trade in play: markets in six places, the price board, news, and customs and raiders on the way, chosen through the dialogues.
require('./lib.cjs').run(async p => {
  await p.evaluate(() => {
    const { G, P } = VB; G.story = 99; VB.missions.start(); G.joined = true; for (const k of ['met_blade', 'met_hush']) G.flags[k] = 1;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    window.T = { wait, run: s => { for (let i = 0; i < s * 30; i++) { P.hp = P.maxHp; if (!G.frozen) VB.step(1 / 30); } },
      async pick(re) { await wait(220); for (let i = 0; i < 6; i++) { const n = [...document.querySelectorAll('button.next')].find(b => b.offsetParent); if (!n) break; n.click(); await wait(60); } const b = [...document.querySelectorAll('button.opt')].find(b => b.offsetParent && !b.disabled && re.test(b.querySelector('.tx').textContent)); if (!b) return null; const t = b.innerText.replace(/\s+/g, ' '); b.click(); await wait(220); return t; },
      text: () => document.querySelector('.sheeted .body')?.innerText || document.querySelector('.say')?.innerText || '',
      // the merchant screen: its price board, and its Close button
      async prices() { document.querySelector('.sheeted [data-k="tab-prices"]')?.click(); await wait(150); },
      async close() { document.querySelector('.sheeted [data-k="close"]')?.click(); await wait(200); await T.shut(); },
      shut: async () => { while (VB.ui.isOpen()) { [...document.querySelectorAll('header button')].at(-1).click(); await wait(120); } T.run(.2); } };
  });
  const m = await p.evaluate(async () => {
    const { G } = VB, out = {}; G.credits = 5000; G.cargo = {};
    for (const [who, place] of [['ngozi', 'canopy'], ['moth', 'sump'], ['vessa', 'silt'], ['lusk', 'deeps'], ['cobb', 'keelside'], ['trader', 'cinder']]) { VB.spawnAt(place); T.run(.3); await T.shut(); VB.missions.talkTo(who); const open = await T.pick(/Browse wares/); await T.wait(200); out[who] = { open: !!open, goods: (await import('/js/commerce.js')).listing(who).filter(r => (r.kind === 'trade' || r.kind === 'material') && document.querySelector(`.sheeted [data-k="row-${r.key}"]`)).length }; await T.close(); }
    VB.missions.talkTo('trader'); await T.pick(/Browse wares/); await T.prices(); out.board = T.text(); await T.close(); return out;
  });
  for (const k of ['ngozi', 'moth', 'vessa', 'lusk', 'cobb', 'trader']) p.ok(m[k].open && m[k].goods >= 3, `${k} trades ${m[k].goods} goods`); p.ok(['Canopy', 'Sump', 'Silt', 'Undercroft', 'Keelside'].every(n => m.board.includes(n)), `the board shows the last seen prices: ${m.board.slice(0, 160)}`);
  await p.evaluate(async () => { VB.missions.talkTo('trader'); await T.pick(/Browse wares/); await T.prices(); }); await p.shot('trade-board'); await p.evaluate(() => T.close());

  // a loaded ship is stopped: force the roll, then answer through the dialogue
  const way = (cargo, roll, answer) => p.evaluate(async ([cargo, roll, answer]) => {
    const { G } = VB; G.api.clearHeat(); G.rpg.standing.dominion = 0; VB.spawnAt('halden'); G.cargo = {}; T.run(.5); await T.shut(); G.cargo = { ...cargo }; G.credits = 3000; VB.enter(G.vehicles.find(v => v.owned)); const v = G.veh; v.pos.set(160, 900, 160); // the road's own dice (js/trade.js) give the listed rolls, then random ones; nothing else in the frame draws from them
    const { dice } = await import('/js/trade.js'), real = dice.roll; let used = 0; dice.roll = () => (used < roll.length ? roll[used++] : real());
    for (let i = 0; i < 40 * 30 && !VB.ui.isOpen(); i++) { v.vel.set(0, 0, 0); v.pos.set(160, 900, 160); VB.step(1 / 30); }
    const ask = T.text(), open = VB.ui.isOpen(), frozen = G.frozen; const took = await T.pick(new RegExp(answer)); T.run(1); dice.roll = real; return { used, open, frozen, ask, took, cargo: { ...G.cargo }, credits: G.credits, heat: G.heat, job: VB.missions.jobTitle(), free: !G.frozen };
  }, [cargo, roll, answer]);
  const low = [.0001, .0001], none = await way({}, low, 'x'); p.ok(!none.open, 'an empty hold is left alone');
  const d = await way({ medgel: 12, quiet: 4 }, low, 'Declare'); p.ok(d.open && d.frozen && d.free && !d.cargo.quiet && d.cargo.medgel === 12 && d.credits < 3000, `declaring: contraband taken, a fine paid ${JSON.stringify(d)}`);
  const b = await way({ medgel: 12, quiet: 4 }, low, 'on the seat'); p.ok(b.cargo.quiet === 4 && b.credits < 3000 && !b.heat, `a bribe keeps the cargo ${JSON.stringify(b)}`);
  const run = await way({ medgel: 12, quiet: 4 }, low, 'throttle'); p.ok(run.cargo.quiet === 4 && run.credits === 3000 && run.heat > 0, `running keeps the cargo and starts a chase ${JSON.stringify(run)}`);
  p.ok([d, b, run].every(r => r.used === 2), 'each stop took exactly two rolls of the road dice');
  const yes = await way({ medgel: 12, quiet: 4 }, [...low, .01], 'laundry'); p.ok(yes.used === 3 && yes.cargo.quiet === 4 && yes.credits === 3000 && !yes.heat, `a bluff that works costs nothing ${JSON.stringify(yes)}`);
  const no = await way({ medgel: 12, quiet: 4 }, [...low, .999], 'laundry'); p.ok(no.used === 3 && !no.cargo.quiet && no.credits < 3000 && no.heat > 0, `one that fails loses the glass and brings a patrol ${JSON.stringify(no)}`);
  const pay = await way({ medgel: 12 }, [.0001, .9999], 'quarter'); p.ok(pay.cargo.medgel === 9 && pay.credits === 3000, `raiders take their quarter ${JSON.stringify(pay)}`);
  const f = await way({ medgel: 12 }, [.0001, .9999], 'Arm the guns'); p.ok(f.cargo.medgel === 12 && /Toll/.test(f.job || ''), `or have to fight for it ${JSON.stringify(f)}`);

  const news = await p.evaluate(async () => { const { G } = VB; VB.spawnAt('canopy'); G.cargo = {}; G.api.clearHeat(); VB.missions.abandonJob?.(); const heard = [], r = G.api.radio; G.api.radio = (w, t) => { heard.push(w + ': ' + t); r(w, t); }; for (let i = 0; i < 900 * 4 && heard.length < 3; i++) { VB.missions.update(.25); if (VB.ui.isOpen()) await T.shut(); } G.api.radio = r; return heard; });
  p.ok(news.length >= 2, `market news reaches the radio: ${news.join(' / ')}`);
}).catch(e => { console.log(e); process.exit(1); });
