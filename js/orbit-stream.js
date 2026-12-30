// Orbital facilities whose hulls exist only while their orbit is mounted.
//
// define() runs at boot and registers what travel, charts, saves, crowds and
// collision need: the place, its dock, walkable links and solid boxes. The
// group and its fore, aft and spin anchors are permanent, so anything parented
// to them (kiosks, dressing) stays put. Only the hull inside them streams.
import { G, THREE, Kit, tints } from './core.js';
import { addProvider } from './world.js';
import { buildCapital } from './capitals.js';
import { HULL_PLANS } from './hull-plans.js';
import { makeDockPlace } from './orbit-facilities.js';
import { createMountScope } from './world-lifecycle.js';

const PARTS = ['fore', 'aft', 'spin'];
const shifted = (b, p) => ({ x0: b[0] + p.x, y0: b[1] + p.y, z0: b[2] + p.z, x1: b[3] + p.x, y1: b[4] + p.y, z1: b[5] + p.z });
function release(object) {
  object.removeFromParent();
  object.traverse(o => o.geometry?.dispose());
}

export function createOrbitFacilities({ zone, root, capitals = {} }) {
  const rows = [];
  let scope = null;

  // spec: { id, name, type, pos, data, radius, lampColor, reach: [x, z],
  //   dress({ kit, boxes, group, pos }), kit, finish(group), place, links,
  //   populate, npcs }
  // dress authors everything beyond the shared hull. It runs once here, for
  // the solid boxes it pushes in world space, and once per mount for its
  // meshes. It must be repeatable and must not touch game state.
  function define(spec) {
    const { id, name, type, pos, data, radius, lampColor, dress, reach = [220, 250] } = spec;
    if (capitals[id]) throw new Error(`Orbital facility already defined: ${zone}/${id}`);
    const plan = HULL_PLANS[type];
    if (!plan) throw new Error(`No hull plan for ${type}; add it to tools/build-hull-plans.mjs`);
    const group = new THREE.Group(), anchors = {};
    group.position.copy(pos);
    for (const part of PARTS) if (part !== 'spin' || plan.spin) group.add(anchors[part] = new THREE.Group());
    root.add(group);

    const dock = structuredClone(plan.dock), boxes = plan.boxes.map(b => shifted(b, pos));
    const [mx, , mz] = dock.mouth, fy = dock.floorY;
    // Pedestrian-only field across the mouth; vehicles pass through it.
    boxes.push({ x0: pos.x + mx - 44, x1: pos.x + mx + 44, y0: pos.y + fy - 1, y1: pos.y + fy + 27, z0: pos.z + mz, z1: pos.z + mz + 1.4, foot: true });
    const tint = tints.mark();
    tints.skip(plan.draws[G.quality] ?? plan.draws[0]);
    dress?.({ kit: new Kit(), boxes, group: new THREE.Group(), pos });

    const cap = capitals[id] = { id, name, type, faction: 'civil', group, pos, r: radius, boxes, ...anchors, dock, defs: [], subs: [], alive: true, dying: 0 };
    const place = makeDockPlace(zone, id, cap, data, { lampColor, ...spec.place });
    place.links = spec.links ? spec.links(place.nodes, boxes, 90) : place.nodes.map(() => []);
    if (spec.npcs) place.npcs = spec.npcs;
    if (place.folk && spec.links) spec.populate?.(place);
    G.places.push(place);
    addProvider(zone, (x, z, r, out) => {
      if (Math.abs(x - pos.x) < reach[0] + r && Math.abs(z - pos.z) < reach[1] + r) out.push(...boxes);
    });
    rows.push({ spec, cap, place, anchors, tint, field: [mx, fy + 13, mz] });
    return { cap, place };
  }

  function mount({ spec, cap, place, anchors, tint, field }, owner) {
    const { group } = cap;
    tints.replay(tint, () => {
      const hull = buildCapital(spec.type);
      for (const part of PARTS) for (const mesh of [...hull[part]?.children ?? []]) {
        anchors[part].add(owner.own(mesh, release));
      }
      if (spec.lampColor != null) {
        const material = new THREE.MeshBasicMaterial({ color: spec.lampColor, transparent: true, opacity: .11, side: THREE.DoubleSide, depthWrite: false });
        const plane = owner.own(new THREE.Mesh(new THREE.PlaneGeometry(89, 26), material), m => { release(m); material.dispose(); });
        plane.position.set(...field);
        group.add(plane);
      }
      if (spec.dress) {
        const kit = new Kit(), extra = owner.own(new THREE.Group(), release);
        spec.dress({ kit, boxes: [], group: extra, pos: cap.pos });
        if (kit.l.length || kit.g.length) extra.add(kit.build(spec.kit));
        group.add(extra);
      }
    });
    spec.finish?.(group);
    group.traverse(o => { o.castShadow = false; });
    place.sh = false;                  // the frame loop re-enables hull shadows on foot
  }

  return Object.freeze({
    zone, capitals, define,
    get mounted() { return !!scope; },
    load() {
      if (scope) return;
      const owner = createMountScope(`${zone} facilities`);
      try { for (const row of rows) mount(row, owner); } catch (error) { owner.dispose(); throw error; }
      scope = owner;
    },
    unload() { scope?.dispose(); scope = null; },
  });
}
