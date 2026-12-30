// Who turns up in a fight. node tests/assist.mjs
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G } = await imp('core.js'), Rel = await imp('relations.js'), A = await imp('assist.js');
G.flags = {};
assert.equal(A.helperFor('defence', { place: 'halden' }), null, 'no friends, no change');
Rel.nudge('sprat', 12, 'a'); assert.equal(A.helperFor('defence', { place: 'halden' }), null, 'an ally is not yet a friend');
Rel.nudge('sprat', 20, 'b'); assert.equal(A.helperFor('defence', { place: 'halden' }).person, 'sprat');
assert.equal(A.helperFor('defence', { place: 'collegium' }), null, 'only where they know the streets');
assert.equal(A.helperFor('defence', { world: 'kharuun', place: 'halden' }), null);
Rel.nudge('tamsin', 60, 'c'); assert.equal(A.helperFor('defence', { place: 'halden' }).person, 'tamsin', 'the closest friend, and only one');
Rel.nudge('tamsin', -100, 'd'); assert.equal(A.helperFor('defence', { place: 'halden' }).person, 'sprat', 'the estranged stay away');
assert.equal(A.helperFor('sky'), null); Rel.nudge('deke', 30, 'e'); assert.equal(A.helperFor('sky').effect, 'repair');

assert.deepEqual(A.thin(['trooper', 'baton', 'officer']), ['trooper', 'officer']);
assert.deepEqual(A.thin(['officer', 'bulwark', 'marksman', 'wisp']), ['officer', 'bulwark', 'marksman', 'wisp'], 'specialists stay');
assert.deepEqual(A.thin(['officer', 'trooper']), ['officer', 'trooper']);
console.log('assist: ok');
