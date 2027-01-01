// A breaking yard at shift change: the slip, hulls people live in, a foundry with
// its mouth open. Tamsel Yards, Anvil Deep, Ironmould; any story with a lost hull.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'ship-yard', title: 'The yard at shift change', bounds: [-40, -38, 40, 42], assetBytes: 880_000,
  rows: [
    // The slip, with a hull half taken and a gantry over it.
    ...[-24, -12, 0].map(z => ['yard-hull-section', 0, z]), ['yard-gantry', 0, -8], ['yard-crane', -20, -22], ['yard-foundry', 24, -22], ['yard-tug', -24, 4, 1],
    ['yard-heap', 17, 2], ['yard-heap', -14, 20, 1],
    // Worker row faces the slip.
    ...[18, 24, 30].map(x => ['yard-row', x, 24, 2]), ...[-34, -28, -22].map(x => ['yard-row', x, 30, 2]),
  ],
  spots: { arrive: [0, 0, 38], slip: [0, 0, 12], keel: [0, .2, -12], foundry: [24, 0, -12], pile: [17, 0, 8], door: [22.8, .15, 19.2] },
});
export const loadWorld = environmentWorld(environment);
