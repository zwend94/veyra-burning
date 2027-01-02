import { acquireRegional } from './asset-library.js';
import { VEYRA_VARIANTS } from './regional-asset-variants.js';
// The Dominion Quarter in the running game: meshes, collision, lifts, the Concord Line, doors, shops and air traffic.
// Everything it places comes from metro-plan.js. The far skyline is built once; each district's detail is built as
// the camera nears and disposed again; library models replace their placeholders when the manifest has them.
import { THREE, G, V3, Kit, mats } from './core.js';
import { roots, addProvider } from './world.js';
import { linkNodes, populate, addNamed } from './crowd.js';
import { trafficGeos } from './ships.js';
import { acquireAsset, assetManifest } from './asset-library.js';
import { unlock } from './journal.js';
import {attuneEquipped} from './rpg.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { urbanMaterial, SURF } from './urban.js';
import * as P from './metro-plan.js';
import {surfaceDirections} from './surface-network.js';
import { ASSET_QUALITY, qualityAssetId, compatibleQualityAsset } from './asset-quality.js';
import { characterManifest } from './character-shard.js';
import { mergeGeometries } from './vendor/three/examples/jsm/utils/BufferGeometryUtils.js';
import { LANDMARKS, landmarkModel, fitTransform } from './metro-landmarks.js';

export const METRO_NAMES = { anwe: 'Registrar Anwe', sarrow: 'Speaker Sarrow', ilse: 'Keeper Ilse', quellan: 'Envoy Quellan' };
const acquireMetroAsset = acquireRegional(VEYRA_VARIANTS);

const CENTRE = V3((P.BLOCK.x0 + P.BLOCK.x1) / 2, P.DECK, (P.BLOCK.z0 + P.BLOCK.z1) / 2);
const TACET_POINTS = { act1Training: V3(-1748,P.DECK,-1073), act1Archive: V3(-1714,P.DECK,-1122), act1Bowl: V3(-1760,P.DECK,-1117), act1TrainingEntry: V3(-1760,P.DECK,-1088), act1TrainingExit: V3(-1760,P.DECK,-1102), act1ArchiveEntry: V3(-1723,P.DECK,-1122) };
const root = new THREE.Group(); root.name = 'dominion-quarter';

// ---------------------------------------------------------------- places (crowd, map, taxi, spawn)
export function buildMetroPlaces() {
  roots.city.add(root);
  const made = P.METRO_PLACES.map(def => {
    // the map and the crowd read the district's own solids; the Tally Walk underneath is left to collision only
    const boxes = P.parts.filter(p => p.solid && (p.d === def.id || p.d === 'deck' && p.slab && P.placeOf(p.x, p.z) === def.id)).map(P.boxOf);
    const npcs = (P.METRO_NPCS[def.id] || []).map(n => ({ id: n.id, x: n.x, y: P.DECK + (n.y || 0), z: n.z, yaw: n.yaw, role: n.role }));
    const [sx, sz] = P.SPAWNS[def.id];
    const lamps = P.parts.filter(p => p.glow >= 1.8 && p.w < 1.5 && P.placeOf(p.x, p.z) === def.id && p.y < P.DECK + 6).slice(0, 14).map(p => [p.x, p.y + .6, p.z, p.c]);
    const pl = {
      reach: 164, // the districts touch each other and the Court, so their naming areas must too
      id: def.id, name: def.name, blurb: def.blurb, zone: 'city', x: def.cx, y: P.DECK, z: def.cz, pos: V3(def.cx, P.DECK, def.cz),
      seed: def.seed, folk: def.folk, boxes, pads: P.PADS[def.id].map(p => ({ x: p.x, y: P.DECK, z: p.z })),
      nodes: P.walkNodes(def.id), npcs, spots: { spawn: { x: sx, y: P.DECK, z: sz }, ...(def.id==='tacet'?TACET_POINTS:{}) }, lamps,
      parked: def.id === 'legation' ? [{ type: 'skycar', x: -1409, y: P.DECK, z: -1014, yaw: 0 }, { type: 'wasp', x: -1389, y: P.DECK, z: -1026, yaw: 0 }] : [],
    };
    pl.links = linkNodes(pl.nodes, pl.boxes); populate(pl); addNamed(pl);
    for (const n of pl.npcs) if (G.npcs[n.id]) G.npcs[n.id].name = METRO_NAMES[n.id];
    return pl;
  });
  ensureMetro();
  buildSkyline();
  return made;
}

// ---------------------------------------------------------------- collision
let clear = null;
export const sealed = () => !G.flags.hush;
function ensureMetro() {
  if (clear) return;
  clear = addProvider('city', (x, z, r, out) => {
    if (x + r < P.BLOCK.x0 || x - r > P.BLOCK.x1 || z + r < P.BLOCK.z0 || z - r > P.BLOCK.z1) return;
    P.boxesNear(x, z, r, out);
    if (sealed()) for (const s of P.SEALS) if (s.x0 < x + r && s.x1 > x - r && s.z0 < z + r && s.z1 > z - r) out.push(s);
    for (const c of road) if (c.on && c.box.x0 < x + r && c.box.x1 > x - r && c.box.z0 < z + r && c.box.z1 > z - r) out.push(c.box);
  });
}
// The Court's own solids and the sealed doors count against walking directions too
export function setMetroCourt(boxes) {
  P.setRouteObstacles((x, z, y) => y === P.DECK && (boxes || []).some(b => b.x0 < x + .5 && b.x1 > x - .5 && b.z0 < z + .5 && b.z1 > z - .5 && b.y0 < y + 1.8 && b.y1 > y + .55)
    || sealed() && P.SEALS.some(s => s.x0 < x + .5 && s.x1 > x - .5 && s.z0 < z + .5 && s.z1 > z - .5 && y === P.DECK));
}

