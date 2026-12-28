// Explicit legacy authored cell reservations for the procedural skyline.
// Relocating a DISTRICTS anchor must not silently erase its new towers or
// regenerate the old district. New reservations/removals require a surveyed
// layout decision and the existing collision/flight/save/visual gates.
import {ALL_COMPACT_PARCELS,COMPACT_LAYOUT} from './connected-worlds-plan.js';
import {METRO_CELLS} from './metro-plan.js';
export const LEGACY_DISTRICT_CELLS=Object.freeze([
 ['halden',0,0],['glass',5,-3],['court',-6,-5],['canopy',3,7],
 ['sump',-4,4],['anchorage',7,2],['hollow',0,-7],['foundry',-8,0],
 ['pier',10,-4],['collegium',4,3],['ward',7,-8],['keelside',-7,6]
].map(([id,cx,cz])=>Object.freeze({id,cx,cz})));
export const CITY_RESERVED_CELLS=Object.freeze([
 ...LEGACY_DISTRICT_CELLS,
 ...(COMPACT_LAYOUT?Object.entries(ALL_COMPACT_PARCELS).map(([id,r])=>Object.freeze({id:'compact-'+id,cx:r.cell[0],cz:r.cell[1]})):[]),
 Object.freeze({id:'silt',cx:-2,cz:2}),
 Object.freeze({id:'deeps',cx:-2,cz:3}),
 ...METRO_CELLS.map(({cx,cz})=>Object.freeze({id:'dominion-quarter',cx,cz}))
]);
const reserved=new Set(CITY_RESERVED_CELLS.map(({cx,cz})=>cx+','+cz));
// The cache, rendering and solid queries share this exact decision.
export const cityCellReserved=(cx,cz)=>reserved.has(cx+','+cz);
