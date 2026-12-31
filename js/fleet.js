// The player's fleet: each owned ship's paint, pattern and fitted modules, and the flight numbers they give. Pure logic, no engine imports.

import { facilityAccess } from './access.js';
import { operationStage } from './orbital-ledger.js';
import { ownsShip, grantShip } from './vehicle-state.js';
import { MORE_MODS, fitsHull } from './ship-modules.js';
export { YARDS, RARITY, CLASS_NAME, HULL_YARD, plumeColor, hullClass, fitsHull } from './ship-modules.js';

// Colours a ship can be painted, as [name, hex]
export const PALETTE = [
  ['Cream', 0xe8dcc0], ['Bone', 0xc9c2b4], ['Sand', 0xb59a78], ['Rust', 0x8a4a32], ['Ember', 0xe0622d], ['Amber', 0xf08a2a], ['Gold', 0xd9a441], ['Oxblood', 0x8e2a2e],
  ['Teal', 0x2b6e73], ['Sea', 0x46688c], ['Moss', 0x55613c], ['Jade', 0x2f8f8a], ['Plum', 0x4a2f48], ['Slate', 0x30323c], ['Chalk', 0xe6e4dc], ['Soot', 0x1d1e25],
];
// How the three paint roles land on a hull: an index into [primary, secondary, accent, trim] for each role the builders use
export const PATTERNS = [['Factory', [0, 1, 2, 3]], ['Inverted', [1, 0, 2, 3]], ['Solid', [0, 0, 2, 3]], ['Striped', [0, 2, 1, 3]], ['Low-vis', [1, 1, 3, 3]]];
export const SLOTS = { weapon: 'Guns', engine: 'Engine', armour: 'Hull plating', shield: 'Shield generator', reactor: 'Reactor', sensors: 'Sensors', hyperdrive: 'Skip drive', utility: 'Utility' };
// Stock guns every hull starts with. dmg is a multiplier on the laser's 11 per bolt; cd seconds between shots; heat per shot
export const GUN = { cd: .105, heat: .035, dmg: 1, n: 1, spread: 0, speed: 1000, w: .3, len: 11, life: 1.4, col: 0, pitch: 1 };
const M = (slot, name, price, desc, o = {}) => ({ slot, name, price, desc, mul: {}, add: {}, ...o });
export const MODS = {
  pulse: M('weapon', 'Pulse lasers', 0, 'Stock paired lasers. Even heat, even temper.'),
  needle: M('weapon', 'Needle repeater', 2400, 'Fires half again as fast, each bolt lighter. Runs a little hot.', { gun: { cd: .07, dmg: .7, heat: .026, w: .2, len: 8, speed: 1150, pitch: 1.3 } }),
  lance: M('weapon', 'Lance driver', 3600, 'One heavy, very fast bolt every third of a second. Reaches further.', { gun: { cd: .3, dmg: 3.1, heat: .09, w: .55, len: 20, speed: 1600, life: 1.15, col: 0xfff0c0, pitch: .6 } }),
  flak: M('weapon', 'Flak spreader', 3000, 'Three-pellet bursts. Brutal up close, nothing past half a kilometre.', { gun: { cd: .26, dmg: .9, n: 3, spread: .035, heat: .075, w: .35, len: 5, speed: 800, life: .7, col: 0xff9a4a, pitch: .8 } }),
  drive: M('engine', 'Stock drive', 0, 'Whatever the last owner could afford.'),
  sprint: M('engine', 'Sprint burners', 2600, 'Higher top and boost speed, quicker off the line. Boost burns sooner.', { mul: { max: 1.08, boost: 1.12, accel: 1.12, boostTime: .85 } }),
  longburn: M('engine', 'Long-burn cells', 2200, 'Boost lasts half again as long.', { mul: { boostTime: 1.6, boost: 1.03 } }),
  vanes: M('engine', 'Vector vanes', 2800, 'Turns tighter, rolls sooner, picks up speed faster.', { mul: { turn: 1.15, accel: 1.15, roll: .7 } }),
  guard: M('armour', 'Stock plating', 0, 'Paint and good intentions.'),
  deflector: M('armour', 'Deflector lattice', 2500, 'A third more shield, and it comes back faster.', { mul: { shield: 1.35, regen: 1.25 } }),
  plating: M('armour', 'Slab plating', 2300, 'Half again the hull. Heavier, so slower to turn and accelerate.', { mul: { hull: 1.5, accel: .9, turn: .94 } }),
  ablative: M('armour', 'Ablative skin', 2000, 'A fifth more hull and a little more shield, for a touch of top speed.', { mul: { hull: 1.2, shield: 1.15, max: .97 } }),
  bay: M('utility', 'Empty bay', 0, 'Room for a sandwich.'),
  cargo: M('utility', 'Cargo pod', 1800, 'Eight more units of trade goods in the hold.', { add: { hold: 8 } }),
  surveyCradle: M('utility', 'Survey cradle', 1900, 'Dry Measure licence. Four more hold units and a longer sensor lock.', { earned: 'Return Dry Measure’s missing manifest.', rewardFor: ['kharuun-orbit','water-manifest'], add: { hold: 4 }, mul: { lockRange: 1.18 } }),
  scanner: M('utility', 'Long scanner', 2100, 'Missile lock comes faster and from further away.', { mul: { lock: .55, lockRange: 1.45 } }),
  rack: M('utility', 'Extra missile rack', 2400, 'Four more missiles.', { add: { missiles: 4 } }),
  patcher: M('utility', 'Field patcher', 1900, 'Out of a fight the hull mends itself to four fifths, not half.', { add: { patch: .3 } }),
  barrier: M('shield', 'Stock screen', 0, 'The emitter the hull left the yard with.'),
  core: M('reactor', 'Stock core', 0, 'It starts. Most mornings.'),
  array: M('sensors', 'Stock sensors', 0, 'A forward eye and a proximity bell.'),
  coil: M('hyperdrive', 'Stock skip coil', 0, 'Gets there. Takes its time about leaving.'),
  ...MORE_MODS,
};
export const STOCK = { weapon: 'pulse', engine: 'drive', armour: 'guard', shield: 'barrier', reactor: 'core', sensors: 'array', hyperdrive: 'coil', utility: 'bay' };
// Flight numbers only fittings move; a stock hull flies by exactly these.
export const TUNING = Object.freeze({ power: 1, heatMul: 1, cool: .34, charge: 9, delay: 3.5, resist: 1, screen: 1, ram: 1, sensor: 1, cone: .93, warhead: 1, reload: 9, mend: 3, spool: 1.4, exit: 80, surge: 0, vent: 0 });
// How rare a fitting is, 1-4; the first catalogue is ranked by price.
export const modRarity = m => m.rarity || (m.price >= 3000 ? 3 : m.price >= 2000 ? 2 : 1);
export const PAINT_PRICE = 150;

