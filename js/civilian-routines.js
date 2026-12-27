// Ambient life over the existing, collision-checked walk graph. No new people,
// save schema, quests, assets, timers, or per-frame pathfinding are required.
// Only researched local plans are enabled. Named mission actors stay at their
// existing anchors: a moving shopkeeper must never strand a quest.
const plans = new WeakMap();
const HALDEN = Object.freeze({
  repair: ['odessa', "Odessa's repair bay"],
  meal: ['brannik', 'the Broken Compass'],
  exchange: ['ledger', 'the job exchange'],
  clinic: ['sable', 'Sable Clinic'],
  supplies: ['quill', 'Quill Arms'],
});
const PROFILES = {
  repair: { test: /mechanic|welder|splicer|tinker|stripper|sorter|sweeper|engineer|trimmer/, work: ['repair', 'exchange'], rest: ['meal', 'repair'], say: 'A lift does not care whose crest is on the jacket. It still needs its bolts tightened.' },
  cargo: { test: /dock|cargo|rigger|courier|porter|runner|freight|broker|tow|instructor/, work: ['exchange', 'repair'], rest: ['meal', 'exchange'], say: 'I check the work board before the berths fill. A missed shift is a missed meal.' },
  food: { test: /cook|baker|tea|dealer|seller/, work: ['meal', 'exchange'], rest: ['meal', 'clinic'], say: 'The late shift eats too. I keep something hot until the last bell.' },
  health: { test: /medic|doctor|water tester/, work: ['clinic', 'supplies'], rest: ['meal', 'clinic'], say: 'I carry what I can between the clinic and the counters. Nobody takes a queue for a holiday.' },
  errands: { test: /./, work: ['supplies', 'exchange'], rest: ['meal', 'clinic'], say: 'I do my rounds before the evening traffic. There is always another counter to visit.' },
};

function routesTo(pl, target) {
  // linkNodes is undirected. One reverse breadth-first tree per local stop,
  // constructed once at populate; a walker chooses just its next graph edge.
  const next = new Int32Array(pl.nodes.length).fill(-1), q = [target];
  next[target] = target;
  for (let k = 0; k < q.length; k++) for (const n of pl.links[q[k]]) if (next[n] === -1) {
    next[n] = q[k]; q.push(n);
  }
  return next;
}

export function routinePlan(pl) {
  if (plans.has(pl)) return plans.get(pl);
  const content = pl.id === 'halden' && pl.zone === 'city' && !pl.cap ? HALDEN : null;
  if (!content) return null;
  const stops = {};
  for (const [key, [id, label]] of Object.entries(content)) {
    const anchor = pl.npcs.find(p => p.id === id);
    if (!anchor) continue;
    // Several public walk nodes near each destination, not the named person,
    // counter, door or exact stall. Keep mission/interaction points free.
    const candidates = [];
    for (let i = 0; i < pl.nodes.length; i++) {
      const n = pl.nodes[i], d = Math.hypot(n[0] - anchor.x, n[2] - anchor.z);
      if (pl.links[i].length && Math.abs(n[1] - anchor.y) < .65 && d >= 4 && d <= 42
          && !pl.npcs.some(p => Math.abs(p.y - n[1]) < 2 && Math.hypot(p.x - n[0], p.z - n[2]) < 3.6)) candidates.push([i, d]);
    }
    const near = candidates.sort((a,b) => a[1] - b[1] || a[0] - b[0]).slice(0, 5);
    if (near.length) stops[key] = { label, targets: near.map(([target]) => ({ target, next: routesTo(pl,target) })) };
  }
  const plan = { stops };
  plans.set(pl, plan);
  return plan;
}

export function seedCivilianRoutine(plan, person, index) {
  if (!plan || person.stationary) return false;
  // A subset makes rounds, the rest keep the existing spontaneous life. Use
  // assignment index, not an extra RNG draw, so nobody's name/look is reseeded.
  if (index % 3 === 2) return false;
  const role = Object.keys(PROFILES).find(k => PROFILES[k].test.test(person.job || ' ')) || 'errands';
  const p = PROFILES[role];
  if (!p.work.concat(p.rest).some(k => plan.stops[k]?.targets.length)) return false;
  person.routine = { role, variant: (index * 17 + 3) >>> 0, stagger: (index * 7 % 13 - 6) / 180, leg: 0, phase: null, goal: -1, label: null, at: null };
  // linkNodes tests clearance of the centreline with an extra .45m margin.
  // Do not carry the random street-walk 2.6m offset into the narrower plan.
  person.ox = Math.max(-.04, Math.min(.04, person.ox));
  person.oz = Math.max(-.04, Math.min(.04, person.oz));
  return true;
}

