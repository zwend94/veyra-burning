// Fleet command contracts and the optional Format-2 table behind them (flags.capitalCommand).
// Ownership of the walkable hulls stays in capital-state.js; this table only adds what a ship carries
// into a fight: modules, fighters, lasting damage, the escorts bought to sail with it and how it was
// left standing. No engine imports, so every rule here runs in a plain Node test.
import { ownedShips, ownsShip } from './vehicle-state.js';
import { hangarRole } from './vehicle-tiers.js';
import { fitOf } from './fleet.js';
import { CAPITAL_HULLS, CAPITAL_TIERS, capitalDefinition } from './capital-catalog.js';
import { applyAttackCapitalRole } from './attack-capital-definitions.js';
import { applyAttackCorvetteRole } from './attack-corvette-definitions.js';
import { capitalFleet, activeCapital, capitalLocation, capitalStoredLocation, capitalMooring, capitalYard, capitalHas, capitalLockerAccess, CAPITAL_AVAILABLE, CAPITAL_ZONES, CAPITAL_MOOR_RANGE } from './capital-state.js';

const plain = v => v != null && typeof v === 'object' && !Array.isArray(v);
const own = (o, k) => plain(o) && Object.hasOwn(o, k) ? o[k] : undefined;
const whole = (v, max) => Number.isSafeInteger(v) && v > 0 ? Math.min(v, max) : 0;
const NO = why => ({ ok: false, why }), YES = extra => ({ ok: true, why: '', ...extra });

// ---------------------------------------------------------------- tiers
// Tier ids are the ones saves already hold; the fourth class is sold as a battlecruiser.
// escorts: how many of tier I, II, III and IV may sail with a flagship of this tier, the flagship
// itself not counted. Every commissioned captain has the same tier limits.
const tier = (rank, label, fighters, room, slots, escorts, auxiliary = fighters) => Object.freeze({ rank, label, fighters, auxiliary, room, slots, escorts: Object.freeze(escorts) });
// Infinity is a policy value only; saved command rows keep their existing serializable IDs.
export const STRATEGIC_SUPERCARRIER_TIER = tier(6, 'Strategic Supercarrier', Infinity, 0, 10, [Infinity, Infinity, Infinity, Infinity, Infinity]);
export const COMMAND_TIERS = Object.freeze({
  corvette: tier(1, 'Corvette', 1, 0, 2, [0, 0, 0, 0]),
  frigate: tier(2, 'Frigate', 2, 1, 3, [1, 0, 0, 0]),
  cruiser: tier(3, 'Cruiser', 3, 2, 4, [3, 3, 0, 0]),
  carrier: tier(4, 'Battlecruiser', 6, 3, 6, [4, 4, 2, 0]),
  dreadnought: tier(5, 'Dreadnought', 12, 6, 8, [6, 6, 4, 2]),
  supercarrier: STRATEGIC_SUPERCARRIER_TIER,
});
export const tierOf = hull => COMMAND_TIERS[CAPITAL_HULLS[hull]?.tier] || null;
export const rankOf = hull => tierOf(hull)?.rank || 0;
export const tierLabel = id => COMMAND_TIERS[id]?.label || '';

// ---------------------------------------------------------------- modules
// from: the lowest tier that can mount it. cost: credits per rank of the hull. Effects are read by
// capitalProfile() below and by nothing else, so a module cannot promise what the ship does not do.
const module = (name, from, cost, effect) => Object.freeze({ name, from, cost, effect });
export const CAPITAL_MODULES = Object.freeze({
  hangar: module('Hangar extension', 2, 38000, 'More cradles in each allocation: +1 frigate, +2 cruiser, +3 battlecruiser, +6 dreadnought.'),
  command: module('Command centre', 2, 26000, 'Escort and fighter crews shoot straighter under your orders.'),
  sensors: module('Long sensors', 1, 14000, 'Every gun reaches a quarter farther.'),
  shields: module('Shield banks', 1, 20000, 'Each shield face holds 35% more.'),
  reactor: module('Second reactor', 2, 24000, 'Guns and shields recharge a quarter faster.'),
  batteries: module('Heavy batteries', 3, 34000, 'Broadside shells hit 40% harder.'),
  flak: module('Point defence', 1, 16000, 'Close guns fire twice as often at small craft.'),
  armour: module('Armour belt', 1, 22000, 'A third more hull; a tenth less speed.'),
  engines: module('Tuned drives', 1, 18000, 'A fifth more speed and a quicker helm.'),
  repair: module('Damage control', 1, 16000, 'Crews mend wrecked systems in a lull, and yard repairs cost half.'),
  jamming: module('Jamming suite', 2, 28000, 'Hostile gunners aim worse at this ship.'),
  cargo: module('Fleet stores', 1, 12000, 'Carries half as many supplies again.'),
  medical: module('Rescue wing', 2, 15000, 'Pilots shot down are recovered: replacing a lost fighter costs half.'),
  boarding: module('Boarding bay', 2, 24000, 'A larger boarding party with its own cutters.'),
});
export const moduleRoom = hull => tierOf(hull)?.slots || 0;

// ---------------------------------------------------------------- fighters
// type: the small craft the wing flies. against: damage factor on capital systems and on other craft.
const role = (name, type, price, ship, craft, skill, note) => Object.freeze({ name, type, price, ship, craft, skill, note });
export const FIGHTER_ROLES = Object.freeze({
  interceptor: role('Interceptor', 'stiletto', 9000, .5, 1.25, .8, 'Quick, light guns. Best against other fighters.'),
  superiority: role('Superiority fighter', 'kestrel', 12000, .8, 1.1, .7, 'Holds its own against anything its size.'),
  bomber: role('Bomber', 'mule', 16000, 3.2, .4, .45, 'Slow. Its torpedoes break capital systems.'),
  recon: role('Reconnaissance craft', 'heron', 8000, .3, .6, .6, 'Marks targets: guns of the fleet reach a tenth farther while one flies.'),
  freighter: role('Auxiliary freighter', 'atlas', 26000, 0, 0, .4, 'Unarmed logistics craft. Follows and recovers with the fleet.'),
  escort: role('Escort fighter', 'lancet', 10000, .6, 1, .65, 'Stays by the ship it is told to guard.'),
});
export const FIGHTER_ORDERS = Object.freeze({
  attack: 'Attack the marked target', defend: 'Defend this ship', intercept: 'Hunt enemy fighters', patrol: 'Patrol around the fleet',
  escort: 'Escort the flagship', screen: 'Screen ahead of the fleet', recall: 'Recall to the hangar', retreat: 'Break off and return',
});

