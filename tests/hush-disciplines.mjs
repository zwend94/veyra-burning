// Deterministic effects, progression, rejection and reset, using the same
// prepare/apply implementation called by the production cast interface.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G } = await import('../js/core.js');
const R = await import('../js/rpg.js');
const D = await import('../js/hush-disciplines.js');
const ok = (name, f) => { f(); console.log('ok  ' + name); };
let P, timers, target, ally, events, c;
function reset() {
  P = { hp: 48, maxHp: 100, focus: 35, focusMax: 60, body: { ground: true }, ward: 0, energy: .8, hot: true, dodge: 0, dcd: .9 };
  timers = D.createDisciplineTimers();
  target = { hull: 80, hullMax: 100, duel: false, faction: 'dominion' };
  ally = { hull: 30, hullMax: 100, faction: 'kindling' }; events = [];
  c = {
    player: P, timers, shellCost: 30, forward: () => [{ e: target }],
    nearHostiles: () => [target], nearAllies: () => [ally],
    no: label => { events.push(['no', label]); return null; },
    interrupt: (e, duration) => events.push(['interrupt', e, duration]),
    makeRoom: (e, force) => events.push(['room', e, force]),
    releaseShell: () => { P.ward = 0; },
    flashAt: e => events.push(['flash', e]),
    feedback: (...effect) => events.push(['feedback', ...effect]),
  };
}
const use = (id, rank = 1) => {
  const before = JSON.stringify({ P, timers, target, ally });
  const operation = D.prepareDiscipline(id, rank, c);
  assert.equal(JSON.stringify({ P, timers, target, ally }), before, 'preparation changed gameplay state before focus was paid');
  operation?.();
  return !!operation;
};
ok('nine real disciplines registered uniquely in the shared Hush skill tree', () => {
  assert.equal(D.DISCIPLINES.length, 9);
  assert.equal(new Set(D.DISCIPLINES.map(d => d.id)).size, 9);
  for (const d of D.DISCIPLINES) {
    assert.equal(R.skill(d.id).name, d.name); assert.ok(d.cost > 0 && d.cd > 0);
    assert.ok(d.req.every(id => R.skill(id))); assert.equal(R.skill(d.id).max, 3);
  }
  assert.equal(R.TREES.hush.length, 21); // 20 active techniques + Deep Breath progression
});
ok('Borrowed Stride improves only the temporary pace and ends', () => {
  reset(); assert.ok(use('quickstep', 2)); assert.equal(timers.quickstep, 5); assert.equal(D.strideFactor(timers, 2), 1.4);
  D.advanceDisciplineTimers(timers, 5.1, () => true); assert.equal(D.strideFactor(timers, 2), 1);
});
ok('Falling Thread bounds downward velocity without applying upward movement', () => {
  reset(); assert.ok(use('drift', 3)); assert.equal(D.descentFloor(timers, 3), -4.699999999999999);
  D.clearDisciplineTimers(timers); assert.equal(D.descentFloor(timers, 3), -48);
});
ok('Closed Interval interrupts only one target, with a bounded boss duration', () => {
  reset(); assert.ok(use('interval', 2)); assert.deepEqual(events[0], ['interrupt', target, 2.25]); assert.equal(target.hull, 80);
  target.duel = true; events.length = 0; use('interval', 3); assert.equal(events[0][2], .55);
  c.forward = () => []; assert.equal(use('interval'), false);
});
ok('Impatient Shelter reduces exposed damage temporarily and refuses an existing shell', () => {
  reset(); P.ward = 10; assert.equal(use('shelter'), false); P.ward = 0; assert.ok(use('shelter', 2)); assert.equal(D.unshieldedFactor(timers, 2), .7);
  D.advanceDisciplineTimers(timers, .5, () => false); assert.equal(D.unshieldedFactor(timers, 2), 1);
});
ok('Make Room only delegates harmless displacement to eligible nearby enemies', () => {
  reset(); assert.ok(use('yield', 3)); assert.deepEqual(events[0], ['room', target, 1.75]); assert.equal(target.hull, 80);
  c.nearHostiles = () => []; assert.equal(use('yield'), false);
});
ok('Lend a Breath conserves health, prioritises the wounded ally and leaves a minimum reserve', () => {
  reset(); P.hp = 19; c.nearAllies = () => [{ hull: 90, hullMax: 100 }, ally];
  assert.ok(use('share', 3)); assert.equal(P.hp, 15); assert.equal(ally.hull, 34); assert.equal(use('share'), false);
  P.hp = 50; ally.hull = ally.hullMax; c.nearAllies = () => [ally]; assert.equal(use('share'), false);
});
ok('Returned Margin spends the entire shell and cannot refill focus above cap or renew a shell freely', () => {
  reset(); assert.equal(use('reclaim'), false); P.ward = 80; P.focus = 57; assert.ok(use('reclaim', 3)); assert.equal(P.focus, 60); assert.equal(P.ward, 0);
  assert.equal(use('reclaim'), false); P.ward = 80; P.focus = 20; c.shellCost = 15; assert.ok(use('reclaim', 3)); assert.equal(P.focus, 27.5);
});
ok('Cool the Hand vents only a hot instrument; no effect when already cool', () => {
  reset(); assert.ok(use('quench', 2)); assert.ok(Math.abs(P.energy - .15) < 1e-9); assert.equal(P.hot, false);
  P.energy = .1; assert.equal(use('quench'), false);
});
ok('Remember the Step cannot stack with a dodge or trigger in the air', () => {
  reset(); P.dodge = .1; assert.equal(use('recoverstep'), false); P.dodge = 0; P.body.ground = false;
  assert.equal(use('recoverstep'), false); P.body.ground = true; assert.ok(use('recoverstep', 1)); assert.ok(Math.abs(P.dcd - .15) < 1e-9);
});
ok('learned ranks preserve Format-2, prerequisite, level and alignment gating', () => {
  G.flags = {}; R.rpgLoad({ xp: R.xpFor(15), points: 20, skills: { well: 1, leap: 1, push: 1, slow: 1, mend: 1, ward: 1 }, align: 50 });
  assert.equal(R.canLearn('shelter').ok, false);
  assert.ok(R.learn('interval').ok); assert.ok(R.learn('share').ok);
  for (const id of ['quickstep', 'drift', 'reclaim', 'quench', 'recoverstep']) assert.ok(R.learn(id).ok, id);
  R.rpgState().align = -50;
  assert.equal(R.active('interval'), false); assert.ok(R.learn('shelter').ok); assert.ok(R.learn('yield').ok);
  const snapshot = R.rpgSave(); R.rpgLoad(snapshot);
  assert.deepEqual(R.rpgSave(), snapshot); assert.equal(R.active('shelter'), true); assert.equal(R.active('share'), false);
  R.rpgLoad({ skills: { well: 2, push: 1, slow: 1 }, xp: 1000 });
  assert.equal(R.rank('well'), 2); assert.ok(D.DISCIPLINES.every(d => !R.rank(d.id)));
});
