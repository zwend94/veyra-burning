// Role-playing core: experience, skill trees, stats, alignment, standing, gear and crafting. Logic only; state lives in G.rpg.
import { G, clamp, rng } from './core.js';
import * as B from './inventory.js';
import { CAP, unmet } from './inventory.js';
import * as W from './workshop.js';
import { QUALITIES, QUALITY } from './item-families.js';
import { GROUND_WEAPON_SLOTS, WEAPON_SLOT_BY_INDEX, groundWeaponMetadata } from './ground-weapon-profiles.js';
export { QUALITIES, QUALITY };
import { GEAR } from './catalog.js';
import { DISCIPLINES } from './hush-disciplines.js';
import { ALL_BLADE_FORMS as BLADE_FORMS, BLADE_COMPONENTS, FRAME_ID, BLADE_COLORS, COLOR_BY_ID, DEFAULT_COLOR, LEGACY_COLOR_IDS, bladeColor, bladeForm, masteryRank, masteryProgress, stepMastery } from './stillblade-forms.js';
export { CAP, DEFS, KINDS, HELD, def, unmet, itemBuyPrice, itemSellPrice } from './inventory.js';

// ---------------------------------------------------------------- experience
export const MAXLEVEL = 30;
export const XP = { trooper: 15, specialist: 35, silencer: 220, ship: 30, subsystem: 80, job: 90, chapter: 300, discovery: 40, deflect: 2, race: 100 };
// total xp needed to stand at level l
export const xpFor = l => { const n = clamp(l, 1, MAXLEVEL) - 1; return 250 * n + 30 * n * (n - 1); };
const levelOf = xp => { let l = 1; while (l < MAXLEVEL && xp >= xpFor(l + 1)) l++; return l; };

// ---------------------------------------------------------------- stats
// add: base + sum of effects. mul: base * (1 + sum of effects), never below a fifth of base.
const S = (mode, base, desc, track) => ({ mode, base, desc, ...(track && { track }) });
export const STATS = {
  hpMax: S('add', 100, 'Hero maximum health'),
  scanRange:S('add',0,'Metres of ordinary cargo survey range'),
  hpRegen: S('add', 14, 'Health regained per second out of combat'),
  dmgTaken: S('mul', 1, 'Multiplier on damage the hero takes on foot'),

  bladeDmg: S('mul', 30, 'Stillblade damage per cut'),
  chainDmg: S('mul', 1, 'Multiplier on the later cuts of a chain'),
  heavyCharge: S('mul', .7, 'Seconds to charge a heavy cut'),
  deflectWindow: S('add', .18, 'Seconds after a guard press in which bolts deflect'),
  deflectAim: S('add', 0, 'Above 0: deflected bolts hit the shooter harder'),
  lungeRange: S('add', 4, 'Lunge reach in metres'),
  finisher: S('add', 0, 'Above 0: finisher unlocked'),
  finisherDmg: S('mul', 2.2, 'Finisher damage as a multiple of a cut'),
  riposte: S('add', 0, 'Above 0: riposte after a deflect unlocked'),
  riposteDmg: S('mul', 1.6, 'Riposte damage as a multiple of a cut'),

  focusMax: S('add', 60, 'Focus pool'),
  focusRegen: S('add', 6, 'Focus regained per second'),
  focusCost: S('mul', 1, 'Multiplier on every power cost'),
  push: S('add', 0, 'Above 0: push unlocked'),
  pushForce: S('mul', 1, 'Push and pull strength'),
  pull: S('add', 0, 'Above 0: pull unlocked'),
  leap: S('add', 0, 'Above 0: Hush leap unlocked'),
  leapHeight: S('add', 5, 'Leap height in metres'),
  slow: S('add', 0, 'Above 0: slow time unlocked'),
  slowTime: S('add', 2, 'Seconds time stays slowed'),
  sway: S('add', 0, 'Above 0: mind sway unlocked; rank is how hard a mind it can turn'),
  swayTime: S('add', 6, 'Seconds a swayed enemy stays turned'),
  ward: S('add', 0, 'Above 0: shield bubble unlocked'),
  wardHp: S('add', 40, 'Damage the bubble absorbs'),
  sense: S('add', 0, 'Above 0: sense unlocked; rank 2 also shows secrets'),
  senseRange: S('add', 30, 'Sense radius in metres'),
  mend: S('add', 0, 'Above 0: mend unlocked (Calm)'),
  mendHeal: S('add', 25, 'Health restored by mend'),
  pacify: S('add', 0, 'Above 0: pacify unlocked (Calm)'),
  pacifyTime: S('add', 5, 'Seconds a pacified enemy stands down'),
  crush: S('add', 0, 'Above 0: crush unlocked (Fury)'),
  crushDmg: S('add', 40, 'Crush damage'),
  throwDmg: S('add', 45, 'Thrown object damage'),
  arc: S('add', 0, 'Above 0: chain arc unlocked (Fury)'),
  arcTargets: S('add', 2, 'Enemies a chain arc jumps to'),
  arcDmg: S('mul', 30, 'Chain arc damage'),

  heatCap: S('mul', 1, 'Gun heat capacity; P.energy gain per shot is divided by this', 'blaster'),
  heatCool: S('mul', .42, 'Gun heat lost per second'),
  sidearmDmg: S('mul', 24, 'Sidearm damage per bolt', 'blaster'),
  scatterDmg: S('mul', 11, 'Scattergun damage per pellet', 'blaster'),
  longboltDmg: S('mul', 95, 'Longbolt damage', 'blaster'),
  gunSpread: S('mul', 1, 'Multiplier on weapon spread'),
  pulseCharges: S('add', 3, 'Pulse charges held'),
  pulseRecharge: S('mul', 14, 'Seconds to regain a pulse charge'),
  dashCooldown: S('mul', 1.1, 'Seconds between dashes'),
  packTime: S('mul', 1.9, 'Seconds of boost pack', 'pack'),
  packClimb: S('add', 9, 'Boost pack top climb speed', 'pack'),

  shipHull: S('mul', 1, 'Multiplier on owned ship hull', 'shield'),
  shipShield: S('mul', 1, 'Multiplier on owned ship shield', 'shield'),
  shipRegen: S('mul', 1, 'Multiplier on ship shield regeneration'),
  shipSpeed: S('mul', 1, 'Multiplier on ship cruise and boost speed', 'engine'),
  boostTime: S('mul', 1, 'Multiplier on ship boost duration'),
  shipLaserDmg: S('mul', 11, 'Ship laser damage', 'laser'),
  shipHeat: S('mul', 1, 'Multiplier on ship gun heat per shot'),
  missileDmg: S('mul', 95, 'Missile damage', 'missile'),
  missileCount: S('add', 0, 'Missiles added to the rack of the ship', 'missile'),
  lockTime: S('mul', 1, 'Multiplier on missile lock time'),
  rollCooldown: S('mul', 1.6, 'Seconds between barrel rolls'),
  skipCharge: S('mul', 1.4, 'Seconds the skip drive takes to spool'),

  lootMul: S('mul', 1, 'Multiplier on salvage and materials found'),
  holdCap: S('add', 0, 'Extra units of hold on your ship'),
};

