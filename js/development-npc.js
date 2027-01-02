// Explicit opt-in bridge for development MCP station definitions. The caller
// owns placement, lifecycle and persistence, just as for addStation itself.
import { addStation } from './crowd.js';

export function placeDevelopmentNpc(place, definition) {
  const request = definition?.request, station = definition?.integration?.station, p = request?.placement;
  if (!place || !Array.isArray(place.people) || definition?.version !== 1 ||
      !['civilian', 'military'].includes(request?.kind) || definition?.asset?.id !== 'townsfolk' ||
      typeof request.id !== 'string' || !/^[a-z][a-z0-9-]{0,39}$/.test(request.id) ||
      typeof request.location !== 'string' || place.id !== request.location ||
      !station || !p || typeof request.name !== 'string' || !request.name ||
      request.name.length > 80 || typeof request.occupation !== 'string' || !request.occupation || request.occupation.length > 80 ||
      !Number.isInteger(request.seed) || request.seed < 0 || request.seed > 0xffffffff ||
      station.name !== request.name || station.job !== request.occupation || station.seed !== request.seed ||
      !['x', 'y', 'z', 'yaw'].every(k => Number.isFinite(p[k]) && p[k] === station[k]) ||
      ['x', 'y', 'z'].some(k => Math.abs(p[k]) > 100000) || Math.abs(p.yaw) > 7) {
    throw new Error('Invalid development NPC station definition');
  }
  return addStation(place, { name: station.name, job: station.job, seed: station.seed,
    x: station.x, y: station.y, z: station.z, yaw: station.yaw });
}
