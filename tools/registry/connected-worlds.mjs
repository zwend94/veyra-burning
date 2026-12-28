const source='tools/build-compact-metropolis-assets.mjs';
const row=(id,title,use)=>({path:'buildings/'+id,title,family:'veyra-compact-frontage',facing:'+Z',use,source,
  sourceUrl:'https://github.com/zwend94/veyra-burning/blob/feature/connected-worlds-consolidation/'+source,collision:false,
  lod:'Proximity facade skin over complete authored walk/collision backing; no new textures.',
  status:'Compact Port–Market source placement; isolated rendered approval pending; no production activation yet'});
export const rows={
 'compact-port-upper':row('compact-port-upper','Port residential upper frontage','Original brass/steel layered maintenance windows and service plenum, mounted over compact Anchorage-side residences.'),
 'compact-market-upper':row('compact-market-upper','Market ceramic upper frontage','Original teal ceramic residential galleries, recessed glazing and warm lit interiors for compact Glass Market-side frontage.')
};