// ---------------------------------------------------------------- fleet orders
export const FLEET_FORMATIONS = Object.freeze({
  line: 'Battle line', wedge: 'Wedge', screen: 'Forward screen', carrier: 'Carrier group', pickets: 'Pickets', column: 'Column',
});
export const FLEET_ORDERS = Object.freeze({
  escort: 'Escort the flagship', attack: 'Attack the marked target', defend: 'Defend the flagship', patrol: 'Patrol the area', intercept: 'Intercept small craft',
  flank: 'Flank the enemy', protect: 'Protect the convoy', reserve: 'Hold in reserve', rally: 'Rally to the flagship', retreat: 'Withdraw',
});
export const FLEET_FOCUS = Object.freeze({ any: 'Nearest system', guns: 'Guns first', shields: 'Shields first', engines: 'Engines first', hangar: 'Hangar first', core: 'Hull' });

// ---------------------------------------------------------------- limits and prices
export const ESCORT_STORE = 24, ESCORT_SHARE = .4, SUPPLY_FULL = 100, SUPPLY_PRICE = 30, REPAIR_SHARE = .12;
const STATION = /^[a-z][a-z0-9-]{0,31}$/;

export const fighterCap = (hull, mods = []) => { const t = tierOf(hull); return t ? t.fighters + (mods.includes('hangar') ? t.room : 0) : 0; };
// Combat and auxiliary craft use independent allocations, read from the same persisted wing rows.
// Escort *fighters* are combat craft; reconnaissance and logistics vessels are auxiliary.
export const auxiliaryCap = (hull, mods = []) => { const t = tierOf(hull); return t ? t.auxiliary + (mods.includes('hangar') ? t.room : 0) : 0; };
export const wingAllocation = role => role === 'recon' || role === 'freighter' ? 'auxiliary' : 'combat';
export const wingCapacity = (hull, mods, role) => wingAllocation(role) === 'auxiliary' ? auxiliaryCap(hull, mods) : fighterCap(hull, mods);
export const wingCount = (wing, role) => (wing || []).filter(row => wingAllocation(row.k) === wingAllocation(role)).length;
const wingFits = (kit, hull, role, mods = kit.mods) => wingCount(kit.wing, role) < wingCapacity(hull, mods, role);
export const unboundedCapitalStorage = fleet => Object.keys(fleet.owned).some(id => rankOf(id) === 6);
const escortStoreLimit = fleet => unboundedCapitalStorage(fleet) ? Infinity : ESCORT_STORE;
export const escortCaps = hull => tierOf(hull)?.escorts || [0, 0, 0, 0];
export const escortPrice = hull => Math.round((CAPITAL_HULLS[hull]?.price || 0) * ESCORT_SHARE);
export const modulePrice = (hull, id) => (CAPITAL_MODULES[id]?.cost || 0) * rankOf(hull);

function cleanMods(value, hull) {
  const room = moduleRoom(hull), rank = rankOf(hull);
  return Array.isArray(value) ? Object.keys(CAPITAL_MODULES).filter(id => value.includes(id) && CAPITAL_MODULES[id].from <= rank).slice(0, room) : [];
}
// Damage is kept as the share of each system still working; a sound system is not written down.
function cleanDamage(value) {
  const out = {};
  if (plain(value)) for (const [id, share] of Object.entries(value).slice(0, 24))
    if (STATION.test(id) && Number.isFinite(share) && share < 1) out[id] = Math.max(0, Math.round(share * 1000) / 1000);
  return out;
}
function cleanWing(value, hull, mods, seen, owned, assigned) {
  const out = [], used = { combat: 0, auxiliary: 0 };
  for (const row of Array.isArray(value) ? value : []) {
    if (used.combat >= fighterCap(hull, mods) && used.auxiliary >= auxiliaryCap(hull, mods)) break;
    const craft = own(row, 'craft'), k = craft === undefined ? own(row, 'k') : hangarRole(craft);
    const id = whole(own(row, 'id'), 1e9);
    const allocation = wingAllocation(k);
    if (!own(FIGHTER_ROLES, k) || used[allocation] >= wingCapacity(hull, mods, k) || !id || seen.has(id) ||
        (craft !== undefined && (!owned.has(craft) || assigned.has(craft)))) continue;
    if (craft !== undefined) assigned.add(craft);
    seen.add(id);
    const hp = own(row, 'hp'), rec = { id, k, ...(craft ? { craft } : {}) };
    if (Number.isFinite(hp) && hp < 1) rec.hp = Math.max(.05, Math.round(hp * 100) / 100);
    if (own(row, 'out') === true) {
      rec.out = true;
      if (craft && own(row, 'pilot') === true) rec.pilot = true;
    }
    out.push(rec); used[allocation]++;
  }
  return out;
}
const cleanKit = (src, hull, seen, owned, assigned) => {
  const mods = cleanMods(own(src, 'mods'), hull), wing = cleanWing(own(src, 'wing'), hull, mods, seen, owned, assigned), dmg = cleanDamage(own(src, 'dmg'));
  return { ...(mods.length ? { mods } : {}), ...(wing.length ? { wing } : {}), ...(Object.keys(dmg).length ? { dmg } : {}) };
};

