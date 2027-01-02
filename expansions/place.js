// Puts dormant kit models into a scene: one instanced draw per material for any
// number of copies, near-field detail, world collision boxes and full disposal.
// Nothing in the running game imports this. A world package passes its `acquire`.
import * as THREE from '../js/vendor/three/build/three.module.min.js';
import { CONTRACTS } from './contracts.js';

const QUARTER = Math.PI / 2;
export const EXIT = 1.18;  // detail stays up until this much past its range
// Local boxes at a quarter turn about Y, as js/asset-places.js turns them.
export function worldBoxes(boxes, [x, y, z], turn = 0) {
  const c = Math.round(Math.cos(turn * QUARTER)), s = Math.round(Math.sin(turn * QUARTER));
  return boxes.map(([ax, ay, az, bx, by, bz]) => {
    const xs = [ax * c + az * s, bx * c + bz * s], zs = [-ax * s + az * c, -bx * s + bz * c];
    return { x0: x + Math.min(...xs), x1: x + Math.max(...xs), y0: y + ay, y1: y + by, z0: z + Math.min(...zs), z1: z + Math.max(...zs) };
  });
}
// Everything a level needs to know without loading a model.
// A row is [id, x, z, turn = 0, y = 0].
export function layout(rows) {
  return rows.map(([id, x, z, turn = 0, y = 0]) => {
    const contract = CONTRACTS[id];
    if (!contract) throw Error('Unknown kit model: ' + id);
    if (!Number.isInteger(turn)) throw Error('Kit models turn by quarters: ' + id);
    return { id, at: [x, y, z], turn, contract, boxes: worldBoxes(contract.boxes, [x, y, z], turn) };
  });
}
// Where people stand: every room that is placed brings its own. A world hands each
// to the crowd as a fixed post (js/crowd.js addStation); yaw 0 faces +Z.
export function residents(rows) {
  return layout(rows).flatMap(({ id, at: [x, y, z], turn, contract }) => {
    const c = Math.round(Math.cos(turn * QUARTER)), s = Math.round(Math.sin(turn * QUARTER));
    return (contract.posts ?? []).map(([px, py, pz, yaw, job]) => ({ job, at: id, x: x + px * c + pz * s, y: y + py, z: z - px * s + pz * c, yaw: yaw + turn * QUARTER }));
  });
}
export const modelsOf = rows => [...new Set(rows.map(([id]) => id))];
// The list a pack manifest declares: each model with its tiers.
export const assetsOf = rows => modelsOf(rows).flatMap(id => CONTRACTS[id].tiers);

const partsOf = scene => {
  const parts = []; scene.updateMatrixWorld(true);
  scene.traverse(o => { if (o.isMesh) parts.push({ geometry: o.geometry, material: o.material, matrix: o.matrixWorld.clone() }); });
  return parts;
};

