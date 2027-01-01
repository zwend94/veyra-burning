// A camp that arrived before the disaster did. The Kindest Fleet, the Waiting
// Fields, and the refugee chapters of later campaigns.
import { environmentWorld } from '../place.js';

const cabins = [-26, -16, -6, 4].flatMap(x => [-20, -8, 4].map(z => ['refuge-row-house', x, z]));
export const environment = Object.freeze({
  id: 'tidy-camp', title: 'Tidy camp', bounds: [-40, -36, 44, 40], assetBytes: 980_000,
  rows: [
    ...cabins, ['refuge-intake-arch', -4, 24], ['refuge-luggage', -9.5, 27.5], ['refuge-luggage', 2.5, 28.2, 1], ['refuge-luggage', 15, 14.5, 2],
    ['refuge-kitchen', 16, 2], ['refuge-kitchen', 16, -9], ['refuge-water-stand', 15, -20], ['refuge-water-stand', -33.5, -2, 1],
    ['refuge-cot-row', -24, 13], ['refuge-cot-row', -17.8, 13], ['refuge-cot-row', -11.6, 13],
    ['refuge-transport', 34, 4, 2],
  ],
  spots: { arrive: [-4, 0, 34], lanes: [-5.6, 0, 26.5], clerk: [-7.9, 0, 22], ramp: [24, 0, 9.25], kitchen: [16, 0, 1.2], water: [15, 0, -17.6], cabin: [-5.4, 0, 9.5], cots: [-17.8, 0, 15.6] },
});
export const loadWorld = environmentWorld(environment);
