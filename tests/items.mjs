// Pack and item logic without a browser: node tests/items.mjs (prints ok or FAIL lines, exits 1 on failure)
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G } = await import('../js/core.js');
const R = await import('../js/rpg.js');

let bad = 0;
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const stacks = id => R.rpgState().bag.filter(e => e.id === id).map(e => e.n);
const roundTrip = () => R.rpgLoad(JSON.parse(JSON.stringify(R.rpgSave())));
G.mode = 'foot';

// new game
R.rpgLoad(undefined);
check('new game starts with two medkits', R.itemCount('medkit') === 2);
check('one slot used', R.packUsed() === 1 && R.packRoom() === R.CAP - 1);

// every item has the table's fields
const bad1 = Object.values(R.DEFS).filter(d => !d.id || !d.name || !R.KINDS[d.kind] || !(d.rarity >= 0 && d.rarity <= 3) || !(d.stack >= 1) || !(d.value >= 0) || typeof d.desc !== 'string');
check('item table complete, gear registered', !bad1.length && R.def('work_coat')?.kind === 'gear' && R.def('scrap')?.kind === 'material', bad1.map(d => d.id).join());
check('every usable has an effect', ['medkit', 'stim', 'focus_tonic', 'shield_cell', 'repair_kit', 'cool_gel', 'pulse_cell'].every(id => typeof R.def(id).use === 'function'));

// stacking
check('add tops up then opens a stack', R.addItem('medkit', 4) === 4 && JSON.stringify(stacks('medkit')) === '[5,1]' && R.packUsed() === 2);
check('unknown and hold kinds refused', R.addItem('nope') === 0 && R.addItem('scrap', 3) === 0 && R.addItem('work_coat') === 0);

// use
G.player = { alive: true, hp: 20, maxHp: 100, focus: 0, focusMax: 60, charges: 1, chargeMax: 3, energy: .8, hot: true, ward: 0 };
let u = R.useItem('medkit');
check('medkit heals 45 and is spent', u.ok && G.player.hp === 65 && R.itemCount('medkit') === 5, JSON.stringify(u));
check('used from the smallest stack', JSON.stringify(stacks('medkit')) === '[5]');
G.player.hp = 100; u = R.useItem('medkit');
check('medkit refused at full health, not spent', !u.ok && R.itemCount('medkit') === 5);
R.addItem('cool_gel'); R.addItem('pulse_cell'); R.addItem('focus_tonic', 2); R.addItem('shield_cell');
check('coolant gel clears heat', R.useItem('cool_gel').ok && G.player.energy === 0 && !G.player.hot && R.itemCount('cool_gel') === 0);
check('pulse cell adds a charge', R.useItem('pulse_cell').ok && G.player.charges === 2);
check('tonic refused before the Hush', !R.useItem('focus_tonic').ok && R.itemCount('focus_tonic') === 2);
G.flags.hush = 1;
check('tonic restores focus once the Hush is known', R.useItem('focus_tonic').ok && G.player.focus === 40 && R.itemCount('focus_tonic') === 1);
check('shield cell on foot gives a shell', R.useItem('shield_cell').ok && G.player.ward === 50);
const ship = { owned: true, hull: 100, hullMax: 1000, shield: 0, shieldMax: 300 };
G.vehicles = [ship]; R.addItem('repair_kit');
check('patch kit repairs 40% of the owned ship', R.useItem('repair_kit').ok && ship.hull === 500 && !R.itemCount('repair_kit'));
G.mode = 'fly'; G.veh = ship; R.addItem('shield_cell');
check('shield cell at the helm refills the shield', R.useItem('shield_cell').ok && ship.shield === 300);
G.mode = 'foot'; G.veh = null;
check('nothing left to use', !R.useItem('stim').ok && !R.useItem('chit').ok);

// quest items, drop, sell
const before = R.packUsed();
check('quest item takes no slot and is unique', R.addItem('reed_whistle') === 1 && R.addItem('reed_whistle') === 0 && R.packUsed() === before && R.itemCount('reed_whistle') === 1);
check('quest item cannot be dropped or sold', R.dropItem('reed_whistle') === 0 && R.sellItem('reed_whistle') === 0 && R.itemCount('reed_whistle') === 1);
check('take removes a quest item', R.takeItem('reed_whistle') === 1 && !R.itemCount('reed_whistle'));
R.addItem('chit', 3); G.credits = 0;
const sold = R.sellItem('chit');
check('valuable sells for credits', sold > 0 && G.credits === sold && R.itemCount('chit') === 2);
check('drop removes from the pack', R.dropItem('chit', 5) === 2 && !R.itemCount('chit'));
check('supplies always sell under their price', ['medkit', 'stim', 'repair_kit', 'cool_gel', 'pulse_cell', 'shield_cell'].every(id => [.75, .8, 1, 1.25].every(m => R.itemSellPrice(id, m) < R.itemBuyPrice(id, m))));
G.credits = 1000;
check('buy charges and adds', R.buyItem('stim') && G.credits === 1000 - R.itemBuyPrice('stim') && R.itemCount('stim') === 1);

