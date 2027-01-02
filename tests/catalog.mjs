// The item registry without a browser: node tests/catalog.mjs (prints ok or FAIL lines, exits 1 on failure)
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G } = await import('../js/core.js');
const R = await import('../js/rpg.js');
const C = await import('../js/catalog.js');
const { MODS } = await import('../js/fleet.js');
const { stow, unstow, upgrade } = await import('../js/saves.js');

let bad = 0;
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const clone = v => JSON.parse(JSON.stringify(v));
G.mode = 'foot'; G.flags = {}; G.cargo = {}; R.rpgLoad(undefined);

const defs = Object.values(R.DEFS), count = k => defs.filter(d => d.kind === k).length;
const listed = [...C.CONSUMABLES, ...C.PARTS, ...C.VALUABLES, ...C.GOODS_ADDED, ...C.GEAR].map(d => d.id);
check('at least 100 item definitions', defs.length >= 100, `${defs.length}`);
console.log('     by kind: ' + Object.keys(R.KINDS).map(k => `${k} ${count(k)}`).join(', ') + `, all ${defs.length}`);
check('no id is defined twice', new Set(listed).size === listed.length && defs.length === new Set(defs.map(d => d.id)).size && listed.every(id => R.def(id)), listed.filter((id, i) => listed.indexOf(id) !== i).join());
const broken = defs.filter(d => !d.id || !d.name || !R.KINDS[d.kind] || !d.sub || !(d.rarity >= 0 && d.rarity <= 4) || !(d.stack >= 1) || !(d.value >= 0) || !d.desc);
check('every item has name, lore, kind, subcategory, rarity, stack and value', !broken.length, broken.map(d => d.id).join());
check('no two items share a name', new Set(defs.map(d => d.name)).size === defs.length, defs.map(d => d.name).filter((n, i, a) => a.indexOf(n) !== i).join());
const gear = Object.values(R.ITEMS);
const {GROUND_WEAPON_SLOTS,WEAPON_SLOT_BY_INDEX,groundWeaponProfile}=await import('../js/ground-weapon-profiles.js');
const badfx = gear.filter(g => !GROUND_WEAPON_SLOTS.includes(g.slot) && (!Object.keys(g.fx).length || Object.keys(g.fx).some(k => !R.STATS[k])));
check('every nonweapon piece of gear changes a real stat', !badfx.length, badfx.map(g => g.id).join());
const invalidWeapons=gear.filter(g=>GROUND_WEAPON_SLOTS.includes(g.slot)).filter(g=>{
  const w=R.weaponItemInfo(g),profile=groundWeaponProfile(WEAPON_SLOT_BY_INDEX.indexOf(g.slot),w);
  return !w||!profile||!Number.isFinite(profile.dmg)||!(profile.dmg>0)||!(profile.cd>0)||!(profile.heat>0)||Object.keys(g.fx).some(k=>!R.STATS[k])||R.def(g.id)?.weapon?.tier!==w.tier;
});
check('physical weapons use a real selected gameplay profile and canonical registry metadata',!invalidWeapons.length,invalidWeapons.map(g=>g.id).join());
const badreq = defs.filter(d => d.req && Object.keys(d.req).some(k => !['level', 'flag', 'faction', 'skill'].includes(k)) || d.req?.faction && !R.FACTIONS.includes(d.req.faction[0]));
check('requirements name real things', !badreq.length, badreq.map(d => d.id).join());
check('every priced ship fitting is in the registry', Object.entries(MODS).filter(([, m]) => m.price).every(([id]) => Object.values(R.DEFS).some(d => d.kind === 'module' && d.mod === id)));
check('a ship fitting does not take a material\'s id', Object.keys(R.MATERIALS).every(id => R.def(id)?.kind !== 'module') && R.def('plating')?.kind === 'material' && R.def('mod_plating')?.mod === 'plating');

