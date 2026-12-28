// trade: prices, events, risk and price memory. pure logic, no imports; all state is in `flags`, chance comes from the caller
export const GOODS = {
  saltroot: { name: 'Saltroot', base: 22 }, coolant: { name: 'Coolant', base: 48 }, lumen: { name: 'Lumen glass', base: 90 },
  medgel: { name: 'Medgel', base: 140 }, quiet: { name: 'Quiet glass', base: 210, illegal: true }, // Listener shards
  spice: { name: 'Red spice', base: 60 }, filters: { name: 'Air filters', base: 75 }, silk: { name: 'Canopy silk', base: 120 },
};

// mul: what a good is worth there. buysOnly: taken off you, never on the shelf
export const MARKETS = [
  { who: 'ngozi', place: 'canopy', name: 'Canopy Gardens', mul: { saltroot: 0.7, coolant: 1.15, lumen: 1.25, medgel: 1.1, quiet: 1.25, silk: 0.7, spice: 1.15 }, buysOnly: ['quiet'] },
  { who: 'trader', place: 'cinder', name: 'Cinder Dock', mul: { saltroot: 1.3, coolant: 0.72, lumen: 1.05, medgel: 1.3, quiet: 1.35, silk: 1.3, spice: 1.3 }, buysOnly: ['quiet'] },
  { who: 'moth', place: 'sump', name: 'The Sump', mul: { saltroot: 1.1, coolant: 1.2, lumen: 0.72, medgel: 0.75, quiet: 0.85, spice: 0.75, silk: 1.15 } },
  { who: 'vessa', place: 'silt', name: 'The Silt', mul: { saltroot: 1.3, coolant: 1.35, lumen: 0.95, medgel: 1.3, filters: 1.25, spice: 1.2 } },
  { who: 'lusk', place: 'deeps', name: 'The Undercroft', mul: { saltroot: 0.95, medgel: 1.35, lumen: 1.3, quiet: 0.8, filters: 1.35 } },
  { who: 'cobb', place: 'keelside', name: 'Keelside', mul: { saltroot: 1.2, coolant: 0.68, lumen: 0.7, medgel: 1.05, filters: 0.7 } },
];

export const EVENTS = [
  { id: 'blight', title: 'Saltroot blight', who: 'ngozi', goods: ['saltroot'], mul: 1.55, secs: 360,
    radio: ['Canopy Radio', 'Something is eating the saltroot beds. Gardeners ask that it stop.'], talk: 'Half my beds are lace. I will pay well for anything that still has leaves.', over: 'The blight has moved on to the ornamentals. Nobody liked those.' },
  { id: 'strike', title: 'Stokers out', who: ['trader', 'vessa'], goods: ['coolant'], mul: 1.45, secs: 420,
    radio: ['Harbour Desk', 'The stokers are on strike. They describe the engine rooms as warm.'], talk: 'No stokers, no coolant. I have started fanning things by hand.', over: 'The stokers are back, with one extra tea break and no apology.' },
  { id: 'picket', title: 'Picket over Cinder', who: 'trader', goods: ['saltroot', 'coolant', 'lumen', 'medgel'], mul: 1.35, secs: 300, risk: 1.6,
    radio: ['Cinder Control', 'A Dominion picket is sitting over the dock. They call it a courtesy.'], talk: 'Nothing gets in without being looked at twice. You did, so charge me for it.', over: 'The picket has left. It did not say goodbye.' },
  { id: 'kilns', title: 'Kiln surplus', who: ['ngozi', 'moth'], goods: ['lumen'], mul: 0.65, secs: 360,
    radio: ['Canopy Radio', 'The kilns forgot to stop. Lumen glass is now also a doorstop.'], talk: 'Lumen glass? I am eating off it. Come back when some has broken.', over: 'Enough lumen glass has been dropped to restore its dignity.' },
  { id: 'drive', title: 'Inspection drive', who: ['moth', 'lusk'], goods: ['medgel', 'quiet'], mul: 1.3, secs: 300, risk: 1.8,
    radio: ['Harbour Desk', 'Inspectors have a quota this week. Please look as dull as you can.'], talk: 'Men with slates everywhere. Anything you carry in costs extra, for my nerves.', over: 'The inspectors met their quota. Mostly on each other.' },
  { id: 'lanterns', title: 'Lantern Week', who: ['cobb', 'ngozi'], goods: ['lumen', 'saltroot'], mul: 1.35, secs: 400,
    radio: ['Canopy Radio', 'Lantern Week begins. Hang something bright and try not to set it alight.'], talk: 'Every window wants glass and every cousin wants feeding. Sell me both.', over: 'Lantern Week is over. The small fires are nearly all out.' },
  { id: 'cough', title: 'Undercroft cough', who: ['lusk', 'moth'], goods: ['medgel'], mul: 1.5, secs: 380,
    radio: ['Dredge Band', 'A cough is going round the lower levels. It has been very thorough.'], talk: 'Everyone down here is barking. Medgel, any amount, before I join them.', over: 'The cough has passed. A few people miss the attention.' },
  { id: 'spill', title: 'Barge spill', who: ['cobb', 'vessa'], goods: ['coolant', 'saltroot'], mul: 0.68, secs: 260,
    radio: ['Dredge Band', 'A freight barge has shed its load. Salvage is strictly first come.'], talk: 'It rained cargo. I am not asking whose, and neither are you.', over: 'The spilled load is all spoken for, some of it twice.' },
];

