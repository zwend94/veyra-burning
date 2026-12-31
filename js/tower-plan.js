// Accessible buildings: the data every tower is described by (no three.js, no DOM, so tests read the same numbers the game
// runs). A tower names its real footprint in the city and its floors, bottom to top. A floor is a stable id, a room size and
// a lock; what it looks like is a builder registered under the same id (tower-floors.js), and who is on it comes from scenes
// registered at run time (towers.js addScene). A new tower is a defineTower() call plus one builder per new floor.
import { DECK } from './metro-plan.js';

export const TOWERS = new Map(), FLOORS = new Map();
// rooms hang above everything that flies or drives, like every other interior; each floor gets its own band so two never meet
export const FLOOR_Y = 6000, FLOOR_STEP = 40;
let band = 0;

// {id, name, blurb, w, d (half sizes, m), h, up (metres above the deck, for the view), lock: {key, why} | undefined}
export function defineFloor(f) {
  if (!f?.id || FLOORS.has(f.id)) throw new Error('tower floor id missing or taken: ' + f?.id);
  if (!(f.w > 0 && f.d > 0 && f.h >= 3 && f.h < FLOOR_STEP - 4)) throw new Error('tower floor size: ' + f.id);
  const row = Object.freeze({ seed: 6100 + band * 17, amb: [0xfff0e0, .85], ...f, y: FLOOR_Y + band++ * FLOOR_STEP });
  FLOORS.set(row.id, row); return row;
}
// {id, name, short, x, z, w, d, h (footprint and height of the shell in the city), district,
//  door: {side: 'w'|'e'|'n'|'s'}, lobby: floor id, floors: [floor ids], roof: floor-like {name} | undefined}
export function defineTower(t) {
  if (!t?.id || TOWERS.has(t.id)) throw new Error('tower id missing or taken: ' + t?.id);
  for (const id of t.floors) if (!FLOORS.has(id)) throw new Error(`tower ${t.id}: unknown floor ${id}`);
  if (!t.floors.includes(t.lobby)) throw new Error(`tower ${t.id}: lobby is not one of its floors`);
  const [ox, oz] = { w: [-1, 0], e: [1, 0], n: [0, -1], s: [0, 1] }[t.door.side];
  const face = { x: t.x + ox * t.w / 2, y: DECK, z: t.z + oz * t.d / 2 };
  const row = Object.freeze({ ...t, base: DECK, door: Object.freeze({ side: t.door.side, ox, oz, ...face, front: Object.freeze({ x: face.x + ox * 1.8, y: DECK, z: face.z + oz * 1.8 }) }) });
  TOWERS.set(row.id, row); return row;
}
// the roof walking surface, above the cornice the city draws
export const roofY = t => t.base + t.h + .35;
export const towersOf = floorId => [...TOWERS.values()].filter(t => t.floors.includes(floorId));

// ---------------------------------------------------------------- the two Spires of Legation Terraces
// The Standing Spire keeps the Office of Civic Standing: who may live where, and whose water is metered at which rate.
// The Vigil Spire across the plaza keeps the Directorate of Vigil, which reads what the Standing Office collects.
defineFloor({ id: 'standing-lobby', name: 'Standing Spire: Reception', blurb: 'Queue stones, a long desk and the Office of Civic Standing in brass.', w: 16, d: 13, h: 6.4, up: 0 });
defineFloor({ id: 'standing-concourse', name: 'Standing Spire: The Concourse', blurb: 'Tea, forms and people waiting to be told where they live.', w: 16, d: 15, h: 5.2, up: 9 });
defineFloor({ id: 'standing-registry', name: 'Standing Spire: Registry of Standing', blurb: 'Every household in the quarter, filed in rows.', w: 16, d: 16, h: 4.8, up: 17, lock: { key: 'visitor', why: 'Staff and registered visitors only' } });
defineFloor({ id: 'standing-check', name: 'Standing Spire: Security Hall', blurb: 'Where a visitor stops being one.', w: 15, d: 16, h: 5.4, up: 25, lock: { key: 'visitor', why: 'Staff and registered visitors only' } });
defineFloor({ id: 'standing-command', name: 'Standing Spire: Prefect\u2019s Floor', blurb: 'Glass, a long table and the map of who is owed what.', w: 16, d: 16, h: 6, up: 29, lock: { key: 'command', why: 'Sealed to the Prefect\u2019s staff' } });
// The bridge: a lift lobby inside each tower and the glass walk between them, one continuous floor on the real line of the two
defineFloor({ id: 'span', name: 'The Spires\u2019 Skybridge', blurb: 'Sixty metres of glass between two offices that pretend not to speak.', w: 55, d: 13, h: 5, up: 34, lock: { key: 'span', why: 'Command pass required' } });
defineFloor({ id: 'vigil-atrium', name: 'Vigil Spire: Night Desk', blurb: 'No signage, one desk, many eyes.', w: 12, d: 14, h: 5.8, up: 0, lock: { key: 'vigil', why: 'Vigil staff only' } });
defineFloor({ id: 'vigil-listening', name: 'Vigil Spire: The Listening Floor', blurb: 'Rows of the quarter\u2019s conversations, spooling.', w: 12, d: 17, h: 5.4, up: 38, lock: { key: 'vigil', why: 'Vigil staff only' } });
defineFloor({ id: 'vigil-cells', name: 'Vigil Spire: Holding Floor', blurb: 'Five quiet rooms, each with a chair.', w: 12, d: 17, h: 4.4, up: 42, lock: { key: 'vigil', why: 'Vigil staff only' } });
defineFloor({ id: 'vigil-vault', name: 'Vigil Spire: The Warden\u2019s Vault', blurb: 'The schedules that are never posted.', w: 12, d: 17, h: 6.2, up: 46, lock: { key: 'vault', why: 'Warden\u2019s key required' } });

defineTower({ id: 'standing', name: 'The Standing Spire', short: 'Standing Spire', x: -1400, z: -1164, w: 34, d: 38, h: 44, district: 'legation', door: { side: 'w' }, lobby: 'standing-lobby', sign: 'OFFICE OF CIVIC STANDING', color: '#ffd79a',
  floors: ['standing-lobby', 'standing-concourse', 'standing-registry', 'standing-check', 'standing-command', 'span'] });
defineTower({ id: 'vigil', name: 'The Vigil Spire', short: 'Vigil Spire', x: -1490, z: -1164, w: 26, d: 38, h: 52, district: 'legation', door: { side: 'e' }, lobby: 'vigil-atrium', sign: 'DIRECTORATE OF VIGIL', color: '#c9b0ff', roof: { name: 'Roof landing' },
  floors: ['vigil-atrium', 'span', 'vigil-listening', 'vigil-cells', 'vigil-vault'] });
