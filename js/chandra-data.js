// Chandra: civic institutions, not a franchise analogue. Metres, x east, z south.
export const ZONE='chandra', ORBIT='chandra-orbit', TOP=1050, RADIUS=3300;
export const CENTER=[-30000,3800,18000], LIMIT=600;
export const CAPITAL='chandra-votive', STATION='chandra-parallax';
export const REMOTE=[{id:'chandra-lakecrest',name:'Lakecrest',x:325,z:-205,blurb:'A lakeward residential and diplomatic quarter.',pad:[350,-172],spawn:[336,-166],hall:[325,-218]},{id:'chandra-orchard',name:'Orchard Rise',x:-330,z:225,blurb:'A cultivated university annex beside working orchards.',pad:[-350,260],spawn:[-336,255],hall:[-330,212]}];
export const SITES={
  arrival:[0,118], pad:[0,147], assembly:[0,-64], ministry:[-52,-19],
  archive:[52,-19], university:[-52,45], market:[52,45],
  embassy:[-110,-64], garden:[110,-64], residence:[110,45],
  civic:[0,28], service:[8,28], carriage:[-27,112], shore:[220,90], lakecrest:REMOTE[0].hall, orchard:REMOTE[1].hall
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
export const ROADS=[[[0,-38],[0,122]],[[-125,12],[125,12]],[[-125,84],[125,84]],[[-90,12],[-90,84]],[[90,12],[90,84]]];
export const REGIONAL_ROADS=[[[125,12],[168,-40],[225,-100],[285,-165],[325,-185]], [[-125,84],[-179,110],[-232,159],[-282,197],[-330,245]]];
export function roadDist(x,z){
  let best=Infinity;for(const line of REGIONAL_ROADS)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    best=Math.min(best,Math.hypot(x-a-dx*t,z-b-dz*t));
  }return best;
}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function height(x,z) {
  // Civic streets/pads are level; hills rise gradually outside the district.
  const edge=ease((Math.max(Math.abs(x),Math.abs(z))-163)/125);
  const hills=12+11*Math.sin(x*.018)*Math.cos(z*.016)+8*Math.cos((x-z)*.009);
  const lake= Math.exp(-((x-315)**2+(z-45)**2)/9800)*38;
  let h=edge*(hills-lake);
  for(const p of REMOTE)h*=ease((Math.hypot(x-p.x,z-p.z)-53)/55);
  // The town road cut blends gradual terrain across a 30m shoulder.
  if(roadDist(x,z)<30)h*=.58+.42*ease((roadDist(x,z)-8)/22);
  return h;
}
export function fence(p){const d=Math.hypot(p.x,p.z);if(d>LIMIT){p.x*=LIMIT/d;p.z*=LIMIT/d;}}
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
  ...REMOTE.map(p=>[p.id,p.name,p.blurb,p.spawn]),
];
// Idempotent optional local state; preserves shared ground records and unknown future keys.
export function state(flags){
  let f=flags[ZONE];if(!f||typeof f!=='object'||Array.isArray(f))f=flags[ZONE]={};
  f.step=Number.isInteger(f.step)&&f.step>=0&&f.step<=9?f.step:0;
  if(!['publish','mediate'].includes(f.response))delete f.response;
  if(!['review','sunset'].includes(f.reform))delete f.reform;
  f.civic=Math.max(0,Math.min(100,Number.isFinite(f.civic)?f.civic:0));
  f.trust=Math.max(0,Math.min(100,Number.isFinite(f.trust)?f.trust:0));
  if(!['assigned','sampled'].includes(f.service))delete f.service;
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
