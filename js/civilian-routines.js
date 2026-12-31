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

const GLASS = Object.freeze({
  exchange:['ngozi','the goods exchange'], meal:['pim','Pim’s noodle stall'],
  motors:['cassius','the motors showroom'], plaza:['$center','the market fountain'],
});
const CANOPY = Object.freeze({
  glasshouse:['marsh','the Glasshouse'], track:['jinx','the race organiser’s stretch'],
  garden:['$center','the central garden basin'],
});
const GLASS_PROFILES = {
  repair:{test:/mechanic|engineer|welder|splicer|valet|instructor|tinker|trimmer/,work:['motors','exchange'],rest:['meal','plaza'],say:'I check the fittings before I quote a repair. A shiny casing does not make a sound engine.'},
  trade:{test:/broker|courier|porter|cargo|dock|ledger|seller|dealer|glassblow|painter|clerk/,work:['exchange','plaza'],rest:['meal','plaza'],say:'The market changes its mind between bells. I compare prices before paying.'},
  food:{test:/cook|baker|tea/,work:['meal','exchange'],rest:['plaza','meal'],say:'A hot bowl brings people back to the awnings, whatever the price of freight.'},
  errands:{test:/./,work:['exchange','plaza'],rest:['meal','plaza'],say:'I use the fountain as a meeting point. Everyone can find the market from there.'},
};
const CANOPY_PROFILES = {
  garden:{test:/gardener|water tester|cistern|sluice|pigeon|sweeper|medic|doctor|trimmer/,work:['glasshouse','garden'],rest:['garden','glasshouse'],say:'Water and growing beds need their rounds, even when the city is busy somewhere else.'},
  routes:{test:/instructor|valet|courier|runner|rigger|mechanic|sorter|engineer/,work:['track','garden'],rest:['garden','glasshouse'],say:'I check the paths near the racing stretch. Even runners need somewhere quiet to stop.'},
  errands:{test:/./,work:['glasshouse','garden'],rest:['garden','track'],say:'The terraces have their own pace. I take the long way around the water whenever I can.'},
};
const DISTRICT_ROUNDS={
  // Halden's crowded, rebuilt street intersections need an additional crossing
  // buffer. Glass and Canopy retain their already verified wider/plaza lanes.
  halden:{stops:HALDEN,profiles:PROFILES,crossingClearance:.64},
  glass:{stops:GLASS,profiles:GLASS_PROFILES},
  canopy:{stops:CANOPY,profiles:CANOPY_PROFILES},
};
const contentFor=pl=>!pl.cap&&Object.hasOwn(DISTRICT_ROUNDS,pl.id)&&pl.zone===(DISTRICT_ROUNDS[pl.id].zone||'city')?DISTRICT_ROUNDS[pl.id]:null;
export const supportsCivilianRoutines=pl=>!!contentFor(pl);
// A settlement outside the city supplies its own stops and profiles
// (js/settlement.js). A stop may be a named actor's id or an [x, z] spot.
export function registerRounds(zone,id,content){
  if(Object.hasOwn(DISTRICT_ROUNDS,id))throw new Error(`Repeated civilian rounds: ${id}`);
  DISTRICT_ROUNDS[id]={...content,zone};
}
// Its walk graph is rebuilt on each mount, so the plan goes with it.
export const forgetRoutines=pl=>{plans.delete(pl);};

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
  const content=contentFor(pl);
  if(!content||typeof makeLinks!=='function')return null;
  // Do not add geometry or graph edges: select a wide subset of the real
  // walking graph using its original swept-box test and larger body margin.
  const links = makeLinks(pl.nodes,pl.boxes,62,ROUTINE_CLEARANCE,pl.links).map((l,i)=>l.filter(j=>pl.links[i].includes(j)));
  const stops = {};
  for (const [key, [id, label]] of Object.entries(content.stops)) {
    const anchor = Array.isArray(id)?{x:id[0],y:pl.y,z:id[1]}:id==='$center'?{x:pl.x,y:pl.y,z:pl.z}:pl.npcs.find(p=>p.id===id);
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
  const plan = { stops, links, nodes: pl.nodes, profiles:content.profiles,district:pl.id,crossingClearance:content.crossingClearance||0 };
  plans.set(pl, plan);
  return plan;
}

