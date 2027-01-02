// Merchants and transactions without a browser: node tests/commerce.mjs (prints ok or FAIL lines, exits 1 on failure)
import { register } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G } = await import('../js/core.js');
const R = await import('../js/rpg.js');
const E = await import('../js/economy.js');
const { MODS } = await import('../js/fleet.js');
const K = await import('../js/merchants.js');
const C = await import('../js/commerce.js');
// Register actual world consumers, not merely the Veyra static merchant file.
// The catalogue now includes native regional offers; this preserves the
// existing all-tagged-items-acquirable assertion over all five worlds.
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),matchMedia:()=>({matches:false}),addEventListener:noop});
await import('../js/veyra.js');await import('../js/kharuun.js');await import('../js/elyndra.js');await import('../js/chandra.js');await import('../js/habes.js');


let bad = 0;
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const clone = v => JSON.parse(JSON.stringify(v));
const reset = (credits = 100000) => {
  Object.assign(G, { mode: 'foot', flags: {}, cargo: {}, mods: [], credits, story: 0, ship: 'kestrel', fleet: {} });
  delete G.shopPeriod;
  R.rpgLoad(undefined); R.rpgState().bag = [];
};
const state = () => structuredClone({ credits: G.credits, rpg: G.rpg, cargo: G.cargo, mods: G.mods, flags: G.flags });
// a call that must fail and leave everything as it was
const refused = (name, run) => {
  const before = state(), r = run();
  check(name, r && (r === false || r.ok === false) && isDeepStrictEqual(state(), before), JSON.stringify(r));
};
const line = (mid, key) => C.listing(mid).find(e => e.key === key);
const offer = (mid, id) => C.offers(mid).find(o => o.id === id);
const fill = () => { while (R.packRoom() > 0) R.give('work_coat'); };

