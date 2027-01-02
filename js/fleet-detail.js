// Fits the exterior kit onto capital hulls and Zenith Station when the camera
// is near, as at most four meshes per hull (lit and glow, fore and aft) using
// the hull's own materials. Models are leased only while merging; the merged
// geometry is owned here and disposed beyond range, so nothing accumulates.
// If a model fails to load the procedural hull stands as before.
import { THREE, G, mats } from './core.js';
import { acquireAsset, assetManifest } from './asset-library.js';
import { qualityAssetId, compatibleQualityAsset } from './asset-quality.js';
import { retireGpuResource } from './gpu.js';
import { ROLES, PAINT, hullFor } from './fleet-detail-data.js';

const HALF = Math.PI / 2;
const FACE = { '+y': [0, 0], '-y': [Math.PI, 0], '+x': [0, -HALF], '-x': [0, HALF], '+z': [HALF, 0], '-z': [-HALF, 0] };
// The drive cowl is authored around its own +Z axis, so it is not stood on a face.
const AXIAL = new Set(['fleet-drive-cowl']);
export function rowMatrix([piece, x, y, z, face, scale = 1, turn = 0]) {
  const [rx, rz] = AXIAL.has(piece) ? [0, 0] : FACE[face];
  const stand = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz));
  const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn * HALF);
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), stand.multiply(spin), new THREE.Vector3(scale, scale, scale));
}
const roleKeys = Object.keys(ROLES), roleColours = roleKeys.map(k => new THREE.Color(ROLES[k]));
function roleOf(r, g, b) {
  let best = 0, d = Infinity;
  roleColours.forEach((c, i) => { const e = (c.r - r) ** 2 + (c.g - g) ** 2 + (c.b - b) ** 2; if (e < d) { d = e; best = i; } });
  return roleKeys[best];
}
const GLOW = { accent: 2, window: 1.2 }; // lamps bloom; panes and domes must not
// A piece as flat triangle lists, read once per merge: position, role and glow.
function triangles(scene) {
  const out = [], v = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  scene.traverse(m => {
    if (!m.isMesh) return;
    const p = m.geometry.getAttribute('position'), c = m.geometry.getAttribute('color'), index = m.geometry.index;
    for (let k = 0; k < (index ? index.count : p.count); k++) {
      const i = index ? index.getX(k) : k;
      v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
      out.push({ x: v.x, y: v.y, z: v.z, role: roleOf(c.getX(i), c.getY(i), c.getZ(i)), glow: m.material.isMeshBasicMaterial });
    }
  });
  return out;
}
// Returns { fore: {lit, glow}, aft: {lit, glow} } geometries, absent where empty.
export function mergeDetail(hull, scenes) {
  const paint = PAINT[hull.paint], cache = new Map(), bins = {}, v = new THREE.Vector3(), colour = new THREE.Color();
  for (const row of hull.rows) {
    const scene = scenes.get(row[0]);
    if (!scene) continue;
    if (!cache.has(row[0])) cache.set(row[0], triangles(scene));
    const matrix = rowMatrix(row), part = row[3] < hull.split ? 'fore' : 'aft';
    for (const t of cache.get(row[0])) {
      const bin = bins[part + (t.glow ? ':glow' : ':lit')] ||= { p: [], c: [] };
      v.set(t.x, t.y, t.z).applyMatrix4(matrix);
      colour.set(paint[t.role]);
      if (t.glow) colour.multiplyScalar(GLOW[t.role] ?? 1);
      bin.p.push(v.x, v.y, v.z); bin.c.push(colour.r, colour.g, colour.b);
    }
  }
  const out = { fore: {}, aft: {} };
  for (const [key, { p, c }] of Object.entries(bins)) {
    const g = new THREE.BufferGeometry(), [part, kind] = key.split(':');
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    if (kind === 'lit') g.computeVertexNormals();
    g.computeBoundingSphere();
    out[part][kind] = g;
  }
  return out;
}

