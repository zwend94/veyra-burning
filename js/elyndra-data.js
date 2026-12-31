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
 {title:'I — The Terms of Observation',text:"Speak with Keeper Sere Iral at Crownwater's court and accept the charter.",region:'crownwater'},
 {title:'I — The Living Record',text:'Reach Verdant Reach by ferry or flight. Record the tidewing census at the public observation marker.',region:'verdant-reach'},
 {title:'II — A Licence to Take',text:'Travel to Shattered Coast and inspect the salvage manifest east of the court; distinguish its licence from its claim.',region:'shattered-coast'},
 {title:'II — Above the Rain',text:'Travel to Skyroot Highlands and compare the upper and lower readings at the public station.',region:'skyroot-highlands'},
 {title:'III — The Unassigned Stone',text:'Travel to Silent Basin and document the stone at the survey marker. Leave it in place; its authors are unknown.',region:'silent-basin'},
 {title:'III — The Pressure Gallery',text:'Travel to Drowned Archive. Walk down the protected passage and compare both pressure witnesses.',region:'drowned-archive'},
 {title:'IV — The Right to Refuse',text:"Return to Sere at Crownwater's court. Compare the consequences and choose how the charter handles its records.",region:'crownwater'},
];
// What each local witness can establish, why it matters, and what they must
// keep uncertain. These are prose records, not a second progression authority.
export const CHARTER_FIELD = Object.freeze({
 'verdant-reach':Object.freeze({
  greeting:"My volunteers can count the tidewings from the trail, but the academy cannot pay their wages in pretty charts. I need evidence that keeps the nesting ground intact and the census useful.",
  guidance:"The census marker stands east of the court. Record the birds we saw; an unobserved interval stays blank, not zero.",
  observation:"The young and adult tidewings are counted separately. A storm interrupted the census; we did not observe the missing interval. If I issue a confident total, the next ranger will inherit a lie.",
  journal:"The census preserves separate age groups and an unobserved interval; missing observations are not zero."
 }),
 'shattered-coast':Object.freeze({
  greeting:"Licensed salvage keeps this quay working. The reef wardens are right to ask where the licence ends. A signed inventory is proof of what was recovered, not proof that I own the whole wreck.",
  guidance:"Read the manifest east of the court before visiting the sorting hall. The recovered fragment and the hull have different claims.",
  observation:"Read the two entries: a loose fragment has an inventory, while the hull is still subject to the coast's survey. My permit pays for work on the fragment. It's not title to anything that happens to lie nearby.",
  journal:"A fragment's permit and inventory are recorded separately from the unassigned hull."
 }),
 'skyroot-highlands':Object.freeze({
  greeting:"When a visitor looks down from here, the upper basin seems to have water to spare. Ask the lower gardens what has already been promised. A reading without the other witness can cost someone a crop.",
  guidance:"Compare the public measurement east of the court with both basin commitments, not just the upper instrument.",
  observation:"The upper instrument records what arrives; the lower steward keeps a separate account of what is committed. Neither record alone can establish a surplus for a new user. Keep their measurement conditions with the reading.",
  journal:"Both basin readings and their separate commitments stay in the public record."
 }),
 'silent-basin':Object.freeze({
  greeting:"Every season another visitor comes asking me to name the builder. I can describe a notch worn into its side, and I can repeat a survey. I cannot sign the name they came looking for.",
  guidance:"The stone lies east of the court. Make a record without lifting it or guessing who placed it there.",
  observation:"The exposed stone carries a notch and a weathered surface. My drawing shows both. There is no authenticated maker's mark or witnessed provenance here. Leave the stone where the next reader can check it.",
  journal:"The notch and weathering are documented in place; the stone's author remains unassigned."
 }),
 'drowned-archive':Object.freeze({
  greeting:"The pressure gallery is a working shelter before it is an archive. If I hide a difference between instruments to please an examiner, it is my crew that has to return to the gallery.",
  guidance:"The roofed ramp leads down to the protected below-water witness register. Keep both readings, even if they disagree.",
  observation:"The outer and inner witnesses do not give the same reading. Calibration is one possible explanation, not an established fault. Record both numbers for the technicians. Neither tells us who built the older foundations.",
  journal:"Both pressure readings and their unresolved discrepancy are retained for calibration review."
 }),
});
export const CHARTER_START=Object.freeze({
 text:"You came to learn what the islands can tell us. The Open Measure pays its witnesses for what they actually record, even when that is no answer at all. Five communities hold five pieces of evidence. Bring their records back without taking a site or promising access you do not own. No oath, no allegiance: use the public ferries or your own ship.",
 journal:"Accepted the public charter at Crownwater: five independent community observations, no exclusive oath."
});
export const CHARTER_RECOMMENDATIONS=Object.freeze({
 preserve:Object.freeze({label:'Preserve the sites in place',terms:'Keep original sites and instruments with their communities; public survey copies remain available. Verdant Reach receives the enhanced daily field-survey payment (100 cr). This does not forbid ordinary travel or commerce.',journal:'Preserve original sites in community custody; public copies remain available.'}),
 licensed:Object.freeze({label:'License limited public research',terms:'Allow research within revocable, explicitly limited permissions. Shattered Coast receives the enhanced daily field-survey payment (100 cr). A research permit never grants ownership of an entire site.',journal:'Recommend limited, revocable research permissions, not ownership of the surveyed sites.'}),
 sealed:Object.freeze({label:'Seal vulnerable locations, publish methods',terms:'Withhold vulnerable locations from visitor reports while keeping non-identifying methods open to challenge. Drowned Archive receives the enhanced daily field-survey payment (100 cr). This is not a secret origin claim.',journal:'Keep vulnerable locations in local custody; publish non-identifying observation methods.'}),
});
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
