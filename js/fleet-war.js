// The orbital half of the shared warfare record (military-operations.js). A finished fleet action is one strategic
// turn: what was sunk comes off the side that lost it, and the line changes hands. When a side has nothing left
// to send, its squadron stays away until the next capital passage gives it time to rebuild.
import { registerMilitaryOperation, startMilitaryOperation, militaryOperation, cleanMilitaryOperation } from './military-operations.js';
import { advanceMilitaryOperation } from './military-strategy.js';

const force = (capital, escort, fighter) => ({ capital, escort, fighter, infantry: 0, armor: 0 });
const front = (ours, theirs) => [{ id: 'near-anchorage', theater: 'orbit', effect: 'carrier', owner: ours }, { id: 'far-anchorage', theater: 'orbit', effect: 'carrier', owner: theirs }, { id: 'the-line', theater: 'orbit', effect: 'defense', owner: theirs }];
// ours: the side your ships fight for. The numbers count formations, not single hulls in view.
export const WARS = Object.freeze({
  space: { id: 'city:cordon', surface: 'city', ours: 'kindling', theirs: 'dominion', forces: [force(5, 9, 36), force(9, 12, 54)] },
  'habes-orbit': { id: 'habes:lantern-road', surface: 'habes', ours: 'crown', theirs: 'pirate', forces: [force(6, 10, 30), force(5, 12, 40)] },
});
// Once, after the worlds are registered and before a save is read.
export function openFleetWars() {
  for (const w of Object.values(WARS)) if (!militaryOperation(w.id)) registerMilitaryOperation({ id: w.id, surface: w.surface, sides: [{ faction: w.ours, forces: w.forces[0] }, { faction: w.theirs, forces: w.forces[1] }], objectives: front(w.ours, w.theirs) });
}
export function fleetWar(state, zone) {
  const w = WARS[zone], def = w && militaryOperation(w.id); if (!def) return null;
  const record = cleanMilitaryOperation(state.flags?.militaryOperations?.[w.id], def) || startMilitaryOperation(w.id);
  return { ...w, record, ours: { faction: w.ours, ...record.strength[w.ours] }, theirs: { faction: w.theirs, ...record.strength[w.theirs] } };
}
const keep = (state, id, record) => { (state.flags.militaryOperations ||= {})[id] = record; };
// sunk and lost: { capital, escort, fighter } as counted in the fight.
export function resolveFleetAction(state, zone, { won, sunk = {}, lost = {} }) {
  const war = fleetWar(state, zone); if (!war || war.record.ended) return war;
  const events = [{ kind: 'capture', faction: won ? war.ours.faction : war.theirs.faction, objective: 'the-line' }];
  for (const [side, toll] of [[war.theirs, sunk], [war.ours, lost]]) for (const unit of ['capital', 'escort', 'fighter']) { const count = Math.min(Math.floor(toll[unit] || 0), side[unit]); if (count > 0) events.push({ kind: 'loss', faction: side.faction, unit, count }); }
  const next = advanceMilitaryOperation(war.id, war.record, { activeTheater: 'orbit', events });
  if (next) keep(state, war.id, next);
  return fleetWar(state, zone);
}
// Can this orbit's own squadron still put to sea?
export function squadronHolds(state, zone, owner) { const w = fleetWar(state, zone); return !w || !w.record.ended || w.record.winner === owner || ![w.ours.faction, w.theirs.faction].includes(owner); }
// A passage takes long enough for a beaten side to rebuild.
export function renewFleetWars(state, except) { for (const [zone, w] of Object.entries(WARS)) if (zone !== except && state.flags?.militaryOperations?.[w.id]?.ended) keep(state, w.id, startMilitaryOperation(w.id)); }
export function warLine(state, zone, name) {
  const w = fleetWar(state, zone); if (!w) return ''; const count = s => `${s.capital} capital and ${s.escort} escort formations`;
  if (w.record.ended) return w.record.winner ? `${name(w.record.winner)} holds this orbit for now.` : 'Both sides are spent.';
  return `${name(w.ours.faction)}: ${count(w.ours)}. ${name(w.theirs.faction)}: ${count(w.theirs)}. ${w.record.objectives['the-line'] === w.ours.faction ? 'The line is ours.' : 'The line is theirs.'}`;
}

// Linked encounters project a registered operation. Only the operation receipt
// awards campaign pay, regardless of which ships fight in its local encounter.
export function linkedFleetAction(state, def) {
  const link = def.operation;
  const operation = link && militaryOperation(link.id);
  const point = operation?.objectives.find(p => p.id === link.objective);
  const battle = operation && state.flags?.militaryOperations?.[link.id];
  if (!battle || battle.ended || operation.orbit !== def.zone || point?.effect !== 'fleet-line' ||
      !operation.sides.some(side => side.faction === link.ours) || battle.objectives[link.objective] !== def.foe) return null;
  return battle;
}
export function keepLinkedFleet(state, def, checkpoint, event, lossSlot) {
  const battle = linkedFleetAction(state, def);
  if (!battle) return false;
  const { id, objective } = def.operation;
  const previous = battle.fleet?.[objective]?.units || {};
  const out = Object.fromEntries(Object.entries(previous).filter(([, unit]) => unit.out === true));
  const next = { ...battle, fleet: { ...battle.fleet, [objective]: { ...checkpoint, units: { ...checkpoint.units, ...out } } } };
  // A struck linked hull can later be boarded or destroyed. Its persisted slot has already paid the strategic loss.
  const duplicate = event?.kind === 'loss' && lossSlot && previous[lossSlot]?.out === true;
  const result = event && !duplicate ? advanceMilitaryOperation(id, next, { activeTheater: 'orbit', events: [event] }) : next;
  if (!result) return false;
  if (result.ended || result.objectives[objective] !== def.foe) {
    delete result.fleet[objective];
    if (!Object.keys(result.fleet).length) delete result.fleet;
  }
  keep(state, id, result);
  return true;
}
