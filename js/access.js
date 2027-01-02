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

// World Access changes only optional narrative prerequisites for registered,
// audited entry points. Facility rank/standing, actual content availability,
// ownership and technical safety remain the caller's independent guards.
export const WORLD_ACCESS_MODES = Object.freeze([
  Object.freeze({id:'open-world',label:'Open World'}),
  Object.freeze({id:'campaign-progression',label:'Campaign Progression'}),
  Object.freeze({id:'developer-override',label:'Developer Override'}),
]);
export const DEFAULT_WORLD_ACCESS_MODE = 'open-world';
export const SPINDLE_ACCESS_KEY = 'feature:spindle-transit';
// Access metadata only, not a duplicated location/mission registry. Add an
// entry when its existing action is actually wired to worldAccessDecision.
export const WORLD_ACCESS_TARGETS = Object.freeze([
  Object.freeze({key:SPINDLE_ACCESS_KEY,kind:'feature',label:'Spindle passenger cabin'}),
]);
const worldModes = new Set(WORLD_ACCESS_MODES.map(row=>row.id));
const worldTargets = new Map(WORLD_ACCESS_TARGETS.map(row=>[row.key,row]));
const overrideValues = new Set(['locked','unlocked']);

// Settings preference only, entirely independent of campaign/save state.
// Unknown or stale targets cannot create new content or unlock a runtime.
export function worldAccessPreference(value) {
  const mode = own(value,'mode');
  const stored = own(value,'overrides');
  const overrides = {};
  if (stored && typeof stored==='object' && !Array.isArray(stored)) {
    for(const {key} of WORLD_ACCESS_TARGETS) {
      const selected=own(stored,key);
      if(overrideValues.has(selected)) overrides[key]=selected;
    }
  }
  return {mode:worldModes.has(mode)?mode:DEFAULT_WORLD_ACCESS_MODE,overrides};
}

export function setWorldAccessMode(value,mode) {
  const config=worldAccessPreference(value);
  if(worldModes.has(mode)) config.mode=mode;
  return config;
}

// Clear (null) returns the target to the developer mode's open default.
// Store choices across mode switches, but only Developer Override applies them.
export function setWorldAccessOverride(value,key,choice) {
  const config=worldAccessPreference(value);
  if(!worldTargets.has(key)) return config;
  if(choice===null) delete config.overrides[key];
  else if(overrideValues.has(choice)) config.overrides[key]=choice;
  return config;
}

export function worldAccessDecision(value,key,gate={}) {
  const target=worldTargets.get(key);
  if(!gate||typeof gate!=='object') return denied('Access conditions unavailable.');
  if(!target) return denied('Access target unavailable.');
  // An override can never bypass actual caller-supplied technical eligibility.
  // Explicit true is required: omitted/unknown checks fail closed.
  if(gate.technical!==true) return denied(gate.technicalWhy||'This action is not currently safe or available.');
  // Only existing safe egress/recovery callers may set continuation; never new
  // entry, replay, reward or a skipped chapter. Prevent mode changes stranding
  // a player already inside a valid location.
  if(gate.continuation===true) return allowed();
  const config=worldAccessPreference(value);
  if(config.mode==='campaign-progression' && gate.progression!==true)
    return denied(gate.progressionWhy||'Further campaign progress is required.');
  if(config.mode==='developer-override' && config.overrides[key]==='locked')
    return denied(target.label+' is locked in World Access.');
  return allowed();
}
