import { createAmbientStories } from './ambient-stories.js';

const freightTypes = new Set(['barge', 'freighter', 'mule']);
const stationPlaces = new Set(['zenith', 'spindle', 'cinder']);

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
    const vessel = mode === 'fly' ? (freightTypes.has(type) ? 'freighter' : 'small') : undefined;
    const room = stationPlaces.has(id) ? 'station' : undefined;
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
