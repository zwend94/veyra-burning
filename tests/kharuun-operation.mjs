import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';

const { V3, THREE } = await imp('core.js');
const { registerOrbit, registerPlanet } = await imp('universe.js');
const { upgrade } = await imp('saves.js');
const { DISPATCH, createWaterlineOperation, registerWaterlineOperation, waterlineAirPoint } = await imp('kharuun-operation.js');
registerOrbit({ zone: 'kharuun-orbit' });
registerPlanet({ zone: 'kharuun', orbit: 'kharuun-orbit' });
registerWaterlineOperation();
const berth = { zone: 'kharuun-orbit', mouth: V3(100, 60, 20), spots: { briefCapitalHelm: V3(100, 60, -150) } };
const handles = new Set(), actors = new Set();
let saved = 0, docked = 'owned-capital-berth', lastRadio = '';
const state = {
  flags: { kharuun: { step: 4 }, turf: { held: { halden: 2 } } },
  zone: berth.zone, mode: 'foot', player: { alive: true, pos: V3() },
  api: {
    place: () => berth, dockedAt: () => docked, save: () => saved++, radio(_name, text) { lastRadio = text; },
    interact(options) {
      const handle = { ...options, pos: options.pos.clone(), remove: () => handles.delete(handle) };
      handles.add(handle);
      return handle;
    },
    spawnShips: (_type, faction, count, position, options) => spawn(faction, count).map(actor =>
      Object.assign(actor, { pos: position.clone(), name: options?.name })),
    spawnTroops: (_type, faction, points) => spawn(faction, points.length).map((actor, i) =>
      Object.assign(actor, { pos: points[i].clone(), group: { parent: 'surface' } })),
    removeEnts(rows) {
      for (const actor of rows) { actors.delete(actor); actor.removed = true; actor.alive = false; }
    },
  },
};
function spawn(faction, count) {
  return Array.from({ length: count }, () => {
    const actor = { faction, alive: true };
    actors.add(actor);
    return actor;
  });
}
let dialog, awards = [], requestedArmor = false, deliveredArmor = false;
const armor = {
  update: (_point, needed) => { requestedArmor = needed; },
  positioned: () => deliveredArmor,
  marker: () => ({ pos: V3(1, 2, 3), label: 'Park the convoy Titan here' }),
  dispose: () => { requestedArmor = false; },
};
const run = createWaterlineOperation({ state, armor, mountFrigate: () => null, choose: value => { dialog = value; }, award: term => awards.push(term.faction) });
const battle = () => state.flags.militaryOperations[DISPATCH];
const enemies = () => [...actors].filter(actor => actor.faction === 'dominion');
const observe = name => {
  const handle = [...handles].find(h => h.label === name);
  assert.ok(handle, name);
  state.player.pos.copy(handle.pos);
  return handle;
};
run.update(1);
assert.equal(handles.size, 0, 'earlier local campaign has no battle entry');
state.flags.kharuun.step = 5;
run.update(1);
const dispatch = observe('Read the Waterline dispatch');
docked = 'copper-ledger';
dispatch.f();
assert.equal(saved, 0, 'cannot start from a different dock');
docked = 'owned-capital-berth';
berth.spots.briefCapitalHelm.x += 80;
run.update(1);
observe('Read the Waterline dispatch').f();
assert.equal(saved, 1, 'the moved berth keeps the dispatch usable');
dispatch.f();
assert.equal(saved, 1, 're-reading does not reset the battle');
assert.equal(dialog.sub, 'Fleet orders');
assert.match(dialog.text[0], /30 capital ships/);
dialog.opts.find(option => option.t === 'Prioritize the picket leader').f();
assert.equal(battle().orders.orbit, 'priority');
assert.equal(saved, 2);
assert.equal(run.marker('kharuun'), null);

// A physical flagship can move and turn in orbit while its berth remains in
// immutable deck coordinates. Both briefing and recovery markers follow it.
const originalMouth = berth.mouth.clone();
berth.cap = { pos: V3(95, 58, 10), at: V3(2300, 90, -2000),
  group: { quaternion: new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI / 2) } };
