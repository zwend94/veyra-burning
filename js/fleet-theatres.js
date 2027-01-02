// Orbital war as data: who guards each orbit, and the actions that can be fought there. A new world adds one
// defence row and as many action rows as it likes; fleet-command.js runs them all. Ship lists are read by
// the player's flagship tier (I to V), so a corvette captain and a dreadnought captain both get a fight.
import { orbitFor } from './universe.js';
import { WATERLINE_FLEET } from './waterline-fleet.js';

// The shapes a fight can take. goal is what decides it:
//   break    leave no hostile ship able to fight        protect  bring the wards to their mark
//   stop     let few of their wards through             seize    disable the named ship and take her
//   hold     keep the ward alive until the clock ends   leave    get your own ships to the mark
export const FLEET_TEMPLATES = Object.freeze({
  superiority: { name: 'Orbital superiority', goal: 'break' }, blockade: { name: 'Blockade', goal: 'break' },
  interception: { name: 'Fleet interception', goal: 'stop' }, reinforcement: { name: 'Reinforcement interception', goal: 'stop' },
  convoy: { name: 'Convoy escort', goal: 'protect' }, carrier: { name: 'Carrier defence', goal: 'hold' },
  defence: { name: 'Planetary defence', goal: 'hold' }, shipyard: { name: 'Shipyard assault', goal: 'break' },
  boarding: { name: 'Boarding action', goal: 'seize' }, withdrawal: { name: 'Strategic withdrawal', goal: 'leave' },
  combined: { name: 'Combined operation', goal: 'break' },
});

const deep = o => { for (const v of Object.values(o)) if (v && typeof v === 'object') deep(v); return Object.freeze(o); };
const DEFENCES = new Map(), ACTIONS = new Map();
const text = v => typeof v === 'string' && v.length > 0 && v.length < 320, pair = v => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
const ships = list => Array.isArray(list) && list.every(s => Array.isArray(s) && text(s[0]) && text(s[1]));
const five = v => Array.isArray(v) && v.length === 5 && v.every(ships);

// at: metres east and south of the orbit's capital anchorage. eyes: how far its sensors see a capital ship.
export function registerDefence(zone, def) {
  if (!text(zone) || !text(def?.owner) || !text(def.name) || !pair(def.at) || !ships(def.patrol) || !ships(def.answer) || !(def.eyes > 0)) throw new Error('Invalid orbital defence: ' + zone);
  DEFENCES.set(zone, deep({ style: {}, paint: 'dominion', ...def, zone })); return DEFENCES.get(zone);
}
export function registerFleetAction(def) {
  const t = FLEET_TEMPLATES[def?.kind];
  if (!t || !/^[a-z][a-z0-9-]{2,40}$/.test(def.id || '') || ACTIONS.has(def.id) || !text(def.zone) || !text(def.title) || !text(def.brief) || !pair(def.at) || !text(def.foe) ||
      !five(def.foes) || (def.reserve && !five(def.reserve)) || (def.allies && !ships(def.allies)) || (def.wards && !ships(def.wards)) ||
      (['protect', 'stop', 'hold'].includes(t.goal) && !def.wards?.length) || (['protect', 'stop', 'leave'].includes(t.goal) && !pair(def.mark)) || !Number.isFinite(def.pay) || (def.operation ? def.pay !== 0 : def.pay <= 0)) throw new Error('Invalid fleet action: ' + def?.id);
  ACTIONS.set(def.id, deep({ goal: t.goal, style: {}, ...def })); return ACTIONS.get(def.id);
}
export const defenceFor = zone => DEFENCES.get(zone) || null;
export const fleetAction = id => ACTIONS.get(id) || null;
export const fleetActions = (zone, linked = () => false) => [...ACTIONS.values()].filter(a => a.zone === zone && (!a.operation || linked(a)));
export const defendedOrbits = () => [...DEFENCES.keys()].filter(z => orbitFor(z));