// ---------------------------------------------------------------- meshes
const dome = new THREE.SphereGeometry(1, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
const domeIn = (() => { // the same shell seen from inside the chamber
  const g = dome.clone(), a = g.attributes.position.array;
  for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) [a[i + 3 + k], a[i + 6 + k]] = [a[i + 6 + k], a[i + 3 + k]];
  return g;
})();
// Dominion surfaces: cut paving, asphalt, panelled walls and dark metal, by what a part is for.
const LOOK = { surface: { grime: .22, brick: [1.5, .7], paving: 2.4, puddles: .2, gloss: .12, panel: [3.2, 2.1, .42] } };
const C = P.C, SURFACE = new Map([[C.pave, SURF.paving], [C.deck, SURF.paving], [C.street, SURF.asphalt], [C.stone, SURF.masonry], [C.pale, SURF.masonry], [C.brass, SURF.metal], [C.dark, SURF.metal]]);
const surfaceOf = p => p.glow ? 0 : p.h < .6 && p.w > 3 && p.dz > 3 ? (p.c === C.street ? SURF.asphalt : p.c === C.water || p.c === C.green ? 0 : SURF.paving) : SURFACE.get(p.c) ?? 0;
function draw(k, p) {
  if (p.draw === false || p.shape === 'anchor' || p.shape === 'sign') return;
  const o = { flat: true, glow: p.glow, ry: p.ry, surf: surfaceOf(p) };
  if (p.shape === 'dome') { k.add(dome, p.c, p.x, p.y, p.z, p.r, p.h, p.r, o); k.add(domeIn, 0x1c1d26, p.x, p.y, p.z, p.r - .6, p.h - .6, p.r - .6, o); }
  else if (p.shape === 'cyl') k.cyl(p.x, p.y + p.h / 2, p.z, p.r, p.r, p.h, p.c, { ...o, seg: 10 });
  else if (p.shape === 'cone') k.cyl(p.x, p.y + p.h / 2, p.z, .2, p.r, p.h, p.c, { ...o, seg: 8 });
  else k.box(p.x, p.y + p.h / 2, p.z, p.w, p.h, p.dz, p.c, o);
}
function build(list) {
  const k = new Kit(); for (const p of list) draw(k, p);
  const g = k.build({ compact: true, cast: false, mat: urbanMaterial(LOOK) }); root.add(g); return g;
}
const dispose = g => { if (!g) return; g.removeFromParent(); g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); };
const slotIds = [...new Set(P.parts.filter(p => p.slot).map(p => p.slot))];
let skyline = null; const slots = new Map(), near = new Map();
function buildSkyline() {
  if (skyline) return;
  skyline = build(P.parts.filter(p => p.far && !p.slot));
  for (const id of slotIds) slots.set(id, { anchors: P.parts.filter(p => p.slot === id && p.at), lease: null, inst: null, pending: false, failed: false });
  buildPlaceholders();
}
// Placeholders are merged into one far and one near build to keep draw calls down, and rebuilt without
// a model's pieces once the library copy of it is standing in.
const stand = { far: null, near: null };
function buildPlaceholders() {
  for (const [key, far] of [['far', true], ['near', false]]) {
    dispose(stand[key]);
    stand[key] = build(P.parts.filter(p => p.slot && !!p.far === far && !slots.get(p.slot).inst));
  }
}
// ---------------- signs: one canvas, one texture, one mesh per district
function signMesh(list) {
  if (!list.length || typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'), H = 64; cv.width = 512; cv.height = H * list.length;
  const x = cv.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 36px Saira Condensed, sans-serif';
  list.forEach((s, i) => { x.fillStyle = '#12101a'; x.fillRect(0, i * H, 512, H); x.fillStyle = s.color; x.fillRect(8, i * H + H - 8, 496, 3); x.fillText(s.text, 256, i * H + 30, 490); });
  const pos = [], uv = [];
  list.forEach((s, i) => {
    const w = s.w / 2, h = s.w / 16, c = Math.cos(s.ry || 0), n = Math.sin(s.ry || 0), v0 = 1 - (i + 1) / list.length, v1 = 1 - i / list.length;
    const q = (a, b, u, v) => { pos.push(s.x + a * c, s.y + b, s.z - a * n); uv.push(u, v); };
    q(-w, -h, 0, v0); q(w, -h, 1, v0); q(w, h, 1, v1); q(-w, -h, 0, v0); q(w, h, 1, v1); q(-w, h, 0, v1);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeBoundingSphere();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t })); root.add(m); return m;
}
function loadDistrict(d) {
  const list = P.parts.filter(p => p.d === d && !p.far);
  const group = build(list.filter(p => !p.slot));
  const signs = signMesh(P.parts.filter(p => p.d === d && p.shape === 'sign'));
  near.set(d, { group, signs });
}
function unloadDistrict(d) {
  const n = near.get(d); if (!n) return;
  dispose(n.group);
  if (n.signs) { n.signs.removeFromParent(); n.signs.geometry.dispose(); n.signs.material.map.dispose(); n.signs.material.dispose(); }
  near.delete(d);
}