export function cleanCapitalCommand(value, fleet, smallCraft = []) {
  const held = capitalFleet({ flags: { capitalFleet: fleet } }), out = {}, seen = new Set(), hulls = {}, escorts = [], ids = new Set();
  const strategic = unboundedCapitalStorage(held), storeLimit = strategic ? Infinity : ESCORT_STORE;
  const owned = new Set(ownedShips({ owned: smallCraft })), commissioned = new Set();
  for (const id of Object.keys(held.owned)) {
    const kit = cleanKit(own(own(value, 'hulls'), id), id, seen, owned, commissioned);
    const row = own(own(value, 'hulls'), id), name = own(row, 'name'), order = own(row, 'order');
    if (typeof name === 'string' && name.trim()) kit.name = name.trim().slice(0, 28);
    if (order !== 'escort' && own(FLEET_ORDERS, order)) kit.order = order;
    if (Object.keys(kit).length) hulls[id] = kit;
  }
  for (const row of Array.isArray(own(value, 'escorts')) ? value.escorts : []) {
    const id = whole(own(row, 'id'), 1e9), hull = own(row, 'hull');
    if (escorts.length >= storeLimit) break;
    if (!id || ids.has(id) || !CAPITAL_AVAILABLE.includes(hull) || rankOf(hull) > (strategic ? 5 : 4)) continue;
    ids.add(id);
    const name = own(row, 'name'), order = own(row, 'order'), zone = own(row, 'zone');
    escorts.push({ id, hull, ...(CAPITAL_ZONES.includes(zone) ? { zone } : {}), ...(typeof name === 'string' && name.trim() ? { name: name.trim().slice(0, 28) } : {}),
      ...(own(row, 'idle') === true ? { idle: true } : {}), ...(own(row, 'prize') === true ? { prize: true } : {}),
      ...(order !== 'escort' && own(FLEET_ORDERS, order) ? { order } : {}), ...cleanKit(row, hull, seen, owned, commissioned) });
  }
  const roster = new Map(Object.keys(held.owned).map(ref => [ref, ref]));
  for (const escort of escorts) roster.set(escort.id, escort.hull);
  const links = [], assigned = new Set(), rooms = new Map();
  for (const link of Array.isArray(own(value, 'links')) ? value.links.slice(0, roster.size) : []) {
    const ship = own(link, 'ship'), commander = own(link, 'commander'), hull = roster.get(ship), lead = roster.get(commander);
    if (!hull || !lead || assigned.has(ship) || rankOf(hull) >= rankOf(lead)) continue;
    if (!rooms.has(commander)) rooms.set(commander, [...escortCaps(lead)]);
    const room = rooms.get(commander), index = rankOf(hull) - 1;
    if (!(room[index] > 0)) continue;
    room[index]--; assigned.add(ship); links.push({ ship, commander, ...(own(link, 'stowed') === true ? { stowed: true } : {}) });
  }
  if (links.length) out.links = links;
  if (Object.keys(hulls).length) out.hulls = hulls;
  if (escorts.length) out.escorts = escorts;
  let next = whole(own(value, 'next'), 1e9);
  for (const id of ids) next = Math.max(next, id);
  for (const id of seen) next = Math.max(next, id);
  if (next) out.next = next;
  const losses = [...new Set(Array.isArray(own(value, 'fighterLosses')) ? value.fighterLosses.slice(0, 64) : [])]
    .filter(craft => typeof craft === 'string' && hangarRole(craft) && !owned.has(craft)).slice(-24);
  if (losses.length) out.fighterLosses = losses;
  // Orbital war: how often each action was won, and how many ships each orbit's defenders are short.
  const war = own(value, 'war'), won = {}, toll = {};
  for (const [id, n] of plain(own(war, 'won')) ? Object.entries(war.won).slice(0, 64) : []) if (STATION.test(id) && whole(n, 9999)) won[id] = whole(n, 9999);
  for (const [zone, n] of plain(own(war, 'toll')) ? Object.entries(war.toll).slice(0, 64) : []) if (/^[a-z][a-z0-9-]{1,47}$/.test(zone) && whole(n, 6)) toll[zone] = whole(n, 6);
  if (Object.keys(won).length || Object.keys(toll).length) out.war = { ...(Object.keys(won).length ? { won } : {}), ...(Object.keys(toll).length ? { toll } : {}) };
  const form = own(value, 'form'), focus = own(value, 'focus'), supply = own(value, 'supply');
  if (form !== 'line' && own(FLEET_FORMATIONS, form)) out.form = form;
  if (focus !== 'any' && own(FLEET_FOCUS, focus)) out.focus = focus;
  if (Number.isFinite(supply) && supply < supplyRoomOf(hulls[held.active]?.mods)) out.supply = Math.max(0, Math.round(supply));
  // How the flagship was left: heading and the lever, for the orbit and hull it was saved with.
  const helm = own(value, 'helm');
  if (held.active && own(helm, 'hull') === held.active && own(helm, 'zone') === (held.zone || 'space')) {
    const h = own(helm, 'h'), t = own(helm, 't'), y = own(helm, 'y'), q = own(helm, 'q');
    const offset = held.mooring ?? [0, 0], norm = Array.isArray(q) && q.length === 4 && q.every(Number.isFinite) ? Math.hypot(...q) : 0;
    const tilt = norm > .99 && norm < 1.01 ? q.map(v => Math.round(v / norm * 1e6) / 1e6) : null;
    const altitude = Number.isFinite(y) && Math.hypot(...offset, y) <= CAPITAL_MOOR_RANGE + 1 ? Math.round(y * 100) / 100 : 0;
    if (Number.isFinite(h) && Number.isFinite(t) && (Math.abs(h) > .001 || t || altitude || tilt))
      out.helm = { hull: held.active, zone: helm.zone, h: Math.round(Math.atan2(Math.sin(h), Math.cos(h)) * 1000) / 1000,
        t: Math.round(Math.max(-.25, Math.min(1, t)) * 100) / 100, ...(altitude ? { y: altitude } : {}), ...(tilt ? { q: tilt } : {}) };
  }
  return out;
}

// ---------------------------------------------------------------- reading
const supplyRoomOf = mods => SUPPLY_FULL * (mods?.includes('cargo') ? 1.5 : 1);
export const capitalCommand = state => cleanCapitalCommand(own(state?.flags, 'capitalCommand'), own(state?.flags, 'capitalFleet'), state?.owned);
const keep = (state, next) => { state.flags.capitalCommand = cleanCapitalCommand(next, state.flags.capitalFleet, state.owned); if (!Object.keys(state.flags.capitalCommand).length) delete state.flags.capitalCommand; };
// A vessel is named 'flag', a hull id you own, or the number of an escort.
export function vesselKit(command, ref) {
  if (typeof ref === 'number') return command.escorts?.find(e => e.id === ref) || null;
  return command.hulls?.[ref] || {};
}
export function vesselHull(state, ref) {
  if (typeof ref === 'number') return capitalCommand(state).escorts?.find(e => e.id === ref)?.hull || null;
  return Object.hasOwn(capitalFleet(state).owned, ref) ? ref : null;
}
export function vesselName(state, ref) {
  const name = vesselKit(capitalCommand(state), ref)?.name;
  if (name) return name;
  return typeof ref === 'number' ? `${CAPITAL_HULLS[vesselHull(state, ref)]?.name || 'Escort'} ${ref}` : CAPITAL_HULLS[ref]?.name || '';
}
export const capitalSupply = state => { const c = capitalCommand(state), room = supplyRoomOf(c.hulls?.[activeCapital(state)]?.mods); return { now: c.supply ?? room, room }; };

// Everything a fight needs to know about one vessel, with its modules applied.
export function capitalProfile(hull, mods = [], length = CAPITAL_HULLS[hull]?.length || 200) {
  const rank = rankOf(hull), has = id => mods.includes(id);
  return applyAttackCapitalRole(hull,applyAttackCorvetteRole(hull,{
    hull, rank, length, mods: [...mods], fighters: fighterCap(hull, mods),
    toughness: (has('armour') ? 1.33 : 1), shield: (has('shields') ? 1.35 : 1), recharge: has('reactor') ? 1.25 : 1,
    reach: has('sensors') ? 1.25 : 1, heavy: has('batteries') ? 1.4 : 1, flak: has('flak') ? 2 : 1,
    speed: (has('engines') ? 1.2 : 1) * (has('armour') ? .9 : 1), turn: has('engines') ? 1.25 : 1,
    aim: has('command') ? .7 : 1, jam: has('jamming') ? 1.8 : 1, mends: has('repair'), boarders: 2 + rank + (has('boarding') ? 4 : 0),
  }));
}

