// Accessible towers at run time: street doors, lifts, roof access, and the floor under the walker's feet. A floor is built
// when it is entered and disposed when it is left (interiors.js mountRoom). Campaigns and jobs populate floors without
// touching the buildings: addScene(floorId, {...}) (tower-scenes.js).
import { G, V3 } from './core.js';
import { mountRoom, releaseRoom, enter, indoors, updateInteriors } from './interiors.js';
import { linkNodes } from './crowd.js';
import { TOWERS, FLOORS, towersOf, roofY, floorY } from './tower-plan.js';
import { FLOOR_BUILDERS } from './tower-floors.js';
import { liftDoors, panorama } from './tower-kit.js';
import { placePlayer } from './player.js';
import { grantKey } from './spires-state.js';
import { addScene, isOpen, scenes, engine } from './tower-scenes.js';
export { addScene, isOpen };
import { audio } from './audio.js';
import { ui } from './ui.js';

let live = null, moving = false, inited = false;

const activeScenes = floorId => [...(scenes.get(floorId)?.values() || [])].filter(s => !s.when || s.when());

export const floorRoom = () => { const r = indoors(); return r?.towerFloor ? r : null; };
export const currentFloor = () => floorRoom()?.towerFloor || null;
export const unlock = grantKey;
// open or shut a gate the floor built (tower-kit.js gate); walkers learn the new way at once
export function openGate(rm, name, open = true) {
  const d = rm?.group.userData[name]; if (!d || d.box.off === !!open) return false;
  d.mesh.visible = !open; d.box.off = !!open; rm.links = linkNodes(rm.nodes, rm.boxes.filter(k => !k.off)); return true;
}

// where a floor hangs: over its own tower, or midway between the two it joins
export function floorCentre(floorId) {
  const ts = towersOf(floorId); if (!ts.length) return null;
  return { x: ts.reduce((a, t) => a + t.x, 0) / ts.length, z: ts.reduce((a, t) => a + t.z, 0) / ts.length, towers: ts };
}

const canEnter = () => G.mode === 'foot' && G.zone === 'city' && !G.crossing && G.player?.alive !== false;

function mountFloor(floorId) {
  const f = FLOORS.get(floorId), at = floorCentre(floorId), build = FLOOR_BUILDERS[floorId];
  if (!f || !at || !build) return null;
  const list = activeScenes(floorId);
  const def = {
    ...f, kind: 'tower', town: at.towers[0].district, x: at.x, z: at.z,
    build(B) {
      const T = {
        floor: f, towers: at.towers,
        street: id => goStreet(id),
        shop: mid => G.api.shop(mid),
        service(name, ...args) {
          const action = G.api[name];
          if (typeof action !== 'function') throw new Error(`tower ${f.id}: missing service ${name}`);
          return action(...args);
        },
        // a voice on this floor: a scene that answers to the key wins over the building's own lines
        talk: key => { const s = list.find(k => k.talk?.[key]); return s ? s.talk[key](floorRoom()) : say(key); },
        // a lift landing: doors on a wall face at (x, z), (nx, nz) into the room, and its call button
        lift(towerId, x, z, nx, nz) {
          liftDoors(B, x, z, nx, nz);
          B.spot('lift:' + towerId, x + nx * 2, z + nz * 2);
          if (!B.spots?.spawn) B.spot('spawn', x + nx * 2, z + nz * 2);
          B.use(x + nx * .9, z + nz * .9, at.towers.length > 1 ? `${TOWERS.get(towerId).short} lift` : 'Call the lift', () => openLift(towerId, floorId), { r: 2.1 });
        },
      };
      build(B, T);
      panorama(B, { x: at.x, z: at.z }, floorY(at.towers[0], floorId), at.towers.map(t => t.id));
      for (const s of list) s.build?.(B, T);
    },
  };
  const rm = mountRoom(def, { guard: canEnter, onRelease: room => { const i = G.places.indexOf(room); if (i >= 0) G.places.splice(i, 1); } });
  rm.towerFloor = floorId; rm.scenes = list; rm.viewAlt = floorY(at.towers[0], floorId); // the sky its windows show is the one at its real height
  G.places.push(rm); // a native place while it stands: the HUD names it, lamps light it, walkers have its graph
  return rm;
}

// to a floor: at names a spot the floor registered (a lift, the street door, or a mission spot)
export async function goFloor(floorId, at = 'spawn', yaw) {
  if (moving || !canEnter() || !FLOORS.has(floorId)) return false;
  const here = floorRoom(); moving = true;
  try {
    if (here?.towerFloor === floorId) { const s = here.spots[at] || here.spots.spawn; placePlayer(s.x, s.y, s.z, yaw ?? G.player.yaw ?? 0); return true; }
    const rm = mountFloor(floorId); if (!rm) return false;
    G.last = rm.def.town; G.lastZone = 'city'; // a save made up here resumes in the district below, never in a floor that is gone
    const s = rm.spots[at] || rm.spots.spawn;
    // face into the floor: away from the lift or door just stepped out of
    const ok = await enter(rm, at, yaw ?? Math.atan2(rm.x - s.x, rm.z - s.z));
    if (!ok) releaseRoom(rm);
    return ok;
  } finally { moving = false; }
}

