// A pilot school on a borrowed field. Lantern Section, and any later base,
// command centre or labour-crew installation.
import { environmentWorld } from '../place.js';

export const environment = Object.freeze({
  id: 'night-watch-base', title: 'Night watch base', bounds: [-40, -40, 40, 40], assetBytes: 1_100_000,
  rows: [
    // Hangar: briefing bay at the back, the tender under the hoist.
    ...[-12, -4, 4, 12].map(z => ['watch-hangar-bay', -20, z]),
    ['watch-duty-wall', -20, -15.4, 0, .12], ['watch-command-table', -20, -11, 0, .12], ['watch-tender', -20, 7, 2, .12],
    // Apron with blast walls, and a second tender waiting for a crew.
    ['watch-revetment', 8, -3], ['watch-revetment', 20, -3], ['watch-revetment', 27.5, 6, 1], ['watch-tender', 15, 9, 2],
    ['watch-control-tower', 12, -24], ['watch-blast-gate', 0, 32], ['watch-revetment', -11.5, 32], ['watch-revetment', 11.5, 32], ['watch-revetment', 23.5, 32], ['watch-revetment', -23.5, 32],
  ],
  spots: { arrive: [0, 0, 37], gate: [0, 0, 27], briefing: [-20, .12, -8.2], roster: [-21.6, .12, -14.1], tender: [-26, .12, 0], tower: [14, 0, -17], apron: [7, 0, 9] },
});
export const loadWorld = environmentWorld(environment);
