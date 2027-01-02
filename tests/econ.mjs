// node tests/econ.mjs : trade rules, garbage saves and a greedy trader trying to break the economy
import * as E from '../js/economy.js';

let failed = 0;
const ok = (c, text) => { console.log((c ? 'ok    ' : 'FAIL  ') + text); if (!c) failed++; };
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const WHO = E.MARKETS.map((k) => k.who), GOOD = Object.keys(E.GOODS);
const mk = (who) => E.MARKETS.find((k) => k.who === who);

ok(E.MARKETS.length === 6 && E.EVENTS.length >= 6, 'six markets, at least six events');
ok(E.MARKETS.filter((k) => E.buyPrice({}, k.who, 'quiet') !== null).map((k) => k.who).sort().join() === 'lusk,moth', 'quiet glass is sold only by lusk and moth');
ok(E.sellPrice({}, 'trader', 'quiet') > E.buyPrice({}, 'moth', 'quiet') && E.sellPrice({}, 'ngozi', 'quiet') > E.buyPrice({}, 'lusk', 'quiet'), 'quiet glass pays a premium at trader and ngozi');

// buy then sell back
let worst = -Infinity, count = 0;
const effects = [{}, ...E.EVENTS.flatMap((e) => [1, 45, e.secs / 2, e.secs - 1].map((age) => ({ events: [{ id: e.id, age }] }))),
  ...[0.75, 1.3].map((mul) => ({ lasting: Object.fromEntries(WHO.map((w) => [w, { who: w, good: '*', mul }])) })),
  { events: [{ id: 'picket', age: 100 }], lasting: { a: { who: 'trader', good: '*', mul: 1.3 } } }];
for (const econ of effects) for (const who of WHO) for (const g of GOOD) for (let m = 0.7; m <= 1.401; m += 0.05) for (const d of [-0.4, -0.35, -0.2, 0, 0.2, 0.37, 0.4]) {
  const f = { drift: { [who + g]: d }, econ: structuredClone(econ) };
  const buy = E.buyPrice(f, who, g, m);
  if (buy === null) continue;
  const now = E.sellPrice(f, who, g, m);
  E.bought(f, who, g);
  worst = Math.max(worst, now - buy, E.sellPrice(f, who, g, m) - buy);
  count++;
}
ok(worst < 0, `buy then sell back always loses (${count} cases, best ${worst} cr)`);
ok(E.buyPrice({ drift: { ngozilumen: 0.4 } }, 'ngozi', 'lumen') > E.buyPrice({ drift: { ngozilumen: -0.4 } }, 'ngozi', 'lumen'), 'prices are read from flags.drift');
{
  const f = {};
  for (let i = 0; i < 40; i++) E.bought(f, 'moth', 'medgel');
  for (let i = 0; i < 40; i++) E.sold(f, 'trader', 'medgel');
  ok(f.drift.mothmedgel === 0.4 && f.drift.tradermedgel === -0.4, 'drift keys and clamp kept');
}

// recovery
{
  const f = {}, p = () => E.sellPrice(f, 'trader', 'medgel'), start = p();
  for (let i = 0; i < 26; i++) E.sold(f, 'trader', 'medgel');
  const shocked = p();
  f.econ.next = 1e9;
  for (let t = 0; t < 600; t++) { E.tick(f, 1, () => 0.5); f.econ.next = 300; if (f.econ.events.length) f.econ.events = []; }
  const mid = p();
  for (let t = 0; t < 2400; t++) { E.tick(f, 1, () => 0.5); f.econ.events = []; }
  ok(shocked < start * 0.6 && mid > shocked && p() >= start * 0.97, `prices recover after a shock (${start} > ${shocked} > ${mid} > ${p()})`);
}

