import { STARFIGHTERS } from './starfighter-catalog.js';
// The expanded fitting catalogue: pure data, merged into MODS by fleet.js. Veyra has no brands; a part is
// known by the yard that builds it. mul/add change the numbers in fleet.js spec(), gun replaces the gun.

export const YARDS = Object.freeze({
  veyran: 'Veyran independent yards', kharuun: 'Kharuun trade cooperatives', frontier: 'Frontier industrial yards',
  elyndran: 'Elyndran research yards', chandran: 'Chandran civic yards', habesian: 'Habesian private yards',
});
export const RARITY = Object.freeze(['', 'Common', 'Uncommon', 'Rare', 'Prototype']);
// What a hull is for. A module with `fits` goes only on those classes; one without goes on anything.
export const HULL_CLASS = Object.freeze({
  ...Object.fromEntries(Object.keys(STARFIGHTERS).map(type => [type, 'fighter'])),
  kestrel: 'fighter', vanguard: 'fighter', sovereign: 'fighter',
  stiletto: 'racer', phantom: 'racer', spectre: 'racer',
  mule: 'hauler', atlas: 'hauler', leviathan: 'hauler', heron: 'courier',
});
export const CLASS_NAME = Object.freeze({ fighter: 'starfighters', racer: 'racers', hauler: 'haulers', courier: 'couriers', light: 'light craft' });
// Which yard laid down each hull a pilot can own
export const HULL_YARD = Object.freeze({
  ...Object.fromEntries(Object.entries(STARFIGHTERS).map(([type, row]) => [type, row.yard])),
  kestrel: 'veyran', stiletto: 'chandran', mule: 'frontier', heron: 'kharuun', vanguard: 'veyran', atlas: 'kharuun',
  phantom: 'chandran', sovereign: 'habesian', leviathan: 'frontier', spectre: 'elyndran',
});
// Drive flame: the yard's own tune, unless a fitted engine burns differently
const YARD_PLUME = { veyran: 0x59d8ff, kharuun: 0x52f0c8, frontier: 0xffa04a, elyndran: 0x7dffb0, chandran: 0x9ab4ff, habesian: 0xc79bff };
const ENGINE_PLUME = { sprint: 0xff7a3d, longburn: 0xffc45a, vanes: 0x8fe6ff, caravan: 0x52f0c8, yardthrust: 0xff9440, courier: 0xd8ecff, regatta: 0xff4f7a, gimbal: 0x7dffb0, tug: 0xffa04a, recirc: 0x6affe0, trim: 0xc79bff };
export const plumeColor = (type, engine) => ENGINE_PLUME[engine] ?? YARD_PLUME[HULL_YARD[type]] ?? 0x59d8ff;
export const hullClass = type => (Object.hasOwn(HULL_CLASS, type) ? HULL_CLASS[type] : 'light');
export const fitsHull = (mod, type) => !mod?.fits || !type || mod.fits.includes(hullClass(type));

const M = (slot, maker, rarity, name, price, desc, o = {}) => ({ slot, maker, rarity, name, price, desc, mul: {}, add: {}, ...o });
const HEAVY = ['hauler', 'fighter'], NIMBLE = ['racer', 'fighter', 'courier'];