const DRIFT = 0.4, STEP = 0.025, KEEP = 0.78, FLOOR = 0.8, // FLOOR stops the best reputation undercutting what a sale pays
  LO = 0.6, HI = 1.7, FADE = 45, RELAX = 400, // drift recovery
  HIST = 6, MEMORY = 600, APPETITE = 40000; // recent sales squeeze every buyer: bounds what any amount of hauling can earn per hour
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const market = (who) => MARKETS.find((x) => x.who === who);
// Original six markets keep their existing IDs and implicit zone. Native world markets are scoped explicitly so identical place IDs cannot alias.
const marketZone=k=>k.zone||(k.place==='cinder'?'space':'city');
export const worldMarkets=(world='veyra')=>MARKETS.filter(k=>(k.world||'veyra')===world);
export const marketAt=(place,zone)=>MARKETS.find(k=>k.place===place&&(zone==null||marketZone(k)===zone));
const def = (id) => EVENTS.find((e) => e.id === id);
const whos = (e) => [].concat(e.who);
const lists = (who, good) => { const k = market(who); return k && has(k.mul, good) ? k : null; };
const driftOf = (f, k) => clamp(num(isObj(f.drift) ? f.drift[k] : 0), -DRIFT, DRIFT);
const econOf = (f) => (isObj(f.econ) ? f.econ : {});

// only events that are known, unfinished, at most two and never sharing a market
function running(flags) {
  const out = [], taken = new Set(), list = econOf(flags).events;
  for (const x of Array.isArray(list) ? list : []) {
    const e = isObj(x) && def(x.id);
    if (!e || out.length >= 2 || !(x.age >= 0 && x.age < e.secs) || whos(e).some((w) => taken.has(w))) continue;
    whos(e).forEach((w) => taken.add(w));
    out.push({ e, age: x.age });
  }
  return out;
}

const lastingOk = (l) => isObj(l) && !!market(l.who) && (l.good === '*' || has(GOODS, l.good)) && Number.isFinite(l.mul);

// events (eased in and out) and quest effects together, kept within sane bounds
function factor(flags, who, good) {
  let f = 1;
  for (const { e, age } of running(flags)) {
    if (!whos(e).includes(who) || !e.goods.includes(good)) continue;
    const t = clamp(Math.min(age, e.secs - age) / FADE, 0, 1);
    f *= 1 + (e.mul - 1) * t * t * (3 - 2 * t);
  }
  const l = econOf(flags).lasting;
  if (isObj(l)) for (const x of Object.values(l)) if (lastingOk(x) && x.who === who && (x.good === '*' || x.good === good)) f *= clamp(x.mul, 0.75, 1.3);
  return clamp(f, LO, HI);
}

// share the buyers currently knock off; exported so a shop can explain a poor offer
export const squeeze = (flags) => clamp(num(econOf(flags).sold) / APPETITE, 0, 0.9);

// null when that market does not sell the good
export function buyPrice(flags, who, good, m = 1) {
  const k = lists(who, good);
  if (!k || k.buysOnly?.includes(good)) return null;
  return Math.ceil(GOODS[good].base * k.mul[good] * factor(flags, who, good) * (1 + driftOf(flags, who + good)) * Math.max(FLOOR, num(m, 1)));
}

// null when that market does not take the good. priced as if the drop had already happened
export function sellPrice(flags, who, good, m = 1) {
  const k = lists(who, good);
  if (!k) return null;
  const after = 1 + Math.max(-DRIFT, driftOf(flags, who + good) - STEP);
  return Math.floor(GOODS[good].base * k.mul[good] * factor(flags, who, good) * after * KEEP / Math.max(1, num(m, 1)) * (1 - squeeze(flags)));
}

function tables(flags) {
  if (!isObj(flags.drift)) flags.drift = {};
  if (!isObj(flags.econ)) flags.econ = {};
  const c = flags.econ;
  for (const k of ['seen', 'lasting', 'hist']) if (!isObj(c[k])) c[k] = {};
  if (!Array.isArray(c.events)) c.events = [];
  c.clock = Math.max(0, num(c.clock));
  c.sold = clamp(num(c.sold), 0, APPETITE);
  return c;
}