// events
{
  let most = 0, clash = false, gap = Infinity, late = false, begun = 0, done = 0, outside = false;
  const ids = new Set();
  for (let s = 0; s < 30; s++) {
    const f = {}, rnd = rng(s), live = new Map();
    let last = -1e9;
    for (let t = 0; t < 7200; t += 5) {
      const r = E.tick(f, 5, rnd);
      for (const e of r.ended) { if (t - live.get(e.id) > e.secs + 5) late = true; live.delete(e.id); done++; }
      for (const e of r.started) { gap = Math.min(gap, t - last); last = t; live.set(e.id, t); begun++; ids.add(e.id); }
      const a = E.active(f), w = a.flatMap((e) => [].concat(e.who));
      most = Math.max(most, a.length);
      if (new Set(w).size !== w.length) clash = true;
      for (const x of a) if (!(x.left > 0 && x.left <= x.secs) || t - live.get(x.id) > x.secs) outside = true;
    }
  }
  ok(most === 2 && !clash, 'at most two events, never two on one market');
  ok(gap >= 150, `events start at least ${gap} s apart`);
  ok(!late && !outside && begun - done <= 60, `events always end (${begun} began, ${done} ended)`);
  ok(ids.size === E.EVENTS.length && E.EVENTS.every((e) => e.secs >= 240 && e.secs <= 480), 'every event happens and lasts 240-480 s');
  const f = { econ: { events: [{ id: 'blight', age: 0 }] } }, a = E.sellPrice(f, 'ngozi', 'saltroot');
  let jump = 0, prev = a, top = a;
  for (let t = 0; t < 360; t++) { f.econ.events = [{ id: 'blight', age: t }]; const p = E.sellPrice(f, 'ngozi', 'saltroot'); jump = Math.max(jump, Math.abs(p - prev)); top = Math.max(top, p); prev = p; }
  ok(top > a * 1.4 && jump <= 1, 'events fade in and out');
  f.econ.events = [{ id: 'blight', age: 100 }];
  ok(E.news(f, 'canopy') === E.EVENTS[0].talk && E.news(f, 'sump') === null && E.news(f, 'nowhere') === null, 'news at the affected place only');
  const q = {};
  E.lasting(q, 'job', 'ngozi', '*', 9); E.lasting(q, 'job', 'ngozi', '*', 9);
  ok(Object.keys(q.econ.lasting).length === 1 && q.econ.lasting.job.mul === 1.3 && E.buyPrice(q, 'ngozi', 'lumen') === Math.ceil(90 * 1.25 * 1.3), 'lasting effects are idempotent and clamped');
  const b = {};
  ok(E.seen(b).length === 0, 'nothing seen at first');
  E.see(b, 'moth', 1); E.tick(b, 90, rng(1));
  const rows = E.seen(b);
  ok(rows.length === 1 && rows[0].who === 'moth' && rows[0].ago === 90 && rows[0].prices.medgel.buy > 0, 'seen markets with their age');
}

// garbage saves
{
  const junk = [undefined, null, 7, 'x', [], [null, 1], {}, { a: 1 }, NaN];
  const shapes = junk.flatMap((j) => [{ drift: j, econ: j }, { econ: { seen: j, events: j, lasting: j, next: j, clock: j, sold: j, last: j } },
    { drift: { ngozilumen: j, x: j }, econ: { events: [j, { id: j, age: j }, { id: 'blight', age: -4 }], lasting: { k: j, l: { who: 'ngozi', good: j, mul: j } }, seen: { ngozi: j, moth: { at: j, prices: j }, trader: { at: 1, prices: { medgel: j } } } } }]);
  // saves come from JSON, so no two tables are ever the same object
  const own = (x) => (Array.isArray(x) ? x.map(own) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, own(v)])) : x);
  let bad = 0, why = '';
  for (const s of shapes) {
    try {
      const f = own(s), r = rng(3);
      const check = () => { for (const w of WHO) for (const g of GOOD) for (const p of [E.buyPrice(f, w, g, 1), E.sellPrice(f, w, g, 1)]) if (p !== null && !(Number.isInteger(p) && p >= 0)) throw new Error('price ' + p); };
      check(); E.active(f); E.news(f, 'canopy'); E.seen(f); E.risk(f, f.econ, { from: 'sump', to: 'canopy', rnd: r });
      E.sold(f, 'moth', 'lumen'); E.bought(f, 'moth', 'lumen'); E.lasting(f, 'k2', 'moth', '*', 1.1); E.see(f, 'moth', 1); E.tick(f, 400, r); E.tick(f, NaN, r); E.clean(f); E.seen(f); check();
    } catch (e) { bad++; why = e.message; }
  }
  ok(!bad, `garbage tables survive (${shapes.length} shapes${why && ', ' + why})`);
}

