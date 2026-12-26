// Kharuun, the desert frontier world: the one thing main.js imports to use it. Builds the ground scene and its story
// lazily on arrival, tears both down on departure, and answers the handful of questions the engine needs about it.
import * as THREE from 'three';
import { G, V3 } from './core.js';
import { roots, addProvider, setFloor } from './world.js';
import { height, noise, SITES, KPOS, KR, KTOP, fence } from './khland.js';
import { buildScene } from './khscene.js';
import { createStory } from './khstory.js';
import { createAct2 } from './khact2.js';
import { makeRover, enterRover } from './player.js';
import { registerPlanet } from './universe.js';

let boxes = [], scene = null, story = null, act2 = null, built = false, rover = null, boardHandle = null;
addProvider('kharuun', (x, z, r, out) => { for (const b of boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b); });
setFloor('kharuun', height);

const center = V3(KPOS.x, KPOS.y, KPOS.z);
registerPlanet({
  id: 'kharuun', name: 'Kharuun', zone: 'kharuun', orbit: 'space', top: KTOP, fence, localSky: true,
  center, entryRadius: KR + 500, point: center, skipRadius: KR + 900,
  body: { x: KPOS.x, z: KPOS.z, r: KR, color: 'rgba(214,170,110,.42)' },
  blurb: 'A dry frontier world. Skip to the edge of the air, then dive.',
  load: ensureBuilt, unload: teardown, regions,
  campaign: { update, objective, marker }, relight,
  arrive({ v, e, changeZone, banner }) {
    changeZone('kharuun');
    const kp = pad();
    v.pos.set(kp.x, KTOP - 250, kp.z - 500);
    e.x = -.4;
    G.last = 'ashwater';
    banner('Kharuun', 'Ashwater, and the wide dry country around it');
  },
  depart({ v, e, changeZone, banner }) {
    changeZone('space');
    v.pos.set(KPOS.x, KPOS.y, KPOS.z + KR + 1500);
    e.x = Math.max(e.x, .3);
    banner('Kharuun orbit', 'Dust, and a long way down');
  },
});
// the planet as seen from orbit: banded sand and dark basins, always in the space scene
function globe() {
  const geo = new THREE.IcosahedronGeometry(KR, 24), p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const day = new THREE.Vector3(-.65, .5, .57).normalize(), sand = new THREE.Color(0xc98a52), pale = new THREE.Color(0xe6c08c), rock = new THREE.Color(0x7c3f2a);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / KR, y = p.getY(i) / KR, z = p.getZ(i) / KR;
    const land = noise(x * 3 + y * 2, z * 3 - y * 2), band = noise(y * 9 + x, z * 1.5);
    c.copy(sand).lerp(pale, Math.max(0, Math.min(1, (band - .35) * 2))).lerp(rock, Math.max(0, Math.min(1, (land - .55) * 3))).multiplyScalar(.12 + .88 * Math.max(0, x * day.x + y * day.y + z * day.z)).toArray(col, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true }));
  m.position.copy(center); return m;
}
roots.space.add(globe());

export const pad = () => V3(SITES.pad.x, 0, SITES.pad.z);
export const spawn = () => V3(SITES.spawn.x, 0, SITES.spawn.z);

function regions() {
  const place = (id, name, blurb, pos, pad, spawn, seed) => ({
    id, name, blurb, zone: 'kharuun', x: pos.x, y: pos.y, z: pos.z, pos,
    pads: [pad], spots: { spawn }, nodes: [], links: [], boxes: [], npcs: [], lamps: [], seed,
  });
  const kp = pad();
  return [
    place('ashwater', 'Ashwater', 'A frontier spaceport on a thirsty world.', kp.clone(), kp, spawn(), 909),
    place('wells', 'Verdant Wells', 'Terraced farms fed by one spring, and the steward who counts the water.',
      V3(SITES.wells.x, 0, SITES.wells.z), V3(SITES.wpad.x, 0, SITES.wpad.z), V3(SITES.wspawn.x, 0, SITES.wspawn.z), 910),
  ];
}

export function ensureBuilt() {
  if (built) return; built = true;
  scene = buildScene(); roots.kharuun.add(scene.group); boxes = scene.boxes;
  act2 = createAct2(); story = createStory({ hadda: () => act2?.hadda() });
  const F = G.flags.kharuun ||= { step: 0 };
  if (F.rover) { rover = makeRover(V3(16, 0, -27), -1.6); boardHandle = G.api.interact({ zone: 'kharuun', pos: rover.pos.clone(), r: rover.D.r * .7 + 2.6, label: 'Board the Dustrunner', f: () => enterRover(rover) }); }
}
export function teardown() {
  if (!built) return; built = false;
  story?.dispose(); story = null; act2?.dispose(); act2 = null; scene?.dispose(); scene = null; boxes = [];
  boardHandle?.remove(); boardHandle = null; if (rover) { rover.group.removeFromParent(); const i = G.vehicles.indexOf(rover); if (i >= 0) G.vehicles.splice(i, 1); rover = null; }
}
export function update(dt, cam) {
  if (!built) return; scene.update(dt, cam, G.time); story.update(dt); act2.update(dt); scene.water.visible = G.flags.kharuun?.step >= 5;   // the line runs again
  const F = G.flags.kharuun;
  if (F.rover && (!rover || !G.vehicles.includes(rover))) { boardHandle?.remove(); rover = makeRover(V3(16, 0, -27), -1.6); boardHandle = G.api.interact({ zone: 'kharuun', pos: rover.pos.clone(), r: rover.D.r * .7 + 2.6, label: 'Board the Dustrunner', f: () => enterRover(rover) }); }
  if (rover && boardHandle) { if (rover.parked) boardHandle.pos.copy(rover.pos); else boardHandle.pos.set(1e6, 0, 1e6); }
}
// Sun, fog and sky for the hour; returns the exposure to use. Shares env (city.js) so day and night stay one clock.
export function relight(env, lights, scene3, low) { return built ? scene.light(env, lights, scene3, low) : 1; }
export function objective() { return built ? story.objective() || act2.objective() : null; }
export function marker() { return built ? story.marker() || act2.marker() : null; }
export function lamps() { return scene ? scene.lamps : []; }