// ---------------------------------------------------------------- skills
const N = (id, name, desc, max, level, req, fx, side) => ({ id, name, desc, max, level, req, fx, ...(side && { align: { side, at: 30 } }) });
export const TREES = {
  blade: [
    N('keen', 'Keen Ribbon', 'The stillblade cuts harder.', 3, 1, [], { bladeDmg: .08 }),
    N('flow', 'Unbroken Line', 'Later cuts in a chain hit harder.', 3, 2, ['keen'], { chainDmg: .12 }),
    N('poise', 'Still Guard', 'A wider window to turn a bolt aside.', 3, 2, ['keen'], { deflectWindow: .05 }),
    N('draw', 'Quick Draw-back', 'Heavy cuts charge faster.', 3, 3, ['keen'], { heavyCharge: -.12 }),
    N('reach', 'Long Stride', 'Lunge from further away.', 3, 4, ['flow'], { lungeRange: 1.2 }),
    N('hardy', 'Scar Tissue', 'You take less from every hit. Practice, mostly.', 3, 5, ['poise'], { dmgTaken: -.05, hpMax: 8 }),
    N('return', 'Return to Sender', 'Deflected bolts hit whoever sent them much harder.', 1, 7, ['poise'], { deflectAim: 1 }),
    N('finisher', 'Last Word', 'Finish a staggered enemy in one stroke.', 2, 8, ['flow', 'draw'], { finisher: 1, finisherDmg: .2 }),
    N('riposte', 'Riposte', 'Answer a deflect with a cut before they blink.', 2, 10, ['poise'], { riposte: 1, riposteDmg: .25 }),
    N('mastery', 'Listener\'s Edge', 'The blade sounds one clear note.', 1, 18, ['finisher', 'riposte'], { bladeDmg: .15, chainDmg: .15, finisherDmg: .2 }),
  ],
  hush: [
    N('well', 'Deep Breath', 'More focus, and it returns sooner.', 3, 1, [], { focusMax: 15, focusRegen: 1.5 }),
    N('push', 'Push', 'Move people who would rather stay put.', 3, 1, [], { push: 1, pushForce: .2 }),
    N('pull', 'Pull', 'The same, towards you. Think first.', 2, 3, ['push'], { pull: 1, pushForce: .1 }),
    N('leap', 'Listener\'s Leap', 'Jump as though the ground owed you.', 3, 3, ['well'], { leap: 1, leapHeight: 1.5 }),
    N('sense', 'Sense', 'Feel people through walls, then the things they hid.', 2, 4, ['well'], { sense: 1, senseRange: 20 }),
    N('slow', 'Long Second', 'Everything else slows down.', 3, 6, ['leap'], { slow: 1, slowTime: .7 }),
    N('sway', 'Mind Sway', 'Talk past a guard, or turn one.', 3, 7, ['sense'], { sway: 1, swayTime: 2 }),
    N('ward', 'Quiet Shell', 'A bubble that stops bolts for a while.', 3, 9, ['push', 'well'], { ward: 1, wardHp: 30 }),
    N('mend', 'Mend', 'Close your own wounds, and other people\'s.', 3, 5, ['well'], { mend: 1, mendHeal: 12 }, 'calm'),
    N('pacify', 'Pacify', 'Ask a fight to stop. It listens.', 2, 11, ['mend', 'sway'], { pacify: 1, pacifyTime: 2.5 }, 'calm'),
    N('crush', 'Crush', 'Close your hand. Something else closes too.', 3, 5, ['push'], { crush: 1, crushDmg: 20 }, 'fury'),
    N('arc', 'Chain Arc', 'Anger that jumps from one armoured man to the next.', 3, 11, ['crush'], { arc: 1, arcTargets: 1, arcDmg: .2 }, 'fury'),
    ...DISCIPLINES.map(d => N(d.id, d.name, d.desc, d.max, d.level, d.req, {}, d.side)),
  ],
  gunhand: [
    N('grip', 'Steady Hand', 'The sidearm hits harder.', 3, 1, [], { sidearmDmg: .12 }),
    N('sink', 'Heat Sense', 'More shots before the gun complains.', 3, 1, [], { heatCap: .12 }),
    N('vent', 'Quick Vent', 'Guns cool faster.', 3, 3, ['sink'], { heatCool: .15 }),
    N('spray', 'Close Argument', 'Scattergun damage up.', 3, 3, ['grip'], { scatterDmg: .12, gunSpread: -.05 }),
    N('step', 'Light Feet', 'Dash more often.', 3, 4, [], { dashCooldown: -.12 }),
    N('long', 'Patient Shot', 'Longbolt damage up.', 3, 5, ['grip'], { longboltDmg: .12 }),
    N('pouch', 'Deep Pockets', 'Carry more pulse charges.', 2, 6, ['vent'], { pulseCharges: 1 }),
    N('primer', 'Fresh Primer', 'Pulse charges return sooner.', 3, 9, ['pouch'], { pulseRecharge: -.12 }),
    N('deadeye', 'Dead Calm Aim', 'Every gun, a little better.', 1, 16, ['spray', 'long'], { sidearmDmg: .15, scatterDmg: .15, longboltDmg: .15 }),
  ],
  pilot: [
    N('frame', 'Braced Frame', 'More hull on your ship.', 3, 1, [], { shipHull: .1 }),
    N('screen', 'Shield Tuning', 'Stronger shields.', 3, 1, [], { shipShield: .12 }),
    N('burn', 'Long Burn', 'Boost lasts longer and runs a little faster.', 3, 2, [], { boostTime: .2, shipSpeed: .03 }),
    N('rack', 'Crammed Rack', 'Room for more missiles.', 3, 3, ['frame'], { missileCount: 2 }),
    N('lock', 'Quick Lock', 'Missiles make up their minds faster.', 3, 4, ['rack'], { lockTime: -.15 }),
    N('roll', 'Loose Wrist', 'Barrel roll more often.', 3, 4, ['burn'], { rollCooldown: -.12 }),
    N('skip', 'Warm Coils', 'The skip drive spools faster.', 2, 6, ['burn'], { skipCharge: -.25 }),
    N('regen', 'Shield Whisperer', 'Shields recover sooner than they should.', 3, 8, ['screen'], { shipRegen: .25 }),
    N('ace', 'Ace', 'Nobody taught you this. Several tried.', 1, 16, ['lock', 'roll'], { shipLaserDmg: .15, missileDmg: .15, shipSpeed: .05 }),
  ],
};
const SKILLS = Object.fromEntries(Object.values(TREES).flat().map(n => [n.id, n]));
export const skill = id => SKILLS[id];

// ---------------------------------------------------------------- specialisation and level gates
export const SPECIALIST = 6, MASTER = 12, HYBRID = 4;
const SPEC = {
  blade: { names: ['Blade specialist', 'Blade master'], perk: { dmgTaken: -.04 } },
  hush: { names: ['Hush adept', 'Hush master'], perk: { focusRegen: 1 } },
  gunhand: { names: ['Gunhand', 'Master gunhand'], perk: { heatCap: .08 } },
  pilot: { names: ['Pilot', 'Ace pilot'], perk: { boostTime: .12 } },
};
export const SPEC_PERK = { blade: 'You take a little less damage', hush: 'Focus returns faster', gunhand: 'Guns run cooler', pilot: 'Boost lasts longer' };
export const treePoints = t => (TREES[t] || []).reduce((a, n) => a + rank(n.id), 0);
// what the points spent make of the character: the deepest tree, and a hybrid when two are well started
export function specialisation() {
  const trees = Object.keys(TREES).map(t => [t, treePoints(t)]).sort((a, b) => b[1] - a[1]);
  const [[tree, n], [second, m]] = trees, tier = n >= MASTER ? 2 : n >= SPECIALIST ? 1 : 0;
  const hybrid = m >= HYBRID ? [tree, second] : null;
  const title = [tier ? SPEC[tree].names[tier - 1] : '', hybrid ? `${cap1(tree)} and ${second} hybrid` : ''].filter(Boolean).join(', ') || 'No specialisation yet';
  return { tree: tier ? tree : null, tier, hybrid, title };
}
const cap1 = s => s[0].toUpperCase() + s.slice(1);
export const hasSpec = t => treePoints(t) >= SPECIALIST;
// What a specialisation lets the hero do, beyond numbers. js/signatures.js plays these; the character screen explains them.
const TECHNIQUES = [
  ['cadence', 'Cadence', 'blade', 'Land cuts without pause to build five beats, then land a heavy cut to strike everything around you.'],
  ['redline', 'Red Line', 'gunhand', 'Hold the trigger and the heat stays in the gun: hotter hits harder, and overheating just after a hit staggers whoever is close.'],
  ['afterring', 'Afterring', 'hush', 'Cast a power, then strike or shoot someone it left ringing to set them off and win back focus.'],
];
export function techniques() {
  const list = TECHNIQUES.filter(t => treePoints(t[2]) >= SPECIALIST).map(([id, name, tree, how]) => ({ id, name, how, tier: treePoints(tree) >= MASTER ? 2 : 1 }));
  const sp = specialisation();
  if (sp.hybrid) list.push({ id: 'exchange', name: 'Exchange', how: 'Change between blade, gun and Hush within three seconds: each change makes the next blow harder, and repeating one starts over.', tier: sp.tier === 2 ? 2 : 1 });
  return list;
}
// the level at which hazard (hz) and elite (el) work open on the job board
export const TIER_LEVEL = { hz: 6, el: 12 };
export const UNLOCKS = [[6, 'Hazard work on the job board; faction rank three'], [12, 'Elite work on the job board; faction rank four']];

