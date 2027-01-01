// A walled town on the sea floor: gate, market, cistern, post house. Ravenn Reach
// and Glass Expanse North; any frontier stop with a letter waiting.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'salt-town', title: 'Salt town', bounds: [-34, -34, 34, 42], assetBytes: 710_000,
  rows: [
    ['drybed-town-gate', 0, 30], ...[-25, -15, -5, 5].flatMap((x, i) => i < 2 ? [['drybed-town-wall', x + 5, 30], ['drybed-town-wall', -x - 5, 30]] : []),
    ['drybed-cistern', 0, 2], ['drybed-post-house', 0, -20], ['drybed-dew-mast', -12, -20], ['drybed-dew-mast', 13, -17, 1], ['drybed-dew-mast', 24, 16, 2],
    ...[-9, 3].map(z => ['drybed-hull-house', -17, z, 1]), ...[-6, 7].map(z => ['drybed-hull-house', 17, z, 3]), ['drybed-hull-house', -18, 19, 2],
    ['drybed-awning', -7.5, 14, 1], ['drybed-awning', 7.5, 15, 3], ['drybed-awning', -8.2, -10], ['drybed-land-sled', 11, 24, 1],
  ],
  spots: { arrive: [0, 0, 38], gate: [0, 0, 30], market: [-4.4, 0, 14], cistern: [0, 0, 8.2], post: [0, .22, -16.2], house: [-12.4, 0, 3], sled: [11, 0, 21] },
});
export const loadWorld = environmentWorld(environment);
