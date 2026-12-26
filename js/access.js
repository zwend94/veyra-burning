// Pure faction/story access shared by facilities and future fleet offers.
const own = (o, id) => o && Object.hasOwn(o, id) ? o[id] : undefined;
const allowed = () => ({ ok: true, why: '' });
const denied = why => ({ ok: false, why });
// Pure access decision over existing reputation, membership, and story state.
// A facility with no rule stays available to independent pilots.
export function facilityAccess(rule, state = {}) {
  if (!rule) return allowed();
  if (typeof rule !== 'object' || Array.isArray(rule)) return denied('Facility access unavailable.');
  if (rule.minStory != null && (!Number.isInteger(rule.minStory) || rule.minStory < 0 || (state.story || 0) < rule.minStory)) {
    return denied('Further story progress is required.');
  }
  if (rule.minRank != null || rule.minStanding != null) {
    if (typeof rule.faction !== 'string' || !rule.faction) return denied('Facility access unavailable.');
    const rank = own(state.flags?.fac?.in, rule.faction), standing = own(state.rpg?.standing, rule.faction);
    const haveRank = Number.isInteger(rank) ? Math.max(0, Math.min(rank, 4)) : 0;
    const haveStanding = Number.isFinite(standing) ? standing : 0;
    if (rule.minRank != null && (!Number.isInteger(rule.minRank) || rule.minRank < 0 || rule.minRank > 4 || haveRank < rule.minRank)) {
      return denied(`Requires ${rule.faction} rank ${rule.minRank}.`);
    }
    if (rule.minStanding != null && (!Number.isFinite(rule.minStanding) || rule.minStanding < -100 || rule.minStanding > 100 || haveStanding < rule.minStanding)) {
      return denied(`Requires ${rule.faction} standing ${rule.minStanding}.`);
    }
  }
  return allowed();
}
