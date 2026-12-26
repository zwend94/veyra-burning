import assert from 'node:assert/strict';
import { claimGround, groundRecord, parkGround, cleanGroundRecords, vehicleRoster,
  ownedShips, grantShip, ownsShip } from '../js/vehicle-state.js';
const state = { owned: ['kestrel', 'kestrel'], ship: 'kestrel',
  flags: { kharuun: { step: 2, rover: true }, garage: { cars: [{ m: 2, c: 0x112233 }] } } };
assert.deepEqual(ownedShips(state), ['kestrel']);
assert.equal(grantShip(state, 'kestrel', { kestrel: {} }), false);
assert.equal(grantShip(state, 'unknown', { kestrel: {} }), false);
assert.equal(grantShip(state, 'other', { other: {} }), true);
assert.equal(ownsShip(state, 'other'), true);
assert.equal(claimGround(state.flags, 'kharuun', 'dustrunner', 'rover'), true);
assert.equal(claimGround(state.flags, 'kharuun', 'dustrunner', 'rover'), true);
assert.equal(claimGround(state.flags, 'kharuun', 'dustrunner', 'other'), false);
assert.equal(claimGround(state.flags, 'other-world', 'dustrunner', 'sled'), true);
assert.equal(claimGround(state.flags, '__proto__', 'x', 'rover'), false);
assert.equal(parkGround(state.flags, 'other-world', 'missing', { pos: [1, 2, 3], yaw: 0 }), false);
assert.equal(parkGround(state.flags, 'kharuun', 'dustrunner', { pos: [1, 2, 3], yaw: NaN }), false);
assert.equal(parkGround(state.flags, 'kharuun', 'dustrunner', { pos: [16, 0, -27], yaw: 0 }), true);
const raw = JSON.parse(JSON.stringify(state.flags));
assert.deepEqual(groundRecord(raw, 'kharuun', 'dustrunner'), { type: 'rover', park: { pos: [16, 0, -27], yaw: 0 } });
assert.equal(raw.kharuun.step, 2);
const bad = { rover: { type: 'rover', park: { pos: [0, 1e100, 0], yaw: 0 }, future: 7 },
  broken: null, good: { type: 'sled', park: { pos: [2, 3, 4], yaw: -Math.PI } } };
const fixed = cleanGroundRecords(bad);
assert.deepEqual(fixed.rover, { type: 'rover', future: 7 });
assert.equal(fixed.good.park.yaw, Math.PI);
assert.equal(bad.rover.park.pos[1], 1e100);
const prior = JSON.stringify(state);
const roster = vehicleRoster(state);
assert.equal(roster.filter(v => v.kind === 'ship').length, 2);
assert.equal(roster.filter(v => v.kind === 'aircar').length, 1);
assert.equal(roster.filter(v => v.kind === 'ground').length, 2);
assert.equal(roster.find(v => v.planet === 'kharuun').park.pos[0], 16);
assert.equal(JSON.stringify(state), prior);
console.log('ok    shared vehicle roster, idempotent ownership, planet-local parking and damaged-record recovery');
