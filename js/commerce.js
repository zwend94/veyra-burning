// The one way credits and possessions change. Every call is all or nothing: it runs against the live state and puts
// everything back, in place, if anything fails or throws. Nothing here saves; callers save after a success.
import { G } from './core.js';
import * as R from './rpg.js';
import * as B from './inventory.js';
import * as E from './economy.js';
import { merchant, stockedSomewhere } from './merchants.js';
import { atLeast } from './relations.js';
import { record as recordDeed, recorded } from './deeds.js';
import {capitalLockerAccess,capitalLockerCapacity,cleanCapitalLockers,CAPITAL_LOCKER_MAX_COUNT} from './capital-state.js';
import {capitalDefinition} from './capital-catalog.js';

export const RESTOCK = 900; // seconds of play (flags.econ.clock)
export const STASH_CAP = 160;
const BACK = 6, MAXN = 9999, BOXES = ['pack', 'stash', 'locker', 'capital'];

const no = why => ({ ok: false, why });
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const list = v => (Array.isArray(v) ? v : []);
const whole = n => Number.isInteger(n) && n >= 1 && n <= MAXN;
const good = id => Object.hasOwn(E.GOODS, id);
const held = d => B.HELD.includes(d.kind);
const unique = d => d.kind === 'module' || d.kind === 'cosmetic';
const modId = d => d.mod || d.id;
const standing = ([f, n]) => (G.rpg?.standing?.[f] || 0) >= n;
const carried = id => (Object.hasOwn(G.cargo, id) ? G.cargo[id] : 0);
// faction membership is factions.js's record; only the rank is read here
const rankIn = f => { const n = G.flags.fac?.in?.[f]; return Number.isInteger(n) ? n : 0; };
const hostileTo = m => (G.rpg?.standing?.[m.faction] || 0) <= -50;
// repairs, crafting and medicine are never refused outright: nobody is stranded by who they annoyed
const essential = m => m.spec === 'medical' || m.spec === 'mechanic' || (m.services || []).some(s => s === 'craft' || s === 'repair' || s === 'upgrade');

// ---------------------------------------------------------------- all or nothing
const KEPT = ['homes', 'locker', 'merch', 'looks', 'granted', 'shop', 'drift', 'econ', 'capitalLockers', 'capitalCrew', 'capitalStores', 'capitalCommand', 'deeds'];
function snapshot() {
  const s = R.rpgState(), { credits, cargo, mods, flags } = G, log = [];
  const copy = v => log.push([v, Array.isArray(v) ? v.slice() : { ...v }]);
  const deep = v => { if (v && typeof v === 'object') { copy(v); Object.values(v).forEach(deep); } };
  copy(s); copy(flags);
  for (const v of [s.inventory, s.bag, s.equipped, s.quick, s.stats, s.standing, cargo, mods, ...KEPT.map(k => flags[k])]) deep(v);
  return () => {
    G.credits = credits; G.cargo = cargo; G.mods = mods; G.flags = flags;
    // by index and key, so every object an open screen holds stays the same object
    for (const [v, was] of log) {
      if (Array.isArray(v)) { v.length = was.length; for (let i = 0; i < was.length; i++) v[i] = was[i]; }
      else { for (const k of Object.keys(v)) if (!Object.hasOwn(was, k)) delete v[k]; Object.assign(v, was); }
    }
  };
}
function tx(run) {
  const undo = snapshot();
  try { const r = run(); if (!r.ok) undo(); return r; }
  catch { undo(); return no('The deal fell through'); }
}