// customs, pirates, risk
{
  const r = rng(9);
  let bad = 0;
  for (let i = 0; i < 6000; i++) {
    const cargo = { ore: 3 };
    for (const g of GOOD) if (r() < 0.6) cargo[g] = r() < 0.05 ? -3 : Math.floor(r() * 20);
    const before = JSON.stringify(cargo), credits = i % 7 ? Math.floor(r() * r() * 2000) : 0;
    const res = i % 2 ? E.customs(cargo, ['declare', 'bribe', 'bluff', 'run', 'zzz'][i % 5], { credits, bonus: r(), rnd: r }) : E.pirates(cargo, ['pay', 'fight', 'zzz'][i % 3]);
    if (JSON.stringify(cargo) !== before || !(res.credits <= 0 && credits + res.credits >= 0) || res.cargo.ore !== 3 || typeof res.text !== 'string') bad++;
    for (const g in res.cargo) if (!(res.cargo[g] >= 0 && res.cargo[g] <= Math.max(0, cargo[g] || 0))) bad++;
  }
  ok(!bad, 'customs and pirates never create cargo or credits, go negative or mutate');
  const trip = { from: 'sump', to: 'canopy', heat: 3, rnd: () => 0 };
  ok(E.risk({}, {}, trip) === null && E.risk({}, { saltroot: 8 }, trip) === null && E.risk({}, { medgel: 20 }, { ...trip, to: 'sump' }) === null, 'no risk empty, trivial or staying put');
  const c = (cargo) => E.risk({}, cargo, trip)?.chance || 0;
  ok(c({ medgel: 20 }) > c({ medgel: 8 }) && c({ quiet: 10 }) > c({ medgel: 15 }), 'risk grows with value and contraband');
  const d = E.customs({ quiet: 2, medgel: 2 }, 'declare', { credits: 1000 });
  ok(!d.cargo.quiet && d.cargo.medgel === 2 && d.credits < -100 && E.customs({ medgel: 2 }, 'declare', { credits: 1000 }).credits === -14, 'declaring pays duty; contraband is taken and fined');
}