// ---------------- library models
let listed = null, entries = null;
const manifestIds = () => listed ??= assetManifest().then(a => entries = new Map(a.map(e => [e.id,e]))).catch(() => new Map());
function swapOut(s) {
  const had = !!s.inst; dropDetail(s);
  if (s.inst) { disposeInstances(s.inst); s.inst = null; }
  s.lease?.release(); s.lease = null; s.pending = false; s.vendorManifestDenied = false; s.vendorDetailWanted = false; s.cost=0; s.epoch = (s.epoch || 0) + 1;
  if (had) buildPlaceholders();
}
// Release only private batch geometry; the model lease still owns all original
// geometry and regional material instances shared with other consumers.
function disposeInstances(group) {
  group.removeFromParent();
  group.traverse(o => { if (o.isInstancedMesh) { o.dispose(); if (o.userData.metroVendorBatch) o.geometry.dispose(); } });
}
// These surveyed keeper copies have always been static in the Metro; the
// separate library actor still retains its original joints and animation clips.
// Bake the same node transforms into private indexed geometry, grouping by the
// exact leased material object. This replaces nine draws with two per vendor
// group without changing its triangle count, lighting or material properties.
function vendorBatches(parts) {
  const byMaterial = new Map(), merged = [];
  try {
    for (const o of parts) {
      if (Array.isArray(o.material) || !o.geometry.index || o.material.transparent || o.isSkinnedMesh) return null;
      // The compact vendor hierarchy is translation-only. Do not normalize
      // authored normals by applying an identity normal matrix to the clone;
      // preserve every original normal/color bit and transform only positions.
      const e = o.matrixWorld.elements;
      if (e[0] !== 1 || e[5] !== 1 || e[10] !== 1 || e[15] !== 1 || [1,2,3,4,6,7,8,9,11].some(i => e[i] !== 0)) return null;
      const list = byMaterial.get(o.material) || [], geometry = o.geometry.clone();
      byMaterial.set(o.material, list);
      geometry.attributes.position.applyMatrix4(o.matrixWorld); list.push(geometry);
    }
    for (const [material, geometries] of byMaterial) {
      const geometry = mergeGeometries(geometries);
      if (!geometry) return null;
      merged.push({geometry, material, matrixWorld:new THREE.Matrix4(), owned:true});
    }
    return merged;
  } finally {
    for (const list of byMaterial.values()) for (const g of list) g.dispose();
    if (merged.length !== byMaterial.size) for (const o of merged) o.geometry.dispose();
  }
}
// Each primitive of other models becomes one instanced mesh over all anchors.
function instances(scene, anchors, slot, entry) {
  const group = new THREE.Group(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V3(0, 1, 0), parts = [];
  scene.updateMatrixWorld(true); scene.traverse(o => { if (o.isMesh) parts.push(o); });
  const submissions = slot === 'market-vendor' ? vendorBatches(parts) || parts : parts;
  for (const o of submissions) {
    const inst = new THREE.InstancedMesh(o.geometry, o.material, anchors.length);
    if (o.owned) inst.userData.metroVendorBatch = true;
    anchors.forEach((p, i) => {
      const {scale,offset}=fitTransform(slot,p,entry.boundsM); q.setFromAxisAngle(up,p.ry||0);
      m.compose(V3(...p.at).add(V3(...offset).applyQuaternion(q)),q,V3(...scale)).multiply(o.matrixWorld); inst.setMatrixAt(i,m);
    });
    inst.computeBoundingSphere(); group.add(inst);
  }
  return group;
}
// The copy of each model nearest the eye is drawn from its authored detail variant, one lease a slot:
// Its instance normally shrinks to nothing and the variant stands on the same anchor.
// The recovered market vendor instead removes one submitted instance; collision never changes.
const GONE = new THREE.Matrix4().makeScale(0, 0, 0);
function dropDetail(s) {
  const n = s.detail; if (!n) return;
  s.detail = null;
  if (n.group) {
    for (const [inst, m, last] of n.hidden) {
      if (n.compact) {
        // Restore the last active slot before putting this anchor back. The
        // original bounding sphere remains conservative throughout the swap.
        if (n.i !== last) {
          const moved = new THREE.Matrix4(); inst.getMatrixAt(n.i, moved); inst.setMatrixAt(last, moved);
        }
        inst.count = last + 1;
      }
      inst.setMatrixAt(n.i, m); inst.instanceMatrix.needsUpdate = true;
    }
    disposeInstances(n.group);
  }
  n.lease?.release();
}
// Metadata only: the compact vendor variants live beside the character
// catalogue. A failed request falls back to the base and retries on approach,
// not on every frame. No GLB is requested until normal detail admission.
let vendorManifestPending = null;
function requestVendorDetails(s) {
  if (s.vendorManifestDenied || vendorManifestPending) return;
  const epoch = s.epoch || 0;
  vendorManifestPending = characterManifest().then(() => assetManifest()).then(rows => {
    for (const row of rows) if (row.id === 'market-vendor-medium' || row.id === 'market-vendor-high') entries?.set(row.id, row);
    if (!entries?.has('market-vendor-medium') || !entries?.has('market-vendor-high')) throw Error('vendor quality metadata unavailable');
  }).catch(() => {
    if ((s.epoch || 0) === epoch && s.vendorDetailWanted) s.vendorManifestDenied = true;
  }).finally(() => { vendorManifestPending = null; });
}
function tickDetail(slot, s, eye, quality, settled) {
  const model = landmarkModel(slot), family = ASSET_QUALITY[model];
  if (!s.inst || !family) return;
  let i = 0, d = Infinity;
  s.anchors.forEach((p, k) => { const q = Math.hypot(p.at[0] - eye.x, p.at[1] - eye.y, p.at[2] - eye.z); if (q < d) { d = q; i = k; } });
  // The best tier that fits in what the models leave of the general allowance; detail never pushes one out.
  // All other families still charge full detail triangles. For this vendor alone the replaced
  // base instance is actually removed from submissions, so reserve only the incremental triangles.
  const want = qualityAssetId(model, quality, d, s.detail?.id), room = capOf(false, quality) - spent(false) + (s.detail?.cost || 0);
  const compact = slot === 'market-vendor', base = entries?.get(model);
  if (compact) {
    s.vendorDetailWanted = want !== model;
    if (!s.vendorDetailWanted) s.vendorManifestDenied = false;
    else if (!entries?.has(want)) requestVendorDetails(s);
  }
  const detailCost = entry => entry.triangles - (compact ? base.triangles : 0);
  const id = want !== model && [want, family.medium].find(v => compatibleQualityAsset(base, entries?.get(v)) && detailCost(entries.get(v)) <= room);
  if (!id) { dropDetail(s); return; }
  if (s.detail?.id === id && s.detail.i === i) return;
  dropDetail(s);
  if (!settled) return; // models still arriving have first call on the room
  const entry = entries.get(id), n = s.detail = { id, i, hidden: [], compact, cost: detailCost(entry) };
  acquireMetroAsset(id).then(lease => {
    if (s.detail !== n || !s.inst) { lease.release(); return; }
    n.lease = lease; n.group = instances(lease.scene, [s.anchors[i]], slot, entry); root.add(n.group);
    if (compact) n.group.name = 'market-vendor-detail';
    for (const inst of s.inst.children) {
      const m = new THREE.Matrix4(), last = inst.count - 1;
      inst.getMatrixAt(i, m); n.hidden.push([inst, m, last]);
      if (compact) {
        if (i !== last) { const moved = new THREE.Matrix4(); inst.getMatrixAt(last, moved); inst.setMatrixAt(i, moved); }
        inst.count = last;
      } else inst.setMatrixAt(i, GONE);
      inst.instanceMatrix.needsUpdate = true;
    }
  }).catch(() => { if (s.detail === n) n.cost = 0; }); // the original stays; tried again once the player has left and returned
}
// How close the nearest copy must be before a model is fetched; small pieces wait longer
const RANGE = { 'metro-sidewalk-service': 150, 'dom-assembly-entrance': 180, 'tacet-gate': 180, 'dom-standard': 140, 'market-vendor': 110, 'table-set': 130, 'cargo-crate': 140, 'bulkhead-door': 160, 'deck-lamp': 180, 'street-tree': 260 };
// The metropolis kit has its own triangle allowance on top of the other models', so neither crowds out the other
const KIT = id => id.startsWith('metro-'), KIT_CAP = 18000;
const capOf = (kit, quality) => kit ? KIT_CAP : quality === 1 ? 45000 : 90000;
const spentModels = kit => [...slots].reduce((n,[id,s])=>n+(KIT(id)===kit?s.cost||0:0),0);
// Detail copies, the kit's included, are charged to the general allowance.
const spent = kit => spentModels(kit) + (kit ? 0 : [...slots.values()].reduce((n, s) => n + (s.detail?.cost || 0), 0));
function tickSlots(eye, quality) {
  const settled=![...slots.values()].some(s=>s.pending);
  let cost=spentModels(false);
  if(quality===1 && cost>45000)for(const [id,s] of [...slots].reverse()){if(cost<=45000)break;if(KIT(id))continue;cost-=s.cost||0;if(s.lease||s.pending)swapOut(s);}
  for (const [id, s] of slots) {
    const anchors = s.anchors;
    const d = Math.min(...anchors.map(p => Math.hypot(p.at[0] - eye.x, p.at[2] - eye.z, p.at[1] - eye.y)));
    const range = RANGE[id] || 300;
    tickDetail(id, s, eye, quality, settled);
    if (quality === 0 || d > range + 120) { if (s.lease || s.pending) swapOut(s); continue; }
    if (LANDMARKS[id]?.keepProcedural || d > range || s.lease || s.pending || s.failed || !anchors.length || typeof location === 'undefined') continue;
    s.pending = true; const epoch = s.epoch || 0;
    let entry, deferred=false;
    manifestIds().then(ids => {
      if(epoch!==(s.epoch||0))return null;
      entry=ids.get(landmarkModel(id)); if(!entry)return null;
      const cost=(entry.triangles||0)*anchors.length, kit=KIT(id), cap=capOf(kit,quality);
      if(cost>45000 || spentModels(kit)+cost>cap){deferred=true;return null;}
      s.cost=cost;
      // A model arriving takes its room back from detail; the next tick picks tiers that fit.
      for(const o of slots.values()){if(spent(kit)<=cap)break;dropDetail(o);}
       return acquireMetroAsset(entry.id);
    }).then(lease => {
      if (epoch !== (s.epoch || 0)) { lease?.release(); return; }
      s.pending = false;
      if (!lease) { s.cost=0; s.failed = !deferred; return; }
      s.lease=lease; s.inst = instances(lease.scene, anchors, id, entry);
      if (id === 'market-vendor') s.inst.name = 'market-vendor-base';
      root.add(s.inst);
      buildPlaceholders();
    }).catch(() => { if (epoch === (s.epoch || 0)) { swapOut(s); s.failed = true; } });
  }
}

// ---------------- sealed doors
let doors = null;
function tickDoors() {
  if (!doors) {
    const k = new Kit();
    for (const s of P.SEALS) {
      const x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2, wide = s.x1 - s.x0 > s.z1 - s.z0;
      k.box(x, (s.y0 + s.y1) / 2, z, s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0, 0x1b2030, { flat: true });
      for (const e of [-1, 1]) k.box(x + (wide ? 0 : e), s.y0 + 2.6, z + (wide ? e : 0), wide ? 4 : .2, .16, wide ? .2 : 4, 0x4fd8d0, { glow: 1.6 });
    }
    doors = k.build({ cast: false }); root.add(doors);
  }
  doors.visible = sealed();
}

// ---------------------------------------------------------------- the Concord Line
let tram = null, ride = null;
function tramCar() {
  const k = new Kit(), dark = 0x23252e, trim = 0x8f8aa0;
  k.box(0, -.25, 0, 3.2, .4, 14, dark); k.box(0, 3.35, 0, 3.2, .3, 13.4, dark); k.box(0, 3.55, 0, 2.2, .2, 11, 0x3a3d4c);
  for (const s of [-1, 1]) {
    k.box(s * 1.52, .55, 0, .14, 1.1, 14, 0x3a3d4c); k.box(s * 1.6, .1, 0, .06, .16, 14, 0xa06bff, { glow: 1.8 });
    k.box(s * 1.6, 3.2, 0, .06, .12, 13.4, 0x46e8ff, { glow: 1.4 });
    for (const z of [-6.6, -3.3, 0, 3.3, 6.6]) k.box(s * 1.5, 2.2, z, .14, 2.3, .22, trim);
    k.box(s * .9, .7, -6.9, .3, .25, .1, 0xfff0c0, { glow: 2 }); k.box(s * .9, .7, 6.9, .3, .25, .1, 0xc4304a, { glow: 2 });
  }
  for (const z of [-6.9, 6.9]) k.box(0, .7, z, 3.1, 1.4, .2, 0x3a3d4c);
  const g = k.build({ cast: false }); root.add(g); return g;
}
const seat = () => { const st = P.tramState(G.time), q = P.tramPoint(st.s); return { st, q }; };
export const riding = () => !!ride;
function board(from, target) {
  const { st, q } = seat();
  if (!st.at || st.at.id !== from?.id || !target || target.id === from.id || G.mode !== 'foot') return;
  ride = { origin: from, target, last: V3(q.x, P.TRANSIT, q.z) };
  G.player.body.p.copy(ride.last); G.player.body.v.set(0, 0, 0); G.player.pos.copy(ride.last).y += 1.1;
  ui.close();
  audio.sfx('ui'); ui.toast(`Concord Line to ${target.name}`, 'info');
}
function chooseStop(from) {
  const { st } = seat();
  if (ride || !st.at || st.at.id !== from.id || G.mode !== 'foot') return;
  ui.choose({ name: 'Concord Line', sub: from.name, text: 'Choose a stop. The car follows its marked loop and lets you off on arrival.',
    opts: [...P.TRAM_STOPS.filter(s => s.id !== from.id).map(target => ({ t: `Ride to ${target.name}`, f: () => board(from, target) })), { t: 'Stay on the platform' }] });
}
function alight(stop, arrived = false) {
  const r = stop.station.platform; ride = null;
  const x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2;
  G.api.placeAtPoint(x, P.TRANSIT, z);
  const place = G.places?.find(p => p.zone === 'city' && p.id === P.placeOf(x, z));
  if (place) { G.last = place.id; G.lastZone = place.zone; }
  if (arrived) G.api.save?.();
  audio.sfx('ui'); if (arrived) ui.toast(`Arrived at ${stop.name}.`, 'good');
}
// Called straight after the player's own update: carries a rider. Anything that moves the player away ends the ride.
export function metroRide() {
  if (!ride) return;
  const p = G.player, b = p.body;
  if (G.mode !== 'foot' || G.zone !== 'city' || !p.alive || b.p.distanceTo(ride.last) > 30) { ride = null; return; }
  const { q } = seat();
  b.p.set(q.x, P.TRANSIT, q.z); b.v.set(0, 0, 0); b.ground = true; ride.last.copy(b.p);
  p.pos.copy(b.p).y += 1.1; p.vel.set(0, 0, 0);
  if (p.rig) p.rig.position.copy(b.p);
  if (seat().st.at?.id === ride.target.id) alight(ride.target, true);
}
export function nextCarIn(stop) {
  for (let t = 0; t <= P.TRAM_PERIOD; t++) if (P.tramState(G.time + t).at?.id === stop.id) return t;
  return null;
}

// ---------------------------------------------------------------- ground traffic
// Cars brake for the player, a parked vehicle or each other, and are solid while they are near.
const road = P.TRAFFIC_LOOPS.flatMap((loop, l) => [0, 1, 2].map(i => ({ loop, s: (i / 3 + l * .11) * loop.length, v: 0, on: false, extra: i > 0, pose: P.trafficPose(loop, (i / 3 + l * .11) * loop.length), box: { x0: 0, x1: 0, y0: P.DECK, y1: P.DECK + 1.55, z0: 0, z1: 0 } })));
const SPEED = 9;
let carBody = null, carModel = null, carLease = null, carPending = false, carFailed = false, carEpoch = 0;
function carPlaceholder() {
  const k = new Kit(), body = 0x3a3d4c;
  k.box(0, .62, 0, 2.1, .55, 3.9, body); k.box(0, 1.14, .35, 1.8, .5, 2, 0x2e3140);
  for (const x of [-.95, .95]) for (const z of [-1.3, 1.3]) k.box(x, .3, z, .28, .6, .7, 0x16171e);
  for (const x of [-.7, .7]) { k.box(x, .66, -1.97, .34, .14, .06, 0xfff0c0, { glow: 2 }); k.box(x, .66, 1.97, .34, .14, .06, 0xc4304a, { glow: 2 }); }
  const g = k.build({ cast: false }), parts = [];
  g.traverse(o => { if (o.isMesh) parts.push(o); });
  return instancedSet(parts);
}
function instancedSet(meshes) {
  const group = new THREE.Group();
  for (const o of meshes) {
    o.updateWorldMatrix(true, false);
    const inst = new THREE.InstancedMesh(o.geometry, o.material, road.length);
    inst.userData.base = o.matrixWorld.clone(); group.add(inst);
  }
  // The lease may settle outside the active road range. Only the next road
  // tick publishes valid actor matrices and refreshed conservative bounds.
  group.visible = false;
  root.add(group); return group;
}
function loadCar(quality) {
  if (quality === 0) { dropCar(); return; }
  if (carLease || carPending || carFailed || typeof location === 'undefined') return;
  carPending = true; const epoch = carEpoch;
  manifestIds().then(ids => ids.has('terrace-runabout') ? acquireAsset('terrace-runabout') : null).then(lease => {
    if (epoch !== carEpoch) { lease?.release(); return; }
    carPending = false;
    if (!lease) { carFailed = true; return; }
    const meshes = []; lease.scene.updateMatrixWorld(true); lease.scene.traverse(o => { if (o.isMesh) meshes.push(o); });
    carLease = lease; carModel = instancedSet(meshes);
  }).catch(() => { if (epoch === carEpoch) { carPending = false; carFailed = true; } });
}
function dropCar() {
  if (carModel) { carModel.removeFromParent(); carModel.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); carModel = null; }
  carLease?.release(); carLease = null; carPending = false; carEpoch++;
}
function parkTraffic() {
  for (const c of road) c.on = false;
  // Retire stale submissions together with the logical actors. Their existing
  // leases, poses and held identities are unchanged for the next active tick.
  if (carBody) carBody.visible = false;
  if (carModel) carModel.visible = false;
}
const carM = new THREE.Matrix4(), partM = new THREE.Matrix4(), carQ = new THREE.Quaternion(), carAt = V3(), carScale = V3(), ONE = V3(1, 1, 1), HIDE = V3();
function tickTraffic(dt, quality) {
  carBody ||= carPlaceholder();
  loadCar(quality);
  const step = Math.min(dt, .1), me = G.player?.body?.p;
  for (const c of road) c.on = !c.held && !(quality === 0 && c.extra);
  for (let i = 0; i < road.length; i++) {
    const c = road[i];
    if (!c.on) continue;
    const q = P.trafficPose(c.loop, c.s, c.pose);
    // yield to whatever is ahead; of two cars that see each other, the lower-numbered one goes
    const blocked = (me && Math.abs(me.y - P.DECK) < 2.5 && P.inWay(q, me.x, me.z)) ||
      (G.vehicles || []).some(v => v.zone === 'city' && Math.abs(v.pos.y - P.DECK) < 3 && P.inWay(q, v.pos.x, v.pos.z, 10, 2.8)) ||
      road.some((o, j) => o !== c && o.on && P.inWay(q, o.pose.x, o.pose.z) && !(j > i && P.inWay(o.pose, q.x, q.z)));
    c.v = blocked ? 0 : Math.min(SPEED, c.v + step * 6);
    c.s += c.v * step;
    P.trafficPose(c.loop, c.s, c.pose);
    const along = Math.abs(c.pose.dx) > .5, hx = along ? 1.95 : 1.08, hz = along ? 1.08 : 1.95;
    c.box.x0 = c.pose.x - hx; c.box.x1 = c.pose.x + hx; c.box.z0 = c.pose.z - hz; c.box.z1 = c.pose.z + hz;
  }
  const shown = carModel || carBody;
  carBody.visible = !carModel; if (carModel) carModel.visible = true;
  road.forEach((c, i) => {
    carQ.setFromAxisAngle(UP, Math.atan2(-c.pose.dx, -c.pose.dz));
    carM.compose(carAt.set(c.pose.x, P.DECK, c.pose.z), carQ, c.on ? ONE : HIDE);
    for (const inst of shown.children) inst.setMatrixAt(i, partM.multiplyMatrices(carM, inst.userData.base));
  });
  // Bounds are derived from every submitted matrix, including promoted/held
  // actors' zero-scale slots. The normal renderer frustum can now reject whole
  // off-camera parts without changing their geometry, pose or simulation.
  for (const inst of shown.children) { inst.instanceMatrix.needsUpdate = true; inst.computeBoundingSphere(); }
}
// Transport promotion (transport-city.js): lend one lane car to the player's drivable copy, then take it back.
export function nearestRoadCar(x, z, r) {
  let best = null, d = r;
  for (const c of road) { if (!c.on || c.held) continue; const k = Math.hypot(c.pose.x - x, c.pose.z - z); if (k < d) { d = k; best = c; } }
  return best && { x: best.pose.x, z: best.pose.z, y: P.DECK, yaw: Math.atan2(-best.pose.dx, -best.pose.dz), hold: () => { best.held = true; best.v = 0; }, release: () => { best.held = false; } };
}
export const trafficState = () => road.filter(c => c.on).map(c => ({ x: c.pose.x, z: c.pose.z, dx: c.pose.dx, dz: c.pose.dz, v: c.v }));