// ---------------------------------------------------------------- boxes
function container(key, fresh) {
  const c = plain(G.flags[key]) ? G.flags[key] : (G.flags[key] = fresh());
  if (!Array.isArray(c.gear)) c.gear = [];
  if (!Array.isArray(c.bag)) c.bag = [];
  return c;
}
export const locker = () => container('locker', () => ({ gear: [], bag: [] }));
export const lockerCap = () => (G.fleet?.[G.ship]?.mods?.utility === 'cargo' ? 32 : 24);
const emptyLocker=()=>({gear:[],bag:[]});
function privateLocker(id,write=false){
  const tables=plain(G.flags.capitalLockers)?G.flags.capitalLockers:null;
  const prior=tables&&Object.hasOwn(tables,id)&&plain(tables[id])?tables[id]:null;
  if(!write)return prior?{gear:list(prior.gear),bag:list(prior.bag)}:emptyLocker();
  const owned=tables||(G.flags.capitalLockers={});
  const box=prior||(owned[id]=emptyLocker());
  if(!Array.isArray(box.gear))box.gear=[];
  if(!Array.isArray(box.bag))box.bag=[];
  return box;
}
// Pure read: opening the pack does not create a record or change save data.
export function capitalLocker(){
  const id=capitalLockerAccess(G);
  return id?{id,name:capitalDefinition(id).name,tier:capitalDefinition(id).tier,capacity:capitalLockerCapacity(id),box:privateLocker(id)}:null;
}
// stored gear from a save has no uid until something looks at it
function box(name,capitalId) {
  if (name === 'locker') return locker();
  if (name === 'capital') return privateLocker(capitalId,true);
  const h = container('homes', () => ({ own: [], gear: [], bag: [], coat: 'rust' }));
  for (const g of h.gear) if (!Number.isInteger(g.uid)) g.uid = R.rpgState().uid++;
  return h;
}
const hasLine = (b, id) => b.bag.some(e => e.id === id);
const full = (name, b, capitalId) => b.gear.length + b.bag.length >= (name === 'stash' ? STASH_CAP : name==='capital'?capitalLockerCapacity(capitalId):lockerCap());
const addLine = (bag, id, n) => { const e = bag.find(q => q.id === id); if (e) e.n += n; else bag.push({ id, n }); };
const inBox = (b, id) => list(b?.bag).reduce((a, e) => a + (e.id === id ? e.n : 0), 0);
function takeLines(bag, id, n) {
  for (let i = bag.length - 1; i >= 0 && n > 0; i--) {
    if (bag[i].id !== id) continue;
    const k = Math.min(n, bag[i].n); bag[i].n -= k; n -= k;
    if (bag[i].n <= 0) bag.splice(i, 1);
  }
}

// ---------------------------------------------------------------- prices
// The existing post ledger belongs to Veyra; other worlds can share a short
// district ID (Kharuun Glass), but not the same liberation or price policy.
// Worldless legacy fixtures retain the Veyra registry default.
export const freed = m => (m.world ?? 'veyra') === 'veyra' && ((G.flags.posts?.[m.place] | 0) & 7) === 7;
// what the Kindling storyline left behind (js/kindling.js writes it): Keelside's pumps, then who speaks for the cells
function arcFactor(m) {
  const k = G.flags.arc?.kin; if (!k) return 1;
  let f = 1;
  if (m.place === 'keelside' && k.at >= 2) f *= k.pick?.cargo === 'burn' ? 1.1 : .92;
  if (k.end === 'council' && ['food', 'medical', 'mechanic'].includes(m.spec)) f *= .92;
  if (k.end === 'command' && m.place === 'patience') f *= .85;
  if (k.end === 'accord' && m.faction === 'traders') f *= .93;
  return f;
}
// People and places outside the four factions add their own terms here: each hook gets the merchant and returns a factor (bonds.js, local-work.js)
export const priceHooks = [];
const localTerms = m => Math.max(.85, Math.min(1.15, priceHooks.reduce((f, h) => f * (h(m) || 1), 1)));
const factor = m => R.priceMul(m.faction) * (freed(m) ? .9 : 1) * arcFactor(m) * localTerms(m)
  * (hostileTo(m) && essential(m) ? 1.25 : 1)
  * (rankIn('traders') >= 3 ? .92 : rankIn('traders') >= 2 ? .95 : 1);
