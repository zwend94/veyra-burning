// Street encounters on foot: short ambient jobs that start when the player walks up to them.
// Each one is built from the same step helpers as story and side jobs (step, bag, kill, converse), so it
// removes what it spawned when it ends or fails. missions.js passes those helpers in; this module owns the
// content, the weighting and the rolls. It reaches the engine only through G.api and the dialogue in ui.js.
import { G, V3 } from './core.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import * as R from './rpg.js';
import * as Checks from './checks.js';
import { approachesFor } from './approaches.js';
import { record } from './deeds.js';

const CHANCE = .6;                 // share of city events that are encounters while any is eligible
const rep = f => R.rpgState().standing[f] || 0;
const off = (p, x, z) => V3(p.x + x, p.y, p.z + z);
// n points round p, each drawn in toward it until somebody can stand there
const inward = (p, x, z) => { let k = 1; while (k > .3 && !G.api.footing(off(p, x * k, z * k))) k -= .2; return off(p, x * k, z * k); };
const around = (p, n, r) => Array.from({ length: n }, (_, i) => inward(p, Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r));
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// district weight table: a district missing from the table, or no district at all, scores 0
const DW = w => c => w[c.district] || 0;
const RECENT = 5;                  // this many of the last rolls sit out while anything else can happen
const RANGE = 220, AWAY = 4, AGE = 300; // the leash: metres, seconds beyond them, seconds in all

// Walk points of the district the player stands in: along its clear walk lines, a few metres apart, so that what is
// placed on them has somewhere to stand and can be reached
const place = () => G.api.place(G.api.dockedAt());
const nodes = () => {
  const pl = place(), out = [];
  (pl?.nodes || []).forEach((a, i) => (pl.links?.[i] || []).forEach(k => {
    if (k < i) return;
    const b = pl.nodes[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 3);
    for (let j = 0; j <= n; j++) out.push(V3(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n));
  }));
  // not beside a terminal, door or lift: E would work that instead
  const taken = (G.handles || []).filter(h => h.zone === 'city' && h.pos);
  return out.filter(q => taken.every(h => Math.abs(h.pos.y - q.y) > 4 || flat(h.pos, q) > (h.r || 3) + 3));
};
// each wanted point moved to the nearest walk point, no two sharing one
const footing = pts => {
  const all = nodes(), got = [];
  for (const p of pts) got.push(all.filter(q => Math.abs(q.y - p.y) < 2 && flat(q, p) < 40 && got.every(g => flat(g, q) >= 2)).sort((a, b) => flat(a, p) - flat(b, p))[0] || p);
  return got;
};
const snap = p => nodes().filter(n => Math.abs(n.y - p.y) < 2 && flat(n, p) < 30).sort((a, b) => flat(a, p) - flat(b, p))[0] || p;
// n points between lo and hi metres from c, at least 3 m apart
function spots(c, n, lo = 3, hi = 30) {
  const got = [], all = nodes().filter(q => Math.abs(q.y - c.y) < 2 && flat(q, c) >= lo && flat(q, c) <= hi).map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]);
  for (const [, q] of all) if (got.length < n && got.every(g => flat(g, q) >= 3)) got.push(q);
  while (got.length < n) got.push(off(c, Math.cos(got.length * 2.4) * (lo + 3), Math.sin(got.length * 2.4) * (lo + 3)));
  return got;
}
// Every step of one job shares a clock and a distance limit, so nothing outlives the player's interest
function leash(c) {
  let age = 0, away = 0;
  return s => {
    const t = s.tick;
    s.tick = dt => {
      age += dt; away = flat(G.api.playerPos(), c) > RANGE ? away + dt : 0;
      if (G.zone !== 'city') s.failed = 'You left it all behind.';
      else if (away > AWAY) s.failed = 'Too far away. Someone else will have to sort it.';
      else if (age > AGE) s.failed = 'The moment has passed.';
      return !s.failed && t(dt);
    };
    return s;
  };
}

