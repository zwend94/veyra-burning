// The house by its front door: the drive, the long room behind one wing, a table
// laid for somebody absent. Lack's Table, the winter estate, any house of favours.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'great-house', title: 'The house of polite rooms', bounds: [-34, -42, 34, 40], assetBytes: 1_270_000,
  rows: [
    // The garden front.
    ['gallery-portico', 0, -2], ...[-25.2, -13.1, 13.1, 25.2].map(x => ['gallery-house-front', x, -2]), ...[-9, 9].flatMap(x => [10, 22].map(z => ['gallery-standard', x, z])),
    ...[-18, 18].map(x => ['lagoon-parterre', x, 15]), ['gallery-court-cutter', 22, 31, 1],
    // The long room and the dining end, one storey behind the front.
    ...[-12, -18, -24].map(z => ['gallery-long-room', 0, z]), ['gallery-dais', 0, -33], ['gallery-table', 16, -24, 1],
  ],
  spots: { arrive: [0, 0, 34], doors: [0, 0, 6], step: [0, 1.4, 1], room: [0, .2, -18], audience: [0, 0, -28.2], table: [12, 0, -24], mooring: [14, 0, 26] },
});
export const loadWorld = environmentWorld(environment);
