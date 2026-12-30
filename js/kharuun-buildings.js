// Kharuun places held as buildings: the same rows, placement and collision the
// library models had, now solid from mount, with plain stand-ins until loaded.
import { THREE } from './core.js';
import { zoneRoot } from './world.js';
import { placedBoxes, restHeight } from './asset-places.js';
import { defineBuilding, mountBuilding } from './building.js';
import { createMountScope } from './world-lifecycle.js';
import { KPOS, height } from './khland.js';
import { KHARUUN_PLACES, COPPER_INTERIOR_PLACES } from './khdressing.js';

// Each model's manifest box; tests/building.mjs holds these to the manifest.
const BOX = Object.freeze({
  'kharuun-hab': [-2.91, 0, -2.91, 2.91, 4.05, 3.839],
  'kharuun-stall': [-1.5, 0, -.82, 1.5, 2.52, 1.02],
  'witness-terminal': [-.325, 0, -.27, .325, .957, .282],
  'cargo-crate': [-.606, 0, -.406, .606, .816, .412],
  'pump-skid': [-1.1, 0, -.45, 1.1, 1.25, .45],
});
function solidOf(row) {
  const [x, z] = row.at;
  const y = row.y ?? restHeight(height, x, z, placedBoxes([BOX[row.id]], [x, 0, z], row.turn)[0]);
  const b = placedBoxes([BOX[row.id]], [x, y, z], row.turn)[0];
  return [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1];
}

const HAB_ROW = KHARUUN_PLACES.find(r => r.id === 'kharuun-hab' && r.at[0] === -48 && r.at[1] === 26);
// Every other surface row stays with the zone's own placeAssets call.
export const KHARUUN_OPEN_PLACES = Object.freeze(KHARUUN_PLACES.filter(r => r !== HAB_ROW));
export const ASHWATER_HAB = defineBuilding({
  id: 'ashwater-west-hab', zone: 'kharuun', at: HAB_ROW.at, y: height(...HAB_ROW.at), turn: HAB_ROW.turn,
  exterior: [HAB_ROW], collision: [solidOf(HAB_ROW)],
});
export const COPPER_LEDGER_INTERIOR = defineBuilding({
  id: 'copper-ledger-rear-room', zone: 'kharuun-orbit', at: [KPOS.x - 5300, KPOS.z + 4300 - 71], y: KPOS.y + 1000 - 49,
  interior: COPPER_INTERIOR_PLACES, interiorRange: 65, collision: COPPER_INTERIOR_PLACES.map(solidOf),
});

// load/update/unload in the shape of orbitDressing. A reload starts clean.
// Stand-ins show only where the model itself would, never as a distant shell.
export function buildingSite(definition, { parent = () => zoneRoot(definition.zone), ...options } = {}) {
  let scope = null, mounted = null, stands = null;
  const [x, z] = definition.at, reach = definition.interior.length ? definition.interiorRange : 240;
  return {
    get mounted() { return mounted; },
    load() {
      if (scope) return;
      scope = createMountScope(definition.id);
      const group = parent();
      stands = new THREE.Group(); stands.visible = false; group.add(stands);
      scope.own(stands, s => s.removeFromParent());
      const material = new THREE.MeshStandardMaterial({ color: 0x8a6a52, roughness: .9 });
      scope.own(material);
      const fallbacks = new Map([...definition.exterior, ...definition.interior].map((row, i) => {
        const [x0, y0, z0, x1, y1, z1] = solidOf(row);
        const geometry = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        stands.add(mesh);
        scope.own(mesh, () => { mesh.removeFromParent(); geometry.dispose(); });
        return [row.fallback ?? row.id, mesh];
      }));
      mounted = mountBuilding(definition, { ...options, parent: group, scope, fallbacks });
    },
    update(dt, eye) {
      if (!mounted || !eye) return;
      stands.visible = Math.hypot(eye.x - x, eye.y - definition.y, eye.z - z) < reach;
      mounted.update(dt, eye);
    },
    unload() { scope?.dispose(); scope = mounted = stands = null; },
  };
}
