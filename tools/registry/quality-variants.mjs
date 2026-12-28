// Original authored visual variants, produced by the same builders and pose
// vocabulary as the canonical models. The native placement resolver owns
// quality selection; no new world entities or collision descriptors.
import {ASSET_QUALITY} from '../../js/asset-quality.js';
const metadata={
 'kharuun-hab':{path:'buildings/kharuun-hab',family:'kharuun',facing:'+Z',title:'Kharuun settlement dwelling',source:'tools/build-kit-assets.mjs',use:'Existing Ashwater dwelling; native carved shutters, timber, roof and canopy geometry.'},
 'dockhand':{path:'characters/dockhand',family:'cast',facing:'+Z',title:'Dockhand',source:'tools/build-cast-assets.mjs',use:'Existing dockhand; native workwear construction, original clips and closer face geometry.'},
 'witness-terminal':{path:'props/witness-terminal',family:'industrial',facing:'+Z',title:'Quiet Works witness terminal',source:'tools/build-asset-library.mjs',use:'Existing native Copper Ledger and public terminals; physically modeled screen controls and service enclosure, same interaction envelope.'},
 'crooked-lantern':{path:'ships/crooked-lantern',family:'civilian-freighter',facing:'-Z',title:'Crooked Lantern',source:'tools/build-cinder-cast.mjs',use:'Existing stationary Cinder Dock civilian freighter; native cargo panels and cabin fittings.'},
};
export const rows=Object.fromEntries(Object.entries(ASSET_QUALITY).flatMap(([variantOf,family])=>[[1,'medium'],[2,'high']].map(([qualityTier,label])=>{
 const m=metadata[variantOf],id=family[label];
 return [id,{...m,path:m.path+'-'+label,title:m.title+' — '+label+' detail',variantOf,qualityTier,lod:'Near-field quality '+qualityTier+' variant; original '+variantOf+' remains canonical',sourceUrl:'https://github.com/zwend94/veyra-burning/blob/main/'+m.source,optimization:'Original profile, same material/draw count, authored relief and geometry, indexed vertex colours; loaded only within bounded quality range.',status:'Native near-field quality consumer; rendered acceptance tracked separately'}];
})));