const assertMovedMouth = marker => assert.ok(marker.pos.distanceTo(V3(2310, 92, -2005)) < 1e-6, 'moving/turned berth marker follows the live hull');
const priorLine = battle().objectives['blockade-line'];
battle().objectives['blockade-line'] = 'dominion';
const briefingMarker = run.marker(state.zone);
assert.equal(briefingMarker.label, 'Flagship Waterline briefing');
assertMovedMouth(briefingMarker);
battle().objectives['blockade-line'] = priorLine;
assert.deepEqual(berth.mouth.toArray(), originalMouth.toArray(), 'deck coordinates remain unchanged');

const orbit = run.marker(state.zone);
assert.equal(orbit.label, 'Waterline picket');
state.mode = 'fly';
state.player.pos.copy(orbit.pos);
run.update(.1);
assert.equal(actors.size, 5);
const leader = enemies().find(actor => actor.waterlineLeader);
assert.ok(leader);
assert.ok([...actors].filter(actor => actor.faction === 'kindling').every(actor => actor.target === leader));
const initialStrength = battle().strength.dominion.fighter;
for (const actor of enemies()) actor.alive = false;
run.unload();
assert.equal(battle().objectives.picket, 'kindling', 'immediate orbital teardown saves the completed picket together with its losses');
assert.equal(battle().strength.dominion.fighter, initialStrength - 3);
assert.equal(saved, 3);
run.update(.1);
assert.equal(saved, 3, 'death is consumed once');
run.unload();
assert.equal(actors.size + handles.size, 0, 'orbit owns and removes its actors and prompts');
dispatch.f();
assert.equal(saved, 3, 'old shipboard callback is invalidated');

const older = JSON.parse(JSON.stringify({ v: 2, story: 2, flags: state.flags }));
delete older.flags.militaryOperations[DISPATCH].objectives['air-lane'];
const persisted = upgrade(older, {});
state.flags = persisted.flags;
assert.equal(battle().objectives['air-lane'], 'dominion', 'older saves get the authored airborne opposition');
state.zone = 'kharuun';
state.player.pos.copy(run.marker(state.zone).pos);
run.update(.1);
assert.equal(actors.size, 0, 'ground squad waits until the player is on the ground');
assert.ok(run.airContact());
const lowApproach = state.player.pos.clone();
state.player.pos.copy(waterlineAirPoint);
run.update(.1);
assert.equal(actors.size, 2, 'one interceptor and one friendly gunship within the air corridor');
const packed = new Set(), released = new Set();
const compactGround = group => {
  assert.equal(group.parent, 'surface');
  packed.add(group);
  return () => { assert.ok(!released.has(group)); released.add(group); };
};
const beforeInterception = battle().strength.dominion.fighter;
const interceptor = enemies()[0];
assert.equal([...actors].find(actor => actor.faction === 'kindling').target, interceptor);
interceptor.alive = false;
state.player.pos.copy(lowApproach);
state.mode = 'foot';
run.update(.1, compactGround);
assert.equal(actors.size, 5, 'landing immediately after the last interceptor enters the ground phase');
const airSave = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 2, flags: state.flags })), {});
assert.equal(airSave.flags.militaryOperations[DISPATCH].objectives['air-lane'], 'kindling');
assert.deepEqual(airSave.flags.militaryOperations[DISPATCH].casualties['air-lane'], ['interceptor']);
assert.equal(battle().strength.dominion.fighter, beforeInterception - 1);
assert.equal(battle().objectives['air-lane'], 'kindling');
assert.equal(run.airContact(), null);
assert.equal(packed.size, 5, 'the mounted ground renderer handles only the five infantry');
assert.equal(actors.size, 5);
assert.ok(![...handles].some(h => h.label === 'Secure Condenser Mast approach'), 'a defended approach cannot be captured');
const groundOrder = observe('Issue Waterline ground orders');
groundOrder.f();
assert.equal(dialog.sub, 'Ground squad orders');
dialog.opts.find(option => option.t === 'Hold fire').f();
assert.equal(battle().orders.ground, 'hold');
assert.equal([...actors].find(actor => actor.faction === 'kindling').calm, Infinity);
const turn = battle().turn;
state.frozen = true;
run.update(31);
assert.equal(battle().turn, turn, 'the existing paused chart does not advance the battle');
state.frozen = false;
state.player.pos.copy(run.marker(state.zone).pos);
for (const actor of enemies()) actor.alive = false;
run.update(.1);
assert.equal(requestedArmor, true);
assert.ok(![...handles].some(h => h.label === 'Secure Condenser Mast approach'), 'taking the position requires the relief carrier');
assert.equal(run.marker(state.zone).label, 'Park the convoy Titan here');
deliveredArmor = true;
run.update(.1);
observe('Secure Condenser Mast approach').f();
assert.equal(battle().objectives.mast, 'kindling');
assert.equal(battle().objectives.approach, 'kindling');
assert.match(lastRadio, /capital ship or with Hadda/);
assert.deepEqual(state.flags.turf, { held: { halden: 2 } });
assert.deepEqual(state.flags.kharuun, { step: 5 });
run.unload();
assert.equal(actors.size + handles.size, 0);
assert.deepEqual(released, packed, 'all surface-owned render batches release exactly once');
assert.equal(run.marker('kharuun-orbit').label, 'Rejoin your capital ship');
assertMovedMouth(run.marker('kharuun-orbit'));
assert.deepEqual(berth.mouth.toArray(), originalMouth.toArray());
delete berth.cap;
console.log('PASS native Waterline runtime gates, bounded actors, reload, captures and zone cleanup');