// ---------------------------------------------------------------- the five charted orbits
// Veyra: the Dominion keeps a real squadron: a cruiser with corvettes ahead of her and guns behind.
registerDefence('space', {
  owner: 'dominion', name: 'Veyra Cordon Squadron', at: [9300, -4300], eyes: 5200, style: { caution: .35, guile: .6, reserve: .34 },
  patrol: [['imperium', 'Arbiter'], ['bastion', 'Tollgate'], ['bastion', 'Curfew']], answer: [['aegis', 'Interdict'], ['sentinel', 'Summons']],
  hail: 'Unregistered capital ship, this is the cordon. Heave to for inspection.',
});
// Habes: the Crown's own hulls, screened by fast pickets. They keep the lamps lit; they do not start fights.
registerDefence('habes-orbit', {
  owner: 'crown', paint: 'own', name: 'Crown Lantern Watch', at: [4200, -2600], eyes: 6000, style: { caution: .2, guile: .3, reserve: 0 },
  patrol: [['trellis', 'Evensong'], ['vesper', 'First Lamp'], ['vesper', 'Second Lamp']], answer: [['coronet', 'Marrowlight Regent'], ['trellis', 'Orchard Gate']],
  hail: 'The Crown sees you, captain, and wishes you a quiet passage.',
});
registerDefence('kharuun-orbit', { owner: 'guild', paint: 'civil', name: 'Water Guild pickets', at: [-3300, 3600], eyes: 3500, patrol: [['sentinel', 'Full Measure']], answer: [['bastion', 'Dry Ledger']] });
registerDefence('elyndra-orbit', { owner: 'wardens', paint: 'civil', name: 'Tide Wardens', at: [-3300, 3600], eyes: 3500, patrol: [['wayfarer', 'Slack Water']], answer: [['pathfinder', 'Neap']] });
registerDefence('chandra-orbit', { owner: 'dominion', name: 'Chandra Inspection Line', at: [-3600, 4200], eyes: 4200, style: { caution: .55, guile: .3, reserve: .3 }, patrol: [['aegis', 'Due Process'], ['sentinel', 'Clerk']], answer: [['bastion', 'Bailiff']], hail: 'Stand by for inspection.' });

