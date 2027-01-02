// Trade in play: news on the radio and what happens to a loaded ship on the way (buying and selling is shop.js, the
// price board its Prices tab). The numbers are in economy.js; this joins them to the game through G.api and the helpers missions.js passes in.
import { crises } from './crisis.js';
import { recorded } from './deeds.js';
import { merchant } from './merchants.js';
import { G } from './core.js';
import { audio } from './audio.js';
import * as E from './economy.js';
import { observeMarket } from './commerce.js';

// The dice behind a stop on the way: whether a loaded ship is met, by whom, and whether a bluff works. Tests replace `roll`; nothing else reads it.
export const dice = { roll: () => Math.random() };
const HEAR = 6; // seconds between two radio lines, so neither is cut off
export function createTrade(H) {
  const { choose, toast, calm, raid } = H;
  const marketAt = id => E.marketAt(id,G.zone);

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
  let trip = null, last = null, lastZone = null, queue = [], heard = 0;
  function look(dt) {
    const here = G.api.dockedAt();
    if (here) {
      const m = marketAt(here); if (m && (here !== last||G.zone!==lastZone)) observeMarket(m.who);
      // a hold that came in by taxi, or too quickly to be met, is looked at on the pad
      if (trip && (here !== trip.from||G.zone!==trip.fromZone) && !trip.done && calm() && !G.api.place(here).under) { trip.done = true; const r = E.risk(G.flags, G.cargo, { from: trip.from, to: here, fromZone:trip.fromZone,toZone:G.zone, heat: G.heat, rnd: dice.roll }); if (r?.kind === 'customs') customs(r); }
      last = here;lastZone=G.zone; trip = null; return;
    }
    if (last && !trip) trip = { from: last, fromZone:lastZone,t: 0, done: false };
    if (!trip || trip.done || G.mode !== 'fly' || !calm() || G.heat > 0) return;
    if ((trip.t += dt) < 14) return; trip.done = true;
    const r = E.risk(G.flags, G.cargo, { from: trip.from, to: null, fromZone:trip.fromZone,toZone:G.zone, heat: G.heat, rnd: dice.roll }); if (r) (r.kind === 'customs' ? customs : pirates)(r);
  }
  return {
    news: id => E.news(G.flags, id,G.zone) || (Math.random() < .5 && E.active(G.flags).map(e => `${e.radio[0]} had it: ${e.radio[1]}`)[0]) || null,
    lasting: (key, who, good, mul) => E.lasting(G.flags, key, who, good, mul),
    update(dt) {
      const r = E.tick(G.flags, dt, Math.random);
      for (const e of r.started) {
        queue.push(e.radio);
        // and whoever is short because of it gets a word in
        const need = crises().find(c => c.event === e.id);
        if (need && !recorded('crisis.' + e.id)) queue.push([merchant(need.at)?.name || 'Somebody', need.ask]);
      } for (const e of r.ended) queue.push([e.radio[0], e.over]);
      // news waits for a quiet moment rather than talking over the story
      if ((heard -= dt) <= 0 && queue.length && calm()) { heard = HEAR; G.api.radio(...queue.shift()); }
      look(dt);
    },
  };
}
