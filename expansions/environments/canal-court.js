// A court that arrives by boat: palace fronts on one bank, gardens on the other,
// a bridge between. Ilmere, Farren Sound, Pale Orchard; any envoy's errand.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'canal-court', title: 'Canal court', bounds: [-34, -8, 34, 50], assetBytes: 1_030_000,
  rows: [
    // Far bank. The canal runs along X from z = -2.5 to 6.4; a world brings the water.
    ...[-25, -15, -5, 5, 15, 25].map(x => ['lagoon-palace-front', x, -13]), ...[-20, -12, 12, 20].map(x => ['lagoon-quay', x, -4.9]),
    ['lagoon-bridge', 0, 1.9], ...[-20, -11, 11, 20].map(x => ['lagoon-quay', x, 8.8, 2]), ['lagoon-water-stair', -31, 2, 1],
    // Near bank: knot gardens up to the pavilion.
    ...[-12, 12].flatMap(x => [18, 28].map(z => ['lagoon-parterre', x, z])), ['lagoon-pavilion', 0, 27], ['lagoon-envoy-yacht', 24, 37, 1],
  ],
  spots: { arrive: [0, 0, 46], pavilion: [0, .6, 27], garden: [-5, 0, 18], crown: [0, 2.3, 1.9], mooring: [12, 1.2, -3.6], yacht: [20, 0, 31] },
});
export const loadWorld = environmentWorld(environment);
