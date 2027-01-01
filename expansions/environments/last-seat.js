// The quarry above the wards, with the chair where one person took the noise.
// The Last Named Seat, and later tombs and severe academies.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'last-seat', title: 'The quarry seat', bounds: [-30, -40, 30, 46], assetBytes: 870_000,
  rows: [
    ['seat-gate', 0, 30], ['seat-brazier', -3.9, 36], ['seat-brazier', 3.9, 36], ...[24, 18, 12].map(z => ['seat-crypt-bay', 0, z]),
    ...[-15.3, 15.3].map(x => ['seat-quarry-wall', x, 28.7]),
    ['seat-stair', 0, -11], ...[-12, 0, 12].map(x => ['seat-ledge', x, -19]), ['seat-chair', 0, -19.5, 0, 4], ['seat-brazier', -4.5, -19, 0, 4], ['seat-brazier', 4.5, -19, 0, 4],
    ...[-12, 0, 12].map(x => ['seat-quarry-wall', x, -27.4]), ...[-8.5, 3.5, 15.5].flatMap(z => [['seat-quarry-wall', -20.6, z, 1], ['seat-quarry-wall', 20.6, z, 3]]), ['seat-quarry-wall', -22.8, -20.6, 1], ['seat-quarry-wall', 22.8, -20.6, 3],
    ['seat-ward-horn', -13, -2], ['seat-ward-horn', 13, -2, 2],
  ],
  spots: { arrive: [0, 0, 42], gate: [0, .05, 30], passage: [0, .2, 18], court: [0, 0, 2], chair: [0, 4, -16.6], horn: [-10, 0, -2] },
});
export const loadWorld = environmentWorld(environment);