// ---------------------------------------------------------------- the registry
reset();
const allWorlds=K.merchants();
// These original content invariants describe the original Veyra static registry.
// Keep all of them unchanged for Veyra; actual offworld registration has its own invariants below and in rpg-acquisition.
const all=allWorlds.filter(m=>m.world==='veyra');
check('all five actual world registries are present', new Set(allWorlds.map(m=>m.world)).size===5);
check('all native merchant IDs and stock rows are valid',new Set(allWorlds.map(m=>m.id)).size===allWorlds.length&&allWorlds.every(m=>m.place&&m.name&&m.stock.every(([id,n])=>R.def(id)&&n>0)));
check('at least 30 merchants', all.length >= 30, `${all.length}`);
const places = {}; for (const m of all) (places[m.place] ||= []).push(m.id);
console.log(`     ${all.length} merchants: ` + Object.entries(places).map(([p, l]) => `${p} ${l.length}`).join(', '));
const DISTRICTS = 'halden glass court canopy sump anchorage hollow foundry pier collegium ward keelside silt deeps footings sumpward cross stillwater tether drift skein earshot cinder patience zenith concord tacet legation crown-ledger owned-capital-berth'.split(' ');
check('every accessible district has one, and no place is made up', DISTRICTS.every(p => places[p]) && Object.keys(places).every(p => DISTRICTS.includes(p)), DISTRICTS.filter(p => !places[p]).join());
const shelvesOf = all.map(m => m.stock.map(e => e[0]).sort().join());
check('every merchant has its own assortment', new Set(shelvesOf).size === all.length && all.every(m => m.stock.length >= 3));
check('space merchants are marked as such', all.every(m => m.zone === (['cinder', 'patience', 'zenith', 'crown-ledger', 'owned-capital-berth'].includes(m.place) ? 'space' : 'city')));
check('new stalls carry a keeper and an s_ id', all.filter(m => m.stall).length >= 8 && all.every(m => m.stall === m.id.startsWith('s_') && m.who === m.id && (!m.stall || m.keeper)));
// This was originally Veyra-only. Regional #142 expands the same economy;
// retain the exact original six identities AND require a bijection across
// all actual native merchant/market registries, rather than relaxing counts.
const originalMarkets=['cobb','lusk','moth','ngozi','trader','vessa'];
check('Veyra commodity merchants are exactly the original six markets', isDeepStrictEqual(all.filter(m=>m.goods).map(m=>m.id).sort(),originalMarkets)&&isDeepStrictEqual(E.worldMarkets('veyra').map(k=>k.who).sort(),originalMarkets));
check('every registered commodity market has exactly one real merchant, and vice versa',isDeepStrictEqual(allWorlds.filter(m=>m.goods).map(m=>m.id).sort(),E.MARKETS.map(k=>k.who).sort())&&new Set(E.MARKETS.map(m=>m.who)).size===E.MARKETS.length);
for(const world of ['elyndra','chandra','habes','kharuun']){
 const markets=E.worldMarkets(world);
 check(world+' commodity markets retain scoped native merchant identities',markets.length>=2&&markets.every(m=>K.merchant(m.who)?.world===world&&K.merchant(m.who)?.zone===m.zone&&E.marketAt(m.place,m.zone)?.who===m.who));
}
// Crownwater contains two actual shops. A district lookup is singular;
 // the walkable Pelagic Exchange must use its native chart locus without
 // changing its parent recovery, trader ID, goods or transaction path.
{ const crownMarket=E.marketAt('crownwater','elyndra'),pelagicMarket=E.marketAt('elyndra-pelagic-exchange','elyndra');
const crownMerchant=K.merchant('crownwater-stores'),pelagicMerchant=K.merchant('elyndra-pelagic-outfitters');
const {surfaceFor}=await import('../js/universe.js'),ely=surfaceFor('elyndra');
check('Elyndra stores and Pelagic retain separate registered market loci',crownMarket?.who===crownMerchant?.id&&pelagicMarket?.who===pelagicMerchant?.id&&crownMerchant.place==='crownwater'&&pelagicMerchant.place==='crownwater'&&pelagicMerchant.marketPlace===pelagicMarket.place&&ely.chart().places.some(p=>p.id===pelagicMarket.place&&p.noTaxi)&&ely.regions().some(p=>p.id==='crownwater')&&new Set(E.worldMarkets('elyndra').map(m=>m.zone+':'+m.place)).size===E.worldMarkets('elyndra').length);
const oldZone=G.zone;G.zone='elyndra';reset();const c0=line(crownMerchant.id,'medgel'),p0=line(pelagicMerchant.id,'medgel');
check('both actual Elyndra counters quote their own separately routed commodity price',c0?.price===E.buyPrice(G.flags,crownMerchant.who,'medgel',R.priceMul('traders'))&&p0?.price===E.buyPrice(G.flags,pelagicMerchant.who,'medgel',R.priceMul('traders'))&&c0.price!==p0.price);
const cr=G.credits,paid=C.buy(pelagicMerchant.id,'medgel',1);
check('buying at Pelagic uses its actual price, cargo and only its own drift',paid.ok&&paid.total===p0.price&&G.credits===cr-paid.total&&G.cargo.medgel===1&&G.flags.drift?.[pelagicMerchant.who+'medgel']>0&&!G.flags.drift?.[crownMerchant.who+'medgel']&&line(crownMerchant.id,'medgel')?.price===c0.price);
reset();G.zone=oldZone; }
const base = { id: 'x_test', name: 'T', spec: 'general', place: 'halden', faction: 'traders', mul: 1, purse: 1, stock: [['medkit', 1]] };
const throws = def => { try { K.registerMerchant(def); return false; } catch { return !K.merchant('x_test'); } };
check('a duplicate id is rejected', (() => { const was = K.merchant('odessa'); try { K.registerMerchant({ ...base, id: 'odessa' }); return false; } catch { return K.merchant('odessa') === was; } })());
check('an unknown item is rejected', throws({ ...base, stock: [['nope', 1]] }));
check('commodities, trade goods and quest items are rejected as stock', ['coolant', 'saltroot', 'spice', 'reed_whistle'].every(id => throws({ ...base, stock: [[id, 1]] })));
check('earned fittings cannot be listed as shop stock', R.def('surveyCradle')?.earned && throws({ ...base, stock: [['surveyCradle', 1]] }));
check('bad quantity, price factor, purse, spec and faction are rejected', [{ stock: [['medkit', 0]] }, { stock: [['medkit', 1.5]] }, { stock: [['medkit', 1], ['medkit', 1]] }, { mul: 2 }, { purse: -1 }, { spec: 'x' }, { faction: 'x' }].every(o => throws({ ...base, ...o })));
// what was sold before this registry (deeplife.js adds its two fences at run time)
const SOLD = { ...R.SUPPLIES, tibbet: ['medkit', 'stim', 'cool_gel'], brine: ['focus_tonic', 'shield_cell', 'repair_kit'] };
const lost = Object.entries(SOLD).flatMap(([who, ids]) => ids.filter(id => !K.merchant(who)?.stock.some(e => e[0] === id && !e[2])).map(id => `${who}:${id}`));
check('every supply sold before is still sold by the same seller', !lost.length, lost.join(' '));
const LOOT = ['old_alloy'];
const unsold = Object.values(R.DEFS).filter(d => d.tags?.length && !['valuable', 'quest', 'trade'].includes(d.kind) && !E.GOODS[d.id] && d.rarity < 4 && !LOOT.includes(d.id) && !K.stockedSomewhere(d.id));
check('every tagged item that is not loot or legendary is sold somewhere', !unsold.length, unsold.map(d => d.id).join());
check('hull plating and the slab-plating fitting are both in the registry (inventory.js)', R.def('plating')?.kind === 'material' && Object.values(R.DEFS).some(d => d.kind === 'module' && (d.mod || d.id) === 'plating'), `def('plating') is a ${R.def('plating')?.kind}`);

