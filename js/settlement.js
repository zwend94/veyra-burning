// The living-settlement standard: one data definition gives a settlement its
// doorway services, resident rounds, keepers and repeatable work. This module
// checks the data, registers the save-facing records at boot and holds the
// rules; js/settlement-life.js mounts it while the planet's surface is loaded.
// See docs/SETTLEMENTS.md before adding another settlement.
import { G, rng, hash2 } from './core.js';
import { registerMerchant } from './merchants.js';
import { registerRounds, registerCounter } from './civilian-routines.js';
import { earn, grant, spend, priceHooks } from './commerce.js';
import * as Rel from './relations.js';
import { dayKey } from './contracts.js';

export const KEPT_MAX = 6;
const KINDS = ['counter', 'rest', 'board'];
const all = new Map();
export const settlement = id => all.get(id) || null;

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const pair = v => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
const no = why => ({ ok: false, why });

export function defineSettlement(def) {
  const need = (test, what) => { if (!test) throw new Error(`settlement ${def?.id}: ${what}`); };
  need(typeof def?.id === 'string' && /^[a-z][a-z0-9-]*$/.test(def.id), 'id');
  need(def.world && def.zone && def.place && def.name, 'world, zone, place and name');
  need(def.walk && def.walk.x?.every(Number.isFinite) && def.walk.z?.every(Number.isFinite) && def.walk.step > 0, 'walk area');
  need(Array.isArray(def.services) && def.services.length, 'services');
  const ids = new Set();
  for (const s of def.services) {
    need(s.id && !ids.has(s.id), `service id ${s.id}`); ids.add(s.id);
    need(KINDS.includes(s.kind) && s.name && s.label, `service ${s.id}`);
    // Either a new hatch against a real wall, or a spot at an existing fixture.
    need(pair(s.at) || (pair(s.wall) && pair(s.face) && Math.abs(Math.hypot(...s.face) - 1) < 1e-6), `service ${s.id} position`);
    need(s.kind !== 'counter' || (plain(s.merchant) && s.greeting?.length === 2), `service ${s.id} stock and greetings`);
    need(s.kind !== 'rest' || (s.cost > 0 && s.sub && s.text), `service ${s.id} cost and words`);
    need(s.kind !== 'board' || s.sub, `service ${s.id} words`);
  }
  const u = def.upkeep;
  if (u) {
    need(u.points.length >= u.perDay && u.perDay > 0 && u.points.length <= 16, 'upkeep points');
    need(u.points.every(p => p.name && pair(p.at)), 'upkeep point');
    need(u.title && u.log && u.praise, 'upkeep words');
    need(u.faults.every(f => f.length === 3 && Object.hasOwn(u.fixes, f[1])), 'upkeep faults');
  }
  const e = def.errand;
  if (e) {
    need(pair(e.from) && pair(e.to) && e.credits > 0, 'errand route and pay');
    need(['title', 'ask', 'accepted', 'fromLabel', 'fetch', 'collected', 'carry', 'handOver', 'log'].every(k => e[k]) && typeof e.paid === 'function', 'errand words');
  }
  need(!def.parts || def.parts.label, 'parts label');
  return Object.freeze(def);
}

// Where a hatch service stands, from its wall: keeper, counter, then customer.
export const spots = s => s.at ? { keeper: null, counter: null, front: s.at }
  : { keeper: along(s, .6), counter: along(s, 1.45), front: along(s, 2.7) };
const along = (s, d) => [s.wall[0] + s.face[0] * d, s.wall[1] + s.face[1] * d];

export const counterIds = def => def.services.filter(s => s.kind === 'counter').map(s => s.id).concat(def.parts ? [def.parts.id] : []);

// Boot-time half: everything a save or a shared system may name.
export function registerSettlement(def) {
  if (all.has(def.id)) return all.get(def.id);
  const merchantOf = (s, at) => {
    registerMerchant({ id: s.id, who: null, name: s.name, place: def.place, zone: def.zone, world: def.world, spot: [at[0], 0, at[1]], faction: 'traders', ...s.merchant });
    registerCounter(s.id, [def.world, def.place, ...s.greeting]);
  };
  for (const s of def.services) if (s.kind === 'counter') merchantOf(s, spots(s).front);
  if (def.parts) merchantOf(def.parts, def.parts.at);
  if (def.rounds) registerRounds(def.zone, def.place, def.rounds);
  // A town kept in working order charges a little less at its own counters.
  const ids = new Set([...counterIds(def), ...(def.neighbours || [])]);
  priceHooks.push(m => {
    if (!m || !ids.has(m.id) || !G.flags) return 1;
    const kept = keptOf(def);
    return kept >= 4 ? .95 : kept >= 2 ? .98 : 1;
  });
  all.set(def.id, def);
  return def;
}

