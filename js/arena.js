// The breakers' pit: Cobb's ring on the Keelside deck. Three tiers of waves for a fee and a purse.
// State in G.flags.arena = { cleared: [3], best: [3], owed: [3], until: played seconds }.
import { G, V3, clamp } from './core.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import * as R from './rpg.js';
import { journalState } from './journal.js';

export const COOL = 480, REACH = 45; // seconds of played time between wins, and how far from the middle forfeits
export const RING = [96, 44]; // metres from the middle of Keelside: open deck, a short walk from Cobb
export const TIERS = [
  { name: 'Scrap card', fee: 60, purse: 260, tough: 1, waves: [['thug', 'thug'], ['thug', 'thug', 'wisp'], ['thug', 'baton', 'wisp']] },
  { name: 'Iron card', fee: 150, purse: 620, tough: 1.15, waves: [['thug', 'baton', 'wisp'], ['marksman', 'thug', 'thug'], ['bulwark', 'thug', 'wisp', 'wisp'], ['bulwark', 'baton', 'marksman', 'thug']] },
  { name: 'Keel card', fee: 300, purse: 1300, tough: 1.3, champion: 3, waves: [['baton', 'thug', 'thug', 'wisp'], ['marksman', 'marksman', 'thug', 'wisp'], ['bulwark', 'bulwark', 'baton', 'wisp'], ['marksman', 'baton', 'wisp', 'wisp', 'thug'], ['thug', 'bulwark', 'baton', 'marksman', 'wisp']] },
];
const NAMES = { thug: 'Pit brawler', baton: 'Rodman', marksman: 'Pit marksman', bulwark: 'Shield man', wisp: 'Pit drone' };
export const partial = (tier, won) => Math.round(TIERS[tier].purse * .5 * won / TIERS[tier].waves.length / 5) * 5;

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const int = v => (Number.isFinite(v) ? clamp(Math.floor(v), 0, 1e6) : 0);
const three = v => [0, 1, 2].map(i => int(Array.isArray(v) ? v[i] : 0));
const now = () => journalState().stats.time || 0;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clock = s => (s = Math.ceil(s), `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

// Saved state, repaired on every read: a damaged or older save must not throw
export function arenaState() {
  const s = obj((G.flags ||= {}).arena), t = now();
  return (G.flags.arena = { cleared: three(s.cleared), best: three(s.best), owed: three(s.owed), until: Number.isFinite(s.until) ? clamp(s.until, 0, t + COOL) : 0 });
}
export const ringPos = () => { const p = G.api.place('keelside').pos; return V3(p.x + RING[0], p.y, p.z + RING[1]); };

export function createArena(H) {
  const { step, choose, stands, toast, later, leave } = H;
  const mark = () => { G.waypoint = { zone: 'city', pos: ringPos(), label: 'The breakers\' pit' }; toast('Waypoint: the breakers\' pit'); };

  function prize(i) {
    const s = arenaState(), slots = R.gearSlots(), it = R.give(R.rollItem(slots[i % slots.length], 9100 + i * 17, i + 1));
    s.owed[i] = it ? 0 : 1;
    toast(it ? `First win: ${it.name}` : 'Your pack is full. Cobb will hold your prize.', it ? 'good' : 'bad');
  }

  function job(i) {
    const tier = TIERS[i], total = tier.waves.length;
    let left = 0; // waves won when the player takes the smaller purse, 0 for the whole card
    function ring() {
      const c = ringPos();
      const k = step(`Step into the ring for the ${tier.name.toLowerCase()}`, {
        marker: () => ({ zone: 'city', pos: c, label: 'The pit' }),
        tick: (s, b, dt) => {
          const d = s.d, p = G.api.playerPos(), away = G.zone !== 'city' ? Infinity : flat(p, c);
          if (d.in && (away > REACH || !G.api.onFoot() || Math.abs(p.y - c.y) > 16)) { s.failed = 'You left the ring. The fee and the purse are Cobb\'s.'; return false; }
          if (!d.in) { if (away < 9 && G.api.onFoot() && Math.abs(p.y - c.y) < 6) { d.in = true; s.hot = true; wave(s, b); } return false; }
          if (d.foes) {
            if (d.foes.some(e => e.alive)) return false;
            d.foes = null; d.won++; const st = arenaState(); st.best[i] = Math.max(st.best[i], d.won);
            audio.sfx('pickup');
            if (d.won >= total) return true;
            G.api.heal(Math.round(G.player.maxHp * .35)); d.t = d.idle = 0; d.asked = false; s.text = `Catch your breath. Wave ${d.won} of ${total} won`;
            return false;
          }
          d.t += dt;
          if (!d.asked && d.t > 1.2 && !ui.isOpen()) { d.asked = true; offer(s, b); }
          else if (d.asked && !ui.isOpen()) { // nothing starts without a choice: a closed offer comes back
            if (d.go) wave(s, b); else if ((d.idle += dt) > 3) { d.asked = false; d.idle = 0; }
          }
          return false;
        },
        sub: s => (s.d.foes ? `${s.d.foes.filter(e => e.alive).length} left` : ''),
      });
      const start = k.start, end = k.end;
      k.start = () => { start(); Object.assign(k.d, { won: 0 }); };
      k.end = () => { if (k.d) k.d.over = true; end(); };
      function wave(s, b) {
        const d = s.d, looks = tier.waves[d.won], p = G.api.playerPos(), from = Math.atan2(p.z - c.z, p.x - c.x) + Math.PI;
        const pts = looks.map((_, n) => { const a = from + (n - (looks.length - 1) / 2) * .55; return V3(c.x + Math.cos(a) * 12, c.y, c.z + Math.sin(a) * 12); });
        // the cooldown runs from the first wave, so walking out or going down cannot be repeated for kill pay
        if (!d.won) arenaState().until = now() + COOL;
        d.go = false; d.foes = b.troops(looks, 'pirate', pts);
        d.foes.forEach((e, n) => { e.name = NAMES[looks[n]]; let m = tier.tough; if (tier.champion && d.won === total - 1 && !n) { m = tier.champion; e.name = 'Pit champion'; } e.hull = e.hullMax = Math.round(e.hull * m); });
        s.text = `Wave ${d.won + 1} of ${total}: clear the ring`;
      }
      function offer(s) {
        const d = s.d, won = d.won, take = partial(i, won);
        document.exitPointerLock?.();
        choose('Cobb', `Wave ${won} of ${total} won`, `Catch your breath. ${tier.purse} credits if you see the card out.`, [
          { t: 'Send them in', f: later(() => { d.go = true; }) },
          { t: `Take ${take} cr and leave`, note: 'The card is not cleared', f: later(() => { if (d.over || d.won !== won) return; left = won; s.done = true; }) }]);
      }
      return k;
    }
    return {
      title: `The pit: ${tier.name.toLowerCase()}`, reward: tier.purse, desc: `${total} waves in the breakers' pit. Stay inside the ring.`,
      steps: () => { left = 0; return [ring()]; },
      bonus: () => (left ? partial(i, left) - tier.purse : 0),
      win: () => {
        const s = arenaState(); s.until = now() + COOL;
        if (left) return;
        const first = !s.cleared[i]; s.cleared[i] = 1;
        stands([['traders', first ? 4 + i * 2 : 1]]);
        if (first) { stands([['kindling', 2 + i]]); prize(i); }
      },
    };
  }

  function enter(i) {
    const fee = TIERS[i].fee;
    if (H.busy() || G.credits < fee) return;
    G.credits -= fee; audio.sfx('buy');
    if (!H.start('act_pit' + i)) G.credits += fee;
    else G.api.save();
  }
  function pit() {
    const s = arenaState(), wait = s.until - now(), owed = s.owed.findIndex(v => v);
    choose('Cobb', 'The breakers\' pit', H.busy() ? 'You are on a job. Come back with both hands free.' : wait > 0 ? 'Still mopping. Give the deck a while.' : 'Stay inside the lamps. Step out and I keep the lot.', [
      ...TIERS.map((t, i) => {
        const locked = i > 0 && !s.cleared[i - 1], name = `${t.name}: ${t.waves.length} waves`;
        const note = locked ? `Clear the ${TIERS[i - 1].name.toLowerCase()} first` : wait > 0 ? `Opens in ${clock(wait)}` : `Purse ${t.purse} cr. Best ${s.best[i]} of ${t.waves.length}${s.cleared[i] ? ', cleared' : ''}`;
        return { t: `${name} (fee ${t.fee} cr)`, note, off: locked || wait > 0 || H.busy() || G.credits < t.fee, f: later(() => enter(i)) };
      }),
      ...(owed >= 0 ? [{ t: 'Collect your prize', off: R.packRoom() < 1, note: R.packRoom() < 1 ? 'Pack full' : '', f: later(() => { prize(owed); G.api.save(); }) }] : []),
      { t: 'Mark the ring on the map', f: later(mark) },
      leave], true);
  }
  const info = back => choose('Ledger', 'The breakers\' pit', 'Cobb runs it off the stern of the Grand Tamarind, on Keelside. See him for a place on the card.', [
    { t: 'Mark the ring on the map', f: later(mark) }, { t: 'Back', f: later(back) }, leave]);

  return {
    jobs: { act_pit0: () => job(0), act_pit1: () => job(1), act_pit2: () => job(2) }, deeds: {}, info,
    services: () => [{ t: 'The breakers\' pit', note: 'Fights for a purse', f: later(pit) }],
  };
}
