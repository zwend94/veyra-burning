// Battles over Veyra that the player may join, and what winning or losing them leaves behind. State is G.flags.sky.
import { G, V3, rand } from './core.js';
import { flash, explode, bolt } from './fx.js';
import * as R from './rpg.js';
import { priceHooks } from './commerce.js';
import { helperFor } from './assist.js';
import { dayKey } from './contracts.js';
import { KINDS, SPOTS, HAULERS, WRECK, RADIO, STREET, HELD, SHUT } from './orbit-battle-lines.js';

const STEP = 1200, REST = 900, PAY = [1, .65, .45, .3];   // seconds of play: a step of the hold fades, then tiredness lifts
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const int = (v, a, b) => (Number.isInteger(v) ? Math.max(a, Math.min(b, v)) : 0);
const sec = (v, b) => (Number.isFinite(v) && v > 0 ? Math.min(v, b) : 0);
export function read(flags = G.flags) {
  const s = plain(flags?.sky) ? flags.sky : {};
  const log = (Array.isArray(s.log) ? s.log : []).filter(e => plain(e) && Object.hasOwn(KINDS, e.kind) && typeof e.end === 'string').slice(-4).map(e => ({ kind: e.kind, end: e.end, day: int(e.day, 0, 1e7) }));
  return { kin: int(s.kin, -3, 3), won: int(s.won, 0, 1e6), lost: int(s.lost, 0, 1e6), log, tired: int(s.tired, 0, 4), age: sec(s.age, STEP), rest: sec(s.rest, REST) };
}
// good: true holds the lanes a step, false loses one, null changes neither
export function record(kind, end, good, mine = true, flags = G.flags) {
  const s = read(flags);
  if (good === true) { s.won++; s.kin = Math.min(3, s.kin + 1); } else if (good === false) { s.lost++; s.kin = Math.max(-3, s.kin - 1); }
  if (good !== null) s.age = 0;
  if (mine) { s.tired = Math.min(4, s.tired + 1); s.rest = 0; }
  s.log = [...s.log, { kind, end, day: dayKey() }].slice(-4);
  return (flags.sky = s);
}
export function decay(dt, flags = G.flags) {
  const s = flags?.sky;
  if (!plain(s) || !(s.kin || s.tired)) return;
  if (s.kin && (s.age = sec(s.age, STEP) + dt) >= STEP) { s.age = 0; s.kin = int(s.kin, -3, 3); s.kin -= Math.sign(s.kin); }
  if (s.tired && (s.rest = sec(s.rest, REST) + dt) >= REST) { s.rest = 0; s.tired = int(s.tired, 0, 4) - 1; }
}
export const priceFactor = kin => 1 - int(kin, -3, 3) * .01;
export const payMul = tired => PAY[int(tired, 0, 3)];
export const available = joined => Object.keys(KINDS).filter(k => joined || !KINDS[k].joined);
priceHooks.push(m => (m && plain(G.flags?.sky) && (G.zone === 'city' || G.zone === 'space') ? priceFactor(G.flags.sky.kin) : 1));

