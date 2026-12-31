// Items beyond gear: one definition table, and stacks kept in the pack. Logic only; state is G.rpg (bag beside the gear stash).
import { G, clamp } from './core.js';
import { CONSUMABLES, PARTS, VALUABLES, GOODS_ADDED, OUTFITS } from './catalog.js';
import { MODS, SLOTS as FIT, YARDS, modRarity } from './fleet.js';

// Pack slots, shared by every gear piece and every stack
export const CAP = 48;
export const KINDS = { gear: 'Gear', use: 'Consumable', part: 'Component', valuable: 'Valuable', quest: 'Quest item', material: 'Material', trade: 'Trade good', module: 'Ship fitting', cosmetic: 'Outfit' };
// kinds kept in the ship's hold (G.cargo) rather than the pack
export const HELD = ['material', 'trade'];
// kinds that sit in the pack as stacks; gear is kept piece by piece, fittings in G.mods and outfits in G.flags.looks
export const PACKED = ['use', 'part', 'valuable', 'quest'];
export const MAXBUFFS = 3;

const ok = msg => ({ ok: true, msg }), no = why => ({ ok: false, why });
const ship = () => (G.mode !== 'foot' && G.veh) || (G.vehicles || []).find(v => v.owned) || null;
const heal = n => () => {
  const P = G.player; if (!P?.alive) return no('Not now');
  const max = P.maxHp || 100; if (P.hp >= max) return no('Health is full');
  const was = P.hp; P.hp = Math.min(max, P.hp + n); return ok(`+${Math.round(P.hp - was)} health`);
};
const USE = {
  medkit: heal(45),
  stim: heal(1e4),
  focus_tonic() {
    const P = G.player; if (!G.flags?.hush) return no('The Hush has not found you yet');
    if (!P || P.focus >= P.focusMax) return no('Focus is full');
    P.focus = Math.min(P.focusMax, P.focus + 40); return ok('+40 focus');
  },
  shield_cell() {
    const P = G.player;
    if (G.mode !== 'foot') { const v = ship(); if (!v || !(v.shieldMax > 0)) return no('This craft has no shield'); if (v.shield >= v.shieldMax) return no('Shield is full'); v.shield = v.shieldMax; return ok('Shield restored'); }
    if (!P?.alive) return no('Not now'); if (P.ward >= 50) return no('Already shielded');
    P.ward = P.wardMax = 50; return ok('A shell soaks the next 50 damage');
  },
  repair_kit() {
    const v = ship(); if (!v) return no('No ship to patch'); if (v.hull >= v.hullMax) return no('Hull is sound');
    const was = v.hull; v.hull = Math.min(v.hullMax, v.hull + v.hullMax * .4); return ok(`+${Math.round(v.hull - was)} hull`);
  },
  cool_gel() { const P = G.player; if (!P || !(P.energy > 0)) return no('Gun is cool'); P.energy = 0; P.hot = false; return ok('Gun heat cleared'); },
  pulse_cell() { const P = G.player; if (!P || P.charges >= (P.chargeMax ?? 3)) return no('Pulse charges are full'); P.charges++; return ok('+1 pulse charge (G to throw)'); },
};