// Read-only display quote: the same factor as the transaction, without recording an observation.
export function marketQuotes(mid, flags = G.flags) {
  const m = merchant(mid);
  if (!m?.goods || !m.who) return null;
  const k = E.MARKETS.find(q => q.who === m.who);
  if (!k) return null;
  const f = factor(m);
  return Object.keys(k.mul).map(id => ({ id, buy: E.buyPrice(flags, m.who, id, f), sell: E.sellPrice(flags, m.who, id, f) }));
}
// Record observed market quotes with exactly the same terms as the counter's
// buy/sell transactions. Observation changes only the existing price memory.
export function observeMarket(mid) {
  const m = merchant(mid);
  if (!m?.goods || !m.who) return false;
  E.see(G.flags, m.who, factor(m));
  return true;
}
const gearAsk = (m, item) => R.buyPrice(item, Math.max(.72, factor(m)));
// hold materials are never asked under 1.15 of value: Grist's counter pays up to the value itself
const ask = (m, d) => Math.ceil(d.value * Math.max(held(d) ? 1.15 : .9, m.mul * factor(m)));
// what a merchant pays for one of a stack item or material; what nobody stocks may fetch more than it is worth
function pays(m, d) {
  if (m.scrapper && held(d)) return Math.floor(d.value * Math.min(1, 2 - factor(m)));
  if (d.kind === 'use') return Math.floor(d.value * .3 * (2 - factor(m))); // supplies go back well under cost, or the bench would mint money
  const deals = m.buys.includes(d.kind) || m.buys.includes(d.sub), sold = stockedSomewhere(d.id);
  const rate = !deals ? .4 : sold ? .55 : .9;
  return Math.floor(Math.min(d.value * rate * (2 - factor(m)), d.value * (sold ? .75 : 1.15)));
}

// ---------------------------------------------------------------- what a merchant remembers
const period = () => { const c = G.flags.econ?.clock; return c > 0 && Number.isFinite(c) ? Math.floor(c / RESTOCK) : 0; };
function peek(m) {
  const r = G.flags.merch?.[m.id], p = period();
  return r && r.p === p ? r : { p, got: {}, paid: 0, back: r?.back || [], seen: r?.seen || 0 };
}
const record = m => ((G.flags.merch ||= {})[m.id] = peek(m));
export function discover(mid) { const m = merchant(mid); if (!m) return false; record(m).seen = 1; return true; }
export const discovered = mid => { const m = merchant(mid); return !!m && (!m.hidden || !!G.flags.merch?.[mid]?.seen); };

const barred = m => (hostileTo(m) && !essential(m) ? `Will not deal with someone the ${m.faction} call an enemy`
  : m.rep && !standing(m.rep) ? `Needs standing ${m.rep[1]} with the ${m.rep[0]}` : '');
export const merchantRefusal = mid => { const m = merchant(mid); return m ? barred(m) : 'No such merchant'; };
function locked(m, c) {
  if (!c) return '';
  if (c.freed && !freed(m)) return 'Once this district is free';
  if (c.story && !(G.story >= c.story)) return 'Not yet';
  if (c.rep && !standing(c.rep)) return `Needs standing ${c.rep[1]} with the ${c.rep[0]}`;
  if (c.bond && !atLeast(c.bond[0], c.bond[1])) return `Kept back for friends of ${c.bond[2]}`;
  if (c.member && rankIn(c.member[0]) < c.member[1]) return `For ${c.member[0]} members of rank ${c.member[1]}`;
  return '';
}
const shopPeriod = () => G.shopPeriod?.() ?? 0;
const waresGot = who => { const s = G.flags.shop?.[who]; return s?.p === shopPeriod() ? s.got : []; };

