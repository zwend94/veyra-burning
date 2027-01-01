// A school that teaches in the open again. An Unlicensed Lesson, The Last Lamps,
// and later academies and scholarly settlements.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'open-school', title: 'Open school', bounds: [-36, -46, 36, 40], assetBytes: 1_230_000,
  rows: [
    // Practice ring, left open to the south and the hall: two quarters face two.
    ['lesson-ring', 2, 1.5], ['lesson-ring', 2, -1.5, 1], ['lesson-ring', -2, -1.5, 2], ['lesson-ring', -2, 1.5, 3],
    ['lesson-chimes', 0, 0],
    ...[-22, -30, -38].map(z => ['lesson-hall', 0, z]), ['lesson-archive-stack', -2.3, -37, 1, .25], ['lesson-archive-stack', 2.3, -37, 1, .25],
    ...[-26, -22, -18, -14].map(z => ['lesson-cloister', -20, z, 1]), ...[-26, -22, -18, -14].map(z => ['lesson-cloister', 20, z, 3]),
    ['lesson-rain-tree', -24, 10], ['lesson-rain-tree', 25, 2], ['lesson-causeway', 0, 24], ['lesson-causeway', 0, 32],
  ],
  spots: { arrive: [0, 1, 34], ring: [0, 0, 4], chimes: [0, 0, 2], hall: [0, .25, -20], archive: [0, .25, -37], cloister: [-19.6, .3, -20], tree: [-20, 0, 10] },
});
export const loadWorld = environmentWorld(environment);