state.zone = 'kharuun-orbit';
run.update(.1);
const report = observe('File the Waterline convoy receipt');
report.f();
assert.equal(dialog.sub, 'Convoy receipt');
const oldChoice = dialog.opts[0].f;
run.unload();
oldChoice();
assert.deepEqual(awards, [], 'unloaded receipt cannot pay from a stale choice');
run.update(.1);
observe('File the Waterline convoy receipt').f();
const witness = dialog.opts[1].f;
const beforeReceipt = saved;
witness();
witness();
assert.deepEqual(awards, ['kindling'], 'one political choice and one award');
assert.equal(saved, beforeReceipt + 1);
assert.equal(battle().winner, 'kindling');
assert.equal(battle().ended, true);
assert.equal(battle().settlement, 'witnesses');
state.flags = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 2, flags: state.flags })), {}).flags;
run.update(.1);
observe('Read the Waterline dispatch').f();
assert.deepEqual(awards, ['kindling']);
assert.equal(battle().settlement, 'witnesses');
assert.deepEqual(battle().orders, { orbit: 'priority', ground: 'hold' });
assert.equal(run.marker('kharuun-orbit'), null);
console.log('PASS Waterline return receipt, held objectives, stale callback, one award and remembered choice');

// The same native dispatch can be accepted in Ashwater without a flagship.
// A stale choice and either non-acceptance answer leave the save untouched.
const { waterlineCommanderPosition } = await imp('kharuun-operation.js');
const independent = { ...state, flags: { kharuun: { step: 5 } }, zone: 'kharuun', mode: 'foot',
  player: { alive: true, pos: waterlineCommanderPosition() } };
let mounted = true, notes = 0;
const nc = createWaterlineOperation({ state: independent, armor, mountFrigate: () => null,
  choose: value => { dialog = value; }, journalNote: () => notes++, award: term => awards.push(term.faction) });
const ask = () => nc.commanderOptions(() => mounted)[0].f();
ask();
assert.ok(dialog.opts.some(o => o.t === 'Decline the dispatch' && !o.f));
assert.ok(dialog.opts.some(o => o.t === 'Ask me again later' && !o.f));
assert.ok(!dialog.opts.some(o => o.t === 'Accept as flagship commander'));
const stale = dialog.opts[0].f;
mounted = false;
stale();
assert.equal(independent.flags.militaryOperations, undefined);
mounted = true;
ask();
dialog.opts[0].f();
assert.equal(notes, 1);
let shared = independent.flags.militaryOperations[DISPATCH];
assert.equal(shared.pathway, 'pilot');
assert.match(nc.objective().text, /Board your spacecraft at Ashwater/);
assert.equal(nc.objective().cls, 'side');
independent.flags.capitalFleet = { owned: { sentinel: { owned: true } }, active: 'sentinel', zone: 'kharuun-orbit' };
independent.zone = 'kharuun-orbit';
nc.update(.01);
observe('Read the Waterline dispatch').f();
assert.equal(independent.flags.militaryOperations[DISPATCH], shared, 'flagship does not create a second dispatch');
nc.unload();
shared.objectives.picket = 'kindling';
independent.zone = 'kharuun';
independent.player.pos.copy(waterlineCommanderPosition());
ask();
dialog.opts.find(o => o.t === 'Join the relief crew on the ground').f();
shared = independent.flags.militaryOperations[DISPATCH];
assert.equal(shared.pathway, 'ground');
assert.match(nc.objective().text, /Follow the Mast spur/);
shared.objectives.mast = shared.objectives.approach = 'kindling';
assert.match(nc.objective().text, /Return to Warden Hadda Roun/);
ask();
const fileAtHadda = dialog.opts.find(o => o.t === 'File the convoy manifest in public').f;
fileAtHadda();
fileAtHadda();
assert.equal(awards.filter(faction => faction === 'traders').length, 1);
assert.equal(independent.flags.militaryOperations[DISPATCH].settlement, 'public');
nc.unload();
console.log('PASS Hadda independent enrollment, stale dialogue, duplicate-entry prevention, ground reassignment and once-only receipt');