// ---------------------------------------------------------------- buying
// stock lines, this period's three pieces of gear, then commodities
function shelves(m) {
  const out = [], got = peek(m).got;
  for (const [id, qty, c] of m.stock) {
    const d = R.def(id), flag = c?.flag || d.req?.flag;
    if (flag && !G.flags[flag]) continue; // not spoiled before the player knows of it
    const item = d.kind === 'gear' ? R.ITEMS[id] : d;
    out.push({ key: id, d, item, price: d.kind === 'gear' ? gearAsk(m, item) : ask(m, d), left: Math.max(0, qty - (got[id] || 0)), why: locked(m, c) || (d.kind === 'module' && R.unmet(d.req)) || '' });
  }
  if (m.who) {
    const gone = waresGot(m.who);
    R.wares(m.who, shopPeriod()).forEach((item, i) => out.push({ key: `ware:${i}`, ware: i, d: R.def(item.id), item, price: gearAsk(m, item), left: gone.includes(i) ? 0 : 1, why: '' }));
  }
  if (m.goods) for (const g in E.MARKETS.find(k => k.who === m.who)?.mul) {
    const price = E.buyPrice(G.flags, m.who, g, factor(m)), d = R.def(g);
    if (price != null && d) out.push({ key: g, good: true, d, item: d, price, left: Infinity, why: '' });
  }
  return out;
}
function owns(d) {
  if (d.kind === 'module') return G.mods?.includes(modId(d)) ? 1 : 0;
  if (d.kind === 'cosmetic') return G.flags.looks?.[d.look] ? 1 : 0;
  const s = R.rpgState(), boxes = [G.flags.homes, G.flags.locker];
  if (d.kind === 'gear') return [s.inventory, ...boxes.map(b => list(b?.gear))].reduce((a, l) => a + l.filter(g => g.id === d.id).length, 0);
  return boxes.reduce((a, b) => a + inBox(b, d.id), held(d) ? carried(d.id) : R.itemCount(d.id));
}
const room = d => (d.kind === 'gear' ? R.packRoom() : held(d) ? Math.max(0, R.cargoRoom()) : unique(d) ? 1 : R.itemFits(d.id));
function blocked(e, n) {
  if (e.why) return e.why;
  if (unique(e.d) && owns(e.d)) return 'Already owned';
  if (e.left < n) return e.left ? `Only ${e.left} left` : 'Sold out';
  if (unique(e.d) && n > 1) return 'One is enough';
  if (room(e.d) < n) return held(e.d) ? 'Hold full' : 'Pack full';
  return '';
}
// Bound the quantity selector by the same room, stock and funds as the transaction.
function buyLimit(m, e) {
  const limit = Math.max(0, Math.min(MAXN, e.left, room(e.d), e.d.kind === 'gear' || unique(e.d) ? 1 : Infinity));
  if (!e.good) return Math.min(limit, Math.floor(G.credits / e.price));
  // Market purchases raise the next crate's price; quote on isolated economy tables.
  const preview = { drift: structuredClone(G.flags.drift), econ: structuredClone(G.flags.econ) };
  let n = 0, total = 0;
  for (; n < limit; n++) {
    const cost = E.buyPrice(preview, m.who, e.key, factor(m));
    if (!Number.isFinite(cost) || total + cost > G.credits) break;
    total += cost;
    E.bought(preview, m.who, e.key);
  }
  return n;
}
export function listing(mid) {
  const m = merchant(mid); if (!m) return [];
  const bar = barred(m);
  return shelves(m).map(e => {
    const why = bar || blocked(e, 1) || (G.credits >= e.price ? '' : 'Not enough credits');
    return { key: e.key, id: e.d.id, name: e.item.name, kind: e.d.kind, rarity: e.item.rarity, price: e.price, left: e.left, have: owns(e.d), ok: !why, why, max: why ? 0 : buyLimit(m, e), item: e.item };
  });
}
// puts n of something into the player's hands; false if it does not all fit
function receive(d, item, n) {
  if (d.kind === 'gear') { for (let i = 0; i < n; i++) if (!R.give(item === R.ITEMS[d.id] ? d.id : item)) return false; }
  else if (held(d)) { if (R.cargoRoom() < n) return false; G.cargo[d.id] = carried(d.id) + n; }
  else if (d.kind === 'module') (G.mods ||= []).push(modId(d));
  else if (d.kind === 'cosmetic') (G.flags.looks ||= {})[d.look] = 1;
  else return R.addItem(d.id, n) === n;
  return true;
}
export const buy = (mid, key, n = 1) => tx(() => {
  const m = merchant(mid); if (!m) return no('No such merchant');
  if (!whole(n)) return no('Not a quantity');
  if (barred(m)) return no(barred(m));
  const e = shelves(m).find(q => q.key === key); if (!e) return no('Not sold here');
  const why = blocked(e, n); if (why) return no(why);
  let total = e.price * n;
  if (e.good) {
    total = 0;
    // each crate moves the price of the next
    for (let i = 0; i < n; i++) { total += E.buyPrice(G.flags, m.who, key, factor(m)); E.bought(G.flags, m.who, key); }
  }
  if (!Number.isFinite(total) || !(G.credits >= total)) return no('Not enough credits');
  G.credits -= total;
  if (!receive(e.d, e.item, n)) return no(held(e.d) ? 'Hold full' : 'Pack full');
  if (e.ware != null) {
    const all = (G.flags.shop ||= {}), p = shopPeriod(), s = all[m.who]?.p === p ? all[m.who] : (all[m.who] = { p, got: [] });
    s.got.push(e.ware);
  } else if (!e.good) { const r = record(m); r.got[key] = (r.got[key] || 0) + n; }
  return { ok: true, total, n };
});

