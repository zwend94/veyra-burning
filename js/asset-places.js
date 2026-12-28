// Library models standing in a loaded zone. Lazy through the shared loader,
// boxed for collision once they arrive and released beyond the preload range
// or when the zone unloads. A model that fails to load is simply absent.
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
  const slots = rows.map(row => ({ row, range: row.range || range, load: null, item: null }));
  let disposed = false;
  const remove = provide(zone, (x, z, r, out) => {
    for (const { item } of slots) {
      if (!item) continue;
      for (const b of item.boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
    }
  });
  async function mount(slot, request) {
    if (slot.load !== request) return false;
    const { row } = slot;
    const entry = (await manifest()).find(a => a.id === row.id);
    if (!entry || slot.load !== request) return false;
    const [x, z] = row.at;
    const y = row.y ?? restHeight(ground, x, z, placedBoxes(footprint(entry), [x, 0, z], row.turn)[0]);
    const boxes = row.solid === false ? [] : placedBoxes(row.boxes || collisionOf(entry), [x, y, z], row.turn);
    const lease = await acquire(row.id);
    if (slot.load !== request) { lease.release(); return false; }
    lease.scene.userData.placementId=row.id;lease.scene.position.set(x, y, z); lease.scene.rotation.y = (row.turn || 0) * QUARTER;
    if(row.displaySize){const span=Math.max(...entry.dimensionsM);if(span>0)lease.scene.scale.setScalar(row.displaySize/span);}
    lease.scene.visible = slot.near;
    let mixer = null;
    const clip = row.clip && lease.animations.find(a => a.name === row.clip);
    if (clip) { mixer = new THREE.AnimationMixer(lease.scene); mixer.clipAction(clip).play(); }
    group.add(lease.scene);
    slot.item = { lease, mixer, boxes };
    return true;
  }
  function release(slot) {
    slot.load = null;
    const { item } = slot;
    if (!item) return;
    item.mixer?.stopAllAction();
    item.lease.release();
    slot.item = null;
  }
  return {
    group,
    get ready() { return Promise.all(slots.flatMap(s => s.load ? [s.load] : [])).then(() => this.mounted); },
    get mounted() { return slots.filter(s => s.item).length; },
    update(dt, cam) {
      if (disposed) return;
      for (const slot of slots) {
        const { row, range } = slot;
        if(row.when && !row.when()){release(slot);continue;}
        const dy = row.y == null ? 0 : row.y - cam.y;
        const distance = Math.hypot(row.at[0] - cam.x, dy, row.at[1] - cam.z);
        slot.near = distance < range;
        // Preload before showing and retain briefly beyond the load radius.
        if (distance > range * 1.5) release(slot);
        else if (!slot.load && distance < range * 1.2) {
          const request = Promise.resolve().then(() => mount(slot, request)).catch(() => false);
          slot.load = request;
        }
        const { item } = slot;
        if (item) {
          item.lease.scene.visible = slot.near;
          if (slot.near) item.mixer?.update(dt);
        }
      }
    },
    suspend() { for (const slot of slots) release(slot); },
    dispose() {
      if (disposed) return;
      disposed = true; remove(); group.removeFromParent();
      for (const slot of slots) release(slot);
    },
  };
}