// Why a piece cannot be equipped or used yet, or ''
export function unmet(req) {
  if (!req) return '';
  const s = G.rpg;
  if (req.level && (s?.level || 1) < req.level) return `Needs level ${req.level}`;
  if (req.flag && !G.flags?.[req.flag]) return req.flag === 'blade' ? 'Needs a stillblade' : req.flag === 'hush' ? 'The Hush has not found you yet' : 'Not yet';
  if (req.faction && (s?.standing[req.faction[0]] || 0) < req.faction[1]) return `Needs standing ${req.faction[1]} with the ${req.faction[0]}`;
  return '';
}
// what a remedy, dish or gadget does: each entry of fx is tried, and the item is spent if any of them did something
const EFFECT = {
  heal(n) { const P = G.player, max = P?.maxHp || 100; if (!P?.alive || P.hp >= max) return no('Health is full'); const was = P.hp; P.hp = Math.min(max, P.hp + n); return ok(`+${Math.round(P.hp - was)} health`); },
  focus(n) { const P = G.player; if (!G.flags?.hush) return no('The Hush has not found you yet'); if (!P || P.focus >= P.focusMax) return no('Focus is full'); P.focus = Math.min(P.focusMax, P.focus + n); return ok(`+${n} focus`); },
  cool() { const P = G.player; if (!P || !(P.energy > 0)) return no('Gun is cool'); P.energy = 0; P.hot = false; return ok('Gun heat cleared'); },
  heat(n) { if (!(G.heat > 0)) return no('Nobody is looking for you'); return G.api?.lowerHeat?.(n) ? ok('The heat eases') : no('Not in the middle of this'); },
  hull(n) { const v = ship(); if (!v) return no('No ship to patch'); if (v.hull >= v.hullMax) return no('Hull is sound'); const was = v.hull; v.hull = Math.min(v.hullMax, v.hull + v.hullMax * n); return ok(`+${Math.round(v.hull - was)} hull`); },
  boost() { const v = ship(); if (!v) return no('No ship'); if (!(v.boost < 1)) return no('Boost is full'); v.boost = 1; v.bl = 0; return ok('Boost refilled'); },
  missiles(n) { const v = ship(), max = v?.fit?.rack || 0; if (!v || !max) return no('No missile rack'); if (v.missiles >= max) return no('The rack is full'); const was = v.missiles; v.missiles = Math.min(max, was + n); return ok(`+${v.missiles - was} missiles`); },
  buff(b, d) {
    const s = G.rpg; if (!s) return no('Not now');
    const list = (s.buffs || []).filter(q => q.id !== d.id); list.push({ id: d.id, t: b.secs }); s.buffs = list.slice(-MAXBUFFS); return ok(`lasts ${b.secs} seconds`);
  },
};
const apply = d => () => {
  if (d.req && unmet(d.req)) return no(unmet(d.req));
  const did = Object.entries(d.fx).map(([k, v]) => EFFECT[k](v, d)), good = did.filter(r => r.ok);
  return good.length ? ok(good.map(r => r.msg).join(', ')) : did[0];
};
// id, kind, rarity 0-4, stack size, value in credits, name, description; usables get use() -> {ok, msg} or {ok:false, why}
const D = (id, kind, rarity, stack, value, name, desc, sub, ...tags) => ({ id, kind, sub, rarity, stack, value, name, desc, tags, ...(USE[id] && { use: USE[id] }) });
export const DEFS = Object.fromEntries([
  D('medkit', 'use', 0, 5, 60, 'Field medkit', 'Gauze, sealant and a stern note about rest. Restores 45 health.', 'medical', 'medical', 'general'),
  D('stim', 'use', 1, 5, 160, 'Rush stim', 'Restores all health. You feel wonderful, and later you feel the bill.', 'medical', 'medical', 'underground'),
  D('focus_tonic', 'use', 1, 5, 120, 'Hollow tonic', 'Bitter tea steeped in the quiet. Restores 40 focus.', 'medical', 'medical', 'blade'),
  D('shield_cell', 'use', 1, 4, 140, 'Shield cell', 'On foot, a shell that soaks 50 damage. At the helm, shields back to full.', 'utility', 'mechanic', 'general'),
  D('repair_kit', 'use', 0, 4, 110, 'Hull patch kit', 'Foam, clamps and optimism. Restores 40% of the hull of your ship.', 'utility', 'mechanic', 'general'),
  D('cool_gel', 'use', 0, 6, 35, 'Coolant gel', 'Smear it on the barrel. Clears all gun heat.', 'utility', 'outfitter', 'general'),
  D('pulse_cell', 'use', 0, 6, 70, 'Pulse cell', 'A spare round for the pulse launcher. Adds one charge to throw.', 'utility', 'outfitter'),

  D('chit', 'valuable', 0, 10, 80, 'Sealed credit chit', 'Somebody else\'s savings. Any trader will break the seal for you.', 'trinket', 'salvage'),
  D('filament', 'valuable', 1, 10, 180, 'Gilt filament', 'Wire spooled out of a Glass Quarter sign. Jewellers ask no questions.', 'salvage', 'salvage', 'artifact'),
  D('signet', 'valuable', 1, 10, 240, 'Officer\'s signet', 'Violet enamel, and a number where a name should be.', 'collectible', 'artifact', 'underground'),
  D('chime', 'valuable', 2, 5, 650, 'Listener chime', 'A shard that rings when you are quiet near it.', 'artifact', 'artifact'),

  D('reed_whistle', 'quest', 2, 1, 0, 'Reed whistle', 'A keepsake from the Hollow, held as evidence at the Sovereign Court. For Tollo.', 'quest'),
  D('counting_cord', 'quest', 2, 1, 0, 'Counting cord', 'A child\'s cord of knots, taken at the Anchorage. For Tollo.', 'quest'),
  D('beacon_lamp', 'quest', 2, 1, 0, 'Buoy lamp', 'A guide lamp for the dark buoy over the city. Hold it by the frame.', 'quest'),
  D('lamp_key', 'quest', 2, 1, 0, 'Lamp key', 'A Listener lamp key off Old Sorrow. For Tollo.', 'quest'),

  // the hold; names match the market and the bench
  D('scrap', 'material', 0, 99, 35, 'Scrap', 'Bent, sorted, worth more than it looks. Grist buys it.', 'material', 'salvage'),
  D('ore', 'material', 0, 99, 30, 'Belt ore', 'Rock with ambitions, from the Karrow Belt.', 'material', 'salvage', 'commodity'),
  D('plating', 'material', 1, 99, 90, 'Hull plating', 'Pressed sheet, for coats, ships and second chances.', 'material', 'workshop'),
  D('coolant', 'material', 1, 99, 48, 'Coolant', 'Cold blue gel in a sealed can. Traders want it too.', 'material', 'workshop', 'commodity'),
  D('lumen', 'material', 2, 99, 90, 'Lumen glass', 'Glass that keeps a little light. Keystones are cut from it.', 'material', 'blade'),
  D('saltroot', 'trade', 0, 99, 22, 'Saltroot', 'Crates of the stuff. Cheap in Halden, dear in orbit.', 'commodity', 'commodity'),
  D('quiet', 'trade', 2, 99, 210, 'Quiet glass', 'Listener shards. They hum when nobody speaks. Customs dislike them.', 'commodity', 'commodity', 'underground'),
  D('medgel', 'trade', 1, 99, 140, 'Medgel', 'Hospital stock, bought and sold by the crate.', 'commodity', 'commodity', 'medical'),
  ...[...CONSUMABLES, ...PARTS, ...VALUABLES].map(d => (d.kind === 'use' ? { ...d, use: apply(d) } : d)),
  ...GOODS_ADDED.map(g => ({ id: g.id, kind: 'trade', sub: 'commodity', rarity: g.rarity, stack: 99, value: g.value, name: g.name, desc: g.desc, tags: ['commodity'] })),
  // a fitting takes its fleet.js id, except slab plating: 'plating' is the material (mod names the fleet id)
  ...Object.entries(MODS).filter(([, m]) => m.price > 0).map(([mod, m]) => ({ id: mod === 'plating' ? 'mod_plating' : mod, mod, kind: 'module', sub: FIT[m.slot], rarity: modRarity(m), stack: 1, ...(m.req && { req: m.req }), ...(m.maker && { manufacturer: YARDS[m.maker] }), value: m.price, name: m.name, desc: m.desc, ...(m.earned ? { earned: m.earned, tags: [] } : { tags: ['mechanic'] }) })),
  ...OUTFITS.filter(o => o.id !== 'rust').map(o => ({ id: 'look_' + o.id, look: o.id, kind: 'cosmetic', sub: 'outfit', rarity: o.rarity, stack: 1, value: o.value, name: o.name, desc: o.desc, tags: o.buy ? ['boutique'] : [] })),
].map(d => [d.id, d]));
export const def = id => (Object.hasOwn(DEFS, id) ? DEFS[id] : null);
// gear is added to the table by rpg.js, so this one table names every item in the game
export const register = d => (DEFS[d.id] = d);