const wreckOf = kit => kit?.dmg?.core === 0;
export const vesselRefs = (state, command = capitalCommand(state)) =>
  [...Object.keys(capitalFleet(state).owned), ...(command.escorts || []).map(escort => escort.id)];
export const escortCommander = (command, ship) => command.links?.find(link => link.ship === ship)?.commander ?? null;
export const escortStowed = (command, ship) => command.links?.some(link => link.ship === ship && link.stowed === true) || false;
const hullIn = (command, ref) => typeof ref === 'number' ? vesselKit(command, ref)?.hull : ref;

function directEscorts(command, active, commander) {
  const room = [...escortCaps(hullIn(command, commander))], roster = [];
  for (const link of command.links || []) if (link.commander === commander) {
    const kit = vesselKit(command, link.ship), hull = hullIn(command, link.ship);
    room[rankOf(hull) - 1]--;
    if (!link.stowed && !kit.idle && !wreckOf(kit)) roster.push({ ...kit, id: link.ship, hull, commander });
  }
  // Old unassigned purchases still sail with whichever ship was selected.
  if (commander === active) for (const escort of command.escorts || []) {
    if (escortCommander(command, escort.id) !== null || escort.idle || wreckOf(escort)) continue;
    if (room[rankOf(escort.hull) - 1]-- > 0) roster.push({ ...escort, commander });
  }
  return roster;
}
export function sailingEscorts(state) {
  const fleet = capitalFleet(state), command = capitalCommand(state), active = fleet.active;
  if (!active) return [];
  const zone = fleet.zone || 'space', children = new Map(), linked = new Set(), escorts = new Map();
  for (const escort of command.escorts || []) escorts.set(escort.id, escort);
  for (const link of command.links || []) {
    linked.add(link.ship);
    if (!children.has(link.commander)) children.set(link.commander, []);
    children.get(link.commander).push(link);
  }
  const kitOf = ref => typeof ref === 'number' ? escorts.get(ref) : command.hulls?.[ref] || {};
  const hullOf = ref => typeof ref === 'number' ? escorts.get(ref)?.hull : ref;
  const out = [];
  const collect = commander => {
    const room = [...escortCaps(hullOf(commander))], branch = [];
    for (const link of children.get(commander) || []) {
      const hull = hullOf(link.ship), kit = kitOf(link.ship);
      room[rankOf(hull) - 1]--;
      if (!link.stowed && !kit.idle && !wreckOf(kit) &&
          (typeof link.ship === 'number' ? (!kit.zone || kit.zone === zone) : (fleet.owned[link.ship]?.zone || 'space') === zone)) {
        branch.push({ ...kit, id: link.ship, hull, commander });
      }
    }
    if (commander === active) for (const escort of escorts.values()) {
      if (!linked.has(escort.id) && !escort.idle && !wreckOf(escort) && (!escort.zone || escort.zone === zone) && room[rankOf(escort.hull) - 1]-- > 0)
        branch.push({ ...escort, commander });
    }
    for (const escort of branch) { out.push(escort); collect(escort.id); }
  };
  collect(active);
  return out;
}
// Stored branches remain in the authoritative command graph, even while excluded from the
// active fleet projection. The strategic carrier can relocate the whole local command graph
// including stored/disabled descendants; lower tiers move exactly their sailing formation.
// A linear traversal of a cleaned directed rank graph. Keep it independent of geometry so
// a large stored collection costs metadata only, and never enters the residency queue.
export function collectStoredCommandRefs(command, commander, local = () => true) {
  const children = new Map(), refs = [], counted = new Set([commander]);
  for (const link of command.links || []) {
    if (!children.has(link.commander)) children.set(link.commander, []);
    children.get(link.commander).push(link.ship);
  }
  const collect = parent => {
    for (const ship of children.get(parent) || []) {
      if (!local(ship) || counted.has(ship)) continue;
      counted.add(ship); refs.push(ship); collect(ship);
    }
  };
  collect(commander);
  return refs;
}
// Numeric escorts have no personal-hull record, so explicit holds persist their own
// mooring. Only those actually carried by the transport command move that stored orbit.
// Caller snapshots the command ledger together with capitalFleet for atomic rollback.
export function relocateEscortMoorings(state, from, to, refs) {
  if (!CAPITAL_ZONES.includes(from) || !CAPITAL_ZONES.includes(to) || !Array.isArray(refs)) return false;
  const command = capitalCommand(state), moved = new Set(refs);
  let changed = false;
  for (const row of command.escorts || []) if (moved.has(row.id) && row.zone === from) { row.zone = to; changed = true; }
  if (changed) keep(state, command);
  return changed;
}
export function transportedEscortRefs(state) {
  if (rankOf(activeCapital(state)) !== 6) return sailingEscorts(state).map(escort => escort.id);
  const command = capitalCommand(state), fleet = capitalFleet(state), zone = fleet.zone || 'space';
  const escortZones = new Map((command.escorts || []).map(row=>[row.id,row.zone]));
  const refs = collectStoredCommandRefs(command, fleet.active,
    ship => typeof ship === 'number' ? !escortZones.get(ship) || escortZones.get(ship) === zone : (fleet.owned[ship]?.zone || 'space') === zone);
  // Legacy unassigned escorts still follow their ordinary formation rules.
  const ids = new Set(refs);
  for (const { id } of sailingEscorts(state)) if (!ids.has(id)) refs.push(id);
  return refs;
}
function commandRoom(command, active, commander) {
  const caps = escortCaps(hullIn(command, commander)), used = caps.map(() => 0);
  for (const escort of directEscorts(command, active, commander)) if (escortCommander(command, escort.id) === null) used[rankOf(escort.hull) - 1]++;
  for (const link of command.links || []) if (link.commander === commander) used[rankOf(hullIn(command, link.ship)) - 1]++;
  return caps.map((cap, i) => ({ rank: i + 1, label: tierLabel(CAPITAL_TIERS[i]), cap, used: used[i], free: cap - used[i] }));
}
export function escortRoom(state, commander = activeCapital(state)) {
  return commandRoom(capitalCommand(state), activeCapital(state), commander);
}