// ---------------------------------------------------------------- buying and its failures
reset(1000);
let r = C.buy('sable', 'medkit', 2), price = R.def('medkit').value;
check('buying takes credits and fills the pack', r.ok && r.n === 2 && r.total === Math.ceil(price * 1.05) * 2 && G.credits === 1000 - r.total && R.itemCount('medkit') === 2 && line('sable', 'medkit').left === 4 && line('sable', 'medkit').have === 2, JSON.stringify(r));
reset(10);
refused('not enough credits', () => C.buy('sable', 'medkit'));
check('and the listing says so', line('sable', 'medkit').why === 'Not enough credits' && !line('sable', 'medkit').ok);
reset();
refused('not enough stock', () => C.buy('sable', 'medkit', 7));
refused('not sold here', () => C.buy('sable', 'lance'));
refused('no such merchant', () => C.buy('nobody', 'medkit'));
for (const n of [0, -1, 1.5, NaN, Infinity, 1e9, '2', null]) {
  R.rpgState().bag = [{ id: 'medkit', n: 2 }]; G.cargo = { scrap: 3 };
  const before = state(), tries = [C.buy('sable', 'medkit', n), C.sell('sable', { item: 'medkit' }, n), C.transfer('pack', 'locker', { item: 'medkit' }, n), C.discard({ item: 'medkit' }, n), C.discard({ cargo: 'scrap' }, n)];
  check(`quantity ${String(n)} is refused everywhere`, tries.every(t => t.ok === false) && isDeepStrictEqual(state(), before), JSON.stringify(tries));
}
reset(); fill();
refused('a full pack takes no item', () => C.buy('sable', 'medkit'));
refused('and no gear', () => C.buy('odessa', 'work_coat'));
reset(); G.cargo = { scrap: R.holdSize() };
refused('a full hold takes no material', () => C.buy('grist', 'scrap'));
reset(); G.cargo = {};
r = C.buy('grist', 'scrap', 3);
check('materials go to the hold', r.ok && G.cargo.scrap === 3 && line('grist', 'scrap').left === 17);
reset();
const first = E.buyPrice(G.flags, 'cobb', 'coolant', R.priceMul('traders'));
r = C.buy('cobb', 'coolant', 3);
check('commodities are bought at market prices, each moving the next', r.ok && G.cargo.coolant === 3 && r.total > first * 3 && G.flags.drift.cobbcoolant > .07 && G.credits === 100000 - r.total, JSON.stringify(r));
G.credits = first + 5;
refused('a commodity order that runs out of credits part way changes nothing', () => C.buy('cobb', 'coolant', 3));
reset(); G.cargo = { coolant: 3 };
const sale = E.sellPrice(G.flags, 'cobb', 'coolant', R.priceMul('traders'));
r = C.sell('cobb', { cargo: 'coolant' }, 3);
check('and sold at them', r.ok && !G.cargo.coolant && r.total <= sale * 3 && r.total > 0 && G.flags.econ.sold > 0 && G.credits === 100000 + r.total);
// The last legal negative standing still cannot generate a same-market loop.
// At full hostility nonessential trader refusal is a gameplay contract, not
// an exception to the anti-arbitrage invariant.
reset(5000); R.rpgState().standing.traders=-49;
for(const g of ['saltroot','coolant','lumen','medgel']){
 const before=G.credits,b=C.buy('ngozi',g),s=C.sell('ngozi',{cargo:g});
 check('legal low-standing merchant round trip loses credits: '+g,b.ok&&s.ok&&G.credits<before&&!G.cargo[g]);
}
reset(5000);R.rpgState().standing.traders=-100;G.cargo={saltroot:1,coolant:1,lumen:1,medgel:1};
for(const g of Object.keys(G.cargo)){
 check('hostile commodity UI lists the reason: '+g,!line('ngozi',g).ok&&/call an enemy/i.test(line('ngozi',g).why)&&!offer('ngozi',g).ok&&/call an enemy/i.test(offer('ngozi',g).why));
 refused('hostile buy leaves all state unchanged: '+g,()=>C.buy('ngozi',g));
 refused('hostile sell leaves all state unchanged: '+g,()=>C.sell('ngozi',{cargo:g}));
}

check('with no buying back at the old price', !C.buybacks('cobb').length);
G.cargo = { coolant: 1 };
refused('an ordinary merchant takes no commodities', () => C.sell('grist', { cargo: 'coolant' }));
check('and does not offer to', !offer('grist', 'coolant') && !line('grist', 'coolant'));
r = C.sell('cobb', { cargo: 'coolant' }, 2); check('selling more than is held is refused', !r.ok && G.cargo.coolant === 1);

// Shop quantity limits reflect available cargo, pack and local buyer purse.
reset(); G.cargo = { scrap: R.holdSize() - 2 };
check('material quantity max fits remaining hold', line('grist', 'scrap').max === 2 && C.buy('grist', 'scrap', 2).ok && line('grist', 'scrap').max === 0);
reset(); fill(); check('full pack quantity max is zero', line('sable', 'medkit').max === 0);
reset(); const crate = E.buyPrice(G.flags, 'cobb', 'coolant', R.priceMul('traders'));
G.credits = crate * 2;
const beforeQuote = state(), quote = line('cobb', 'coolant');
check('commodity max accounts for rising price without changing state', quote.max === 1 && isDeepStrictEqual(state(), beforeQuote));
check('quoted commodity max can be purchased', C.buy('cobb', 'coolant', quote.max).ok);
reset(); R.addItem('steam_bun', 300);
const offerMax = offer('pim', 'steam_bun');
check('selling max respects merchant purse', offerMax.max === Math.min(offerMax.have, Math.floor(K.merchant('pim').purse / offerMax.price)) && C.sell('pim', offerMax.ref, offerMax.max).ok);

// ---------------------------------------------------------------- all or nothing when something throws
reset();
const s = R.rpgState(), bag = s.bag, inv = s.inventory;
R.addItem('medkit', 1); G.flags.locker = { gear: [], bag: [] };
let before = state();
bag.push = () => { throw new Error('injected'); };
r = C.buy('sable', 'stim');
delete bag.push;
check('a throw while filling the pack undoes the payment', !r.ok && isDeepStrictEqual(state(), before) && G.rpg === s && s.bag === bag && s.inventory === inv, JSON.stringify(r));
C.buy('sable', 'medkit');
const back = G.flags.merch.sable.back; before = state();
back.push = () => { throw new Error('injected'); };
r = C.sell('sable', { item: 'medkit' });
delete back.push;
check('a throw after the item and the credits moved undoes both', !r.ok && isDeepStrictEqual(state(), before) && G.flags.merch.sable.back === back, JSON.stringify(r));
const lk = C.locker(); fill(); before = state();
lk.bag.push = () => { throw new Error('injected'); };
r = C.grant({ credits: 50, items: [['lucky_chit', 1], ['steam_bun', 500]] }, 'boom');
delete lk.bag.push;
check('a throw half way through a reward leaves no part of it', !r.ok && !r.got.length && isDeepStrictEqual(state(), before) && C.locker() === lk && !G.flags.granted, JSON.stringify(r));