// ---------------------------------------------------------------- air traffic round the quarter
let cars = null;
function airCars() {
  const geos = trafficGeos().slice(0, 2), out = geos.map(g => [new THREE.InstancedMesh(g.lit, mats.lit, 6), new THREE.InstancedMesh(g.glow, mats.glow, 6)]);
  for (const [lit, glowing] of out) { for (let i = 0; i < 6; i++) lit.setColorAt(i, new THREE.Color([0x2e3140, 0x8a889c, 0x45217a, 0x3a3d4c, 0xc4304a, 0xdfe2ff][i])); root.add(lit, glowing); }
  return out;
}
const B = P.BLOCK, lap = [[B.x0 - 30, B.z0 - 30], [B.x1 + 30, B.z0 - 30], [B.x1 + 30, B.z1 + 30], [B.x0 - 30, B.z1 + 30]];
const m4 = new THREE.Matrix4(), rot = new THREE.Quaternion(), UP = V3(0, 1, 0), at = V3(), size = V3(1.3, 1.3, 1.3);
function tickCars() {
  cars ||= airCars();
  const legs = lap.map((a, i) => [a, lap[(i + 1) % 4], Math.hypot(lap[(i + 1) % 4][0] - a[0], lap[(i + 1) % 4][1] - a[1])]), L = legs.reduce((n, l) => n + l[2], 0);
  cars.forEach(([lit, glowing], t) => {
    for (let i = 0; i < 6; i++) {
      const dir = t ? -1 : 1; let d = (((i * L / 6 + t * 130 + dir * G.time * (24 + t * 7)) % L) + L) % L, leg = legs[0];
      for (const l of legs) { if (d <= l[2]) { leg = l; break; } d -= l[2]; }
      const [a, b, len] = leg, k = d / len, dx = (b[0] - a[0]) / len * dir, dz = (b[1] - a[1]) / len * dir;
      rot.setFromAxisAngle(UP, Math.atan2(-dx, -dz)); m4.compose(at.set(a[0] + (b[0] - a[0]) * k, 214 + t * 14, a[1] + (b[1] - a[1]) * k), rot, size);
      lit.setMatrixAt(i, m4); glowing.setMatrixAt(i, m4);
    }
    lit.instanceMatrix.needsUpdate = glowing.instanceMatrix.needsUpdate = true;
    lit.computeBoundingSphere(); glowing.computeBoundingSphere();
  });
}

