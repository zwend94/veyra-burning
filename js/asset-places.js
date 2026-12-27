// Library models standing in a loaded zone. Lazy through the shared loader,
// shown only near the camera, boxed for collision once they arrive, and
// released when the zone unloads. A model that fails to load is simply absent.
import { THREE } from './core.js';
import { acquireAsset, assetManifest } from './asset-library.js';
import { addProvider } from './world.js';

const QUARTER = Math.PI / 2;
// World boxes for a model at a quarter turn; `local` rows are [x0,y0,z0,x1,y1,z1].
export function placedBoxes(local, [x, y, z], turn = 0) {
  const c = Math.round(Math.cos(turn * QUARTER)), s = Math.round(Math.sin(turn * QUARTER));
  return local.map(([ax, ay, az, bx, by, bz]) => {
    const xs = [ax * c + az * s, bx * c + bz * s], zs = [-ax * s + az * c, -bx * s + bz * c];
    return { x0: x + Math.min(...xs), x1: x + Math.max(...xs), y0: y + ay, y1: y + by, z0: z + Math.min(...zs), z1: z + Math.max(...zs) };
  });
}
// The lowest ground under the footprint, so nothing floats on a slope.
export function restHeight(ground, x, z, box) {
  return Math.min(...[[box.x0, box.z0], [box.x1, box.z0], [box.x0, box.z1], [box.x1, box.z1], [x, z]].map(([px, pz]) => ground(px, pz)));
}

export const footprint = entry => [[...entry.boundsM[0], ...entry.boundsM[1]]];
export const collisionOf = entry => entry.collision?.type === 'box' ? [[...entry.collision.min, ...entry.collision.max]] : [];

export function placeAssets({ parent, zone, rows, ground = () => 0, range = 240, acquire = acquireAsset, manifest = assetManifest, provide = addProvider }) {
  const group = new THREE.Group(); group.name = 'placed models'; parent.add(group);
  const items = [];
  let disposed = false;
  const remove = provide(zone, (x, z, r, out) => {
    for (const item of items) for (const b of item.boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
  });
  async function mount(row, entry) {
    const lease = await acquire(row.id);
    if (disposed) { lease.release(); return; }
    const [x, z] = row.at;
    const y = row.y ?? restHeight(ground, x, z, placedBoxes(footprint(entry), [x, 0, z], row.turn)[0]);
    lease.scene.position.set(x, y, z); lease.scene.rotation.y = (row.turn || 0) * QUARTER;
    let mixer = null;
    const clip = row.clip && lease.animations.find(a => a.name === row.clip);
    if (clip) { mixer = new THREE.AnimationMixer(lease.scene); mixer.clipAction(clip).play(); }
    group.add(lease.scene);
    items.push({ row, lease, mixer, at: new THREE.Vector3(x, y, z), boxes: row.solid === false ? [] : placedBoxes(row.boxes || collisionOf(entry), [x, y, z], row.turn) });
  }
  const ready = Promise.resolve().then(manifest).then(list => Promise.allSettled(rows.map(row => {
    const entry = list.find(a => a.id === row.id);
    return entry ? mount(row, entry) : Promise.reject(Error('unknown model ' + row.id));
  }))).then(results => results.filter(r => r.status === 'fulfilled').length).catch(() => 0);
  return {
    ready, group,
    get mounted() { return items.length; },
    update(dt, cam) {
      for (const item of items) {
        const near = Math.hypot(item.at.x - cam.x, item.at.z - cam.z) < (item.row.range || range);
        item.lease.scene.visible = near;
        if (near) item.mixer?.update(dt);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true; remove(); group.removeFromParent();
      for (const item of items.splice(0)) { item.mixer?.stopAllAction(); item.lease.release(); }
    },
  };
}