// ---------------------------------------------------------------- buying and changing
const purse = (state, price) => Number.isSafeInteger(state?.credits) && state.credits >= price;
const closed = state => state?.flags?.prologue || state?.prologueActive ? 'Unavailable during the opening.' : !plain(state?.flags) ? 'Not possible.' : '';
function edit(state, ref, change) {
  const next = capitalCommand(state);
  let kit;
  if (typeof ref === 'number') kit = next.escorts?.find(e => e.id === ref);
  else if (Object.hasOwn(capitalFleet(state).owned, ref)) kit = (next.hulls ||= {})[ref] ||= {};
  if (!kit) return false;
  change(kit, next); keep(state, next); return true;
}
function vesselOrbit(state, command, ref) {
  for (let parent = ref; parent !== null; parent = escortCommander(command, parent)) {
    if (typeof parent === 'string') return capitalStoredLocation(state, parent);
    const zone = vesselKit(command, parent)?.zone; if (zone) return zone;
  }
  return capitalLocation(state);
}
export function escortAssignmentOffer(state, ship, commander) {
  const command = capitalCommand(state), refs = vesselRefs(state, command);
  if (closed(state) || !refs.includes(ship) || !refs.includes(commander)) return NO('Both ships must be owned.');
  if (ship === activeCapital(state)) return NO('Select a different flagship before assigning this ship.');
  const from = hullIn(command, ship), to = hullIn(command, commander), rank = rankOf(from);
  if (!rank || rank >= rankOf(to)) return NO('The commander must be a higher tier.');
  if (wreckOf(vesselKit(command, ship)) || wreckOf(vesselKit(command, commander))) return NO('A wreck needs a yard first.');
  if (escortCommander(command, ship) === commander && !vesselKit(command, ship)?.idle) return NO('Already assigned here.');
  if (vesselOrbit(state, command, ship) !== vesselOrbit(state, command, commander)) return NO('Both ships must be in the same orbit.');
  const free = commandRoom(command, activeCapital(state), commander)[rank - 1].free;
  const alreadyBerth = escortCommander(command, ship) === commander ||
    directEscorts(command, activeCapital(state), commander).some(escort => escort.id === ship);
  return free > 0 || alreadyBerth ? YES() : NO('No free escort place for this class.');
}
export function assignEscort(state, ship, commander) {
  const command = capitalCommand(state), offer = commander === null
    ? (closed(state) || !vesselRefs(state, command).includes(ship) ? NO('Ship is not owned.') : YES())
    : escortAssignmentOffer(state, ship, commander);
  if (!offer.ok) return offer;
  const held = escortStowed(command, ship) || rankOf(hullIn(command, commander)) === 6;
  command.links = (command.links || []).filter(link => link.ship !== ship);
  if (commander !== null) command.links.push({ ship, commander, ...(held ? { stowed: true } : {}) });
  if (typeof ship === 'number') {
    const row = vesselKit(command, ship);
    if (commander === null) row.idle = true;
    else { delete row.idle; if (held) row.zone = vesselOrbit(state, command, commander); else delete row.zone; }
  }
  keep(state, command);
  return YES();
}
// A stored/held assignment is an operational state, not a sale, ownership or destination
// change. Stowing a parent suppresses its entire rendered branch without erasing descendants.
export function setEscortStowed(state, ship, stowed) {
  const command = capitalCommand(state), link = command.links?.find(row => row.ship === ship);
  if (closed(state) || state.armada?.hot || state.armada?.action || !link || ship === activeCapital(state) || typeof stowed !== 'boolean') return NO('Not possible here.');
  if (vesselOrbit(state, command, ship) !== vesselOrbit(state, command, link.commander)) return NO('Both ships must be in the same orbit.');
  if (!stowed && wreckOf(vesselKit(command, ship))) return NO('A wreck needs a yard first.');
  const kit = vesselKit(command, ship);
  if (stowed) { if (typeof ship === 'number') kit.zone = vesselOrbit(state, command, ship); link.stowed = true; }
  else { delete link.stowed; if (typeof ship === 'number') { delete kit.idle; delete kit.zone; } }
  keep(state, command); return YES();
}
export function setSquadronStowed(state, commander, stowed) {
  const command = capitalCommand(state), hull = vesselHull(state, commander);
  if (closed(state) || state.armada?.hot || state.armada?.action || !hull || typeof stowed !== 'boolean') return NO('Not possible here.');
  const orbit = vesselOrbit(state, command, commander);
  let changed = 0;
  for (const link of command.links || []) {
    if (link.commander !== commander || link.ship === activeCapital(state) || vesselOrbit(state, command, link.ship) !== orbit ||
        (!stowed && wreckOf(vesselKit(command, link.ship))) || !!link.stowed === stowed) continue;
    const kit = vesselKit(command, link.ship);
    if (stowed) { if (typeof link.ship === 'number') kit.zone = orbit; link.stowed = true; }
    else { delete link.stowed; if (typeof link.ship === 'number') { delete kit.idle; delete kit.zone; } }
    changed++;
  }
  if (!changed) return NO('No eligible local assignments to change.');
  keep(state, command); return YES({ changed });
}
export function escortOffer(state, hull, facility) {
  const d = capitalDefinition(hull);
  if (!d || rankOf(hull) > (rankOf(activeCapital(state)) === 6 ? 5 : 4) || !capitalYard(facility)) return { listed: false, ...NO('Not sold at this facility.') };
  const room = escortRoom(state)[rankOf(hull) - 1], price = escortPrice(hull), flag = activeCapital(state);
  const why = closed(state) || (!flag ? 'Own a flagship first.' : capitalLocation(state) !== facility.zone ? 'Your flagship is in another orbit.' :
    (capitalCommand(state).escorts?.length || 0) >= escortStoreLimit(capitalFleet(state)) ? 'Your moorings are full.' :
    room.free <= 0 ? `A ${tierLabel(CAPITAL_HULLS[flag].tier).toLowerCase()} flagship commands ${room.cap ? 'no more than ' + room.cap : 'no'} ${room.label.toLowerCase()} escort${room.cap === 1 ? '' : 's'}.` :
    !purse(state, price) ? 'Not enough credits.' : '');
  return { listed: true, ok: !why, why, price };
}
export function buyEscort(state, hull, facility) {
  const offer = escortOffer(state, hull, facility);
  if (!offer.ok) return offer;
  const id = addEscort(state, hull);
  if (!id) return NO('No escort mooring available.');
  state.credits -= offer.price;
  return { ...offer, id };
}
// Also how a captured ship joins: it is owned at once and sails if the flagship has a place for it.
export function addEscort(state, hull, extra = {}) {
  const strategic = rankOf(activeCapital(state)) === 6;
  if (!CAPITAL_AVAILABLE.includes(hull) || rankOf(hull) > (strategic ? 5 : 4)) return 0;
  const next = capitalCommand(state), id = (next.next || 0) + 1;
  if ((next.escorts?.length || 0) >= escortStoreLimit(capitalFleet(state))) return 0;
  (next.escorts ||= []).push({ id, hull, ...extra }); next.next = id;
  // A strategic carrier acquires into storage; explicit deployment is a separate command.
  if (strategic) { next.escorts.at(-1).zone = capitalLocation(state); (next.links ||= []).push({ ship: id, commander: activeCapital(state), stowed: true }); }
  keep(state, next);
  return id;
}
export function stationEscort(state, id, idle) {
  const e = capitalCommand(state).escorts?.find(q => q.id === id);
  if (!e) return NO('Not owned.');
  if (!idle) {
    if (e.zone && e.zone !== capitalLocation(state)) return NO('Stored in another orbit.');
    if (wreckOf(e)) return NO('She needs a yard first.');
    if (e.idle && escortRoom(state)[rankOf(e.hull) - 1].free <= 0) return NO('No place in the formation for her class.');
  }
  edit(state, id, kit => { if (idle) kit.idle = true; else { delete kit.idle; delete kit.zone; } });
  return YES();
}
export function sellEscort(state, id, facility) {
  const e = capitalCommand(state).escorts?.find(q => q.id === id);
  if (!e || !capitalYard(facility) || closed(state)) return NO('Not possible here.');
  const next = capitalCommand(state), value = Math.round(escortPrice(e.hull) * (wreckOf(e) ? .15 : .45));
  next.escorts = next.escorts.filter(q => q.id !== id); keep(state, next); state.credits += value;
  return YES({ value });
}
export function renameEscort(state, id, name) {
  return edit(state, id, kit => { if (typeof name === 'string' && name.trim()) kit.name = name.trim().slice(0, 28); else delete kit.name; }) ? YES() : NO('Not owned.');
}
export const orderEscort = (state, id, order) => Object.hasOwn(FLEET_ORDERS, order) && edit(state, id, kit => { if (order === 'escort') delete kit.order; else kit.order = order; });
export function setFleet(state, key, value) {
  const list = { form: FLEET_FORMATIONS, focus: FLEET_FOCUS }[key];
  if (!list || !Object.hasOwn(list, value) || !plain(state?.flags)) return false;
  const next = capitalCommand(state); next[key] = value; keep(state, next); return true;
}
export function moduleOffer(state, ref, id, facility) {
  const hull = vesselHull(state, ref), m = own(CAPITAL_MODULES, id);
  if (!hull || !m) return NO('Not possible.');
  const mods = vesselKit(capitalCommand(state), ref).mods || [], price = modulePrice(hull, id);
  const why = closed(state) || (!capitalYard(facility) ? 'Only a shipyard can fit modules.' : mods.includes(id) ? 'Already fitted.' :
    m.from > rankOf(hull) ? `Needs a ${tierLabel(CAPITAL_TIERS[m.from - 1]).toLowerCase()} or larger.` : mods.length >= moduleRoom(hull) ? 'Every module bay is full.' :
    !purse(state, price) ? 'Not enough credits.' : '');
  return { ok: !why, why, price };
}
export function fitModule(state, ref, id, facility) {
  const offer = moduleOffer(state, ref, id, facility);
  if (!offer.ok) return offer;
  edit(state, ref, kit => { kit.mods = [...kit.mods || [], id]; }); state.credits -= offer.price;
  return offer;
}
export function removeModule(state, ref, id, facility) {
  const hull = vesselHull(state, ref), kit = hull && vesselKit(capitalCommand(state), ref);
  if (!kit?.mods?.includes(id)) return NO('Not fitted.');
  if (!capitalYard(facility) || closed(state)) return NO('Only a shipyard can remove modules.');
  const mods = kit.mods.filter(m => m !== id);
  if (['superiority','recon'].some(role => wingCount(kit.wing, role) > wingCapacity(hull, mods, role))) return NO('Move some fighters out first.');
  edit(state, ref, k => { k.mods = mods; }); state.credits += Math.round(modulePrice(hull, id) * .5);
  return YES();
}
export function fighterOffer(state, ref, k, facility) {
  const hull = vesselHull(state, ref), r = own(FIGHTER_ROLES, k);
  if (!hull || !r) return NO('Not possible.');
  const kit = vesselKit(capitalCommand(state), ref), cap = wingCapacity(hull, kit.mods, k), have = wingCount(kit.wing, k);
  const why = closed(state) || (!capitalYard(facility) ? 'Fighters are sold at a shipyard.' : !cap ? 'This ship has no fighter cradles.' : have >= cap ? `All ${cap} cradles are full.` :
    !purse(state, r.price) ? 'Not enough credits.' : '');
  return { ok: !why, why, price: r.price, have, cap };
}
export function buyFighter(state, ref, k, facility) {
  const offer = fighterOffer(state, ref, k, facility);
  if (!offer.ok) return offer;
  let id;
  edit(state, ref, (kit, next) => { id = next.next = (next.next || 0) + 1; (kit.wing ||= []).push({ id, k }); });
  state.credits -= offer.price;
  return { ...offer, id };
}
export function sellFighter(state, ref, id, facility) {
  const row = vesselKit(capitalCommand(state), ref)?.wing?.find(f => f.id === id);
  if (!row || row.out) return NO('Not in the hangar.');
  if (row.craft) return NO('Decommission the owned fighter to return it to your inventory.');
  if (!capitalYard(facility)) return NO('Only a shipyard buys fighters.');
  edit(state, ref, kit => { kit.wing = kit.wing.filter(f => f.id !== id); });
  state.credits += Math.round(FIGHTER_ROLES[row.k].price * .5 * (row.hp ?? 1));
  return YES();
}
export function commissionedFighter(state, craft, command = capitalCommand(state)) {
  if (!hangarRole(craft)) return null;
  for (const ref of vesselRefs(state, command)) {
    const fighter = vesselKit(command, ref)?.wing?.find(row => row.craft === craft);
    if (fighter) return { ref, fighter };
  }
  return null;
}
export function fighterCommissionOffer(state, ref, craft) {
  const hull = vesselHull(state, ref), kit = vesselKit(capitalCommand(state), ref);
  if (closed(state) || !hull || wreckOf(kit) || !hangarRole(craft) || !ownsShip(state, craft)) return NO('Eligible owned fighter and hangar required.');
  if (commissionedFighter(state, craft)) return NO('Already assigned.');
  if (state.ship === craft && (state.mode === 'fly' || state.mode === 'auto')) return NO('Recover the fighter first.');
  if (!wingFits(kit, hull, hangarRole(craft))) return NO('No free berth.');
  return YES();
}
export function commissionFighter(state, ref, craft) {
  const offer = fighterCommissionOffer(state, ref, craft);
  if (!offer.ok) return offer;
  const role = hangarRole(craft), hp = state.ship === craft && state.veh?.type === craft
    ? state.veh.hull / state.veh.hullMax : state.fleet?.[craft]?.wear;
  return edit(state, ref, (kit, next) => {
    const id = (next.next || 0) + 1;
    next.next = id;
    (kit.wing ||= []).push({ id, k: role, craft, hp });
  }) ? YES() : NO('Hangar unavailable.');
}
export function decommissionFighter(state, ref, id) {
  const row = vesselKit(capitalCommand(state), ref)?.wing?.find(fighter => fighter.id === id);
  if (!row?.craft || row.out) return NO('Recover the owned fighter before decommissioning.');
  edit(state, ref, kit => { kit.wing = kit.wing.filter(fighter => fighter.id !== id); });
  if (row.hp != null) fitOf(state, row.craft).wear = row.hp;
  return YES();
}
export function keepPilotFighter(state, craft, hp) {
  const assignment = commissionedFighter(state, craft);
  if (assignment?.fighter.pilot) fighterOut(state, assignment.ref, assignment.fighter.id, true, hp);
}
export function startPilotSortie(state, craft, origin) {
  const assignment = commissionedFighter(state, craft);
  if (!assignment || assignment.fighter.pilot || assignment.ref !== origin || assignment.fighter.out) return false;
  return edit(state, origin, kit => {
    const fighter = kit.wing.find(row => row.craft === craft);
    fighter.out = fighter.pilot = true;
  });
}
export function recoverPilotSortie(state, craft, destination, hp) {
  const assignment = commissionedFighter(state, craft), hull = vesselHull(state, destination);
  if (!assignment?.fighter.pilot || !hull) return false;
  const command = capitalCommand(state), kit = vesselKit(command, destination);
  // A berthed fighter cannot teleport between orbits; a player-flown sortie may actually
  // have travelled to another local hangar. The caller already verifies the physical docking.
  const local = state.zone || state.lastZone || capitalLocation(state);
  if (wreckOf(kit) || vesselOrbit(state, command, destination) !== local ||
      assignment.ref !== destination && !wingFits(kit, hull, assignment.fighter.k)) return false;
  if (!fighterOut(state, assignment.ref, assignment.fighter.id, false, hp)) return false;
  if (assignment.ref !== destination) {
    const current = capitalCommand(state);
    const row = vesselKit(current, assignment.ref)?.wing?.find(f => f.id === assignment.fighter.id);
    if (!row) return false;
    transferFighterRow(state, current, assignment.ref, destination, row);
  }
  return true;
}
export function fighterTransferOffer(state, from, to, id, command = capitalCommand(state)) {
  const row = vesselKit(command, from)?.wing?.find(f => f.id === id), hull = vesselHull(state, to);
  if (!row || row.out || !hull || from === to || wreckOf(vesselKit(command, to))) return NO('Not possible.');
  if (vesselOrbit(state, command, from) !== vesselOrbit(state, command, to)) return NO('Both hangars must be in the same orbit.');
  const kit = vesselKit(command, to);
  if (!wingFits(kit, hull, row.k)) return NO('No free cradle there.');
  return YES();
}
export function moveFighter(state, from, to, id) {
  const command = capitalCommand(state), offer = fighterTransferOffer(state, from, to, id, command);
  if (!offer.ok) return offer;
  transferFighterRow(state, command, from, to, vesselKit(command, from).wing.find(f => f.id === id));
  return YES();
}
// The strategic shuttle is the existing personally parked small craft, not a
// duplicated logistics asset. Record its current hull fraction in its matching
// commissioned ledger row before a physical berth transfer, so Continue restores
// the observed craft damage even if it changed after the previous recovery.
export function moveParkedShuttle(state, to) {
  const command = capitalCommand(state), assignment = commissionedFighter(state, state.ship, command);
  if (!assignment) return YES();
  const craft = state.vehicles?.find(v => v.owned && v.parked && v.type === state.ship && v.zone === state.zone);
  if (state.mode !== 'foot' || !craft || !(craft.hullMax > 0) || !Number.isFinite(craft.hull) || assignment.fighter.out) return NO('Park the selected commissioned shuttle first.');
  if (assignment.ref !== to) {
    const offer = fighterTransferOffer(state, assignment.ref, to, assignment.fighter.id, command);
    if (!offer.ok) return offer;
  }
  const fraction = Math.max(.05, Math.min(1, craft.hull / craft.hullMax));
  if (fraction < 1) assignment.fighter.hp = fraction; else delete assignment.fighter.hp;
  if (assignment.ref === to) keep(state, command);
  else transferFighterRow(state, command, assignment.ref, to, assignment.fighter);
  return YES();
}
function transferFighterRow(state, command, from, to, row) {
  const source = vesselKit(command, from);
  source.wing = source.wing.filter(f => f.id !== row.id);
  const receiver = typeof to === 'number' ? vesselKit(command, to) : (command.hulls ||= {})[to] ||= {};
  (receiver.wing ||= []).push(row);
  keep(state, command);
}