// ---------------------------------------------------------------- interactions
let handles = [];
const onFoot = () => G.mode === 'foot' ? 'city' : '';
function handle(pos, r, label, f, extra = {}) {
  const h = { pos: V3(...pos), r, f, ...extra };
  Object.defineProperty(h, 'zone', { get: extra.when ? () => extra.when() ? onFoot() : '' : onFoot, configurable: true });
  Object.defineProperty(h, 'label', typeof label === 'function' ? { get: label } : { value: label });
  h.remove = () => { const i = G.handles.indexOf(h); if (i >= 0) G.handles.splice(i, 1); };
  G.handles.push(h); handles.push(h); return h;
}
let liftEpoch=0;
function lift(to) {
  if (G.mode !== 'foot' || G.zone !== 'city') return;
  const epoch=++liftEpoch, body=G.player.body, from=body.p.clone();
  audio.sfx('dock');
  ui.fade(true, .25).then(faded => {
    if(faded===false || epoch!==liftEpoch)return;
    if(G.mode==='foot' && G.zone==='city' && G.player.body===body && body.p.distanceTo(from)<3) G.api.placeAtPoint(...to);
    ui.fade(false,.4);
  });
}
function lines(who, pages) { ui.choose({ name: who, sub: '', text: pages, opts: [{ t: 'Leave it there', f: () => ui.close() }] }); }
export function meditate() {
  G.player.hp = G.player.maxHp; G.player.energy = 0;
  unlock('tacet_house');
  const attuned=attuneEquipped();if(attuned.ok){G.api.save?.();ui.toast(attuned.name+' · Attunement '+attuned.rank+'/3','good');}
  lines('Meditation cell', 'You sit where many others have sat. Somewhere under the floor the water is still moving. For a while the only thing you have to do is hear it.');
}
function initHandles() {
  if (handles.length) return;
  for (const l of P.LIFTS) {
    const up = l.head[1] > l.foot[1], color = 0x46e8ff;
    handle(l.foot, 2.4, `${l.name}: ${up ? 'up' : 'down'} to the ${l.level}`, () => lift(l.head), { lift: color, kind: 'lift', peer: V3(...l.head) });
    handle(l.head, 2.4, `${l.name}: ${up ? 'down' : 'up'} to the street`, () => lift(l.foot), { lift: color, kind: 'lift', peer: V3(...l.foot) });
  }
  for (const stop of P.TRAM_STOPS) {
    const r = stop.station.platform, mid = [(r.x0 + r.x1) / 2, P.TRANSIT, (r.z0 + r.z1) / 2];
    handle(mid, 8, () => {
      const st = P.tramState(G.time);
      return st.at?.id === stop.id ? 'Board the Concord Line · choose a stop' : `Concord Line: next car in about ${Math.max(1, nextCarIn(stop) ?? 1)} s`;
    }, () => chooseStop(stop), { when: () => !ride });
  }
  // rides carry their own prompt at the seat
  const off = handle([0, 0, 0], 4, () => { const s = P.tramState(G.time).at; return s ? `Get off at ${s.name}` : ''; }, () => { const s = P.tramState(G.time).at; if (s) alight(s); }, { when: () => !!ride && !!P.tramState(G.time).at });
  Object.defineProperty(off, 'pos', { get: () => G.player.pos });
  for (const s of P.SEALS) handle([(s.x0 + s.x1) / 2 + (s.id === 'meditation' ? 2 : 0), P.DECK, (s.z0 + s.z1) / 2 - (s.id === 'training' ? 2 : 0)], 3, `${s.name}: the door is sealed`,
    () => lines('Sealed door', 'There is no handle on this side. It was built to open for one of their own. You have not heard enough yet.'), { when: sealed });
  handle([-1815, P.DECK, -1122], 3, 'Sit and listen', meditate, { when: () => !sealed() });
  handle([-1760, P.DECK, -1073], 4, 'Stand in the training ring', () => { unlock('tacet_house'); lines('Training ring', 'Eight posts, worn bright at shoulder height. Whoever trained here struck them ten thousand times and never once hard enough to mark the floor.'); }, { when: () => !sealed() });
  handle([-1717.8, P.DECK, -1122], 2.5, 'Examine the archive stones', () => { unlock('tacet_house'); lines('Archive desk', ['Rows of tuned stones and alloy rods sit in niches. No inscription tells you what they mean.', 'A visitor has left a handwritten note: the stones sound different when the room grows quiet.']); });
  handle([-1760, P.DECK, -1117], 3, 'The sounding bowl', () => { unlock('tacet_house'); audio.sfx('ring'); lines('Sounding bowl', 'You touch the rim. It rings for longer than the size of the hall should allow.'); });
  handle([-1440, P.DECK + 1, -1447], 3, 'Read the roll of votes', () => lines('Assembly lectern', 'The Sovereign Act is at the top of the roll. In favour, four hundred and six. Against, none recorded. Absent, one hundred and ninety, with no reason given.'));
  for (const s of P.COUNTERS) handle(s.at, 2.6, `Browse ${s.name}`, () => G.api.shop(s.merchant));
}