export function nextCivilianStop(plan, person, at, timeOfDay) {
  const r = person.routine;
  if (!plan || !r || !plan.stops || !Number.isInteger(at)) return null;
  const p = PROFILES[r.role] || PROFILES.errands;
  const day = ((timeOfDay || 0) + r.stagger + 1) % 1, phase = day < .28 || day > .72 ? 'work' : 'rest';
  let dwell = 0;
  if (r.phase !== phase) { r.phase = phase; r.leg = 0; r.goal = -1; r.at = null; }
  if (r.goal === at && r.label) {
    r.at = r.label; r.leg++;
    // Staggered work breaks/errands, not a synchronized wave at each clock tick.
    dwell = 8 + r.variant % 12; r.goal = -1;
  } else r.at = null;
  const agenda = p[phase];
  for (let i = 0; i < agenda.length; i++) {
    const k = agenda[(r.leg + i) % agenda.length], stop = plan.stops[k];
    if (!stop) continue;
    // A disconnected walk component must not teleport or take a fabricated edge.
    for (let j = 0; j < stop.targets.length; j++) {
      const t = stop.targets[(r.variant + j) % stop.targets.length], next = t.next[at];
      if (next < 0 || next === at) continue;
      r.goal = t.target; r.label = stop.label;
      return { next, dwell };
    }
  }
  r.goal = -1; r.label = null; return null;
}

export function recycledRoutine(person) {
  if (person.routine) Object.assign(person.routine, { goal: -1, label: null, at: null });
}

export function civilGreeting(person, flags = {}) {
  if (!person.routine || person.place !== 'halden') return null;
  const r = person.routine;
  // Existing met bits represent materially settled street interactions. They
  // don't distinguish generous from coercive actions, so acknowledge without
  // inventing a friend, grievance, or a second reward.
  if (Object.hasOwn(flags.met || {}, `${person.place}/${person.name}`) && flags.met[`${person.place}/${person.name}`] === 1)
    return 'We have had our dealings before. I remember. Best let me finish my rounds now.';
  if (((flags.posts?.halden | 0) & 7) === 7)
    return 'All three posts are quiet now. The rounds take the same legs, but nobody stops me for papers.';
  if (r.at && person.wait > 0) return `Taking a short pause by ${r.at}. ${PROFILES[r.role]?.say || PROFILES.errands.say}`;
  if (r.label) return `I am on my way to ${r.label}. ${PROFILES[r.role]?.say || PROFILES.errands.say}`;
  return PROFILES[r.role]?.say || PROFILES.errands.say;
}

const HALDEN_COUNTERS = {
  odessa: ["Tell me what rattles. Then we'll see what the bench can do.", 'Back at the bay? Maintenance before the next flight is cheaper than a tow.'],
  brannik: ['The late shift still has to eat. Pick something while it is hot.', 'Back at my counter. Shift rations or a proper meal today?'],
  quill: ['Check what you actually carry before putting credits down.', 'Back again. I keep the practical supplies on this side of the counter.'],
  sable: ['Dressings and supplies are here. No questions about who sent you.', 'Back at the clinic. Take what you need for the next journey.'],
  s_halden: ['Tea on the left, supplies on the right. Mind the crate.', 'You found the corner again. See what is still on the shelves.'],
};
export function counterGreeting(m, flags = {}, visited = false, standing = 0) {
  if (m.place !== 'halden' || !Object.hasOwn(HALDEN_COUNTERS,m.id)) return null;
  const lines = HALDEN_COUNTERS[m.id];
  if (standing <= -50) {
    const essential = m.spec === 'medical' || m.spec === 'mechanic' || m.services?.some(s => ['craft','repair','upgrade'].includes(s));
    return essential ? 'I heard what they say about you. Basic supplies and repairs are still available.' : 'Word has reached the counter. You can look, but trading with you is another matter.';
  }
  if (((flags.posts?.[m.place] | 0) & 7) === 7)
    return `${visited ? lines[1] : lines[0]} No checkpoint levy on this terrace now; the price reflects it.`;
  return visited ? lines[1] : lines[0];
}
