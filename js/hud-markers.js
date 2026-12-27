// Per-frame identity dedupe, never spatial: two nearby actors remain distinct,
// and location objectives/waypoints are not merged into an enemy indicator.
export function claimEntityMarker(seen, entity, zone) {
  if (!entity) return true;
  if (!entity.alive || entity.removed || entity.zone !== zone || seen.has(entity)) return false;
  seen.add(entity);
  return true;
}