export const MORE_MODS = Object.freeze({
  // ---- guns
  rotary: M('weapon', 'veyran', 2, 'Rotary cascade', 4200, 'Twenty bolts a second, each one small. Holds a stream on a fighter.', { gun: { cd: .05, dmg: .55, heat: .022, w: .18, len: 7, speed: 1100, pitch: 1.5 } }),
  slug: M('weapon', 'frontier', 3, 'Mass slug driver', 6400, 'Two shots a second that arrive almost as they leave. Very hot.', { req: { level: 8 }, fits: HEAVY, gun: { cd: .55, dmg: 6, heat: .17, w: .7, len: 26, speed: 2200, life: 1.2, col: 0xbfe6ff, pitch: .45 } }),
  shrapnel: M('weapon', 'frontier', 2, 'Shrapnel array', 3400, 'Five pellets in a wide cone. A wall at the range you should not be at.', { gun: { cd: .4, dmg: .8, n: 5, spread: .06, heat: .1, w: .3, len: 4, speed: 760, life: .6, col: 0xffb866, pitch: .7 } }),
  cutter: M('weapon', 'frontier', 2, 'Yard cutter', 2900, 'A salvage torch with ambitions. Heavy damage, very short reach.', { gun: { cd: .09, dmg: 1.05, heat: .03, w: .45, len: 6, speed: 900, life: .45, col: 0x9dffb0, pitch: 1.2 } }),
  longwave: M('weapon', 'elyndran', 3, 'Longwave survey beam', 5600, 'Survey optics that happen to burn. Reaches far past stock guns.', { req: { level: 7 }, gun: { cd: .16, dmg: 1.5, heat: .055, w: .22, len: 16, speed: 1500, life: 1.9, col: 0x9ad8ff, pitch: 1.1 } }),
  coldbore: M('weapon', 'chandran', 2, 'Cold-bore pair', 3100, 'Barely warms. Lighter hits, and you can hold the trigger.', { gun: { cd: .105, dmg: .86, heat: .012, w: .26, len: 10, speed: 1000, pitch: .9 } }),
  linked: M('weapon', 'kharuun', 2, 'Caravan linked volley', 3800, 'Each barrel throws two bolts side by side. Forgiving aim.', { gun: { cd: .16, dmg: .8, n: 2, spread: .008, heat: .06, w: .28, len: 9, speed: 950, col: 0xffd27a, pitch: .85 } }),
  courtfire: M('weapon', 'habesian', 4, 'Court-pattern repeater', 8800, 'A house armoury piece. Fast, long and even; priced for heirs.', { req: { level: 12 }, gun: { cd: .085, dmg: .98, heat: .028, w: .26, len: 14, speed: 1350, life: 1.45, col: 0xe8c8ff, pitch: 1.25 } }),
  // ---- engines
  caravan: M('engine', 'kharuun', 1, 'Caravan drive', 1900, 'Built for crossings. More boost in the tank, a shade off the top.', { mul: { boostTime: 1.3, max: .98, charge: .9 } }),
  yardthrust: M('engine', 'frontier', 1, 'Yard thrusters', 1700, 'Shoves hard from a standstill and runs out of breath early.', { mul: { accel: 1.25, max: .95 } }),
  courier: M('engine', 'veyran', 2, 'Courier nozzles', 3200, 'Top speed, bought by shaving structure out of the engine bay.', { mul: { max: 1.14, boost: 1.06, hull: .92 } }),
  regatta: M('engine', 'chandran', 3, 'Regatta injectors', 5400, 'Race-day boost that burns through the tank in a hurry.', { req: { level: 6 }, fits: NIMBLE, mul: { boost: 1.22, boostTime: .75 } }),
  gimbal: M('engine', 'elyndran', 2, 'Gimbal ring', 3300, 'The exhaust steers. Sharp turns, soft shove.', { mul: { turn: 1.22, accel: .95 } }),
  tug: M('engine', 'frontier', 2, 'Tug coupling', 2700, 'Salvage-tug gearing: moves a full hold briskly, never fast.', { fits: ['hauler', 'courier'], mul: { accel: 1.32, max: .92, turn: 1.06 } }),
  recirc: M('engine', 'kharuun', 2, 'Exhaust recirculator', 2900, 'Refills the boost tank from its own heat.', { mul: { charge: .62 } }),
  trim: M('engine', 'habesian', 3, 'House trim jets', 4800, 'Small jets everywhere. Barrel rolls come round again quickly.', { req: { level: 5 }, mul: { roll: .55, turn: 1.08 } }),
  // ---- plating
  honeycomb: M('armour', 'elyndran', 1, 'Honeycomb plate', 2100, 'A quarter more hull for very little weight.', { mul: { hull: 1.25, accel: .97 } }),
  bulwark: M('armour', 'frontier', 3, 'Bulwark belt', 5200, 'Dock-gate steel. Three quarters more hull, and it flies like it.', { req: { level: 8 }, fits: HEAVY, mul: { hull: 1.75, turn: .87, max: .92, accel: .92 } }),
  ceramic: M('armour', 'chandran', 2, 'Ceramic tiles', 3400, 'Hits that reach the hull do less.', { mul: { resist: .83 } }),
  ramprow: M('armour', 'kharuun', 2, 'Reef ram prow', 2600, 'For pilots who land by feel. Collisions barely mark it.', { mul: { ram: .35, hull: 1.1 } }),
  featherlight: M('armour', 'veyran', 2, 'Stripped frame', 2300, 'Plating taken off and sold back to you. Quicker in every direction.', { fits: NIMBLE, mul: { hull: .82, turn: 1.1, accel: 1.1, max: 1.04 } }),
  reactive: M('armour', 'habesian', 4, 'Reactive laminate', 8200, 'Layers that push back. Tougher and harder to hurt.', { req: { level: 11 }, mul: { resist: .86, hull: 1.18, max: .96 } }),
  // ---- shields
  quickscreen: M('shield', 'veyran', 1, 'Quick-rise screen', 2000, 'Starts coming back almost at once, to a lower ceiling.', { mul: { delay: .5, shield: .86 } }),
  deepwell: M('shield', 'kharuun', 2, 'Deep-well emitter', 3100, 'Half again the shield, slow to refill.', { mul: { shield: 1.5, regen: .7 } }),
  cycler: M('shield', 'elyndran', 2, 'Field cycler', 3300, 'Refills far faster once it starts.', { mul: { regen: 1.8 } }),
  hardlight: M('shield', 'chandran', 3, 'Hard-light screen', 5600, 'A stiffer field: every hit on it counts for less.', { req: { level: 7 }, mul: { screen: .8 } }),
  convoyward: M('shield', 'frontier', 2, 'Convoy ward', 3900, 'Freight-escort pattern. Big, tough and a drag on the engines.', { fits: ['hauler', 'courier'], mul: { shield: 1.4, screen: .9, max: .95 } }),
  courtveil: M('shield', 'habesian', 4, 'Court veil', 8600, 'Deeper, faster and sooner. The house does not say how.', { req: { level: 12 }, mul: { shield: 1.25, regen: 1.3, delay: .8 } }),
  skimfield: M('shield', 'veyran', 2, 'Skim field', 2800, 'A tight field that stays out of the way of the controls.', { mul: { shield: .92, delay: .75, turn: 1.05 } }),
  // ---- reactors
  hotcore: M('reactor', 'frontier', 2, 'Overtuned core', 3500, 'Hotter bolts, and the guns reach their limit sooner.', { mul: { power: 1.18, heatMul: 1.2 } }),
  coolcore: M('reactor', 'elyndran', 2, 'Deep-loop coolant core', 3300, 'Guns shed heat much faster.', { mul: { cool: 1.5, power: .96 } }),
  surgecore: M('reactor', 'kharuun', 1, 'Surge cells', 2300, 'Boost refills sooner and holds a little longer.', { mul: { charge: .75, boostTime: 1.1 } }),
  evencore: M('reactor', 'veyran', 2, 'Balanced core', 3000, 'A little more of everything that draws power.', { mul: { power: 1.07, regen: 1.15, charge: .92 } }),
  sinkcore: M('reactor', 'chandran', 3, 'Heat-sink core', 4900, 'Every shot makes less heat.', { req: { level: 6 }, mul: { heatMul: .72 } }),
  crowncore: M('reactor', 'habesian', 4, 'Sealed house core', 9200, 'Stronger guns and screens. It takes up room the frame used.', { req: { level: 13 }, mul: { power: 1.15, shield: 1.12, hull: .93 } }),
  // ---- sensors
  farscan: M('sensors', 'elyndran', 2, 'Far-horizon array', 2700, 'Picks up targets from much further out.', { mul: { sensor: 1.55, lockRange: 1.2 } }),
  snaplock: M('sensors', 'veyran', 2, 'Snap-lock head', 2900, 'Missile lock comes fast. It sees less far.', { mul: { lock: .62, sensor: .85 } }),
  widegaze: M('sensors', 'kharuun', 1, 'Wide-gaze tracker', 2100, 'Holds a lock with the nose well off the target.', { add: { cone: -.045 } }),
  firecontrol: M('sensors', 'chandran', 3, 'Fire-control suite', 5300, 'Faster lock and a better-timed warhead.', { req: { level: 7 }, mul: { lock: .8, warhead: 1.15 } }),
  picketeye: M('sensors', 'frontier', 2, 'Picket eye', 3100, 'Convoy-watch optics: long reach and a longer missile envelope.', { mul: { sensor: 1.3, lockRange: 1.4 } }),
  houseeye: M('sensors', 'habesian', 4, 'Gallery prism', 7800, 'Sees further, locks sooner, and forgives your nose.', { req: { level: 11 }, mul: { sensor: 1.35, lock: .75, lockRange: 1.25 }, add: { cone: -.025 } }),
  // ---- hyperdrives (in-system skip drives)
  quickcoil: M('hyperdrive', 'veyran', 1, 'Quick-wound coil', 2200, 'The skip drive spools in two thirds of the time.', { mul: { spool: .65 } }),
  surgecoil: M('hyperdrive', 'kharuun', 2, 'Shield-surge coil', 3200, 'Leaves a skip with half the shield rebuilt.', { add: { surge: .5 } }),
  slipcoil: M('hyperdrive', 'elyndran', 2, 'Slipstream coil', 2600, 'Comes out of a skip already moving fast.', { mul: { exit: 2.8 } }),
  purgecoil: M('hyperdrive', 'frontier', 2, 'Purge coil', 2800, 'A skip dumps gun heat and refills the boost tank.', { add: { vent: 1 } }),
  pilotcoil: M('hyperdrive', 'chandran', 3, 'Route-office coil', 4900, 'Spools sooner and dumps gun heat on the way.', { req: { level: 6 }, mul: { spool: .8 }, add: { vent: 1, surge: .15 } }),
  heirloomcoil: M('hyperdrive', 'habesian', 4, 'Old court coil', 8400, 'Fast to spool, fast out, shields restored on arrival.', { req: { level: 12 }, mul: { spool: .7, exit: 2 }, add: { surge: 1 } }),
  // ---- utility
  autoloader: M('utility', 'veyran', 2, 'Rack autoloader', 2500, 'Spent missiles are replaced much sooner.', { mul: { reload: .55 } }),
  magazine: M('utility', 'frontier', 2, 'Deep magazine', 3400, 'Eight more missiles, and the weight of them.', { fits: HEAVY, add: { missiles: 8 }, mul: { accel: .93 } }),
  warheads: M('utility', 'chandran', 3, 'Shaped warheads', 5200, 'Missiles hit a fifth harder.', { req: { level: 8 }, mul: { warhead: 1.22 } }),
  mendrig: M('utility', 'kharuun', 2, 'Mending rig', 2600, 'Field repairs run twice as fast and go a little further.', { mul: { mend: 2.2 }, add: { patch: .15 } }),
  haulframe: M('utility', 'frontier', 2, 'External haul frame', 3600, 'Sixteen more units in the hold. Turns like a warehouse.', { fits: ['hauler', 'courier'], add: { hold: 16 }, mul: { turn: .9, accel: .93 } }),
  smuggler: M('utility', 'veyran', 1, 'Lined compartments', 2000, 'Five more hold units, tucked in without slowing you.', { add: { hold: 5 }, mul: { max: 1.02 } }),
  dampers: M('utility', 'elyndran', 1, 'Inertial dampers', 1800, 'Scrapes hurt half as much and the nose settles quicker.', { mul: { ram: .5, turn: 1.05 } }),
  stewardbay: M('utility', 'habesian', 3, "Steward's service bay", 5800, 'A tended bay: repairs, shield wait and reloads all improve.', { req: { level: 9 }, mul: { mend: 1.5, delay: .85, reload: .8 } }),
});