// ---------------------------------------------------------------- restocking
reset();
G.flags.econ = { clock: 100 };
C.buy('sable', 'nerve_patch', 2);
refused('sold out', () => C.buy('sable', 'nerve_patch'));
check('listed as sold out', line('sable', 'nerve_patch').why === 'Sold out' && line('sable', 'nerve_patch').left === 0);
const stored = clone({ flags: G.flags, rpg: R.rpgSave() });
G.flags = stored.flags; R.rpgLoad(stored.rpg); C.clean(G.flags);
check('reloading does not restock', line('sable', 'nerve_patch').left === 0);
G.flags.econ.clock = 899; check('nor does time short of the period', line('sable', 'nerve_patch').left === 0);
G.flags.econ.clock = 900; check('the next period does', line('sable', 'nerve_patch').left === 2 && C.buy('sable', 'nerve_patch', 2).ok);

// ---------------------------------------------------------------- selling, the purse, buying back
reset(0);
R.addItem('noodle_bowl', 6); R.addItem('noodle_bowl', 6);
const paid = offer('pim', 'noodle_bowl').price;
r = C.sell('pim', { item: 'noodle_bowl' }, 2);
check('selling pays and takes the items', r.ok && r.total === paid * 2 && G.credits === r.total && R.itemCount('noodle_bowl') === 10);
check('the sale can be bought back', C.buybacks('pim').length === 1 && C.buybacks('pim')[0].price === r.total && C.buybacks('pim')[0].n === 2);
r = C.buyback('pim', 0);
check('for exactly what was paid, returning it to the purse', r.ok && G.credits === 0 && R.itemCount('noodle_bowl') === 12 && G.flags.merch.pim.paid === 0 && !C.buybacks('pim').length);
refused('an entry can be bought back once', () => C.buyback('pim', 0));
C.sell('pim', { item: 'noodle_bowl' }); G.credits = 0;
refused('not without the credits', () => C.buyback('pim', 0));
for (let i = 0; i < 8; i++) C.sell('pim', { item: 'noodle_bowl' });
check('six sales are remembered', C.buybacks('pim').length === 6);
reset(0);
const coat = R.give('aegis_coat');
refused('the purse limits what a merchant can pay', () => C.sell('pim', { gear: coat.uid }));
check('and the offer says why', offer('pim', coat.id).why === 'The merchant cannot afford it');
r = C.sell('s_court', { gear: coat.uid });
check('a dealer with a deeper purse takes it', r.ok && !R.rpgState().inventory.length);
fill();
refused('no buying back into a full pack', () => C.buyback('s_court', 0));
R.rpgState().inventory.length = 0;
r = C.buyback('s_court', 0);
check('the same piece comes back', r.ok && R.rpgState().inventory[0].name === coat.name && isDeepStrictEqual(R.rpgState().inventory[0].fx, coat.fx) && G.credits === 0);
R.equip(R.rpgState().inventory[0].uid); R.rpgState().level = 30;
const worn = R.give('work_coat'); R.equip(worn.uid);
refused('worn gear cannot be sold', () => C.sell('s_court', { gear: worn.uid }));
reset(); R.addItem('steam_bun', 8); G.flags.econ = { clock: 0 };
const pim = K.merchant('pim'); let spent = 0;
for (let i = 0; i < 100; i++) { R.addItem('steam_bun', 1); const x = C.sell('pim', { item: 'steam_bun' }); if (x.ok) spent += x.total; }
check('one period pays out no more than the purse', spent <= pim.purse && spent > pim.purse - 10, `${spent}`);
R.addItem('steam_bun', 1); G.flags.econ.clock = 900;
check('and the purse refills', C.sell('pim', { item: 'steam_bun' }).ok);

// ---------------------------------------------------------------- quest items stay
reset(); R.addItem('reed_whistle'); G.flags.locker = { gear: [], bag: [] };
check('quest items are never offered', all.every(m => !C.offers(m.id).some(o => o.id === 'reed_whistle')));
refused('cannot be sold', () => C.sell('wenna', { item: 'reed_whistle' }));
refused('cannot be stashed', () => C.transfer('pack', 'stash', { item: 'reed_whistle' }));
refused('cannot go in the locker', () => C.transfer('pack', 'locker', { item: 'reed_whistle' }));
refused('cannot be discarded', () => C.discard({ item: 'reed_whistle' }));

