// Where the library's Kharuun models stand: Ashwater's working edges, the
// approach to the Forgotten Reach and a few landmarks off the tracks. Data only.
// `turn` is in quarter turns; every spot is clear of walls, prompts and roads
// (tests/asset-places.mjs holds them to that).
import { waystation } from './orbit-dressing.js';
import { KPOS } from './khland.js';
import { KHARUUN_CRAFT } from './craft-places.js';
import { withTransport } from './transport-catalog.js';

const p = (id, x, z, turn = 0, more) => Object.freeze({ id, at: [x, z], turn, ...more });
// Real tools and portable cargo sit at Ashwater's established outdoor water
// works and loading edge, with surveyed clear bodies, not on access aisles.
// Reuse the existing workshop-prop quality families and canonical colliders.
export const ASHWATER_WORKING_PROPS=Object.freeze([
  p('workshop-tool-chest', -49.5, -18, 1, {range:9}),
  p('workshop-jerrycan', -44, -29.5, 0, {range:14}),
  p('basin-cask', -49, 42, 0, {range:18}),
  p('basin-hand-truck', -59.5, 20.5, 1, {range:18}),
]);
export const ASHWATER_PLACES = Object.freeze([
  p('kharuun-windpump', -46, -18, 0, { clip: 'Turn', range: 420 }),
  p('kharuun-cistern', -45, 42),
  p('kharuun-condenser', -44, -32),
  p('kharuun-hab', -48, 26, 1),
  p('kharuun-hab', 32, -46),
  p('kharuun-stall', -12, 14, 2),
  // Existing unnamed animated figures, not Nim or any named cast member.
  // Preserve the original resident/worker slot and exact prior collider.
  p('civilian-elder', -12, 16, 2, { clip: 'Idle', range: 90, boxes:[[-.286,-.003,-.155,.286,1.732,.175]] }),
  p('civilian-mechanic', -45, -13, 1, { clip: 'Idle', range: 90, boxes:[[-.286,-.003,-.265,.286,1.72,.176]] }),
  p('tavern-bar', 35, -34),
  p('table-set', 34, -18),
  p('table-set', 33, -27),
  p('cargo-crate', -60, 18, 0, { range: 130 }),
  p('cargo-crate', -58, 19, 1, { range: 130 }),
  p('pump-skid', 36, -28, 1, { range: 130 }),
  p('deck-lamp', -39, 12, 0, { range: 150 }),
  p('deck-lamp', -41.5, -13.5, 0, { range: 150 }),
  // Original craft (tools/blender): the courier set down west of the pad, the
  // settlement truck with its field bench, and the water crews' cabin.
  withTransport(p('ashwater-supply-skiff', -70, 6, 1, { range: 260 })),
  withTransport(p('ashwater-sand-hauler', -24, 31, 1, { range: 180 })),
  p('ashwater-field-cabin', -30, -34, 0, { range: 220 }),
  p('kharuun-scrub', -20, 48, 0, { solid: false, range: 130 }),
  p('kharuun-scrub', 44, 40, 0, { solid: false, range: 130 }),
  p('kharuun-scrub', -60, -24, 0, { solid: false, range: 130 }),
  p('kharuun-scrub', 60, -24, 0, { solid: false, range: 130 }),
  ...ASHWATER_WORKING_PROPS,
]);
// The entry frame's opening is walkable: only its two legs collide.
const LEGS = [[-7.6, 0, -1, -3, 7.1, 1], [3, 0, -1, 7.6, 7.1, 1]];
export const REACH_PLACES = Object.freeze([
  p('ruin-arch', 783, -598, 0, { boxes: LEGS, range: 420 }),
  p('ruin-column', 771, -612),
  p('ruin-column', 798, -612),
  p('ruin-column', 785, -742),
  p('ruin-stela', 748, -692),
  p('ruin-wall', 754, -719),
  p('ruin-wall', 822, -702, 1),
]);
export const WILD_PLACES = Object.freeze([
  p('redscar-spire', 235, -105.5, 0, { range: 650 }),
  p('redscar-spire', -240.5, -330.5, 1, { range: 650 }),
  p('redscar-spire', 374, -192, 2, { range: 650 }),
  p('glass-outcrop', 301.5, 50, 0, { range: 350 }),
  p('glass-outcrop', -200, -190, 2, { range: 350 }),
  p('kharuun-wind-ledge', 87.5, -149.5, 0, { range: 350 }),
  p('kharuun-wind-ledge', 430, -280, 1, { range: 350 }),
  p('kharuun-scrub', 65, -25.5, 0, { solid: false, range: 130 }),
  p('kharuun-scrub', 120, -70, 0, { solid: false, range: 130 }),
]);
// Near-range working equipment at the frontier settlements. The existing
// named sorting, wash and account props live beside their real public
// register/notice/verifier, with surveyed low collision away from circulation.
export const FRONTIER_PLACES = Object.freeze([
  p('cargo-crate', 412, -375, 1, {range:140}),
  p('glass-outcrop', 490, -390, 0, {range:180}),
  p('glass-expanse-salvage', 482, -373, 1, {boxes:[[-2.4,0,-1.8,2.4,1.25,1.8]],range:45}),
  p('pump-skid', 1158, -142, 0, {range:150}),
  p('redscar-wash-gauge', 1163, -212, 3, {boxes:[[-.9,0,-.75,.9,1.68,.6]],range:45}),
  p('kharuun-field-surveyor', 1092, -148, 1, {solid:false,clip:'Consult',range:90}),
  p('kharuun-scrub', 1080, -196, 0, {solid:false,range:130}),
  p('cargo-crate', 507,410, 2, {range:140}),
  // A single near-only unnamed worker beside the existing freight alcove.
  p('civilian-porter', 504,410, 1, {clip:'Work',range:24}),
  p('pump-skid', 582,405, 1, {range:150}),
  p('irongrave-verifier-desk', 557,386, 3, {boxes:[[-.74,0,-.44,.74,1.57,.44]],range:45}),
  // Authored working counter fronts fit inside the original walkable
  // service shelters, backed against the actual rear walls and facing the
  // public aisles. Scale matches the clear roof; canonical boxes are scaled
  // with the visual. No fake doorway, alternative merchant or new room.
  p('kharuun-front-salvage', 487,-362.805, 2, {scale:.8,boxes:[[-1.36,0,-.4,1.36,4.64,.72]],range:42}),
  p('kharuun-front-water', 1154,-214.28, 0, {scale:.7,boxes:[[-1.19,0,-.35,1.19,4.165,.63]],range:42})
]);
// Native green civic interiors use the already approved original project
// furniture and observation fixtures through the same near lease manager.
export const GREEN_PLACES=Object.freeze([
 p('table-set',1634,521,0,{range:125}),
 p('table-set',1946,540,1,{range:125}),
 p('command-console',1644,518,0,{range:110}),
 p('command-console',1935,540,0,{range:110}),
 // A single unnamed reader beyond the existing public record prompt, not
 // another contact or mission giver; near-only jointed model lease.
 p('civilian-scholar',1971,548,3,{clip:'Consult',range:24}),
 p('deck-lamp',1577,541,0,{range:125}),
 p('deck-lamp',1876,560,0,{range:125}),
 // Aureate's existing campaign-chosen seating/supply alcove is actually
 // shaded by the same regional ceramic arcade as Highwater. Only its three
 // rear piers collide; the original state-dependent bench remains authoritative.
 p('chandra-garden-arcade',1672,574,0,{range:42,boxes:[[-3.94,0,-1.96,-3.26,3.9,-1.24],[-.34,0,-1.96,.34,3.9,-1.24],[3.26,0,-1.96,3.94,3.9,-1.24]]}),
 // Highwater's lower ceremonial garden uses original approved common
 // architecture and furniture, local material context is native.
 p('chandra-garden-arcade',1940,605,0,{range:42,boxes:[[-3.94,0,-1.96,-3.26,3.9,-1.24],[-.34,0,-1.96,.34,3.9,-1.24],[3.26,0,-1.96,3.94,3.9,-1.24]]}),
 p('chandra-garden-arcade',1949,605,0,{range:42,boxes:[[-3.94,0,-1.96,-3.26,3.9,-1.24],[-.34,0,-1.96,.34,3.9,-1.24],[3.26,0,-1.96,3.94,3.9,-1.24]]}),
 p('civic-plaza-pool',1920,613,0,{range:42}),
 p('table-set',1940,616,0,{range:33,boxes:[[-1.192,0,-.662,1.112,1,1.172]]}),
 p('street-tree',1955,614,0,{range:38})
]);
export const KHARUUN_PLACES = Object.freeze([...ASHWATER_PLACES, ...REACH_PLACES, ...WILD_PLACES,...FRONTIER_PLACES,...GREEN_PLACES,...KHARUUN_CRAFT]);

