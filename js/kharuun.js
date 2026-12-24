// Kharuun, the desert frontier world: the one thing main.js imports to use it. Builds the ground scene and its story
// lazily on arrival, tears both down on departure, and answers the handful of questions the engine needs about it.
import { G, V3 } from './core.js';
import { roots, addProvider, setFloor } from './world.js';
import { height, SITES, KPOS, KR, KTOP } from './khland.js';
import { buildScene } from './khscene.js';
import { createStory } from './khstory.js';
import { makeRover, enterRover } from './player.js';

let boxes = [], scene = null, story = null, built = false, rover = null, boardHandle = null;
addProvider('kharuun', (x, z, r, out) => { for (const b of boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b); });
setFloor('kharuun', height);

export const PLANET = { pos: V3(KPOS.x, KPOS.y, KPOS.z), r: KR, top: KTOP, name: 'Kharuun' };
export const pad = () => V3(SITES.pad.x, 0, SITES.pad.z);
export const spawn = () => V3(SITES.spawn.x, 0, SITES.spawn.z);

export function ensureBuilt() {
  if (built) return; built = true;
  scene = buildScene(); roots.kharuun.add(scene.group); boxes = scene.boxes;
  story = createStory();
  const F = G.flags.kharuun ||= { step: 0 };
  if (F.rover) { rover = makeRover(V3(16, 0, -27), -1.6); boardHandle = G.api.interact({ zone: 'kharuun', pos: rover.pos.clone(), r: rover.D.r * .7 + 2.6, label: 'Board the Dustrunner', f: () => enterRover(rover) }); }
}
export function teardown() {
  if (!built) return; built = false;
  story?.dispose(); story = null; scene?.dispose(); scene = null; boxes = [];
  boardHandle?.remove(); boardHandle = null; if (rover) { rover.group.removeFromParent(); const i = G.vehicles.indexOf(rover); if (i >= 0) G.vehicles.splice(i, 1); rover = null; }
}
export function update(dt, cam) {
  if (!built) return; scene.update(dt, cam, G.time); story.update(dt);
  const F = G.flags.kharuun;
  if (F.rover && (!rover || !G.vehicles.includes(rover))) { boardHandle?.remove(); rover = makeRover(V3(16, 0, -27), -1.6); boardHandle = G.api.interact({ zone: 'kharuun', pos: rover.pos.clone(), r: rover.D.r * .7 + 2.6, label: 'Board the Dustrunner', f: () => enterRover(rover) }); }
  if (rover && boardHandle) { if (rover.parked) boardHandle.pos.copy(rover.pos); else boardHandle.pos.set(1e6, 0, 1e6); }
}
// Sun, fog and sky for the hour; returns the exposure to use. Shares env (city.js) so day and night stay one clock.
export function relight(env, lights, scene3, low) { return built ? scene.light(env, lights, scene3, low) : 1; }
export function objective() { return built ? story.objective() : null; }
export function marker() { return built ? story.marker() : null; }
export function lamps() { return scene ? scene.lamps : []; }
