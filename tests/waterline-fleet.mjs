import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
import { G, V3, rig, done } from './fleet-rig.mjs';

const { registerPlanet } = await imp('universe.js');
const { registerWaterlineOperation, DISPATCH } = await imp('kharuun-operation.js');
const { startMilitaryOperation } = await imp('military-operations.js');
const { WATERLINE_LINE, WATERLINE_FLEET_ACTION } = await imp('waterline-fleet.js');
const { upgrade } = await imp('saves.js');
registerPlanet({ zone: 'kharuun', orbit: 'kharuun-orbit', center: V3(9e5, 0, 9e5), entryRadius: 1 });
registerWaterlineOperation();

const orbit = 'kharuun-orbit';
const open = () => rig('sentinel', { zone: orbit, quality: 0 });
const get = () => G.flags.militaryOperations[DISPATCH];
const engage = r => {
  const f = r.fleet;
  f.action.at.copy(f.flag.at).add(V3(240, 0, 0));
  assert.ok(r.sim(4, () => f.action.phase === 'fight' && f.action.foes[0]?.stations));
  return f.action.foes[0];
};
const install = () => {
  const battle = startMilitaryOperation(DISPATCH);
  battle.pathway = 'flagship';
  battle.objectives[WATERLINE_LINE] = 'dominion';
  G.flags.militaryOperations = { [DISPATCH]: battle };
};

let r = open(), f = r.fleet;
assert.equal(f.begin(WATERLINE_FLEET_ACTION).ok, false);
assert.ok(!f.offers().some(({ def }) => def.id === WATERLINE_FLEET_ACTION));
install();
assert.ok(f.offers().some(({ def }) => def.id === WATERLINE_FLEET_ACTION));
assert.equal(f.begin(WATERLINE_FLEET_ACTION).ok, true);
assert.equal(f.begin(WATERLINE_FLEET_ACTION).ok, false);
let foe = engage(r);
assert.ok(foe.angry && f.battle.vessels.length <= 11);
assert.equal(r.helm.start(), true);
foe.hold = true;
for (const turret of f.battle.of(f.flag, 'flak')) turret.cd = 99;
f.setMark(foe);
const shields = foe.faces.reduce((total, hp) => total + hp, 0);
const landed = () => foe.by === f.flag && foe.faces.reduce((total, hp) => total + hp, 0) < shields;
for (let i = 0; i < 5 && !landed(); i++) {
  assert.ok(r.sim(12, () => {
    const guns = f.report().primary;
    return guns.bearing && guns.range && guns.ready >= .99;
  }));
  assert.ok(f.primary());
  r.sim(3, landed);
}
assert.ok(landed(), 'manual flagship rounds reach the enemy shields');
r.helm.finish();
foe.faces.fill(0);
const engine = f.battle.of(foe, 'engine')[0];
engine.hit(24, null, V3(1, 0, 0));
f.keep();
const damaged = get().fleet[WATERLINE_LINE].units['line-1'];
assert.ok(damaged.damage['engine-1'] < 1);
assert.deepEqual(damaged.shields, [0, 0, 0, 0]);
const snapshot = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 3, flags: G.flags })), {});
assert.deepEqual(snapshot.flags.militaryOperations[DISPATCH].fleet, get().fleet);
G.zone = 'habes-orbit';
f.update(.1);
assert.equal(get().ended, false, 'leaving the orbital scene suspends the linked combat');
assert.deepEqual(get().fleet[WATERLINE_LINE].units['line-1'], damaged);
done(r);

r = open();
f = r.fleet;
G.flags = snapshot.flags;
r.step();
assert.equal(f.action.id, WATERLINE_FLEET_ACTION, 'Continue resumes the same encounter');
foe = engage(r);
assert.deepEqual(f.battle.shares(foe), damaged.damage);
const before = get().strength.dominion.escort;
foe.faces.fill(0);
const core = f.battle.core(foe);
for (let i = 0; i < 40 && foe.alive; i++) { core.hit(1e6, null); r.step(); }
assert.ok(!foe.alive);
assert.ok(r.sim(5, () => get().objectives[WATERLINE_LINE] === 'kindling'));
assert.equal(get().strength.dominion.escort, before - 1);
assert.equal(get().objectives.picket, 'dominion');
assert.equal(get().fleet, undefined);
assert.equal(get().ended, false, 'the ground operation remains active');
assert.deepEqual(r.gains, []);
r.sim(10);
assert.equal(f.begin(WATERLINE_FLEET_ACTION).ok, false);
assert.equal(get().strength.dominion.escort, before - 1);
done(r);

r = open();
f = r.fleet;
install();
assert.ok(f.begin(WATERLINE_FLEET_ACTION).ok);
f.abandon();
assert.equal(get().ended, true);
assert.equal(get().winner, 'dominion');
assert.deepEqual(r.gains, []);
done(r);
console.log('PASS linked Waterline flagship battle, bounded hulls, Format-2 damage, reload, once-only losses, handoff to picket and retreat');

// Projecting allied captains uses the same guns and hull limit, without an
// owned fleet, a player flagship, or a capital command/ownership grant.
r = open();
f = r.fleet;
delete G.flags.capitalFleet;
r.facility.sync(orbit);
G.mode = 'fly';
r.step();
const anchor = G.player.pos.clone();
const screen = f.projectScreen(DISPATCH, anchor, [
  { slot: 'ally', model: 'sentinel', name: 'Relief cutter', friendly: true, offset: [-500, 0, 50] },
  { slot: 'foe', model: 'sentinel', name: 'Inspection cutter', friendly: false, offset: [500, 0, 50] },
]);
assert.ok(screen);
const [ally, enemy] = screen.roster.map(row => row.vessel);
assert.equal(f.flag, null);
assert.equal(f.projectScreen(DISPATCH, anchor, []), screen);
assert.ok(f.battle.vessels.length <= 7);
screen.holdFire(true);
r.sim(2);
assert.ok(ally.hold && !enemy.hold);
screen.holdFire(false);
assert.ok(r.sim(30, () => enemy.by === ally && enemy.faces.some(hp => hp < enemy.faceMax)));
screen.dispose();
assert.ok(ally.gone && enemy.gone);
assert.equal(G.flags.capitalFleet, undefined);
assert.deepEqual(r.gains, []);
done(r);
console.log('PASS independent naval screen uses live allied guns, tactical hold and scoped disposal without granting ownership');
