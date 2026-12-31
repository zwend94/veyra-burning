// A dedicated fleet test campaign uses its own save bank. The budget enters
// the economy only as a new test checkpoint, never as a repeatable reward.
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