const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
export const blank = (preset = 0) => ({ preset: int(preset, 0, 4) ? preset : 0, pattern: 0, colors: null, mods: { ...STOCK } });
// One fitting, cleaned: anything unknown, the wrong slot or not unlocked falls back to stock, so a bad save never breaks a ship
export function cleanShip(c, unlocked = [], preset = 0, type) {
  const o = blank(preset); if (!c || typeof c !== 'object' || Array.isArray(c)) return o;
  if (int(c.preset, 0, 4)) o.preset = c.preset;
  if (int(c.pattern, 0, PATTERNS.length - 1)) o.pattern = c.pattern;
  if (Array.isArray(c.colors) && c.colors.length === 3 && c.colors.every(v => int(v, 0, 0xffffff))) o.colors = [...c.colors];
  if (typeof c.wear === 'number' && c.wear > 0 && c.wear <= 1) o.wear = c.wear;
  const m = c.mods && typeof c.mods === 'object' ? c.mods : {};
  for (const s in SLOTS) { const d = MODS[m[s]]; if (d && d.slot === s && fitsHull(d, type) && (!d.price || unlocked.includes(m[s]))) o.mods[s] = m[s]; }
  return o;
}
export function cleanMods(list, flags) {
  const mods = new Set(Array.isArray(list) ? list.filter(k => typeof k === 'string' && MODS[k]?.price > 0) : []);
  // A rollback build may discard unknown module IDs but keep optional mission
  // records. Restore earned ownership, not credits or an old active fitting.
  for (const [id, m] of Object.entries(MODS)) if (m.rewardFor && operationStage(flags, ...m.rewardFor) === 4) mods.add(id);
  return [...mods];
}
// Saves made before fleets existed have one paint scheme for every ship: each owned ship keeps it
export function cleanFleet(f, owned = [], preset = 0, unlocked = []) {
  const o = {}, src = f && typeof f === 'object' && !Array.isArray(f) ? f : {};
  for (const k of owned) o[k] = cleanShip(src[k], unlocked, src[k] ? 0 : preset, k);
  return o;
}
// The fitting of a ship in state g ({fleet, mods, paint}), made on first use
export function fitOf(g, type) { g.fleet ||= {}; g.mods ||= []; return (g.fleet[type] ||= blank(g.paint | 0)); }
export const look = c => ({ paint: c?.preset | 0, colors: c?.colors || null, pattern: c?.pattern | 0, mods: c?.mods || null });

