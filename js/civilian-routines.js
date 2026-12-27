// Ambient life over the existing, collision-checked walk graph. No new people,
// save schema, quests, assets, timers, or per-frame pathfinding are required.
// Only researched local plans are enabled. Named mission actors stay at their
// existing anchors: a moving shopkeeper must never strand a quest.
const plans = new WeakMap();
// A route with .45m body clearance plus .6m lateral lane allowance.
// Only graph edges proven by the existing linkNodes collision predicate are scheduled.
const ROUTINE_CLEARANCE = 1.05;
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

function routesTo(pl, links, target) {
  // linkNodes is undirected. One reverse breadth-first tree per local stop,
  // constructed once at populate; a walker chooses just its next graph edge.
  const next = new Int32Array(pl.nodes.length).fill(-1), q = [target];
  next[target] = target;
  for (let k = 0; k < q.length; k++) for (const n of links[q[k]]) if (next[n] === -1) {
    next[n] = q[k]; q.push(n);
  }
  return next;
}

export function routinePlan(pl, makeLinks) {
  if (plans.has(pl)) return plans.get(pl);
  const content = pl.id === 'halden' && pl.zone === 'city' && !pl.cap ? HALDEN : null;
  if (!content || typeof makeLinks !== 'function') return null;
  // Do not add geometry or graph edges: select a wide subset of the real
  // walking graph using its original swept-box test and larger body margin.
  const links = makeLinks(pl.nodes,pl.boxes,62,ROUTINE_CLEARANCE).map((l,i)=>l.filter(j=>pl.links[i].includes(j)));
  const stops = {};
  for (const [key, [id, label]] of Object.entries(content)) {
    const anchor = pl.npcs.find(p => p.id === id);
    if (!anchor) continue;
    // Several public walk nodes near each destination, not the named person,
    // counter, door or exact stall. Keep mission/interaction points free.
    const candidates = [];
    for (let i = 0; i < pl.nodes.length; i++) {
      const n = pl.nodes[i], d = Math.hypot(n[0] - anchor.x, n[2] - anchor.z);
      if (links[i].length && Math.abs(n[1] - anchor.y) < .65 && d >= 4 && d <= 42
          && !pl.npcs.some(p => Math.abs(p.y - n[1]) < 2 && Math.hypot(p.x - n[0], p.z - n[2]) < 3.6)) candidates.push([i, d]);
    }
    const near = candidates.sort((a,b) => a[1] - b[1] || a[0] - b[0]).slice(0, 7);
    if (near.length) stops[key] = { label, targets: near.map(([target]) => ({ target, next: routesTo(pl,links,target) })) };
  }
  const plan = { stops, links, nodes: pl.nodes };
  plans.set(pl, plan);
  return plan;
}

export function seedCivilianRoutine(plan, person, index) {
  if (!plan || person.stationary || !plan.links[person.n]?.includes(person.to)) return false;
  // A subset makes rounds, the rest keep the existing spontaneous life. Use
  // assignment index, not an extra RNG draw, so nobody's name/look is reseeded.
  if (index % 3 === 2) return false;
  const role = Object.keys(PROFILES).find(k => PROFILES[k].test.test(person.job || ' ')) || 'errands';
  const p = PROFILES[role];
  if (!p.work.concat(p.rest).some(k => plan.stops[k]?.targets.some(t => t.next[person.to]>=0))) return false;
  person.routine = { role, variant: (index * 17 + 3) >>> 0, stagger: (index * 7 % 13 - 6) / 180, leg: 0, phase: null, goal: -1, label: null, at: null, delay: 0 };
  laneFor(plan,person,person.n,person.to);
  return true;
}

// Opposing travellers keep opposite sides; the bounded side offset stays
// within the proven clearance through an edge. At a corner interpolation
// between two allowed offsets stays in the same swept envelope.
export function laneFor(plan, person, a, b) {
  const n = plan?.nodes[a], t = plan?.nodes[b];
  if (!person.routine || !n || !t || !plan.links[a]?.includes(b)) return false;
  const dx = t[0]-n[0], dz = t[2]-n[2], d = Math.hypot(dx,dz);
  if (!d) return false;
  const lane = .36+(person.routine.variant%5)*.055;
  person.ox = dz/d*lane; person.oz=-dx/d*lane;
  return true;
}
// A reusable, tiny spatial hash for the active crowd. No physics bodies,
// all-pairs search, timers, per-frame route building, or per-frame heap rows.
// Nodes can be shared by several itineraries: let a stopped colleague finish
// and keep a short following gap instead of stacking duplicate poses.
const BINS = 512, hashCell = (x,z) => ((Math.imul(x,73856093)^Math.imul(z,19349663)) & (BINS-1));
export function prepareCrowdSpacing(plan, folk) {
  if (!plan) return;
  let grid = plan.spacing;
  if (!grid || grid.next.length !== folk.length)
    grid = plan.spacing={head:new Int16Array(BINS),next:new Int16Array(folk.length),x:new Int32Array(folk.length),z:new Int32Array(folk.length)};
  grid.head.fill(-1);
  for (let i=0;i<folk.length;i++) {
    const q=folk[i]; if(q.in||q.down)continue;
    const x=grid.x[i]=Math.floor(q.x),z=grid.z[i]=Math.floor(q.z),h=hashCell(x,z);
    grid.next[i]=grid.head[h];grid.head[h]=i;
  }
}
export function spacedStep(plan, folk, person, dx,dz,D,step) {
  const grid=plan?.spacing; if(!grid||!step||D<.001)return step;
  const ux=dx/D,uz=dz/D,ix=Math.floor(person.x),iz=Math.floor(person.z);
  let allowed=step;
  for(let x=ix-2;x<=ix+2;x++)for(let z=iz-2;z<=iz+2;z++){
    for(let i=grid.head[hashCell(x,z)];i>=0;i=grid.next[i]){
      if(grid.x[i]!==x||grid.z[i]!==z)continue;
      const q=folk[i];if(q===person||q.in||q.down||Math.abs(q.y-person.y)>1)continue;
      const rx=q.x-person.x,rz=q.z-person.z,ahead=rx*ux+rz*uz;
      if(ahead<=0||ahead>1.5||Math.abs(rz*ux-rx*uz)>.60)continue;
      const tgt=plan.nodes[q.to];
      // Same-way walkers and people already dwelling make a queue; let
      // opposite/cross traffic use their own side rather than deadlock.
      if(!q.routine||q.wait>0||q.talk>0||q.stationary||!tgt||
         (tgt[0]+q.ox-q.x)*ux+(tgt[2]+q.oz-q.z)*uz>0)
        allowed=Math.min(allowed,Math.max(0,ahead-.72));
    }
  }
  return allowed;
}
export function occupiedStop(plan,folk,person){
  const grid=plan?.spacing;if(!grid)return false;
  const ix=Math.floor(person.x),iz=Math.floor(person.z);
  for(let x=ix-1;x<=ix+1;x++)for(let z=iz-1;z<=iz+1;z++)for(let i=grid.head[hashCell(x,z)];i>=0;i=grid.next[i]){
    if(grid.x[i]!==x||grid.z[i]!==z)continue;
    const q=folk[i];if(q!==person&&!q.in&&!q.down&&Math.abs(q.y-person.y)<1&&(q.wait>0||q.talk>0)&&Math.hypot(q.x-person.x,q.z-person.z)<.95)return true;
  }
  return false;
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
  if (person.routine) Object.assign(person.routine, { goal: -1, label: null, at: null, delay: 0 });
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
