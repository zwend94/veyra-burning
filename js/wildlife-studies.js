// Regional studies build on the persistent, first-hand observations in the codex.
import { byZone } from './planetary-wildlife-data.js';
const records = [
 ['kharuun','ashwater','Salt and spring survey','The water stewards want evidence of how dry-scrub and spring-country animals share a fragmented landscape.',[['Preserve open travel lanes between the scrub and watered gardens.',true],['Fence every watered garden and track across the scrub.',false]],70,[[-134,-90],[1801,552]]],
 ['habes','silverfall','Hill and coast survey','The garden wardens are studying gentle browsers and the small flocks above the passenger shoreline.',[['Drive browsers toward the harbour to count them together.',false],['Keep uncultivated hill corridors and quiet shoreline observation points.',true]],65,[[273,-342],[486,385]]],
 ['elyndra','shattered-coast','Reef and basalt survey','The coastal research network needs observations of reef feeders and warm-basalt detritivores without disturbing either habitat.',[['Follow the feeder into the reef and disturb the basalt crust.',false],['Observe from dry shore and sheltered mineral terraces.',true]],90,[[680,-642],[-733,660]]],
 ['chandra','chandra-orchard','Woodland renewal survey','The orchard researchers are tracing the small recyclers and browsing animals of the Western Fold. No supernatural explanation is assumed.',[['Retain leaf mould and woodland cover for both species.',true],['Clear the woodland floor of leaf mould and remove all cover.',false]],75,[[-466,-50],[-359,-200]]],
];
export const FIELD_STUDIES = Object.freeze(Object.fromEntries(records.map(([zone,place,title,brief,answers,credits,approaches]) => [zone,Object.freeze({zone,place,title,brief,answers,credits,approaches,accepted:'field-survey-'+zone,reward:'field-survey-reward-'+zone,species:Object.freeze(byZone(zone).slice(0,2))})])));
export function studyStatus(study, has, received) {
 const observed=study.species.filter(s=>has('fauna-'+s.id));
 return {accepted:has(study.accepted),observed,claimed:received(study.reward),ready:observed.length===study.species.length};
}
export function studySubmission(study,status,answer) {
 if(status.claimed)return {ok:false,why:'This study has already been reported.'};
 if(!status.accepted)return {ok:false,why:'Accept the survey first.'};
 if(!status.ready)return {ok:false,why:'Record both species in the field before reporting.'};
 if(study.answers[answer]?.[1]!==true)return {ok:false,why:'That action would disturb the habitats. Review your observations and try again.'};
 return {ok:true,credits:study.credits};
}
