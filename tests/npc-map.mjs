import assert from 'node:assert/strict';
const { resolveNpcLocations, npcChartRows, nearbyNpcs } = await import('../js/npc-map.js');

const pos = (x, y = 0, z = 0) => ({ x, y, z });
const person = { id: 'guide', name: 'Guide', zone: 'city', pos: pos(15) };
const moved = { label: 'Talk to Keeper', zone: 'city', pos: pos(25) };
const resident = { name: 'Cook', job: 'Canteen host', stationary: [2, 0, 0], ...pos(2) };
const homeShop = { id: 'guide', name: 'Guide', role: 'Merchant', pos: pos(20) };
const input = {
  zone: 'city', named: { guide: person }, handles: [moved, { zone: 'city', pos: pos(1), label: 'Read the notice' }, { zone: 'city', pos: pos(1), label: 'Speak to the grate' }],
  places: [{ zone: 'city', name: 'Dock', people: [resident, { name: 'Passer-by', ...pos(3) }] }],
  shopkeepers: [homeShop], crew: ['guide'], representatives: {},
};
const contacts = () => resolveNpcLocations(input);
let rows = contacts();
assert.deepEqual(rows.map(n => n.name).sort(), ['Cook', 'Guide', 'Keeper']);
assert.deepEqual(rows.find(n => n.id === 'guide').pos, pos(15));
assert.match(rows.find(n => n.id === 'guide').role, /Merchant.*Potential companion/);
const chart = (missionPins = []) => npcChartRows(contacts(), {
  project: p => ({ ...p, layer: 'street' }), locationAt: () => ({ name: 'Dock' }),
  player: pos(0), zoneName: 'Veyra', missionPins,
});
assert.match(chart([{ giver: 'guide', role: 'offer' }]).find(n => n.name === 'Guide').blurb, /Dock.*Quest available/);
assert.match(chart([{ x: 15, y: 0, z: 0, layer: 'street', role: 'turnin' }]).find(n => n.name === 'Guide').blurb, /Ready to report/);
assert.equal(chart().find(n => n.name === 'Guide').status, undefined);
assert.equal(chart([{ x: 15, y: 0, z: 0, worldPos: pos(40), role: 'turnin' }]).find(n => n.name === 'Guide').status, undefined,
  'a shared chart projection does not give the NPC another contact’s quest state');
assert.equal(nearbyNpcs(rows, pos(0), 25).length, 2, 'NPCs outside the local radius get no rim markers');
assert.equal(nearbyNpcs(rows, pos(0, 5), 30).length, 0, 'other decks get no markers');
input.activeCompanion = 'guide';
assert(!contacts().some(n => n.name === 'Guide'), 'recruitment suppresses the old post and any shop duplicate');
input.activeCompanion = null;
person.hidden = true;
assert(!contacts().some(n => n.name === 'Guide'), 'unavailable registry NPC hides every duplicate');
person.hidden = false;
person.pos = pos(90);
assert.equal(chart().find(n => n.name === 'Guide').x, 90);
moved.zone = '';
assert(!contacts().some(n => n.name === 'Keeper'), 'gated handle is unavailable');
input.handles.push({ label: 'Talk to Keeper', zone: 'city', pos: pos(120), mapNpc: { id: 'keeper', role: 'Station keeper' } });
assert.equal(chart().find(n => n.name === 'Keeper').x, 120, 'relocated contact uses the active handle');
input.handles.length = 0;
assert(!contacts().some(n => n.name === 'Keeper'), 'teardown removes the contact');
const ring = Array.from({ length: 12 }, (_, i) => ({ pos: pos(40 * Math.cos(i * Math.PI / 6), 0, 40 * Math.sin(i * Math.PI / 6)) }));
assert.equal(nearbyNpcs(ring, pos(0), 55).length, 8);
assert.equal(nearbyNpcs([{ pos: pos(4) }, { pos: pos(6) }], pos(0), 55).length, 1, 'overlapping minimap contacts keep the nearest');
console.log('PASS NPC resolution: roles, deduplication, quest states, recruitment, relocation, teardown, local range and deck limits');
