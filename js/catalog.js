import { EXPANDED_GEAR, EXPANDED_CONSUMABLES, GROUND_GEAR } from './item-families.js';
import { ALL_BLADE_FORMS as BLADE_FORMS, BLADE_COMPONENTS, FRAME_ID } from './stillblade-forms.js';
import { UTILITY_PROGRESSION_GEAR } from './utility-progression-gear.js';
// Item content beyond the first set: data only, no imports. inventory.js registers the pack items, trade goods and
// outfits, rpg.js the gear, and commerce.js decides who sells what from the tags. Effects use rpg.js STATS keys only.

// ---------------------------------------------------------------- consumables
// fx: heal (health), focus, cool (gun heat), heat (wanted levels off), hull (share of ship hull), boost, missiles, buff {secs, fx}
const C = (id, sub, rarity, stack, value, name, fx, desc, tags, req) => ({ id, kind: 'use', sub, rarity, stack, value, name, fx, desc, tags, ...(req && { req }) });
export const CONSUMABLES = [
  C('steam_bun', 'food', 0, 8, 8, 'Steam bun', { heal: 15 }, 'Sold from a tin drum. Restores 15 health.', ['food', 'general']),
  C('noodle_bowl', 'food', 0, 6, 16, 'Sump noodles', { heal: 28 }, 'Hot and mostly identifiable. Restores 28 health.', ['food']),
  C('compass_pie', 'food', 0, 5, 30, 'Compass pie', { heal: 45 }, 'Four fillings, one for each point. Restores 45 health.', ['food']),
  C('saltroot_stew', 'food', 0, 4, 36, 'Saltroot stew', { heal: 20, buff: { secs: 120, fx: { hpRegen: 8 } } }, 'Restores 20 health, and you mend faster for two minutes.', ['food']),
  C('smoked_eel', 'food', 1, 4, 48, 'Smoked drain eel', { heal: 30, buff: { secs: 90, fx: { dmgTaken: -.1 } } }, 'Restores 30 health and toughens you for a while. Do not ask which drain.', ['food', 'underground']),
  C('sunfruit', 'food', 1, 5, 40, 'Canopy sunfruit', { heal: 25, buff: { secs: 120, fx: { focusRegen: 3 } } }, 'Grown under real glass. Restores 25 health and steadies focus.', ['food', 'medical']),
  C('glass_candy', 'food', 0, 8, 22, 'Glass candy', { buff: { secs: 90, fx: { dashCooldown: -.2 } } }, 'Cracks on the teeth. You dash more often for a minute and a half.', ['food', 'general']),

  C('black_fizz', 'drink', 0, 6, 18, 'Black fizz', { cool: 1, buff: { secs: 90, fx: { gunSpread: -.2 } } }, 'Very cold. Clears gun heat and steadies your aim.', ['food', 'general']),
  C('dock_stout', 'drink', 0, 6, 20, 'Dockside stout', { buff: { secs: 90, fx: { dmgTaken: -.12, gunSpread: .15 } } }, 'You feel less. You also aim less.', ['food']),
  C('vacuum_gin', 'drink', 1, 3, 60, 'Vacuum gin', { heat: 1 }, 'You walk as if you had nowhere to be. One less wanted level.', ['food', 'underground']),
  C('bitterleaf', 'drink', 0, 6, 16, 'Bitterleaf tea', { buff: { secs: 150, fx: { focusRegen: 4 } } }, 'Focus returns faster for a while.', ['food', 'general']),
  C('night_coffee', 'drink', 1, 6, 30, 'Night-shift coffee', { buff: { secs: 180, fx: { shipRegen: .25, lockTime: -.2 } } }, 'For long flights: shields return sooner and missiles lock faster.', ['food', 'orbital']),
  C('culvert_tea', 'drink', 0, 6, 12, 'Culvert tea', { heal: 10, buff: { secs: 180, fx: { hpRegen: 4 } } }, 'Mostly hot. A little health now and more over time.', ['food']),

  C('coag_spray', 'medical', 0, 6, 34, 'Coagulant spray', { heal: 30 }, 'Fast and stinging. Restores 30 health.', ['medical', 'general']),
  C('knit_gel', 'medical', 1, 4, 95, 'Knitting gel', { buff: { secs: 30, fx: { hpRegen: 22 } } }, 'Closes wounds while you keep moving: heavy regeneration for 30 seconds.', ['medical']),
  C('nerve_patch', 'medical', 1, 4, 100, 'Nerve patch', { buff: { secs: 60, fx: { dmgTaken: -.22 } } }, 'You notice a great deal less for one minute.', ['medical', 'underground']),
  C('quiet_salts', 'medical', 1, 4, 80, 'Quiet salts', { focus: 30 }, 'Held under the nose. Restores 30 focus.', ['medical', 'blade'], { flag: 'hush' }),

  C('clean_papers', 'utility', 2, 1, 420, 'Clean papers', { heat: 2 }, 'A spotless history, good once. Two wanted levels off.', ['underground']),
  C('yard_patch', 'utility', 2, 2, 340, 'Yard patch crate', { hull: .8 }, 'What the carrier yards use. Restores 80% of your ship\'s hull.', ['mechanic', 'orbital']),
  C('boost_charge', 'utility', 0, 4, 70, 'Boost charge', { boost: 1 }, 'Refills your ship\'s boost in one go.', ['mechanic', 'orbital', 'general']),
  C('missile_pod', 'utility', 1, 4, 160, 'Missile pod', { missiles: 3 }, 'Three missiles, slung in by hand. Use at the helm.', ['mechanic', 'orbital']),
];

