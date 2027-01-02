// Save-only schema: no Three.js/renderer/engine dependency.
export const RACER_IDS=Object.freeze(['cinder','reed','salt','copper','indigo']);
export const CLUB_HEATS=Object.freeze([
 {name:'Qualifier',maxRank:4,maxContacts:2,rule:'Finish with at most 2 contacts'},
 {name:'Podium heat',maxRank:2,maxContacts:0,rule:'Top 2 with no contacts in a different rental'},
 {name:'Final',maxRank:1,maxContacts:0,rule:'Win with no contacts in a third rental'},
].map(Object.freeze));
const validMs=ms=>Number.isInteger(ms)&&ms>=15000&&ms<=7200000;
export function qualifiesClubHeat(league,row){
 const heat=CLUB_HEATS[league.length];
 return !!(heat&&row&&RACER_IDS.includes(row.id)&&validMs(row.ms)&&Number.isInteger(row.rank)&&row.rank>=1&&row.rank<=heat.maxRank&&Number.isInteger(row.contacts)&&row.contacts>=0&&row.contacts<=heat.maxContacts&&!league.some(r=>r.id===row.id));
}
export function cleanRaceRecord(o){
 const best={};for(const id of RACER_IDS){const ms=o?.best?.[id];if(validMs(ms))best[id]=ms;}
 const league=[];
 if(Array.isArray(o?.league))for(const row of o.league.slice(0,CLUB_HEATS.length)){
  // A damaged heat invalidates the remaining sequence. Never infer old
  // podiums or clean finishes from personal-best times or prize receipt.
  if(!qualifiesClubHeat(league,row))break;
  league.push({id:row.id,ms:row.ms,rank:row.rank,contacts:row.contacts});
 }
 return {best,rewarded:o?.rewarded===true,...(league.length&&{league})};
}
