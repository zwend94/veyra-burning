// Six unnamed host hulls for evaluating the optional fitting assemblies.
// Hulls use the existing ship cache and do not own its shared geometry.
import { buildShip } from './ships.js';
import { acquireSpacecraftAssembly } from './spacecraft-components.js';

export const SPACECRAFT_DEMONSTRATIONS = Object.freeze({
  civilian: { hull: 'shuttle', fittingScale: 0.1 },
  industrial: { hull: 'barge', fittingScale: 0.18 },
  scientific: { hull: 'finch', fittingScale: 0.1 },
  luxury: { hull: 'shuttle', fittingScale: 0.1 },
  commercial: { hull: 'freighter', fittingScale: 0.18 },
  patrol: { hull: 'lancet', fittingScale: 0.1 },
});

export async function acquireSpacecraftDemonstration(id, { build = buildShip, acquire = acquireSpacecraftAssembly, acquireAsset } = {}) {
  const definition = SPACECRAFT_DEMONSTRATIONS[id];
  if (!definition) throw new Error(`Unknown spacecraft demonstration: ${id}`);
  const hull = build(definition.hull);
  const fittings = await acquire(id, { acquire: acquireAsset });
  try {
    fittings.group.scale.setScalar(definition.fittingScale);
    hull.add(fittings.group);
  } catch (error) {
    fittings.release();
    throw error;
  }
  let released = false;
  return { group: hull, release() {
    if (released) return;
    released = true;
    hull.removeFromParent();
    fittings.release();
  } };
}
