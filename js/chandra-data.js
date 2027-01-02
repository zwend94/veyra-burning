import {NORTHERN_LIMIT,NORTHERN_ROAD,NORTHERN_SPURS,NORTHERN_CHART,northernHeight,northernWeight,gridSurface} from './chandra-northern-data.js';
import {WILD_ROAD,WILD_SPURS,WILD_PLAZAS,WILD_CHART,wildHeight} from './chandra-wilds-data.js';
import {AVENUE,sevenHeight,sevenFence,canalAt,ashore,inValley} from './chandra-seven-data.js';
// Chandra: civic institutions, not a franchise analogue. Metres, x east, z south.
export const ZONE='chandra', ORBIT='chandra-orbit', TOP=1050, RADIUS=3300;
export const CENTER=[-30000,3800,18000], LIMIT=NORTHERN_LIMIT;
export const CAPITAL='chandra-votive', STATION='chandra-parallax';
export const REMOTE=[{id:'chandra-lakecrest',name:'Lakecrest',x:325,z:-205,blurb:'A lakeward residential and diplomatic quarter.',pad:[350,-172],spawn:[336,-166],hall:[325,-218]},{id:'chandra-orchard',name:'Orchard Rise',x:-330,z:225,blurb:'A cultivated university annex beside working orchards.',pad:[-350,260],spawn:[-336,255],hall:[-330,212]}];
export const SITES={
  arrival:[0,118], pad:[0,147], assembly:[0,-64], ministry:[-52,-19],
  archive:[52,-19], university:[-52,45], market:[52,45],
  embassy:[-110,-64], garden:[110,-64], residence:[110,45],
  civic:[0,28], service:[8,28], carriage:[-27,112], shore:[220,90], lakecrest:REMOTE[0].hall, orchard:REMOTE[1].hall, academy:[-330,185], academyGarden:[-330,160], academyArchive:[-311,185], culture:[325,-248], lakecrestMarket:[372,-199], forum:[-142,-24], fieldCommons:[-376,215]
};
export const VENUES=[
  ['Assembly of Tables',0,-79,65,40,19,'assembly'],
  ['Ministry of Accounts',-52,-29,32,31,12,'ministry'],
  ['Hall of Records',52,-29,32,31,11,'archive'],
  ['Civic College',-52,36,32,30,13,'university'],
  ['Ceramic Exchange',52,36,32,30,9,'market'],
  ['Liaison Court',-110,-73,34,30,12,'embassy'],
  ['Glass Garden Museum',110,-73,34,30,10,'garden'],
  ['Votive Residences',110,36,34,30,11,'residence'],
];
// Visual GLBs sit on or within these reserved collision volumes; the fallback
// mesh remains when loading is refused. All coordinates are authored once.
export const COLONNADE={x:-24,z:-55};
export const DISPLAYS=[
 ['table-set',-60,23,0,2.6,.65,2.1],
 ['holo-table',0,-93,0,4.4,.65,2.4],
 ['command-console',52,-36,1.05,1.5,.25,.7],
];
// Ground-level authored asset placements. Box colliders remain active in
// fallback; open archetypes use separate pillar footprints, not solid bounds.
export const CIVIC_ASSETS=[
 {id:'civic-monument',x:-15,z:30,scale:.7,box:[4.6,7,4.6],kind:'monument'},
 {id:'civic-plaza-pool',x:22,z:55,scale:.72,box:[10,2,10],kind:'pool'},
 {id:'residence-stack',x:133,z:45,scale:.86,box:[9.5,14.6,7.1],kind:'estate'},
 {id:'transit-stop',x:-18,z:104,scale:1,box:[6.4,2.92,2.6],kind:'stop'},
 {id:'listener-archive',x:-301,z:185,scale:1,box:[9,5.85,3.75],kind:'archive'},
 {id:'listener-tower',x:-350,z:175,scale:.68,box:[7.9,24.45,7.9],kind:'tower'},
 {id:'listener-chime',x:-337,z:164,scale:1,box:[1.65,2.86,1.65],kind:'chime'},
 {id:'witness-terminal',x:-370,z:215,scale:1.2,lift:1.15,box:[.78,1.149,.663],kind:'terminal'},
 {id:'street-tree',x:339,z:-235,scale:1.35,box:[3.3,6.3,3.2],kind:'tree'},
 {id:'metro-civic-colonnade',x:325,z:-258,scale:1,kind:'arcade'}
];
export const ROADS=[[[0,-38],[0,122]],[[-125,12],[125,12]],[[-125,84],[125,84]],[[-90,12],[-90,84]],[[90,12],[90,84]]];
export const REGIONAL_ROADS=[[[125,12],[168,-40],[225,-100],[285,-165],[325,-185]], [[-125,84],[-179,110],[-232,159],[-282,197],[-330,245]]];
const roadSegments=[...REGIONAL_ROADS,WILD_ROAD,...WILD_SPURS,NORTHERN_ROAD,...NORTHERN_SPURS,AVENUE].flatMap(line=>line.slice(1).map(([x,z],i)=>{
 const [a,b]=line[i],dx=x-a,dz=z-b;return [a,b,dx,dz,1/(dx*dx+dz*dz)];
}));
export function roadDist(x,z){
 let best=Infinity;
 for(let i=0;i<roadSegments.length;i++){ // indexed: this runs for every ground sample
  const q=roadSegments[i],a=q[0],b=q[1],dx=q[2],dz=q[3],inv=q[4];
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)*inv)),ox=x-a-dx*t,oz=z-b-dz*t;
  best=Math.min(best,ox*ox+oz*oz);
 }
 return Math.sqrt(best);
}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function rawHeight(x,z) {
  // Civic streets/pads are level; hills rise gradually outside the district.
  const edge=ease((Math.max(Math.abs(x),Math.abs(z))-163)/125);
  const hills=12+11*Math.sin(x*.018)*Math.cos(z*.016)+8*Math.cos((x-z)*.009);
  const lake= Math.exp(-((x-315)**2+(z-45)**2)/9800)*38;
  let h=edge*(hills-lake);
  for(let i=0;i<REMOTE.length;i++){const dx=x-REMOTE[i].x,dz=z-REMOTE[i].z;if(Math.abs(dx)<108&&Math.abs(dz)<108)h*=ease((Math.hypot(dx,dz)-53)/55);}
  // The town road cut blends gradual terrain across a 30m shoulder.
  const road=roadDist(x,z);if(road<30)h*=.58+.42*ease((road-8)/22);
  // Preserve existing civic and low-land topography. Only the far western uplands
  // gain new terrain and a new graded road.
  if(x< -340&&z<145)h=wildHeight(x,z,h,road);
  // Raise the visible outer lake rim to the dry shore before the water
  // polygon ends. This avoids the original dropped cylinder edge.
  const waterRadius=Math.abs(x-315)>=112||Math.abs(z-45)>=112?112:Math.hypot(x-315,z-45);
  if(waterRadius>65&&waterRadius<112&&h< -2)h+=( -2-h)*ease((waterRadius-65)/27)*(1-ease((waterRadius-103)/9));
  // Past the southern shoulder Sevenbridge draws its own finer ground, so the
  // old coarse mesh (which samples this function) sinks out of its way.
  if(z>600){h=sevenHeight(x,z,h);if(z>875)h-=14*ease((z-875)/30);}
  return northernHeight(x,z,h,road);
}
// Match the actual indexed rendered triangles in the expanded wilds; retain
// old civic/western recovery floors. Blend only in the existing outer shoulder.
export function height(x,z){
 if(z>875)return sevenHeight(x,z,0);
 const w=northernWeight(x,z);
 if(w<=.04)return rawHeight(x,z);
 const sampled=gridSurface(x,z,rawHeight);
 if(w>=.25)return sampled;
 const original=rawHeight(x,z);return original+(sampled-original)*ease((w-.04)/.21);
}
export const waterAt=(x,z)=>canalAt(x,z)||Math.hypot(x-315,z-45)<100&&height(x,z)<-3;
export const inBounds=(x,z)=>Math.hypot(x,z)<=LIMIT||inValley(x,z);
export const leaveWater=ashore;
export function fence(p,flying=false){sevenFence(p,LIMIT,flying);}
export const CHART=[
  [CAPITAL,'Votive Capital','A republic of records, not a monarchy.',SITES.arrival],
  ['chandra-assembly','Assembly of Tables','Seats elected to do specific work.',SITES.assembly],
  ['chandra-ministry','Ministry of Accounts','Public procurement and receipts.',SITES.ministry],
  ['chandra-archive','Hall of Records','The public docket, including its inconvenient pages.',SITES.archive],
  ['chandra-college','Civic College','Public policy and independent research.',SITES.university],
  ['chandra-market','Ceramic Exchange','Civilian market and repair counter.',SITES.market],
  ['chandra-embassy','Liaison Court','Accredited visitors make their case here.',SITES.embassy],
  ['chandra-museum','Glass Garden Museum','Records of the watershed and its keepers.',SITES.garden],
  ['chandra-residence','Votive Residences','A quiet address beside the common gardens.',SITES.residence],
  ['chandra-shore','Commonwater Shore','A public ecological survey station.',SITES.shore],
 ['chandra-academy','Common Measure Academy','A Listener-linked school of civic attention.',SITES.academy],
 ['chandra-field-commons','Orchard Field Commons','Public study hall and cultivated sample beds.',SITES.fieldCommons],
 ['chandra-public-forum','Public civic forum','An ordinary citizens’ forum linked to the west street.',SITES.forum],
 ['chandra-academy-garden','Measure Garden','A quiet public garden for reflective practice.',SITES.academyGarden],
 ['chandra-academy-archive','Academy Archive','Preserved accounts, with no revelation of the Hush.',SITES.academyArchive],
 ['chandra-lakecrest-culture','Lakecrest Cultural Court','Public estate archive and garden gallery.',SITES.culture],
 ['chandra-lakecrest-market','Lakecrest public market','Passenger provisions and publicly listed goods.',SITES.lakecrestMarket],
  ...REMOTE.map(p=>[p.id,p.name,p.blurb,p.spawn]),
  ...WILD_CHART,...NORTHERN_CHART,
];
// Idempotent optional local state; preserves shared ground records and unknown future keys.
export function state(flags){
  let f=flags[ZONE];if(!f||typeof f!=='object'||Array.isArray(f))f=flags[ZONE]={};
  f.step=Number.isInteger(f.step)&&f.step>=0&&f.step<=9?f.step:0;
  if(!['publish','mediate'].includes(f.response))delete f.response;
  if(!['review','sunset'].includes(f.reform))delete f.reform;
  f.civic=Math.max(0,Math.min(100,Number.isFinite(f.civic)?f.civic:0));
  f.trust=Math.max(0,Math.min(100,Number.isFinite(f.trust)?f.trust:0));
  if(!['assigned','sampled'].includes(f.service)){delete f.service;delete f.serviceSite;}
  else if(!['shore','fieldCommons','lakecrestMarket'].includes(f.serviceSite))f.serviceSite='shore'; // preserve pre-rotation saves
  if(f.residence!==true)delete f.residence;
  if(f.adviser!==true)delete f.adviser;
  if(!['lakecrest','orchard','return','done'].includes(f.liaison))delete f.liaison;
  if(!['review','sunset'].includes(f.accountability))delete f.accountability;
  return f;
}
const EVENTS=[
  ['assembly','accept'],['ministry','inspect'],['archive','verify'],['university','publish','mediate'],
  ['embassy','listen'],['garden','compare'],['assembly','review','sunset'],
  ['civic','witness'],['assembly','ratify']
];
export function advance(flags,site,action){
  const f=state(flags),e=EVENTS[f.step];
  if(!e||e[0]!==site||!e.slice(1).includes(action))return false;
  if(f.step===3)f.response=action;
  if(f.step===6)f.reform=action;
  f.step++;f.civic=Math.min(100,f.civic+(action==='publish'?15:action==='review'?12:8));
  f.trust=Math.min(100,f.trust+(action==='mediate'?18:action==='sunset'?12:6));
  return {step:f.step,credits:[0,0,0,200,0,0,350,0,0,850][f.step],xp: f.step===4?70:f.step===7?100:f.step===9?150:0};
}
export const STEPS=[
 ['A Public Receipt','Hear the assembly clerk.','assembly'],
 ['A Public Receipt','Inspect the ministry procurement receipt.','ministry'],
 ['A Public Receipt','Compare the signed record at the archive.','archive'],
 ['A Public Receipt','Consult the college: publish or mediate the record.','university'],
 ['The Common Table','Hear the accredited Liaison Court delegation.','embassy'],
 ['The Common Table','Check the museum watershed claim against its record.','garden'],
 ['The Common Table','Propose an independent review or a sunset clause.','assembly'],
 ['The Open Ledger','Attend the public witness table.','civic'],
 ['The Open Ledger','Return to the assembly to ratify your recommendation.','assembly']
];
