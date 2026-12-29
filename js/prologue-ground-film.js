// Ashwater presentation follows the existing checkpoints and dialogue.
// This layer has no collisions, checkpoint writes, or input/camera ownership.
import { THREE, V3 } from './core.js';
import { animatePerson } from './people.js';
import { audio } from './audio.js';

const GUIDE_MARK = Object.freeze([27, 103]);
const TALLY_MARK = Object.freeze([25.2, 97.6]);
const RELAY_MARK = Object.freeze([25, 85]);
const marks = { landing: GUIDE_MARK, walk: TALLY_MARK, survey: TALLY_MARK };
const DISCONNECTED = 0x332b1c, LISTENING = 0x947450;
const angleDelta = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function mountAshwaterPresentation(relay, operator, consoleAt, height, initialStage,
  { play = (name, options) => audio.cue?.(name, options), reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)') } = {}) {
  const indicator = new THREE.Mesh(new THREE.BoxGeometry(.10, .024, .05),
    new THREE.MeshBasicMaterial({ color: DISCONNECTED }));
  indicator.name = 'ashwater-listening-indicator';
  const location = consoleAt.clone().add(V3(0, 1.138, -.56));
  indicator.position.copy(location); relay.add(indicator);
  operator.name = 'ashwater-relay-operator';
  const [x0, z0] = initialStage === 'walk' ? GUIDE_MARK : marks[initialStage] ?? RELAY_MARK;
  operator.position.set(x0, height(x0, z0), z0);

  let listening = false, stopCue = null, ended = false;
  function stop() {
    try { stopCue?.(); } catch { /* Continue cleanup after interrupted audio. */ }
    stopCue = null;
  }

  return {
    beginListening() {
      if (ended || listening) return;
      listening = true; indicator.material.color.setHex(LISTENING);
      // A quiet note beneath the existing line. The green receipt lamp
      // stays dark while the player reads about the unanswered count.
      try { stopCue = play('sense', { position: location, volume: .31, channel: 'effects', range: 16 }); } catch { /* Audio is optional. */ }
    },
    cancelListening() {
      if (!listening) return;
      stop(); listening = false; indicator.material.color.setHex(DISCONNECTED);
    },
    update(dt, stage, viewer, talking) {
      if (ended) return;
      const seconds = Math.min(.1, Math.max(dt, 0)), still = reduced?.matches;
      const [x, z] = marks[stage] ?? RELAY_MARK;
      const pos = operator.position, dx = x - pos.x, dz = z - pos.z;
      const distance = Math.hypot(dx, dz), speed = still || distance < .03 ? 0 : Math.min(1.48, distance * 2.9);
      const travelled = Math.min(distance, speed * seconds);
      if (travelled) {
        pos.x += travelled * dx / distance; pos.z += travelled * dz / distance;
        pos.y = height(pos.x, pos.z);
      }
      const yaw = speed > 0 ? Math.atan2(dx, dz) : Math.atan2(viewer.x - pos.x, viewer.z - pos.z);
      if (!still) operator.rotation.y += angleDelta(operator.rotation.y, yaw) * Math.min(1, seconds * 5);
      animatePerson(operator, { speed, talk: talking && !still, pitch: listening ? -.17 : 0 }, still ? 0 : seconds);
    },
    dispose() {
      if (ended) return;
      ended = true; stop();
      indicator.removeFromParent(); indicator.geometry.dispose(); indicator.material.dispose();
    },
  };
}
