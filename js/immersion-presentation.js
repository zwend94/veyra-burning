import { createAmbientStories } from './ambient-stories.js';

const freightTypes = new Set(['barge', 'freighter', 'mule']);
const stationPlaces = new Set(['zenith', 'spindle', 'cinder']);
const nearDeckPoint = (p, q, radius) => q && Math.abs(p.y - q.y) < 5 && Math.hypot(p.x - q.x, p.z - q.z) < radius;

function roomAt(place, pos) {
  if (!place?.cap) return undefined;
  const spots = place.spots;
  if (nearDeckPoint(pos, spots?.briefCapitalNav, 20)) return 'command';
  if (spots && Object.keys(spots).some(key => key.startsWith('reactor') && nearDeckPoint(pos, spots[key], 13))) return 'engineering';
  if (place.pads?.some(pad => nearDeckPoint(pos, pad, 27))) return 'hangar';
  return place.cap.type === 'station' || stationPlaces.has(place.id) ? 'station' : undefined;
}

// One low-frequency presentation sample over existing HUD state. Geometry,
// travel, objectives, NPC updates and the save snapshot belong to the engine.
export function createImmersionPresentation(audio, announce) {
  const story = createAmbientStories();
  let flags, zone, mode, next = -Infinity;
  return (game, hud, { modal, busyLane }) => {
    const pilot = game.player;
    if (!pilot?.alive || !pilot.pos || !Number.isFinite(game.time)) return;
    if (flags === game.flags && zone === game.zone && mode === hud.mode && game.time < next) return;
    flags = game.flags;
    zone = game.zone;
    mode = hud.mode;
    next = game.time + .25;

    const foot = mode === 'foot';
    const place = foot ? game.api?.placeAt?.(pilot.pos) : null;
    const id = place?.id;
    const type = game.veh?.type;
    const craft = mode === 'fly' ? (freightTypes.has(type) ? 'freighter' : 'small') : undefined;
    const vessel = place?.cap ? 'capital' : craft;
    const room = roomAt(place, pilot.pos);
    const verticalSpeed = game.veh?.vel?.y;
    const phase = mode === 'fly' && hud.alt > (zone === 'city' ? 1450 : 650) && verticalSpeed < -22 ? 'descent' : undefined;
    const underground = !!(place?.under || place?.floor);
    audio.environment?.({ zone, place: id, mode, room, vessel, phase, underground });

    const yaw = hud.heading ?? 0;
    audio.setListener?.(pilot.pos, { x: Math.cos(yaw), y: 0, z: -Math.sin(yaw) });
    const line = story({
      now: game.time, flags, zone, id,
      available: foot && game.story >= 1 && !game.prologueActive && !modal && !busyLane &&
        !game.safe && !game.crossing && !game.skip && !(game.heat >= 1) && !(game.fight > 0),
    });
    if (line) announce(line);
  };
}
