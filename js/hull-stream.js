// Capital hulls that exist only while they are needed. reserveHull() supplies
// everything the game asks of a hull before it is drawn: permanent fore, aft
// and spin anchors, dock, targets, size and collision, from generated plans.
// mountHull() fills the anchors; the owning scope empties them again.
import { THREE, scratchKits, tints } from './core.js';
import { dropArrays, packHeldNormals } from './static-buffers.js';
import { buildCapital } from './capitals.js';
import { HULL_PLANS } from './hull-plans.js';

const PARTS = ['fore', 'aft', 'spin'];
export function releaseMesh(object) {
  object.removeFromParent();
  object.traverse(o => { if (o.geometry) { o.geometry.dispose(); dropArrays(o.geometry); } });
}
export function reserveHull(type, pos) {
  const plan = HULL_PLANS[type];
  if (!plan) throw new Error(`No hull plan for ${type}; add it to tools/build-hull-plans.mjs`);
  const group = new THREE.Group(), anchors = {};
  group.position.copy(pos);
  for (const part of PARTS) if (part !== 'spin' || plan.spin) group.add(anchors[part] = new THREE.Group());
  // Step over the hull's tint draws now, and replay them when it is built.
  const tint = tints.mark();
  tints.skip(plan.draws);
  return { type, group, anchors, tint, r: plan.r, length: plan.length,
    dock: plan.dock && structuredClone(plan.dock), subs: structuredClone(plan.subs),
    boxes: plan.boxes.map(b => ({ x0: b[0] + pos.x, y0: b[1] + pos.y, z0: b[2] + pos.z, x1: b[3] + pos.x, y1: b[4] + pos.y, z1: b[5] + pos.z })) };
}
// extra() may author further meshes on the same tint stream.
export function mountHull({ type, anchors, tint }, scope, extra) {
  return tints.replay(tint, () => {
    const hull = scratchKits(() => buildCapital(type));
    let slot = 0;
    for (const part of PARTS) for (const mesh of [...hull[part]?.children ?? []]) {
      mesh.traverse(o => { o.castShadow = false; if (o.geometry) packHeldNormals(o.geometry, `${type}:${slot++}`); });
      anchors[part].add(scope.own(mesh, releaseMesh));
    }
    return extra?.();
  });
}
