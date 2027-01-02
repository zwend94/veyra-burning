// Every merchant, as data. commerce.js is the only thing that trades with them; a new world is more entries here, with
// its items and markets. Ids in economy.js GOODS are never stock: merchants with goods: true trade them as commodities.
import { WORKSHOP_BLADE_FORMS, BLADE_COMPONENTS, FRAME_ID } from './stillblade-forms.js';
import { REGIONAL_STOCK } from './item-families.js';
import * as R from './rpg.js';
import { GOODS } from './economy.js';
import {COMPACT_GLASSWAY_SHOP,COMPACT_EXCHANGE_SHOP} from './connected-worlds-plan.js';
import { ZENITH_ALL_SHOPS, zenithMerchant } from './zenith.js';

export const SPECS = ['general', 'outfitter', 'medical', 'food', 'blade', 'workshop', 'salvage', 'commodity', 'mechanic', 'dealer', 'boutique', 'artifact', 'underground', 'orbital'];
export const SERVICES = ['craft', 'repair', 'upgrade', 'hangar', 'vehicles', 'food'];
const all = new Map();
let shelf = null;

export const merchant = id => all.get(id) || null;
export const merchants = () => [...all.values()];
export const merchantRecipes = m => Object.values(R.RECIPES).filter(r=>r.at===m.who||m.recipes?.includes(r.id));
// whether any merchant ever puts this on the shelf: what can be bought never sells for near its value
export const stockedSomewhere = id => (shelf ||= new Set(merchants().flatMap(m => m.stock.map(e => e[0])))).has(id);

export function registerMerchant(def) {
  const bad = why => { throw new Error(`merchant ${def?.id}: ${why}`); };
  if (!def || typeof def.id !== 'string' || !def.id) bad('no id');
  if (all.has(def.id)) bad('id already registered');
  const m = { who: null, world: 'veyra', zone: 'city', shop: null, rep: null, mul: 1, buys: [], purse: 0, stock: [], goods: false, services: [], hidden: false, stall: false, ...def };
  if (!m.name || !m.place) bad('needs a name and a place');
  if (!SPECS.includes(m.spec)) bad('unknown spec');
  if (!R.FACTIONS.includes(m.faction) || (m.rep && !R.FACTIONS.includes(m.rep[0]))) bad('unknown faction');
  if (!(m.mul >= .95 && m.mul <= 1.4)) bad('price factor out of range');
  if (!Number.isFinite(m.purse) || m.purse < 0) bad('bad purse');
  if (m.recipes && (!m.services.includes('craft') || !Array.isArray(m.recipes) || new Set(m.recipes).size !== m.recipes.length || m.recipes.some(id => !Object.hasOwn(R.RECIPES,id)))) bad('unknown recipe or service');
  if (m.services.some(s => !SERVICES.includes(s))) bad('unknown service');
  m.stock = [...m.stock, ...(REGIONAL_STOCK.get(m.id)||[])];
  const seen = new Set();
  for (const [id, qty] of m.stock) {
    const d = R.def(id);
    if (!d) bad(`unknown item ${id}`);
    if (d.kind === 'quest' || d.kind === 'trade' || d.earned || Object.hasOwn(GOODS, id) || !(d.value > 0)) bad(`${id} cannot be stocked`);
    if (!Number.isInteger(qty) || qty < 1 || seen.has(id)) bad(`bad stock line ${id}`);
    seen.add(id);
  }
  all.set(m.id, m); shelf = null;
  return m;
}

for (const d of ZENITH_ALL_SHOPS) {
  const m = zenithMerchant(d);
  if (d.id === 's_zenith_outfitter') m.stock = [...m.stock, ...['standard', 'duet', 'counterpoise', 'bolster', 'cant', 'ballast', 'ember', 'tally', 'wardline', 'listener', 'convergence', 'vigil'].map(id => ['blade_frame_' + id, 1, { flag: 'blade' }]), ...WORKSHOP_BLADE_FORMS.map(f=>[FRAME_ID(f),1,{flag:'blade'}]), ...BLADE_COMPONENTS.map(d=>[d.id,1,{flag:d.req.flag}])];
  registerMerchant(m);
}

