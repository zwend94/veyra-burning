// Strategic records are shared by all theaters of a registered operation.
// Counts describe formations. Scene code can represent a bounded subset of them.
import { surfaceFor, orbitFor } from './universe.js';

export const FORCE_TYPES = Object.freeze(['capital', 'escort', 'fighter', 'infantry', 'armor']);
export const THEATERS = Object.freeze(['orbit', 'atmosphere', 'ground']);
export const MILITARY_ORDERS = Object.freeze({
  orbit: Object.freeze(['engage', 'priority', 'hold']),
  ground: Object.freeze(['engage', 'escort', 'defend', 'regroup', 'hold']),
});
const EFFECTS = ['carrier', 'defense', 'landing', 'picket', 'air-cover', 'fleet-line'];
const OPERATIONS = new Map();
const MAX_DORMANT_OPERATIONS = 128, MAX_OBJECTIVES = 24, MAX_FORCE = 100000;
export const MAX_OPERATION_TURNS = 1000000;
const identifier = value => typeof value === 'string' && /^[a-z][a-z0-9-]{0,47}$/.test(value);
const record = value => value && typeof value === 'object' && !Array.isArray(value);
const count = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;
const own = (value, key) => record(value) && Object.hasOwn(value, key) ? value[key] : undefined;
const forces = (value, limits) => Object.fromEntries(FORCE_TYPES.map(type => [
  type, count(own(value, type), limits[type]) ? value[type] : 0,
]));
const sides = (values, map) => Object.fromEntries(values.map(value => [value.faction, map(value)]));
const owner = (value, def) => def.sides.some(side => side.faction === value) ? value : null;

export function registerMilitaryOperation({ id, surface, sides: roster, objectives, settlements = [], pathways = [], commander = null, victoryObjectives = [], recoverySites = [] }) {
  const planet = surfaceFor(surface);
  if (typeof id !== 'string' || !id.startsWith(surface + ':') || !identifier(id.slice(surface.length + 1)) ||
      !planet || !orbitFor(planet.orbit) || OPERATIONS.has(id) ||
      !Array.isArray(roster) || roster.length !== 2 ||
      roster.some(side => !identifier(side?.faction) ||
        FORCE_TYPES.some(type => !count(own(side.forces, type), MAX_FORCE)) ||
        FORCE_TYPES.every(type => side.forces[type] === 0)) ||
      roster[0].faction === roster[1].faction ||
      !Array.isArray(objectives) || !objectives.length || objectives.length > MAX_OBJECTIVES ||
      !Array.isArray(settlements) || settlements.length > 8 || !settlements.every(identifier) ||
      new Set(settlements).size !== settlements.length || !Array.isArray(pathways) ||
      pathways.length > 8 || !pathways.every(identifier) || new Set(pathways).size !== pathways.length ||
      (commander !== null && (!identifier(commander?.npc) || !identifier(commander?.site) ||
        typeof commander.name !== 'string' || !commander.name.trim() || commander.name.length > 80)) ||
      !Array.isArray(recoverySites) || recoverySites.length > 8 || !recoverySites.every(identifier) ||
      new Set(recoverySites).size !== recoverySites.length ||
      !Array.isArray(victoryObjectives) || victoryObjectives.length > MAX_OBJECTIVES ||
      new Set(victoryObjectives).size !== victoryObjectives.length) {
    throw new Error('Invalid military operation: ' + id);
  }
  const seen = new Set();
  const points = objectives.map(point => {
    if (!identifier(point?.id) || seen.has(point.id) || !THEATERS.includes(point.theater) ||
        !EFFECTS.includes(point.effect) || (point.owner != null && !roster.some(side => side.faction === point.owner))) {
      throw new Error('Invalid military objective in ' + id);
    }
    const slots = point.slots ?? [], support = point.support ?? [];
    if (!Array.isArray(slots) || slots.length > 16 || !slots.every(identifier) || new Set(slots).size !== slots.length)
      throw new Error('Invalid military projection in ' + id);
    if (!Array.isArray(support) || support.length > 4 || !support.every(id => slots.includes(id)) || new Set(support).size !== support.length)
      throw new Error('Invalid military support in ' + id);
    seen.add(point.id);
    return Object.freeze({ id: point.id, theater: point.theater, effect: point.effect, owner: point.owner ?? null,
      ...(slots.length ? { slots: Object.freeze([...slots]) } : {}), ...(support.length ? { support: Object.freeze([...support]) } : {}) });
  });
  if (!victoryObjectives.every(id => seen.has(id))) throw new Error('Invalid military victory objective in ' + id);
  const def = Object.freeze({
    ...(commander ? { commander: Object.freeze({ npc: commander.npc, site: commander.site, name: commander.name }) } : {}),
    victoryObjectives: Object.freeze([...victoryObjectives]),
    recoverySites: Object.freeze([...recoverySites]),
    id, surface, orbit: planet.orbit, objectives: Object.freeze(points), settlements: Object.freeze([...settlements]), pathways: Object.freeze([...pathways]),
    sides: Object.freeze(roster.map(side => Object.freeze({
      faction: side.faction, forces: Object.freeze(forces(side.forces, side.forces)),
    }))),
  });
  OPERATIONS.set(id, def);
  return def;
}