// Partial losses survive re-projection and a real Format-2 reload. A terminal
// withdrawal stays terminal even if the player later returns to the picket.
independent.flags = { kharuun: { step: 5 } };
independent.zone = 'kharuun';
independent.mode = 'foot';
deliveredArmor = false;
independent.player.pos.copy(waterlineCommanderPosition());
ask();
dialog.opts.find(o => o.t === 'Accept as an independent pilot').f();
const current = () => independent.flags.militaryOperations[DISPATCH];
independent.zone = 'kharuun-orbit';
independent.mode = 'fly';
const picket = nc.marker(independent.zone).pos;
independent.player.pos.copy(picket);
nc.update(.1);
assert.equal(enemies().length, 3);
const silentLoss = enemies().find(actor => actor.waterlineLeader);
silentLoss.alive = false;
independent.player.pos.copy(picket).x += 4100;
nc.update(.1);
assert.equal(enemies().length, 0);
assert.deepEqual(current().casualties.picket, ['picket-leader']);
assert.equal(current().objectives.picket, 'dominion', 'departing with surviving fighters does not clear the picket');
assert.equal(current().strength.dominion.fighter, 299);
const savedCasualty = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 2, flags: independent.flags })), {});
independent.flags = savedCasualty.flags;
independent.player.pos.copy(picket);
nc.update(.1);
assert.equal(enemies().length, 2);
assert.ok(!enemies().some(actor => actor.waterlineLeader));
assert.equal(current().strength.dominion.fighter, 299);
assert.equal(current().objectives.picket, 'dominion');
// A genuine teardown can occur before the next operation tick. Flush the death exactly once before disposal.
enemies()[0].alive = false;
nc.unload();
assert.equal(enemies().length, 0);
assert.equal(current().casualties.picket.length, 2);
assert.equal(current().strength.dominion.fighter, 298);
nc.unload();
assert.equal(current().strength.dominion.fighter, 298);
nc.update(.1);
assert.equal(enemies().length, 1);
assert.equal(current().strength.dominion.fighter, 298);
const priorSave = upgrade(JSON.parse(JSON.stringify({v:2,story:2,flags:independent.flags})), {});
enemies()[0].alive = false;
independent.flags = priorSave.flags;
nc.update(.1); // old projection must not count against newly loaded slot
assert.equal(current().strength.dominion.fighter, 298);
assert.equal(enemies().length, 1);

independent.zone = 'kharuun';
independent.mode = 'foot';
independent.player.pos.copy(waterlineCommanderPosition());
nc.update(.1);
ask();
dialog.opts.find(o => o.t === 'Withdraw the relief crews').f();
dialog.opts.find(o => o.t === 'Order the withdrawal').f();
assert.equal(current().ended, true);
assert.equal(current().winner, 'dominion');
ask();
assert.match(dialog.text, /withdrawn the relief crews/);
assert.equal(awards.length, 2);
nc.unload();
console.log('PASS partial casualties across departure and Continue, and terminal withdrawal through Hadda');