// ---------------------------------------------------------------- crafting components: stacks in the pack
const P = (id, rarity, value, name, desc, tags, acquisition) => ({ id, kind: 'part', sub: 'component', rarity, stack: 20, value, name, desc, tags, ...(acquisition && { acquisition }) });
export const PARTS = [
  P('weave_fibre', 0, 18, 'Weave fibre', 'Sail offcuts, good for coats and straps.', ['workshop', 'general']),
  P('dock_resin', 0, 22, 'Dock resin', 'Sets hard, smells for a week.', ['workshop', 'salvage']),
  P('circuit', 0, 32, 'Salvaged circuit', 'Scorched on one side, honest on the other.', ['salvage', 'workshop']),
  P('botanicals', 0, 26, 'Canopy botanicals', 'Leaves that medics pretend to understand.', ['medical']),
  P('drainhound_hide', 0, 24, 'Drain-hound hide', 'Tough pale hide recovered from a fallen underworld hunter; traders can use it for straps.', [], 'corpse loot'),
  P('gun_coil', 1, 48, 'Gun coil', 'Wound copper with a licence number filed off.', ['outfitter', 'workshop']),
  P('key_blank', 2, 170, 'Keystone blank', 'Uncut stone that already wants to hum.', ['blade']),
  P('old_alloy', 2, 230, 'Listener alloy', 'Metal from before the Dominion. It does not rust and will not say why.', ['artifact']),
];

// ---------------------------------------------------------------- salvage, artifacts, collectibles: dealers pay for them
const V = (id, sub, rarity, stack, value, name, desc, tags) => ({ id, kind: 'valuable', sub, rarity, stack, value, name, desc, tags });
export const VALUABLES = [
  V('liner_brass', 'salvage', 0, 10, 60, 'Liner brass', 'A fitting off the crashed liner. Scrap to some, history to Grist.', ['salvage']),
  V('spent_core', 'salvage', 1, 5, 140, 'Spent drive core', 'Still warm in the way you hope is normal.', ['salvage', 'mechanic']),
  V('collar_badge', 'salvage', 0, 10, 90, 'Dominion collar badge', 'Stamped in runs of thousands. Some people collect the low numbers.', ['salvage', 'underground']),
  V('founding_coin', 'artifact', 2, 10, 300, 'Founding coin', 'Struck when Veyra had one district and a shorter name.', ['artifact']),
  V('sky_chart', 'artifact', 1, 5, 220, 'Paper sky chart', 'Somebody drew the belt by hand, and got most of it right.', ['artifact']),
  V('choir_sheet', 'collectible', 1, 5, 130, 'Choir hymn sheet', 'The third verse has been crossed out, hard.', ['artifact', 'underground']),
  V('liner_bell', 'artifact', 3, 2, 700, 'Liner bell', 'The bell of the ship Keelside is built on.', ['artifact']),
  V('listener_mask', 'artifact', 4, 1, 1400, 'Listener memorial mask', 'A face with no mouth and very large ears. Dealers lower their voices.', ['artifact']),
  V('rank_cord', 'collectible', 2, 5, 260, 'Silencer rank cord', 'Violet thread, three knots. Nobody gives these up politely.', ['artifact', 'underground']),
  V('glass_orchid', 'collectible', 2, 3, 350, 'Glass orchid', 'A Canopy bloom preserved mid-opening.', ['artifact']),
];