// every consumable does something when it should
const ship = () => ({ owned: true, hull: 100, hullMax: 1000, shield: 0, shieldMax: 300, boost: .2, missiles: 0, fit: { rack: 6 } });
const ready = () => { G.flags = { hush: 1, blade: 1 }; G.player = { alive: true, hp: 10, maxHp: 100, focus: 0, focusMax: 60, charges: 0, chargeMax: 3, energy: .9, hot: true, ward: 0 }; G.vehicles = [ship()]; G.heat = 3; G.api = { lowerHeat: n => { G.heat = Math.max(0, G.heat - n); return true; } }; R.rpgLoad(undefined); R.rpgState().bag = []; };
const dud = [];
for (const d of defs.filter(d => d.kind === 'use')) {
  ready(); R.addItem(d.id, 1);
  const before = JSON.stringify([G.player, G.vehicles, G.heat, R.rpgState().buffs]), r = R.useItem(d.id);
  if (!r.ok || R.itemCount(d.id) || JSON.stringify([G.player, G.vehicles, G.heat, R.rpgState().buffs]) === before) dud.push(`${d.id}:${r.why || r.msg}`);
  if (d.fx && Object.entries(d.fx).some(([k, v]) => k === 'buff' && Object.keys(v.fx).some(s => !R.STATS[s]))) dud.push(d.id + ':stat');
}
check('every consumable has an effect and is spent', !dud.length, dud.join(' '));

// buffs
ready(); R.addItem('dock_stout'); const taken = R.stat('dmgTaken'); R.useItem('dock_stout');
check('a drink changes a stat while it lasts', R.stat('dmgTaken') < taken);
R.tickBuffs(80); check('still on before it runs out', R.stat('dmgTaken') < taken);
check('and wears off', R.tickBuffs(20) === 'Dockside stout' && R.stat('dmgTaken') === taken);
for (const id of ['black_fizz', 'bitterleaf', 'night_coffee', 'culvert_tea']) { R.addItem(id); R.useItem(id); }
check('three effects at most, the oldest dropped', R.rpgState().buffs.length === 3 && !R.rpgState().buffs.some(b => b.id === 'black_fizz'));

// gear: slots, effects, requirements
G.flags = {}; R.rpgLoad(undefined);
const spread = R.stat('gunSpread'), hold = R.holdSize();
const g = R.give('dust_goggles'), net = R.give('cargo_net'), seal = R.give('founder_seal'), bell = R.give('mute_bell');
check('new slots equip and apply', R.equip(g.uid) === 'visor' && R.stat('gunSpread') < spread && R.equip(net.uid) === 'rig' && R.holdSize() === hold + 4);
check('standing is required', R.equip(seal.uid) === false && /standing/.test(R.unmet(R.def('founder_seal').req)));
R.rpgState().standing.traders = 20; check('and then enough', R.equip(seal.uid) === 'charm');
check('level and flag are required', R.equip(bell.uid) === false);
check('legendary gear is rarity 4 with a finite price', bell.rarity === 4 && Number.isFinite(R.sellValue(bell)) && Number.isFinite(R.sellPrice(bell, 1)));
const rolled = new Set(); let odd = [];
for (let s = 0; s < 3000; s++) for (const slot of ['blade', 'grip', 'gun', 'coat', 'ship']) { const it = R.rollItem(slot, s, s % 4); rolled.add(it.id); if (R.ITEMS[it.id].drop === false || !Number.isFinite(R.sellValue(it))) odd.push(it.id); }
check('shop-only gear never drops, legendaries still do', !odd.length && rolled.has('first_key') && rolled.has('choir_mod'), odd.slice(0, 3).join());