export function releaseMetro() {
  liftEpoch++;
  for (const d of [...near.keys()]) unloadDistrict(d);
  for (const s of slots.values()) swapOut(s);
  dropCar(); parkTraffic();
  ride = null;
}
let slotTick = 0;
export function updateMetro(eye, dt, quality = G.quality) {
  if (!skyline) return;
  initHandles();
  const d = Math.hypot(eye.x - CENTRE.x, eye.z - CENTRE.z, eye.y - CENTRE.y);
  root.visible = d < 7000;
  const reach = quality === 0 ? 700 : 950;
  // one district a frame, so arriving never stalls on all of them at once
  if (d < reach) { const next = ['deck', 'concord', 'tacet', 'legation', 'lower'].find(k => !near.has(k)); if (next) loadDistrict(next); }
  else if (d > reach + 250 && near.size) for (const k of [...near.keys()]) unloadDistrict(k);
  if (stand.near) stand.near.visible = d < 1100;
  if (d < 900) { tickDoors(); if ((slotTick -= dt) <= 0) { slotTick = .5; tickSlots(eye, quality); } }
  if (d < 900) tickTraffic(dt, quality); else { parkTraffic(); for(const s of slots.values()) if(s.lease||s.pending) swapOut(s); }
  tram ||= tramCar();
  tram.visible = d < 2500;
  if (tram.visible) { const { q } = seat(); tram.position.set(q.x, P.TRANSIT, q.z); tram.rotation.y = Math.atan2(q.dx, q.dz); }
  if (d < 1600) tickCars();
  if (cars) for (const pair of cars) for (const m of pair) m.visible = d < 1600;
}
export const metroStats = () => ({
  near: near.size, skyline: !!skyline,
  assetSlots: [...slots].filter(([,s])=>s.inst).map(([id])=>id),
  details: [...slots.values()].filter(s=>s.detail?.group).map(s=>s.detail.id),
  assetTriangles: spent(false)+spent(true), kitTriangles: spent(true),
  meshes: (() => { let n = 0; root.traverse(o => { if (o.isMesh) n++; }); return n; })(),
  triangles: (() => { let n = 0; root.traverse(o => { if (o.isMesh) n += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); }); return Math.round(n); })(),
});