// ---------------------------------------------------------------- stacks: s = {inventory:[gear], bag:[{id,n}]}
// quest items ride along outside the slots, so a full pack never loses one
const slotted = e => DEFS[e.id]?.kind !== 'quest';
export const used = s => s.inventory.length + s.bag.filter(slotted).length;
export const room = s => Math.max(0, CAP - used(s));
export const count = (s, id) => s.bag.reduce((a, e) => a + (e.id === id ? e.n : 0), 0);
// how many of id would fit now
export function fits(s, id) {
  const d = def(id); if (!d || !PACKED.includes(d.kind)) return 0;
  if (d.kind === 'quest') return count(s, id) ? 0 : 1;
  return s.bag.reduce((a, e) => a + (e.id === id ? Math.max(0, d.stack - e.n) : 0), 0) + room(s) * d.stack;
}
// Tops up stacks first, then opens new ones; returns how many went in
export function addTo(s, id, n = 1) {
  const d = def(id); n = Math.min(Math.max(0, n | 0), fits(s, id)); if (!d || !n) return 0;
  let left = n;
  for (const e of s.bag) if (e.id === id && e.n < d.stack && left) { const k = Math.min(left, d.stack - e.n); e.n += k; left -= k; }
  while (left > 0) { const k = Math.min(left, d.stack); s.bag.push({ id, n: k }); left -= k; }
  return n;
}
// Takes from the smallest stacks first; returns how many came out
export function takeFrom(s, id, n = 1) {
  let left = Math.min(Math.max(0, n | 0), count(s, id)); const got = left;
  const order = s.bag.map((e, i) => [e, i]).filter(([e]) => e.id === id).sort((a, b) => a[0].n - b[0].n);
  for (const [e] of order) { if (!left) break; const k = Math.min(left, e.n); e.n -= k; left -= k; }
  s.bag = s.bag.filter(e => e.n > 0);
  return got;
}
export function useFrom(s, id) {
  const d = def(id); if (!d?.use) return no('Cannot be used');
  if (!count(s, id)) return no(`No ${d.name.toLowerCase()} left`);
  const r = d.use(); if (r.ok) takeFrom(s, id, 1); return r;
}
// quest items stay; returns how many were dropped
export function dropFrom(s, id, n = 1) { const d = def(id); return !d || d.kind === 'quest' ? 0 : takeFrom(s, id, n); }
const ORDER = Object.keys(KINDS);
// Merges part stacks and orders by kind, then rarity (best first), then name
export function sortBag(s) {
  const tally = {};
  for (const e of s.bag) tally[e.id] = (tally[e.id] || 0) + e.n;
  s.bag = [];
  const ids = Object.keys(tally).sort((a, b) => { const p = DEFS[a], q = DEFS[b]; return ORDER.indexOf(p.kind) - ORDER.indexOf(q.kind) || q.rarity - p.rarity || p.name.localeCompare(q.name); });
  for (const id of ids) { let n = tally[id]; while (n > 0) { const k = Math.min(n, DEFS[id].stack); s.bag.push({ id, n: k }); n -= k; } }
  s.inventory.sort((a, b) => a.slot.localeCompare(b.slot) || b.rarity - a.rarity || a.name.localeCompare(b.name));
  return s;
}
// mul is a vendor's priceMul; valuables sell near full value, supplies at well under what they cost
export const itemBuyPrice = (id, mul = 1) => Math.ceil((def(id)?.value || 0) * mul);
export const itemSellPrice = (id, mul = 1) => { const d = def(id); return !d || d.kind === 'quest' ? 0 : Math.floor(d.value * (d.kind === 'valuable' ? .9 : .4) * (2 - mul)); };

// From a save: known ids only, stacks within their size, no more stacks than the slots left after gear
export function loadBag(raw, gear) {
  const out = [], s = { inventory: { length: gear }, bag: out };
  for (const e of Array.isArray(raw) ? raw : []) {
    const d = e && typeof e.id === 'string' ? def(e.id) : null;
    if (!d || !PACKED.includes(d.kind) || !Number.isFinite(e.n)) continue;
    addTo(s, d.id, clamp(Math.floor(e.n), 0, d.stack));
  }
  return out;
}
