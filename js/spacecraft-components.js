// Optional exterior fittings for unnamed background vessels. Each entry refers
// to an existing manifest asset and keeps the loader's geometry-sharing lease.
import { THREE } from './core.js';
import { acquireAsset } from './asset-library.js';
import { rowMatrix } from './fleet-detail.js';

export const SPACECRAFT_COMPONENTS = Object.freeze({
  bridge: 'fleet-bridge-tower',
  mast: 'fleet-sensor-mast',
  dish: 'fleet-dish',
  armour: 'fleet-armour-bay',
  radiator: 'fleet-radiator',
  drive: 'fleet-drive-cowl',
  gantry: 'fleet-gantry',
  dome: 'fleet-dome',
  dockingArm: 'docking-arm',
  cargoCrate: 'cargo-crate',
  solarPanel: 'external-kaykit-solarpanel',
  helm: 'station-helm',
});

// Rows use the fleet-detail coordinate convention, in metres. These fittings
// are attached to a host hull; they do not define a flight or collision model.
const assemblies = {
  civilian: [ ['bridge',0,12,-20,'+y',0.5], ['drive',0,0,35,'+z',0.45], ['mast',0,14,5,'+y',0.35] ],
  industrial: [ ['armour',0,10,0,'+y',0.8], ['gantry',-12,4,20,'-x',0.5], ['drive',0,0,35,'+z',0.6], ['dockingArm',12,8,2,'+x',0.45] ],
  scientific: [ ['dome',0,12,-10,'+y',0.6], ['dish',-10,8,10,'+y',0.55], ['mast',10,8,10,'+y',0.5], ['solarPanel',-21,7,6,'+y',3] ],
  luxury: [ ['bridge',0,12,-20,'+y',0.6], ['dome',0,12,10,'+y',0.65], ['drive',0,0,35,'+z',0.45] ],
  commercial: [ ['armour',0,10,-8,'+y',0.65], ['armour',0,10,12,'+y',0.65], ['gantry',-12,4,20,'-x',0.45], ['cargoCrate',2,13,8,'+y',3] ],
  patrol: [ ['bridge',0,12,-20,'+y',0.45], ['radiator',-10,8,10,'+y',0.5], ['radiator',10,8,10,'+y',0.5], ['mast',0,14,0,'+y',0.4] ],
};
export const SPACECRAFT_ASSEMBLIES = Object.freeze(Object.fromEntries(
  Object.entries(assemblies).map(([id,rows])=>[id,Object.freeze(rows.map(Object.freeze))])
));

// The caller owns the returned lease and must release it when the host leaves
// the scene. Asset geometry and materials remain owned by the asset library.
export async function acquireSpacecraftAssembly(id, { acquire = acquireAsset } = {}) {
  if (!Object.hasOwn(SPACECRAFT_ASSEMBLIES,id)) throw new Error(`Unknown spacecraft assembly: ${id}`);
  const rows = SPACECRAFT_ASSEMBLIES[id];
  const group = new THREE.Group();
  group.name = `spacecraft fittings: ${id}`;
  const leases = [];
  let released = false;
  function release() {
    if (released) return;
    released = true;
    group.removeFromParent();
    for (const lease of leases) lease.release();
  }
  try {
    for (const [component, x, y, z, face, scale] of rows) {
      const asset = SPACECRAFT_COMPONENTS[component];
      const lease = await acquire(asset);
      leases.push(lease);
      lease.scene.matrixAutoUpdate = false;
      lease.scene.matrix.copy(rowMatrix([asset, x, y, z, face, scale]));
      group.add(lease.scene);
    }
    return { group, release };
  } catch (error) {
    release();
    throw error;
  }
}