// persistence, and staying safe in builds from before the catalog
G.flags = {}; R.rpgLoad(undefined); R.addItem('compass_pie', 3); R.addItem('black_fizz'); const visor = R.give('dust_goggles'), coat = R.give('work_coat'); R.equip(visor.uid); R.equip(coat.uid);
R.rpgState().quick = ['compass_pie', '', ''];
G.flags.homes = { own: ['sump'], gear: [R.cleanGear(R.ITEMS.work_boots)], bag: [{ id: 'liner_bell', n: 1 }, { id: 'chit', n: 2 }], coat: 'rust' };
const snap = () => ({ v: 2, story: 1, rpgx: { rpg: R.rpgSave() }, flags: G.flags, credits: 5 });
const live = JSON.stringify([G.flags, R.rpgState()]), stored = stow(snap());
check('saving leaves the running game alone', JSON.stringify([G.flags, R.rpgState()]) === live);
const legacyIds = [...stored.rpgx.rpg.bag, ...stored.flags.homes.bag].map(e => e.id);
check('new things are moved out of the fields an older build rewrites', !legacyIds.includes('compass_pie') && !legacyIds.includes('liner_bell') && !stored.rpgx.rpg.inventory.some(i => i.slot === 'visor') && !stored.flags.homes.gear.length && stored.flags.ext.bag.length === 2);
const back = unstow(upgrade(clone(stored), { kestrel: 1 }), R.CAP);
G.flags = back.flags; R.rpgLoad(back.rpgx.rpg);
check('and come back with nothing doubled or lost', R.itemCount('compass_pie') === 3 && R.itemCount('black_fizz') === 1 && R.itemCount('medkit') === 2 && R.rpgState().inventory.length === 2 && R.equippedItem('visor')?.id === 'dust_goggles' && R.equippedItem('coat')?.id === 'work_coat' && R.rpgState().quick[0] === 'compass_pie' && back.flags.homes.gear.length === 1 && back.flags.homes.bag.length === 2 && !back.flags.ext, JSON.stringify([R.rpgState().bag, R.rpgState().equipped]));
// an older build filled the pack in the meantime
const full = clone(stored); full.rpgx.rpg.inventory = Array.from({ length: R.CAP - full.rpgx.rpg.bag.length }, (_, i) => ({ id: 'work_coat', slot: 'coat', uid: 100 + i, rarity: 0, fx: {} }));
const over = unstow(upgrade(full, { kestrel: 1 }), R.CAP);
check('what no longer fits goes to the locker', over.flags.locker.gear.length === 1 && over.flags.locker.bag.length === 2);
// a full pack with quest items aboard: they take no slot, so nothing worn is pushed into the locker
{
  const pack = Array.from({ length: R.CAP - 2 }, (_, i) => ({ id: 'work_coat', slot: 'coat', uid: i + 1 }));
  const o = { rpgx: { rpg: { inventory: pack, bag: [{ id: 'lamp_key', n: 1 }, { id: 'reed_whistle', n: 1 }], equipped: {}, uid: 99 } }, flags: { ext: { gear: [{ id: 'work_boots', slot: 'boots', uid: 200 }, { id: 'dust_goggles', slot: 'visor', uid: 201 }], equipped: { boots: 200, visor: 201 } } } };
  const got = unstow(o, R.CAP, e => R.def(e?.id)?.kind !== 'quest');
  check('quest items do not count against the pack when new gear comes back', got.rpgx.rpg.equipped.boots === 200 && got.rpgx.rpg.equipped.visor === 201 && !got.flags.locker.gear.length);
  const full = { flags: { homes: { gear: Array.from({ length: 160 }, () => ({ id: 'work_coat', slot: 'coat' })), bag: [] }, ext: { homeGear: [{ id: 'work_boots', slot: 'boots' }], homeBag: [{ id: 'steam_bun', n: 2 }] } } };
  const over = unstow(full, R.CAP);
  check('what a full stash has no room for waits in the locker', over.flags.homes.gear.length === 160 && !over.flags.homes.bag.length && over.flags.locker.gear.length === 1 && over.flags.locker.bag.length === 1);
}
check('a save from before the catalog loads unchanged', JSON.stringify(unstow({ rpgx: { rpg: { bag: [{ id: 'medkit', n: 1 }] } }, flags: {} }, R.CAP)) === '{"rpgx":{"rpg":{"bag":[{"id":"medkit","n":1}]}},"flags":{}}');
let thrown = '';
for (const junk of [{ ext: 'x' }, { ext: { gear: 'x', bag: [null, 3], equipped: 7, homeGear: {} }, homes: 'no' }, { ext: {}, locker: [] }]) { try { const s = unstow(upgrade({ v: 2, story: 0, rpgx: { rpg: { inventory: 'x', bag: null } }, flags: junk }, { kestrel: 1 }), R.CAP); R.rpgLoad(s.rpgx.rpg); } catch (e) { thrown = e.message; } }
check('malformed stored belongings do not crash a load', !thrown, thrown);

console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