// ---------------------------------------------------------------- what battles write back
export const keepDamage = (state, ref, shares) => edit(state, ref, kit => { kit.dmg = shares; });
// A beaten flagship is never lost: she is towed to her home anchorage with everything aboard broken.
export function towFlagship(state, hull = activeCapital(state)) {
  if (!hull) return false;
  const done = edit(state, hull, (kit, next) => {
    kit.dmg = { ...kit.dmg, core: .08 }; for (const id of ['engine-1', 'engine-2', 'hangar-1', 'sensor-1', 'shield-1', 'shield-2']) kit.dmg[id] = Math.min(.25, kit.dmg[id] ?? .25);
    if (kit.dmg['engine-1'] === 0) kit.dmg['engine-1'] = .1;
    for (const f of kit.wing || []) if (!f.out) f.hp = Math.min(f.hp ?? 1, .3);
    next.supply = 0; delete next.helm;
  });
  return done;
}
export function fighterOut(state, ref, id, out, hp) {
  let craft;
  const result = edit(state, ref, kit => {
    const f = kit.wing?.find(q => q.id === id);
    if (!f) return;
    craft = f.craft;
    if (out) f.out = true; else { delete f.out; delete f.pilot; }
    if (Number.isFinite(hp)) f.hp = hp;
  });
  if (craft && Number.isFinite(hp)) {
    const fit = fitOf(state, craft);
    if (hp < 1) fit.wear = Math.max(.05, hp); else delete fit.wear;
  }
  return result;
}
// Returns the insurance the rescue wing earns back, if any.
export function loseFighter(state, ref, id) {
  const command = capitalCommand(state), row = vesselKit(command, ref)?.wing?.find(f => f.id === id);
  if (!row) return 0;
  const kit = vesselKit(command, ref);
  kit.wing = kit.wing.filter(f => f.id !== id);
  retireOwnedFighter(state, command, row);
  keep(state, command);
  const insured = command.hulls?.[activeCapital(state)]?.mods?.includes('medical') ? Math.round(FIGHTER_ROLES[row.k].price * .5) : 0;
  state.credits += insured;
  return insured;
}
function retireOwnedFighter(state, command, row) {
  if (!row.craft || state.ship === row.craft) return;
  state.owned = ownedShips(state).filter(type => type !== row.craft);
  if (state.fleet) delete state.fleet[row.craft];
  (command.fighterLosses ||= []).push(row.craft);
}
export function loseEscort(state, id) {
  if (typeof id === 'string') return edit(state, id, (kit, command) => {
    kit.dmg = { ...kit.dmg, core: 0 };
    for (const fighter of kit.wing || []) retireOwnedFighter(state, command, fighter);
    delete kit.wing;
    command.links = (command.links || []).filter(link => link.ship !== id);
  });
  const next = capitalCommand(state), before = next.escorts?.length || 0;
  for (const fighter of vesselKit(next, id)?.wing || []) retireOwnedFighter(state, next, fighter);
  next.escorts = (next.escorts || []).filter(e => e.id !== id); keep(state, next);
  return (capitalCommand(state).escorts?.length || 0) < before;
}
export function spendSupply(state, n) {
  const { now } = capitalSupply(state), next = capitalCommand(state); next.supply = Math.max(0, now - n); keep(state, next);
  return next.supply;
}
export const warRecord = state => { const w = capitalCommand(state).war; return { won: { ...w?.won }, toll: { ...w?.toll } }; };
export function countWin(state, id) { const next = capitalCommand(state), w = next.war ||= {}; (w.won ||= {})[id] = (w.won[id] || 0) + 1; keep(state, next); return capitalCommand(state).war?.won?.[id] || 0; }
// n ships fewer (or, below zero, replaced) in the squadron that guards an orbit.
export function tollOrbit(state, zone, n) { const next = capitalCommand(state), w = next.war ||= {}; (w.toll ||= {})[zone] = Math.max(0, (w.toll[zone] || 0) + n); keep(state, next); return warRecord(state).toll[zone] || 0; }
export function keepHelm(state, h, t, pose = {}) {
  const hull = activeCapital(state); if (!hull) return false;
  const next = capitalCommand(state); next.helm = { hull, zone: capitalLocation(state), h, t, y: pose.y, q: pose.q }; keep(state, next); return true;
}
export const capitalPose = state => { const [x, z] = capitalMooring(state), helm = capitalCommand(state).helm; return { x, z, h: helm?.h || 0, t: helm?.t || 0, ...(helm?.y ? { y: helm.y } : {}), ...(helm?.q ? { q: helm.q } : {}) }; };

