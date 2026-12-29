// What a relationship is worth. relations.js records what people think of the player; this file gives that something to do:
// gifts chosen from the real pack, a standing benefit from friends, fair prices and kept-back stock at their counters, and
// favors that take time to ask for again. Logic only (tests/bonds.mjs); the screen is contacts.js.
// State: relations in G.flags.rel (each different gift counts once, so the ledger there is the cap), favor times in G.flags.bonds.
import { G } from './core.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import { grant, priceHooks, spend } from './commerce.js';
import { merchant } from './merchants.js';

export const GIFT_CAP = 34;        // gifts alone make a friend, never a confidant
export const FAVOR_WAIT = 1500;    // seconds of play
const RANK = { ally: 1, friend: 2, confidant: 3 };
export const rankWith = id => RANK[Rel.stage(id)] || 0;

// likes: item ids, kinds of supply (food, drink, medical...), slots or tags. perk: doubled for a confidant.
// shops: counters that know them. kept: [merchant, item, how many], sold only to friends. favor: what they can do for you.
const B = (id, name, world, likes, dislikes, perk, shops, more) => ({ id, name, world, likes, dislikes, perk, shops, ...more });
export const BONDS = [
  B('tamsin', 'Tamsin', 'Veyra', ['night_coffee', 'medical', 'collar_badge'], ['vacuum_gin'], { shipRegen: .05 }, ['quartermaster', 's_rows_tally'], {
    kept: ['odessa', 'yard_patch', 1], favor: { name: 'Ask for a cell drop', gives: { items: [['medkit', 2], ['stim', 1]] }, line: 'It will be behind the third crate. Nobody will have put it there.' },
    thanks: ['You carried that across the city for me? Sit down.', 'Useful. I am told I should also say thank you, so: thank you.'], cool: 'I will find someone who wants it.' }),
  B('deke', 'Deke', 'Veyra', ['drink', 'mechanic', 'spent_core'], ['collectible'], { shipHull: .04 }, ['odessa', 's_rows_rivet'], {
    kept: ['s_rows_rivet', 'missile_pod', 1], favor: { name: 'Ask Deke to look at your ship', gives: { repair: true }, line: 'Done. Whoever flew it before you should be ashamed. That was you? Then you.' },
    thanks: ['Ha! For me? I am going to be insufferable about this.', 'You remembered. Nobody remembers.'], cool: 'Is this a joke? I like jokes. I do not like this one.' }),
  B('moth', 'Moth', 'Veyra', ['artifact', 'collectible', 'choir_sheet'], ['food'], { lootMul: .05 }, ['moth', 's_sump', 's_drain_lamp'], {
    kept: ['moth', 'clean_papers', 1], favor: { name: 'Ask Moth to lose a file', gives: { heat: 2 }, line: 'What file? Precisely.' },
    thanks: ['Oh, that is a real one. I shall pretend I could not tell at once.', 'You have an eye. Do not sell it.'], cool: 'I deal in things people cannot replace. You have brought me lunch.' }),
  B('sprat', 'Sprat', 'Veyra', ['glass_candy', 'circuit', 'food'], ['medical'], { packTime: .06 }, ['sprat', 's_halden'], {
    kept: ['sprat', 'boost_charge', 2], favor: { name: 'Ask what fell off a barge', gives: { items: [['circuit', 2], ['weave_fibre', 2]] }, line: 'It fell. I was under it. That is the whole story.' },
    thanks: ['Is it mine? Mine to keep? You are not going to ask for it back?', 'Best day. Better than the eel day.'], cool: 'Smells like a clinic.' }),
  B('hadda', 'Warden Hadda', 'Kharuun', ['drink', 'dock_resin', 'botanicals'], ['collectible'], { hpMax: 3 }, ['nim', 'sera'], {
    kept: ['nim', 'coag_spray', 3], favor: { name: 'Ask Hadda for the road ration', gives: { items: [['culvert_tea', 2], ['saltroot_stew', 1]] }, line: 'Drink before you are thirsty. If you are thirsty you are late.' },
    thanks: ['Something wet, from a wet place. You have no idea.', 'The well thanks you. I am allowed to speak for it.'], cool: 'Pretty. It will not hold water.' }),
  B('glass_clerk', 'Salvage clerk Lio Venn', 'Kharuun', ['salvage', 'circuit', 'utility'], ['food'], { holdCap: 2 }, ['glass_supply'], {
    favor: { name: 'Ask Lio for sorted parts', gives: { items: [['circuit', 2], ['dock_resin', 1]] }, line: 'Condition noted, owner noted, released to you. Sign here.' },
    thanks: ['Entered under gifts. That page was blank until today.', 'It even has its original marks.'], cool: 'I cannot shelve that.' }),
  B('redscar_witness', 'Route witness Ressa Darr', 'Kharuun', ['repair_kit', 'food', 'night_coffee'], ['collectible'], { dashCooldown: -.02 }, ['redscar_supply', 'reach_market'], {
    favor: { name: 'Ask Ressa for a road kit', gives: { items: [['repair_kit', 1], ['cool_gel', 1]] }, line: 'I keep two. One is for whoever comes round the bend.' },
    thanks: ['I will date it and drink it.', 'The canyon is quieter with something hot.'], cool: 'I would only lose it in the wash.' }),
  B('elyndra-sere', 'Keeper Sere Iral', 'Elyndra', ['botanicals', 'quiet_salts', 'sky_chart', 'artifact'], ['weapon'], { focusRegen: .2 }, ['crownwater-stores', 'skyroot-highlands-stores'], {
    kept: ['crownwater-stores', 'knit_gel', 2], favor: { name: 'Ask Sere for reading-hall tea', gives: { items: [['bitterleaf', 2], ['quiet_salts', 1]] }, line: 'It does not make you wiser. It makes you quieter, which people mistake for it.' },
    thanks: ['May I draw it before I thank you? I should like to see it first.', 'I will write down that it was given, and by whom, and nothing about why.'], cool: 'I am sure someone will find a use for it. I would like to know what.' }),
  B('elyndra-tessa', 'Broker Tessa Rill', 'Elyndra', ['salvage', 'liner_brass', 'drink'], ['botanicals'], { lootMul: .03 }, ['shattered-coast-stores'], {
    favor: { name: 'Ask Tessa for reef salvage', gives: { items: [['liner_brass', 1], ['weave_fibre', 2]] }, line: 'Licensed, weighed and slightly damp.' },
    thanks: ['Now that is a fitting with a past.', 'You are wasted on dry land.'], cool: 'We have leaves. We have so many leaves.' }),
  B('chandra-mara', 'Clerk Mara Vei', 'Chandra', ['night_coffee', 'food', 'choir_sheet'], ['clean_papers', 'vacuum_gin'], { hpRegen: .4 }, ['chandra-ceramics'], {
    kept: ['chandra-ceramics', 'nerve_patch', 2], favor: { name: 'Ask Mara for the clerks\' supper', gives: { items: [['compass_pie', 1], ['steam_bun', 2]] }, line: 'It was ordered for a meeting that agreed early. It has never happened before.' },
    thanks: ['I have to declare this. I am going to enjoy declaring this.', 'The night docket thanks you.'], cool: 'I cannot be seen holding that. Honestly, nor can you.' }),
  B('chandra-essa', 'Keeper Essa Fenn', 'Chandra', ['botanicals', 'sunfruit', 'glass_orchid'], ['spent_core'], { hpMax: 3 }, ['chandra-garden-store'], {
    favor: { name: 'Ask Essa for a garden box', gives: { items: [['sunfruit', 1], ['botanicals', 2]] }, line: 'The pears are wrong this year. Everything else is right.' },
    thanks: ['It will go by the south bed, where it can see the lake.', 'From another world. It will sulk, and then it will flower.'], cool: 'Not near the water, please.' }),
  B('habes-dara', 'Dara Vos', 'Habes', ['food', 'drink', 'choir_sheet'], ['rank_cord'], { shipShield: .03 }, ['habes-quay-stores', 'habes-quiet-isle-salon'], {
    favor: { name: 'Ask Dara for the lodge basket', gives: { items: [['sunfruit', 1], ['compass_pie', 1]] }, line: 'Everyone puts one thing in. You are allowed to take two.' },
    thanks: ['I will put it on the long table, where people can argue over it.', 'No one at the palace has ever brought me lunch.'], cool: 'Give it to the palace. They collect that sort of thing.' }),
  B('habes-mirren', 'Regent Mirren Ashvale', 'Habes', ['artifact', 'apparel', 'glass_orchid'], ['salvage'], { focusMax: 3 }, ['habes-glassmere-stores'], {
    favor: { name: 'Ask for the Regent\'s seal', gives: { credits: 220 }, line: 'For expenses. I shall not ask which.' },
    thanks: ['A gift without a petition attached. I had to look twice.', 'It will be catalogued. I will also keep it on my own desk.'], cool: 'How practical.' }),
];
for (const b of BONDS) Rel.registerContact(b.id, b.name, b.world); // people their own campaign already registers are left as they are
export const bondOf = id => BONDS.find(b => b.id === id) || null;

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const box = () => { const f = G.flags; if (!plain(f.bonds)) f.bonds = {}; for (const k of ['gifts', 'favor']) if (!plain(f.bonds[k])) f.bonds[k] = {}; return f.bonds; }; // a damaged save starts afresh
// ---------------------------------------------------------------- gifts
const describe = d => [d.id, d.kind, d.sub, d.slot, ...(d.tags || [])];
export function taste(id, item) {
  const b = bondOf(id), d = item && (typeof item === 'string' ? R.def(item) || R.ITEMS[item] : item); if (!b || !d) return 0;
  const words = describe(d).filter(Boolean), away = d.origin && d.origin !== b.world.toLowerCase(); // something from another world is worth a little more
  if (b.dislikes.some(w => words.includes(w))) return -2;
  return (b.likes.some(w => words.includes(w)) ? 5 + Math.min(4, d.rarity || 0) : 1) + (away ? 1 : 0);
}
export const giftsGiven = id => { let n = 0; for (const k of Object.keys(G.flags.rel?.[id]?.seen || {})) if (k.startsWith('gift:')) n++; return n; };
const giftTotal = id => { const n = G.flags.bonds?.gifts?.[id]; return Number.isFinite(n) ? Math.max(0, n) : 0; };
const giftable = d => d && !d.earned && d.kind !== 'quest' && d.kind !== 'trade' && !d.unique;
// everything in the pack that could be given, what they would think of it, and whether they have had one before
export function giftList(id) {
  if (!bondOf(id)) return [];
  const s = R.rpgState(), worn = Object.values(s.equipped), out = new Map();
  for (const e of s.bag) { const d = R.def(e.id); if (giftable(d) && !out.has(e.id)) out.set(e.id, { ref: { item: e.id }, id: e.id, name: d.name, have: R.itemCount(e.id) }); }
  for (const it of s.inventory) if (!worn.includes(it.uid) && giftable(R.def(it.id) || it) && !out.has(it.id)) out.set(it.id, { ref: { gear: it.uid }, id: it.id, name: it.name, have: 1 });
  return [...out.values()].map(e => ({ ...e, taste: taste(id, e.id), had: Rel.seen(id, 'gift:' + e.id) })).sort((a, b) => a.had - b.had || b.taste - a.taste || a.name.localeCompare(b.name));
}
// handed over on their own world, sent by courier from any other
export const COURIER = 40;
export const courier = id => { const w = bondOf(id)?.world.toLowerCase(), z = String(G.zone || ''), here = ['kharuun', 'elyndra', 'chandra', 'habes'].find(n => z.startsWith(n)) || 'veyra'; return !w || w === here ? 0 : COURIER; };
export function give(id, ref) {
  const b = bondOf(id), e = giftList(id).find(g => ref?.item ? g.ref.item === ref.item : ref?.gear != null && g.ref.gear === ref.gear);
  if (!b || !e) return { ok: false, why: 'You do not have that' };
  if (e.had) return { ok: false, why: 'They have had one of those from you' };
  const room = GIFT_CAP - giftTotal(id), n = e.taste > 0 ? Math.min(e.taste, room) : e.taste;
  if (e.taste > 0 && room <= 0) return { ok: false, why: 'They want your company now, not another parcel' };
  const fee = courier(id); if (G.credits < fee) return { ok: false, why: `The courier wants ${fee} cr` };
  if (e.ref.item ? R.takeItem(e.id, 1) !== 1 : !R.remove(e.ref.gear)) return { ok: false, why: 'You do not have that' };
  if (fee) spend(fee);
  const before = Rel.value(id), moved = Rel.nudge(id, n, 'gift:' + e.id); box().gifts[id] = giftTotal(id) + Math.max(0, n);
  return { ok: true, n: Rel.value(id) - before, stage: moved, line: e.taste < 0 ? b.cool : b.thanks[giftsGiven(id) % b.thanks.length], name: e.name };
}

