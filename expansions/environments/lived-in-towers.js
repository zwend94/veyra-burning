// Three towers that lean on each other: shops in the street, four kinds of work and
// a great many homes above it, a square hung between two of them, bridges, and a
// garden on every roof. Verrin Stair, Gild, Commonlock, Cadence; any city that has
// run out of ground. Every room has its people's places (`people` in the world).
import { environmentWorld } from '../place.js';

const room = id => 'roost-' + id, FLOOR = .3;
// A tower at x, z: the street level, then each level's wall and four corner rooms
// (south-east, then round against the clock), balconies where nothing is joined.
function tower(x, z, wall, levels, joined = []) {
  const rows = [['roost-base', x, z], ['roost-roof', x, z, 0, levels.length * 4]];
  levels.forEach((rooms, k) => {
    if (k) rows.push(['roost-level', x, z, 0, k * 4], [`roost-skin-${wall}`, x, z, 0, k * 4 + FLOOR]);
    rooms.forEach((id, turn) => rows.push([room(id), x, z, turn, k * 4 + FLOOR]));
    if (k) for (let turn = 0; turn < 4; turn++) if (!joined.includes(`${k}:${turn}`)) rows.push(['roost-balcony', x, z, turn, k * 4]);
  });
  return rows;
}
export const environment = Object.freeze({
  id: 'lived-in-towers', title: 'The Lived-in Towers', bounds: [-26, -26, 26, 26], top: 18, assetBytes: 2_760_000,
  rows: [
    ...tower(-14, -14, 'city', [['market', 'canteen', 'office', 'workshop'], ['home', 'clinic', 'home', 'home'], ['classroom', 'home', 'home', 'market'], ['canteen', 'home', 'farm', 'home'], ['home', 'farm', 'office', 'home']], ['1:1', '3:1']),
    ...tower(14, -14, 'yard', [['workshop', 'market', 'workshop', 'canteen'], ['home', 'farm', 'clinic', 'home'], ['home', 'workshop', 'home', 'classroom'], ['market', 'home', 'home', 'canteen']], ['1:3', '3:3', '2:0']),
    ...tower(14, 14, 'grove', [['canteen', 'clinic', 'market', 'home'], ['home', 'home', 'office', 'home'], ['farm', 'home', 'classroom', 'home']], ['2:2']),
    // What joins them, and the market in the street they all come down to.
    ['roost-bridge', 0, -14, 1, 3.4], ['roost-square', 0, -14, 0, 11.2], ['roost-bridge', 14, 0, 0, 7.4], ...[0, 1, 2, 3].map(turn => ['roost-market', -14, 14, turn]),
    ...[[-96, -120], [14, -165], [132, -98], [158, 44], [-164, -8]].map(([x, z], i) => ['roost-far', x, z, i]),
  ],
  spots: { arrive: [-24, 0, 24], stalls: [-14, 0, 14], street: [0, 0, 0], hall: [-14, .3, -11], clinic: [-9, 4.3, -20], bridge: [0, 4.3, -14], school: [-9, 8.3, -10], square: [2, 12.3, -11.5], top: [-14, 20.3, -8], over: [14, 8.3, 0], garden: [14, 12.3, 20] },
});
export const loadWorld = environmentWorld(environment);