export const militaryOperation = id => OPERATIONS.get(id);
export const operationsAtCommander = (surface, npc) => [...OPERATIONS.values()]
  .filter(def => def.surface === surface && def.commander?.npc === npc);
export function holdsVictoryObjectives(def, battle, faction) {
  return Boolean(def?.victoryObjectives?.length && battle &&
    def.victoryObjectives.every(id => battle.objectives[id] === faction));
}

export function startMilitaryOperation(id) {
  const def = militaryOperation(id);
  if (!def) return null;
  const fullStrength = sides(def.sides, side => ({ ...side.forces }));
  return {
    turn: 0, ended: false, winner: null,
    strength: fullStrength,
    morale: sides(def.sides, () => 100),
    objectives: Object.fromEntries(def.objectives.map(point => [point.id, point.owner])),
  };
}

export function cleanMilitaryOperation(value, def) {
  if (!record(value) || !count(value.turn, MAX_OPERATION_TURNS) ||
      !record(value.strength) || !record(value.morale) || !record(value.objectives)) return null;
  // Do not turn an incomplete or damaged formation into a reinforcement grant.
  if (def.sides.some(side => !record(own(value.strength, side.faction)) ||
      !count(own(value.morale, side.faction), 100) ||
      FORCE_TYPES.some(type => !count(own(value.strength[side.faction], type), MAX_FORCE)))) return null;
  const stations = Object.fromEntries(def.objectives.flatMap(point => {
    if (point.effect !== 'carrier' && point.effect !== undefined) return [];
    const raw = own(value.stations, point.id);
    if (!record(raw)) return [];
    const health = Object.entries(raw).slice(0, 12).filter(([id, hull]) =>
      identifier(id) && Number.isFinite(hull) && hull >= 0 && hull <= MAX_FORCE);
    return health.length ? [[point.id, Object.fromEntries(health)]] : [];
  }));
  const casualties = Object.fromEntries(def.objectives.flatMap(point => {
    const raw = own(value.casualties, point.id);
    if (!point.slots || !Array.isArray(raw)) return [];
    const lost = point.slots.filter(slot => raw.slice(0, 16).includes(slot));
    return lost.length ? [[point.id, lost]] : [];
  }));
  const support = Object.fromEntries(def.objectives.flatMap(point => {
    const selection = own(value.support, point.id);
    return point.support?.includes(selection) ? [[point.id, selection]] : [];
  }));
  const fleet = Object.fromEntries(def.objectives.flatMap(point => {
    if (point.effect !== 'fleet-line') return [];
    const front = own(value.fleet, point.id);
    if (!record(front) || ![1, 2, 3, 4, 5].includes(front.rank)) return [];
    const units = Object.fromEntries(Object.entries(record(front.units) ? front.units : {}).slice(0, 16).flatMap(([id, unit]) => {
      if (!identifier(id) || !record(unit)) return [];
      if (unit.out === true) return [[id, { out: true }]];
      const damage = Object.fromEntries(Object.entries(record(unit.damage) ? unit.damage : {}).slice(0, 32)
        .filter(([part, hp]) => identifier(part) && Number.isFinite(hp) && hp >= 0 && hp <= 1));
      const shields = Array.isArray(unit.shields) && unit.shields.length === 4 &&
        unit.shields.every(hp => Number.isFinite(hp) && hp >= 0 && hp <= 1) ? [...unit.shields] : null;
      return [[id, { damage, ...(shields ? { shields } : {}) }]];
    }));
    const clock = Number.isFinite(front.clock) ? Math.max(0, Math.min(3600, front.clock)) : 0;
    return [[point.id, { rank: front.rank, clock, units }]];
  }));
  const winner = owner(value.winner, def);
  const settled = winner && identifier(value.settlement) &&
    (def.settlements == null || def.settlements.includes(value.settlement));
  const orders = Object.fromEntries(Object.entries(MILITARY_ORDERS).flatMap(([front, choices]) => {
    const selected = own(value.orders, front);
    return choices.includes(selected) ? [[front, selected]] : [];
  }));
  return {
    ...(Object.keys(orders).length ? { orders } : {}),
    ...(Object.keys(stations).length ? { stations } : {}),
    ...(Object.keys(fleet).length ? { fleet } : {}),
    ...(Object.keys(casualties).length ? { casualties } : {}),
    ...(Object.keys(support).length ? { support } : {}),
    ...(settled ? { settlement: value.settlement } : {}),
    ...(def.recoverySites?.includes(value.recovery) ? { recovery: value.recovery } : {}),
    ...(identifier(value.pathway) && (def.pathways == null || def.pathways.includes(value.pathway))
      ? { pathway: value.pathway } : {}),
    turn: value.turn, ended: value.ended === true || winner !== null, winner,
    strength: sides(def.sides, side => forces(value.strength[side.faction], side.forces)),
    morale: sides(def.sides, side => value.morale[side.faction]),
    objectives: Object.fromEntries(def.objectives.map(point => [
      point.id, Object.hasOwn(value.objectives, point.id) ? owner(value.objectives[point.id], def) : point.owner ?? null,
    ])),
  };
}