// back into the city: a point on the ground (or a roof) and the way the walker faces
async function goOut(p, yaw) {
  if (moving) return false; moving = true;
  try {
    audio.sfx('dock', { vol: .5 });
    if (!await ui.fade(true, .35)) return false;
    placePlayer(p.x, p.y, p.z, yaw); updateInteriors(0); ui.fade(false, .5); return true;
  } finally { moving = false; }
}
export const roofSpot = towerId => { const t = TOWERS.get(towerId), at = t.roof?.entry || { x: 6, z: 11 }; return { x: t.x + (at.x || 0), y: roofY(t), z: t.z + (at.z || 0) }; };
export const goStreet = towerId => { const d = TOWERS.get(towerId).door; return goOut(d.front, Math.atan2(d.ox, d.oz)); };
export const goRoof = towerId => { const p = roofSpot(towerId); return goOut(p, Math.PI); };

// what the building's own people say when no mission or job has anything for them
const VOICES = {
  lobby_desk: ['Front desk', 'Office of Civic Standing', 'Standing is assessed, not requested. If you have a number, wait for it. If you have a visitor\u2019s reason, say it to the watch.'],
  lobby_number: ['Number stone', 'Office of Civic Standing', 'Your number is 4,371. The board is calling 4,118. It has been calling 4,118 since the morning bell.'],
  lobby_watch: ['Watch post', 'Spire security', 'Public floors are the ground and the concourse. Everything above is staff and registered visitors.'],
  concourse_claimant: ['Old claimant', 'Waiting since the spring', 'They moved my household to third standing for a late meter fee. I brought the receipt. They say the receipt has the wrong standing to be read.'],
  concourse_agent: ['Standing agent', 'Private forms', 'I file what people cannot bear to file. I do not argue with the Spire. Nobody has ever been paid for winning.'],
  concourse_meter: ['Meter window', 'Water chits', 'Chits are sold against your standing. Bring your stamp. No stamp, no water above the day measure.'],
};
function say(key) { const v = VOICES[key]; if (v) ui.choose({ name: v[0], sub: v[1], text: v[2] }); }
const label = (t, id, i) => `${i === 0 ? 'G' : i} \u00b7 ${FLOORS.get(id).name.replace(t.name.replace('The ', '') + ': ', '')}`;
export function openLift(towerId, from) {
  const t = TOWERS.get(towerId); if (!t) return;
  audio.sfx('ui');
  const opts = t.floors.map((id, i) => {
    const f = FLOORS.get(id), open = isOpen(id);
    return { t: label(t, id, i), note: id === from ? 'You are here' : open ? f.blurb : f.lock.why, off: !open || id === from, f: () => goFloor(id, 'lift:' + towerId) };
  });
  if (t.roof) opts.push({ t: `R \u00b7 ${t.roof.name}`, note: from === 'roof' ? 'You are here' : isOpen(t.floors[t.floors.length - 1]) ? 'Open sky, room for one small ship' : 'Sealed from inside the building', off: from === 'roof' || !isOpen(t.floors[t.floors.length - 1]), f: () => goRoof(towerId) });
  opts.push({ t: 'Stay here' });
  ui.choose({ name: `${t.name} lift`, sub: from === 'roof' ? 'Roof landing' : FLOORS.get(from)?.name, opts });
}

function handle(pos, r, label, f) { const h = { get zone() { return G.mode === 'foot' ? 'city' : ''; }, pos, r, label, f, footOnly: true, remove() { } }; G.handles.push(h); return h; }
function knock(towerId) {
  const t = TOWERS.get(towerId);
  if (G.heat >= 1) { audio.sfx('deny'); return ui.toast('The doors stay shut while a patrol is looking for you. Lose them first.', 'bad'); }
  if (!isOpen(t.lobby)) { audio.sfx('deny'); return ui.toast(`${t.name}: ${FLOORS.get(t.lobby).lock.why}.`, 'bad'); }
  return goFloor(t.lobby, 'street');
}
function callRoofCraft(towerId) {
  const t = TOWERS.get(towerId), at = t.roof?.craft;
  if (!at || !G.api.callPublicCraftAt?.(t.x + (at.x || 0), roofY(t), t.z + (at.z || 0)))
    ui.toast('No eligible small craft can land here. Keep the pad and its approach clear.', 'bad');
}
// what jobs reach through tower-scenes.js
Object.assign(engine, { floorRoom, goFloor, openGate });
export function initTowers() {
  if (inited) return; inited = true;
  for (const t of TOWERS.values()) {
    const d = t.door;
    handle(V3(d.front.x, d.front.y, d.front.z), 2.8, `Go into ${t.name}`, () => knock(t.id));
    if (t.roof) {
      const p = roofSpot(t.id);
      const down=t.roof.entry?p:{x:t.x+6,y:p.y,z:t.z+13};
      handle(V3(down.x, down.y, down.z), 2.6, 'Take the roof lift down', () => openLift(t.id, 'roof'));
      if (t.roof.craft) {
        const at = t.roof.call || t.roof.craft;
        handle(V3(t.x + (at.x || 0), p.y, t.z + (at.z || 0)), 1.8, 'Call your spacecraft to the terrace', () => callRoofCraft(t.id));
      }
    }
  }
}

// after updateInteriors: scenes hear the walker arrive and leave, however that happened
export function updateTowers(dt) {
  const now = floorRoom();
  if (now !== live) {
    if (live) for (const s of live.scenes) s.leave?.(live);
    live = now;
    if (live) for (const s of live.scenes) s.enter?.(live);
  }
  if (live) for (const s of live.scenes) s.tick?.(live, dt);
}
