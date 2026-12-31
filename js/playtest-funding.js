// A dedicated fleet test campaign uses its own save bank. The budget enters
// the isolated test economy only as a new checkpoint, separately from ordinary-save vendor funding.
const PLAYTEST = 'fleet';
const PREFIX = 'playtest-fleet:';
export const FLEET_TEST_CREDITS = 10000000;
export const fleetPlaytest = search => new URLSearchParams(search).get('playtest') === PLAYTEST;

export function playtestStorage(storage, enabled) {
  if (!enabled) return storage;
  return {
    getItem: key => storage.getItem(PREFIX + key),
    setItem: (key, value) => storage.setItem(PREFIX + key, value),
  };
}
export const acceptsPlaytestSave = (save, enabled) => (save?.flags?.playtestMode === PLAYTEST) === enabled;

export function fleetPlaytestStart() {
  return {
    v: 2, story: 8, step: 0, credits: FLEET_TEST_CREDITS, ship: 'kestrel', owned: ['kestrel'],
    last: 'cinder', lastZone: 'space',
    flags: { playtestMode: PLAYTEST, orbit: 1, flown: 1, won: 1, kharuun: { step: 5, choice: 'cut' } },
  };
}

// Owner-approved ordinary-save playtest funding. Each grant has an independent
// persisted eligibility flag; the Arrival Provisions steward can reset them only
// by a deliberate player action. The isolated fleet bank needs no vendor faucet.
import { G } from './core.js';
import { earn } from './commerce.js';
export const FUNDING_HOTFIX = true;
export const FUNDING_AMOUNT = 1000000;
export const FUNDING_FLAG = 'playtestFunding';
export const FUNDING_GIVER = 'odessa';
export const FLEET_FUNDING_FLAG = 'playtestFleetFunding';
export const FLEET_FUNDING_GIVER = 'marsh';
export const FUNDING_RESET_SHOP = 's_zenith_provisions';
const grants = Object.freeze({
  [FUNDING_GIVER]: Object.freeze({ amount: FUNDING_AMOUNT, flag: FUNDING_FLAG }),
  [FLEET_FUNDING_GIVER]: Object.freeze({ amount: FLEET_TEST_CREDITS, flag: FLEET_FUNDING_FLAG }),
});
const grant = id => Object.hasOwn(grants, id) ? grants[id] : null;
const ordinary = () => !!G.flags && G.flags.playtestMode !== PLAYTEST;
export const fundingAmount = id => grant(id)?.amount ?? 0;
export const funded = (id = FUNDING_GIVER) => !!grant(id) && G.flags?.[grant(id).flag] === true;
export const claimOffered = id => FUNDING_HOTFIX && ordinary() && !!grant(id) && !funded(id);
export const resetOffered = mid => FUNDING_HOTFIX && ordinary() && mid === FUNDING_RESET_SHOP;

export function claim(id = FUNDING_GIVER, origin = G.flags) {
  if (G.flags !== origin || !claimOffered(id)) return false;
  const row = grant(id);
  earn(row.amount, 'playtest');
  G.flags[row.flag] = true;
  G.api?.save?.();
  return true;
}
export function resetEligibility(id = FUNDING_GIVER, origin = G.flags, mid = FUNDING_RESET_SHOP) {
  if (G.flags !== origin || !resetOffered(mid) || !grant(id)) return false;
  delete G.flags[grant(id).flag];
  G.api?.save?.();
  return true;
}
