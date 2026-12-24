// Street encounters on foot: short ambient jobs that start when the player walks up to them.
// Each one is built from the same step helpers as story and side jobs (step, bag, kill, converse), so it
// removes what it spawned when it ends or fails. missions.js passes those helpers in; this module owns the
// content, the weighting and the rolls. It reaches the engine only through G.api.
import { G, V3 } from './core.js';
import { audio } from './audio.js';
import * as R from './rpg.js';

const CHANCE = .6;                 // share of city events that are encounters while any is eligible
const rep = f => R.rpgState().standing[f] || 0;
const off = (p, x, z) => V3(p.x + x, p.y, p.z + z);
// n points round p, each drawn in toward it until somebody can stand there
const inward = (p, x, z) => { let k = 1; while (k > .3 && !G.api.footing(off(p, x * k, z * k))) k -= .2; return off(p, x * k, z * k); };
const around = (p, n, r) => Array.from({ length: n }, (_, i) => inward(p, Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r));
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// district weight table: a district missing from the table, or no district at all, scores 0
const DW = w => c => w[c.district] || 0;

export function createEncounters(H) {
  const { step, bag, kill, converse, sway, stands, worth, calm } = H;

  // Walk up to each point and use it; done when all are gathered
  const gather = (text, pts, label) => step(text, {
    marker: () => ({ zone: 'city', pos: pts[0], label }),
    start: (s, b) => {
      s.hits = 0;
      for (const p of pts) {
        const h = b.interact({ zone: 'city', pos: p, label, r: 3, f: () => { h.remove(); s.hits++; audio.sfx('pickup'); if (s.hits >= pts.length) s.done = true; } });
      }
    },
    sub: s => `${s.hits} of ${pts.length}`,
  });
  // A short talk with someone standing at a point; the conversation is the whole encounter
  const chat = (text, c, label, pages) => step(text, {
    marker: () => ({ zone: 'city', pos: c, label }),
    start: (s, b) => {
      const h = b.interact({ zone: 'city', pos: c, label, r: 3, f: () => { h.remove(); converse(pages, () => { s.done = true; }); } });
    },
  });
  const fight = (text, c, label, look, faction, n, r) => kill(text, {
    zone: 'city', range: 40, at: () => c, label,
    spawn: b => b.troops(look, faction, around(c, n, r)),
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
        const drop = off(c, 14, 0);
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
  ];

  // The event that waits for the player at p; its job is made when they walk into it
  const build = (e, p) => ({ zone: 'city', pos: p, r: 12, ttl: 60, label: e.label, kind: e.id, guard: calm, shout: e.shout,
    make: c => {
      const v = e.variant?.();
      return { title: e.title, kind: e.id, reward: worth(e.base, e.dist), win: () => e.win?.(v), steps: () => e.steps(c, v) };
    } });
  const context = () => {
    const t = G.api.timeOfDay();
    return { district: G.api.dockedAt(), night: t > .3 && t < .7, day: t < .2 || t > .8, rain: G.api.rain() > .4 };
  };

  return {
    // An encounter event for a city event at p, or null to let the usual events run
    roll(p, a) {
      const c = context(), list = ENC.map(e => [e, e.weight(c)]).filter(([, w]) => w > 0);
      if (!list.length || Math.random() > CHANCE) return null;
      let r = Math.random() * list.reduce((s, [, w]) => s + w, 0);
      const e = (list.find(([, w]) => (r -= w) < 0) || list[list.length - 1])[0];
      return build(e, off(p, Math.cos(a) * 24, Math.sin(a) * 24));
    },
    // Testing: the encounter with this id, placed just ahead of the player
    make(id, p) {
      const e = ENC.find(x => x.id === id); if (!e) return null;
      return build(e, off(p, 0, 6));
    },
    ids: () => ENC.map(e => e.id),
  };
}
