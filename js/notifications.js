// Semantic presentation categories, independent of wording and gameplay state.
const PROMINENT = new Set(['mission-assigned', 'mission-completed', 'mission-failed', 'narrative', 'critical']);
export function notificationLane(priority, mobile) {
  return mobile && !PROMINENT.has(priority) ? 'feed' : 'center';
}
export function notificationDuration(text, mobile) {
  const ms = 3200 + 900 * (String(text).split('\n').length - 1);
  return mobile ? Math.min(4600, ms) : ms;
}