export async function placeKit({ rows, acquire, signal, name = 'expansion kit' }) {
  const group = new THREE.Group(); group.name = name;
  const placed = layout(rows), sets = new Map(), live = new Set(), m = new THREE.Matrix4();
  let disposed = false;
  function field(lease, copies, glow) {
    const parts = partsOf(lease.scene), meshes = parts.map(part => {
      const mesh = new THREE.InstancedMesh(part.geometry, part.material, copies.length);
      mesh.castShadow = mesh.receiveShadow = !part.material.isMeshBasicMaterial; group.add(mesh); return mesh;
    });
    return {
      lease, meshes,
      show(list) {
        meshes.forEach((mesh, p) => {
          list.forEach((copy, i) => mesh.setMatrixAt(i, m.multiplyMatrices(copy.matrix, parts[p].matrix)));
          mesh.count = list.length; mesh.visible = list.length > 0; mesh.instanceMatrix.needsUpdate = true;
          if (list.length) { mesh.computeBoundingSphere(); mesh.computeBoundingBox(); }
        });
      },
      release() { for (const mesh of meshes) { mesh.removeFromParent(); mesh.dispose(); } lease.release(); live.delete(this); },
    };
  }
  const open = (lease, copies) => { const made = field(lease, copies); live.add(made); return made; };
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const set of sets.values()) set.cancel?.abort();
    for (const made of [...live]) made.release();
    sets.clear(); group.removeFromParent(); group.clear();
  }
  try {
    for (const row of placed) {
      if (!sets.has(row.id)) sets.set(row.id, { id: row.id, contract: row.contract, copies: [], near: new Set(), detail: null, tier: 0, cancel: null });
      const [x, y, z] = row.at, c = Math.round(Math.cos(row.turn * QUARTER)), s = Math.round(Math.sin(row.turn * QUARTER));
      sets.get(row.id).copies.push({ x, y, z, matrix: new THREE.Matrix4().set(c, 0, s, x, 0, 1, 0, y, -s, 0, c, z, 0, 0, 0, 1) });
    }
    await Promise.all([...sets.values()].map(async set => {
      const lease = await acquire(set.id, { signal });
      if (disposed) { lease.release(); return; }
      set.base = open(lease, set.copies); set.base.show(set.copies);
    }));
    signal?.throwIfAborted();
  } catch (error) { dispose(); throw error; }

  function settle(set) {
    const near = set.detail ? set.copies.filter(c => set.near.has(c)) : [];
    set.detail?.show(near); set.base.show(near.length ? set.copies.filter(c => !set.near.has(c)) : set.copies);
  }
  function drop(set) { set.cancel?.abort(); set.cancel = null; set.detail?.release(); set.detail = null; set.tier = 0; }
  // Call when the viewer has moved a few metres. Low never asks for detail.
  function update(eye, quality = 0) {
    if (disposed) return;
    const tier = Math.min(2, Math.max(0, quality));
    for (const set of sets.values()) {
      const before = [...set.near];
      for (const copy of set.copies) {
        const reach = set.contract.range * (set.near.has(copy) ? EXIT : 1), d = Math.hypot(copy.x - eye.x, copy.y - eye.y, copy.z - eye.z);
        if (tier && d < reach) set.near.add(copy); else set.near.delete(copy);
      }
      if (!set.near.size) { if (set.tier) { drop(set); settle(set); } continue; }
      if (set.tier !== tier) {
        // The old detail stays up until the new tier arrives; a failure keeps what is there.
        set.cancel?.abort(); set.tier = tier;
        const cancel = set.cancel = new AbortController(), old = set.detail;
        acquire(set.contract.tiers[tier], { signal: cancel.signal }).then(lease => {
          if (disposed || set.cancel !== cancel) { lease.release(); return; }
          set.cancel = null; set.detail = open(lease, set.copies); old?.release(); settle(set);
        }, () => { if (set.cancel === cancel) set.cancel = null; });
      } else if (set.detail && (before.length !== set.near.size || before.some(c => !set.near.has(c)))) settle(set);
    }
  }
  return {
    group, update, dispose, boxes: placed.flatMap(row => row.boxes),
    usage: () => ({ models: live.size, draws: [...live].reduce((n, f) => n + f.meshes.filter(q => q.visible).length, 0),
      triangles: [...live].reduce((n, f) => n + f.meshes.reduce((t, q) => t + (q.visible ? q.geometry.index.count / 3 * q.count : 0), 0), 0) }),
  };
}

// A world-package module from a plain description (js/galactic-world-packages.js).
// `value` holds scene containers only: no missions, saves, routes or travel.
export function environmentWorld(environment) {
  return async function loadWorld({ world, signal, acquire }) {
    const surface = new THREE.Group(); surface.name = world + ':surface';
    const kit = await placeKit({ rows: environment.rows, acquire, signal, name: environment.id });
    surface.add(kit.group);
    return {
      value: { surface, boxes: kit.boxes, spots: environment.spots, people: residents(environment.rows), bounds: environment.bounds, update: kit.update, usage: kit.usage },
      dispose() { kit.dispose(); surface.removeFromParent(); surface.clear(); },
    };
  };
}
