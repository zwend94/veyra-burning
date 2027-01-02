// Builds a definition with the game's own character code: people.js for the
// body and clothes, equipment-appearance.js for worn items. Nothing here draws
// its own meshes, so what validates here is what the game would build.
import { makePerson, disposeHeroBlade } from '../../js/people.js';
import { syncEquipmentAppearance, disposeEquipment } from '../../js/equipment-appearance.js';
import { APPAREL, toLook } from './schema.js';

// makePerson uses shared template/backing caches. Only the rig's owned blade,
// figure lease, animated cloth clone and equipment may be released.
const released=new WeakSet(), looks=new Set(), MAX_LOOKS=128;
export function disposeForgeRig(rig){
  if(!rig||released.has(rig))return;released.add(rig);
  rig.removeFromParent();disposeEquipment(rig);disposeHeroBlade(rig);
  if(rig.userData.cloth)rig.userData.j?.hips?.children[0]?.geometry?.dispose();
}
export function assemble(def, items) {
  const look=toLook(def),key=JSON.stringify(look);
  // Arbitrarily many model repairs must not fill the game's shared template
  // cache inside this local tool. Export and restart to author another batch.
  if(!looks.has(key)&&looks.size>=MAX_LOOKS)throw new Error('Forge look cache full; export and restart this local tool');
  looks.add(key);
  const rig = makePerson(look), worn = def.wardrobe || {};
  try{
    const equipped = slot => APPAREL.includes(slot) && worn[slot] && worn[slot] !== 'none' ? items[worn[slot]] : null;
    syncEquipmentAppearance(rig, equipped, id => items[id]);
    rig.name = 'forge-' + def.id;
    return rig;
  }catch(e){disposeForgeRig(rig);throw e;}
}

export function measure(rig) {
  let meshes = 0, triangles = 0;
  rig.traverse(o => { if (!o.isMesh) return; meshes++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; });
  return { meshes, triangles: Math.round(triangles), equipment: Object.keys(rig.userData.equipment || {}).length };
}

// Triangle ceiling: the largest named cast figure the game already builds, plus 25%.
let ceiling = 0;
export function triangleCeiling(looks) {
  if (ceiling) return ceiling;
  for (const l of looks) { const r = makePerson(l); try{ceiling = Math.max(ceiling, measure(r).triangles);}finally{disposeForgeRig(r);} }
  return ceiling = Math.round(ceiling * 1.25);
}

// Builds, measures and checks the result. Returns errors in the same shape as schema checks.
export function assemblyCheck(def, items, limit) {
  let rig;
  try {
    rig = assemble(def, items);const m = measure(rig), errors = [];
    const want = APPAREL.filter(s => def.wardrobe?.[s] && def.wardrobe[s] !== 'none').length;
    if (m.equipment !== want) errors.push({ path: 'wardrobe', msg: `${want} items chosen but ${m.equipment} fitted` });
    if (limit && m.triangles > limit) errors.push({ path: 'look', msg: `${m.triangles} triangles, over the ${limit} character ceiling` });
    if (!rig.userData.j?.head) errors.push({ path: 'look', msg: 'rig has no head joint' });
    return { ok: !errors.length, errors, metrics: m };
  } catch (e) {
    return { ok: false, errors: [{ path: '', msg: 'game builder failed: ' + e.message }], metrics: null };
  }finally{disposeForgeRig(rig);}
}
