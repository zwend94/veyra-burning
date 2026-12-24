// Trade in play: market dialogues, the price board, news on the radio, and what happens to a loaded ship on the way.
// The numbers are in economy.js; this joins them to the game through G.api and the helpers missions.js passes in.
import { G } from './core.js';
import { audio } from './audio.js';
import * as E from './economy.js';
import * as R from './rpg.js';

// The dice behind a stop on the way: whether a loaded ship is met, by whom, and whether a bluff works. Tests replace `roll`; nothing else reads it.
export const dice = { roll: () => Math.random() };
const HEAR = 6; // seconds between two radio lines, so neither is cut off
export function createTrade(H) {
  const { choose, toast, spend, leave, line, name, calm, raid } = H;
  const at = who => E.MARKETS.find(m => m.who === who), marketAt = id => E.MARKETS.find(m => m.place === id);
  const ago = s => (s < 90 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : 'over an hour ago');

  function board(who) {
    const rows = E.seen(G.flags).filter(r => r.who !== who), now = E.active(G.flags);
    const news = now.length ? `Word is: ${now.map(e => e.title.toLowerCase()).join('; ')}.` : 'Nothing odd on the boards today.';
    const body = rows.map(r => `${r.name}, ${ago(r.ago)}: ${Object.entries(r.prices).map(([g, p]) => `${E.GOODS[g].name} ${p.buy ?? '-'}/${p.sell}`).join(', ')}`);
    choose('Prices last seen', 'Buy / sell, in credits', body.length ? `${news} ${body.join('.  ')}.` : `${news} You have seen no other market yet. Prices are noted as you visit.`, [{ t: 'Back to the goods', f: () => shop(who) }, leave], true);
  }
  function shop(who) {
    const f = G.flags, m = R.vendorMul(who), opts = []; E.see(f, who, m);
    for (const g in at(who).mul) {
      const buy = E.buyPrice(f, who, g, m), sell = E.sellPrice(f, who, g, m), have = G.cargo[g] || 0, d = E.GOODS[g];
      if (buy != null) opts.push({ t: `Buy ${d.name} (${buy} cr)`, note: `Holding ${have}${d.illegal ? '. Contraband' : ''}`, off: G.credits < buy || R.cargoRoom() <= 0, f: () => { if (spend(buy)) { G.cargo[g] = have + 1; E.bought(f, who, g); G.api.save(); } shop(who); } });
      if (have) opts.push({ t: `Sell ${d.name} (${sell} cr)`, note: buy == null && d.illegal ? 'Quietly' : '', f: () => { if (!(G.cargo[g] = have - 1)) delete G.cargo[g]; G.credits += sell; E.sold(f, who, g); audio.sfx('buy'); G.api.save(); shop(who); } });
    }
    choose(name(who), `${G.credits} cr. Hold ${R.holdSize() - R.cargoRoom()}/${R.holdSize()}`, E.news(f, at(who).place) || line(who), [...opts, { t: 'Prices elsewhere', f: () => board(who) }, leave], true);
  }

  // ---- a stop on the way. The world waits while the player answers; walking away takes the first, honest answer
  const settle = r => { G.cargo = r.cargo; G.credits = Math.max(0, G.credits + r.credits); if (r.heat) G.api.addHeat(r.heat); toast(r.text, r.credits < 0 || r.heat ? 'bad' : 'info'); G.api.save(); };
  function stop(who, sub, text, opts) {
    let done = false; const take = o => { if (done) return; done = true; G.frozen = false; o.do(); }; G.frozen = true; audio.sfx('radio', { vol: .5 });
    choose(who, sub, text, opts.map(o => ({ ...o, f: () => take(o) })), true, () => { G.frozen = false; queueMicrotask(() => take(opts[0])); });
  }
  const officer = (choice, bonus) => settle(E.customs(G.cargo, choice, { credits: G.credits, bonus, rnd: dice.roll }));
  function customs(r) {
    const bribe = Math.ceil(r.value * .2), nerve = Math.max(0, Math.min(.3, (G.rpg?.level || 1) * .01 + (G.rpg?.standing?.dominion || 0) * .002));
    stop('Customs cutter', `Your hold: about ${r.value} cr`, r.text, [
      { t: 'Declare everything', note: 'A small duty. Contraband is taken, with a fine', do: () => officer('declare', 0) },
      { t: `Leave ${bribe} cr on the seat`, note: 'They see nothing', off: G.credits < bribe, do: () => officer('bribe', 0) },
      { t: '"Nothing but laundry."', note: 'A bluff. It may not work', do: () => officer('bluff', nerve) },
      ...(G.mode === 'fly' ? [{ t: 'Open the throttle', note: 'They will chase you', do: () => officer('run', 0) }] : [])]);
  }
  function pirates(r) {
    stop('Unlit hulls', `Your hold: about ${r.value} cr`, r.text, [
      { t: 'Let them take a quarter', note: 'No shooting', do: () => settle(E.pirates(G.cargo, 'pay')) },
      { t: 'Arm the guns', note: 'Fight them off', do: () => { const f = E.pirates(G.cargo, 'fight'); toast(f.text); raid(); } }]);
  }

  // ---- one trip runs from leaving a place to setting foot in the next; it is looked at once, in the air if there is time
  let trip = null, last = null, queue = [], heard = 0;
  function look(dt) {
    const here = G.api.dockedAt();
    if (here) {
      const m = marketAt(here); if (m && here !== last) E.see(G.flags, m.who, R.vendorMul(m.who));
      // a hold that came in by taxi, or too quickly to be met, is looked at on the pad
      if (trip && here !== trip.from && !trip.done && calm() && !G.api.place(here).under) { trip.done = true; const r = E.risk(G.flags, G.cargo, { from: trip.from, to: here, heat: G.heat, rnd: dice.roll }); if (r?.kind === 'customs') customs(r); }
      last = here; trip = null; return;
    }
    if (last && !trip) trip = { from: last, t: 0, done: false };
    if (!trip || trip.done || G.mode !== 'fly' || !calm() || G.heat > 0) return;
    if ((trip.t += dt) < 14) return; trip.done = true;
    const r = E.risk(G.flags, G.cargo, { from: trip.from, to: null, heat: G.heat, rnd: dice.roll }); if (r) (r.kind === 'customs' ? customs : pirates)(r);
  }
  return {
    shop, sells: who => !!at(who),
    news: id => E.news(G.flags, id) || (Math.random() < .5 && E.active(G.flags).map(e => `${e.radio[0]} had it: ${e.radio[1]}`)[0]) || null,
    lasting: (key, who, good, mul) => E.lasting(G.flags, key, who, good, mul),
    update(dt) {
      const r = E.tick(G.flags, dt, Math.random);
      for (const e of r.started) queue.push(e.radio); for (const e of r.ended) queue.push([e.radio[0], e.over]);
      // news waits for a quiet moment rather than talking over the story
      if ((heard -= dt) <= 0 && queue.length && calm()) { heard = HEAR; G.api.radio(...queue.shift()); }
      look(dt);
    },
  };
}