// ---------------------------------------------------------------- what friendship does
R.extraBonus.push(key => { let n = 0; for (const b of BONDS) if (b.perk[key]) { const r = rankWith(b.id); if (r >= 2) n += b.perk[key] * (r - 1); } return n; });
const DEAL = [1, .98, .95, .92];
priceHooks.push(m => { let f = 1; for (const b of BONDS) if (b.shops.includes(m.id)) { f = Math.min(f, DEAL[rankWith(b.id)]); if (Rel.stage(b.id) === 'estranged') f = Math.max(f, 1.06); } return f; });
export function keepBack() { // once every world has registered its counters
  for (const b of BONDS) if (b.kept) { const [mid, item, n] = b.kept, m = merchant(mid); if (m && R.def(item) && !m.stock.some(e => e[0] === item)) m.stock.push([item, n, { bond: [b.id, 'friend', b.name] }]); }
}

// ---------------------------------------------------------------- favors
const clock = () => (Number.isFinite(G.flags.econ?.clock) ? G.flags.econ.clock : 0);
export function favor(id) {
  const b = bondOf(id); if (!b?.favor) return null;
  const at = G.flags.bonds?.favor?.[id], left = Number.isFinite(at) && at <= clock() ? Math.max(0, FAVOR_WAIT - (clock() - at)) : 0;
  const g = b.favor.gives, why = rankWith(id) < 2 ? 'They would need to count you a friend'
    : left ? `Too soon to ask again: ${Math.ceil(left / 60)} min of play`
    // Match the existing myShip() repair target, not a borrowed craft or a ground vehicle.
    : g.repair && !G.vehicles.some(v => v.owned && !v.ground) ? 'Deke needs your ship to be available'
    : g.heat && !(G.heat > 0) ? 'Nobody is looking for you' : '';
  return { ...b.favor, ok: !why, why, left };
}
export function askFavor(id) {
  const f = favor(id); if (!f) return { ok: false, why: 'Nothing to ask' }; if (!f.ok) return f;
  const g = f.gives;
  if (g.heat) { if (!(G.heat > 0)) return { ok: false, why: 'Nobody is looking for you' }; if (!G.api.lowerHeat(g.heat)) return { ok: false, why: 'Not in the middle of this' }; }
  if (g.repair) G.api.repair();
  if (g.items || g.credits) { const r = grant({ credits: g.credits || 0, items: g.items || [] }); if (!r.ok) return r; }
  box().favor[id] = clock();
  return { ok: true, line: f.line };
}
export const perkText = id => { const b = bondOf(id); return Object.entries(b.perk).map(([k, n]) => `${(R.STATS[k].desc || k).replace(/^Multiplier on (.)/, (_, c) => c.toUpperCase())}: ${n > 0 ? '+' : ''}${R.STATS[k].mode === 'mul' ? `${Math.round(n * 100)}%` : n}`).join(', '); };
