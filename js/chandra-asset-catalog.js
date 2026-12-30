// The Chandra surface package declares exactly its existing native asset consumers.
// Boot records and procedural terrain/people remain separate. Mount-scoped
// acquisition is enforced by the shared catalogue, with no new asset IDs.
import { createAssetCatalog } from './asset-catalog.js';
import { DISPLAYS, CIVIC_ASSETS } from './chandra-data.js';
import { NORTHERN_CIRCLE } from './chandra-northern-data.js';
import { CHANDRA_CRAFT } from './craft-places.js';

export const CERAMIC_PROP_ROWS=[
 {id:'chandra-garden-arcade',at:[42,56.8],range:42,solid:false},
 {id:'chandra-garden-arcade',at:[62,56.8],range:42,solid:false},
 {id:'table-set',at:[45.2,44],range:28,solid:false},
 {id:'table-set',at:[58.8,44],range:28,solid:false},
 {id:'market-arcade',at:[52,24.8],range:28,solid:false}
];
// Lakecrest's existing public loan exhibition has a real chart gallery
// and visitor study tables. Four nearby leases leave the central host/aisle
// and original pavilion untouched; the activity still owns its own state.
export const CULTURAL_PROP_ROWS=[
 {id:'holo-table',at:[318,-250],range:32},
 {id:'holo-table',at:[332,-250],range:32},
 {id:'table-set',at:[318,-244],range:32,boxes:[[-1.192,0,-.662,1.112,1,1.172]]},
 {id:'table-set',at:[332,-244],range:32,boxes:[[-1.192,0,-.662,1.112,1,1.172]]}
];
export const NORTH_PROP_ROWS=[
 {id:'ruin-stela',at:[-560,-611],range:58},
 {id:'listener-chime',at:[-170,-773],range:45},
 {id:'cargo-crate',at:[388,-580],range:42},
 {id:'listener-cell',at:NORTHERN_CIRCLE,range:44,boxes:Array.from({length:6},(_,i)=>{const a=i*Math.PI/3+Math.PI/6,x=Math.cos(a)*4.3,z=Math.sin(a)*4.3;return [x-.32,.2,z-.32,x+.32,3.8,z+.32];})}
];
export const WILD_PROP_ROWS=[{id:'table-set',at:[-416,-138],range:82,boxes:[[-1.192,0,-.662,1.112,1,1.172]]},{id:'command-console',at:[-438,-171],range:82},{id:'cargo-crate',at:[-468,-147],range:75}];

export const CHANDRA_SURFACE_ASSET_IDS=Object.freeze([...new Set([
  ...DISPLAYS.map(([id])=>id),...CIVIC_ASSETS.map(a=>a.id),
  ...[...WILD_PROP_ROWS,...CERAMIC_PROP_ROWS,...NORTH_PROP_ROWS,...CULTURAL_PROP_ROWS,...CHANDRA_CRAFT].map(a=>a.id),
  'metro-civic-colonnade',
])].sort());
const catalog=createAssetCatalog([{id:'chandra-surface',assets:CHANDRA_SURFACE_ASSET_IDS}]);
export const openChandraSurfaceCatalog=options=>catalog.open('chandra-surface',options);