// ---------------------------------------------------------------- pack, stash, locker
reset(); R.addItem('medkit', 5); const goggles = R.give('dust_goggles');
const L = C.locker();
check('the locker is one object, made on demand', L === C.locker() && L === G.flags.locker && Array.isArray(L.gear) && Array.isArray(L.bag) && C.lockerCap() === 24);
G.fleet = { kestrel: { mods: { utility: 'cargo' } } }; check('a cargo pod adds eight lines', C.lockerCap() === 32); G.fleet = {};
check('items move pack to stash to locker and back', C.transfer('pack', 'stash', { item: 'medkit' }, 3).ok && C.transfer('stash', 'locker', { item: 'medkit' }, 2).ok && R.itemCount('medkit') === 2 && G.flags.homes.bag[0].n === 1 && L.bag[0].n === 2 && C.transfer('locker', 'pack', { item: 'medkit' }, 2).ok && R.itemCount('medkit') === 4 && !L.bag.length);
check('gear too', C.transfer('pack', 'stash', { gear: goggles.uid }).ok && C.transfer('stash', 'locker', { gear: goggles.uid }).ok && L.gear.length === 1 && C.transfer('locker', 'pack', { gear: L.gear[0].uid }).ok && !L.gear.length && R.rpgState().inventory[0].id === 'dust_goggles');
refused('more than the box holds', () => C.transfer('stash', 'pack', { item: 'medkit' }, 2));
refused('from a box to itself', () => C.transfer('pack', 'pack', { item: 'medkit' }));
refused('to nowhere', () => C.transfer('pack', 'bin', { item: 'medkit' }));
R.equip(R.rpgState().inventory[0].uid);
refused('worn gear stays on', () => C.transfer('pack', 'locker', { gear: R.rpgState().inventory[0].uid }));
G.cargo = { scrap: 2 };
refused('materials do not go from the hold to storage', () => C.transfer('pack', 'locker', { item: 'scrap' }));
L.bag = Array.from({ length: 24 }, (_, i) => ({ id: `filler${i}`, n: 1 }));
refused('the locker holds 24 lines', () => C.transfer('pack', 'locker', { item: 'medkit' }));
L.bag = [];
G.flags.homes.bag = Array.from({ length: C.STASH_CAP }, (_, i) => ({ id: `filler${i}`, n: 1 }));
refused('the stash holds 160', () => C.transfer('pack', 'stash', { item: 'medkit' }));
G.flags.homes.bag = []; L.bag = [{ id: 'medkit', n: 9 }]; fill();
refused('nothing comes into a full pack', () => C.transfer('locker', 'pack', { item: 'medkit' }, 9));

// ---------------------------------------------------------------- discard and split
reset(); R.addItem('steam_bun', 5); G.cargo = { scrap: 4 }; const cap = R.give('dust_goggles');
check('discarding an item, a material and a piece of gear', C.discard({ item: 'steam_bun' }, 2).ok && C.discard({ cargo: 'scrap' }, 4).ok && C.discard({ gear: cap.uid }).ok && R.itemCount('steam_bun') === 3 && !('scrap' in G.cargo) && !R.rpgState().inventory.length && G.credits === 100000);
refused('not more than is held', () => C.discard({ item: 'steam_bun' }, 4));
refused('nor what is not there', () => C.discard({ cargo: 'ore' }));
const on = R.give('work_coat'); R.equip(on.uid);
refused('nor what is worn', () => C.discard({ gear: on.uid }));
check('splitting a stack halves it into a new slot', C.split('steam_bun').ok && isDeepStrictEqual(R.rpgState().bag.map(e => e.n), [2, 1]));
check('the largest stack is the one split', (() => { R.rpgState().bag = [{ id: 'steam_bun', n: 2 }, { id: 'steam_bun', n: 7 }]; C.split('steam_bun'); return isDeepStrictEqual(R.rpgState().bag.map(e => e.n), [2, 4, 3]); })());
R.rpgState().bag = [{ id: 'steam_bun', n: 1 }];
refused('a stack of one does not split', () => C.split('steam_bun'));
R.rpgState().bag = [{ id: 'steam_bun', n: 4 }]; fill();
refused('nor without a free slot', () => C.split('steam_bun'));

