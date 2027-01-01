// One flight of the Stair, the street it climbs to, and the round chamber at its
// foot. Verrin Stair, Commonlock and Gild; any campaign with a vote in it.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'vertical-capital', title: 'Foot of the Stair', bounds: [-36, -42, 36, 48], assetBytes: 1_950_000,
  rows: [
    // The road: shops below, street above, one flight between.
    ...[-22.7, -10.7, 10.7, 22.7].map(x => ['stair-terrace', x, -10]), ['stair-grand-steps', 0, -8], ...[-24, -12, 0, 12, 24].map(x => ['stair-terrace', x, -18, 2]),
    // Two towers and the bridge between them.
    ...[-14.2, 14.2].flatMap(x => [['stair-tower-base', x, -32], ['stair-tower-shaft', x, -32, 0, 12], ['stair-tower-crown', x, -32, 0, 36]]), ['stair-skybridge', 0, -32, 1, 25],
    // The chamber: benches in the round, the speaker lower than everyone.
    ['stair-rotunda', 0, 22], ...[0, 1, 2, 3].map(turn => ['stair-benches', 0, 22, turn, .16]), ['stair-rostrum', 0, 22, 0, .16],
    ['stair-far-spire', -64, -92], ['stair-far-spire', 52, -104, 1], ['stair-far-spire', -8, -128, 2],
  ],
  spots: { arrive: [0, 0, 43], aisle: [0, .16, 33], speaker: [0, .46, 22], shop: [-10.7, 0, -5], foot: [0, 0, 0], street: [0, 6, -18], lookout: [10.7, 6, -9] },
});
export const loadWorld = environmentWorld(environment);
