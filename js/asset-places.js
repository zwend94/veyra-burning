// Library models standing in a loaded zone. Lazy through the shared loader,
// boxed for collision once they arrive and released beyond the preload range
// or when the zone unloads. A model that fails to load is simply absent.
import { THREE, G } from './core.js';
import { ASSET_QUALITY, qualityAssetId, compatibleQualityAsset } from './asset-quality.js';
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

// Rows may also carry scale, onMount(scene,row) and onRelease(row); onRelease
// runs when the row holds no model again, not on a quality swap.
export function placeAssets({ parent, zone, rows, ground = () => 0, range = 240, acquire = acquireAsset, manifest = assetManifest, provide = addProvider, quality = () => G.quality }) {
  const group = new THREE.Group(); group.name = 'placed models'; parent.add(group);
  const slots = rows.map(row => ({row, range:row.range||range, load:null, cancel:null, target:null, item:null,
    // Ground and collision stay canonical, even during visual streaming.
    detailY:ASSET_QUALITY[row.id]&&row.y==null?ground(...row.at):null}));
  let disposed = false;
  const remove = provide(zone, (x, z, r, out) => {
    for (const { item } of slots) {
      if (!item) continue;
      for (const b of item.boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
    }
  });
  function releaseItem(item) {
    if(!item)return;
    item.mixer?.stopAllAction();item.mixer?.uncacheRoot(item.lease.scene);
    item.lease.release();
  }
  async function mount(slot, request, wanted, signal) {
    if (slot.load !== request) return false;
    const { row } = slot;
    let entries=manifest([row.id,wanted]);
    if(entries?.then)entries=await entries; // a local table needs no extra turn
    const entry = entries.find(a => a.id === row.id);
    if (!entry || slot.load !== request) return false;
    const [x, z] = row.at;
    const y = row.y ?? restHeight(ground, x, z, placedBoxes(footprint(entry), [x, 0, z], row.turn)[0]);
    const boxes = row.solid === false ? [] : placedBoxes(row.boxes || collisionOf(entry), [x, y, z], row.turn);
    let selected=wanted;
    if(selected!==row.id&&!compatibleQualityAsset(entry,entries.find(a=>a.id===selected)))selected=row.id;
    if(slot.item?.id===selected)return true;
    let lease;
    try{lease=await acquire(selected,{signal});}
    catch(e){
      if(slot.load!==request||selected===row.id||slot.item)return false;
      // An unavailable detail on initial approach falls back to the original
      // model, never a different asset. A current original model is kept.
      selected=row.id;lease=await acquire(selected,{signal});
    }
    if (slot.load !== request) { lease.release(); return false; }
    const old=slot.item;
    lease.scene.userData.placementId=row.id;
    lease.scene.userData.assetVariantId=selected;
    lease.scene.position.set(x, y, z); lease.scene.rotation.y = (row.turn || 0) * QUARTER;
    if(row.scale)lease.scene.scale.setScalar(row.scale);
    if(row.displaySize){const span=Math.max(...entry.dimensionsM);if(span>0)lease.scene.scale.setScalar(row.displaySize/span);}
    lease.scene.visible = slot.near;
    let mixer = null, action=null;
    const clip = row.clip && lease.animations.find(a => a.name === row.clip);
    if (clip) {
      mixer = new THREE.AnimationMixer(lease.scene);
      action=mixer.clipAction(clip).play();
      if(old?.action){action.time=old.action.time;mixer.update(0);}
    }
    // Keep the old visible mesh and its collider until the replacement has
    // passed validation and is ready. Swap once; exactly one scene remains.
    group.add(lease.scene);
    slot.item={id:selected,lease,mixer,action,boxes};
    releaseItem(old);
    row.onMount?.(lease.scene,row);
    return true;
  }
  function release(slot) {
    slot.cancel?.abort();slot.cancel=null;slot.load=null;slot.target=null;
    const held=slot.item;slot.item=null;
    releaseItem(held);
    if(held)slot.row.onRelease?.(slot.row);
  }
  return {
    group,
    get ready() { return Promise.all(slots.flatMap(s => s.load ? [s.load] : [])).then(() => this.mounted); },
    get mounted() { return slots.filter(s => s.item).length; },
    update(dt, cam) {
      if (disposed) return;
      const q=quality();
      for (const slot of slots) {
        const { row, range } = slot;
        if(row.when && !row.when()){release(slot);continue;}
        const dy = row.y == null ? 0 : row.y - cam.y;
        const distance = Math.hypot(row.at[0] - cam.x, dy, row.at[1] - cam.z);
        slot.near = distance < range;
        // Preload before showing and retain briefly beyond the load radius.
        if (distance > range * 1.5) release(slot);
        else if(distance<range*1.2||slot.item){
          const detailDistance=slot.detailY==null||!Number.isFinite(cam.y)?distance:Math.hypot(distance,cam.y-slot.detailY);
          const wanted=qualityAssetId(row.id,q,detailDistance,slot.target||slot.item?.id);
          if(slot.target!==wanted){
            // Invalidates an old asynchronous request before starting a new
            // one. Its eventual lease is released by mount's identity check.
            slot.cancel?.abort();slot.cancel=null;slot.load=null;slot.target=wanted;
            if(slot.item?.id!==wanted){
              const controller=new AbortController();slot.cancel=controller;
              const request=Promise.resolve().then(()=>mount(slot,request,wanted,controller.signal)).catch(()=>false);
              slot.load=request;
            }
          }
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