// ---------------------------------------------------------------- gear. drop: false pieces are bought, crafted or awarded, never rolled
const G_ = (id, slot, rarity, value, name, fx, desc, tags, req) => ({ id, slot, rarity, value, name, fx, desc, tags, drop: false, ...(req && { req }) });
const FRAME_STAT = { standard: { focusRegen: .15 }, duet: { chainDmg: .04 }, counterpoise: { heavyCharge: .05 }, bolster: { deflectWindow: .02 }, cant: { riposteDmg: .05 }, ballast: { bladeDmg: .025 }, ember: { focusRegen: .2 }, tally: { riposteDmg: .03 }, listener: { heavyCharge: .06, chainDmg: .02 }, wardline: { deflectWindow: .03, bladeDmg: .01 }, convergence: { riposteDmg: .07, bladeDmg: .03 }, vigil: { chainDmg: .08, focusRegen: .15 } };
export const GEAR = [
  ...BLADE_FORMS.map(f => ({...G_(FRAME_ID(f), 'frame', f.rarity, f.value, f.item, FRAME_STAT[f.id] ?? f.bonus, f.desc, ['blade'], { flag: 'blade', level: f.level }), ...(f.tier&&{quality:f.quality,tier:f.tier,archetype:f.archetype,acquisition:'merchant or workshop'})})),
  ...BLADE_COMPONENTS,
  G_('dust_goggles', 'visor', 0, 70, 'Dust goggles', { gunSpread: -.1 }, 'Keeps the grit out and the sights where you left them.', ['outfitter', 'general']),
  G_('pilot_visor', 'visor', 1, 210, 'Lock-on visor', { lockTime: -.2, missileDmg: .08 }, 'Paints a box round whatever you are annoyed with.', ['outfitter', 'orbital']),
  G_('marks_lens', 'visor', 2, 560, 'Marksman lens', { longboltDmg: .2, gunSpread: -.15 }, 'Ground for someone who only fires once.', ['outfitter'], { level: 5 }),
  G_('sense_band', 'visor', 3, 1300, 'Listening circlet', { senseRange: 10, focusRegen: 1.5 }, 'A thin band over the ears. It is not for keeping hair back.', ['blade', 'artifact'], { flag: 'hush' }),

  G_('work_boots', 'boots', 0, 60, 'Dock boots', { dashCooldown: -.08 }, 'Steel toes, one of them original.', ['outfitter', 'general']),
  G_('mag_boots', 'boots', 1, 230, 'Mag boots', { packTime: .2, packClimb: 1 }, 'Vented heels that feed the boost pack.', ['outfitter', 'orbital']),
  G_('soft_soles', 'boots', 2, 540, 'Soft soles', { dashCooldown: -.2, dmgTaken: -.04 }, 'Made for leaving rooms nobody saw you enter.', ['underground', 'outfitter']),
  G_('leapers', 'boots', 2, 620, 'Roof-runner boots', { leapHeight: 1.5, packClimb: 1.5 }, 'The rooftop guild denies making these.', ['outfitter'], { level: 7 }),

  G_('lucky_chit', 'charm', 0, 90, 'Holed credit chit', { lootMul: .1 }, 'Worth nothing as money. Worth something as luck.', ['general', 'salvage']),
  G_('reed_charm', 'charm', 1, 200, 'Hollow reed', { focusMax: 12 }, 'Hold it and the room gets quieter.', ['blade', 'artifact']),
  G_('dredge_magnet', 'charm', 1, 260, 'Dredger\'s magnet', { lootMul: .2 }, 'On a string. Finds what others step over.', ['salvage']),
  G_('saint_coil', 'charm', 2, 580, 'Medic\'s coil', { hpRegen: 4, hpMax: 8 }, 'A warm loop worn under the shirt.', ['medical']),
  G_('founder_seal', 'charm', 3, 1200, 'Founder\'s seal', { lootMul: .25, hpMax: 10 }, 'It opened a door once. People still move aside.', ['artifact'], { faction: ['traders', 15] }),
  G_('mute_bell', 'charm', 4, 3200, 'The Mute Bell', { focusCost: -.2, focusMax: 20, focusRegen: 2 }, 'No clapper. It rings anyway, for one person at a time.', ['artifact'], { level: 12, flag: 'hush' }),

  G_('cargo_net', 'rig', 1, 240, 'Cargo netting', { holdCap: 4 }, 'Four more units of hold, if you are not fussy about crushing.', ['mechanic', 'orbital', 'commodity']),
  G_('boost_rig', 'rig', 1, 250, 'Boost manifold', { boostTime: .15 }, 'Bolted under the seat. Boost lasts longer.', ['mechanic']),
  G_('roll_gyro', 'rig', 1, 260, 'Roll gyro', { rollCooldown: -.2 }, 'Lets the ship roll again before your stomach agrees.', ['mechanic', 'orbital']),
  G_('coolant_loop', 'rig', 2, 620, 'Coolant loop', { shipHeat: -.2 }, 'The guns run longer before they sulk.', ['mechanic']),
  G_('skip_bank', 'rig', 2, 640, 'Skip capacitor', { skipCharge: -.3 }, 'Charges the skip drive while you look at the view.', ['orbital']),
  G_('shield_relay', 'rig', 3, 1400, 'Shield relay', { shipRegen: .3, shipShield: .08 }, 'Carrier surplus, the serial politely removed.', ['orbital', 'mechanic'], { level: 10 }),

  G_('medic_coat', 'coat', 1, 260, 'Medic\'s longcoat', { hpRegen: 4, hpMax: 8 }, 'Pockets full of gauze and one old sweet.', ['medical', 'outfitter']),
  G_('duster', 'coat', 1, 240, 'Sand duster', { gunSpread: -.1, dmgTaken: -.05 }, 'Long, dry and good for standing very still in.', ['outfitter', 'general']),
  G_('aegis_coat', 'coat', 3, 1700, 'Kindling aegis coat', { dmgTaken: -.22, hpMax: 20 }, 'Plate under canvas, issued to people expected back.', ['outfitter'], { level: 14, faction: ['kindling', 15] }),

  G_('glass_key', 'blade', 2, 640, 'Glassworks Keystone', { bladeDmg: .18, focusRegen: 1 }, 'Cut in the Quarter. The ribbon shows colours in it.', ['blade'], { flag: 'blade' }),
  G_('choir_key', 'blade', 3, 1600, 'Choir Keystone', { chainDmg: .35, deflectWindow: .03 }, 'Tuned by ear. Each cut lands a note higher.', ['blade', 'underground'], { flag: 'blade', level: 9 }),
  G_('tuned_grip', 'grip', 1, 220, 'Tuner\'s Grip', { heavyCharge: -.15, lungeRange: 1 }, 'Weighted by somebody who fixes instruments.', ['blade'], { flag: 'blade' }),
  G_('court_grip', 'grip', 3, 1500, 'Sovereign Grip', { finisherDmg: .35, riposteDmg: .35 }, 'Confiscated, sold, confiscated, sold.', ['blade', 'artifact'], { flag: 'blade', level: 10 }),

  G_('feed_mod', 'gun', 1, 210, 'Smooth feed', { sidearmDmg: .12, heatCool: .08 }, 'Fewer stoppages, more arguments won.', ['outfitter']),
  G_('bore_mod', 'gun', 2, 560, 'Wide bore', { scatterDmg: .25 }, 'For conversations across a small room.', ['outfitter', 'underground']),
  G_('rack_feed', 'gun', 2, 600, 'Pulse bandolier', { pulseCharges: 1, pulseRecharge: -.1 }, 'One more round for the launcher, and quicker after.', ['outfitter'], { level: 6 }),

  G_('ablator_mod', 'ship', 1, 240, 'Ablator tiles', { shipHull: .12, shipShield: .05 }, 'Meant to burn off. Please let them.', ['mechanic']),
  G_('targeter_mod', 'ship', 2, 600, 'Targeting spine', { shipLaserDmg: .15 }, 'Runs the length of the hull and disapproves of near misses.', ['mechanic', 'orbital']),
  G_('cell_mod', 'ship', 3, 1500, 'Carrier shield cell', { shipRegen: .4, shipShield: .1 }, 'Long Patience stock, on the strength of your name.', ['orbital'], { level: 12, faction: ['kindling', 15] }),

  // faction issue: one of each is handed out at rank 2, one is sold to members of rank 2 and up
  G_('kin_jacket', 'coat', 2, 520, 'Cell jacket', { dmgTaken: -.1, hpMax: 15 }, 'Patched at both elbows by three previous owners, two of whom retired.', []),
  G_('kin_rack', 'ship', 3, 1600, 'Volunteer rack', { missileCount: 2, shipRegen: .15 }, 'Deke named the missiles. You may rename them. Do not.', ['issue'], { level: 6 }),
  G_('dom_visor', 'visor', 2, 540, 'Liaison optic', { gunSpread: -.15, lockTime: -.15 }, 'Sees what you see. Read the licence about who else does.', []),
  G_('dom_coat', 'coat', 3, 1700, 'Warrant greatcoat', { dmgTaken: -.18, hpMax: 25 }, 'Charcoal, lined, and it gets you served first.', ['issue'], { level: 6 }),
  G_('syn_satchel', 'charm', 2, 480, 'Runner\'s satchel', { lootMul: .2, holdCap: 2 }, 'False bottom. Under it, a second false bottom.', []),
  G_('syn_grip', 'grip', 3, 1500, 'Quiet grip', { dashCooldown: -.2, sidearmDmg: .15 }, 'No maker\'s mark, on purpose.', ['issue'], { level: 6 }),
  G_('tra_rig', 'rig', 2, 500, 'Hauling harness', { holdCap: 4, packTime: .15 }, 'Ngozi says it has carried worse than you.', []),
  G_('tra_charm', 'charm', 3, 1400, 'Market token', { lootMul: .2, hpRegen: 4 }, 'Stamped brass. It buys nothing and opens conversations.', ['issue'], { level: 6 }),
];