// ---------------------------------------------------------------- gear
export const SLOTS = ['blade', 'grip', 'frame', 'gun', 'visor', 'coat', 'boots', 'charm', 'rig', 'ship1', 'ship2', 'head', 'neck', 'hands', 'legs', 'back', 'mainhand', 'offhand', 'ring', 'relic', 'utility', ...GROUND_WEAPON_SLOTS];
let equipRev=0;
export const equipmentRevision=()=>equipRev;
const KIND_OF = new Set(SLOTS.map(s => s.replace(/\d$/, '')));
export const itemQuality = it => QUALITIES.includes(it?.quality) ? it.quality : ITEMS[it?.id]?.quality || 'standard';
export const RARITY = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
const I = (id, slot, rarity, name, fx, desc) => ({ id, slot, name, rarity, fx, desc });
// Named pieces that change what the hero does, not only what the numbers say. Never rolled; see grantSignature and the recipes.
const SIG = (id, slot, name, fx, desc, signature) => ({ ...I(id, slot, 4, name, fx, desc), drop: false, value: 500, signature });
export const SIGNATURE_ITEMS = [
  SIG('tolling_key', 'blade', 'Tolling Keystone', { deflectWindow: .02 }, 'Send it back and it stays sent.', 'A turned bolt leaves whoever it hits ringing. Hit them again to set it off.'),
  SIG('rebate_grip', 'grip', 'Rebate Grip', { chainDmg: .08 }, 'Money back on a clean finish.', 'After a finisher, your next heavy cut within five seconds charges almost at once.'),
  SIG('auger_lens', 'gun', 'Auger Lens', { heatCool: .1 }, 'Looks at one thing until it gives way.', 'The third shot in a row on one shield trooper breaks the plate.'),
  SIG('turnstile_coat', 'coat', 'Turnstile Coat', { hpMax: 8, dashCooldown: -.05 }, 'Goes through people. Apologises after.', 'Dashing through an enemy staggers them.'),
  SIG('tally_visor', 'visor', 'Tally Visor', { gunSpread: -.08 }, 'Counts, so you do not have to.', 'When only one of a group is still standing, it is marked.'),
  SIG('margin_token', 'charm', 'Thin Margin Token', { hpMax: 8 }, 'Pays out when you are nearly out.', 'A kill made under 30% health gives a small ward for five seconds.'),
];
export const ITEMS = Object.fromEntries([
  I('plain_key', 'blade', 0, 'Quarry Keystone', { bladeDmg: .05 }, 'A dull stone that holds the ribbon taut. No complaints.'),
  I('heavy_key', 'blade', 1, 'Ballast Keystone', { bladeDmg: .25, heavyCharge: .25, lungeRange: -1 }, 'Slow to draw back. Ends discussions.'),
  I('swift_key', 'blade', 1, 'Sparrow Keystone', { chainDmg: .25, heavyCharge: -.2, bladeDmg: -.1 }, 'Light and eager. Many small opinions.'),
  I('mirror_key', 'blade', 2, 'Mirror Keystone', { deflectWindow: .08, riposteDmg: .3, bladeDmg: -.08 }, 'Polished by someone who expected to be shot at.'),
  I('tether_key', 'blade', 2, 'Tether Keystone', { lungeRange: 3, finisherDmg: .2, deflectWindow: -.03 }, 'The ribbon stretches further than is polite.'),
  I('first_key', 'blade', 4, 'First Listener\'s Keystone', { bladeDmg: .15, deflectAim: 1, focusRegen: 2 }, 'It rings before you touch it.'),

  I('cord_grip', 'grip', 0, 'Cord-wrapped Grip', { deflectWindow: .02 }, 'Kite string and patience.'),
  I('duel_grip', 'grip', 1, 'Duellist Grip', { riposteDmg: .3, deflectWindow: .04, chainDmg: -.1 }, 'For one opponent at a time, please.'),
  I('brawl_grip', 'grip', 1, 'Dockside Grip', { chainDmg: .2, hpMax: 10, deflectWindow: -.03 }, 'Taped, dented and fond of crowds.'),
  I('quiet_grip', 'grip', 2, 'Hollow Grip', { focusMax: 25, focusCost: -.1, bladeDmg: -.08 }, 'Mostly air. The Hush likes the room.'),
  I('ember_grip', 'grip', 2, 'Ember Grip', { bladeDmg: .15, finisherDmg: .25, dmgTaken: .1 }, 'Warm to the touch. Warmer when you are cross.'),

  I('coil_mod', 'gun', 0, 'Copper Coil', { heatCool: .12 }, 'Wound by hand, mostly evenly.'),
  I('choke_mod', 'gun', 1, 'Tight Choke', { gunSpread: -.35, scatterDmg: .08 }, 'Keeps the pellets on speaking terms.'),
  I('overload_mod', 'gun', 1, 'Overload Cell', { sidearmDmg: .2, longboltDmg: .15, heatCap: -.15 }, 'Hotter in every sense.'),
  I('sink_mod', 'gun', 2, 'Meridian Heat Sink', { heatCap: .35, heatCool: .15 }, 'Stamped with a violet crest, lately filed off.'),
  I('quill_mod', 'gun', 2, 'Quill\'s Own Lens', { longboltDmg: .3, sidearmDmg: .1 }, 'She says it is the only one. It is the fourth.'),

  I('work_coat', 'coat', 0, 'Dock Coat', { hpMax: 10 }, 'Many pockets. One of them has a bun in it.'),
  I('plated_coat', 'coat', 1, 'Plated Longcoat', { dmgTaken: -.15, dashCooldown: .15 }, 'Stops things. Including, a little, you.'),
  I('runner_coat', 'coat', 1, 'Runner\'s Jacket', { dashCooldown: -.2, packTime: .2 }, 'Cut for leaving in a hurry.'),
  I('salvage_coat', 'coat', 2, 'Grist\'s Apron', { lootMul: .3, hpMax: 15 }, 'Never washed. Finds things anyway.'),

  I('plate_mod', 'ship', 0, 'Spare Plating', { shipHull: .1 }, 'Somebody else\'s hull, now yours.'),
  I('screen_mod', 'ship', 1, 'Layered Screen', { shipShield: .25, shipSpeed: -.04 }, 'Two shields in a long coat.'),
  I('jet_mod', 'ship', 1, 'Stripped Intake', { shipSpeed: .1, shipHull: -.12 }, 'Faster, on account of what is missing.'),
  I('rack_mod', 'ship', 1, 'Outboard Rack', { missileCount: 4, lockTime: .1 }, 'Bolted on where it seemed sensible.'),
  I('seeker_mod', 'ship', 2, 'Silencer Seeker', { lockTime: -.3, missileDmg: .15 }, 'It was built to hunt. It is not fussy what.'),
  I('choir_mod', 'ship', 4, 'Choir Drive', { skipCharge: -.4, boostTime: .3, shipRegen: .3 }, 'Hums in four parts while it spools.'),
  ...GEAR,
  ...SIGNATURE_ITEMS,
].map(i => [i.id, i]));

const REGIONAL_DROPS=new Map();
for(const it of Object.values(ITEMS)){if(!it.contextDrop?.includes('job'))continue;const key=it.origin+'|'+it.slot;if(!REGIONAL_DROPS.has(key))REGIONAL_DROPS.set(key,[]);REGIONAL_DROPS.get(key).push(it);}
const PREFIX = ['Patched', 'Tuned', 'Masterwork', 'Hallowed'];
const BONUS = {
  blade: [['bladeDmg', .04], ['chainDmg', .05], ['deflectWindow', .012], ['lungeRange', .4], ['finisherDmg', .06]],
  grip: [['focusRegen', .6], ['riposteDmg', .07], ['heavyCharge', -.04], ['hpMax', 4], ['focusMax', 6]],
  gun: [['sidearmDmg', .05], ['scatterDmg', .05], ['longboltDmg', .05], ['heatCap', .06], ['heatCool', .06]],
  coat: [['hpMax', 6], ['hpRegen', 1.5], ['dmgTaken', -.03], ['dashCooldown', -.05], ['focusMax', 6]],
  ship: [['shipHull', .05], ['shipShield', .05], ['shipSpeed', .02], ['shipLaserDmg', .05], ['rollCooldown', -.05]],
};
const kind = s => (s === 'ship1' || s === 'ship2' ? 'ship' : s);
const round = v => Math.round(v * 1000) / 1000;

// Drops roll rarity 0 to 3. A legendary piece (4) comes up only as the base of a rarity 3 roll, under its own name.
export function rollItem(slot, seed, tier = 0, context=null) {
  const k = kind(slot), pool = BONUS[k]; if (!pool) return null;
  const r = rng(seed), t = clamp(tier | 0, 0, 3), luck = r(), rarity = clamp(t + (luck > .9 ? 1 : luck < .2 ? -1 : 0), 0, 3);
  const bases = Object.values(ITEMS).filter(i => i.drop !== false && i.slot === k && (i.rarity <= rarity || (rarity === 3 && i.rarity === 4))), base = bases[Math.floor(r() * bases.length)];
  const regional=context?.activity==='job'&&rarity>=0?(REGIONAL_DROPS.get(context.origin+'|'+k)||[]).filter(x=>x.rarity<=rarity&&(!x.req?.level||context.level>=x.req.level)&&(!x.req?.flag||context.flags?.[x.req.flag])):[];
  // An explicit regional reward chance uses a second seeded stream, so legacy
  // consumers and excluded unique pieces retain exactly their original rolls.
  if(regional.length){const local=rng((Number(seed)|0)^0x64B321);if(local()<.22){const chosen=regional[Math.floor(local()*regional.length)];return cleanGear(chosen);}}
  const fx = { ...base.fx }, left = [...pool];
  for (let n = rarity >= 2 ? 2 : 1; n > 0; n--) { const [key, v] = left.splice(Math.floor(r() * left.length), 1)[0]; fx[key] = round((fx[key] || 0) + v * (1 + rarity * .6) * (.8 + r() * .4)); }
  return base.rarity === 4 ? { id: base.id, slot: k, name: base.name, rarity: 4, fx, desc: base.desc } : { id: base.id, slot: k, name: `${PREFIX[rarity]} ${base.name}`, rarity, fx, desc: base.desc };
}

