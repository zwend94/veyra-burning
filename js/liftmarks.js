// Which lift doors get a HUD waypoint: those in the district the player stands in, and only in districts below street level,
// where the lifts are the way between places. Halden Terrace, where a new game starts, holds the street-level top of the
// Stillwater freight lift and shows no lift waypoint. Pure logic, checked by tests/liftmarks.mjs.
export const liftDistrict = pl => !!pl && pl.zone === 'city' && pl.y < 0;
export const liftMarks = (handles, here, placeAt) => liftDistrict(here) ? handles.filter(h => h.lift != null && placeAt(h.pos) === here) : [];