function nudge(flags, who, good, d) {
  tables(flags);
  flags.drift[who + good] = clamp(driftOf(flags, who + good) + d, -DRIFT, DRIFT);
}

// call once per unit, after taking the money
export function bought(flags, who, good) { if (lists(who, good)) nudge(flags, who, good, STEP); }

// call once per unit, after paying out
export function sold(flags, who, good) {
  const k = lists(who, good);
  if (!k) return;
  const c = tables(flags);
  c.sold = Math.min(APPETITE, c.sold + GOODS[good].base * k.mul[good]);
  nudge(flags, who, good, -STEP);
}

export function clean(flags) {
  const c = tables(flags);
  for (const k of Object.keys(flags.drift)) {
    if (Number.isFinite(flags.drift[k])) flags.drift[k] = clamp(flags.drift[k], -DRIFT, DRIFT);
    else delete flags.drift[k];
  }
  c.events = running(flags).map(({ e, age }) => ({ id: e.id, age }));
  c.next = clamp(num(c.next, 120), 0, 300);
  for (const k of Object.keys(c.lasting)) {
    if (lastingOk(c.lasting[k])) c.lasting[k].mul = clamp(c.lasting[k].mul, 0.75, 1.3);
    else delete c.lasting[k];
  }
  for (const k of Object.keys(c.hist)) if (!market(k) || !isObj(c.hist[k])) delete c.hist[k];
  for (const k of Object.keys(c.seen)) if (!market(k) || !isObj(c.seen[k]) || !isObj(c.seen[k].prices) || !Number.isFinite(c.seen[k].at)) delete c.seen[k];
  return flags;
}

// advance time: recovery and events. returns definitions that began or finished, for the caller to announce
export function tick(flags, dt, rnd) {
  const c = clean(flags).econ, started = [], ended = [];
  dt = Math.max(0, num(dt));
  c.clock += dt;
  c.sold *= Math.exp(-dt / MEMORY);
  for (const k in flags.drift) flags.drift[k] *= Math.exp(-dt / RELAX);
  c.events = c.events.filter((x) => {
    x.age += dt;
    if (x.age < def(x.id).secs) return true;
    ended.push(def(x.id));
    return false;
  });
  c.next = Math.max(0, c.next - dt);
  if (!c.next && c.events.length < 2) {
    const busy = new Set(c.events.flatMap((x) => whos(def(x.id))));
    const pool = EVENTS.filter((e) => !whos(e).some((w) => busy.has(w)) && e.id !== c.last && !ended.includes(e));
    const e = pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
    if (e) {
      c.events.push({ id: e.id, age: 0 });
      c.last = e.id;
      c.next = 150 + rnd() * 150;
      started.push(e);
    }
  }
  return { started, ended };
}

export const active = (flags) => running(flags).map(({ e, age }) => ({ ...e, left: e.secs - age }));

export function news(flags, place, zone) {
  const k = marketAt(place,zone);
  return (k && running(flags).find(({ e }) => whos(e).includes(k.who))?.e.talk) || null;
}

// another world's goods and markets join the same tables; call before a save is loaded
export function registerGood(id, g) { if (!has(GOODS, id) && Number.isFinite(g?.base) && g.base > 0) GOODS[id] = { ...g }; }
export function registerMarket(m) { if (m?.who && isObj(m.mul) && !market(m.who)) MARKETS.push({ ...m, mul: Object.fromEntries(Object.entries(m.mul).filter(([g, v]) => has(GOODS, g) && v > 0)) }); }

// what a market last paid, oldest first, one entry each time the price had moved since the last look
export const history = (flags, who, good) => { const h = econOf(flags).hist?.[who]?.[good]; return Array.isArray(h) ? h.filter(Number.isFinite).slice(-HIST) : []; };

export function see(flags, who, m = 1) {
  const k = market(who);
  if (!k) return;
  const c = tables(flags), prices = {};
  const past = isObj(c.hist[who]) ? c.hist[who] : (c.hist[who] = {});
  for (const g in k.mul) {
    prices[g] = { buy: buyPrice(flags, who, g, m), sell: sellPrice(flags, who, g, m) };
    const h = history(flags, who, g); if (h.at(-1) !== prices[g].sell) past[g] = [...h, prices[g].sell].slice(-HIST);
  }
  c.seen[who] = { at: c.clock, prices };
}

// price board rows for visited markets only; ago is seconds of play
export function seen(flags) {
  const c = econOf(flags), rows = [];
  if (!isObj(c.seen)) return rows;
  for (const k of MARKETS) {
    const s = c.seen[k.who];
    if (!isObj(s) || !isObj(s.prices)) continue;
    const prices = {};
    for (const g in k.mul) {
      const p = s.prices[g];
      if (isObj(p)) prices[g] = { buy: Number.isFinite(p.buy) ? p.buy : null, sell: num(p.sell) };
    }
    rows.push({ who: k.who, place: k.place, name: k.name, ago: Math.max(0, num(c.clock) - num(s.at)), prices });
  }
  return rows;
}