// ---------------------------------------------------------------- selling
export function offers(mid) {
  const m = merchant(mid); if (!m) return [];
  const bar = barred(m), s = R.rpgState(), purse = m.purse - peek(m).paid, out = [];
  const add = (ref, id, name, price, have, why = '', limit = purse) => {
    why = bar || why || (!(price > 0) ? 'Worth nothing here' : price > limit ? 'The merchant cannot afford it' : '');
    out.push({ ref, id, name, price, have, ok: !why, why, max: why ? 0 : Math.min(MAXN, have, Math.floor(limit / price)) });
  };
  const worn = Object.values(s.equipped);
  for (const it of s.inventory) add({ gear: it.uid }, it.id, it.name, R.sellPrice(it, factor(m)), 1, worn.includes(it.uid) ? 'Equipped' : '');
  for (const id of new Set(s.bag.map(e => e.id))) {
    const d = R.def(id);
    if (d && d.kind !== 'quest' && !good(id)) add({ item: id }, id, d.name, pays(m, d), R.itemCount(id));
  }
  for (const [id, n] of Object.entries(G.cargo)) {
    const d = R.def(id); if (!d || !held(d) || !(n > 0)) continue;
    if (!good(id)) { add({ cargo: id }, id, d.name, pays(m, d), n); continue; }
    const price = m.goods ? E.sellPrice(G.flags, m.who, id, factor(m)) : null;
    if (price != null) add({ cargo: id }, id, d.name, price, n, '', Infinity);
  }
  return out;
}
const sameRef = (a, b) => !!b && ['gear', 'item', 'cargo'].every(k => a[k] === b[k]);
const dropCargo = (id, n) => { if (!(G.cargo[id] -= n)) delete G.cargo[id]; };
// Authored market relief buys at cost without adding the good to the merchant's stock.
export const settleRelief = (mid, { good: id, n, event, place, stands, thanks }) => tx(() => {
  const refusal = merchantRefusal(mid); if (refusal) return no(refusal);
  if (!good(id) || E.GOODS[id].illegal || !whole(n)) return no('No such relief order');
  const key = 'crisis.' + event;
  if (recorded(key, G.flags)) return no('Already delivered');
  if (!(carried(id) >= n)) return no(`Needs ${n} ${E.GOODS[id].name} in the hold`);
  const total = E.GOODS[id].base * n;
  dropCargo(id, n);
  if (earn(total) !== total || !recordDeed(key, 'relieved', place)) return no('The deal fell through');
  for (const [f, change] of stands) R.addStanding(f, change);
  return { ok: true, total, text: thanks };
});
export const sell = (mid, ref, n = 1) => tx(() => {
  const m = merchant(mid); if (!m) return no('No such merchant');
  if (!whole(n)) return no('Not a quantity');
  const o = offers(mid).find(q => sameRef(q.ref, ref)); if (!o) return no(barred(m) || 'Not wanted here');
  if (!o.ok) return no(o.why);
  if (n > o.have) return no('You do not have that many');
  if (ref.cargo && good(ref.cargo)) {
    let total = 0;
    for (let i = 0; i < n; i++) { total += E.sellPrice(G.flags, m.who, ref.cargo, factor(m)); dropCargo(ref.cargo, 1); E.sold(G.flags, m.who, ref.cargo); }
    if (!Number.isFinite(total)) return no('No price for that');
    G.credits += total; // commodities: the economy's own squeeze is the limit, and there is no buying back at the old price
    return { ok: true, total };
  }
  const total = o.price * n, r = record(m);
  if (!Number.isFinite(total)) return no('No price for that');
  if (total > m.purse - r.paid) return no('The merchant cannot afford it');
  let back;
  if (ref.gear != null) back = { gear: R.remove(ref.gear) };
  else {
    if (ref.item) { if (R.takeItem(ref.item, n) !== n) return no('You do not have that many'); }
    else dropCargo(ref.cargo, n);
    back = { id: o.id };
  }
  G.credits += total; r.paid += total;
  r.back.push({ ...back, price: total, n });
  while (r.back.length > BACK) r.back.shift();
  return { ok: true, total };
});
export function buybacks(mid) {
  const m = merchant(mid); if (!m) return [];
  return peek(m).back.map((b, i) => ({ i, name: b.gear ? b.gear.name : R.def(b.id)?.name, price: b.price, n: b.n }));
}
export const buyback = (mid, i) => tx(() => {
  const m = merchant(mid); if (!m) return no('No such merchant');
  if (barred(m)) return no(barred(m));
  const r = record(m), b = Number.isInteger(i) ? r.back[i] : null; if (!b) return no('Nothing to buy back');
  if (!(G.credits >= b.price)) return no('Not enough credits');
  const d = R.def(b.gear ? b.gear.id : b.id);
  if (!(b.gear ? R.give(b.gear) : receive(d, d, b.n))) return no(d && held(d) ? 'Hold full' : 'Pack full');
  G.credits -= b.price; r.paid = Math.max(0, r.paid - b.price); r.back.splice(i, 1);
  return { ok: true };
});

