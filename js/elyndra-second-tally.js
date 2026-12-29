// The Second Tally: optional follow-up to the existing Pelagic observations.
// Pure state and lines; no global write, new campaign gate or new NPC.
import {readConvergence} from './convergence-state.js';
const ORIGINS=['open','sealed','local'], OBSERVATIONS=['correction','uncertain'], WITNESS=['duplicate','restricted'], ENDINGS=['publish','protect'];
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
export function cleanSecondTally(raw){
 const r=plain(raw)?raw:{};
 let step=Number.isInteger(r.step)&&r.step>=0&&r.step<=4?r.step:0;
 const origin=ORIGINS.includes(r.origin)?r.origin:null,observation=OBSERVATIONS.includes(r.observation)?r.observation:null,witness=WITNESS.includes(r.witness)?r.witness:null,ending=ENDINGS.includes(r.ending)?r.ending:null;
 if(step>=1&&!origin)step=0;
 if(step>=2&&!observation)step=1;
 if(step>=3&&!witness)step=2;
 if(step>=4&&!ending)step=3;
 return{step,origin:step>=1?origin:null,observation:step>=2?observation:null,witness:step>=3?witness:null,ending:step>=4?ending:null};
}
// Capture the public campaign precedent as context, never a prerequisite.
// A partial/malformed chapter save cannot supply a false finished premise.
export function tallyOrigin(flags){
 const c=readConvergence(flags);return c.done.includes('cv_elyndra')&&['open','sealed'].includes(c.picks.elyndra)?c.picks.elyndra:'local';
}
export function tallyAct(raw,action,arg,{observed=false,origin='local'}={}){
 const s=cleanSecondTally(raw);
 if(action==='start'&&s.step===0&&observed&&ORIGINS.includes(origin)){s.step=1;s.origin=origin;}
 else if(action==='read'&&s.step===1&&OBSERVATIONS.includes(arg)){s.step=2;s.observation=arg;}
 else if(action==='witness'&&s.step===2&&WITNESS.includes(arg)){s.step=3;s.witness=arg;}
 else if(action==='decide'&&s.step===3&&ENDINGS.includes(arg)){s.step=4;s.ending=arg;}
 else return null;return s;
}
export const SECOND_TALLY={
 title:'The Second Tally',
 start:'Look into the repeated mooring entry',
 reading:{correction:'Retain both timestamps and count one source',uncertain:'Record the uncertain interval, not a second source'},
 badReading:'Treat the two lines as independent readings',
 witness:{duplicate:'Record the repeated tag as one witness',restricted:'Record the witness without the exact fragment location'},
 badWitness:'Use the duplicate tag to claim the wreck',
 ending:{publish:'Publish the corrected route and the source discrepancy',protect:'Keep the route public, protect the source location'},
 codex:{publish:'elyndra-second-tally-public',protect:'elyndra-second-tally-protected'},
 reward:{publish:{credits:180,items:[['repair_kit',1]]},protect:{credits:180,items:[['medkit',1]]}}
};
const precedent={open:'You opened the observation in the wider passage talks. That does not make two copies into two witnesses.',sealed:'You kept the observation sealed in the wider passage talks. We still have to publish a safe route.',local:'We have an open charter for local observation. You need no galactic commission.'};
export function tallyBrief(site,raw,origin='local'){
 const s=cleanSecondTally(raw),end=s.ending;
 if(end){
  const result=end==='publish'?'The corrected public ledger identifies the source discrepancy without claiming the fragment.':'The public route remains available; the sensitive fragment coordinates stay in the local witness ledger.';
  if(site==='ria')return result+' I have marked the correction on my chart.';
  if(site==='ivo')return result+' A survey is evidence, not a salvage title.';
  if(site==='hall')return result+' The assembly posted the decision; your duty is closed.';
  return result;
 }
 if(site==='ria'&&s.step===0)return 'Two mooring entries copy the same source tag. A second line might be a genuine later reading, but the paper alone cannot tell us. '+precedent[origin];
 if(site==='ria'&&s.step>0)return s.step===1?'Start at the lagoon register; follow the graded descent and the physical boardwalk.':s.step===2?'Take the paired reading to Surveyor Ivo Sel at Shattered East Watch; his source copy is independent of our office.':'Nera will hear both accounts at the Tide Assembly Hall on Pelagic Terrace.';
 if(site==='platform'&&s.step===1)return 'The register shows 06:10 and 06:40 with the same instrument/source mark. The later line does not identify a second instrument. Keep the timestamps distinct without inventing a witness.';
 if(site==='ivo'&&s.step===2)return 'I have the departure copy. It bears the same source tag as your lagoon register. The printed fragment coordinates belong to an unverified report, not a claim. What may this account establish?';
 if(site==='hall'&&s.step===3)return 'Ria found one source and two recorded times. Ivo independently confirmed that the fragment tag repeats. '+(s.observation==='uncertain'?'Your account preserves the uncertain interval. ':'Your account preserves both timestamps. ')+(s.witness==='restricted'?'You retained the witness without precise fragment coordinates. ':'You retained the duplicate-source finding. ')+' The assembly can publish the discrepancy or keep the location in the witness ledger; the safe deep-water route stays public either way.';
 return '';
}
export function tallyObjective(raw){
 const s=cleanSecondTally(raw);return [{}, {site:'platform',text:'Walk to the Pelagic Lagoon observation platform and compare the two time marks.'},{site:'ivo',text:'Visit Surveyor Ivo Sel at Shattered East Watch and compare the repeated source tag.'},{site:'hall',text:'Return to Nera Sen at the Tide Assembly Hall and file the two accounts.'},{}][s.step];
}
