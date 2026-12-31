// Ordinary campaign tutorial grant. The preference is global; the eligibility
// and exact paid amount belong to the existing Format-2 campaign flags.
export const DEFAULT_STARTING_CREDITS = 10_000_000;
// Reserve ample headroom for ordinary earned credits in JS's exact integer range.
export const MAX_STARTING_CREDITS = Math.floor(Number.MAX_SAFE_INTEGER / 2);
export const STARTING_CREDITS_FLAG = 'startingCreditsGrant';
export function parseStartingCredits(value) {
  if (typeof value === 'string') {
    if (!/^\d+$/.test(value.trim())) return null;
    value = Number(value);
  }
  return Number.isSafeInteger(value) && value >= 0 && value <= MAX_STARTING_CREDITS ? value : null;
}
export const startingCreditsPreference = value => parseStartingCredits(value) ?? DEFAULT_STARTING_CREDITS;

export function prepareStartingCredits(flags, freshOrdinary) {
  if (freshOrdinary && flags && flags.playtestMode !== 'fleet') flags[STARTING_CREDITS_FLAG] = { pending: true };
}

// Preserve only an explicitly eligible fresh run. Legacy saves, malformed
// optional state, and already-completed tutorials can never create eligibility.
export function cleanStartingCredits(flags, story) {
  if (!flags || !Object.hasOwn(flags, STARTING_CREDITS_FLAG)) return;
  const row = flags[STARTING_CREDITS_FLAG];
  if (flags.playtestMode === 'fleet') delete flags[STARTING_CREDITS_FLAG];
  else if (row?.pending === true && row.amount === undefined && story === 0) flags[STARTING_CREDITS_FLAG] = { pending: true };
  else if (row?.pending !== true && typeof row?.amount === 'number' && parseStartingCredits(row.amount) !== null) flags[STARTING_CREDITS_FLAG] = { amount: row.amount };
  else delete flags[STARTING_CREDITS_FLAG];
}

// Called only at the authoritative chapter 0→1 completion. The normal chapter
// reward is separate. Mark zero as paid as well; no merchant reset touches it.
export function awardStartingCredits(state, previousStory, earn) {
  const flags = state?.flags, row = flags?.[STARTING_CREDITS_FLAG];
  if (previousStory !== 0 || state.story !== 1 || flags?.playtestMode === 'fleet' || row?.pending !== true || row.amount !== undefined) return null;
  const amount = startingCreditsPreference(state.startingCredits);
  // Existing commerce uses exact numeric credits. Reject an impossible balance
  // rather than marking a corrupted transaction as paid.
  if (!Number.isFinite(state.credits) || Math.abs(state.credits + amount) > Number.MAX_SAFE_INTEGER) return null;
  if (amount > 0 && earn(amount, 'starting-credits') !== amount) return null;
  flags[STARTING_CREDITS_FLAG] = { amount };
  return amount;
}
