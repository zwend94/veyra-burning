// Optional presentation history only. No chapter, reward or conversation state.
export const CINEMATIC_LIMITS = Object.freeze({ registry: 256, seen: 128, beats: 12 });
export const validCinematicId = id => typeof id === 'string' && id.length <= 80 &&
  /^[a-z][a-z0-9-]*(?:\.[a-z0-9][a-z0-9-]*){1,5}$/.test(id);

export function cleanCinematicSeen(raw) {
  const kept = new Set();
  if (Array.isArray(raw)) for (const id of raw.slice(0, CINEMATIC_LIMITS.seen * 4)) {
    if (validCinematicId(id)) kept.add(id);
    if (kept.size >= CINEMATIC_LIMITS.seen) break;
  }
  return [...kept];
}
export function cinematicSeen(flags, id) {
  return validCinematicId(id) && cleanCinematicSeen(flags?.cinematicSeen).includes(id);
}
export function markCinematicSeen(flags, id) {
  if (!flags || !validCinematicId(id)) return false;
  const seen = cleanCinematicSeen(flags.cinematicSeen);
  if (seen.includes(id)) return false;
  flags.cinematicSeen = [...seen, id].slice(-CINEMATIC_LIMITS.seen);
  return true;
}