// ---------------------------------------------------------------- moving and discarding
export const transfer = (from, to, ref, n = 1) => tx(() => {
  if (!BOXES.includes(from) || !BOXES.includes(to) || from === to) return no('Nowhere to move it');
  if (!whole(n)) return no('Not a quantity');
  const privateMove=from==='capital'||to==='capital',capitalId=privateMove?capitalLockerAccess(G):null;
  if(privateMove&&(!capitalId||(from!=='pack'&&to!=='pack')))return no('Board your active capital vessel to move items between its locker and your pack');
  const s = R.rpgState(), src = from === 'pack' ? null : box(from,capitalId), dst = to === 'pack' ? null : box(to,capitalId);
  if (ref?.gear != null) {
    const it = (src ? src.gear : s.inventory).find(g => g.uid === ref.gear);
    if (!it || n !== 1) return no('Not there');
    if (!src && Object.values(s.equipped).includes(it.uid)) return no('Take it off first');
    if (!dst) { if (!R.give(it)) return no('Pack full'); }
    else { if (full(to, dst, capitalId)) return no(`The ${to} is full`); dst.gear.push(it); }
    if (src) src.gear.splice(src.gear.indexOf(it), 1); else R.remove(it.uid);
    return { ok: true };
  }
  const d = R.def(ref?.item); if (!d || !(B.PACKED.includes(d.kind) || held(d))) return no('Cannot be moved');
  if (dst && d.kind === 'quest') return no('Quest items stay with you');
  if (dst && held(d)) return no('Materials and goods ride in the hold');
  if(to==='capital'&&inBox(dst,d.id)+n>CAPITAL_LOCKER_MAX_COUNT)return no('That capital locker stack is full');
  if (n > (src ? inBox(src, d.id) : R.itemCount(d.id))) return no('You do not have that many');
  if (!dst) { if (!receive(d, d, n)) return no(held(d) ? 'Hold full' : 'Pack full'); }
  else { if (!hasLine(dst, d.id) && full(to, dst, capitalId)) return no(`The ${to} is full`); addLine(dst.bag, d.id, n); }
  if (src) takeLines(src.bag, d.id, n); else R.takeItem(d.id, n);
  return { ok: true };
});
// gone for good, for nothing
export const discard = (ref, n = 1) => tx(() => {
  if (!whole(n)) return no('Not a quantity');
  const s = R.rpgState();
  if (ref?.gear != null) {
    if (n !== 1 || !s.inventory.some(g => g.uid === ref.gear)) return no('Not there');
    if (Object.values(s.equipped).includes(ref.gear)) return no('Take it off first');
    R.remove(ref.gear);
  } else if (ref?.item) {
    if (R.def(ref.item)?.kind === 'quest') return no('Quest items stay with you');
    if (R.itemCount(ref.item) < n) return no('You do not have that many');
    R.takeItem(ref.item, n);
  } else {
    if (!ref?.cargo || !(carried(ref.cargo) >= n)) return no('You do not have that many');
    dropCargo(ref.cargo, n);
  }
  return { ok: true };
});
export const split = id => tx(() => {
  const s = R.rpgState(), big = s.bag.filter(e => e.id === id).sort((a, b) => b.n - a.n)[0];
  if (!big || big.n < 2) return no('Nothing to split');
  if (R.packRoom() < 1) return no('Pack full');
  const half = Math.floor(big.n / 2);
  big.n -= half; s.bag.push({ id, n: half });
  return { ok: true };
});

