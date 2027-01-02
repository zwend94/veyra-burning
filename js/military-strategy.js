// One bounded strategic turn. The active theater reports resolved gameplay
// events; only the other theaters receive abstract attrition.
import { cleanMilitaryOperation, militaryOperation, FORCE_TYPES, THEATERS, MAX_OPERATION_TURNS } from './military-operations.js';

const FRONT = {
  orbit: ['capital', 'escort'],
  atmosphere: ['fighter'],
  ground: ['infantry', 'armor'],
};
const POWER = { capital: 12, escort: 4, fighter: 1, infantry: 1, armor: 8 };
const RESUPPLY = { capital: 0, escort: 1, fighter: 6, infantry: 18, armor: 2 };
const MAX_EVENTS = 128, RESUPPLY_INTERVAL = 4;
const validAmount = n => Number.isSafeInteger(n) && n > 0;

function objectiveCount(def, state, faction, effect) {
  return def.objectives.reduce((n, p) => n + Number(p.effect === effect && state.objectives[p.id] === faction), 0);
}

function end(state, winner) {
  state.ended = true;
  state.winner = winner;
}

function applyEvents(def, state, active, events) {
  for (const event of events) {
    if (!event || !def.sides.some(side => side.faction === event.faction)) return false;
    const faction = event.faction;
    if (event.kind === 'capture') {
      const point = def.objectives.find(point => point.id === event.objective);
      if (!point || point.theater !== active || point.effect === 'carrier') return false;
      const rival = state.objectives[point.id];
      if (rival === faction) continue;
      state.objectives[point.id] = faction;
      state.morale[faction] = Math.min(100, state.morale[faction] + 4);
      if (rival !== null) state.morale[rival] = Math.max(0, state.morale[rival] - 8);
    } else if (event.kind === 'carrier-loss') {
      const point = def.objectives.find(point => point.id === event.objective);
      if (active !== 'orbit' || point?.effect !== 'carrier' || state.objectives[point.id] !== faction ||
          state.strength[faction].capital === 0) return false;
      state.objectives[point.id] = null;
      state.strength[faction].capital--;
      state.morale[faction] = Math.max(0, state.morale[faction] - 12);
    } else if (event.kind === 'loss') {
      // Fighters can be engaged in orbit or atmosphere. A formation is
      // counted once in the shared ledger regardless of where it took fire.
      const point = event.slot !== undefined && def.objectives.find(point => point.id === event.objective);
      const eligible = FRONT[active]?.includes(event.unit) || event.unit === 'fighter' &&
        (active === 'orbit' || point?.support?.includes(event.slot) && state.support?.[point.id] === event.slot);
      if (!eligible || !validAmount(event.count)) return false;
      if (event.slot !== undefined) {
        if (point?.theater !== active || !point.slots?.includes(event.slot) || event.count !== 1) return false;
        const lost = (state.casualties ||= {})[point.id] ||= [];
        if (lost.includes(event.slot)) continue;
        lost.push(event.slot);
      } else if (event.count > state.strength[faction][event.unit]) return false;
      if (!state.strength[faction][event.unit]) continue;
      state.strength[faction][event.unit] -= event.count;
      state.morale[faction] = Math.max(0, state.morale[faction] - (event.unit === 'capital' ? 5 : 1));
    } else if (event.kind === 'retreat') {
      if (active === null || events.length !== 1) return false;
      end(state, def.sides.find(side => side.faction !== faction).faction);
    } else return false;
  }
  return true;
}

function resolveCarriers(def, state) {
  for (const point of def.objectives) {
    const faction = state.objectives[point.id];
    if (point.effect === 'carrier' && faction !== null && state.strength[faction].capital === 0) {
      state.objectives[point.id] = null;
      state.morale[faction] = Math.max(0, state.morale[faction] - 12);
    }
  }
}

function theaterPressure(def, state, faction, theater) {
  const strength = state.strength[faction];
  const pressure = FRONT[theater].reduce((n, type) => n + strength[type] * POWER[type], 0);
  const readiness = .5 + state.morale[faction] / 200;
  if (theater !== 'orbit') return pressure * readiness;
  // A held installation contributes defense from the surface to orbital combat.
  return (pressure + 48 * objectiveCount(def, state, faction, 'defense')) * readiness;
}

function abstractAttrition(def, state, active) {
  const [first, second] = def.sides;
  for (const theater of THEATERS) {
    if (theater === active || (theater === 'atmosphere' && active === 'orbit')) continue;
    const a = theaterPressure(def, state, first.faction, theater);
    const b = theaterPressure(def, state, second.faction, theater);
    if (!a || !b) continue;
    for (const [side, enemy, own] of [[first, b, a], [second, a, b]]) {
      const strength = state.strength[side.faction];
      const budget = Math.max(1, Math.floor(enemy / 18 * enemy / (own + enemy)));
      // Use stable ID and turn order for deterministic replays and rotate
      // between unit classes so every formation can take losses.
      const types = FRONT[theater];
      const selected = types[(state.turn + Number(side === second)) % types.length];
      const type = strength[selected] ? selected : types.find(type => strength[type] > 0);
      if (!type) continue;
      const lost = Math.min(strength[type], Math.max(1, Math.floor(budget / POWER[type])));
      strength[type] -= lost;
      if (lost) state.morale[side.faction] = Math.max(0, state.morale[side.faction] - 1);
    }
  }
}

function reinforce(def, state) {
  if (state.turn % RESUPPLY_INTERVAL !== 0) return;
  const needsAirCover = def.objectives.some(point => point.effect === 'air-cover');
  for (const side of def.sides) {
    const { faction } = side;
    if (state.morale[faction] === 0) continue;
    const carrier = objectiveCount(def, state, faction, 'carrier');
    const landing = objectiveCount(def, state, faction, 'landing');
    const airCover = !needsAirCover || objectiveCount(def, state, faction, 'air-cover') > 0;
    for (const type of FORCE_TYPES) {
      const routes = type === 'infantry' || type === 'armor' ? landing * Number(carrier > 0 && airCover) : carrier;
      const strength = state.strength[faction];
      strength[type] = Math.min(side.forces[type], strength[type] + routes * RESUPPLY[type]);
    }
  }
}

function resolveOutcome(def, state) {
  const fighting = def.sides.filter(({ faction }) => state.morale[faction] > 0 &&
    FORCE_TYPES.some(unit => state.strength[faction][unit] > 0));
  if (fighting.length < 2) end(state, fighting[0]?.faction ?? null);
}

export function advanceMilitaryOperation(id, record, { activeTheater = null, events = [] } = {}) {
  const def = militaryOperation(id);
  if (!def || (activeTheater !== null && !THEATERS.includes(activeTheater)) ||
      !Array.isArray(events) || events.length > MAX_EVENTS) return null;
  const state = cleanMilitaryOperation(record, def);
  if (!state || state.ended) return null;
  if (!applyEvents(def, state, activeTheater, events)) return null;
  state.turn = Math.min(MAX_OPERATION_TURNS, state.turn + 1);
  if (state.ended) return state;
  resolveCarriers(def, state);
  resolveOutcome(def, state);
  if (state.ended) return state;
  abstractAttrition(def, state, activeTheater);
  resolveCarriers(def, state);
  resolveOutcome(def, state);
  if (!state.ended) reinforce(def, state);
  if (state.turn === MAX_OPERATION_TURNS) end(state, null);
  return state;
}
