// The at-cost side of a market event. node tests/crisis.mjs
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G } = await imp('core.js'), E = await imp('economy.js'), M = await imp('merchants.js'), R = await imp('rpg.js'), C = await imp('crisis.js'), D = await imp('deeds.js');
const { settleRelief } = await imp('commerce.js');

assert.deepEqual(C.crises().map(c => c.event).sort(), E.EVENTS.map(e => e.id).sort(), 'every event has both sides');
for (const c of C.crises()) {
  const m = M.merchant(c.at); assert.ok(m && m.place === c.place && E.GOODS[c.good] && !E.GOODS[c.good].illegal, c.event);
  const e = E.EVENTS.find(q => q.id === c.event); assert.ok(e.goods.includes(c.good), c.event + ' asks for a good the event touches');
}

G.flags = { econ: { events: [{ id: 'cough', age: 0 }] } }; G.cargo = { medgel: 3 }; G.credits = 100; G.rpg = null;
R.rpgState().standing.syndicate = -60;
assert.equal(C.openCrises('sable').length, 1, 'essential medical service keeps its existing exception');
R.rpgState().standing.syndicate = 0;
assert.equal(C.openCrises('sable')[0].have, 3);
assert.ok(!C.relieve('sable', 'cough').ok, 'not enough aboard'); assert.equal(G.cargo.medgel, 3);
G.cargo.medgel = 4;
const r = C.relieve('sable', 'cough');
assert.ok(r.ok); assert.equal(G.credits, 100 + 4 * E.GOODS.medgel.base); assert.equal(G.cargo.medgel, undefined);
assert.equal(R.rpgState().standing.syndicate, 4);
G.cargo.medgel = 40;
assert.deepEqual(C.openCrises('sable'), [], 'once only, so it cannot be farmed');
assert.ok(!C.relieve('sable', 'cough').ok);
assert.equal(D.deeds(G.flags).find(d => d.id === 'crisis.cough').place, 'halden');
G.flags = { econ: { events: [] } }; assert.deepEqual(C.openCrises('sable'), [], 'only while the event runs');

G.flags = { econ: { events: [{ id: 'picket', age: 0 }] }, deeds: { existing: 'kept' } };
G.cargo = { saltroot: 5 }; G.credits = 100; G.rpg = null;
const standing = R.rpgState().standing;
standing.traders = -60;
const state = () => ({ cargo: { ...G.cargo }, credits: G.credits, deeds: { ...G.flags.deeds }, standing: { ...standing } });
const before = state();
assert.deepEqual(C.openCrises('brannik'), [], 'enemy refusal hides the quote even at a relief-only counter');
assert.match(C.relieve('brannik', 'picket').why, /enemy/);
assert.deepEqual(state(), before);

standing.traders = 0;
assert.equal(C.openCrises('brannik').length, 1);
const session = G.flags;
G.flags = structuredClone(session);
assert.ok(!C.relieve('brannik', 'picket', session).ok, 'an old counter cannot settle on a new save');
assert.ok(!C.relieve('brannik', 'blight').ok, 'the wrong crisis cannot be settled at this counter');

const c = C.crises().find(q => q.event === 'picket');
const ready = state();
assert.ok(!settleRelief('brannik', { ...c, stands: [...c.stands, null] }).ok, 'an exception after cargo, credits, deed and standings rolls back');
assert.deepEqual(state(), ready);
assert.equal(C.relieve('brannik', 'picket').total, 110);
assert.equal(G.credits, 210);
assert.equal(G.cargo.saltroot, undefined);
assert.equal(D.recorded('crisis.picket').value, 'relieved');
assert.ok(!C.relieve('brannik', 'picket').ok, 'delivered relief cannot pay twice');
console.log('crisis: ok');