export function cleanMilitaryOperations(table) {
  if (!record(table)) return null;
  const entries = [];
  for (const id in table) {
    const def = OPERATIONS.get(id);
    if (!def || !Object.hasOwn(table, id)) continue;
    const clean = cleanMilitaryOperation(table[id], def);
    if (clean) entries.push([id, clean]);
  }
  // Keep dormant operations so a save made with a temporarily unavailable
  // package can resume after it is re-enabled. The opaque-record budget
  // never discards state for campaigns installed in the current catalogue.
  let dormant = 0;
  for (const id in table) {
    if (dormant >= MAX_DORMANT_OPERATIONS) break;
    if (!Object.hasOwn(table, id) || OPERATIONS.has(id)) continue;
    const [zone, name, extra] = id.split(':');
    if (!identifier(zone) || !identifier(name) || extra !== undefined) continue;
    const value = table[id];
    if (!record(value) || !count(value.turn, MAX_OPERATION_TURNS)) continue;
    const roster = Object.keys(value.strength ?? {});
    const objectives = Object.keys(value.objectives ?? {});
    if (roster.length !== 2 || !roster.every(identifier) ||
        objectives.length > MAX_OBJECTIVES || !objectives.every(identifier)) continue;
    const def = {
      sides: roster.map(faction => ({ faction, forces: Object.fromEntries(FORCE_TYPES.map(type => [type, MAX_FORCE])) })),
      objectives: objectives.map(id => ({ id })),
    };
    const clean = cleanMilitaryOperation(value, def);
    if (clean) { entries.push([id, clean]); dormant++; }
  }
  return entries.length ? Object.fromEntries(entries) : null;
}
