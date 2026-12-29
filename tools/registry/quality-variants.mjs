// Original authored visual variants, produced by the same builders and pose
// vocabulary as the canonical models. The native placement resolver owns
// quality selection; no new world entities or collision descriptors.
import {ASSET_QUALITY} from '../../js/asset-quality.js';
const metadata={
 'table-set':{path:'interiors/table-set',family:'rpg-interiors',facing:'+Z',title:'Table, stools and hanging lamp',source:'tools/build-interior-assets.mjs',use:'Existing native public common-room furnishings; authored table joinery, sculpted stool edges, lamp ribs and ceramic tableware, unchanged canonical envelope.',collision:false},
 'kharuun-windpump':{path:'props/kharuun-windpump',family:'kharuun',facing:'+Z',title:'Kharuun windpump',source:'tools/build-kharuun-assets.mjs',use:'Existing animated Ashwater waterworks; near-field original industrial strut, trough and decorative wheel details, same Turn clip and canonical envelope.'},
 'market-arcade':{path:'buildings/market-arcade',family:'metro-district',facing:'+Z',title:'Market arcade',source:'tools/build-landmark-assets.mjs',use:'Existing Chandra Ceramic Exchange stalls; authored cabinet relief, shelf fittings, merchant signs, jars and canopy joinery, same open path and footprint.',collision:false},
 'elyndra-field-canopy':{path:'buildings/elyndra-field-canopy',family:'elyndra-architecture',facing:'+Z',title:'Elyndra field canopy',source:'tools/build-production-batch-b.mjs',use:'Existing open coastal survey shelter; authored marine drip edges, ribs, column joinery and fasteners at near-field quality, same clear entry and canonical envelope.',collision:false},
 'kharuun-hab':{path:'buildings/kharuun-hab',family:'kharuun',facing:'+Z',title:'Kharuun settlement dwelling',source:'tools/build-kit-assets.mjs',use:'Existing Ashwater dwelling; native carved shutters, timber, roof and canopy geometry.'},
 'dockhand':{path:'characters/dockhand',family:'cast',facing:'+Z',title:'Dockhand',source:'tools/build-cast-assets.mjs',use:'Existing dockhand; native workwear construction, original clips and closer face geometry.'},
 'listener-gate':{path:'buildings/listener-gate',family:'listener-landmark',facing:'+Z',title:'Listener temple gate',source:'tools/build-landmark-assets.mjs',use:'Existing Halden Court gate; carved arch relief and spire detail, same approved pedestrian opening.',collision:false},
 'listener-hall':{path:'interiors/listener-hall',family:'listener-landmark',facing:'+Z',title:'Listener entrance hall',source:'tools/build-landmark-assets.mjs',use:'Existing Halden Court nave; original columns and open walkable path, carved shaft and lintel detail.',collision:false},
 'zenith-crown-spire':{path:'ships/zenith-crown-spire',family:'fleet-exterior',facing:'-Z',title:'Zenith crown spire',source:'tools/build-fleet-assets.mjs',use:'Existing Zenith station exterior civic observation crown; modeled gallery frames and ribs, same hull palette and envelope.',collision:false},
 'crooked-lantern':{path:'ships/crooked-lantern',family:'civilian-freighter',facing:'-Z',title:'Crooked Lantern',source:'tools/build-cinder-cast.mjs',use:'Existing stationary Cinder Dock civilian freighter; native cargo panels and cabin fittings.'},
};
export const rows=Object.fromEntries(Object.entries(ASSET_QUALITY).flatMap(([variantOf,family])=>[[1,'medium'],[2,'high']].map(([qualityTier,label])=>{
 const m=metadata[variantOf],id=family[label];
 return [id,{...m,path:m.path+'-'+label,title:m.title+' — '+label+' detail',variantOf,qualityTier,lod:'Near-field quality '+qualityTier+' variant; original '+variantOf+' remains canonical',sourceUrl:'https://github.com/zwend94/veyra-burning/blob/main/'+m.source,optimization:'Original profile, same material/draw count, authored relief and geometry, indexed vertex colours; loaded only within bounded quality range.',status:'Native near-field quality consumer; rendered acceptance tracked separately'}];
})));