// ---------------------------------------------------------------- state
export const FACTIONS = ['kindling', 'dominion', 'syndicate', 'traders'];
const fresh = () => ({
  xp: 0, level: 1, points: 0, skills: {}, align: 0, standing: { kindling: 0, dominion: 0, syndicate: 0, traders: 0 },
  inventory: [], bag: [{ id: 'medkit', n: 2 }], equipped: Object.fromEntries(SLOTS.map(k => [k, null])), buffs: [], quick: ['', '', ''], stats: {}, uid: 1, loadouts: [],
});
export function rpgState() { return G.rpg || (G.rpg = fresh()); }
export const rpgSave = () => JSON.parse(JSON.stringify(rpgState()));

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
// One piece of gear from a save, or null if it is not one
export function cleanGear(it) {
  if (!it || typeof it !== 'object' || !KIND_OF.has(it.slot)) return null;
  const base = Object.hasOwn(ITEMS, it.id) ? ITEMS[it.id] : {}, fx = {};
  if(base.slot&&base.slot!==it.slot)return null;
  const physical=GROUND_WEAPON_SLOTS.includes(it.slot);
  if(physical&&!groundWeaponMetadata(base))return null;
  for (const [k, v] of Object.entries(obj(physical?base.fx:it.fx || base.fx))) if (Object.hasOwn(STATS, k) && Number.isFinite(v)) fx[k] = v;
  return { id: String(it.id), slot: it.slot, name: String(physical ? base.name : it.name || base.name || it.id), rarity: base.rarity === 4 ? 4 : clamp(num(it.rarity) | 0, 0, 4), fx, desc: String(physical ? base.desc : it.desc || base.desc || ''), ...((it.quality || base.quality) && {quality:itemQuality(it)}) };
}
export function rpgLoad(saved) {
  const o = obj(saved), s = fresh();
  s.xp = clamp(num(o.xp), 0, xpFor(MAXLEVEL)); s.level = levelOf(s.xp); s.align = clamp(num(o.align), -100, 100);
  let spent = 0, refund = 0;
  for (const [id, v] of Object.entries(obj(o.skills))) {
    const r = Math.max(0, Math.floor(num(v))), k = Object.hasOwn(SKILLS, id) ? Math.min(r, SKILLS[id].max) : 0;
    if (k) s.skills[id] = k; spent += k; refund += r - k;
  }
  // ranks in dropped or shrunk skills come back as points
  s.points = Number.isFinite(o.points) ? Math.max(0, o.points + refund) : Math.max(0, s.level - 1 - spent);
  for (const f of FACTIONS) s.standing[f] = clamp(num(obj(o.standing)[f]), -100, 100);
  for (const [k, v] of Object.entries(obj(o.stats))) if (Number.isFinite(v)) s.stats[k] = v;
  const seen = new Set();
  for (const it of Array.isArray(o.inventory) ? o.inventory : []) {
    const g = cleanGear(it); if (s.inventory.length >= CAP || !g || !Number.isInteger(it.uid) || seen.has(it.uid)) continue;
    seen.add(it.uid); s.inventory.push({ ...g, uid: it.uid });
  }
  s.uid = Math.max(num(o.uid, 1), 1, ...[...seen].map(u => u + 1));
  // saves from before the pack held anything but gear start with the same two medkits as a new game
  if (Object.hasOwn(o, 'bag')) s.bag = B.loadBag(o.bag, s.inventory.length);
  else s.bag = s.bag.slice(0, B.room({ inventory: s.inventory, bag: [] }));
  const used = new Set();
  for (const slot of SLOTS) { const u = obj(o.equipped)[slot], it = s.inventory.find(i => i.uid === u); const req=ITEMS[it?.id]?.acquisition&&ITEMS[it.id].req;const eligible=!req||((!req.level||s.level>=req.level)&&(!req.flag||G.flags?.[req.flag])&&(!req.faction||(s.standing[req.faction[0]]||0)>=req.faction[1])); if (it && eligible && it.slot === kind(slot) && !used.has(u)) { s.equipped[slot] = u; used.add(u); } }
  for (const b of Array.isArray(o.buffs) ? o.buffs : []) { const d = b && typeof b.id === 'string' && B.def(b.id); if (d?.fx?.buff && b.t > 0 && s.buffs.length < B.MAXBUFFS && !s.buffs.some(q => q.id === d.id)) s.buffs.push({ id: d.id, t: Math.min(b.t, d.fx.buff.secs) }); }
  if (Array.isArray(o.quick)) s.quick = s.quick.map((_, i) => (B.def(o.quick[i])?.use ? o.quick[i] : ''));
  s.loadouts=(Array.isArray(o.loadouts)?o.loadouts:[]).filter(v=>v&&typeof v.name==='string'&&v.name.trim()&&v.name.length<=32).slice(0,8).map(v=>({name:v.name,equipped:Object.fromEntries(SLOTS.map(k=>[k,Number.isInteger(v.equipped?.[k])?v.equipped[k]:null]))}));
  equipRev++;return (G.rpg = s);
}

export function addXp(n, why) {
  const s = rpgState(), gained = clamp(Math.round(num(n)), 0, xpFor(MAXLEVEL) - s.xp), was = s.level;
  s.xp += gained; s.level = levelOf(s.xp); s.points += s.level - was;
  if (gained && why) s.stats['xp.' + why] = (s.stats['xp.' + why] || 0) + gained;
  return { gained, levelsUp: s.level - was, level: s.level };
}
export function xpProgress() {
  const s = rpgState(); if (s.level >= MAXLEVEL) return 1;
  return (s.xp - xpFor(s.level)) / (xpFor(s.level + 1) - xpFor(s.level));
}

export const rank = id => rpgState().skills[id] || 0;
const onSide = a => !a || (a.side === 'calm' ? rpgState().align >= a.at : rpgState().align <= -a.at);
// a learned skill goes dormant while its alignment gate is not met
export const active = id => rank(id) > 0 && onSide(SKILLS[id]?.align);
export function canLearn(id) {
  const n = SKILLS[id], s = rpgState(), no = why => ({ ok: false, why });
  if (!n) return no('Unknown skill');
  if (rank(id) >= n.max) return no('Fully learned');
  if (s.level < n.level) return no(`Needs level ${n.level}`);
  const miss = n.req.find(r => !rank(r)); if (miss) return no(`Needs ${SKILLS[miss].name}`);
  if (!onSide(n.align)) return no(`Needs ${n.align.side === 'calm' ? 'Calm' : 'Fury'} ${n.align.at}`);
  if (s.points < 1) return no('No skill points');
  return { ok: true, why: '' };
}
export function learn(id) {
  const c = canLearn(id); if (!c.ok) return c;
  const s = rpgState(); s.points--; s.skills[id] = rank(id) + 1;
  return c;
}

// Other sources of bonuses (finds.js adds its echoes here); each gets the stat key and returns a number
export const extraBonus = [];
// food, drink and remedies that last a while
extraBonus.push(key => (G.rpg?.buffs || []).reduce((a, b) => a + (B.def(b.id)?.fx?.buff?.fx[key] || 0), 0));
// what a specialisation gives
extraBonus.push(key => Object.keys(SPEC).reduce((a, t) => { const p = SPEC[t].perk[key]; if (!p) return a; const n = treePoints(t); return a + (n >= MASTER ? p * 2 : n >= SPECIALIST ? p : 0); }, 0));
export function tickBuffs(dt) {
  const s = G.rpg; if (!s?.buffs?.length) return '';
  for (const b of s.buffs) b.t -= dt;
  const over = s.buffs.filter(b => b.t <= 0); if (over.length) s.buffs = s.buffs.filter(b => b.t > 0);
  return over.map(b => B.def(b.id)?.name).join(', ');
}
export function stat(key, base) {
  const d = STATS[key], b = base ?? d?.base ?? 0; if (!d) return b;
  const s = rpgState(); let sum = 0;
  for (const id in s.skills) { const v = SKILLS[id]?.fx[key]; if (v && active(id)) sum += v * s.skills[id]; }
  for (const slot of SLOTS) sum += equippedItem(slot)?.fx[key] || 0;
  for (const f of extraBonus) sum += f(key) || 0;
  return d.mode === 'mul' ? b * Math.max(.2, 1 + sum) : b + sum;
}