// ---------------------------------------------------------------- the city and the orbit
// 'medkit:4 needle' -> [['medkit', 4], ['needle', 1]]
const S = text => text.split(' ').map(t => { const [id, n] = t.split(':'); return [id, +n || 1]; });
const when = (c, text) => S(text).map(e => [...e, c]);
const blade = text => when({ flag: 'blade' }, text);
// id, shop name, spec, place, faction, price factor, purse, kinds bought at dealer rate, stock. An id starting s_ is a new stall
function M(id, name, spec, place, faction, mul, purse, buys, stock, more) {
  registerMerchant({ id, who: id, name, spec, place, faction, mul, purse, buys: buys.split(' '), stock, stall: id.startsWith('s_'), ...more });
}
// The registry gives the id 'plating' to the slab-plating fitting; the material is stocked once it has the id back
const hullPlate = R.def('plating')?.kind === 'material' ? S('plating:8') : [];
const slabFit = R.def('mod_plating') ? S('mod_plating') : [];
const orbit = { zone: 'space' };

// A real local street-market counter in the surveyed Exchange neighborhood.
M('s_exchange_provisions','Exchange Provisions','food','anchorage','traders',1,250,'food drink',S('steam_bun:8 bitterleaf:6 black_fizz:8'),{keeper:'Meri Voss',spot:COMPACT_EXCHANGE_SHOP,services:['food']});
M('s_glassway_provisions','Glassway Provisions','food','glass','traders',1,250,'food drink',S('steam_bun:8 glass_candy:6 night_coffee:4'),{keeper:'Glassway counter',spot:COMPACT_GLASSWAY_SHOP,services:['food']});

// The Dominion Quarter's counters (js/metro-plan.js COUNTERS)
M('s_still_table','The Still Table','food','legation','traders',1.15,500,'food drink',S('saltroot_stew:6 compass_pie:5 sunfruit:4 culvert_tea:6'),{keeper:'Host Oren',spot:[-1489,180,-1137.2],services:['food']});
M('s_envoy_tailor','Envoy Tailoring','boutique','legation','traders',1.25,3000,'collectible trinket apparel',S('look_vermilion soft_soles duster'),{keeper:'Tailor Ysolt',spot:[-1462,180,-1137.2]});
M('s_nine_bells','Nine Bells Tea','food','legation','traders',1,300,'food drink',S('culvert_tea:12 bitterleaf:8 steam_bun:8 glass_candy:6'),{keeper:'Nine Bells counter',spot:[-1490,180,-1102.8],services:['food']});
M('s_count_kiosk','Count Kiosk','food','concord','dominion',1.1,250,'food drink',S('steam_bun:8 black_fizz:8 night_coffee:6'),{keeper:'Kiosk clerk',spot:[-1626,180,-1389]});
M('s_lamp_stall','Lamp Stall','food','tacet','traders',.95,200,'food drink',S('culvert_tea:8 bitterleaf:8 sunfruit:6'),{keeper:'Lamp seller',spot:[-1776,180,-1019]});

// Halden
M('odessa', 'Odessa\'s Repair Bay', 'mechanic', 'halden', 'kindling', 1, 1400, 'material component ship module', [...S('repair_kit:4 shield_cell:3 dock_resin:6 needle deflector plate_mod screen_mod cargo_net work_coat rotary coldbore featherlight quickscreen evencore quickcoil smuggler skimfield'), ...when({ rep: ['kindling', 15] }, 'aegis_coat')], { services: ['craft', 'upgrade', 'repair', 'hangar'] });
M('brannik', 'The Broken Compass', 'food', 'halden', 'traders', 1, 250, 'food drink', S('compass_pie:6 steam_bun:8 dock_stout:10 black_fizz:10'), { services: ['food'] });
M('quill', 'Quill Arms', 'outfitter', 'halden', 'traders', 1.05, 2200, 'weapon component', [...S('cool_gel:8 pulse_cell:8 medkit:3 gun_coil:4 coil_mod choke_mod feed_mod marks_lens'), ...when({ rep: ['traders', 5] }, 'rack_feed')], { services: ['craft', 'upgrade'] });
M('sable', 'Sable Clinic', 'medical', 'halden', 'syndicate', 1.05, 600, 'medical', S('medkit:6 stim:3 coag_spray:6 knit_gel:3 nerve_patch:2'));
M('s_halden', 'Croy\'s Corner Store', 'general', 'halden', 'traders', 1, 500, 'food drink utility', [...S('steam_bun:6 bitterleaf:6 medkit:2 cool_gel:3 boost_charge:2 work_boots dust_goggles lucky_chit look_ash'), ...when({ freed: true }, 'compass_pie:3')], { keeper: 'Hanne Croy' });