registerFleetAction({
  id: 'veyra-cordon', zone: 'space', kind: 'superiority', title: 'Break the Cordon', foe: 'dominion', at: [8200, -2600], pay: 9000, stand: { dominion: -6, kindling: 6 }, sky: 'sky_line',
  brief: 'The Dominion holds a squadron across the high lanes over Veyra. Break it, and freight moves again. Their commander keeps ships back and brings them in late.',
  foes: [[['bastion', 'Curfew']], [['aegis', 'Interdict'], ['bastion', 'Curfew']], [['imperium', 'Arbiter'], ['aegis', 'Interdict'], ['bastion', 'Curfew']], [['citadel', 'Mandate'], ['imperium', 'Arbiter'], ['aegis', 'Interdict'], ['bastion', 'Curfew']], [['colossus', 'Final Word'], ['imperium', 'Arbiter'], ['horizon', 'Precedent'], ['aegis', 'Interdict'], ['bastion', 'Curfew']]],
  reserve: [[], [['sentinel', 'Summons']], [['aegis', 'Injunction']], [['horizon', 'Precedent']], [['citadel', 'Mandate']]], style: { caution: .35, guile: .7, reserve: .34 },
  won: 'The cordon is broken. The lanes over Veyra are open.', lost: 'The cordon holds.', done: 'The high lanes over Veyra are clear, for now.',
});
registerFleetAction({
  id: 'veyra-provisions', zone: 'space', kind: 'interception', title: 'The Provision Run', foe: 'dominion', at: [6200, -5200], mark: [15500, -9000], pay: 6000, stand: { dominion: -4, traders: 3 }, sky: 'sky_line',
  brief: 'Three Dominion store ships are on their way to feed the cordon. They are lightly guarded and they will not stop to fight. Do not let them reach the squadron.',
  wards: [['wayfarer', 'Store ship Ration'], ['wayfarer', 'Store ship Issue'], ['wayfarer', 'Store ship Allotment']],
  foes: [[], [['bastion', 'Escort Tally']], [['aegis', 'Escort Audit'], ['bastion', 'Escort Tally']], [['imperium', 'Escort Levy'], ['aegis', 'Escort Audit']], [['citadel', 'Escort Excise'], ['imperium', 'Escort Levy'], ['aegis', 'Escort Audit']]], style: { caution: .5, guile: .2, reserve: 0 },
  won: 'The store ships are finished. The cordon goes hungry.', lost: 'The store ships got through.', done: 'The cordon is short of stores.',
});
registerFleetAction({
  id: 'veyra-runout', zone: 'space', kind: 'withdrawal', title: 'The Long Way Out', foe: 'dominion', at: [3800, 600], mark: [-4600, 2600], pay: 5200, stand: { kindling: 4 },
  brief: 'A heavy squadron is coming down on this anchorage and nobody expects you to beat it. Bring your ships out past the beacon with as many as you can keep.',
  foes: [[['aegis', 'Interdict'], ['bastion', 'Tollgate']], [['imperium', 'Arbiter'], ['bastion', 'Tollgate']], [['citadel', 'Mandate'], ['aegis', 'Interdict']], [['colossus', 'Final Word'], ['imperium', 'Arbiter']], [['colossus', 'Final Word'], ['citadel', 'Mandate'], ['imperium', 'Arbiter']]], style: { caution: 0, guile: .2, reserve: 0 },
  won: 'You are clear of them.', lost: 'They caught you.', done: 'You brought your ships out.',
});
// Habes: not a line of battle but a road to keep open, with the Crown's own ships beside you.
registerFleetAction({
  id: 'habes-lanterns', zone: 'habes-orbit', kind: 'convoy', title: 'The Lantern Road', foe: 'pirate', at: [3300, -1500], mark: [9400, -5200], pay: 7600, stand: { traders: 4 },
  brief: 'Three passenger liners must cross the dark side of the road to Marrowlight. A raider company with old warships is waiting for them. The Lantern Watch will fly beside you, but it is spread thin.',
  wards: [['wayfarer', 'Liner Candlemas'], ['wayfarer', 'Liner Soft Harbour'], ['horizon', 'Liner Long Table']], allies: [['trellis', 'Evensong'], ['vesper', 'First Lamp'], ['vesper', 'Second Lamp']],
  foes: [[['bastion', 'Hungry Annet']], [['resolute', 'Broken Promise'], ['bastion', 'Hungry Annet']], [['ascendant', 'Queen of Nowhere'], ['resolute', 'Broken Promise'], ['sentinel', 'Quick Knife']], [['ark', 'Beggar King'], ['ascendant', 'Queen of Nowhere'], ['resolute', 'Broken Promise']], [['ark', 'Beggar King'], ['citadel', 'Old Appetite'], ['ascendant', 'Queen of Nowhere'], ['resolute', 'Broken Promise']]],
  reserve: [[['sentinel', 'Quick Knife']], [['sentinel', 'Quick Knife']], [['bastion', 'Hungry Annet']], [['bastion', 'Hungry Annet']], [['aegis', 'Second Helping']]], style: { caution: .5, guile: .9, reserve: 0, prey: true },
  won: 'The liners are under Marrowlight\'s lamps.', lost: 'The road went dark.', done: 'The lantern road is open.',
});
registerFleetAction({
  id: 'habes-regent', zone: 'habes-orbit', kind: 'boarding', title: 'The Stolen Guest Ship', foe: 'pirate', at: [5200, -3600], pay: 7000, stand: { traders: 3 }, prize: 'Queen of Nowhere',
  brief: 'Raiders are flying a liner they took with her crew still aboard. The Crown wants her back whole. Break her drives and guns, then send a boarding party. Do not sink her.',
  foes: [[['wayfarer', 'Queen of Nowhere']], [['pathfinder', 'Queen of Nowhere'], ['sentinel', 'Quick Knife']], [['ascendant', 'Queen of Nowhere'], ['resolute', 'Broken Promise']], [['sanctuary', 'Queen of Nowhere'], ['ascendant', 'Gilt Edge'], ['resolute', 'Broken Promise']], [['sanctuary', 'Queen of Nowhere'], ['ark', 'Beggar King'], ['ascendant', 'Gilt Edge']]], style: { caution: .1, guile: .5, reserve: 0 },
  won: 'She is ours, and her people are alive.', lost: 'She is gone, and everyone aboard her.', done: 'The guest ship is home.',
});
registerFleetAction({
  id: 'kharuun-tanker', zone: 'kharuun-orbit', kind: 'defence', title: 'Water in the Dark', foe: 'pirate', at: [-3300, 3600], pay: 5600, clock: 170, stand: { traders: 3 },
  brief: 'A guild tanker is dead in space with a season of water aboard. Raiders know. Keep her alive until the tugs come.',
  wards: [['ark', 'Tanker Full Season']], allies: [['sentinel', 'Full Measure']],
  foes: [[['sentinel', 'Quick Knife']], [['resolute', 'Broken Promise']], [['ascendant', 'Queen of Nowhere'], ['bastion', 'Hungry Annet']], [['ark', 'Beggar King'], ['resolute', 'Broken Promise']], [['citadel', 'Old Appetite'], ['ark', 'Beggar King'], ['resolute', 'Broken Promise']]], reserve: [[], [['sentinel', 'Quick Knife']], [['sentinel', 'Quick Knife']], [['bastion', 'Hungry Annet']], [['aegis', 'Second Helping']]], style: { caution: .4, guile: .5, reserve: 0, prey: true },
  won: 'The tugs have her. The water will arrive.', lost: 'The tanker is gone.', done: 'The tanker is safe.',
});
registerFleetAction({
  id: 'elyndra-carrier', zone: 'elyndra-orbit', kind: 'carrier', title: 'Nursery Watch', foe: 'pirate', at: [-3300, 3600], pay: 5800, clock: 170, stand: { traders: 3 },
  brief: 'A rescue carrier is taking storm refugees aboard and cannot move until the last boat is in. Hold the sky around her.',
  wards: [['sanctuary', 'Rescue carrier Neap']], allies: [['wayfarer', 'Slack Water']],
  foes: [[['bastion', 'Hungry Annet']], [['resolute', 'Broken Promise']], [['ascendant', 'Queen of Nowhere'], ['sentinel', 'Quick Knife']], [['ark', 'Beggar King'], ['resolute', 'Broken Promise']], [['citadel', 'Old Appetite'], ['ark', 'Beggar King'], ['sentinel', 'Quick Knife']]], style: { caution: .4, guile: .7, reserve: 0, prey: true },
  won: 'The last boat is in and she is under way.', lost: 'The carrier is lost.', done: 'The carrier got away.',
});
registerFleetAction({
  id: 'chandra-yard', zone: 'chandra-orbit', kind: 'shipyard', title: 'The Impound Yard', foe: 'dominion', at: [-3600, 4200], pay: 7800, stand: { dominion: -6, traders: 4 },
  brief: 'The inspection line keeps seized freighters in a guarded yard. Break the guard and the freighters fly themselves out.',
  foes: [[['sentinel', 'Clerk']], [['aegis', 'Due Process'], ['sentinel', 'Clerk']], [['horizon', 'Precedent'], ['aegis', 'Due Process'], ['sentinel', 'Clerk']], [['citadel', 'Writ of Seizure'], ['horizon', 'Precedent'], ['aegis', 'Due Process']], [['colossus', 'Final Word'], ['citadel', 'Writ of Seizure'], ['aegis', 'Due Process'], ['bastion', 'Bailiff']]], reserve: [[], [['bastion', 'Bailiff']], [['bastion', 'Bailiff']], [['imperium', 'Arbiter']], [['imperium', 'Arbiter']]], style: { caution: .5, guile: .35, reserve: .5 },
  won: 'The yard is open. Eleven freighters are going home.', lost: 'The yard is still theirs.', done: 'The impound yard is empty.',
});

registerFleetAction(WATERLINE_FLEET);