// Flight and combat numbers of hull `base` (a VEH entry) with fitting c (or none, for stock)
export function spec(base, c) {
  const s = { ...TUNING, ...base, gun: { ...GUN, n: base.twin || 1 }, boostTime: base.boostTime ?? 6.5, regen: base.regen ?? .11, roll: base.roll ?? 1.6, lock: base.lock ?? 1.3, lockRange: base.lockRange ?? 2200, patch: base.patch ?? .5, hold: base.hold || 0 };
  if (!c) return s;
  for (const slot in SLOTS) {
    const m = MODS[c.mods?.[slot]]; if (!m || m.slot !== slot) continue;
    for (const k in m.mul) s[k] *= m.mul[k]; for (const k in m.add) s[k] += m.add[k];
    if (m.gun) s.gun = { ...s.gun, ...m.gun, n: (base.twin || 1) * (m.gun.n || 1) };
  }
  return s;
}
// Numbers for the hangar screen, with the workshop tiers (u = G.upgrades) and gear (st = rpg.js stat) folded in the way the flight code applies them
export function rating(s, u = {}, st = (k, b) => b) {
  const g = s.gun, bolt = st('shipLaserDmg', 11 * (1 + .3 * (u.laser || 0)) * g.dmg * s.power), em = st('shipSpeed', 1 + .14 * (u.engine || 0));
  const armed = s.guns.length > 0, pct = n => Math.round(n * 100), sec = n => +n.toFixed(2);
  return {
    speed: Math.round(s.max * em), boost: Math.round(s.boost * em), accel: +s.accel.toFixed(2), turn: +s.turn.toFixed(2),
    hull: Math.round(s.hull * (1 + .2 * (u.shield || 0)) * st('shipHull', 1)), shield: Math.round(s.shield * (1 + .4 * (u.shield || 0)) * st('shipShield', 1)),
    missiles: Math.round(st('missileCount', s.missiles + (u.missile || 0) * 3)), hold: 12 + s.hold, dps: armed ? Math.round(bolt * g.n / g.cd) : 0, range: Math.round(g.speed * g.life),
    boostTime: +st('boostTime', s.boostTime).toFixed(1), recharge: sec(s.charge), roll: sec(st('rollCooldown', s.roll)),
    // seconds of continuous fire before the guns lock out
    shotHeat: armed ? +(st('shipHeat', g.heat * s.heatMul) * 100).toFixed(2) : 0, cooling: pct(s.cool),
    regen: +(st('shipRegen', s.regen) * 100).toFixed(1), delay: sec(s.delay), shieldHit: pct(s.screen), hullHit: pct(s.resist), ram: pct(s.ram),
    mend: sec(s.mend), patch: pct(s.patch),
    sensor: Math.round(3000 * s.sensor), lockRange: Math.round(s.lockRange), lockTime: sec(st('lockTime', s.lock)), lockArc: Math.round(Math.acos(s.cone) * 180 / Math.PI),
    warhead: pct(s.warhead), reload: sec(s.reload),
    spool: sec(st('skipCharge', s.spool)), exit: Math.round(s.exit), surge: pct(Math.min(1, s.surge)), vent: s.vent ? 'Yes' : 'No',
  };
}

// Existing hull definitions remain the single catalogue. An optional sale rule
// can restrict a hull to facility IDs in a particular zone and rank/standing.
// Public sale entries behave exactly as before; no new faction hull is defined here.
export const yardTypes = definitions => Object.keys(definitions).filter(k => definitions[k].price > 0 && definitions[k].space);
export function shipOffer(state, definitions, type, facility, quote = k => definitions[k].price) {
  const d = Object.hasOwn(definitions, type) ? definitions[type] : null;
  if (!d?.space || !(d.price > 0)) return { listed: false, ok: false, why: 'Not for sale.' };
  const venues = d.sale?.facilities;
  if (venues != null && (!Array.isArray(venues) || !venues.includes(facility ? `${facility.zone}/${facility.id}` : ''))) {
    return { listed: false, ok: false, why: 'Not sold at this facility.' };
  }
  const listPrice = quote(type), local = facility?.shipyard?.[type];
  // A negotiated region/faction rebate never withholds the normal public offer.
  if (!Number.isSafeInteger(listPrice) || listPrice <= 0) return { listed: true, ok: false, why: 'Price unavailable.' };
  const factor = local?.factor, operation = local?.operation;
  const discounted = Number.isFinite(factor) && factor >= .5 && factor < 1 && facilityAccess(local.access, state).ok &&
    (!operation || Array.isArray(operation) && operation.length === 2 && operationStage(state.flags, ...operation) === 4);
  const price = discounted ? Math.floor(listPrice * factor) : listPrice;
  if (!Number.isSafeInteger(price) || price <= 0) return { listed: true, ok: false, why: 'Price unavailable.' };
  const own = ownsShip(state, type), access = facilityAccess(d.sale?.access, state);
  const why = own ? 'Already owned.' : !access.ok ? access.why :
    !Number.isFinite(state.credits) || state.credits < price ? 'Not enough credits.' : '';
  return { listed: true, ok: !why, own, price, why };
}
export function buyHull(state, definitions, type, facility, quote) {
  const offer = shipOffer(state, definitions, type, facility, quote);
  if (!offer.ok || !grantShip(state, type, definitions)) return { ...offer, ok: false };
  state.credits -= offer.price;
  fitOf(state, type);
  return offer;
}
