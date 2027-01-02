// The long berth: a concourse, two crossings, three gates and a hangar, with a
// ship on each gate. There is no ground, only deck, so anything off it is a drop.
// Commonlock and Dovetail; any campaign that waits for a ship.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'long-berth', title: 'The Long Berth', bounds: [-30, -34, 34, 34], ground: false, assetBytes: 1_890_000,
  rows: [
    // The walk in from the southern gate, customs, and the first crossing.
    ['berth-junction', 0, 0], ...[9, 15, 21].map(z => ['berth-concourse', 0, z]), ['berth-gate', 0, 28, 2], ['berth-customs', 0, 18.5, 0, .3], ['drybed-awning', -2.6, 9.5, 1, .3], ['refuge-luggage', -3.4, 21.6, 1, .3],
    // North arm: nobody is due. The seats are taken anyway.
    ...[-9, -15, -21].map(z => ['berth-concourse', 0, z]), ['berth-gate', 0, -28], ['refuge-luggage', -3.6, -19.4, 1, .3],
    // West arm and the hangar, one pad taken and one that is always about to be.
    ['berth-concourse', -9, 0, 1], ['berth-hangar', -20, 0, 3], ['yard-tug', -20, -6, 1, .3], ['refuge-luggage', -16, 9, 0, .3],
    // East arm, the second crossing and its three gates.
    ['berth-concourse', 9, 0, 1], ['berth-junction', 18, 0], ['berth-gate', 18, -10], ['berth-gate', 28, 0, 3], ['berth-gate', 18, 10, 2],
    // What is moored.
    ['convoy-state-liner', 2, 40.4, 1, -1.8], ['convoy-pilgrim-boat', 18, -17.4, 1, -.2], ['convoy-mercy-ship', 39.8, -6, 0, -2.4], ['convoy-dust-freighter', 22, 18, 1, -1.2],
    // The rest of the station.
    ['berth-tanks', -24, 24, 0, -6], ['berth-array', -20, -25], ['berth-spire', 11, -36, 0, -11], ...[0, 1, 2, 3].map(turn => ['berth-ring', -84, -96, turn, -12]), ['berth-array', -84, -96, 1, -4],
  ],
  spots: { arrive: [0, .3, 30], customs: [0, .3, 18.5], crossing: [2, .3, 2.5], window: [4.4, .3, -15], north: [0, .3, -27], hangar: [-19, .3, 4.5], boats: [18, .3, -11], mercy: [29, .3, 0], freighter: [18, .3, 11] },
});
export const loadWorld = environmentWorld(environment);
