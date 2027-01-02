import assert from 'node:assert/strict';
import { claimEntityMarker } from '../js/hud-markers.js';

const zone = 'kharuun', mk = () => ({ alive: true, zone }), raider = mk(), drone = mk();
const frame = (authored, ordinary, area = zone) => {
  const seen = new Set();
  return [...authored, ...ordinary].filter(e => claimEntityMarker(seen, e, area));
};
assert.equal(frame([raider, drone], [raider, drone]).length, 2);
assert.equal(frame([raider, drone], [raider, drone, undefined]).length, 3, 'entity dedupe never suppresses a location objective');
raider.alive = false;
assert.deepEqual(frame([raider, drone], [raider, drone]), [drone]);
drone.removed = true;
assert.deepEqual(frame([raider, drone], [raider, drone]), []);
const retry = [mk(), mk()];
assert.deepEqual(frame(retry, retry), retry, 'new living entities get a new indicator each');
assert.deepEqual(frame(retry, retry, 'space'), [], 'transition removes offworld markers');
console.log('HUD identity: duplicate sources, distinct actors, objective retention, defeat, despawn, retry and zone change passed');