// ---------------------------------------------------------------- fittings, outfits, gating, gear wares
reset();
r = C.buy('cassius', 'sprint');
check('a fitting goes to G.mods', r.ok && isDeepStrictEqual(G.mods, ['sprint']) && r.total >= MODS.sprint.price * .9);
refused('and is bought once', () => C.buy('cassius', 'sprint'));
refused('even where another sells it', () => C.buy('odessa', 'needle', 2));
r = C.buy('s_boutique', 'look_orchid');
check('an outfit goes to flags.looks', r.ok && G.flags.looks.orchid === 1);
refused('and is bought once', () => C.buy('s_boutique', 'look_orchid'));
check('flag-gated wares are not shown early', !line('wenna', 'sense_band') && !line('s_workshop', 'heavy_key'));
G.flags.hush = 1; G.flags.blade = 1;
check('and are once the flag is set', line('wenna', 'sense_band')?.ok && line('s_workshop', 'heavy_key')?.ok);
refused('standing gates a line', () => C.buy('odessa', 'aegis_coat'));
R.rpgState().standing.kindling = 20; check('until it is earned', C.buy('odessa', 'aegis_coat').ok);
reset(); R.rpgState().standing.kindling = -1;
refused('a merchant can refuse to deal at all', () => C.buy('quartermaster', 'medkit'));
R.addItem('medkit'); refused('either way', () => C.sell('quartermaster', { item: 'medkit' }));
reset();
refused('a freed-district line needs the district free', () => C.buy('s_halden', 'compass_pie'));
const dear = line('s_halden', 'steam_bun').price, dearGear = line('s_halden', 'work_boots').price;
G.flags.posts = { halden: 7 };
check('a freed district sells cheaper', line('s_halden', 'compass_pie').ok && line('s_halden', 'steam_bun').price <= dear && line('s_halden', 'work_boots').price < dearGear);
// The imported Kharuun Glass Expanse shares Veyra Glass Market's short ID,
// not its liberation government. Use real market/merchant registrations and
// transactions, including the original save's district flag.
{
  const {upgrade}=await import('../js/saves.js');
  const native=K.merchant('glass_supply'), city=K.merchant('pim'), cityMarket=K.merchant('ngozi');
  check('Glass merchant registrations and Kharuun market have independent world scopes',
    native.place==='glass'&&native.world==='kharuun'&&city.place==='glass'&&city.world==='veyra'
    &&E.marketAt('glass','kharuun')?.who===native.id&&cityMarket.world==='veyra'
    &&E.worldMarkets('kharuun').some(m=>m.who===native.id)&&E.worldMarkets('veyra').some(m=>m.who===cityMarket.id));
  function trades(free) {
    reset(); G.flags.posts={glass:free?7:3}; const credits=G.credits;
    const q=line(native.id,'repair_kit'), cq=line(native.id,'coolant'), vq=line(city.id,'noodle_bowl'), special=line(city.id,'saltroot_stew');
    const b=C.buy(native.id,q.key,1), o=offer(native.id,'repair_kit'), s=C.sell(native.id,o.ref,1);
    const cb=C.buy(native.id,cq.key,1), co=offer(native.id,'coolant'), cs=C.sell(native.id,co.ref,1);
    const vb=C.buy(city.id,vq.key,1), vo=offer(city.id,'noodle_bowl'), vs=C.sell(city.id,vo.ref,1);
    check('the real stock and commodity trades match displayed quotes at both Glass counters ('+free+')',
      [b,s,cb,cs,vb,vs].every(r=>r.ok)&&b.total===q.price&&s.total===o.price&&cb.total===cq.price&&cs.total===co.price&&vb.total===vq.price&&vs.total===vo.price
      &&G.credits===credits-b.total+s.total-cb.total+cs.total-vb.total+vs.total);
    const save=upgrade({v:2,story:0,credits:G.credits,owned:['kestrel'],ship:'kestrel',flags:structuredClone(G.flags)},{kestrel:{}});
    G.flags=save.flags;
    check('both counters retain actual sale, buyback and stock after Format-2 reload ('+free+')',
      G.flags.posts.glass===(free?7:3)&&G.flags.merch[native.id].got.repair_kit===1&&G.flags.merch[native.id].back.some(e=>e.id==='repair_kit')
      &&G.flags.merch[city.id].got.noodle_bowl===1&&G.flags.merch[city.id].back.some(e=>e.id==='noodle_bowl')&&line(native.id,'repair_kit').left===q.left-1&&line(city.id,'noodle_bowl').left===vq.left-1);
    return {native:[b.total,s.total,cb.total,cs.total,line(native.id,'repair_kit').price,line(native.id,'coolant').price],
      city:[vb.total,vs.total], special:special.ok, kFreed:C.freed(native), vFreed:C.freed(city)};
  }
  const prior=trades(false), liberated=trades(true);
  check('Veyra liberation changes only its own Glass merchant, never Kharuun quotes, trades or reload', isDeepStrictEqual(prior.native,liberated.native)&&!prior.kFreed&&!liberated.kFreed&&!prior.special&&liberated.special&&!prior.vFreed&&liberated.vFreed&&prior.city[0]>liberated.city[0],JSON.stringify({prior,liberated}));
  check('legacy worldless merchant fixtures retain original Veyra liberation semantics', C.freed({place:'glass'}));
}

reset(); G.shopPeriod = () => 3;
const ware = line('quill', 'ware:0');
check('three rotating pieces at the old gear sellers', C.listing('odessa').filter(e => e.key.startsWith('ware:')).length === 3 && ware?.item.fx && ware.price === R.buyPrice(ware.item, R.priceMul('traders')));
r = C.buy('quill', 'ware:0');
check('a rotating piece sells once', r.ok && R.rpgState().inventory[0].name === ware.name && isDeepStrictEqual(G.flags.shop.quill, { p: 3, got: [0] }) && line('quill', 'ware:0').left === 0);
refused('and is then gone', () => C.buy('quill', 'ware:0'));
G.shopPeriod = () => 4; check('until the period changes', line('quill', 'ware:0').left === 1);

// ---------------------------------------------------------------- credits and rewards
reset(5);
check('earn adds whole credits only', C.earn(10.7, 'job') === 10 && G.credits === 15 && C.earn(-3) === 0 && C.earn(NaN) === 0 && C.earn(Infinity) === 0 && G.credits === 15);
check('spend takes what is there', C.spend(15) === true && G.credits === 0 && C.spend(1) === false && C.spend(-5) === false && C.spend(NaN) === false && G.credits === 0);
reset(0);
r = C.grant({ credits: 100, items: [['medkit', 2], ['dust_goggles', 1], ['scrap', 3], ['sprint', 1], ['reed_whistle', 1]], look: 'pier' }, 'quest:a');
check('a reward lands in pack, hold, fittings and wardrobe', r.ok && r.got.length === 6 && G.credits === 100 && R.itemCount('medkit') === 2 && R.rpgState().inventory.length === 1 && G.cargo.scrap === 3 && G.mods.includes('sprint') && G.flags.looks.pier === 1 && R.itemCount('reed_whistle') === 1, JSON.stringify(r));
refused('only once for a key', () => C.grant({ credits: 100 }, 'quest:a'));
refused('a reward with an unknown item gives nothing', () => C.grant({ credits: 9, items: [['medkit', 1], ['nope', 1]] }, 'quest:b'));
refused('nor one with a bad count', () => C.grant({ items: [['medkit', -1]] }));
reset(0); fill(); G.cargo = { ore: R.holdSize() - 1 };
r = C.grant({ items: [['medkit', 7], ['dust_goggles', 2], ['scrap', 4], ['reed_whistle', 1]] });
check('what does not fit waits in the locker', r.ok && G.flags.locker.gear.length === 2 && G.cargo.scrap === 1 && isDeepStrictEqual(G.flags.locker.bag, [{ id: 'medkit', n: 7 }, { id: 'scrap', n: 3 }]) && R.itemCount('reed_whistle') === 1, JSON.stringify(G.flags.locker));
G.flags.locker.bag = Array.from({ length: 24 }, (_, i) => ({ id: `filler${i}`, n: 1 }));
r = C.grant({ items: [['steam_bun', 2]] });
check('even past its limit', r.ok && G.flags.locker.bag.length === 25);
G.cargo = {}; G.flags.locker.bag = [{ id: 'scrap', n: 3 }];
check('materials come out of the locker into the hold', C.transfer('locker', 'pack', { item: 'scrap' }, 3).ok && G.cargo.scrap === 3);
check('discovery', C.discovered('pim') && !C.discovered('moth') && C.discover('moth') && C.discovered('moth') && !C.discover('nobody') && !C.discovered('nobody'));