// ---------------------------------------------------------------- map
export const inQuarter = (x, z) => x >= B.x0 && x <= B.x1 && z >= B.z0 && z <= B.z1;
export function metroMap(layerOf) {
  return P.MARKERS.map(m => { const p = V3(...m.p); return { id: m.id, name: m.name, x: p.x, y: p.y, z: p.z, p, layer: layerOf(p.y), kind: 'place', noTaxi: true, blurb: m.level ? `${m.level}. ${m.blurb}` : m.blurb, pedestrian: true }; });
}
export function metroRoadMap(layerOf) {
  const street = P.STREETS.map(s => {
    const along = s.x1 - s.x0 > s.z1 - s.z0;
    return { name: s.name, layer: layerOf(P.DECK), points: along ? [[s.x0, (s.z0 + s.z1) / 2], [s.x1, (s.z0 + s.z1) / 2]] : [[(s.x0 + s.x1) / 2, s.z0], [(s.x0 + s.x1) / 2, s.z1]] };
  });
  return [...street,
    { name: 'Concord Line', layer: layerOf(P.TRANSIT), points: [...P.TRAM_LOOP, P.TRAM_LOOP[0]], pedestrian: true },
    { name: 'Plaza upper walk', layer: layerOf(P.UPPER), points: [[-1545, -1497], [-1545, -1380], [-1475, -1380], [-1475, -1225], [-1440, -1225], [-1440, -1092]], pedestrian: true },
    { name: 'Tally Walk', layer: layerOf(P.LOWER), points: [[-1558, -1280], [-1322, -1280]], pedestrian: true },
  ];
}
// Walking directions inside the quarter, through lifts where the levels differ. Null where the game's own routing does.
export function metroDirections(me, q) {
  if (G.zone !== 'city' || q.x == null || !inQuarter(q.x, q.z) || me.indoors) return null;
  const to = { x: q.x, y: q.y ?? P.DECK, z: q.z };
  // the player's marker stands on the ground; map entries give the surface itself
  const from = { x: me.x, y: me.y - (G.mode === 'foot' ? 1.1 : 0), z: me.z };
  // at the wheel, the Concord Road and the streets are the way in (js/surface-network.js)
  if (G.mode === 'drive') return null;
  if (!inQuarter(me.x, me.z) || G.mode !== 'foot') {
    // External map selections must use the same clearance-aware surface
    // connector as local destinations before falling back to travel advice.
    if(q.id?.startsWith('metro:')){const route=surfaceDirections(me,q);if(route)return route;}
    const s = P.surfaceAt(to.x, to.y, to.z); if (!s || s.id === 'deck') return null;
    const l = P.LIFTS.find(k => P.surfaceAt(...k.head)?.id === s.id);
    return l ? { steps: ['Get to the Dominion Quarter by the Concord Road from Halden, by air or by sky-taxi.', `Take the ${l.name} ${l.head[1] > l.foot[1] ? 'up' : 'down'} to the ${l.level}.`], legs: [] } : null;
  }
  const r = P.metroRoute(from, to);
  if (!r && sealed() && /^metro:(meditation|training)$/.test(q.id)) return { steps: ['The inner door is sealed. You have not heard enough to open it.'], legs: [] };
  return r && { steps: r.steps, legs: r.legs.map(l => ({ place: P.placeOf(l.pts[0][0], l.pts[0][1]), pts: l.pts })) };
}
