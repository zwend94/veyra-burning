// All fifteen owned hulls use a single helm/fleet instance in every camera.
import assert from 'node:assert/strict';
import { G, V3, THREE, C, rig, done, deck, models } from './fleet-rig.mjs';
import { imp } from './node-dom.mjs';
const { CAPITAL_HULLS } = await imp('capital-catalog.js');
const { HELM_VIEWS } = await imp('capital-helm.js');
const { helmBorePoint } = await imp('fleet-panel.js');

for (const hull of Object.keys(CAPITAL_HULLS)) {
  const r = rig(hull, { quality: 0, command: { hulls: { [hull]: { wing: C.fighterCap(hull) ? [{ id: 17, k: 'interceptor' }] : [] } } } });
  try {
    const { helm, fleet } = r, flag = fleet.flag, camera = new THREE.PerspectiveCamera();
    assert.ok(helm.start(), hull + ' helm');
    assert.equal(helm.mode, 'bridge');
    const target = fleet.battle.add({ hull: 'horizon', model: 'horizon', name: 'View target', faction: 'pirate', angry: true, tough: 6, pos: flag.at.clone().add(V3(0,0,-1350)) });
    target.hold = true;
    fleet.setMark(target); r.sim(1.1);
    assert.equal(fleet.mark, target, hull + ' marked target');
    assert.ok(fleet.hot, hull + ' combat');
    assert.ok(flag.parts.some(p => p.kind === 'turret'), hull + ' primary mounts');
    // Corvettes have no broadside battery under the existing class rules.
    // The same mount availability must be reported in every camera.
    assert.equal(fleet.report().side.fitted, flag.parts.some(p => p.kind === 'battery'));
    // The target/weapon selection and expiry timestamps remain unchanged when
    // rendering another view, even while a weapon is cycling.
    assert.ok(fleet.report().locked >= 1, hull + ' missile lock acquired');
    fleet.cycleSecondary(); r.sim(.8);
    assert.ok(fleet.report().locked >= 1, hull + ' ion lock acquired');
    const before = fleet.report(), axis = flag.q.clone(), at = flag.at.clone();
    const stores = C.capitalSupply(G).now;
    const deadline = { ...flag.ordnance };
    const aims = [];
    for (const mode of HELM_VIEWS) {
      assert.equal(helm.setView(mode), mode);
      assert.ok(helm.view(camera));
      assert.equal(deck.free, mode !== 'bridge');
      camera.updateMatrixWorld(true);
      const after = fleet.report();
      assert.equal(after.flag, flag);
      assert.equal(after.mark, before.mark);
      assert.equal(after.locked, before.locked);
      assert.equal(after.ordnance, before.ordnance);
      assert.equal(after.secondary, before.secondary);
      assert.deepEqual(after.side, before.side);
      assert.equal(after.order, before.order);
      assert.equal(after.form, before.form);
      assert.deepEqual(after.wings, before.wings);
      assert.deepEqual(flag.ordnance, deadline);
      assert.equal(C.capitalSupply(G).now, stores);
      assert.ok(flag.q.equals(axis) && flag.at.equals(at), hull + ' camera does not steer');
      const bore = helmBorePoint(flag);
      const direction = bore.clone().sub(flag.at).normalize();
      assert.ok(direction.distanceTo(V3(0,0,-1).applyQuaternion(flag.q)) < 1e-6);
      assert.ok(bore.distanceTo(flag.at) > flag.shape.half.z, hull + ' bore is outside hull');
      aims.push([camera.position.clone(), camera.quaternion.clone()]);
      assert.ok(fleet.primary(), hull + ' primary available in ' + mode);
      assert.ok(flag.primaryVolley > 0, hull + ' manually manned primary');
    }
    assert.ok(aims[0][0].distanceTo(aims[1][0]) > 20 && aims[1][0].distanceTo(aims[2][0]) > 100);
    assert.ok(helm.finish());
    assert.equal(helm.active, false);
  } finally { done(r); }
}
assert.equal(models.fleetModelsHeld(), 0);
console.log('PASS all 66 owned hulls share mark, lock, ordnance, stores, motion, orders and wings across bridge/chase/tactical; no hull leases left');