// ---------------------------------------------------------------- loading
reset();
let thrown = '';
const junk = [undefined, null, 5, 'x', [], [1], {}, { toString: 1, valueOf: 1 }];
for (const v of junk) for (const flags of [{ locker: v, merch: v }, { locker: { gear: v, bag: v }, merch: { pim: v } }, { locker: { gear: [v], bag: [v, { id: v, n: v }] }, merch: { pim: { p: v, got: v, paid: v, back: v, seen: v } } }, { locker: { gear: [{ id: v, slot: 'coat', name: v }], bag: [{ id: 'medkit', n: v }] }, merch: { pim: { back: [v, { price: v }, { price: 1, gear: v }, { price: 1, id: v, n: v }] } } }]) {
  try { C.clean(flags); G.flags = flags; C.listing('pim'); C.offers('pim'); C.buybacks('pim'); C.locker(); } catch (e) { thrown = `${JSON.stringify(flags)} ${e.message}`; }
}
check('malformed merchant and locker data never throws', !thrown, thrown);
const dirty = { merch: { pim: { p: 2.5, got: { steam_bun: 2, x: -1 }, paid: 30, back: [{ id: 'medkit', price: 20, n: 1 }, { id: 'nope', price: 1, n: 1 }, { id: 'reed_whistle', price: 0, n: 1 }, { id: 'coolant', price: 5, n: 1 }, { gear: { id: 'work_coat', slot: 'coat' }, price: 40 }], seen: true }, ghost: { p: 1 } }, locker: { gear: [{ id: 'work_coat', slot: 'coat', uid: 1 }, 7], bag: [{ id: 'medkit', n: 3 }, { id: 'medkit', n: 4 }, { id: 'liner_bell', n: 50 }, { id: 'reed_whistle', n: 1 }, { id: 'nope', n: 1 }, { id: 'scrap', n: 0 }] } };
const uid = R.rpgState().uid;
C.clean(dirty);
check('known things are kept and the rest dropped', isDeepStrictEqual(dirty.locker.bag, [{ id: 'medkit', n: 7 }, { id: 'liner_bell', n: 50 }, { id: 'reed_whistle', n: 1 }]) && dirty.locker.gear.length === 1 && !dirty.merch.ghost && dirty.merch.pim.p === 0 && isDeepStrictEqual(dirty.merch.pim.got, { steam_bun: 2 }) && dirty.merch.pim.back.length === 2 && dirty.merch.pim.seen === 1, JSON.stringify(dirty));
const uids = () => [...R.rpgState().inventory.map(i => i.uid), ...dirty.locker.gear.map(g => g.uid), dirty.merch.pim.back[1].gear.uid], had = uids();
check('stored gear ends up with uids nothing else has', new Set(had).size === had.length && had.every(u => Number.isInteger(u) && u > 0 && u < R.rpgState().uid) && R.rpgState().uid > uid);
const counter = R.rpgState().uid; C.clean(dirty);
check('and keeps them on the next load, using up no new ones', isDeepStrictEqual(uids(), had) && R.rpgState().uid === counter);
check('an old save gains no new fields', isDeepStrictEqual(C.clean({ met: {} }), { met: {} }));