// ---------------------------------------------------------------- credits and rewards
export function earn(n, why) {
  const k = Math.floor(n);
  if (!Number.isFinite(n) || !(k >= 1) || !Number.isFinite(G.credits + k)) return 0;
  G.credits += k;
  if (why) { const s = R.rpgState(); s.stats[`cr.${why}`] = (s.stats[`cr.${why}`] || 0) + k; }
  return k;
}
export function spend(n) {
  if (!Number.isFinite(n) || n < 0 || !(G.credits >= n)) return false;
  G.credits -= n; return true;
}
// Rewards are never lost: what does not fit in the pack or the hold waits in the locker, over its limit if need be
export function grant(reward, onceKey) {
  const got = [];
  const r = tx(() => {
    if (onceKey && G.flags.granted && Object.hasOwn(G.flags.granted, onceKey)) return no('Already received');
    const { credits = 0, items = [], look } = reward || {};
    if (!Number.isFinite(credits) || credits < 0 || !Array.isArray(items)) return no('No such reward');
    const all = [...items];
    if (look) all.push([String(look).startsWith('look_') ? look : `look_${look}`, 1]);
    for (const [id, n = 1] of all) {
      const d = R.def(id); if (!d || !whole(n)) return no('No such reward');
      if (unique(d)) { if (!owns(d)) receive(d, d, 1); else continue; }
      else if (d.kind === 'quest') { if (!R.itemCount(id)) R.addItem(id, 1); else continue; }
      else if (d.kind === 'gear') {
        for (let i = 0; i < n; i++) if (!R.give(id)) locker().gear.push({ ...R.cleanGear(R.ITEMS[id]), uid: R.rpgState().uid++ });
      } else {
        const fit = Math.min(n, room(d));
        if (fit) receive(d, d, fit);
        if (n > fit) addLine(locker().bag, id, n - fit);
      }
      got.push(d.name);
    }
    earn(credits);
    if (onceKey) (G.flags.granted ||= {})[onceKey] = 1;
    return { ok: true };
  });
  return { ...r, got: r.ok ? got : [] };
}