// ---------------------------------------------------------------- trade goods added to economy.js
export const GOODS_ADDED = [
  { id: 'spice', rarity: 0, value: 60, name: 'Red spice', desc: 'Court kitchens cannot get enough of it.' },
  { id: 'filters', rarity: 0, value: 75, name: 'Air filters', desc: 'The lower levels breathe through these.' },
  { id: 'silk', rarity: 1, value: 120, name: 'Canopy silk', desc: 'Light, costly and easily spoiled.' },
];

// ---------------------------------------------------------------- outfits: colours only, worn from the wardrobe or the inventory
// need names the unlock that safehouse.js already checks; price is set for outfits a boutique sells
const O = (id, name, look, extra = {}) => ({ id, name, look, rarity: 0, value: 0, desc: 'An outfit. It changes your colours, nothing else.', ...extra });
export const OUTFITS = [
  O('rust', 'The usual', {}),
  O('dock', 'Dock greys', { coat: 0x5f6468, coat2: 0x33363d, collar: 0x4a4e54, scarf: 0xc4562a, trousers: 0x2c2f36 }),
  O('garden', 'Bed keeper', { coat: 0x4f6a44, coat2: 0x33402f, collar: 0x3c5236, scarf: 0xd9c9a0, trousers: 0x4a4436 }),
  O('night', 'Night errand', { coat: 0x22242e, coat2: 0x16171d, collar: 0x1b1d26, scarf: 0x6b1f24, trousers: 0x1c1d24, boot: 0x141418 }),
  O('amber', 'Kindling amber', { coat: 0xb7a58a, coat2: 0xc4562a, collar: 0x9a8a70, scarf: 0xffa53d, trousers: 0x40424a }, { need: 'joined' }),
  O('tide', 'Listener teal', { coat: 0x2b6e73, coat2: 0x1d3a44, collar: 0x24585d, scarf: 0xe8dcc0, trousers: 0x2c3338 }, { need: 'hush' }),
  O('free', 'Open city', { coat: 0xe8dcc0, coat2: 0xa63f27, collar: 0xd8c9a6, scarf: 0x2b6e73, trousers: 0x4a4e58 }, { need: 'freed' }),
  O('crown', 'Meridian salvage', { coat: 0x4a2f48, coat2: 0xd9a441, collar: 0x3c2640, scarf: 0xd9a441, trousers: 0x2a2228 }, { need: 'won' }),
  O('vermilion', 'Court vermilion', { coat: 0x9a2a2a, coat2: 0x2a1c22, collar: 0x7a2024, scarf: 0xe8c890, trousers: 0x24202a }, { buy: true, rarity: 2, value: 900, desc: 'The colour officials wear to be seen from a distance.' }),
  O('pier', 'Pier stripes', { coat: 0x2f5a8a, coat2: 0xe8e0d0, collar: 0x24466a, scarf: 0xe85d9a, trousers: 0x2a3040 }, { buy: true, rarity: 1, value: 380, desc: 'Cheerful in a way that takes commitment.' }),
  O('orchid', 'Orchid silk', { coat: 0x7a4a78, coat2: 0xd8c8d8, collar: 0x633a62, scarf: 0x7ad8c0, trousers: 0x383044 }, { buy: true, rarity: 2, value: 1100, desc: 'Canopy silk, dyed once and never washed.' }),
  O('ash', 'Ash working set', { coat: 0x8a8478, coat2: 0x4a463e, collar: 0x6a655a, scarf: 0x2b2b35, trousers: 0x34322e }, { buy: true, rarity: 0, value: 160, desc: 'Nobody looks twice. That is the feature.' }),
];

CONSUMABLES.push(...EXPANDED_CONSUMABLES);
GEAR.push(...EXPANDED_GEAR, ...GROUND_GEAR);
GEAR.push(...UTILITY_PROGRESSION_GEAR);