export function createEncounters(H) {
  const { step, bag, kill, converse, sway, stands, worth, calm } = H;

  // Walk up to each point and use it; done when all are gathered
  const gather = (text, want, label) => { const pts = footing(want); return step(text, {
    marker: () => ({ zone: 'city', pos: pts[0], label }),
    start: (s, b) => {
      s.hits = 0;
      for (const p of pts) {
        const h = b.interact({ zone: 'city', pos: p, label, r: 3, f: () => { h.remove(); s.hits++; audio.sfx('pickup'); if (s.hits >= pts.length) s.done = true; } });
      }
    },
    sub: s => `${s.hits} of ${pts.length}`,
  }); };
  // A short talk with someone standing at a point; the conversation is the whole encounter
  const chat = (text, c, label, pages) => step(text, {
    marker: () => ({ zone: 'city', pos: c, label }),
    start: (s, b) => {
      const h = b.interact({ zone: 'city', pos: c, label, r: 3, f: () => converse(pages, () => { h.remove(); s.done = true; }) });
    },
  });
  const fight = (text, c, label, look, faction, n, r) => kill(text, {
    zone: 'city', range: 40, at: () => c, label,
    spawn: b => b.troops(look, faction, around(c, n, r)),
  });

  // Walk up, hear the case, pick. The point stays until an option is taken, so leaving the talk costs nothing.
  // An option's run() may add further steps or set ctx.win and ctx.bonus; a returned string ends the job unpaid with that message
  const decide = (ctx, text, c, label, who, say, opts) => step(text, {
    marker: () => ({ zone: 'city', pos: c, label }),
    start: (s, b) => {
      const h = b.interact({ zone: 'city', pos: c, label, r: 3, f: () => {
        document.exitPointerLock?.();
        ui.choose({ name: who, sub: '', text: say, opts: [...opts, ...approachOpts(ctx)].map(o => {
          const full = !!o.item && !R.itemFits(o.item), locked = !!o.need && !Checks.met(o.need);
          return { t: o.cost ? `${o.t} (${o.cost} cr)` : o.t, note: full ? 'Pack full' : o.need ? `[${Checks.tag(o.need)}]` : o.note, off: locked || full || o.cost > G.credits, f: () => {
          if (!G.handles.includes(h) || locked || o.cost > G.credits) return;
          h.remove();
          if (o.cost) { G.credits -= o.cost; ctx.bonus = -ctx.reward; audio.sfx('buy'); }
          const why = o.run?.();
          if (why) s.failed = why; else { if (o.deed) ctx.deed = o.deed; s.done = true; }
        } };
        }) });
      } });
    },
  });
  // The ways this encounter opens to a particular build; asked for once per conversation
  const approachOpts = ctx => (ctx.approaches || []).map(a => ({ t: a.t, need: a.need, deed: a.key, run: () => {
    ctx.win = () => { stands(a.stands); if (a.sway) sway(a.sway); };
  } }));
  // Something that walks the district's own paths until it is caught
  const chase = (text, c, label, secs, why) => {
    let h;
    return step(text, {
      marker: () => ({ zone: 'city', pos: h?.pos || c, label }),
      start: (s, b) => {
        h = b.interact({ zone: 'city', pos: c, label, r: 3, f: () => { h.remove(); s.done = true; audio.sfx('pickup'); } });
        const pl = place(), d = i => Math.hypot(pl.nodes[i][0] - c.x, pl.nodes[i][2] - c.z);
        s.d.to = pl?.links ? pl.nodes.map((n, i) => i).filter(i => pl.links[i].length && Math.abs(pl.nodes[i][1] - c.y) < 2).sort((a, z) => d(a) - d(z))[0] : undefined;
        s.d.pl = pl; s.d.from = -1;
      },
      tick: (s, b, dt) => {
        if (s.t > secs) s.failed = why;
        const { pl, to } = s.d;
        if (to === undefined) return false;
        const n = pl.nodes[to], dx = n[0] - h.pos.x, dy = n[1] - h.pos.y, dz = n[2] - h.pos.z, L = Math.hypot(dx, dy, dz), m = 3 * dt;
        if (L > m) { h.pos.x += dx / L * m; h.pos.y += dy / L * m; h.pos.z += dz / L * m; return false; }
        const near = pl.links[to].filter(i => Math.abs(pl.nodes[i][1] - c.y) < 2 && Math.hypot(pl.nodes[i][0] - c.x, pl.nodes[i][2] - c.z) < 40);
        const on = near.filter(i => i !== s.d.from), l = on.length ? on : near.length ? near : pl.links[to];
        s.d.from = to; s.d.to = l[Math.floor(Math.random() * l.length)];
        return false;
      },
    });
  };
  // Stand by the point without moving
  const still = (text, c, label, secs) => step(text, {
    marker: () => ({ zone: 'city', pos: c, label }),
    tick: (s, b, dt) => {
      const p = G.api.playerPos(), quiet = G.api.onFoot() && flat(p, c) < 6 && s.d.p && p.distanceTo(s.d.p) < dt * .4;
      s.hits = quiet ? s.hits + dt : 0; s.d.p = p;
      return s.hits >= secs;
    },
    sub: s => `${Math.floor(s.hits)} of ${secs} seconds`,
  });
  // Points that must be used one after another, against the clock
  const inOrder = (text, pts, label, secs, why) => {
    let at = 0;
    return step(text, {
      marker: () => ({ zone: 'city', pos: pts[at], label }),
      start: (s, b) => {
        const next = () => { at = s.hits; const h = b.interact({ zone: 'city', pos: pts[at], label, r: 3, f: () => { h.remove(); audio.sfx('pickup'); if (++s.hits >= pts.length) s.done = true; else next(); } }); };
        next();
      },
      tick: s => { if (s.t > secs) s.failed = why; return false; },
      sub: s => `${s.hits} of ${pts.length}`,
    });
  };
  // Several places to look, one of which is right
  const search = (text, c, pts, label, miss) => step(text, {
    marker: () => ({ zone: 'city', pos: c, label }),
    start: (s, b) => {
      const at = Math.floor(Math.random() * pts.length);
      pts.forEach((p, i) => {
        const h = b.interact({ zone: 'city', pos: p, label, r: 3, f: () => { h.remove(); if (i === at) { s.done = true; audio.sfx('pickup'); } else ui.toast(miss, 'info'); } });
      });
    },
  });

  const ENC = [
    { id: 'pickpocket', label: 'Pickpocket', title: 'Pickpocket', shout: 'Shouting ahead: someone just lost a purse.',
      weight: c => DW({ sump: 2, glass: 1.5, halden: 1, canopy: .5 })(c) * (c.night ? 1.5 : 1),
      base: 60, dist: 200, win: () => stands([['traders', 1]]),
      steps: c => [fight('Get the purse back', c, 'Pickpocket', 'thug', 'pirate', 1, 3)] },
    { id: 'checkpoint', label: 'Dominion checkpoint', title: 'Checkpoint', shout: 'A checkpoint has gone up on the next street.',
      weight: c => (G.freeHere ? 0 : 1) * DW({ court: 2, halden: 1 })(c) * (c.day ? 1.5 : .6) * (rep('dominion') <= -10 ? 3 : rep('dominion') >= 20 ? .3 : 1),
      base: 150, dist: 400,
      // decided when the encounter starts: a Dominion that has no quarrel with you waves you through
      variant: () => rep('dominion') >= 0,
      win: waved => (waved ? stands([['dominion', 2]]) : stands([['dominion', -3], ['kindling', 2]])),
      steps: (c, waved) => [waved
        ? chat('Talk your way past the checkpoint', c, 'Checkpoint', [
          ['Sergeant', 'Citizen. Papers, or a reason to be alive.', 'Papers are in my other coat.'],
          ['Sergeant', 'Keep the other coat. Move along, and do not look at the lamps.', 'Looking at the lamps. Lovely lamps.']])
        : fight('Clear the checkpoint', c, 'Checkpoint', 'trooper', 'dominion', 2, 5)] },
    { id: 'crates', label: 'Spilled cargo', title: 'Spilled cargo', shout: 'Crates have burst open somewhere close by.',
      weight: c => DW({ halden: 2, canopy: 2, glass: 1 })(c) * (c.day ? 1.5 : 1),
      base: 70, dist: 180, win: () => stands([['traders', 2]]),
      steps: c => [gather('Gather the spilled crates', around(c, 3, 4), 'Crate')] },
    { id: 'valves', label: 'Gas leak', title: 'Gas leak', shout: 'Hissing from a pipe. Something is venting.',
      weight: c => (c.night ? DW({ sump: 3, glass: 1, halden: .5 })(c) : 0),
      base: 90, dist: 260, win: () => stands([['traders', 1]]),
      steps: c => [gather('Shut the gas valves', [off(c, 2, 0), off(c, -2, 1)], 'Valve')] },
    { id: 'drones', label: 'Wisp swarm', title: 'Wisp swarm', shout: 'Lights are swarming over the rooftops.',
      weight: c => (c.night ? DW({ glass: 2, halden: 1, court: .5 })(c) : 0),
      base: 120, dist: 320, win: () => stands([['kindling', 1]]),
      steps: c => [fight('Bring the drones down', c, 'Drones', 'wisp', 'dominion', 3, 4)] },
    { id: 'parcel', label: 'Soaked parcel', title: 'Soaked parcel', shout: 'A courier dropped a parcel in the rain.',
      weight: c => (c.rain ? DW({ halden: 1.5, canopy: 1, glass: 1, sump: 1 })(c) : 0),
      base: 110, dist: 260, win: () => stands([['kindling', 2]]),
      steps: c => {
        const drop = footing([off(c, 14, 0)])[0];
        return [gather('Pick up the parcel', [c], 'Parcel'),
          step('Take it to the Kindling drop', {
            marker: () => ({ zone: 'city', pos: drop, label: 'Drop' }),
            tick: s => { if (s.t > 120) s.failed = 'The parcel got too wet to deliver.'; return flat(G.api.playerPos(), drop) < 10; },
          })];
      } },
    { id: 'speaker', label: 'Street speaker', title: 'Street speaker', shout: 'A speaker is drawing a crowd ahead.',
      weight: c => (c.day ? DW({ halden: 1.5, glass: 1, canopy: 1, court: .5, sump: .5 })(c) * (rep('kindling') >= 10 ? 1.5 : 1) : 0),
      base: 40, dist: 120, win: () => stands([['kindling', 1]]),
      steps: c => [chat('Hear the speaker out', c, 'Speaker', [
        ['Speaker', 'Every ration in this city was counted by someone who never went hungry. Count them yourself.', 'Counted. Thin.'],
        ['Speaker', 'Then tell your friends. Quietly, and loud enough to be heard.', 'Loud and quiet. Noted.']])] },
    { id: 'runner', label: 'Wounded runner', title: 'Wounded runner', shout: 'Someone is bleeding in a doorway, and they are calling for you by name.',
      weight: c => DW({ sump: 1.5, glass: 1, halden: 1 })(c) * (rep('kindling') >= 10 ? 2 : 1) * (c.night ? 1.5 : 1),
      base: 100, dist: 260, win: () => { stands([['kindling', 3]]); sway(1); },
      steps: c => [chat('Take the names from the runner', c, 'Runner', [
        ['Runner', 'Dominion cut me down by the lift. Hold this. Just hold it.', 'What is it?'],
        ['Runner', 'Names. Tamsin needs them before the sun comes up.', 'Got them. Go and be seen by a doctor.']])] },
    { id: 'busker', label: 'Street musician', title: 'Street musician', shout: 'Somebody is playing something slow, and nobody is stopping.',
      weight: c => (c.rain ? .3 : 1) * DW({ pier: 2.5, collegium: 1.5, glass: 1.5, halden: .6, keelside: .6 })(c),
      base: 25, dist: 60, win: () => sway(1),
      steps: c => [chat('Listen to the musician', c, 'Musician', [
        ['Musician', 'This one is from before. My teacher hummed it, and would not say where it came from.', 'I think I know it.'],
        ['Musician', 'Then you are the third. The other two cried. You may do as you like.', 'Play it again.']])] },
    { id: 'debt', label: 'Debt collectors', title: 'Somebody else\'s debt', shout: 'Two large people are explaining interest to a small one.',
      weight: c => DW({ keelside: 2.5, sump: 1.5, silt: 1.5, foundry: 1, pier: .8 })(c) * (rep('syndicate') >= 25 ? .4 : 1),
      base: 130, dist: 260, win: () => { stands([['traders', 3], ['syndicate', -2]]); sway(2); },
      steps: c => [fight('See off the debt collectors', c, 'Collectors', 'thug', 'pirate', 3, 4)] },
    { id: 'patient', label: 'Lost patient', title: 'Out for a walk', shout: 'Someone in a paper gown is asking the way to 1140.',
      weight: c => DW({ ward: 4, collegium: .6 })(c),
      base: 90, dist: 160, win: () => { stands([['kindling', 2]]); sway(2); },
      steps: c => [chat('Talk to the patient', c, 'Patient', [
        ['Patient', 'They took the humming out. I would like it back. Are you the office for that?', 'I might be.'],
        ['Patient', 'Oh, you have it on you! You are full of it. Would you walk me round once, and not tell the doors?', 'Once round. Hold my arm.']]),
        gather('Pick up what the patient dropped', [off(c, 5, 3), off(c, -4, 5)], 'Paper slipper')] },
    { id: 'thesis', label: 'Stolen thesis', title: 'Peer review', shout: 'A student is chasing a drone, and losing.',
      weight: c => DW({ collegium: 4 })(c),
      base: 120, dist: 220, win: () => stands([['traders', 2]]),
      steps: c => [fight('Bring down the drone that took the thesis', c, 'Thief drone', 'wisp', 'dominion', 2, 4), gather('Collect the loose pages', around(c, 4, 6), 'Loose pages')] },
    { id: 'burst', label: 'Steam burst', title: 'Pressure', shout: 'A whistle, rising. The foundry crew are walking away from it quickly.',
      weight: c => DW({ foundry: 3, silt: 2 })(c),
      base: 130, dist: 240, win: () => stands([['traders', 2]]),
      steps: c => { const s = gather('Close the relief valves before it goes', around(c, 3, 9), 'Relief valve'), t = s.tick; s.tick = dt => { if (s.t > 45) s.failed = 'It went. Everyone is fine, and everyone is looking at you.'; return t(dt); }; return [s]; } },
    { id: 'escape', label: 'Escaped prisoner', title: 'Over the wall', shout: 'A siren at the Ward, and bare feet running.',
      weight: c => (G.freeHere ? 0 : 1) * DW({ ward: 2.5, court: 1 })(c) * (c.night ? 1.6 : 1),
      base: 170, dist: 320, win: () => { stands([['kindling', 4], ['dominion', -3]]); sway(2); },
      steps: c => [fight('Stop the wardens', c, 'Wardens', ['trooper', 'baton'], 'dominion', 3, 5), chat('Speak to the prisoner', c, 'Prisoner', [
        ['Prisoner', 'Four years for a song. I did not even finish it.', 'Finish it somewhere else. Go.']])] },
    { id: 'customs', label: 'Seized luggage', title: 'Seized luggage', shout: 'A family is watching their bags go into a Dominion crate.',
      weight: c => (G.freeHere ? 0 : 1) * DW({ anchorage: 3 })(c),
      base: 120, dist: 260, win: () => { stands([['traders', 3], ['dominion', -1]]); sway(1); },
      steps: c => [gather('Take the bags back', around(c, 3, 5), 'Bag'), fight('The customs squad has noticed', c, 'Customs squad', 'trooper', 'dominion', 2, 7)] },
    { id: 'lantern', label: 'Lantern seller', title: 'Unlit lanterns', shout: 'A lantern seller has forty lanterns and no matches.',
      weight: c => (c.night ? DW({ pier: 3, canopy: 1, keelside: 1, silt: 1 })(c) : 0),
      base: 60, dist: 140, win: () => stands([['traders', 1]]),
      steps: c => [gather('Light the lanterns', around(c, 5, 5), 'Unlit lantern')] },
    { id: 'toll', talks: true, label: 'Gangway toll', title: 'Gangway toll', shout: 'Someone is charging people to walk down their own street.',
      weight: c => DW({ keelside: 2.5, foundry: 1.5, silt: 1, drift: 2 })(c) * (rep('syndicate') >= 25 ? .5 : 1),
      base: 90, dist: 200,
      steps: (c, v, x) => [decide(x, 'Deal with the toll', c, 'Toll collector', 'Collector', 'This gangway is ours today. The family pays, or they sleep on the other side of it.', [
        { t: 'Pay the toll for the family', deed: 'paid', note: 'Calm', cost: 45, run: () => { x.win = () => { stands([['traders', 2]]); sway(3); }; } },
        { t: 'Clear them off the gangway', deed: 'cleared', note: 'Fight', run: () => { x.win = () => { stands([['traders', 3], ['syndicate', -3]]); sway(1); }; x.add(fight('Clear the collectors off', c, 'Collectors', 'thug', 'pirate', 3, 4)); } },
        { t: 'Ask for a share of the takings', deed: 'shared', note: 'Fury', run: () => { x.bonus = 40; x.win = () => { stands([['syndicate', 3], ['traders', -3]]); sway(-4); }; } },
        { t: 'Walk on', run: () => 'You let the toll stand.' }])] },
    { id: 'wallet', talks: true, label: 'Dropped wallet', title: 'Dropped wallet', shout: 'A fat wallet is lying in the walkway, and nobody has noticed yet.',
      weight: c => (c.night ? .4 : 1) * DW({ canopy: 2, collegium: 2, glass: 1, halden: .4, skein: 2 })(c),
      base: 35, dist: 100,
      steps: (c, v, x) => [decide(x, 'Look at the wallet', c, 'Wallet', 'Wallet', 'Credits, a ferry stub and a child\'s drawing. The name on the stub is someone nearby.', [
        { t: 'Find the owner', deed: 'returned', note: 'Calm', run: () => { x.win = () => { stands([['traders', 2]]); sway(3); }; x.add(gather('Return the wallet to its owner', spots(c, 1, 14, 40), 'Owner')); } },
        { t: 'Keep it', deed: 'kept', note: 'Fury', run: () => { x.bonus = 55; x.win = () => { stands([['traders', -2]]); sway(-4); }; } }])] },
    { id: 'informer', talks: true, label: 'Informer\'s slate', title: 'The list', shout: 'A man in a hurry has dropped a slate full of names.',
      weight: c => (G.freeHere ? 0 : 1) * DW({ court: 2, halden: .8, anchorage: .8, earshot: 3 })(c) * (c.night ? 1.5 : 1),
      base: 100, dist: 250,
      steps: (c, v, x) => [decide(x, 'Read the slate', c, 'Slate', 'Slate', 'Names, addresses and who meets whom. Somebody would pay for this. Somebody else would be saved by it.', [
        { t: 'Take it to the Kindling', deed: 'kindling', note: 'Calm', run: () => { x.win = () => { stands([['kindling', 4]]); sway(1); }; x.add(gather('Leave it at the Kindling drop', spots(c, 1, 14, 40), 'Drop')); } },
        { t: 'Sell it to the Dominion', deed: 'sold', note: 'Fury', run: () => { x.bonus = 70; x.win = () => { stands([['dominion', 4]]); sway(-5); }; } },
        { t: 'Wipe it', deed: 'wiped', note: 'Calm', run: () => { x.bonus = -Math.round(x.reward / 2); x.win = () => sway(3); } }])] },
    { id: 'dice', talks: true, label: 'Crooked dice', title: 'Crooked dice', shout: 'A boy is losing his wages at a dice table, very fast.',
      weight: c => DW({ pier: 2.5, sump: 1.5, glass: .8, drift: 1 })(c) * (c.night ? 1.5 : .8),
      base: 80, dist: 150,
      steps: (c, v, x) => [decide(x, 'Watch the dice table', c, 'Dice table', 'Dice runner', 'Play, watch or go. The dice and I are old friends.', [
        { t: 'Call out the loaded dice', note: 'Fight', run: () => { x.win = () => { stands([['traders', 3]]); sway(1); }; x.add(fight('The runner\'s friends object', c, 'Enforcers', 'thug', 'pirate', 2, 4)); } },
        { t: 'Buy back what the boy lost', note: 'Calm', cost: 60, run: () => { x.win = () => { stands([['traders', 1]]); sway(4); }; } },
        { t: 'Take a cut to keep quiet', note: 'Fury', run: () => { x.bonus = 45; x.win = () => { stands([['syndicate', 3], ['traders', -2]]); sway(-3); }; } },
        { t: 'It is not your money', run: () => 'You leave the boy to his luck.' }])] },
    { id: 'trooper', label: 'Hurt trooper', title: 'Charcoal coat', shout: 'A Dominion trooper is down in an alley, and no one will touch him.',
      weight: c => (G.freeHere ? 0 : 1) * DW({ ward: 1.5, sump: 1, foundry: 1, court: .5, silt: .6 })(c) * (c.night ? 1.3 : 1),
      base: 70, dist: 180,
      steps: (c, v, x) => [decide(x, 'See to the trooper', c, 'Trooper', 'Trooper', 'Fell off a gantry. Do not tell me you are not tempted.', [
        { t: 'Pay a street medic', note: 'Calm', cost: 70, run: () => { x.win = () => { stands([['dominion', 4]]); sway(4); }; } },
        { t: 'Walk him to his post', note: 'Calm', run: () => { x.win = () => { stands([['dominion', 2]]); sway(2); }; x.add(gather('Help him to the post', spots(c, 1, 16, 40), 'Dominion post')); } },
        { t: 'Take his shield cell', note: 'Fury', item: 'shield_cell', run: () => { R.addItem('shield_cell'); x.bonus = -x.reward; x.win = () => { stands([['dominion', -4]]); sway(-5); }; } },
        { t: 'Leave him', run: () => 'You leave him where he fell.' }])] },
    { id: 'marked', label: 'Collectors', title: 'Your own account', shout: 'Three people are asking for you by description. None of them is smiling.',
      weight: c => (rep('syndicate') <= -15 ? DW({ sump: 3, keelside: 3, pier: 2, halden: 1.5, glass: 1.5, foundry: 1, silt: 1, drift: 2 })(c) : 0),
      base: 150, dist: 250,
      steps: (c, v, x) => [decide(x, 'Answer the collectors', c, 'Collectors', 'Collector', 'You have cost the house money. The house would like it back, or some of you.', [
        { t: 'Settle the account', note: 'Paid in full', cost: 120, run: () => { x.win = () => stands([['syndicate', 8]]); } },
        { t: 'Decline, with your hands', note: 'Fight', run: () => { x.win = () => { stands([['syndicate', -4]]); }; x.add(fight('See them off', c, 'Collectors', 'thug', 'pirate', 3, 5)); } }])] },
    { id: 'automaton', label: 'Runaway sweeper', title: 'Runaway sweeper', shout: 'A sweeper automaton has decided to leave, with somebody\'s lunch on top.',
      weight: c => (c.day ? DW({ collegium: 3, canopy: 1, pier: 1, tether: 2 })(c) : 0),
      base: 70, dist: 200, win: () => stands([['traders', 2]]),
      steps: c => [chase('Catch the sweeper', c, 'Sweeper', 90, 'It rolled off somewhere you cannot follow.')] },
    { id: 'vigil', label: 'Quiet stone', title: 'Keeping still', shout: 'Something nearby is very quiet, and waiting to see whether you can be.',
      weight: c => DW({ hollow: 4, collegium: .6, canopy: .4, earshot: 1.5 })(c) * (c.rain ? .5 : 1),
      base: 30, dist: 80, win: () => sway(5),
      steps: c => [still('Stand still beside the stone', c, 'Stone', 10)] },
    { id: 'lines', label: 'Loose awnings', title: 'Before the gust', shout: 'The wind is taking the awnings. Someone is shouting for hands.',
      weight: c => (c.rain ? DW({ tether: 3, drift: 3, skein: 3, pier: 1, canopy: 1, keelside: .5 })(c) : 0),
      base: 90, dist: 160, win: () => stands([['traders', 2]]),
      steps: c => [inOrder('Tie down the lines, one after another', spots(c, 4, 3, 16), 'Line', 60, 'The awning is in the next district by now.')] },
    { id: 'child', label: 'Lost child', title: 'Hide and seek', shout: 'A father is calling a name over and over.',
      weight: c => (c.night ? .5 : 1) * DW({ anchorage: 2, canopy: 1.5, ward: 1, collegium: .8, halden: .6, pier: .8 })(c),
      base: 100, dist: 220, win: () => { stands([['traders', 1], ['kindling', 1]]); sway(2); },
      steps: c => [search('Search the hiding places', c, spots(c, 4, 4, 30), 'Hiding place', 'Not here. A snigger from somewhere else.')] },
  ];

  // The event that waits for the player at p; its job is made when they walk into it
  const build = (e, p) => ({ zone: 'city', pos: p, r: 12, ttl: 60, label: e.label, kind: e.id, guard: calm, shout: e.shout,
    make: c => {
      const v = e.variant?.(), where = G.api.dockedAt?.() || null, x = { reward: worth(e.base, e.dist), bonus: 0, win: null, deed: null };
      const win = () => { if (x.win) x.win(); else e.win?.(v); if (x.deed) record('enc.' + e.id, x.deed, where); };
      return { title: e.title, kind: e.id, reward: x.reward, bonus: () => x.bonus, win, steps: () => {
        const list = [], tie = leash(c), ways = approachesFor(e.id);
        x.add = (...l) => list.push(...l.map(tie));
        x.deed = null;
        // only a pilot it has something to offer sees any of this; everyone else gets the encounter exactly as before
        const offer = ways.some(a => Checks.met(a.need));
        if (e.talks) { x.approaches = offer ? ways : []; x.add(...e.steps(c, v, x)); }
        else if (offer) {
          x.approaches = ways;
          x.add(decide(x, 'Decide how to handle it', c, e.label, e.title, e.shout, [
            { t: 'Handle it the usual way', run: () => { x.approaches = []; x.add(...e.steps(c, v, x)); } }]));
        } else x.add(...e.steps(c, v, x));
        return list;
      } };
    } });
  const recent = [];
  const context = () => {
    const t = G.api.timeOfDay();
    return { district: G.api.dockedAt(), night: t > .3 && t < .7, day: t < .2 || t > .8, rain: G.api.rain() > .4 };
  };

  return {
    // An encounter event for a city event at p, or null to let the usual events run
    roll(p, a) {
      const c = context(), all = ENC.map(e => [e, e.weight(c)]).filter(([, w]) => w > 0);
      if (!all.length || Math.random() > CHANCE) return null;
      // with nothing fresh, take whichever has waited longest
      const fresh = all.filter(([e]) => !recent.includes(e.id)), list = fresh.length ? fresh : [all.sort((a, b) => recent.lastIndexOf(a[0].id) - recent.lastIndexOf(b[0].id))[0]];
      let r = Math.random() * list.reduce((s, [, w]) => s + w, 0);
      const e = (list.find(([, w]) => (r -= w) < 0) || list[list.length - 1])[0];
      recent.push(e.id); if (recent.length > RECENT) recent.shift();
      return build(e, snap(off(p, Math.cos(a) * 24, Math.sin(a) * 24)));
    },
    // Testing: the encounter with this id, placed just ahead of the player
    make(id, p) {
      const e = ENC.find(x => x.id === id); if (!e) return null;
      return build(e, snap(off(p, 0, 6)));
    },
    ids: () => ENC.map(e => e.id),
  };
}
