// Explicitly enabled, non-canon fixture. Importing only defines the package.
import { Group } from '../../js/vendor/three/build/three.module.min.js';

export async function loadWorld({ world, signal, acquire }) {
  const orbit = new Group(), surface = new Group();
  orbit.name = world + ':orbit';
  surface.name = world + ':surface';
  const beacon = await acquire('relief-shuttle-high');
  signal.throwIfAborted();
  orbit.add(beacon.scene);
  // The fixture uses the real library for its leased orbit craft. It owns
  // its scene containers and publishes metadata through the pack manifest.
  return {
    value: { orbit, surface },
    dispose() {
      orbit.removeFromParent();
      surface.removeFromParent();
      orbit.clear();
      surface.clear();
    },
  };
}
