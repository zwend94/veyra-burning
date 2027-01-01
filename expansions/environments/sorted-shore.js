// What was made of our things: doors by height, lamps by brightness, a hall where
// someone is still deciding. Sedge Current, the Tidied Place, Slack Water.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'sorted-shore', title: 'The sorted shore', bounds: [-34, -40, 34, 42], assetBytes: 960_000,
  rows: [
    ...[8, 13, 18, 23].flatMap(z => [-16, -26].map(x => ['lull-sorted-doors', x, z])), ...[8, 15, 22].flatMap(z => [14, 23].map(x => ['lull-sorted-lamps', x, z])),
    ['lull-iris', 0, 2], ...[-8, -16, -24].map(z => ['lull-sorting-hall', 0, z]), ['lull-pool', 0, -34],
    ['lull-reed-tower', -18, -18], ['lull-reed-tower', 20, -28, 1], ['lull-reed-tower', 27, -10, 2], ['lull-reed-tower', -58, -70, 3], ['lull-reed-tower', 50, -84], ['lull-vessel', 16, -10, 2],
  ],
  spots: { arrive: [0, 0, 36], doors: [-10, 0, 15], lamps: [9, 0, 15], iris: [0, 0, 5], hall: [0, 0, -16], pool: [0, 0, -29.4] },
});
export const loadWorld = environmentWorld(environment);