// ---------------------------------------------------------------- alignment and standing
const side = v => (v <= -30 ? 'fury' : v >= 30 ? 'calm' : 'neutral');
export const alignName = () => side(rpgState().align);
export function shift(n, why) {
  const s = rpgState(), was = side(s.align);
  s.align = clamp(s.align + num(n), -100, 100);
  if (why) s.stats['align.' + why] = (s.stats['align.' + why] || 0) + num(n);
  return { value: s.align, crossed: side(s.align) !== was, from: was, to: side(s.align) };
}
export function addStanding(faction, n) {
  const st = rpgState().standing; if (!FACTIONS.includes(faction)) return 0;
  const move = (f, d) => { st[f] = clamp(st[f] + d, -100, 100); };
  move(faction, num(n));
  if (faction === 'kindling') move('dominion', -num(n) / 2); else if (faction === 'dominion') move('kindling', -num(n) / 2);
  return st[faction];
}
export function standingName(faction) {
  const v = rpgState().standing[faction] || 0;
  return v <= -50 ? 'hostile' : v <= -15 ? 'wary' : v < 15 ? 'neutral' : v < 60 ? 'trusted' : 'sworn';
}
export function priceMul(faction) {
  const v = G.rpg?.standing?.[faction] || 0;
  return 1 - v / 100 * (v < 0 ? .25 : .2);
}

// ---------------------------------------------------------------- inventory
const find = uid => rpgState().inventory.find(i => i.uid === uid);
export function equippedItem(slot) { const u = rpgState().equipped[slot]; return u == null ? null : find(u) || null; }
// Physical weapon identities are authoritative catalog definitions, not saved stats or an item's claimed slot.
export function weaponItemInfo(itemOrId) {
  const item=typeof itemOrId==='object'&&itemOrId!==null?itemOrId:null,id=item?.id??itemOrId;
  if(typeof id!=='string'||!Object.hasOwn(ITEMS,id))return null;
  const base=ITEMS[id],meta=groundWeaponMetadata(base);
  if(!meta||(item&&item.slot!==base.slot))return null;
  const quality=itemQuality(item||base);
  return {...meta,id,name:base.name,slot:base.slot,quality,qualityScale:QUALITY[quality].improvement};
}
export function equippedGroundWeapon(index) {
  const slot=WEAPON_SLOT_BY_INDEX[index];return !slot||G.prologueActive?null:weaponItemInfo(equippedItem(slot));
}
export function currentBladeForm() { return bladeForm(equippedItem('frame')?.id); }
export function bladeMastery(form = currentBladeForm()) { return masteryProgress(rpgState().stats['blade.form.' + form.id]); }
export function bladeMasteryRank(form = currentBladeForm()) { return masteryRank(bladeMastery(form)); }
export function practiceBlade(form = currentBladeForm()) {
  if (!G.flags.blade || !BLADE_FORMS.includes(form) || !equippedItem('frame')) return false;
  const s = rpgState().stats, k = 'blade.form.' + form.id, before = bladeMastery(form);
  s[k] = stepMastery(before); const up = masteryRank(s[k]) > masteryRank(before);
  if (up && masteryRank(s[k]) >= 3) grantBladeColor('viridian');
  return up;
}
// Blade colour ownership and selection live in G.flags.stillblade {colors, color}
// (ids, so a palette change never reshuffles a save). Colour is independent of
// the equipped frame and its tier. A pre-palette save that had chosen a tone
// keeps it; everyone else starts with Emerald.
const HUES = W.defineCatalog('blade-hue', BLADE_COLORS.map(c => ({ ...c, fits: { slot: 'frame' }, req: { level: c.level } })), { free: DEFAULT_COLOR });
const FRAME_TARGET = { slot: 'frame' };
function bladeState() {
  let raw = G.flags.stillblade;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    const old = rpgState().stats['blade.color'], id = Number.isInteger(old) ? LEGACY_COLOR_IDS[old] : null;
    raw = { owned: id && id !== DEFAULT_COLOR ? ['amber', id] : [], selected: id };
  }
  // Same table for stored and live state; unknown ids and a missing selection are repaired.
  return G.flags.stillblade = W.normalize(HUES, { owned: raw.owned ?? raw.colors, selected: raw.selected ?? raw.color });
}
export const ownsBladeColor = id => bladeState().owned.includes(id);
export const grantBladeColor = id => W.grant(HUES, bladeState(), id);
export function bladePalette() {
  const t = bladeState();
  return BLADE_COLORS.map(c => ({ ...c, unlocked: t.owned.includes(c.id), owned: t.owned.includes(c.id), selected: t.selected === c.id }));
}
export const currentBladeColor = () => bladeColor(bladeState().selected);
export function selectBladeColor(which) {
  const c = typeof which === 'string' ? COLOR_BY_ID[which] : BLADE_COLORS[which];
  return !!c && W.select(HUES, bladeState(), c.id);
}
export const hueQuote = (id, mul = 1, cost) => W.quote(HUES, bladeState(), id, { wallet: G, target: FRAME_TARGET, ctx: { level: rpgState().level, flags: G.flags }, cost });

export function give(item) {
  const s = rpgState(), it = typeof item === 'string' ? cleanGear(Object.hasOwn(ITEMS, item) ? ITEMS[item] : null) : GROUND_WEAPON_SLOTS.includes(item?.slot) ? cleanGear(item) : item;
  if (!it || B.used(s) >= CAP) return false;
  const e = { ...it, fx: { ...it.fx }, uid: s.uid++ }; s.inventory.push(e); return e;
}
export function equip(uid, where) {
  const s = rpgState(), it = find(uid); if (!it || unmet(ITEMS[it.id]?.req) || (GROUND_WEAPON_SLOTS.includes(it.slot)&&!weaponItemInfo(it))) return false;
  let slot = it.slot;
  if (slot === 'ship') {
    const now = ['ship1', 'ship2'].find(k => s.equipped[k] === uid);
    slot = where === 'ship1' || where === 'ship2' ? where : now || (s.equipped.ship1 == null ? 'ship1' : s.equipped.ship2 == null ? 'ship2' : 'ship1');
  } else if (where && where !== slot) return false;
  for (const k of SLOTS) if (s.equipped[k] === uid) s.equipped[k] = null;
  s.equipped[slot] = uid; equipRev++;return slot;
}
export function unequip(slot) {
  const s = rpgState(), u = s.equipped[slot]; if (u == null) return false;
  s.equipped[slot] = null; equipRev++;return true;
}
export function saveLoadout(name) {
  const s=rpgState(), n=String(name||'').trim().slice(0,32);
  if(!n)return {ok:false,why:'Name the loadout'};
  const i=s.loadouts.findIndex(v=>v.name===n);
  if(i<0&&s.loadouts.length>=8)return {ok:false,why:'Eight loadouts are the limit'};
  const row={name:n,equipped:{...s.equipped}};
  if(i>=0)s.loadouts[i]=row;else s.loadouts.push(row);
  return {ok:true};
}
export function applyLoadout(name){
  const s=rpgState(),v=s.loadouts.find(v=>v.name===name);
  if(!v)return {ok:false,why:'No such loadout'};
  const uids=new Set(),next={};
  for(const k of SLOTS){const uid=v.equipped[k];if(uid==null){next[k]=null;continue;}
    const it=find(uid);if(!it||it.slot!==kind(k)||uids.has(uid)||unmet(ITEMS[it.id]?.req)||(GROUND_WEAPON_SLOTS.includes(k)&&!weaponItemInfo(it)))return {ok:false,why:'Missing or unavailable '+k+' equipment'};
    uids.add(uid);next[k]=uid;
  }
  s.equipped=next;equipRev++;return {ok:true};
}
export function attunementRank(it){return it&&ITEMS[it.id]?.attune?clamp(Math.floor(rpgState().stats['attune.'+it.id]||0),0,3):0;}
export function attuneEquipped(){
  const p=G.player?.pos;
  if(!G.flags.hush||G.zone!=='city'||G.mode!=='foot'||!G.player?.alive||!p||Math.hypot(p.x+1815,p.y-180,p.z+1122)>4.5)return {ok:false,why:'Meditate in the opened Tacet sanctuary'};
  const it=[equippedItem('relic'),equippedItem('blade')].find(x=>ITEMS[x?.id]?.attune);
  if(!it)return {ok:false,why:'Equip an attunable keystone or relic'};
  const n=attunementRank(it),threshold=[4,8,14][n];if(n>=3)return {ok:false,why:'This piece is fully attuned'};
  if(rpgState().level<threshold)return {ok:false,why:'Return at level '+threshold};
  rpgState().stats['attune.'+it.id]=n+1;equipRev++;return {ok:true,name:it.name,rank:n+1};
}
extraBonus.push(key=>key==='focusRegen'&&G.flags.hush?([equippedItem('relic'),equippedItem('blade')].reduce((n,it)=>n+attunementRank(it),0)*.2):0);
export function removeLoadout(name){const s=rpgState(),i=s.loadouts.findIndex(v=>v.name===name);if(i<0)return false;s.loadouts.splice(i,1);return true;}
const SET_BONUSES={work:{hpMax:4},field:{dashCooldown:-.035},formal:{hpRegen:1},hush:{focusMax:3}};
export function equipmentSets(){
  const counts={};for(const slot of SLOTS){const it=equippedItem(slot),family=ITEMS[it?.id]?.family;if(family)counts[family]=(counts[family]||0)+1;}
  return Object.entries(counts).map(([family,count])=>({family,count,active:count>=3,fx:SET_BONUSES[family.split('_').at(-1)]||{}}));
}
let setRev=-1,setState=null,setEffects={};
extraBonus.push(key=>{if(setRev!==equipRev||setState!==G.rpg){setRev=equipRev;setState=G.rpg;setEffects={};for(const row of equipmentSets().filter(x=>x.active))for(const [k,v] of Object.entries(row.fx))setEffects[k]=(setEffects[k]||0)+v;}return setEffects[key]||0;});
// a named piece sold in shops carries its own worth; rolled gear is priced by rarity and how much it does
export const sellValue = item => (item ? ITEMS[item.id]?.value ?? [60, 180, 500, 1400, 3200][item.rarity] + 25 * Object.keys(item.fx).length : 0);
export function remove(uid) {
  const s = rpgState(), i = s.inventory.findIndex(e => e.uid === uid); if (i < 0) return false;
  for (const k of SLOTS) if (s.equipped[k] === uid) s.equipped[k] = null;
  equipRev++;return s.inventory.splice(i, 1)[0];
}
// mul is the vendor's priceMul. Selling stays well under buying at every standing, so no vendor can be milked.
export const buyPrice = (item, mul = 1) => Math.ceil(sellValue(item) * 2.5 * mul);
export const sellPrice = (item, mul = 1) => Math.floor(sellValue(item) * (2 - mul));
export function sell(uid, mul = 1) {
  const it = remove(uid); if (!it) return 0;
  const v = sellPrice(it, mul); G.credits += v; return v;
}
const SUB = { blade: 'stillblade', grip: 'stillblade', frame: 'stillblade', gun: 'weapon', ship: 'ship', rig: 'ship', ...Object.fromEntries(GROUND_WEAPON_SLOTS.map(s=>[s,'weapon'])) };
for (const it of Object.values(ITEMS)) B.register({ id: it.id, kind: 'gear', sub: SUB[it.slot] || 'apparel', rarity: it.rarity, stack: 1, value: sellValue(it), name: it.name, desc: it.desc, slot: it.slot, fx: it.fx, ...Object.fromEntries(['quality','origin','family','manufacturer','visual','acquisition','vendor','contextDrop','attune','weapon'].filter(k=>it[k]!==undefined).map(k=>[k,it[k]])), tags: it.tags || [], drop: it.drop !== false, ...(it.req && { req: it.req }) });

