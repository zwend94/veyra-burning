// The Long Patience's existing Finch escort flight, with recurring call signs.
// This is a mission-data adapter: the mission bag owns spawning and disposal;
// the native ship AI owns hostility, movement, weapons and live target choice.
const CORE = Object.freeze([
  Object.freeze({ id:'finch-two', name:'Finch Two', assignment:'Screen' }),
  Object.freeze({ id:'finch-three', name:'Finch Three', assignment:'Close escort' }),
  Object.freeze({ id:'finch-four', name:'Finch Four', assignment:'Rear cover' }),
]);
const RELIEF = Object.freeze({ id:'relief-finch', name:'Relief Finch', assignment:'Relief escort' });

// Sallow's existing public-copy outcome alone provides the fourth aircraft.
export const finchRoster = relief => relief === true ? [...CORE, RELIEF] : [...CORE];

export function launchFinchEscort(scene, at, relief) {
  return finchRoster(relief).flatMap(pilot => scene.ships('finch', 'kindling', 1, at, { spread:40, name:pilot.name }) || []);
}

// Reuse the existing preferential target field; shipAI still validates
// hostility, checks that the target is alive, and makes tactical decisions.
export function assignFinchWave(wing, wave) {
  for (let i=0; i<wing.length; i++) {
    const ship=wing[i];
    if (!ship?.alive || ship.faction !== 'kindling' || ship.kind !== 'ship') continue;
    const live=wave.filter(foe => foe?.alive && foe.kind === 'ship' && foe.faction === 'dominion' && foe.zone === ship.zone);
    ship.target=live.length ? live[i % live.length] : null;
  }
}

// All displayed figures are live mission objects, not a fabricated manifest.
const alive = ships => ships.filter(ship => ship?.alive).length;
export function finchSortieStatus(convoy, wing) {
  return { haulers:alive(convoy), haulersTotal:convoy.length, escorts:alive(wing), escortsTotal:wing.length };
}

// removeEnts marks live actors removed before setting alive=false. Genuine
// destruction never sets removed. A completely destroyed convoy still loses,
// even if its escorts or enemies are retired before the next mission tick.
export function finchSortieOutcome(convoy, wing, foes) {
  if (convoy.every(ship => !ship.alive && !ship.removed)) return 'lost';
  return [...convoy, ...wing, ...foes].some(ship => ship.removed) ? 'interrupted' : 'active';
}