// Glass Market
M('ngozi', 'Ngozi Trading Co', 'commodity', 'glass', 'traders', 1, 900, 'food component', [...S('saltroot_stew:4 glass_candy:8 bitterleaf:8 weave_fibre:10 duster'), ...when({ member: ['traders', 2] }, 'tra_charm')], { goods: true });
M('pim', 'Pim\'s Noodles', 'food', 'glass', 'syndicate', .95, 200, 'food', [...S('noodle_bowl:12 steam_bun:8 black_fizz:8 glass_candy:4'), ...when({ freed: true }, 'saltroot_stew:4')], { services: ['food'] });
M('cassius', 'Cassius Motors', 'dealer', 'glass', 'traders', 1.15, 5000, 'module ship artifact', S('sprint vanes lance scanner roll_gyro jet_mod boost_charge:4 courier regatta gimbal trim snaplock autoloader courtfire courtveil crowncore houseeye heirloomcoil reactive'), { services: ['vehicles', 'hangar'] });
M('s_boutique', 'The Gilt Hanger', 'boutique', 'glass', 'traders', 1.2, 2500, 'collectible trinket apparel', S('look_orchid soft_soles reed_charm runner_coat glass_candy:6'), { keeper: 'Sefa Marrow' });

// Canopy Gardens
M('marsh', 'The Glasshouse', 'medical', 'canopy', 'traders', 1, 700, 'medical component', [...S('botanicals:12 sunfruit:8 coag_spray:4 knit_gel:2 bitterleaf:6 focus_tonic:2 saint_coil'), ...when({ freed: true }, 'nerve_patch:2')]);
M('s_canopy', 'Terrace Provisions', 'food', 'canopy', 'traders', 1.1, 350, 'food drink', S('sunfruit:6 saltroot_stew:5 compass_pie:4 quiet_salts:2 medic_coat'), { keeper: 'Ilo Fenwright' });

// The Sump and under it
M('grist', 'Grist\'s Scrap', 'salvage', 'sump', 'syndicate', 1, 1200, 'material salvage component', S('repair_kit:3 cool_gel:5 scrap:20 dock_resin:8 circuit:4 salvage_coat dredge_magnet'), { shop: 'gristshed', services: ['craft'], scrapper: true });
M('moth', 'Moth\'s Exchange', 'underground', 'sump', 'syndicate', 1.15, 3500, 'salvage collectible trinket', [...S('stim:4 focus_tonic:3 medkit:4 vacuum_gin:3 nerve_patch:3 clean_papers duel_grip bore_mod'), ...when({ member: ['syndicate', 2] }, 'syn_grip')], { goods: true, hidden: true });
M('s_sump', 'Penny\'s Barrow', 'salvage', 'sump', 'syndicate', .95, 600, 'salvage trinket material', [...S('smoked_eel:5 scrap:10 circuit:3 brawl_grip cord_grip'), ...blade('plain_key blade_frame_standard blade_frame_duet blade_frame_ember'), ...when({ freed: true }, 'stim:2')], { keeper: 'Rook Penny' });
M('brine', 'The Choir\'s Table', 'underground', 'sumpward', 'syndicate', 1.15, 2800, 'salvage collectible', [...S('focus_tonic:3 shield_cell:3 repair_kit:3 smoked_eel:4 overload_mod'), ...blade('ember_grip')], { hidden: true });
M('pellam', 'Pellam\'s Tea and Lamps', 'food', 'cross', 'traders', .95, 200, 'food drink', S('culvert_tea:12 bitterleaf:8 steam_bun:5 quiet_salts:3'));
M('tibbet', 'The Brass Hand Back Table', 'underground', 'stillwater', 'syndicate', 1.15, 2800, 'collectible trinket salvage', S('medkit:4 stim:2 cool_gel:4 gun_coil:3 sink_mod glass_key'), { hidden: true });
M('vessa', 'Dredge Stores', 'general', 'silt', 'traders', 1, 1100, 'salvage material component', [...S('ore:20 scrap:12 culvert_tea:8 weave_fibre:6 repair_kit:2'), ...blade('tether_key blade_frame_tally'), ...when({ flag: 'ug_floor' }, 'choir_sheet'),
  ...when({ flag: 'ug_ending_bell' }, 'cool_gel:4'),
  ...when({ flag: 'ug_ending_treaty' }, 'medkit:4'),
  ...when({ flag: 'ug_ending_floor' }, 'dock_stout:6')], { goods: true });