// ---------------------------------------------------------------- upkeep at a yard
// Repair is priced on what is broken, by hull price; damage control and a ship's engineer each halve it.
export function repairPrice(state, ref) {
  const hull = vesselHull(state, ref), kit = hull && vesselKit(capitalCommand(state), ref);
  if (!kit) return 0;
  const lost = Object.entries(kit.dmg || {}).reduce((sum, [id, share]) => sum + (1 - share) * (id === 'core' ? 3 : 1), 0) / 12;
  const craft = (kit.wing || []).reduce((sum, f) => sum + FIGHTER_ROLES[f.k].price * .4 * (1 - (f.hp ?? 1)), 0);
  const ease = (kit.mods?.includes('repair') ? .5 : 1) * (typeof ref === 'string' && capitalHas(state, ref, 'engineer') ? .5 : 1);
  return Math.ceil((Math.min(1, lost) * CAPITAL_HULLS[hull].price * REPAIR_SHARE + craft) * ease);
}
export function repairVessel(state, ref, facility) {
  const price = repairPrice(state, ref);
  if (!price) return NO('Nothing is broken.');
  if (!capitalYard(facility)) return NO('Only a shipyard can do that.');
  if (!purse(state, price)) return NO('Not enough credits.');
  edit(state, ref, kit => { delete kit.dmg; for (const f of kit.wing || []) delete f.hp; }); state.credits -= price;
  return YES({ price });
}
export function resupplyFleet(state, facility) {
  const { now, room } = capitalSupply(state), price = Math.ceil((room - now) * SUPPLY_PRICE * Math.max(1, rankOf(activeCapital(state))));
  if (!activeCapital(state) || now >= room) return NO('Stores are full.');
  if (!capitalYard(facility)) return NO('Only a shipyard sells fleet stores.');
  if (!purse(state, price)) return NO('Not enough credits.');
  const next = capitalCommand(state); delete next.supply; keep(state, next); state.credits -= price;
  return YES({ price });
}
// A passage costs stores for every ship that makes it.
export const passageSupply = state => rankOf(activeCapital(state)) + sailingEscorts(state).reduce((sum, e) => sum + rankOf(e.hull), 0) * .5;

