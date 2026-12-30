// Bounty warrants: three slots on Ledger's board, one per tier. Find a lead, confront the target, then take them in,
// talk them round, or take their money. State in G.flags.bounty = { won, c: [closed per slot], until: [played seconds] }.
import { G, V3, rng, clamp } from './core.js';
import { audio } from './audio.js';
import * as Checks from './checks.js';
import { record } from './deeds.js';
import { journalState } from './journal.js';

export const COOL = 360; // seconds of played time before a closed slot posts again
export const NEED = [0, 2, 5]; // warrants closed before each tier is posted
const BASE = [240, 420, 700], TOUGH = [2, 2.5, 3], LEADS = [1, 2, 2];
const T = (name, district, look, escorts, crime, line, o = {}) => ({ name, district, look, escorts, crime, line, ...o });
export const ROSTER = [[
  T('Dapper Sool', 'halden', 'thug', ['thug'], 'Forges ration stamps, badly and often.', 'Warrant? For me? These are collectibles.', { pay: 90 }),
  T('Rivet Annagh', 'glass', 'thug', ['thug'], 'Sold one boat engine to four buyers.', 'They each got a part of it. Ask them which part.', { pay: 110 }),
  T('Pennyweight Orlo', 'canopy', 'thug', ['wisp'], 'Taps the garden mains and sells the water back.', 'Water wants to be free. I merely charge it for the trip.', { pay: 100, need: { align: 'calm' } }),
], [
  T('Marrow Kell', 'foundry', 'baton', ['thug', 'thug'], 'Walked off with a furnace crew\'s wages.', 'They would only have spent it. I am saving them from that.', { pay: 220, need: { skill: ['sway', 1] } }),
  T('Ilsabet Crane', 'anchorage', 'marksman', ['thug', 'wisp'], 'Ships other people\'s cargo under her own name.', 'It was unattended. I attended to it.', { pay: 260 }),
  T('Tam Ferrule', 'sump', 'bulwark', ['thug', 'baton'], 'Collects debts nobody owes, with interest.', 'Everyone owes someone. I save them the search.', { need: { align: 'calm' } }),
], [
  T('Vey Harrowgate', 'pier', 'officer', ['marksman', 'thug', 'wisp'], 'Deserted with a garrison\'s payroll and kept the uniform.', 'I outrank whoever sent you. I outrank them quite a lot.', { need: { skill: ['sway', 1] } }),
  T('Gault Nine-Keys', 'keelside', 'bulwark', ['baton', 'thug', 'wisp'], 'Opens homes at night and remembers every lock.', 'Doors are a suggestion. So are warrants.', { pay: 400, need: { stand: ['traders', 20] } }),
  T('Mother Quench', 'collegium', 'marksman', ['bulwark', 'thug', 'wisp', 'wisp'], 'Sells coloured water as medgel.', 'Nobody has complained twice.'),
]];

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const int = v => (Number.isFinite(v) ? clamp(Math.floor(v), 0, 1e6) : 0);
const three = (v, f) => [0, 1, 2].map(i => f(Array.isArray(v) ? v[i] : 0));
const now = () => journalState().stats.time || 0;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clock = s => (s = Math.ceil(s), `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

// Saved state, repaired on every read: a damaged or older save must not throw
export function bountyState() {
  const s = obj((G.flags ||= {}).bounty), t = now();
  return (G.flags.bounty = { won: int(s.won), c: three(s.c, int), until: three(s.until, v => (Number.isFinite(v) ? clamp(v, 0, t + COOL) : 0)) });
}

export function createBounties(H) {
  const { step, choose, sway, stands, worth, posOf, toast, later, leave } = H;
  const target = (i, s = bountyState()) => ROSTER[i][s.c[i] % ROSTER[i].length];
  const wait = (i, s = bountyState()) => Math.max(0, s.until[i] - now());
  const where = t => G.api.place(t.district);
  const pay = (i, t) => worth(BASE[i], flat(posOf('halden'), posOf(t.district)) / 3 + 400);
  const mark = t => { G.waypoint = { zone: 'city', pos: posOf(t.district), label: where(t).name }; toast(`Waypoint: ${where(t).name}`); };

  // Open, level ground on the walk graph, away from named people and landing pads. The same seed gives the same places
  function spots(t, seed, n) {
    const pl = where(t), at = pl.nodes.filter((_, i) => pl.links[i].length).map(p => V3(p[0], p[1], p[2])).filter(p => Math.abs(p.y - pl.pos.y) < 1);
    const npcs = Object.values(G.npcs || {}).filter(q => q.zone === 'city');
    const open = at.filter(p => npcs.every(q => flat(p, q.pos) > 10) && (pl.pads || []).every(q => flat(p, q) > 16) && at.filter(q => q !== p && flat(p, q) < 16).length >= 2);
    const list = open.length >= n ? open : at, r = rng(seed), out = [list[Math.floor(r() * list.length)]];
    while (out.length < n) { const far = list.filter(p => out.every(q => flat(p, q) > 25)); const from = far.length ? far : list; out.push(from[Math.floor(r() * from.length)]); }
    return out.map(p => p.clone());
  }
  const beside = (t, c, n) => {
    const pl = where(t), near = pl.nodes.filter((p, i) => pl.links[i].length && Math.abs(p[1] - c.y) < .6).map(p => V3(p[0], p[1], p[2])).filter(p => flat(p, c) > 3 && flat(p, c) < 20).sort((a, b) => flat(a, c) - flat(b, c));
    return Array.from({ length: n }, (_, i) => near[i] || V3(c.x + Math.cos(i * 2.4) * 2, c.y, c.z + Math.sin(i * 2.4) * 2));
  };

  function job(i) {
    const s = bountyState(), t = target(i, s), reward = pay(i, t), bribe = Math.round(reward * 1.25 / 5) * 5, pl = where(t);
    let mode = 'force', been = false, paid = false;
    // once the player has reached the district, going far from it lets the target slip
    const gone = st => {
      const p = G.api.playerPos(), d = G.zone === 'city' ? flat(p, pl.pos) : Infinity;
      if (d < 220) been = true;
      if (been && d > 450) st.failed = `You left ${pl.name}. ${t.name} has slipped away.`;
      return !!st.failed;
    };
    const lead = () => {
      const at = spots(t, 700 + i * 31 + s.c[i], LEADS[i] + 1);
      return step(`Ask around ${pl.name} for ${t.name}`, {
        marker: () => ({ zone: 'city', pos: at[0], label: 'Lead' }),
        start: (st, b) => {
          at.slice(1).forEach((p, k) => {
            const h = b.interact({ zone: 'city', pos: p, label: 'Look for a lead', r: 3.5, f: () => {
              h.remove(); st.hits++; audio.sfx('pickup');
              toast(k ? `A receipt with ${t.name}'s thumb on it. Close now.` : `Word is ${t.name} has not left ${pl.name}.`);
              if (st.hits >= LEADS[i]) st.done = true;
            } });
          });
          st.marker = () => ({ zone: 'city', pos: at[1 + Math.min(st.hits, LEADS[i] - 1)], label: 'Lead' });
        },
        tick: st => { gone(st); return false; },
        sub: st => (LEADS[i] > 1 ? `${st.hits} of ${LEADS[i]}` : ''),
      });
    };
    const confront = () => {
      const c = spots(t, 40 + i * 17 + s.c[i] * 5, 1)[0];
      const k = step(`Confront ${t.name}`, {
        tick: (st, b) => {
          if (gone(st)) return false;
          const d = st.d;
          if (!d.man) { if (G.zone === 'city' && G.api.playerPos().distanceTo(c) < 70) arrive(st, b); return false; }
          return d.fight && d.foes.every(e => !e.alive);
        },
        sub: st => (st.d.fight ? `${st.d.foes.filter(e => e.alive).length} left` : ''),
      });
      k.marker = () => ({ zone: 'city', pos: k.d?.man?.alive ? k.d.man.pos : c, label: t.name });
      const end = k.end; k.end = () => { if (k.d) k.d.over = true; end(); };
      function fight(st, b) {
        const d = st.d, e = d.man; if (d.fight || d.over) return;
        // the slot closes for a while as soon as blows start, so an escort cannot be farmed by dropping the warrant
        bountyState().until[i] = now() + COOL;
        d.fight = true; st.hot = true; st.text = `Take ${t.name} down`; d.h.remove();
        e.hit = d.hit; e.faction = 'pirate'; e.angry = e.alert = true;
        d.foes = [e, ...b.troops(t.escorts, 'pirate', beside(t, c, t.escorts.length))];
      }
      // The target stands there as a bystander until spoken to, or until the player draws first
      function arrive(st, b) {
        const d = st.d, e = (d.man = b.troops(t.look, 'civil', [c])[0]);
        e.name = t.name; e.hull = e.hullMax = Math.round(e.hull * TOUGH[i]); d.hit = e.hit;
        e.hit = (dmg, own, dir) => { if (own !== G.player) return; fight(st, b); e.hit(dmg, own, dir); };
        const settle = how => { if (d.over || d.fight) return; mode = how; d.h.remove(); st.done = true; };
        d.h = b.interact({ zone: 'city', pos: c, label: `Confront ${t.name}`, r: 4, f: () => {
          document.exitPointerLock?.();
          choose(t.name, t.crime, t.line, [
            { t: 'Take them in by force', f: later(() => fight(st, b)) },
            { t: `Take their money and walk away (${bribe} cr)`, note: 'Fury. No hunter rank', f: later(() => { settle('bribe'); toast(`${t.name} pays up and melts into the crowd.`); }) },
            ...(t.need ? [{ t: 'Come quietly. It goes better for you', note: `[${Checks.tag(t.need)}]`, off: !Checks.met(t.need), f: later(() => { settle('talk'); toast(`${t.name} holds out both wrists.`); }) }] : []),
            ...(t.pay ? [{ t: `Settle what they owe and walk them in (${t.pay} cr)`, note: 'Calm', off: G.credits < t.pay, f: later(() => { if (G.credits < t.pay || d.over || d.fight) return; G.credits -= t.pay; paid = true; settle('talk'); toast(`${t.name} comes quietly.`); }) }] : []),
            leave]);
        } });
      }
      return k;
    };
    return {
      title: `Warrant: ${t.name}`, reward, desc: `${t.crime} Last seen in ${pl.name}.`,
      steps: () => { mode = 'force'; been = paid = false; return [lead(), confront()]; },
      bonus: () => (mode === 'bribe' ? bribe - reward : 0),
      win: () => {
        const st = bountyState(); st.c[i]++; st.until[i] = now() + COOL;
        record('warrant.' + t.district, mode === 'talk' && paid ? 'pay' : mode);
        if (mode === 'bribe') { sway(-4); stands([['traders', -4], ['syndicate', 3]]); return; }
        st.won++;
        if (mode === 'talk') sway(3);
        stands([['traders', 2 + i], ['syndicate', -2]]);
        const up = NEED.indexOf(st.won); if (up > 0) toast(`Ledger trusts you with tier ${up + 1} warrants now.`, 'good');
      },
    };
  }

  const back = f => ({ t: 'Back', f: later(f) });
  function warrant(i, arena) {
    const t = target(i), reward = pay(i, t);
    choose(t.name, `Tier ${i + 1} warrant, ${where(t).name}`, `${t.crime} Ledger pays ${reward} credits for them, brought in one way or another.`, [
      { t: 'Take the warrant', off: H.busy(), f: later(() => H.start('act_bounty' + i)) },
      { t: 'Mark the district on the map', f: later(() => mark(t)) },
      back(() => board(arena))]);
  }
  function board(arena) {
    const s = bountyState();
    choose('Ledger', 'Bounty warrants', `Warrants closed: ${s.won}. ${H.busy() ? 'Finish your current job first.' : 'Bring them in and I post a better class of person.'}`, [
      ...[0, 1, 2].map(i => {
        const t = target(i, s), w = wait(i, s);
        if (s.won < NEED[i]) return { t: `Tier ${i + 1}: locked`, note: `Needs ${NEED[i]} warrants closed`, off: true };
        if (w > 0) return { t: `Tier ${i + 1}: nothing posted`, note: `New warrant in ${clock(w)}`, off: true };
        return { t: `${t.name}, ${where(t).name} (${pay(i, t)} cr)`, note: t.crime, f: later(() => warrant(i, arena)) };
      }),
      { t: 'The breakers\' pit', note: 'Fights for a purse, Keelside', f: later(() => arena(() => board(arena))) },
      leave], true);
  }

  return { jobs: { act_bounty0: () => job(0), act_bounty1: () => job(1), act_bounty2: () => job(2) }, deeds: {}, board };
}