// ---------------------------------------------------------------- saved work
// Optional Format-2 record at flags.work[id]; anything damaged starts afresh.
const clean = v => {
  const n = (x, hi = Number.MAX_SAFE_INTEGER) => Number.isInteger(x) && x >= 0 && x <= hi ? x : 0;
  const w = plain(v) ? v : {};
  return { day: n(w.day), open: n(w.open, 1), done: n(w.done, 0xffff), right: n(w.right, 16), kept: n(w.kept, KEPT_MAX), runDay: n(w.runDay), run: n(w.run, 2) };
};
const read = def => clean(G.flags?.work?.[def.id]);
function record(def) {
  if (!plain(G.flags.work)) G.flags.work = {};
  return (G.flags.work[def.id] = Object.assign(plain(G.flags.work[def.id]) ? G.flags.work[def.id] : {}, read(def)));
}
export const workOf = read;
export const keptOf = def => read(def).kept;

// ---------------------------------------------------------------- upkeep round
export function due(def, day = dayKey()) {
  const u = def.upkeep, r = rng(hash2(day, 1301));
  return u.points.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, u.perDay).map(q => q[1]).sort((a, b) => a - b);
}
export const fault = (def, i, day = dayKey()) => def.upkeep.faults[Math.floor(rng(hash2(day, 1409 + i * 31))() * def.upkeep.faults.length)];
export const remaining = (def, day = dayKey()) => {
  const w = read(def);
  return w.open && w.day === day ? due(def, day).filter(i => !(w.done & 1 << i)) : [];
};
export function startUpkeep(def, day = dayKey()) {
  if (read(def).day >= day) return no(remaining(def, day).length ? 'Today\'s round is already yours' : 'Today\'s round is done. The crews post a new one tomorrow');
  Object.assign(record(def), { day, open: 1, done: 0, right: 0 });
  return { ok: true, points: due(def, day) };
}
export function repair(def, i, fix, day = dayKey()) {
  if (!remaining(def, day).includes(i)) return no('Nothing on your round needs that here');
  if (!Object.hasOwn(def.upkeep.fixes, fix)) return no('No such repair');
  const [, right, why] = fault(def, i, day), good = fix === right, pay = def.upkeep.pay, w = record(def);
  w.done |= 1 << i; if (good) w.right++;
  let paid = earn(good ? pay.right : pay.wrong, 'work');
  const finished = !due(def, day).some(k => !(w.done & 1 << k));
  let clean_ = false;
  if (finished) {
    w.open = 0; clean_ = w.right === def.upkeep.perDay;
    w.kept = Math.max(0, Math.min(KEPT_MAX, w.kept + (clean_ ? 2 : w.right ? 0 : -1)));
    if (clean_) { paid += earn(pay.bonus, 'work'); if (def.upkeep.contact) Rel.nudge(def.upkeep.contact, 2, `work:${def.id}-upkeep-${Math.min(5, w.kept)}`); }
  }
  return { ok: true, good, why, paid, finished, clean: clean_, kept: w.kept };
}

// ---------------------------------------------------------------- errand run
export function acceptRun(def, day = dayKey()) {
  const w = read(def);
  if (w.run) return no('That run is already yours');
  if (w.runDay >= day) return no('One run a day. Ask again tomorrow');
  Object.assign(record(def), { run: 1, runDay: day });
  return { ok: true };
}
export function collectRun(def) {
  if (read(def).run !== 1) return no('There is nothing here for you to collect');
  record(def).run = 2;
  return { ok: true };
}
export function deliverRun(def) {
  if (read(def).run !== 2) return no('You are not carrying it');
  const paid = grant({ credits: def.errand.credits, items: def.errand.items });
  if (!paid.ok) return paid;
  record(def).run = 0;
  return { ok: true, credits: def.errand.credits, got: paid.got };
}

// ---------------------------------------------------------------- rest house
export function rest(player, cost, heal) {
  if (!player?.alive) return no('Not now');
  if (!(player.hp < player.maxHp)) return no('You are already rested');
  if (!spend(cost)) return no('Not enough credits');
  heal(player.maxHp);
  return { ok: true, cost };
}
