// A hollow where the forest listens: stilt huts, seven stones, a wall nobody
// built twice. Longwick, Broken Moor, Olt Fen; speak quietly here.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'longwick-hollow', title: 'Longwick hollow', bounds: [-32, -36, 32, 40], assetBytes: 1_130_000,
  rows: [
    ['rootfold-root-arch', 0, 26], ['rootfold-ring-stones', 0, 2],
    ['rootfold-loom-tree', -13, 9], ['rootfold-loom-tree', 15, -6, 1], ['rootfold-loom-tree', -5, -25, 2], ['rootfold-loom-tree', 20, 20, 3],
    ['rootfold-stilt-hut', -14, -9, 1], ['rootfold-stilt-hut', 9, -20], ['rootfold-stilt-hut', -18, -24, 1],
    ['rootfold-ruin-wall', -11, 24], ['rootfold-ruin-wall', 11, 25, 2], ['rootfold-ruin-wall', 23, 4, 3], ['rootfold-ruin-wall', -24, 2, 1], ['rootfold-fibre-bridge', 25, -20],
    // Pods mark the way that is safe.
    ...[[-3, 20], [3.2, 15], [-3.4, 11], [6.8, 6], [-7, -3], [3, -10], [-8, -15], [14, -14]].map(([x, z], i) => ['rootfold-pod-plant', x, z, i % 4]),
  ],
  spots: { arrive: [0, 0, 35], arch: [0, 0, 26], bowl: [0, 0, 4.2], hut: [-8.3, 0, -9], tree: [12, 0, -4], bridge: [25, .5, -20] },
});
export const loadWorld = environmentWorld(environment);
