// The side of the towers that campaigns and jobs may import: the scene registry, the lift passes and the way to the
// mounted floor. It pulls in nothing from the engine, because missions.js sits inside the module cycle
// safehouse -> liberation -> missions, which interiors.js (and so towers.js) must stay out of. towers.js fills `engine`.
import { FLOORS } from './tower-plan.js';
import { keyHeld } from './spires-state.js';

export const scenes = new Map();
// populate a floor: {id, when?, build(B, T), enter(rm), tick(rm, dt), leave(rm), talk:{key: rm => {}}}; returns a remover
export function addScene(floorId, scene) {
  if (!FLOORS.has(floorId) || !scene?.id) throw new Error('tower scene needs a known floor and an id: ' + floorId);
  const list = scenes.get(floorId) || scenes.set(floorId, new Map()).get(floorId);
  list.set(scene.id, scene);
  return () => list.delete(scene.id);
}
export const isOpen = floorId => { const f = FLOORS.get(floorId); return !!f && (!f.lock || keyHeld(f.lock.key)); };

export const engine = { floorRoom: () => null, goFloor: async () => false, openGate: () => false };
export const floorRoom = () => engine.floorRoom();
export const goFloor = (...a) => engine.goFloor(...a);
export const openGate = (...a) => engine.openGate(...a);
