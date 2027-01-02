import {SPECIES,ORIGINAL_SPECIES_IDS} from '../../js/planetary-wildlife-data.js';
export const rows=Object.fromEntries(SPECIES.map(s=>['fauna-'+s.id,{
 path:'environments/fauna-'+s.id,family:'wildlife',title:s.name,facing:'+Z',
 source:'tools/build-wildlife-assets.mjs',
 sourceUrl:'https://github.com/zwend94/veyra-burning/blob/'+(ORIGINAL_SPECIES_IDS.includes(s.id)?'feature/wildlife-ecosystems':'feature/wildlife-habitat-rhythms')+'/tools/build-wildlife-assets.mjs',
 use:'Native '+s.zone+' '+s.habitat+' encounter, articulated motion and creature codex observation; js/planetary-wildlife.js.',
 collision:false,lod:'Proximity activation, at most 3 leases; reduced-rate animation at distance',
 optimization:'Original organic lofts, indexed smooth normals, 16-bit vertex colour, articulated rigid parts, no texture allocation.',
 status:'Native source consumer; rendered acceptance pending'
}]));