M('sprat', 'Sprat\'s Sorting Tin', 'salvage', 'silt', 'traders', .95, 300, 'trinket salvage', S('circuit:4 smoked_eel:3 glass_candy:3 lucky_chit'));
M('lusk', 'Lusk\'s Counter', 'underground', 'deeps', 'syndicate', 1.2, 3000, 'collectible artifact', [...S('vacuum_gin:6 clean_papers nerve_patch:3 stim:2 choir_key'), ...when({ story: 3 }, 'soft_soles')], { goods: true, hidden: true });
M('mabry', 'Mabry\'s Stall', 'food', 'footings', 'traders', .95, 350, 'food salvage', S('noodle_bowl:8 smoked_eel:5 dock_stout:5 scrap:6 key_blank'));

// Keelside, Foundry, Anchorage, Pier
M('cobb', 'Cobb\'s Spares', 'mechanic', 'keelside', 'traders', 1.05, 1800, 'material salvage module ship', S('ablative longburn rack flak coolant_loop ablator_mod dock_resin:6 circuit:6 yardthrust tug cutter shrapnel slug ramprow bulwark hotcore picketeye purgecoil magazine haulframe convoyward'), { goods: true, shop: 'cobbspares' });
M('brisk', 'Brisk\'s Soup Deck', 'food', 'keelside', 'traders', .95, 250, 'food', [...S('saltroot_stew:8 noodle_bowl:6 dock_stout:6 culvert_tea:4'), ...when({ freed: true }, 'compass_pie:4')], { services: ['food'] });
M('s_workshop', 'Tapping Floor Workshop', 'workshop', 'foundry', 'traders', 1, 1400, 'material component weapon', [...S('scrap:18 gun_coil:4 dock_resin:6 key_blank:2 tuned_grip'), ...blade('heavy_key blade_frame_ballast blade_frame_counterpoise blade_frame_wardline'), ...hullPlate, ...slabFit, ...when({ freed: true }, 'yard_patch:3')], { keeper: 'Tamber Oss' });
M('s_chandler', 'Berth Seven Chandlery', 'orbital', 'anchorage', 'traders', 1.05, 1500, 'material utility component', [...S('boost_charge:5 repair_kit:4 shield_cell:3 night_coffee:5 weave_fibre:10 mag_boots pilot_visor'), ...when({ freed: true }, 'missile_pod:2')], { keeper: 'Bosun Reddy' });
M('s_pier', 'Lulu\'s Sweet Booth', 'food', 'pier', 'traders', 1.1, 400, 'food trinket collectible', [...S('glass_candy:12 compass_pie:4 black_fizz:8 look_pier'), ...when({ freed: true }, 'sunfruit:5')], { keeper: 'Lulu Vantry' });

