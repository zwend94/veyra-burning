// How the capital fleet fits the expansion roadmap (docs/GALACTIC_EXPANSIONS.md). Authoring metadata
// only: nothing here activates a world, and region labels are never shown in play.
import { CAPITAL_HULLS, STRATEGIC_CARRIER_ID } from './capital-catalog.js';
import { ATTACK_CAPITAL_DEFS } from './attack-capital-definitions.js';
import { ATTACK_CORVETTE_DEFS } from './attack-corvette-definitions.js';

// The roadmap's ten planning regions, as the world catalogue spells them.
export const FLEET_REGIONS = Object.freeze(['deep-core', 'core-worlds', 'colonies', 'inner-rim', 'mid-rim', 'outer-rim', 'wild-space', 'unknown-regions', 'ascendancy', 'extragalactic']);

// hull: [skip range in chart units, energy per unit, units per simulated minute, regions its role serves]
const ROWS = {
  sentinel: [14, 2, 7, 'mid-rim outer-rim'], wayfarer: [20, 2, 6, 'core-worlds mid-rim'], bastion: [14, 2, 4, 'colonies outer-rim'],
  resolute: [22, 3, 5, 'inner-rim mid-rim'], pathfinder: [34, 3, 5, 'wild-space unknown-regions'], aegis: [22, 3, 6, 'inner-rim outer-rim'],
  horizon: [30, 4, 5, 'core-worlds ascendancy'], ascendant: [34, 5, 4, 'mid-rim ascendancy'], imperium: [28, 5, 3, 'deep-core colonies'],
  sanctuary: [44, 6, 3, 'wild-space unknown-regions'], ark: [36, 5, 3, 'colonies inner-rim'], citadel: [40, 6, 3, 'core-worlds inner-rim'],
  colossus: [38, 8, 2, 'deep-core colonies'], dominion: [60, 8, 3, 'unknown-regions ascendancy extragalactic'], eternity: [60, 7, 3, 'core-worlds extragalactic'],
};
// Logistical profile, keyed by the actual strategic carrier catalogue identity.
export const STRATEGIC_CARRIER_ROUTE = Object.freeze([72, 10, 2, 'core-worlds colonies wild-space unknown-regions']);
if (Object.hasOwn(CAPITAL_HULLS, STRATEGIC_CARRIER_ID)) ROWS[STRATEGIC_CARRIER_ID] = STRATEGIC_CARRIER_ROUTE;
for(const [id,d] of Object.entries(ATTACK_CORVETTE_DEFS)) ROWS[id]=d.skip;
for(const [id,d] of Object.entries(ATTACK_CAPITAL_DEFS)) ROWS[id]=d.skip;
export const CAPITAL_REGIONS = Object.freeze(Object.fromEntries(Object.entries(ROWS).map(([id, r]) => [id, Object.freeze(r[3].split(' '))])));
// Hull manifests in the shape createSkipDrive() takes; the class lets a corridor limit who may use it.
export const capitalSkipHulls = () => Object.entries(ROWS).map(([id, [range, energyPerUnit, unitsPerMinute]]) =>
  ({ id, class: CAPITAL_HULLS[id].tier, range, energyPerUnit, unitsPerMinute }));