// ---------------------------------------------------------------- prices, and no profit from any item
reset();
const things = Object.values(R.DEFS).filter(d => !['quest', 'module', 'cosmetic'].includes(d.kind) && !E.GOODS[d.id] && d.value > 0);
const buyAt = {}, sellAt = {}, odd = [];
G.flags = { blade: 1, hush: 1, posts: {} }; G.story = 99; G.mods = []; G.shopPeriod = () => 0;
R.rpgState().inventory = things.filter(d => d.kind === 'gear').map((d, i) => ({ ...R.cleanGear(R.ITEMS[d.id]), uid: 1000 + i }));
R.rpgState().bag = things.filter(d => ['use', 'part', 'valuable'].includes(d.kind)).map(d => ({ id: d.id, n: 1 }));
G.cargo = Object.fromEntries(things.filter(d => ['material', 'trade'].includes(d.kind)).map(d => [d.id, 1]));
for (let v = -100; v <= 100; v++) for (const free of [false, true]) {
  for (const f of R.FACTIONS) R.rpgState().standing[f] = v;
  G.flags.posts = free ? Object.fromEntries(DISTRICTS.map(p => [p, 7])) : {};
  for (const m of all) {
    for (const e of C.listing(m.id)) {
      if (e.key.startsWith('ware:') && !(e.price > R.sellPrice(e.item, .72))) odd.push(`${m.id}:${e.key}:${e.price}`);
      if (E.GOODS[e.id] || e.key.startsWith('ware:')) continue;
      if (!Number.isInteger(e.price) || e.price < (e.kind === 'gear' ? e.item.value ?? R.sellValue(e.item) : R.def(e.id).value) * (e.kind === 'gear' ? 1.8 : .9) - 1e-6) odd.push(`${m.id}:${e.id}:${e.price}`);
      buyAt[e.id] = Math.min(buyAt[e.id] ?? Infinity, e.price);
    }
    for (const o of C.offers(m.id)) if (!E.GOODS[o.id]) sellAt[o.id] = Math.max(sellAt[o.id] ?? 0, o.price);
  }
}
check('asking prices are whole and within bounds', !odd.length, odd.slice(0, 5).join(' '));
check('the sweep priced every sellable item', things.every(d => sellAt[d.id] !== undefined), things.filter(d => sellAt[d.id] === undefined).map(d => d.id).join());
const loops = Object.keys(buyAt).filter(id => sellAt[id] >= buyAt[id]);
check(`no item sells for what any merchant charges, at any standing (${Object.keys(buyAt).length} stocked)`, !loops.length, loops.map(id => `${id} ${sellAt[id]}>=${buyAt[id]}`).join(' '));
const worthOf = d => (d.kind === 'gear' ? R.sellValue(R.cleanGear(R.ITEMS[d.id])) : d.value);
const rich = things.filter(d => d.kind !== 'gear' && d.kind !== 'material' && sellAt[d.id] > worthOf(d) * (K.stockedSomewhere(d.id) ? .75 : 1.15));
check('what is stocked sells for at most three quarters of its value, loot for at most 1.15', !rich.length, rich.map(d => d.id).join());
// Grist's counter pays materials up to their value, as his dialogue always has; no merchant asks under 1.15 of it
const mats = ['scrap', 'ore', 'plating'];
check('hold materials sell for at most their value and are never asked at under 1.15 of it', mats.every(id => sellAt[id] <= R.def(id).value && buyAt[id] >= R.def(id).value * 1.15), mats.map(id => `${id} ${sellAt[id]}/${buyAt[id]}`).join(' '));

// ---------------------------------------------------------------- no loop through the bench
// the lowest price the economy can ever ask for a good: full drift, a quest effect, a lowering event, the best standing
const floor = g => Math.min(...E.MARKETS.flatMap(k => [null, ...E.EVENTS].map(ev => E.buyPrice({ drift: { [k.who + g]: -9 }, econ: { lasting: { x: { who: k.who, good: g, mul: .75 } }, events: ev ? [{ id: ev.id, age: ev.secs / 2 }] : [] } }, k.who, g, .72) ?? Infinity)));
const quiet = g => Math.min(...E.MARKETS.map(k => E.buyPrice({}, k.who, g, .8) ?? Infinity));
for (const rec of Object.values(R.RECIPES).filter(q => q.gives.bag)) {
  const [id, n] = rec.gives.bag, out = sellAt[id] * n, cost = R.craftCost(rec.id, .72);
  const inputs = price => Object.entries(rec.needs).reduce((a, [g, k]) => a + k * Math.min(buyAt[g] ?? Infinity, E.GOODS[g] ? price(g) : Infinity), 0);
  check(`${rec.id}: the output never sells for more than the parts and the bench cost`, out <= inputs(floor) + cost, `sells ${out}; parts and bench ${inputs(floor) + cost} at the lowest, ${inputs(quiet) + cost} on a quiet market`);
}

const { TOWNS } = await import('../js/liberation.js').catch(() => ({ TOWNS: ['halden', 'glass', 'canopy', 'sump', 'anchorage', 'foundry', 'pier', 'collegium', 'keelside', 'ward', 'court'] }));
const dull = TOWNS.filter(t => !all.some(m => m.place === t && m.stock.some(e => e[2]?.freed)));
check('freeing any district puts something new on a shelf there', !dull.length, dull.join(' '));

// Search operates on actual disclosed rows only and never changes their values,
 // ordering, state or pending transaction identity.
const {matchesMerchant,catalogueSelection}=await import('../js/merchant-search.js');
reset(1500);
const rows=C.listing('s_halden'), beforeSearch=state(), snapshotRows=rows=>rows.map(({item,...r})=>r), stockBefore=structuredClone(snapshotRows(rows));
const med=rows.find(r=>r.id==='medkit'), tea=rows.find(r=>r.id==='bitterleaf');
const filter=q=>rows.filter(r=>matchesMerchant(r.name,R.KINDS[r.kind],q));
check('merchant search matches case/diacritics and name + disclosed category',matchesMerchant('Médkit','Consumable','MED CONSUMABLE')&&matchesMerchant('Médkit','Consumable','méD')&&!matchesMerchant('Médkit','Consumable','gear'));
check('merchant catalogue keeps prior selection and exact row identity',catalogueSelection(filter('medkit'),r=>r.key,med.key,'medkit')===med&&catalogueSelection(filter('bitterleaf'),r=>r.key,med.key,'bitterleaf')===null&&catalogueSelection(rows,r=>r.key,med.key,'')===med);
check('merchant search never picks a filtered neighbor or consumed buyback index',catalogueSelection([tea],r=>r.key,med.key,'tea')===null&&catalogueSelection([tea],r=>r.key,'','',false)===null);
check('merchant search preserves stock prices, ordered rows and RPG state',isDeepStrictEqual(snapshotRows(rows),stockBefore)&&isDeepStrictEqual(state(),beforeSearch)&&isDeepStrictEqual(filter(''),rows));

console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