// Workshop transactions operate on an owned individual piece and existing hold materials.
// Quotes do not mutate; upgrade and dismantle revalidate immediately before the transaction.
const failed = why => ({ok:false,why});
const workshopItem = uid => find(uid);
export function equipmentQuote(uid, action) {
  const it=workshopItem(uid), s=rpgState(), base=ITEMS[it?.id];
  if(!it || !base || base.rarity===4 || base.earned || base.unique || base.slot==='frame')return failed('This piece cannot be altered');
  if(action==='dismantle'){
    if(SLOTS.some(k=>s.equipped[k]===uid))return failed('Unequip it first');
    if(cargoRoom()<1)return failed('Hold is full');
    // One scrap, never more than the cost of a stocked common item; nothing is created from quest/unique equipment.
    if(sellValue(it)<55)return failed('Too little recoverable material');
    return {ok:true,material:'scrap',quantity:1,cost:0};
  }
  if(action!=='upgrade')return failed('Unknown workshop action');
  const q=QUALITIES.indexOf(itemQuality(it));
  if(q>=QUALITIES.length-1)return failed('Already masterwork');
  if(unmet(base.req))return failed(unmet(base.req));
  const scrap=2+q,cost=80+q*70+Math.ceil(sellValue(it)*.25);
  if((G.cargo.scrap||0)<scrap)return failed('Needs '+scrap+' scrap');
  if(G.credits<cost)return failed('Not enough credits');
  return {ok:true,quality:QUALITIES[q+1],scrap,cost};
}
export function equipmentWorkshop(uid, action){
  const q=equipmentQuote(uid,action);if(!q.ok)return q;
  const it=workshopItem(uid);
  if(action==='dismantle'){if(!remove(uid))return failed('Item disappeared');G.cargo.scrap=(G.cargo.scrap||0)+q.quantity;return q;}
  const ratio=QUALITY[q.quality].improvement/QUALITY[itemQuality(it)].improvement;
  const fx={};for(const [k,v] of Object.entries(it.fx)){
    // Never modify unlock thresholds or boolean-like statistics. Retain each original penalty.
    const d=STATS[k], benefit=(['dmgTaken','dashCooldown','focusCost','heavyCharge','lockTime','rollCooldown','skipCharge','gunSpread','shipHeat'].includes(k)?v<0:v>0);
    fx[k]=benefit&&d&&Math.abs(v)!==1?round(v*ratio):v;
  }
  G.credits-=q.cost;G.cargo.scrap-=q.scrap;it.fx=fx;it.quality=q.quality;equipRev++;return q;
}

// ---------------------------------------------------------------- the pack: stacks of consumables, valuables and quest items (js/inventory.js)
export const packUsed = () => B.used(rpgState());
export const packRoom = () => B.room(rpgState());
export const itemCount = id => B.count(rpgState(), id);
export const itemFits = id => B.fits(rpgState(), id);
export const addItem = (id, n = 1) => B.addTo(rpgState(), id, n);
export const takeItem = (id, n = 1) => B.takeFrom(rpgState(), id, n);
export const dropItem = (id, n = 1) => B.dropFrom(rpgState(), id, n);
export const useItem = id => B.useFrom(rpgState(), id);
export const sortPack = () => B.sortBag(rpgState());
export function sellItem(id, mul = 1) {
  const v = B.itemSellPrice(id, mul); if (!v || !takeItem(id, 1)) return 0;
  G.credits += v; return v;
}
export function buyItem(id, mul = 1) {
  const p = B.itemBuyPrice(id, mul); if (!p || G.credits < p || !itemFits(id)) return false;
  G.credits -= p; return addItem(id, 1) === 1;
}

// ---------------------------------------------------------------- crafting
export const MATERIALS = { scrap: 'Scrap', ore: 'Belt ore', plating: 'Hull plating', coolant: 'Coolant', lumen: 'Lumen glass' };
const R = (id, name, at, needs, cost, gives, desc) => ({ id, name, at, needs, cost, gives, desc });
export const RECIPES = Object.fromEntries([
  R('press_plate', 'Press plating', 'grist', { scrap: 4 }, 20, { mat: { plating: 1 } }, 'Flatten several bad things into one good one.'),
  R('cord_grip', 'Wrap a grip', 'odessa', { scrap: 3 }, 40, { item: 'cord_grip' }, 'Cord, glue, thumbs.'),
  R('coil_mod', 'Wind a coil', 'quill', { scrap: 3, ore: 2 }, 80, { item: 'coil_mod' }, 'A cooler gun for a patient person.'),
  R('work_coat', 'Stitch a coat', 'odessa', { scrap: 4, plating: 1 }, 100, { item: 'work_coat' }, 'Warm, and faintly armoured.'),
  R('plate_mod', 'Fit spare plating', 'odessa', { plating: 3, ore: 2 }, 150, { item: 'plate_mod' }, 'More ship between you and them.'),
  R('gun_roll', 'Tinker a gun part', 'quill', { ore: 4, plating: 2, coolant: 1 }, 400, { roll: ['gun', 2] }, 'Quill will not promise which part.'),
  R('key_roll', 'Cut a keystone', 'odessa', { lumen: 4, ore: 3 }, 600, { roll: ['blade', 2] }, 'Cut it once. Listen. Cut it again.'),
  ...BLADE_FORMS.filter(f => f.id !== 'standard').map(f => ({ ...R('form_' + f.id, 'Assemble ' + f.name, 'odessa', { scrap: 2 + f.rarity, lumen: f.rarity + 1, ore: f.rarity + 1 }, Math.ceil(f.value * .65), { item: FRAME_ID(f) }, f.desc), req: { flag: 'blade', level: f.level } })),
  ...BLADE_COMPONENTS.map(d=>({ ...R('tune_'+d.id, 'Assemble '+d.name, d.recipe.at, d.recipe.needs, d.recipe.cost, {item:d.id}, d.desc),req:d.req })),
  ...BLADE_COLORS.filter(c => c.src === 'bench').map(c => ({ ...R('tone_' + c.id, 'Tune ' + c.name + ' lens', c.at, { lumen: 2 + (c.level > 5) }, c.cost, { tone: c.id }, 'A blade tone for any frame you own. Colour never changes the frame\u2019s tier or statistics.'), req: { flag: 'blade', level: c.level } })),
  R('module_roll', 'Rebuild a module', 'odessa', { plating: 4, coolant: 2, scrap: 4 }, 500, { roll: ['ship', 2] }, 'Salvage with ambitions.'),
  { ...R('sig_tolling', 'Tune a tolling stone', 'odessa', { lumen: 6, ore: 2 }, 700, { item: 'tolling_key' }, 'Odessa strikes it, waits, and strikes it again.'), req: { level: 8 } },
  { ...R('sig_auger', 'Grind an auger lens', 'quill', { lumen: 5, plating: 2 }, 700, { item: 'auger_lens' }, 'Quill grinds it and does not look up.'), req: { level: 10 } },
  R('up_shield', 'Rework the shield', 'odessa', { plating: 5, coolant: 3 }, 500, { upgrade: 'shield' }, 'One shield tier.'),
  R('up_engine', 'Rebore the engines', 'odessa', { ore: 5, coolant: 4 }, 600, { upgrade: 'engine' }, 'One engine tier.'),
  R('up_pack', 'Refill the boost pack', 'quill', { scrap: 4, coolant: 3 }, 300, { upgrade: 'pack' }, 'One boost pack tier.'),
  R('patch_kits', 'Mix hull patch kits', 'odessa', { scrap: 2, plating: 1 }, 30, { bag: ['repair_kit', 2] }, 'Two kits. Shake well, apply angrily.'),
  R('gel', 'Can coolant gel', 'quill', { coolant: 1 }, 40, { bag: ['cool_gel', 3] }, 'Three tins from one can. Quill keeps the difference.'),
  R('medkits', 'Pack field medkits', 'grist', { scrap: 2, coolant: 1 }, 40, { bag: ['medkit', 2] }, 'Mostly clean. Grist swears by the sealant.'),
  R('cells', 'Charge a shield cell', 'grist', { lumen: 1, coolant: 1 }, 60, { bag: ['shield_cell', 1] }, 'Lumen glass, cold, and a spark.'),
].map(r => [r.id, r]));