// sort merges split stacks
const st = R.rpgState(); st.bag.push({ id: 'medkit', n: 2 }, { id: 'stim', n: 1 });
R.sortPack();
check('sort merges and orders by kind and rarity', JSON.stringify(st.bag) === JSON.stringify([{ id: 'focus_tonic', n: 1 }, { id: 'stim', n: 2 }, { id: 'medkit', n: 5 }, { id: 'medkit', n: 2 }]), JSON.stringify(st.bag));

// overflow
R.rpgLoad(undefined);
for (let i = 0; i < 30; i++) R.give('work_coat');
const room = R.packRoom(), want = room * 5 + 10;
check('overflow adds only what fits', R.addItem('medkit', want) === want - 10 + 3 && R.packRoom() === 0, `${R.packRoom()}`);
check('full pack refuses gear and more stacks', R.give('work_coat') === false && R.addItem('chit') === 0 && R.itemFits('medkit') === 0);
check('full pack still takes a quest item', R.addItem('lamp_key') === 1);
G.cargo = { scrap: 2, coolant: 1 }; G.credits = 500;
check('bench refuses when the pack is full', !R.canCraft('medkits').ok && R.canCraft('medkits').why === 'Pack full');

// save and load
R.rpgLoad(undefined); R.addItem('medkit', 6); R.addItem('signet', 2); R.addItem('counting_cord'); R.give('work_coat');
const saved = JSON.stringify(R.rpgState().bag);
roundTrip();
check('save and load keep the pack', JSON.stringify(R.rpgState().bag) === saved && R.rpgState().inventory.length === 1);

// migration and bad data
R.rpgLoad({ xp: 600, inventory: [{ id: 'work_coat', slot: 'coat', uid: 3, rarity: 0, fx: { hpMax: 10 } }], equipped: { coat: 3 } });
check('save from before the pack: gear kept, two medkits added', R.itemCount('medkit') === 2 && R.equippedItem('coat')?.uid === 3 && R.rpgState().level > 1);
R.rpgLoad({ bag: [{ id: 'medkit', n: 9 }, { id: 'nope', n: 2 }, { id: 'scrap', n: 4 }, { id: 'stim', n: -3 }, { id: 'chit', n: 'x' }, null, { id: 'lamp_key', n: 4 }, { id: 'work_coat', n: 1 }] });
check('bad entries dropped, stacks clamped', JSON.stringify(R.rpgState().bag) === JSON.stringify([{ id: 'medkit', n: 5 }, { id: 'lamp_key', n: 1 }]), JSON.stringify(R.rpgState().bag));
const many = Array.from({ length: R.CAP }, (_, i) => ({ id: 'work_coat', slot: 'coat', uid: i + 1, rarity: 0, fx: {} }));
R.rpgLoad({ inventory: many, bag: [{ id: 'medkit', n: 3 }, { id: 'reed_whistle', n: 1 }] });
check('a full stash loads with no room for stacks but keeps quest items', R.rpgState().inventory.length === R.CAP && JSON.stringify(R.rpgState().bag) === '[{"id":"reed_whistle","n":1}]');
R.rpgLoad({ inventory: many });
check('a full stash from before the pack gets no medkits', !R.itemCount('medkit') && R.packRoom() === 0);

// sources
R.rpgLoad(undefined); G.cargo = {};
const zero = () => 0, one = () => .999;
const got = R.lootKill({ type: 'officer', kind: 'troop' }, zero);
check('a kill can leave a pack item', /Officer's signet/.test(got) && R.itemCount('signet') === 1, got);
check('an unlucky kill leaves none', !/signet|medkit|stim|chit/i.test(R.lootKill({ type: 'officer', kind: 'troop' }, one)));
const pay = R.lootJob('chapter', one);
check('a chapter always leaves a pack item', Object.keys(R.FINDS).length && R.rpgState().bag.some(e => R.JOBFINDS.chapter[1].includes(e.id)), pay);
G.cargo = { scrap: 2, coolant: 1 }; G.credits = 100;
const c = R.craft('medkits');
check('the bench makes medkits', c.ok && R.itemCount('medkit') === 4 && !G.cargo.scrap && G.credits === 100 - R.craftCost('medkits'), JSON.stringify(c));
check('every supply and find names a real item', [...Object.values(R.SUPPLIES).flat(), ...Object.values(R.FINDS).flatMap(r => r[1]), ...Object.values(R.JOBFINDS).flatMap(r => r[1])].every(id => R.def(id) && R.def(id).kind !== 'gear'));

console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
