import {cleanSecondTally} from './elyndra-second-tally.js';
import {cleanHarbour} from './elyndra-harbour-state.js';
import {cleanReefVillage} from './elyndra-reef-village-state.js';
import {cleanArchipelagoSurvey} from './elyndra-archipelago-state.js';
import {cleanCinderPractice} from './elyndra-cinder-state.js';
import {flattenExtension} from './elyndra-geography.js';
import {cleanShift} from './elyndra-shift-state.js';
import {cleanCompact} from './elyndra-compact-state.js';
// Elyndra's surveyed archipelago and local campaign. Pure data; no engine or global state.
export const ELYNDRA='elyndra', EORBIT='elyndra-orbit', TOP=1100, RADIUS=4200;
export const CENTER=[15000,-4000,42000], EDGE=1500;
export const REGIONS=[
 {id:'crownwater',name:'Crownwater',x:0,z:0,y:8,peak:18,kind:'academy',blurb:'The floating capital; the Open Measure teaches observation before conclusion.',person:'Keeper Sere Iral',task:'Review the charter',act:0},
 {id:'verdant-reach',name:'Verdant Reach',x:-670,z:-460,y:16,peak:70,kind:'forest',blurb:'Protected fern forests and migratory tidewings.',person:'Ranger Nevi Sol',task:'Record the tidewing census',act:1},
 {id:'shattered-coast',name:'Shattered Coast',x:670,z:-440,y:6,peak:35,kind:'salvage',blurb:'Working ports among the fractured reefs.',person:'Broker Tessa Rill',task:'Audit the salvage licence',act:2},
 {id:'skyroot-highlands',name:'Skyroot Highlands',x:0,z:-1000,y:90,peak:195,kind:'monastery',blurb:'Observatories above the cloud line.',person:'Reader Oren Latt',task:'Compare the observatory reading',act:3},
 {id:'silent-basin',name:'Silent Basin',x:-730,z:570,y:18,peak:57,kind:'ruins',blurb:'Unattributed foundations, never assigned to a known builder.',person:'Surveyor Dain Tess',task:'Document the stone without removing it',act:4},
 {id:'drowned-archive',name:'Drowned Archive',x:700,z:575,y:6,peak:28,kind:'archive',blurb:'A coastal landing and submerged pressure gallery.',person:'Engineer Sova Vey',task:'Read the submerged witness register',act:5},
];
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
export function region(id){return REGIONS.find(r=>r.id===id);}
export function groundHeight(x,z){
 let h=-29;
 for(let i=0;i<REGIONS.length;i++){
  const r=REGIONS[i],dx=x-r.x,dz=z-r.z;if(Math.abs(dx)>=315||Math.abs(dz)>=315)continue; // open sea
  const d=Math.hypot(dx,dz), cap=1-smooth((d-90)/150), rise=1-smooth((d-85)/230);
  const rough=(Math.sin(x*.027)*Math.cos(z*.023)+Math.sin((x+z)*.013))*4;
  let island=-29+(r.peak+29)*rise+rough*rise;island=mix(island,r.y,cap);
  if(r.kind==='archive') {const q=Math.hypot(x-(r.x+30),z-(r.z+38));island=mix(island,-14,1-smooth((q-7)/40));}
  h=Math.max(h,island);
 }
 return flattenExtension(x,z,h);
}
export const padPoint=r=>[r.x-49,r.y,r.z];
export const spawnPoint=r=>[r.x-29,r.y,r.z];
export const npcPoint=r=>[r.x,r.y,r.z-7];
export const researchPoint=r=>r.kind==='archive'?[r.x+30,groundHeight(r.x+30,r.z+38),r.z+38]:[r.x+30,r.y,r.z+14];
export const CAMPAIGN=[
 {title:'I — The Terms of Observation',text:'Meet Keeper Sere at Crownwater and accept an independent charter.',region:'crownwater'},
 {title:'I — The Living Record',text:'Fly to Verdant Reach; compare the ranger’s observation at the census marker.',region:'verdant-reach'},
 {title:'II — A Licence to Take',text:'Inspect the salvage manifest at Shattered Coast. Its claim is not proof.',region:'shattered-coast'},
 {title:'II — Above the Rain',text:'Compare the Skyroot reading with the local archive.',region:'skyroot-highlands'},
 {title:'III — The Unassigned Stone',text:'Document the Silent Basin stones in place. Their authors remain unknown.',region:'silent-basin'},
 {title:'III — The Pressure Gallery',text:'Walk down the protected passage at Drowned Archive and check its witness register.',region:'drowned-archive'},
 {title:'IV — The Right to Refuse',text:'Return to Crownwater and submit a recommendation to the Open Measure.',region:'crownwater'},
];
const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
export function cleanElyndra(record){
 const r=plain(record)?record:{},step=Number.isInteger(r.step)&&r.step>=0&&r.step<=7?r.step:0;
 const safe={...r,step, surveys:Number.isInteger(r.surveys)&&r.surveys>=0&&r.surveys<=63?r.surveys:0,service:Number.isInteger(r.service)&&r.service>=0?Math.min(r.service,999):0};
 if(!['preserve','licensed','sealed'].includes(r.choice))delete safe.choice;
 if(safe.step===7&&!safe.choice)safe.step=6;
 if(!Number.isInteger(r.latestDay)||r.latestDay<0)delete safe.latestDay;
 if(!Number.isInteger(r.dailyMask)||r.dailyMask<0||r.dailyMask>63)delete safe.dailyMask;
 safe.sideRead=Number.isInteger(r.sideRead)&&r.sideRead>=0&&r.sideRead<=63?r.sideRead:0;safe.sideDone=(Number.isInteger(r.sideDone)&&r.sideDone>=0&&r.sideDone<=63?r.sideDone:0)&safe.sideRead;
 // Optional Open Measure testimony is scoped to this world, and requires both completed studies.
 const testimony=Number.isInteger(r.testimony)&&r.testimony>=0&&r.testimony<=3?r.testimony:0;
 if(safe.step===7&&r.consultation===true){safe.consultation=true;safe.testimony=testimony&((safe.sideDone&2?1:0)|(safe.sideDone&32?2:0));}
 else {delete safe.consultation;delete safe.testimony;}
 if(safe.testimony!==3||!['method','community'].includes(r.consultationChoice))delete safe.consultationChoice;
 if(Object.hasOwn(r,'compact'))safe.compact=cleanCompact(r.compact);
 if(safe.step===7&&safe.compact?.step===5&&Object.hasOwn(r,'cinderPractice'))safe.cinderPractice=cleanCinderPractice(r.cinderPractice);else delete safe.cinderPractice;
 if(safe.step===7&&Object.hasOwn(r,'coastalShift'))safe.coastalShift=cleanShift(r.coastalShift);else delete safe.coastalShift;
 if(Object.hasOwn(r,'archipelagoSurvey'))safe.archipelagoSurvey=cleanArchipelagoSurvey(r.archipelagoSurvey);
 if(Object.hasOwn(r,'reefVillage'))safe.reefVillage=cleanReefVillage(r.reefVillage);
 if(Object.hasOwn(r,'secondTally'))safe.secondTally=cleanSecondTally(r.secondTally);
 if(Object.hasOwn(r,'harbour'))safe.harbour=cleanHarbour(r.harbour);
 safe.residence=r.residence===true;safe.companion=r.companion===true;
 return safe;
}
export function progress(record,id,choice){
 const expected=CAMPAIGN[record.step]?.region;if(expected!==id)return false;
 if(record.step===6&&!['preserve','licensed','sealed'].includes(choice))return false;
 if(record.step===6)record.choice=choice;
 if(record.step<6)record.surveys|=1<<record.step;
 record.step++;return true;
}
export function dailySurveyDue(record,id,day){
 const i=REGIONS.findIndex(r=>r.id===id);if(i<0||!Number.isInteger(day)||day<0||record.step<=i)return false;
 if((record.latestDay??-1)>day)return false;
 return record.latestDay!==day||!(record.dailyMask&1<<i);
}
export function dailySurvey(record,id,day){
 if(!dailySurveyDue(record,id,day))return false;
 const i=REGIONS.findIndex(r=>r.id===id);
 if(record.latestDay!==day){record.latestDay=day;record.dailyMask=0;}
 record.dailyMask|=1<<i;record.service=Math.min(999,record.service+1);return true;
}
export const rank=r=>r.step<1?'Visitor':r.step<3?'Observer':r.step<7?'Field reader':r.service<6?'Witness':'Charter keeper';

// The Unpublished Interval: a finite optional cross-region deliberation, not another charter.
export function consultationStage(f){
 if(f.step!==7)return null;
 if(f.consultationChoice)return null;
 if(!f.consultation)return null;
 return !(f.testimony&1)?'verdant-reach':!(f.testimony&2)?'drowned-archive':'crownwater';
}
export function startConsultation(f){if(f.step!==7||f.consultation)return false;f.consultation=true;f.testimony=0;return true;}
export function consultationWitness(f,id){
 const bit=id==='verdant-reach'?1:id==='drowned-archive'?2:0,study=bit===1?2:32;
 if(!bit||!f.consultation||f.consultationChoice||!(f.sideDone&study)||(f.testimony&bit))return false;
 f.testimony|=bit;return true;
}
export function concludeConsultation(f,choice){
 if(f.step!==7||!f.consultation||f.testimony!==3||f.consultationChoice||!['method','community'].includes(choice))return false;
 f.consultationChoice=choice;return true;
}