// ---------------------------------------------------------------- loading
// The locker and merchant records from a save, checked in place. Call after rpgLoad
export function clean(flags) {
  if (!plain(flags)) return flags;
  const s = R.rpgState();
  // a stored piece keeps its uid unless another already has it, so loading changes nothing
  const used = new Set(s.inventory.map(i => i.uid)), own = u => (Number.isInteger(u) && u > 0 && u < s.uid && !used.has(u) ? u : s.uid++);
  const gear = it => { try { const g = R.cleanGear(it); if (!g) return g; const uid = own(it.uid); used.add(uid); return { ...g, uid }; } catch { return null; } };
  const item = id => (typeof id === 'string' ? R.def(id) : null);
  const stack = d => !!d && (B.PACKED.includes(d.kind) || held(d));
  const int = v => (Number.isInteger(v) && v >= 0 ? v : 0);
  if (flags.locker !== undefined) {
    if (!plain(flags.locker)) delete flags.locker;
    else {
      const bag = [];
      for (const e of list(flags.locker.bag)) if (plain(e) && stack(item(e.id)) && Number.isFinite(e.n) && e.n >= 1) addLine(bag, e.id, Math.floor(e.n));
      flags.locker.gear = list(flags.locker.gear).map(gear).filter(Boolean); flags.locker.bag = bag;
    }
  }
  if (flags.merch !== undefined) {
    if (!plain(flags.merch)) delete flags.merch;
    else for (const [id, r] of Object.entries(flags.merch)) {
      if (!merchant(id) || !plain(r)) { delete flags.merch[id]; continue; }
      const back = list(r.back).map(b => {
        if (!plain(b) || !Number.isInteger(b.price) || b.price < 0) return null;
        if (b.gear) { const g = gear(b.gear); return g && { gear: g, price: b.price, n: 1 }; }
        const d = item(b.id);
        return stack(d) && d.kind !== 'quest' && !good(b.id) && whole(b.n) ? { id: b.id, price: b.price, n: b.n } : null;
      }).filter(Boolean).slice(-BACK);
      const got = Object.fromEntries(Object.entries(plain(r.got) ? r.got : {}).filter(([, v]) => int(v) > 0));
      flags.merch[id] = { p: int(r.p), got, paid: int(r.paid), back, seen: r.seen ? 1 : 0 };
    }
  }
  if(Object.hasOwn(flags,'capitalLockers')){
    const rows=cleanCapitalLockers(flags.capitalLockers,flags.capitalFleet);
    for(const [id,row] of Object.entries(rows)){
      const cap=capitalLockerCapacity(id), storedGear=list(row.gear).map(gear).filter(Boolean).slice(0,cap),bag=[];
      for(const e of list(row.bag)){
        const d=plain(e)&&item(e.id);
        if(!d||!B.PACKED.includes(d.kind)||d.kind==='quest'||!Number.isFinite(e.n)||e.n<1)continue;
        const count=Math.min(CAPITAL_LOCKER_MAX_COUNT,Math.floor(e.n)),prior=bag.find(q=>q.id===e.id);
        if(prior)prior.n=Math.min(CAPITAL_LOCKER_MAX_COUNT,prior.n+count);
        else if(storedGear.length+bag.length<cap)bag.push({id:e.id,n:count});
      }
      rows[id]={gear:storedGear,bag};
    }
    if(Object.keys(rows).length)flags.capitalLockers=rows;else delete flags.capitalLockers;
  }
  return flags;
}