export const craftCost = (id, mul = 1) => Math.ceil(RECIPES[id].cost * mul);
export function canCraft(id, mul = 1) {
  const r = Object.hasOwn(RECIPES, id) && RECIPES[id], no = why => ({ ok: false, why });
  if (!r) return no('Unknown recipe');
  const locked = unmet(r.req); if (locked) return no(locked);
  const short = Object.entries(r.needs).find(([k, n]) => (G.cargo[k] || 0) < n);
  if (short) return no(`Needs ${short[1]} ${MATERIALS[short[0]].toLowerCase()}`);
  if (G.credits < craftCost(id, mul)) return no('Not enough credits');
  if (ITEMS[r.gives.item]?.signature && ownsGear(r.gives.item)) return no('You already have one');
  if (r.gives.tone && ownsBladeColor(r.gives.tone)) return no('Already in your palette');
  if (r.gives.upgrade && G.upgrades[r.gives.upgrade] >= 3) return no('Nothing better exists');
  if ((r.gives.item || r.gives.roll) && packRoom() < 1) return no('Pack full');
  if (r.gives.bag && itemFits(r.gives.bag[0]) < r.gives.bag[1]) return no('Pack full');
  return { ok: true, why: '' };
}
export function craft(id, mul = 1) {
  const c = canCraft(id, mul); if (!c.ok) return c;
  const r = RECIPES[id], s = rpgState(), made = s.stats.crafted = (s.stats.crafted || 0) + 1;
  const out = { ...c };
  if (r.gives.tone) { // the shared workshop transaction charges and grants atomically
    const q = W.purchase(HUES, bladeState(), r.gives.tone, { wallet: G, target: FRAME_TARGET, ctx: { level: rpgState().level, flags: G.flags }, cost: { credits: craftCost(id, mul), mats: r.needs } });
    if (!q.ok) { s.stats.crafted = made - 1; return q; }
    selectBladeColor(r.gives.tone); out.tone = r.gives.tone; return out;
  }
  for (const [k, n] of Object.entries(r.needs)) if (!(G.cargo[k] -= n)) delete G.cargo[k];
  G.credits -= craftCost(id, mul);
  if (r.gives.item) out.item = give(r.gives.item);
  if (r.gives.roll) { const [slot, tier] = r.gives.roll, seed = [...id].reduce((h, ch) => Math.imul(h, 31) + ch.charCodeAt(0) | 0, made * 7919); out.item = give(rollItem(slot, seed, tier)); }
  if (r.gives.upgrade) { G.upgrades[r.gives.upgrade]++; out.upgrade = r.gives.upgrade; }
  if (r.gives.bag) { addItem(...r.gives.bag); out.bag = r.gives.bag; }
  if (r.gives.mat) { for (const [k, n] of Object.entries(r.gives.mat)) G.cargo[k] = (G.cargo[k] || 0) + n; out.mat = r.gives.mat; }
  return out;
}

// ---------------------------------------------------------------- what events move
const WHO = { kindling: 'The Kindling', dominion: 'The Dominion', syndicate: 'The Sump syndicate', traders: 'The free traders' };
// Both return a line worth showing the player, or ''
export function lean(n, why) {
  const r = shift(n, why);
  if (r.crossed && r.to !== 'neutral') return `You walk in ${r.to === 'calm' ? 'Calm' : 'Fury'} now`;
  return `${n > 0 ? 'Calm' : 'Fury'} +${Math.abs(n)}`;
}
export function stand(faction, n) {
  const was = standingName(faction); addStanding(faction, n);
  const now = standingName(faction); return now === was ? '' : `${WHO[faction]}: ${now}`;
}

