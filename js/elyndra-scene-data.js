// Scene rows the eager Elyndra module needs before its scene code is prepared.
import {GEOGRAPHIC_SITES} from './elyndra-archipelago.js';

// Small working-room furnishings use the already registered, Blender-intake
// CC0 models and their authored quality variants. They sit on existing solid
// furniture or the free corner of the loft. Tabletop décor reuses existing
// counter collision; only the floor chair gets its canonical body proxy.
export const HARBOUR_FURNISHINGS=Object.freeze([
 // Tide and Ember Station: radio on the west worktop, tool chest on the east.
 {id:'workshop-radio',at:[-530.2,785.55],y:5.022,turn:1,scale:1.45,solid:false,range:18},
 {id:'workshop-tool-chest',at:[-511.8,787.45],y:5.00,turn:3,scale:1.25,solid:false,range:18},
 // Strand Chandlery: sale sample and stock basket at opposite counter ends.
 {id:'shore-lantern',at:[-556.6,830.4],y:5.22,scale:1.25,solid:false,range:16},
 {id:'shore-basket',at:[-551.4,830.4],y:5.22,scale:1.45,solid:false,range:16},
 // Net Loft Tea House serviceware and the Strand Loft residence sideboard.
 {id:'house-tea-set',at:[-538,823.4],y:4.742,scale:1.5,solid:false,range:16},
 {id:'house-vase',at:[-504.8,829],y:5.15,scale:1.15,solid:false,range:16},
 {id:'quarters-lounge-chair',at:[-514.7,822.5],y:4.00,turn:1,solid:true,range:16},
]);

// Emberstrand reuses approved project fixtures on its own floors and water.
export const HARBOUR_PROPS=Object.freeze([
 {id:'witness-terminal',at:[-542,782],y:4.02,solid:false,range:30},
 {id:'holo-table',at:[-521,790],y:4.02,solid:false,range:30},
 {id:'cargo-crate',at:[-496,823],y:4.02,solid:false,range:36},
 {id:'elyndra-monitoring-skiff',at:[-482,808],y:.44,solid:false,range:110},
 ...HARBOUR_FURNISHINGS,
]);

export const VILLAGE_PROPS=Object.freeze([
 {id:'holo-table',at:[341.5,226],y:21,solid:false,range:42},
 {id:'zenith-hub-observatory-console',at:[383,215.5],y:21,solid:false,range:38},
 {id:'table-set',at:[375.5,242.5],y:21,solid:false,range:38},
 {id:'table-set',at:[368.5,243],y:21,solid:false,range:38},
 {id:'cargo-crate',at:[384,244],y:21,solid:false,range:33}
]);

const roofPos=q=>[q.x+5,q.z+4];
export const ARCHIPELAGO_PROPS=Object.freeze(GEOGRAPHIC_SITES.flatMap(q=>{
 const [x,z]=roofPos(q),sy=q.y;
 const terminal=q.kind==='reef'?'zenith-hub-observatory-console':q.kind==='forest'?'witness-terminal':q.kind==='salvage'?'glass-expanse-salvage':'pump-skid';
 return [{id:'elyndra-field-canopy',at:[x,z],y:sy,solid:false,range:42},
 {id:terminal,at:[x,z-.6],y:sy+(q.kind==='forest'?1.02:0),solid:false,range:32}];
}).concat([{id:'elyndra-monitoring-skiff',at:[338,116],y:.44,solid:false,range:115}],VILLAGE_PROPS));
