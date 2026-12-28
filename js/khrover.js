// The Dustrunner: a six-wheeled frontier runabout. Pure content (geometry and numbers), like ships.js — no engine imports.
import { THREE, V3, Kit, mats } from './core.js';
import { registerGround } from './ground.js';
import { height, axisDist, EDGE } from './khland.js';

export const ROVER = {
  name: 'Dustrunner', r: 3.1, half: [1.55, 2.75], rest: .74, cam: 7.2, seatY: 1.28,
  max: 30, boost: 46, boostTime: 4.5, accel: 6.5, turn: 2.35, regen: .22, roll: 1.2,
  missiles: 0, guns: [], engines: [], hold: 0, space: false, patch: 0, parkHeight: 3.4,
};
export const ROVER_HOME = { pos: [16, 0, -26], yaw: -1.6 }; // clear of the existing yard fence/tarp boxes
export const WHEEL_R = .56; const WHEEL_W = .34;

// -> { group, wheels:[6 meshes], chassis }. Wheels are separate meshes so they can spin and steer.
export function buildRover(color = 0xb08a5a) {
  const g = new THREE.Group(), K = new Kit(), dark = 0x2a241e, iron = 0x6a6058, glass = 0x3a4248;
  // chassis tub, tapered nose, flat deck
  K.wedge(0, .62, .15, 1.9, .62, 3.9, .62, .82, color, { dy: .1 });
  K.box(0, .95, -1.05, 1.7, .26, 1.5, 0x8a7558, { flat: true });            // deck
  K.taper(0, .46, 1.75, 1.3, .5, .9, .55, .55, color, { flat: true });       // nose taper
  K.box(0, .62, -1.95, 1.86, .9, .18, 0x8a7558, { flat: true });            // tailgate
  for (const s of [-1, 1]) { K.box(s * .97, .78, 0, .14, .5, 3.6, iron, { flat: true }); }   // sills
  // roll cage
  for (const s of [-1, 1]) { K.cyl(s * .8, 1.55, -.1, .06, .06, 1.7, iron, { seg: 6 }); K.box(s * .8, 1.1, -.9, .1, 2.1, .1, iron); K.box(s * .8, 1.1, .75, .1, 1.9, .1, iron); }
  K.box(0, 1.95, -.1, 1.65, .12, 1.65, iron); K.box(0, 1.1, -.9, 1.65, .12, .1, iron);
  // windscreen and seats
  K.wedge(0, 1.25, .95, 1.5, .62, .06, 1, .55, glass, { flat: true, dy: -.05 });
  for (const s of [-1, 1]) { K.box(s * .4, .96, .1, .4, .24, .9, 0x4a3a2c, { flat: true }); K.box(s * .4, 1.2, -.3, .4, .3, .16, 0x4a3a2c, { flat: true }); }
  // headlamps, roof rack, water drums, aerial
  for (const s of [-1, 1]) K.cyl(s * .55, .55, 2.05, .13, .13, .1, 0xffe6a0, { rx: Math.PI / 2, glow: 2.4, seg: 8 });
  for (let i = 0; i < 3; i++) K.box(-.5 + i * .5, 1.1, -1.05, .42, .3, 1.3, [0xc48a4a, 0x9a8a68, 0xb59a78][i], { flat: true });
  K.cyl(.75, 1.35, -1.55, .22, .24, .55, 0x8a6a4c, { seg: 10 }); K.cyl(.75, 1.35, -.65, .22, .24, .55, 0x8a6a4c, { seg: 10 });
  K.cyl(-.95, 2.6, -.9, .015, .02, 1.5, dark, { seg: 4 }); K.box(-.95, 3.35, -.9, .16, .16, .02, 0xd94a3a);
  for (const s of [-1, 1]) K.wedge(s * .62, .5, -2.05, .5, .55, .5, .4, .5, color, { ry: Math.PI });   // rear flares
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.box(sx * 1.05, .3, sz * 1.5, .32, .32, .5, iron, { flat: true }); // mid-axle housings

  const chassis = K.build({ mat: mats.hull }); g.add(chassis);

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
  let disposed = false;
  return { group: g, wheels, chassis, dispose() {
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
