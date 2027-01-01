// The command hall at the edge of the High Loom: a threaded map under a cloth roof,
// a mending street outside, the lamp that says all well. Border and patience stories.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'loom-command', title: 'Command hall of the High Loom', bounds: [-32, -40, 32, 42], assetBytes: 840_000,
  rows: [
    ['loom-command', 0, -24], ...[-11, -5, 1].map(z => ['loom-hall', 0, z]), ['loom-signal-tower', -16, -24], ['loom-signal-tower', 26, 12, 1],
    ...[-26, -20, -14].map(x => ['loom-row-house', x, 6]), ...[14, 20, 26].map(x => ['loom-row-house', x, -4]),
    ...[-26, -22, -18].map(x => ['loom-mending-wall', x, 28]), ['loom-border-cutter', 20, -24, 0],
    // Cloth bridges between cliffs, out of reach, over the far gap.
    ...[-5, 5].map(x => ['loom-cloth-bridge', x - 27, -46, 1, 9]), ...[-5, 5].map(x => ['loom-cloth-bridge', x + 27, -50, 1, 13]),
  ],
  spots: { arrive: [0, 0, 36], hall: [0, .12, -5], admiral: [0, .15, -21], desk: [-2.4, .15, -24], street: [-20, 0, 13], wall: [-22, 0, 25] },
});
export const loadWorld = environmentWorld(environment);