// permanent quest effect; the same key only ever replaces itself
export function lasting(flags, key, who, good, mul) {
  const x = { who, good, mul: clamp(mul, 0.75, 1.3) };
  if (lastingOk(x)) tables(flags).lasting[key] = x;
}

const units = (cargo, g) => Math.max(0, Math.floor(num(isObj(cargo) ? cargo[g] : 0)));
const worth = (cargo, keep) => Object.keys(GOODS).reduce((s, g) => s + (keep(GOODS[g]) ? units(cargo, g) * GOODS[g].base : 0), 0);
export const value = (cargo) => worth(cargo, () => true);

// a fresh copy with whole, positive counts; other things in the hold are left alone
function copy(cargo) {
  const out = isObj(cargo) ? { ...cargo } : {};
  for (const k in out) {
    if (has(GOODS, k)) out[k] = units(out, k);
    else if (typeof out[k] === 'number') out[k] = Math.max(0, num(out[k]));
    if (out[k] === 0) delete out[k];
  }
  return out;
}

// from/to are place ids. call once per trip with cargo aboard
export function risk(flags, cargo, { from, to, fromZone, toZone, heat = 0, rnd }) {
  const v = value(cargo), hot = worth(cargo, (g) => g.illegal);
  if ((from === to && (fromZone==null||toZone==null||fromZone===toZone)) || v <= 300) return null;
  const ends = MARKETS.filter(k=>(k.place===from&&(fromZone==null||marketZone(k)===fromZone))||(k.place===to&&(toZone==null||marketZone(k)===toZone))).map(k=>k.who);
  const alert = running(flags).reduce((s, { e }) => (e.risk && whos(e).some((w) => ends.includes(w)) ? Math.max(s, e.risk) : s), 1);
  const chance = Math.min(0.6, ((v - 300) / 16000 + hot / 4000) * alert * (1 + 0.15 * clamp(num(heat), 0, 5)));
  if (!(rnd() < chance)) return null;
  const orbit = (from === 'cinder'&&(fromZone==null||fromZone==='space')) || (to === 'cinder'&&(toZone==null||toZone==='space'));
  const kind = rnd() < (hot ? 0.75 : orbit ? 0.4 : 0.6) ? 'customs' : 'pirates';
  return { kind, chance, value: v, text: kind === 'customs' ? 'Customs cutter alongside. "Anything to declare?"' : 'Unlit hulls on the scope. "Nice hold. Let us lighten it."' };
}

// choice: declare | bribe | bluff | run. credits in the result is a change, never more than the caller holds
export function customs(cargo, choice, { credits = 0, bonus = 0, rnd } = {}) {
  const have = Math.max(0, Math.floor(num(credits))), out = copy(cargo), all = value(out), hot = worth(out, (g) => g.illegal);
  const pay = (n) => (Math.min(have, Math.ceil(n)) ? -Math.min(have, Math.ceil(n)) : 0);
  const seize = () => { for (const g in GOODS) if (GOODS[g].illegal) delete out[g]; };
  const res = (delta, heat, text, more) => ({ cargo: out, credits: delta, heat, text, ...more });
  if (choice === 'run') return res(0, 2, 'You open the throttle. They take it personally.', { chase: true });
  if (choice === 'bribe') {
    const cost = Math.ceil(all * 0.2);
    if (have >= cost) return res(pay(cost), 0, `${cost} cr changes hands. The officer saw nothing, in detail.`);
  }
  if (choice === 'bluff') {
    const odds = clamp(0.5 + num(bonus) - (hot ? 0.15 : 0), 0.05, 0.95);
    if (rnd() < odds) return res(0, 0, 'They believe you. Try not to look surprised.');
    seize();
    return res(pay(all * 0.1 + hot * 0.5), 1, hot ? 'They do not believe you. The glass is taken and the fine is long.' : 'They do not believe you, and charge for the time it took.');
  }
  seize();
  const fee = (all - hot) * 0.05 + hot * 0.3;
  return res(pay(fee), 0, hot ? 'Quiet glass confiscated. A fine, and a form in triplicate.' : 'Duty paid. They seem disappointed.');
}

// choice: pay (a quarter of each good) | fight
export function pirates(cargo, choice) {
  const out = copy(cargo);
  if (choice === 'fight') return { cargo: out, credits: 0, heat: 0, text: 'You arm the guns. They had hoped you would not.', fight: true };
  for (const g in GOODS) if (out[g]) { out[g] -= Math.ceil(out[g] * 0.25); if (!out[g]) delete out[g]; }
  return { cargo: out, credits: 0, heat: 0, text: 'They take their quarter and thank you, which is worse.' };
}
