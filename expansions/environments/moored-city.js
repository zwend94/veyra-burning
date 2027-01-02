// Once in ten years the travellers lash their ships together and call it a city.
// This is its square: a carrier's deck with a market on it and everyone's ships
// around. Dovetail and Wrack; The Passengers of Dovetail. No ground, only deck.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'moored-city', title: 'The Moored City', bounds: [-12, -32, 12, 32], ground: false, assetBytes: 1_950_000,
  rows: [
    // The square. The painted lane is kept clear out of habit.
    ['convoy-deck-carrier', 0, 0], ...[[-4, 17], [-4, 10.4], [-4, 3.8], [-4, -9]].map(([x, z]) => ['drybed-awning', x, z, 1, 8]), ['drybed-awning', 3, 17, 3, 8], ['drybed-awning', 3, -6, 3, 8],
    ['refuge-cot-row', 3.6, -13, 1, 8], ['refuge-cot-row', 3.6, -19, 1, 8], ['refuge-luggage', -4.4, -15, 1, 8], ['refuge-luggage', 2.6, 22, 0, 8], ['lesson-chimes', -2.4, -24, 0, 8],
    // Alongside, near enough to talk across.
    ['convoy-pilgrim-boat', 13.6, 6, 0, 3.6], ['convoy-dust-freighter', -18, -4, 0, 3.4], ['convoy-pilgrim-boat', 13.4, -20, 2, 4.2], ['convoy-pilgrim-boat', -14, 26, 2, 4],
    // The next streets along.
    ['convoy-mercy-ship', -38, 8, 0, 2], ['convoy-state-liner', 34, 2, 2, 1], ['convoy-seed-glider', 16, -44, 1, 6], ['convoy-border-frigate', -24, -58, 1, 3],
    ['convoy-house-cruiser', 64, -44, 2, 6], ['convoy-sealed-barge', -56, -22, 1, 0], ['convoy-deck-carrier', -76, 46, 1, -2], ['convoy-dust-freighter', 58, 30, 3, 5], ['convoy-pilgrim-boat', 22, 50, 1, 4],
  ],
  spots: { arrive: [-.6, 8, 24], lane: [-.6, 8, 0], stall: [-.6, 8, 17], beds: [1.2, 8, -16], chimes: [-2.4, 8, -22.6], island: [4.2, 8, 12], bow: [0, 8, -26] },
});
export const loadWorld = environmentWorld(environment);