// In orbit: a waystation off the lanes, and craft waiting beside the two docks.
const at = (x, y, z) => [KPOS.x + x, KPOS.y + y, KPOS.z + z];
const craft = (id, [x, y, z], turn) => Object.freeze({ id, at: [x, z], y, turn, range: 2600 });
export const KHARUUN_ORBIT_PLACES = Object.freeze([
  ...waystation(at(2400, 600, 5200)),
  craft('cargo-tug', at(-1380, 400, 5640), 0),
  craft('cargo-tug', at(-1720, 410, 5580), 2),
  craft('relief-shuttle', at(-5100, 1030, 4340), 0),
  craft('relief-shuttle', at(-5500, 990, 4330), 0),
]);

// Copper Ledger's existing public shop and water-witness desk get real working
// furnishings in the rear room, not clutter in the pad/corridor. Coordinates
// are relative to the authored tender floor; the orbital lease is local.
export const COPPER_INTERIOR_PLACES = Object.freeze([
  p('kharuun-stall', KPOS.x-5300+8, KPOS.z+4300-65.5, 0, {y:KPOS.y+1000-49,range:65}),
  p('witness-terminal', KPOS.x-5300-5, KPOS.z+4300-71.6, 0, {y:KPOS.y+1000-49,range:65}),
  p('cargo-crate', KPOS.x-5300+10, KPOS.z+4300-78, 1, {y:KPOS.y+1000-49,range:65}),
  p('pump-skid', KPOS.x-5300-9, KPOS.z+4300-78, 0, {y:KPOS.y+1000-49,range:65}),
]);