// Dry Line opens the existing road, so enlisting on the ground need not wait
// for the player to fly. Mast changes the same operation's orbital screen.
independent.flags = { kharuun: { step: 5 } };
independent.zone = 'kharuun';
independent.mode = 'foot';
independent.player.pos.copy(waterlineCommanderPosition());
ask();
dialog.opts.find(o => o.t === 'Accept with the ground relief crew').f();
assert.equal(current().pathway, 'ground');
assert.equal(current().objectives.picket, 'dominion');
assert.match(nc.objective().text, /Follow the Mast spur/);
independent.player.pos.copy(nc.marker('kharuun').pos);
nc.update(.1);
assert.equal(enemies().length, 4);
for (const actor of enemies()) actor.alive = false;
nc.update(.1);
assert.ok(requestedArmor);
deliveredArmor = true;
nc.update(.1);
const mast = [...handles].find(handle => handle.label === 'Secure Condenser Mast approach');
independent.player.pos.copy(mast.pos);
mast.f();
assert.equal(current().objectives.mast, 'kindling');
assert.equal(current().objectives.picket, 'dominion');
assert.match(nc.objective().text, /climb to orbit/);
assert.equal(current().settlement, undefined);
nc.unload();
independent.zone = 'kharuun-orbit';
independent.mode = 'fly';
independent.player.pos.copy(nc.marker(independent.zone).pos);
nc.update(.1);
assert.equal(enemies().length, 2, 'Mast reduces the supported picket by one fighter');
nc.unload();

const { advanceMilitaryOperation } = await imp('military-strategy.js');
const afterRetreat = advanceMilitaryOperation(DISPATCH, current(),
  { activeTheater: 'orbit', events: [{ kind: 'retreat', faction: 'dominion' }] });
independent.flags.militaryOperations[DISPATCH] = afterRetreat;
independent.zone = 'kharuun';
independent.mode = 'foot';
independent.player.pos.copy(waterlineCommanderPosition());
ask();
assert.equal(dialog.sub, 'Partial delivery');
const closeReport = dialog.opts.find(o => o.t === 'File the partial relief report').f;
closeReport();
closeReport();
assert.equal(current().settlement, 'partial');
assert.equal(awards.length, 3, 'partial report recorded once');
independent.flags = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 2, flags: independent.flags })), {}).flags;
ask();
assert.match(dialog.text, /partial delivery/);
assert.equal(awards.length, 3);
const { operationsAtCommander } = await imp('military-operations.js');
assert.equal(operationsAtCommander('kharuun', 'hadda')[0].commander.site, 'ashwater');
assert.equal(operationsAtCommander('kharuun', 'juno').length, 0);
nc.unload();
console.log('PASS direct allied ground route, ground-to-orbit effects, reusable commander assignment and one partial report');

// The ground support call consumes a single persistent assignment and uses
// the native ship AI's target callback against this operation's own troops.
independent.flags = { kharuun: { step: 5 } };
independent.zone = 'kharuun';
independent.mode = 'foot';
independent.player.pos.copy(waterlineCommanderPosition());
ask();
dialog.opts.find(o => o.t === 'Accept with the ground relief crew').f();
current().objectives.picket = 'kindling';
independent.player.pos.copy(nc.marker('kharuun').pos);
nc.update(.1);
const callOrders = () => {
  const handle = observe('Issue Waterline ground orders');
  independent.player.pos.copy(handle.pos);
  handle.f();
};
callOrders();
assert.ok(!dialog.opts.some(o => o.t === 'Request the relief gunship'));
current().objectives['air-lane'] = 'kindling';
callOrders();
const request = dialog.opts.find(o => o.t === 'Request the relief gunship').f;
request();
request();
nc.update(.1);
const relief = [...actors].find(actor => actor.name === 'Ashwater relief gunship');
assert.ok(relief && enemies().includes(relief.choose()));
assert.equal(current().support.mast, 'mast-gunship');
callOrders();
dialog.opts.find(o => o.t === 'Hold fire').f();
assert.equal(relief.choose(), null);
const expectedLoss = advanceMilitaryOperation(DISPATCH, current(), { activeTheater: 'ground', events: [
  { kind: 'loss', objective: 'mast', slot: 'mast-gunship', faction: 'kindling', unit: 'fighter', count: 1 },
] });
relief.alive = false;
nc.update(.1);
assert.equal(current().strength.kindling.fighter, expectedLoss.strength.kindling.fighter);
const afterLoss = current().strength.kindling.fighter;
nc.update(.1);
assert.equal(current().strength.kindling.fighter, afterLoss, 'the gunship loss is added only once');
assert.ok(current().casualties.mast.includes('mast-gunship'));
const retained = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 2, flags: independent.flags })), {});
independent.flags = retained.flags;
nc.update(.1);
assert.ok(![...actors].some(actor => actor.name === 'Ashwater relief gunship'));
assert.equal(current().support.mast, 'mast-gunship');
nc.unload();
console.log('PASS assigned air support, tactical hold and one persisted gunship loss');