export const detailRange = cap => cap.r + 1500;
const CROWN = 'zenith-crown-spire';
export function createFleetDetail({ acquire = acquireAsset, manifest = assetManifest, quality = () => G.quality } = {}) {
  const slots = new Map();
  function retire(meshes) {
    for (const mesh of meshes) { mesh.removeFromParent(); retireGpuResource(mesh.geometry); }
  }
  async function mount(cap, hull, slot, request, desired) {
    const scenes = new Map(), leases = [];
    const current=()=>slots.get(cap)===slot&&slot.request===request;
    let selected=desired;
    try {
      // The crown is also used as a base fitting on other hulls; only the
      // named civic station is eligible for its close-up detail variant.
      if(desired&&desired!==CROWN){
        const entries=await manifest([CROWN,desired]).catch(()=>[]);
        if(!compatibleQualityAsset(entries.find(a=>a.id===CROWN),entries.find(a=>a.id===desired)))selected=CROWN;
      }
      if(!current()||(slot.meshes.length&&slot.mounted===selected))return;
      const names = [...new Set(hull.rows.map(r => r[0]))];
      const got = await Promise.allSettled(names.map(n => acquire(n===CROWN&&selected?selected:n)));
      got.forEach((r, i) => { if (r.status === 'fulfilled') { leases.push(r.value); scenes.set(names[i], r.value.scene); } });
      if(!current())return;
      if(selected&&selected!==CROWN&&!scenes.has(CROWN)){
        // A failed upgrade never replaces a visible original/older tier. On
        // initial approach only, use the canonical crown if detail is offline.
        if(slot.meshes.length)return;
        selected=CROWN;
        try{const lease=await acquire(CROWN);leases.push(lease);scenes.set(CROWN,lease.scene);}catch{}
      }
      if(!current())return;
      // Existing initial partial hull behavior is preserved. A live visual
      // swap must not replace a complete station with a partial fitting set.
      if(slot.meshes.length&&scenes.size!==names.length)return;
      const merged = mergeDetail(hull, scenes), next=[];
      for (const part of ['fore', 'aft']) for (const [kind, geometry] of Object.entries(merged[part])) {
        const mesh = new THREE.Mesh(geometry, kind === 'glow' ? mats.glow : mats.hull);
        mesh.name = 'hull detail'; mesh.castShadow = false; mesh.userData.noShadow = true; mesh.userData.glow = kind === 'glow';
        if(selected&&scenes.has(CROWN))mesh.userData.fleetQualityVariant=selected;
        next.push({part,mesh});
      }
      const previous=slot.meshes;
      // A complete new merged set is ready. Swap once; the same two material
      // batches remain active, and the retired GPU buffers lose ownership.
      for(const {part,mesh} of next)cap[part].add(mesh);
      slot.meshes=next.map(n=>n.mesh);slot.mounted=selected&&scenes.has(CROWN)?selected:null;
      retire(previous);
    } finally { for (const lease of leases) lease.release(); }
  }
  function begin(cap,hull,slot,target){
    const request={};slot.request=request;slot.target=target;
    slot.ready=mount(cap,hull,slot,request,target).catch(()=>{});
  }
  function drop(cap) {
    const slot = slots.get(cap);
    if (!slot) return;
    slots.delete(cap);retire(slot.meshes);
  }
  return {
    update(caps, eye) {
      const live = new Set(Object.values(caps));
      for (const cap of slots.keys()) if (!live.has(cap)) drop(cap);
      for (const cap of live) {
        if(cap.alive===false&&!cap.dying){drop(cap);continue;}
        const hull = hullFor(cap);
        if (!hull || !cap.fore || !cap.aft) continue;
        const distance = eye.distanceTo(cap.at || cap.pos), range = detailRange(cap);
        let slot=slots.get(cap);
        if (distance > range * 1.35) {drop(cap);continue;}
        const target=cap.id==='zenith'?qualityAssetId(CROWN,quality(),distance,slot?.target||CROWN):null;
        if(distance<range&&!slot){
          slot={meshes:[],mounted:undefined};slots.set(cap,slot);begin(cap,hull,slot,target);
        }else if(slot&&slot.target!==target)begin(cap,hull,slot,target);
      }
    },
    drop,
    clear() { for (const cap of [...slots.keys()]) drop(cap); },
    get ready() { return Promise.all([...slots.values()].map(s => s.ready)); },
    meshes(cap) { return slots.get(cap)?.meshes || []; },
  };
}
