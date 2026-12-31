// Which contact the target button selects next. Pressing again walks down the list by score
// instead of swapping between the two best. The walk starts over after a pause, when the
// pilot looks somewhere else, or once everything in reach has had a turn.
export const CYCLE_HOLD = 3;   // seconds between presses that still count as one walk
const SAME_AIM = .975;         // cosine of about 13 degrees

export function createCycler() {
  let seen = new Set(), at = -Infinity, aim = { x: 0, y: 0, z: 0 };
  // found: [{ e, s }] in any order, dir: unit aim vector, now: seconds
  return (found, current, dir, now) => {
    if (Math.abs(now - at) > CYCLE_HOLD || dir.x * aim.x + dir.y * aim.y + dir.z * aim.z < SAME_AIM) seen = new Set();
    at = now; aim = { x: dir.x, y: dir.y, z: dir.z };
    if (current) seen.add(current);
    const ranked = [...found].sort((a, b) => b.s - a.s);
    let next = ranked.find(f => !seen.has(f.e));
    if (!next) { seen = new Set(current ? [current] : []); next = ranked.find(f => f.e !== current); }
    return next?.e || null;
  };
}