// Collegium, Ward, Court, the Hollow
M('wenna', 'Long Library Desk', 'artifact', 'collegium', 'traders', 1.1, 4500, 'artifact collectible', [...S('sense_band quiet_grip bitterleaf:4'), ...blade('mirror_key blade_frame_cant blade_frame_bolster blade_frame_listener'), ...when({ freed: true }, 'focus_tonic:2')]);
M('s_ward', 'Visitors\' Commissary', 'general', 'ward', 'dominion', 1.15, 600, 'utility medical', [...S('steam_bun:6 black_fizz:4 coag_spray:5 medkit:3 shield_cell:2 duster'), ...when({ freed: true }, 'knit_gel:2'), ...when({ member: ['dominion', 2] }, 'dom_coat')], { keeper: 'Clerk Mossop' });
M('s_court', 'Carraway and Daughters', 'boutique', 'court', 'dominion', 1.35, 6000, 'collectible artifact apparel', [...S('look_vermilion court_grip leapers'), ...when({ rep: ['traders', 15] }, 'founder_seal'), ...when({ freed: true }, 'quiet_salts:2')], { keeper: 'Ysolde Carraway' });
M('s_hollow', 'The Offering Bowl', 'artifact', 'hollow', 'traders', 1, 1500, 'artifact', S('quiet_salts:3 focus_tonic:3 culvert_tea:3 reed_charm'), { keeper: 'The Bowl Keeper', hidden: true });

// Sky platforms
M('orlo', 'Orlo\'s Barge', 'general', 'drift', 'traders', 1.2, 2000, 'collectible trinket salvage', [...S('bitterleaf:6 vacuum_gin:3 night_coffee:4 weave_fibre:6'), ...blade('swift_key')]);
M('vane', 'Tether Pad Stores', 'orbital', 'tether', 'traders', 1.1, 900, 'utility module ship', S('boost_charge:6 night_coffee:6 repair_kit:4 missile_pod:3 patcher rack_mod caravan recirc linked deepwell surgecore widegaze surgecoil mendrig'));
M('kettle', 'Skein Rig Stores', 'workshop', 'skein', 'traders', 1.05, 1200, 'material component', S('ore:16 gun_coil:3 circuit:4 weave_fibre:5 boost_rig'));
M('s_earshot', 'Static Joss', 'underground', 'earshot', 'syndicate', 1.25, 1800, 'salvage material', S('circuit:8 missile_pod:2 clean_papers seeker_mod'), { keeper: 'Joss', hidden: true });

// Orbit
M('trader', 'Cinder Dock Exchange', 'commodity', 'cinder', 'traders', 1.05, 2500, 'material component salvage', S('boost_charge:4 repair_kit:3 scrap:15 deflector cargo'), { ...orbit, goods: true });
M('bar', 'Sallow\'s Bar', 'food', 'cinder', 'traders', 1.1, 300, 'food drink', S('vacuum_gin:4 dock_stout:8 night_coffee:8 compass_pie:4'), { ...orbit, services: ['food'] });
M('hob', 'Dockmaster\'s Locker', 'mechanic', 'cinder', 'traders', 1.05, 2000, 'module ship material', S('yard_patch:3 missile_pod:5 patcher cargo rack boost_rig shield_relay honeycomb ceramic cycler coolcore sinkcore farscan longwave slipcoil pilotcoil dampers warheads stewardbay hardlight firecontrol'), { ...orbit, services: ['repair'] });
// The counter aboard your own capital ship (capital-services.js); charted only once you have used it.
M('capital_stores', 'Ship\'s Stores', 'general', 'owned-capital-berth', 'traders', 1.15, 900, 'material component', S('medkit:6 repair_kit:5 pulse_cell:4 boost_charge:3 steam_bun:6 night_coffee:6'), { ...orbit, hidden: true, services: ['craft', 'upgrade', 'repair'] });
M('quartermaster', 'Long Patience Stores', 'orbital', 'patience', 'kindling', .95, 2500, 'utility ship weapon', [...S('medkit:6 repair_kit:5 pulse_cell:6 yard_patch:2 missile_pod:6 targeter_mod skip_bank'), ...when({ rep: ['kindling', 15] }, 'cell_mod'), ...when({ member: ['kindling', 2] }, 'kin_rack')], { ...orbit, rep: ['kindling', 0] });