export function createOrbitBattles(H) {
  const { step, choose, toast, later, worth, makeJob, offerJob, startJob, uiOpen, running } = H;
  const _v = V3();
  let flags = null, sight = null, wait = rand(240, 420), idle = 0, engaged = null, patrol = null, patT = 0, chatter = 0, volley = 0;

  const flying = () => G.mode === 'fly' && !G.skip;
  const say = (key, cap = 'Captain', now = false) => {
    if (!now && G.time < chatter) return;
    chatter = (G.time || 0) + 5;
    const [who, line] = RADIO[key];
    G.api.radio(who === 'cap' ? cap : who === 'dock' ? 'Cinder Dock' : who, line);
  };
  const tell = (t, k = 'good') => { if (t) toast(t, k); };
  const spot = (kind, r = Math.random) => {
    const all = SPOTS[kind].map(p => V3(...p)), p = G.zone === 'space' && G.player?.pos;
    if (!p) return all[Math.floor(r() * all.length)];
    const near = all.filter(a => { const d = a.distanceTo(p); return d >= 1500 && d <= 3000; });
    if (near.length) return near[Math.floor(r() * near.length)];
    // nowhere charted is the right distance off, so it is out in the open beside the player
    const a = r() * 6.283; return V3(p.x + Math.cos(a) * 2100, Math.max(150, Math.min(900, p.y)), p.z + Math.sin(a) * 2100);
  };

  // ---------------------------------------------------------------- one fight
  // Long-range fire that fills the sky between the two sides. It carries no damage and is aimed to miss, so the
  // fight is still decided by the ships' own guns; the player's side colour keeps it from ever touching the hero.
  const _a = V3(), SHOT = { dmg: 0, own: null, fac: 'kindling', col: 0, w: .7, len: 26, life: 1.3 };
  function crossfire(all, dt) {
    if ((volley -= dt) > 0) return;
    volley = .045;
    const n = all.length, a = all[Math.floor(Math.random() * n)];
    if (!a?.alive) return;
    const mine = a.faction === 'kindling';
    let b = null;
    for (let i = 0, k = Math.floor(Math.random() * n); i < n && !b; i++) { const e = all[(i + k) % n]; if (e.alive && e.faction !== 'civil' && (e.faction === 'kindling') !== mine && e.pos.distanceTo(a.pos) < 1100) b = e; }
    if (!b || a.faction === 'civil') return;
    _a.set(b.pos.x + rand(-28, 28), b.pos.y + rand(8, 30), b.pos.z + rand(-28, 28));
    SHOT.col = mine ? 0x8fe0ff : 0xff7a4a;
    bolt(a.pos, _v.copy(_a).sub(a.pos).normalize(), 700, SHOT);
    if (Math.random() < .12) flash(_a, rand(3, 9), 0xffc070, .25);
  }

  // Spawns are clipped to the live-ship budget
  function ships(s, b, type, faction, n, at, o) {
    const room = (G.quality === 0 ? 9 : 14) - s.d.all.filter(e => e.alive).length;
    if (room <= 0 || n <= 0) return [];
    const l = b.ships(type, faction, Math.min(n, room), at, o); s.d.all.push(...l); return l;
  }
  const toughen = (e, hull, shield) => { e.hull = e.hullMax = hull; e.shield = e.shieldMax = shield; };
  // steer a passive ship at a chosen speed: shipAI takes speed from how far off its destination looks
  const steer = (e, goal, speed) => {
    _v.copy(goal).sub(e.pos); const d = _v.length();
    e.dest.copy(e.pos).addScaledVector(_v.normalize(), Math.min(d, speed / .12));
    return d;
  };
  const leave = list => { for (const e of list) if (e.alive) { e.passive = true; e.target = null; e.ai.tgt = null; e.dest = V3(e.pos.x * 2.5, e.pos.y + 300, e.pos.z * 2.5 + 1500); } };

  function battle(kind, at, out, spec) {
    const def = KINDS[kind];
    const s = step(spec.find, {
      cp: true,
      marker: () => ({ zone: 'space', pos: s.d?.focus || at, label: def.title }),
      start: () => { Object.assign(s.d, { on: false, all: [], focus: null, away: 0, outro: 0, clock: 0, low: false }); s.text = spec.find; out.end = null; },
      tick: (_, b, dt) => {
        const d = s.d, P = G.player;
        if (G.prologueActive || G.safe || !P.alive) return false;
        if (out.end) return (d.outro -= dt) <= 0;
        if (!d.on) {
          if (G.zone !== 'space' || !flying() || P.pos.distanceTo(at) > 900) return false;
          d.on = true; engaged = { kind, flags: G.flags }; spec.begin(s, b);
          return false;
        }
        const far = G.zone !== 'space' || d.all.some(e => e.removed);
        if (far || P.pos.distanceTo(d.focus || at) > 2200) {
          if (!d.away) say('away', spec.cap, true);
          if (far || (d.away += dt) > 15) return lose(s, 'You left them to it.');
        } else d.away = 0;
        const v = G.veh;
        if (!d.low && v && v.hull < v.hullMax * .35) {
          d.low = true;
          // a friend patches the ship once, when it is needed; otherwise the usual warning
          const helper = helperFor('sky', {}, G.flags);
          if (helper?.effect === 'repair') { v.hull = v.hullMax; G.api.radio(helper.name, helper.line); } else say(spec.low, spec.cap, true);
        }
        d.clock += dt; if (spec.hot(d)) crossfire(d.all, dt); spec.run(s, b, dt); return false;
      },
      sub: () => (out.end ? '' : !s.d.on ? '' : spec.sub(s)),
    });
    s.fight = true;
    return s;
  }
  function lose(s, why) {
    const kind = engaged?.kind || running(); engaged = null;
    record(kind, 'lost', false); say(kind === 'sky_convoy' ? 'convoy_lost' : kind === 'sky_line' ? 'line_lost' : 'wreck_lost', 'Captain', true);
    s.failed = why; return false;
  }
  function win(s, out, end, good, text, radio, cap) {
    out.end = end; out.good = good; s.d.outro = 5; s.text = text; say(radio, cap, true); toast(text, 'good');
  }
  // a dialog is offered when nothing else is up, and again if it was closed unanswered
  function ask(s, dt, f) { if ((s.d.askT = (s.d.askT || 0) - dt) > 0 || uiOpen()) return; s.d.askT = 2; s.d.asked = (s.d.asked || 0) + 1; f(); }

  function makeBattle(kind, r, at, spec, outcome) {
    const def = KINDS[kind], pos = at || spot(kind, r), mul = payMul(read().tired), out = { end: null, good: null };
    const j = { title: def.title, reward: Math.max(5, Math.round(worth(def.base, 2000) * mul / 5) * 5), desc: def.desc, xp: Math.round(R.XP.job * 1.6 * mul) };
    j.at = pos;
    j.steps = () => [battle(kind, pos, out, spec(pos, out))];
    j.bonus = () => Math.round(j.reward * ((outcome(out, mul).pay ?? 1) - 1));
    j.win = () => {
      const o = outcome(out, mul); engaged = null;
      record(kind, out.end, out.good);
      // standing and temperament only from the first couple in an hour, so they cannot be farmed
      if (mul > .5) { if (o.lean) tell(R.lean(o.lean, o.lean > 0 ? 'mercy' : 'cruelty'), o.lean > 0 ? 'good' : 'bad'); for (const [f, n] of o.stand || []) tell(R.stand(f, n), n > 0 ? 'good' : 'bad'); }
      for (const [m, n] of Object.entries(o.mats || {})) { const got = R.addMaterial(m, Math.max(1, Math.round(n * mul))); toast(got ? `Salvage: ${got} ${R.MATERIALS[m].toLowerCase()}` : `Hold full. The ${R.MATERIALS[m].toLowerCase()} stays out there`, got ? 'good' : 'info'); }
    };
    return j;
  }

  const jobs = {
    sky_convoy: (r, at) => makeBattle('sky_convoy', r, at, (pos, out) => {
      const lane = V3(400, 300, -1400).sub(pos), len = Math.max(700, Math.min(1300, lane.length() - 450));
      lane.normalize();
      const goal = pos.clone().addScaledVector(lane, len), side = V3(-lane.z, 0, lane.x).normalize();
      const cap = HAULERS[0][1];
      const wave = (s, b, from, n, heavy) => {
        const mid = s.d.focus.clone().addScaledVector(from, 650); mid.y += 90;
        const low = G.quality === 0;
        const l = ships(s, b, 'scrapper', 'pirate', low ? n - 2 : n, mid, { spread: 110, skill: .35, name: 'Raider', face: s.d.focus });
        if (heavy) l.push(...ships(s, b, 'halberd', 'pirate', 1, mid, { spread: 40, name: 'Raider gunship', face: s.d.focus }));
        s.d.raiders.push(...l);
      };
      const alive = l => { let n = 0; for (const e of l) if (e.alive) n++; return n; };
      return {
        cap, low: 'low', find: 'Reach the Bread Run', hot: d => d.waves > 0,
        begin: (s, b) => {
          const d = s.d; d.focus = pos.clone(); d.raiders = []; d.haul = []; d.pace = null; d.waves = 0; d.left = 3; d.think = 0;
          HAULERS.forEach(([name], i) => {
            const p = pos.clone().addScaledVector(side, (i - 1) * 110).addScaledVector(lane, i === 1 ? 60 : 0);
            const [e] = ships(s, b, 'freighter', 'kindling', 1, p, { spread: 0, name, face: goal, passive: true, dest: p.clone() });
            toughen(e, 600, 140); d.haul.push(e);
          });
          s.text = 'Tell the haulers how to run it';
        },
        run: (s, b, dt) => {
          const d = s.d;
          let n = 0, home = 0; d.focus.set(0, 0, 0);
          for (const e of d.haul) if (e.alive) { n++; d.focus.add(e.pos); }
          if (n < d.left) { d.left = n; say('loss', cap, true); }
          if (!n) return lose(s, 'All three haulers are gone.');
          d.focus.divideScalar(n);
          if (!d.pace) {
            const go = pace => () => { if (d.pace) return; d.pace = pace; d.clock = 0; say('convoy_' + pace, cap, true); };
            if (d.asked >= 3) return void go('close')();
            return void ask(s, dt, () => choose(cap, 'The Bread Run', RADIO.convoy_ask[1], [
              { t: 'Hold close to me', note: 'Slower, tighter. They stay under your guns.', f: later(go('close')) },
              { t: 'Run for it', note: 'Faster. The second wave will be in front of you.', f: later(go('run')) }]));
          }
          for (const e of d.haul) if (e.alive && steer(e, goal, d.pace === 'run' ? 40 : 22) < 110) home++;
          const gone = 1 - d.focus.distanceTo(goal) / len;
          if (d.waves === 0 && d.clock > 3) { d.waves = 1; wave(s, b, side, 4, false); say('wave1', cap, true); }
          else if (d.waves === 1 && (gone > (d.pace === 'run' ? .3 : .5) || (d.clock > 10 && !alive(d.raiders) && gone > .15))) {
            d.waves = 2; const from = d.pace === 'run' ? lane : side.clone().negate().addScaledVector(lane, -.5).normalize();
            wave(s, b, from, 4, G.quality !== 0); say(d.pace === 'run' ? 'wave2_ahead' : 'wave2', cap, true);
          }
          if ((d.think -= dt) <= 0) { d.think = .7; for (let i = 0; i < d.raiders.length; i++) { const e = d.raiders[i]; if (e.alive && !e.target?.alive) e.target = d.haul.find((h, k) => h.alive && k >= i % 3) || d.haul.find(h => h.alive); } }
          s.text = d.waves < 2 ? 'Keep the raiders off the haulers' : 'Second wave. Get the haulers to the dock';
          if (home === n || (d.waves === 2 && !alive(d.raiders))) {
            out.home = n; leave(d.raiders);
            win(s, out, n >= 2 ? 'won' : 'thin', n >= 2 ? true : null, `${n} of 3 haulers through`, n >= 2 ? 'convoy_win' : 'convoy_thin', cap);
          }
        },
        sub: s => `${s.d.left} of 3 haulers${s.d.pace ? `, ${Math.round(s.d.focus.distanceTo(goal))} m to go` : ''}`,
      };
    }, out => ({ pay: (out.home || 0) / 3, lean: 2, stand: [['traders', (out.home || 0) * 2]], mats: { scrap: out.home || 0 } })),

    sky_line: (r, at) => makeBattle('sky_line', r, at, (pos, out) => {
      const cap = 'Deke';
      return {
        cap, low: 'line_low', find: 'Join the finches at the picket', hot: d => !d.asked,
        begin: (s, b) => {
          const d = s.d, low = G.quality === 0; d.focus = pos.clone(); d.answer = null;
          const [flag] = ships(s, b, 'halberd', 'dominion', 1, pos, { spread: 0, name: 'Picket flagship' });
          toughen(flag, 900, 420); d.flag = flag;
          d.tenders = [-1, 1].map(k => {
            const p = V3(pos.x + k * 260, pos.y + 40, pos.z - 220), [e] = ships(s, b, 'freighter', 'dominion', 1, p, { spread: 0, name: 'Shield tender', passive: true, dest: p.clone(), face: pos });
            toughen(e, 260, 60); return e;
          });
          d.screen = ships(s, b, 'lancet', 'dominion', low ? 3 : 5, V3(pos.x, pos.y + 60, pos.z + 120), { spread: 220, skill: .4, name: 'Screen lancet' });
          d.wing = ships(s, b, 'finch', 'kindling', low ? 3 : 4, V3(pos.x + 120, pos.y, pos.z + 600), { spread: 140, skill: .45, name: 'Kindling finch', face: pos });
          for (const e of [flag, ...d.tenders, ...d.screen]) e.angry = true;
          // while the tenders live the screen cannot be broken; afterwards she holds together long enough to ask
          const base = flag.hit;
          flag.hit = (dmg, own) => {
            const fed = d.tenders.some(e => e.alive), room = fed ? flag.shield - 1 : d.answer ? Infinity : flag.shield + flag.hull - flag.hullMax * .22;
            base(Math.min(dmg, Math.max(0, room)), own);
          };
          d.fed = true; s.text = 'Destroy the two tenders feeding the picket'; say('line_go', cap, true);
        },
        run: (s, b, dt) => {
          const d = s.d, flag = d.flag, n = (d.tenders[0].alive ? 1 : 0) + (d.tenders[1].alive ? 1 : 0);
          if (n) flag.shield = Math.min(flag.shieldMax, flag.shield + flag.shieldMax * .25 * dt);
          else if (d.fed) { d.fed = false; s.text = 'Screen down. Break the flagship'; say('line_screen', cap, true); }
          if (!flag.alive) return win(s, out, 'finished', true, 'The picket is broken', 'line_finished', cap);
          if (n || d.answer || flag.hull > flag.hullMax * .25) return;
          if (!d.asked) { say('line_offer', cap, true); flag.passive = true; flag.ai.tgt = null; s.text = 'The flagship is offering to surrender'; }
          ask(s, dt, () => choose('Picket captain', 'Open channel', RADIO.line_offer[1], [
            { t: 'Strike your lights. We will take you in', note: 'Calm. Prisoners, not salvage', f: later(() => {
              d.answer = 'spared'; flag.faction = 'civil'; flag.struck = true; leave(d.screen);
              win(s, out, 'spared', true, 'The picket has surrendered', 'line_spared', cap);
            }) },
            { t: 'No. Finish it', note: 'Fury. Salvage', f: later(() => { d.answer = 'finish'; flag.passive = false; s.text = 'Finish the flagship'; }) }]));
        },
        sub: s => {
          const d = s.d, n = d.tenders.filter(e => e.alive).length;
          return `${n ? `${n} tender${n > 1 ? 's' : ''} feeding the screen` : 'No screen'} - flagship hull ${Math.max(0, Math.round(d.flag.hull / d.flag.hullMax * 100))}%`;
        },
      };
    }, out => (out.end === 'spared' ? { pay: 1, lean: 3, stand: [['traders', 5], ['kindling', 4]] } : { pay: 1.3, lean: -3, stand: [['kindling', 5]], mats: { plating: 4, coolant: 2 } })),

    sky_wreck: (r, at) => makeBattle('sky_wreck', r, at, (pos, out) => {
      const cap = WRECK[1], TOW = 24;
      const raid = (s, b, k, n, name, type = 'scrapper') => {
        const from = V3(pos.x + k * 620, pos.y + 70 * k, pos.z + k * 180);
        s.d.raiders.push(...ships(s, b, type, 'pirate', n, from, { spread: 90, skill: .3, name, face: pos, target: s.d.hulk }));
      };
      return {
        cap, low: 'wreck_low', find: 'Reach the drifting hauler', hot: d => !d.asked,
        begin: (s, b) => {
          const d = s.d; d.focus = pos.clone(); d.raiders = []; d.tow = 0; d.waves = 1; d.who = null;
          const [e] = ships(s, b, 'freighter', 'kindling', 1, pos, { spread: 0, name: WRECK[0], passive: true, dest: pos.clone() });
          toughen(e, 800, 120); d.hulk = e;
          raid(s, b, 1, G.quality === 0 ? 2 : 3, 'Raider');
          s.text = 'Stay within 160 m of the hauler while the tow line catches'; say('wreck_go', cap, true);
        },
        run: (s, b, dt) => {
          const d = s.d, h = d.hulk;
          if (!h.alive) return lose(s, `The ${WRECK[0]} is gone.`);
          if (!d.hurt && h.hull < h.hullMax * .6) { d.hurt = true; say('wreck_hurt', cap, true); }
          if (d.tow < TOW) {
            if (flying() && G.player.pos.distanceTo(h.pos) <= 160) d.tow += dt;
            if (d.waves === 1 && (d.tow > TOW * .35 || d.clock > 25)) { d.waves = 2; raid(s, b, -1, G.quality === 0 ? 3 : 4, 'Salvager'); say('wreck_salvage', cap, true); }
            if (d.waves === 2 && d.tow > TOW * .7) { d.waves = 3; if (G.quality !== 0) raid(s, b, 1, 1, 'Raider gunship', 'halberd'); }
            return;
          }
          if (!d.asked) { leave(d.raiders); say('wreck_tow', cap, true); s.text = 'Decide who gets the cargo'; }
          const give = who => () => { if (d.who) return; d.who = who; win(s, out, who, true, who === 'crew' ? 'The crew keep their cargo' : who === 'kindling' ? 'The cargo goes to the Kindling' : 'The cargo is yours', 'wreck_' + who, cap); };
          if (!d.who) ask(s, dt, () => choose(cap, 'The cargo', RADIO.wreck_tow[1], [
            { t: 'It is yours. Get it home', note: 'Calm. Traders remember', f: later(give('crew')) },
            ...(G.joined ? [{ t: 'The Kindling need it', note: 'Kindling standing', f: later(give('kindling')) }] : []),
            { t: 'I will take it', note: 'Fury. Credits and materials', f: later(give('self')) }]));
        },
        sub: s => `Tow line ${Math.min(100, Math.round(s.d.tow / TOW * 100))}% - hauler hull ${Math.max(0, Math.round(s.d.hulk.hull / s.d.hulk.hullMax * 100))}%`,
      };
    }, out => (out.end === 'crew' ? { pay: .7, lean: 4, stand: [['traders', 6]] }
      : out.end === 'kindling' ? { pay: .8, stand: [['kindling', 7]], mats: { coolant: 2 } }
        : { pay: 1.5, lean: -4, stand: [['traders', -4]], mats: { ore: 3, scrap: 3, coolant: 2 } })),
  };

  // ---------------------------------------------------------------- sightings
  function sighting(kind) {
    const list = available(G.joined), last = read().log.at(-1)?.kind;
    const k = list.includes(kind) ? kind : list.filter(x => x !== last)[Math.floor(Math.random() * list.filter(x => x !== last).length)] || list[0];
    sight = { kind: k, at: spot(k), left: 180, t: 0, n: 0 };
    say('sight_' + k, WRECK[1], true); toast(`Battle sighted: ${KINDS[k].title}. Fly to within 900 m to join`, 'info');
    return sight;
  }
  // cheap distant fire: flashes where the fight is, no ships until the player gets there
  function glimmer(dt) {
    if ((sight.t -= dt) > 0) return;
    sight.t = rand(.12, .45); const a = sight.at;
    _v.set(a.x + rand(-160, 160), a.y + rand(-60, 60), a.z + rand(-160, 160));
    if (++sight.n % 11 === 0) explode(_v, rand(3, 5)); else flash(_v, rand(7, 18), Math.random() < .5 ? 0xff7a5a : 0x8fe0ff, rand(.15, .35));
  }
  function watch(dt, busy) {
    if (sight) {
      if ((sight.left -= dt) <= 0) {
        const held = Math.random() < .25;
        record(sight.kind, held ? 'held' : 'unanswered', held, false); if (G.zone === 'space') say(held ? 'held' : 'unanswered', 'Captain', true);
        sight = null; return;
      }
      if (G.zone !== 'space') return;
      glimmer(dt);
      if (!busy && !running() && flying() && G.player.pos.distanceTo(sight.at) < 900) { const s = sight; if (startJob(makeJob(s.kind, s.at))) sight = null; }
      return;
    }
    if (G.zone !== 'space' || !flying() || busy || running()) return;
    if ((idle += dt) < wait) return;
    // not over somebody else's fight
    if (G.ents.some(e => e.mission && e.kind === 'ship' && e.alive && e !== patrol?.ships[0] && !patrol?.ships.includes(e) && e.pos.distanceTo(G.player.pos) < 2500)) { idle = wait - 30; return; }
    idle = 0; wait = rand(240, 420); sighting();
  }

  // ---------------------------------------------------------------- what stays by Cinder Dock
  const dropPatrol = () => { if (patrol) G.api.removeEnts(patrol.ships); patrol = null; };
  function loiter() {
    const kin = read().kin, want = kin >= 2 ? 'kin' : kin <= -2 ? 'dom' : null;
    if (patrol && (patrol.ships.some(e => e.removed) || G.zone !== 'space')) dropPatrol();
    if (G.zone !== 'space') return;
    const d = G.player.pos.distanceTo(_v.set(400, 300, -1400));
    if (patrol && (patrol.want !== want || d > 4500)) dropPatrol();
    if (patrol || !want || d > 2400 || running()?.startsWith('sky_')) return;
    const at = V3(1000, 480, -900);
    patrol = { want, ships: want === 'kin' ? G.api.spawnShips('finch', 'kindling', 3, at, { spread: 160, name: 'Lane patrol' }) : G.api.spawnShips('lancet', 'dominion', 2, at, { spread: 140 }) };
  }

  const offers = (id, busy) => {
    if (!['varro', 'quartermaster', 'ledger'].includes(id) || (id === 'varro' && !G.joined)) return [];
    const list = available(G.joined), n = read().won + read().lost, kind = list[(n + (id === 'varro' ? 1 : 0)) % list.length];
    return [{ t: 'Anyone in trouble up there?', note: `${KINDS[kind].title}, a battle in orbit`, off: busy || !!running(), f: later(() => {
      const who = id === 'varro' ? ['Commander Varro', 'Long Patience'] : id === 'ledger' ? ['Ledger', 'Job broker'] : ['Quartermaster', 'Long Patience stores'];
      offerJob(who[0], who[1], id === 'varro' ? 'There is. I have nobody spare, which is why I am looking at you.' : id === 'ledger' ? 'There is always someone. This one is paying.' : 'Stores heard it on the open band. Sign here if you mean to help.', makeJob(kind));
    }) }];
  };

  const api = {
    jobs,
    // standing moves are decided by how each fight ended, not by its kind
    deeds: {},
    services: offers,
    talk: () => {
      const s = read(), e = s.log.at(-1); if (!e) return [];
      const key = e.end === 'unanswered' || e.end === 'held' ? e.end : `${e.kind}_${e.end}`;
      return [...(STREET[key] || []), ...(s.kin >= 2 ? HELD : s.kin <= -2 ? SHUT : [])];
    },
    // where an unjoined sighting is, for the map and the HUD
    marker: () => (sight ? { zone: 'space', pos: sight.at, label: KINDS[sight.kind].sight, kind: 'job' } : null),
    update(dt, busy) {
      if (G.flags !== flags) { flags = G.flags; sight = null; engaged = null; idle = 0; wait = rand(240, 420); chatter = 0; dropPatrol(); }
      if (G.prologueActive || G.safe || !G.player?.alive) return;
      // dropped from the board or the pause menu: that counts as walking away
      if (engaged && running() !== engaged.kind) { record(engaged.kind, 'lost', false); engaged = null; }
      decay(dt);
      if ((patT -= dt) <= 0) { patT = 1; loiter(); }
      watch(dt, busy);
    },
    sighting,
  };
  G.skyBattles = api; // lets tests and tools raise a sighting without waiting minutes for one
  return api;
}