// ---------------------------------------------------------------- loot
export let HOLD = 12;
export const setHoldBonus = n => { HOLD = 12 + Math.max(0, n | 0); }; // the active ship's cargo space, set by player.js when it is made
export const holdSize = () => HOLD + stat('holdCap');
export const cargoRoom = () => holdSize() - Object.values(G.cargo).reduce((a, b) => a + b, 0);
// by enemy: chance of materials, how many, which, chance of gear, gear tier
export const DROPS = {
  trooper: [.22, 1, ['scrap', 'scrap', 'plating'], .03, 0],
  thug: [.25, 1, ['scrap'], .03, 0],
  officer: [.5, 1, ['lumen', 'scrap'], .15, 1],
  bulwark: [.55, 2, ['plating'], .15, 1],
  marksman: [.5, 1, ['lumen'], .15, 1],
  baton: [.5, 1, ['plating', 'scrap'], .15, 1],
  silencer: [1, 2, ['lumen'], 1, 2],
  hookman: [.45, 1, ['scrap', 'plating'], .12, 1],
  wisp: [.5, 1, ['coolant', 'lumen'], .1, 1],
  lancet: [.35, 1, ['coolant', 'ore', 'plating'], .05, 0],
  scrapper: [.5, 1, ['scrap', 'ore'], .06, 0],
  halberd: [.7, 2, ['plating', 'coolant'], .15, 1],
  freighter: [1, 2, ['plating', 'coolant'], .2, 1],
  sub: [.7, 1, ['plating', 'coolant', 'lumen'], .1, 1],
};
const SHIPS = ['lancet', 'scrapper', 'halberd', 'freighter'];
// by enemy: chance of one pack item, and which
export const FINDS = {
  trooper: [.1, ['medkit', 'medkit', 'cool_gel', 'chit']], thug: [.18, ['chit', 'chit', 'medkit', 'filament']],
  officer: [.4, ['signet', 'stim', 'medkit', 'chit']], bulwark: [.3, ['shield_cell', 'medkit']], marksman: [.3, ['pulse_cell', 'cool_gel', 'signet']],
  silencer: [1, ['focus_tonic', 'chime', 'signet']],
  hookman: [.25, ['chit', 'filament', 'medkit']],
  wisp: [.2, ['cool_gel', 'pulse_cell']], lancet: [.12, ['repair_kit', 'shield_cell']], scrapper: [.2, ['repair_kit', 'chit', 'filament']],
  halberd: [.35, ['repair_kit', 'shield_cell', 'signet']], freighter: [.5, ['filament', 'chit', 'repair_kit', 'chime']], sub: [.25, ['repair_kit', 'shield_cell']],
};
// by job kind: chance of a pack item, and which; chapters and the Hush quests always leave one
export const JOBFINDS = {
  courier: [.3, ['medkit', 'chit']], fare: [.3, ['chit']], thugs: [.4, ['medkit', 'stim', 'chit']], scrappers: [.4, ['repair_kit', 'filament']], race: [.4, ['cool_gel', 'repair_kit']],
  smuggle: [.5, ['filament', 'chime', 'signet']], relay: [.4, ['shield_cell', 'repair_kit']], mine: [.3, ['repair_kit']], salvage: [.5, ['filament', 'repair_kit', 'chit']],
  convoy: [.4, ['repair_kit', 'shield_cell']], distress: [.5, ['medkit', 'stim', 'repair_kit']], mugging: [.5, ['chit', 'medkit']], skirmish: [.4, ['medkit', 'pulse_cell']],
  hz_cull: [.7, ['stim', 'medkit', 'chit']], hz_strike: [.7, ['repair_kit', 'shield_cell', 'filament']],
  el_siege: [1, ['stim', 'signet', 'chit']], el_tender: [1, ['shield_cell', 'chime', 'signet']],
  journey: [1, ['signet', 'chime']], drowned: [.6, ['chime', 'signet']],
  chapter: [1, ['stim', 'shield_cell', 'repair_kit', 'signet']], hush: [1, ['focus_tonic', 'chime']],
};
// materials a finished job leaves you with, by job kind
export const JOBLOOT = {
  courier: { scrap: 1 }, fare: { scrap: 1 }, thugs: { scrap: 2 }, scrappers: { scrap: 2, ore: 1 }, race: { coolant: 1 },
  smuggle: { coolant: 2, lumen: 1 }, relay: { plating: 2, lumen: 1 }, mine: { ore: 3 }, salvage: { scrap: 2, lumen: 1 },
  convoy: { plating: 2, coolant: 1 }, distress: { coolant: 1, ore: 1 }, mugging: { scrap: 1 }, skirmish: { plating: 1 },
  hz_cull: { plating: 2, scrap: 3 }, hz_strike: { plating: 2, coolant: 2, lumen: 1 }, el_siege: { plating: 3, lumen: 2 }, el_tender: { plating: 4, lumen: 3, coolant: 2 },
  journey: { plating: 2, lumen: 2 }, sluice: { scrap: 1 }, sift: { scrap: 2, lumen: 1 }, chapter: { scrap: 2, plating: 1 }, hush: { lumen: 2 },
};
export const tierFor = base => clamp(base + (rpgState().level >= 10) + (rpgState().level >= 20), 0, 3);
export const gearSlots = () => ['gun', 'coat', ...(G.flags.blade ? ['blade', 'grip'] : [])];
let warned = -1e9;
const full = what => { G.fullAt = G.time || 0; if (Math.abs((G.time || 0) - warned) < 30) return ''; warned = G.time || 0; return what; };
// Adds what fits in the hold; returns how many did
export function addMaterial(key, n) {
  const k = clamp(n | 0, 0, Math.max(0, cargoRoom())); if (k) G.cargo[key] = (G.cargo[key] || 0) + k;
  return k;
}
function collect(mats, slot, tier, random, context=null) {
  const got = [];
  for (const [key, n] of Object.entries(mats)) { const k = addMaterial(key, n); if (k) got.push(`${k} ${MATERIALS[key].toLowerCase()}`); if (k < n) { const w = full('Hold full'); if (w) got.push(w); } }
  if (slot) { const it = give(rollItem(slot, Math.floor(random() * 1e9), tierFor(tier),context)); got.push(it ? it.name : full('Pack full')); }
  return got.filter(Boolean).join(', ');
}
// One pack item from a FINDS row, drawn after everything else so the earlier rolls are unchanged
function rollFind(row, random, mul = 1) {
  if (!row || random() >= row[0] * mul) return '';
  return row[1][Math.floor(random() * row[1].length)];
}
function find1(row, random, mul = 1) {
  const id=rollFind(row,random,mul);
  return id ? addItem(id, 1) ? B.DEFS[id].name : full('Pack full') : '';
}
const join = (...l) => l.filter(Boolean).join(', ');
// ---------------------------------------------------------------- signature pieces
export function signatureState() {
  const f = G.flags || (G.flags = {});
  let o = f.signatures; if (!o || typeof o !== 'object' || Array.isArray(o)) o = f.signatures = {};
  if (!Number.isInteger(o.n) || o.n < 0) o.n = 0;
  if (!o.seen || typeof o.seen !== 'object' || Array.isArray(o.seen)) o.seen = {};
  return o;
}
// worn, carried, or put away in the locker or at home
export const ownsGear = id => rpgState().inventory.some(i => i.id === id) || [G.flags?.locker, G.flags?.homes].some(b => Array.isArray(b?.gear) && b.gear.some(g => g?.id === id));
const SIG_KILL = { silencer: .35, officer: .05, bulwark: .03, marksman: .03, baton: .03 };
const SIG_JOB = kind => (kind.startsWith('el_') ? .25 : kind.startsWith('hz_') ? .1 : 0);
// A second stream, seeded from a saved count, so the game's own rolls come out as they always did
function rollSignature(chance) {
  if (!(chance > 0)) return '';
  const o = signatureState(), r = rng((Math.imul(++o.n, 0x9E3779B1) ^ (rpgState().xp | 0) ^ 0x5169) >>> 0);
  if (r() >= chance) return '';
  const reserved=G.corpseReservedSignatures?.();
  const left = SIGNATURE_ITEMS.filter(i => !ownsGear(i.id)&&!reserved?.has(i.id)); if (!left.length) return '';
  return left[Math.floor(r() * left.length)].id;
}
function grantSignature(chance) {
  const id=rollSignature(chance);
  return id ? give(id)?.name || '' : '';
}

// Shared existing drop table and roll order for immediate salvage and physical bodies.
function rollKill(e,random){
  const d = DROPS[e.kind === 'sub' ? 'sub' : e.type]; if (!d) return null;
  const [chance, many, kinds, gear, tier] = d, mul = stat('lootMul', 1), expect = chance * mul;
  const n = (Math.floor(expect) + (random() < expect % 1)) * many, mats = n ? { [kinds[Math.floor(random() * kinds.length)]]: n } : {};
  let slot = null;
  if (random() < gear * mul) { const s = gearSlots(); slot = e.kind === 'sub' || SHIPS.includes(e.type) ? 'ship' : s[Math.floor(random() * s.length)]; }
  return {mats,slot,tier};
}
// Salvage from supported non-body enemies retains existing immediate behavior.
export function lootKill(e, random = Math.random) {
  const roll=rollKill(e,random);if(!roll)return '';
  return join(collect(roll.mats, roll.slot, roll.tier, random), find1(FINDS[e.kind === 'sub' ? 'sub' : e.type], random, stat('lootMul', 1)), grantSignature(SIG_KILL[e.type]));
}
// The same contextual goods and exact rolled gear are prepared once, not given.
export function rollCorpseLoot(e,random=Math.random){
  if(e.type==='drainhound')return [{kind:'item',id:'drainhound_hide',n:1}];
  const roll=rollKill(e,random);if(!roll)return [];
  const drops=Object.entries(roll.mats).map(([id,n])=>({kind:'material',id,n}));
  if(roll.slot){const gear=rollItem(roll.slot,Math.floor(random()*1e9),tierFor(roll.tier));if(gear)drops.push({kind:'gear',gear});}
  const id=rollFind(FINDS[e.type],random,stat('lootMul',1));if(id)drops.push({kind:'item',id,n:1});
  const signature=rollSignature(SIG_KILL[e.type]);if(signature)drops.push({kind:'signature',id:signature});
  return drops;
}
// Pay in kind for a finished job or chapter. Chapters always bring a piece of gear.
export function lootJob(kind, random = Math.random) {
  const mul = stat('lootMul', 1), mats = {};
  for (const [k, n] of Object.entries(JOBLOOT[kind] || {})) { const x = n * mul; mats[k] = Math.floor(x) + (random() < x % 1); }
  const sure = kind === 'chapter' || kind === 'hush', s = [...gearSlots(), 'ship'];
  const origin=G.zone==='city'||G.zone==='space'?'veyra':String(G.zone).replace(/-orbit$/,'');
  const got = collect(mats, sure || random() < .35 * mul ? s[Math.floor(random() * s.length)] : null, 1, random,sure?null:{origin,activity:'job',level:rpgState().level,flags:G.flags});
  return join(got, find1(JOBFINDS[kind], random, sure ? 1 : mul), grantSignature(SIG_JOB(String(kind))));
}

// ---------------------------------------------------------------- vendors
// whose standing sets each seller's prices
export const VENDOR = { odessa: 'kindling', quartermaster: 'kindling', quill: 'traders', cassius: 'traders', ngozi: 'traders', trader: 'traders', brannik: 'traders', bar: 'traders', moth: 'syndicate', grist: 'syndicate', lusk: 'syndicate', vessa: 'traders', cobb: 'traders', pim: 'syndicate', sable: 'syndicate', hale: 'dominion' };
export const vendorMul = who => (VENDOR[who] ? priceMul(VENDOR[who]) * (G.freeHere ? .9 : 1) : 1);
// pack items each seller keeps in stock, always
export const SUPPLIES = { odessa: ['repair_kit', 'shield_cell'], quill: ['cool_gel', 'pulse_cell', 'medkit'], moth: ['stim', 'focus_tonic', 'medkit'], grist: ['repair_kit', 'cool_gel'], sable: ['medkit', 'stim'], quartermaster: ['medkit', 'repair_kit', 'pulse_cell'] };
export const WARES = { odessa: [['ship', 'coat'], 0], quill: [['gun', 'grip', 'blade'], 1], moth: [['gun', 'coat', 'ship', 'blade'], 2] };
// Three pieces per vendor, the same until the period changes
export function wares(who, period) {
  const w = WARES[who]; if (!w) return [];
  const slots = w[0].filter(s => G.flags.blade || (s !== 'blade' && s !== 'grip'));
  return [0, 1, 2].map(i => rollItem(slots[i % slots.length], [...who].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, period * 97 + i), tierFor(w[1])));
}