// Pure routing witness for the eventual physical carrier transfer. A transfer is local and
// canonical owned hulls only; an escort sold under a numeric identity has no walkable
// personal berth. The caller must still mount the destination and place the player there.
export function strategicBoardingRoute(fleet, command, from, to, rank = rankOf) {
  if (typeof from !== 'string' || typeof to !== 'string' || from === to ||
      !Object.hasOwn(fleet.owned, from) || !Object.hasOwn(fleet.owned, to) ||
      (fleet.owned[from].zone || 'space') !== (fleet.owned[to].zone || 'space')) return false;
  const carrier = rank(from) === 6 ? from : rank(to) === 6 ? to : null;
  const other = carrier === from ? to : from;
  if (!carrier || !rank(other) || rank(other) >= 6) return false;
  const checked = new Set([other]);
  for (let ref = escortCommander(command, other); ref !== null && !checked.has(ref); ref = escortCommander(command, ref)) {
    if (typeof ref === 'string' && (!Object.hasOwn(fleet.owned, ref) || (fleet.owned[ref].zone || 'space') !== (fleet.owned[from].zone || 'space'))) return false;
    if (typeof ref === 'number' && vesselKit(command, ref)?.zone && vesselKit(command, ref).zone !== (fleet.owned[from].zone || 'space')) return false;
    if (ref === carrier) return true;
    checked.add(ref);
  }
  return false;
}
export function strategicBoardingOffer(state, target) {
  const fleet = capitalFleet(state), from = capitalLockerAccess(state), command = capitalCommand(state);
  if (!from || state.armada?.hot || state.armada?.action || state.api?.busy?.() ||
      !strategicBoardingRoute(fleet, command, from, target)) return NO('A local assigned capital docking route is required.');
  if (wreckOf(vesselKit(command, target))) return NO('A wreck needs a yard first.');
  return YES();
}
