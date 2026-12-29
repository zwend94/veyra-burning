// The Dustrunner: a six-wheeled frontier runabout. Pure content (geometry and numbers), like ships.js — no engine imports.
import { G, THREE, V3, Kit, mats } from './core.js';
import { registerGround } from './ground.js';
import { height, axisDist, EDGE } from './khland.js';
import { authorLocalRoverShell, legacyRoverVariant, groundChassisQuality } from './vehicle-ground-fidelity.js';

export const ROVER = {
  name: 'Dustrunner', r: 3.1, half: [1.55, 2.75], rest: .74, cam: 7.2, seatY: 1.28,
  max: 30, boost: 46, boostTime: 4.5, accel: 6.5, turn: 2.35, regen: .22, roll: 1.2,
  missiles: 0, guns: [], engines: [], hold: 0, space: false, patch: 0, parkHeight: 3.4,
};
export const ROVER_HOME = { pos: [16, 0, -26], yaw: -1.6 }; // clear of the existing yard fence/tarp boxes
export const WHEEL_R = .56; const WHEEL_W = .34;

// -> { group, wheels:[6 meshes], chassis }. Wheels are separate meshes so they can spin and steer.
export function buildRover(color = 0xb08a5a, variant=legacyRoverVariant(color), q=G.quality) {
  const g = new THREE.Group(), makeChassis = level => { const k=new Kit();authorLocalRoverShell(k,variant,color,level);return k.build({mat:mats.hull}); };
  const chassis = makeChassis(q); g.add(chassis);

  const wm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  const tyre = new Kit(); tyre.cyl(0, 0, 0, WHEEL_R, WHEEL_R, WHEEL_W, 0x1c1a18, { seg: 12 }); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; tyre.box(Math.cos(a) * WHEEL_R, 0, Math.sin(a) * WHEEL_R, .05, WHEEL_W * 1.02, .14, 0x100f0e, { ry: -a }); } tyre.cyl(0, 0, 0, WHEEL_R * .42, WHEEL_R * .42, WHEEL_W * 1.03, 0x8a8278, { seg: 8 });
  const tg = tyre.build({ mat: wm, cast: false }); tg.rotation.z = Math.PI / 2;
  // Object3D.clone serializes userData. The temporary Kit mesh pointers
  // would copy the entire tyre geometry into each wheel's JS metadata.
  delete tg.userData.lit; delete tg.userData.glow;
  const wheels = [[-1.05, .6, 1.55], [1.05, .6, 1.55], [-1.12, .56, -.1], [1.12, .56, -.1], [-1.05, .58, -1.55], [1.05, .58, -1.55]].map(([x, y, z]) => {
    const w = tg.clone(true); w.position.set(x, y, z); g.add(w); return w;
  });
  // Wheels share the tyre geometry; materials from mats are shared across
  // the whole game and must not be disposed with this model.
  const geometry = new Set();
  g.traverse(o => { if (o.geometry) geometry.add(o.geometry); });
  let disposed = false; const swap=groundChassisQuality(chassis,geometry,makeChassis,q);
  return { group: g, wheels, chassis, setVisualQuality(next){return !disposed&&swap(next);}, dispose() {
    if (disposed) return; disposed = true;
    for (const geo of geometry) geo.dispose();
    wm.dispose();
  } };
}

// Content owns its model and wheel motion; Kharuun supplies continuous terrain.
registerGround('kharuun', 'rover', {
  spec: ROVER, build: buildRover, continuous: true, support: (x, z) => axisDist(x, z) <= EDGE ? height(x, z) : null,
  animate: (v, speed, dt) => { for (const w of v.wheels) w.rotation.x -= speed * dt / WHEEL_R; },
});