// route simulation: knows every price, best reputation, picks profit per second, holds out for a minimum margin
const M = 0.8;
const secs = (a, b) => (a === b ? 0 : a === 'trader' || b === 'trader' ? 150 : 75);
// fill the hold unit by unit on a scratch copy, so price movement is counted
function plan(flags, a, b, hold, min, m) {
  const f = structuredClone(flags), cargo = {};
  let profit = 0;
  for (let n = 0; n < hold; n++) {
    let best = null, gain = min;
    for (const g in mk(a).mul) {
      const buy = E.buyPrice(f, a, g, m), sell = E.sellPrice(f, b, g, m);
      if (buy !== null && sell !== null && sell - buy >= gain) { best = g; gain = sell - buy; }
    }
    if (!best) break;
    E.bought(f, a, best); E.sold(f, b, best);
    cargo[best] = (cargo[best] || 0) + 1;
    profit += gain;
  }
  return { cargo, profit };
}
function play(seed, { hold = 26, min = 1, risky = false, loop = null, round = false, m = M } = {}) {
  const f = {}, rnd = rng(seed), hours = [0, 0];
  let t = 0, at = loop ? loop[0] : 'ngozi';
  const pass = (s) => { while (s > 0) { E.tick(f, Math.min(5, s), rnd); t += Math.min(5, s); s -= 5; } };
  while (t < 7200) {
    let pick = null;
    for (const a of loop ? (round ? loop : [loop[0]]) : WHO) for (const b of loop ? (round ? loop : [loop[1]]) : WHO) {
      if (a === b) continue;
      const p = plan(f, a, b, hold, min, m), rate = p.profit / (secs(at, a) + secs(a, b));
      if (p.profit > 0 && (!pick || rate > pick.rate)) pick = { a, b, rate };
    }
    if (!pick) { pass(30); continue; }
    pass(secs(at, pick.a));
    let { cargo } = plan(f, pick.a, pick.b, hold, min, m), money = 0;
    for (const g in cargo) for (let i = 0; i < cargo[g]; i++) { money -= E.buyPrice(f, pick.a, g, m); E.bought(f, pick.a, g); }
    if (risky) {
      const hit = E.risk(f, cargo, { from: mk(pick.a).place, to: mk(pick.b).place, rnd });
      if (hit) {
        const res = hit.kind === 'pirates' ? E.pirates(cargo, 'pay') : E.customs(cargo, cargo.quiet ? 'bribe' : 'declare', { credits: 1e6, rnd });
        cargo = res.cargo; money += res.credits;
      }
    }
    pass(secs(pick.a, pick.b));
    for (const g in cargo) for (let i = 0; i < cargo[g]; i++) { money += E.sellPrice(f, pick.b, g, m); E.sold(f, pick.b, g); }
    at = pick.b;
    hours[t < 3600 ? 0 : 1] += money;
  }
  return hours;
}
const SEEDS = 32, mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
for (const risky of [false, true]) {
  let best = null, top = 0, grow = 0;
  for (const min of [1, 10, 20, 35, 55, 80]) {
    const runs = Array.from({ length: SEEDS }, (_, s) => play(s + 1, { min, risky }));
    const per = runs.map((h) => (h[0] + h[1]) / 2), avg = mean(per);
    if (!best || avg > best.avg) best = { avg, min };
    top = Math.max(top, ...per);
    grow = Math.max(grow, mean(runs.map((h) => h[1])) / mean(runs.map((h) => h[0])));
  }
  const tag = risky ? 'risk on' : 'risk off';
  ok(best.avg <= 6000 && top <= 6000, `${tag}: best trader ${Math.round(best.avg)}/h (margin ${best.min}), luckiest seed ${Math.round(top)}/h, both under 6000`);
  ok(best.avg >= 1200, `${tag}: trading is worth doing`);
  ok(grow <= 1.15, `${tag}: second hour ${grow.toFixed(2)}x the first`);
}
{
  let top = 0, grow = 0, route = '';
  for (const round of [false, true]) for (const a of WHO) for (const b of WHO) {
    if (a === b || (round && a > b)) continue;
    for (const min of [1, 20, 45]) {
      const runs = Array.from({ length: 16 }, (_, i) => i + 1).map((s) => play(s, { loop: [a, b], round, min }));
      const h0 = mean(runs.map((h) => h[0])), h1 = mean(runs.map((h) => h[1]));
      if ((h0 + h1) / 2 > top) { top = (h0 + h1) / 2; route = a + (round ? ' <> ' : ' > ') + b; }
      if (h0 > 500) grow = Math.max(grow, h1 / h0);
    }
  }
  ok(top <= 6000 && grow <= 1.15, `fixed loops: best ${route} ${Math.round(top)}/h, second hour at most ${grow.toFixed(2)}x`);
  // 12 units, loaded both ways, risk on
  const haul = (a, b, m) => mean([1, 2, 3, 4, 5, 6].map((s) => { const h = play(s, { hold: 12, loop: [a, b], round: true, risky: true, m, min: 1 }); return (h[0] + h[1]) / 2; }));
  const far = haul('moth', 'trader', 1), near = haul('cobb', 'vessa', 1), liked = haul('cobb', 'vessa', M);
  ok(far >= 500 && near >= 500 && liked > near, `12-unit hauler earns (to orbit ${Math.round(far)}/h, keelside<>silt ${Math.round(near)}/h at plain standing, ${Math.round(liked)}/h well liked)`);
}
process.exit(failed ? 1 : 0);
