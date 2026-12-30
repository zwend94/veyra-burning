// Playtesting funding hotfix. FUNDING_HOTFIX is the single switch: set it to false before release and both
// options vanish (Odessa's claim and the Zenith merchant's eligibility reset). Starting credits are separate.
// The save flag is the only record: a save without it is eligible, a claimed save carries it.
import { G } from './core.js';
import { earn } from './commerce.js';

export const FUNDING_HOTFIX = true;
export const FUNDING_AMOUNT = 1000000;
export const FUNDING_FLAG = 'playtestFunding';
export const FUNDING_GIVER = 'odessa';
export const FUNDING_RESET_SHOP = 's_zenith_provisions';

export const funded = () => G.flags[FUNDING_FLAG] === true;
export const claimOffered = id => FUNDING_HOTFIX && id === FUNDING_GIVER && !funded();
export const resetOffered = mid => FUNDING_HOTFIX && mid === FUNDING_RESET_SHOP;

// Adds the funding once per save. The flag, not the menu, is what prevents a second claim.
export function claim() {
  if (!claimOffered(FUNDING_GIVER)) return false;
  earn(FUNDING_AMOUNT, 'playtest');
  G.flags[FUNDING_FLAG] = true;
  G.api?.save?.();
  return true;
}

// Clears the flag so the save is eligible again.
export function resetEligibility() {
  if (!resetOffered(FUNDING_RESET_SHOP)) return false;
  delete G.flags[FUNDING_FLAG];
  G.api?.save?.();
  return true;
}