export function seedCivilianRoutine(plan, person, index) {
  if (!plan || person.stationary || !plan.links[person.n]?.includes(person.to)) return false;
  // A subset makes rounds, the rest keep the existing spontaneous life. Use
  // assignment index, not an extra RNG draw, so nobody's name/look is reseeded.
  if (index % 3 === 2) return false;
  const profiles=plan.profiles||PROFILES;
  const role=Object.keys(profiles).find(k=>profiles[k].test.test(person.job||' '))||'errands';
  const p=profiles[role];
  if (!p.work.concat(p.rest).some(k => plan.stops[k]?.targets.some(t => t.next[person.to]>=0))) return false;
  person.routine = { district:plan.district,role, variant: (index * 17 + 3) >>> 0, stagger: (index * 7 % 13 - 6) / 180, leg: 0, phase: null, goal: -1, label: null, at: null, delay: 0 };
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
  let allowed=step;const clearance=plan.crossingClearance||0;
  for(let x=ix-2;x<=ix+2;x++)for(let z=iz-2;z<=iz+2;z++){
    for(let i=grid.head[hashCell(x,z)];i>=0;i=grid.next[i]){
      if(grid.x[i]!==x||grid.z[i]!==z)continue;
      const q=folk[i];if(q===person||q.in||q.down||Math.abs(q.y-person.y)>1)continue;
      const rx=q.x-person.x,rz=q.z-person.z,ahead=rx*ux+rz*uz;
      if(ahead<=0||ahead>1.5)continue;
      const side=Math.abs(rz*ux-rx*uz);
      // Even opposing lanes meet at intersections. The existing following-gap
      // rule ignores a crossing traveller, so a scheduled walker can enter
      // their body before either reaches the next node. Clip the actual swept
      // movement segment to a small personal-space disc for every traveller.
      // Moving away (ahead<=0) remains free; no sideways wall penetration.
      if(side<clearance)allowed=Math.min(allowed,Math.max(0,ahead-Math.sqrt(clearance*clearance-side*side)));
      if(side>.60)continue;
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
  const p=plan.profiles?.[r.role]||plan.profiles?.errands||PROFILES.errands;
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
  const profiles=Object.hasOwn(DISTRICT_ROUNDS,person.place)?DISTRICT_ROUNDS[person.place].profiles:null;
  if(!person.routine||!profiles||person.routine.district!==person.place)return null;
  const r=person.routine;
  // Existing met bits represent materially settled street interactions. They
  // don't distinguish generous from coercive actions, so acknowledge without
  // inventing a friend, grievance, or a second reward.
  if (Object.hasOwn(flags.met || {}, `${person.place}/${person.name}`) && flags.met[`${person.place}/${person.name}`] === 1)
    return 'We have had our dealings before. I remember. Best let me finish my rounds now.';
  if (((flags.posts?.[person.place] | 0) & 7) === 7)
    return 'All three posts are quiet now. The rounds take the same legs, but nobody stops me for papers.';
  if (r.at && person.wait > 0) return `Taking a short pause by ${r.at}. ${profiles[r.role]?.say || profiles.errands.say}`;
  if (r.label) return `I am on my way to ${r.label}. ${profiles[r.role]?.say || profiles.errands.say}`;
  return profiles[r.role]?.say || profiles.errands.say;
}

const HALDEN_COUNTERS = {
  odessa: ["Tell me what rattles. Then we'll see what the bench can do.", 'Back at the bay? Maintenance before the next flight is cheaper than a tow.'],
  brannik: ['The late shift still has to eat. Pick something while it is hot.', 'Back at my counter. Shift rations or a proper meal today?'],
  quill: ['Check what you actually carry before putting credits down.', 'Back again. I keep the practical supplies on this side of the counter.'],
  sable: ['Dressings and supplies are here. No questions about who sent you.', 'Back at the clinic. Take what you need for the next journey.'],
  s_halden: ['Tea on the left, supplies on the right. Mind the crate.', 'You found the corner again. See what is still on the shelves.'],
};
// Existing named markets and service counters, keyed by BOTH world and
// local place so Veyra's Glass Market cannot claim Kharuun's Glass Expanse.
const LOCAL_COUNTERS = {
  ngozi: ['veyra','glass','Freight and fair-weather prices do not last forever. The Prices board remembers the other markets you visited.','Back at the exchange. Compare today’s asking price with your old market notes before filling the hold.'],
  pim: ['veyra','glass','A bowl before you cross the market is a better bargain than buying on an empty stomach.','Your bowl is on the menu again. Look for what the pot has today.'],
  marsh: ['veyra','canopy','The Glasshouse grows more than ornamentals. Medical stock is on the same counter as the harvest.','Back to the Glasshouse. If the lower streets used your supplies, you can replenish them here.'],
  s_canopy: ['veyra','canopy','The terraces send fruit and preserves down to the markets. Take some for the road.','Back among the gardens. See what today’s harvest has left on the counter.'],
  nim: ['kharuun','ashwater','Out here a spare fitting is worth more than an impressive coat. Check your repairs before the next crossing.','Back at Tarry’s. Did the dust get into any of your fittings?'],
  sera: ['kharuun','wells','The kettle at the wells is for people coming off the road, not just those who pass a title around.','A familiar traveller. There is food and tea for the next stretch.'],
  'shattered-coast-stores': ['elyndra','shattered-coast','The salvage port needs supplies for observation too. Repairs and craft work are available here.','Back at the coast. A repaired instrument is useful to an archive in a way a lost instrument is not.'],
  'crownwater-stores': ['elyndra','crownwater','The Open Measure sends observers to the coast. Check field repairs and supplies before you set out.','Back at Crownwater. The instruments belong to the work, not to a verdict.'],
  'chandra-ceramics': ['chandra','chandra-votive','Rill Venn’s counter serves the public square. Repairs, materials and field supplies are on the same account.','Welcome back to the Ceramic Exchange. Tell me if a fitting failed in the field.'],
  'chandra-garden-store': ['chandra','chandra-votive','The museum keeps refreshments near the public garden. The watershed readings are not a commodity.','Back beside the garden. Browse the seasonal provisions before returning to the city.'],
  'habes-glassmere-stores': ['habes','glassmere','The Atelier serves the court and its visitors. The goods are for sale; an audience with the Crown is not.','Back at the Atelier. Take something for the road, regardless of which house receives you.'],
  'habes-quay-stores': ['habes','tessivar-quay','Passengers buy provisions and captains need fittings. Both are welcome at the quay’s repair bench.','Welcome back to the quay. Repair supplies are here before another departure.'],
};
export function registerCounter(id, row) {
  if(Object.hasOwn(LOCAL_COUNTERS,id))throw new Error(`Repeated counter greeting: ${id}`);
  LOCAL_COUNTERS[id]=row;
}
function localAftermath(world, flags) {
  if(world==='kharuun' && flags.kharuun?.act5?.step===4) {
    return {metered:'The settlement retained metering under public review. Neutral access still stands.',
      brokered:'Deliveries now have a witnessed term. The local clerk keeps the renewals and objections.',
      freed:'The community keeps free local access and the maintenance obligation together.'}[flags.kharuun.act5.choice] || '';
  }
  if(world==='elyndra' && flags.elyndra?.step===7) {
    return {preserve:'Your filed recommendation favours preservation. The record still does not identify the stone’s makers.',
      licensed:'Your filed recommendation favours licensed study. Permission is not proof of the stone’s origins.',
      sealed:'Your filed recommendation favours sealing the site. The origins remain an open question.'}[flags.elyndra.choice] || '';
  }
  if(world==='chandra' && flags.chandra?.step===9) {
    return {review:'The ratified settlement calls for independent review. The record is open.',
      sunset:'The ratified settlement puts a date on emergency authority. The record is open.'}[flags.chandra.reform] || '';
  }
  if(world==='habes' && flags.habes?.step===7) {
    return {audit:'The public register now lets residents challenge an account.',
      joint:'The houses signed a stewardship compact with published limits.',
      crown:'The Crown continued under a recorded review hearing.'}[flags.habes.choice] || '';
  }
  return '';
}
export function counterGreeting(m, flags = {}, visited = false, standing = 0) {
  const local = Object.hasOwn(LOCAL_COUNTERS,m.id) ? LOCAL_COUNTERS[m.id] : null;
  // Native merchant registrations supply a world; keep legacy Halden unit
  // adapters compatible with the registry's original default Veyra.
  const world = m.world || 'veyra';
  const halden = world==='veyra' && m.place==='halden' && Object.hasOwn(HALDEN_COUNTERS,m.id);
  if(!halden && (!local || local[0]!==world || local[1]!==m.place)) return null;
  const lines = halden ? HALDEN_COUNTERS[m.id] : local.slice(2);
  if (standing <= -50) {
    const essential = m.spec === 'medical' || m.spec === 'mechanic' || m.services?.some(s => ['craft','repair','upgrade'].includes(s));
    return essential ? 'I heard what they say about you. Basic supplies and repairs are still available.' : 'Word has reached the counter. You can look, but trading with you is another matter.';
  }
  const line = visited ? lines[1] : lines[0];
  if (world==='veyra' && ((flags.posts?.[m.place] | 0) & 7) === 7) {
    const newStock = m.id==='pim' ? ' Stew is back on the regular stock list.' : m.id==='marsh' ? ' Nerve patches joined the clinic’s regular stock list.' : '';
    return `${line} No checkpoint levy in this district now; the price reflects it.${newStock}`;
  }
  const aftermath = localAftermath(world,flags);
  return aftermath ? line+' '+aftermath : line;
}

// Read-only merchant-local information from the existing economy registry.
// Do not imply a remote/expired event applies to this counter, or quote a
// replacement price: the transaction's current listing remains authoritative.
export function counterMarketNews(m, active, goods) {
  if(!m.goods) return [];
  return active.filter(e=>[].concat(e.who).includes(m.who)).flatMap(e=>{
    const names=e.goods.map(g=>goods[g]?.name).filter(Boolean).join(', ');
    return names ? [`${e.title} — ${e.talk} Affects ${names}. ${Math.ceil(e.left/60)} min or less remaining in play.`] : [];
  });
}
