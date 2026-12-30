// Six optional field studies, one per community. The evidence must be read at
// its own physical station before an observation can be submitted to the local keeper.
import { REGIONS } from './elyndra-data.js';
export {STUDIES,sidePoint,studyFor} from './elyndra-map-data.js';
import {STUDIES} from './elyndra-map-data.js';
export function readStudy(f,id){const i=REGIONS.findIndex(r=>r.id===id);if(i<0)return false;const bit=1<<i;f.sideRead|=bit;return true;}
export const studied=(f,id)=>!!(f.sideRead&(1<<REGIONS.findIndex(r=>r.id===id)));
export const submitted=(f,id)=>!!(f.sideDone&(1<<REGIONS.findIndex(r=>r.id===id)));
export function submitStudy(f,id,answer){const i=REGIONS.findIndex(r=>r.id===id);if(i<0||!studied(f,id)||submitted(f,id)||answer!==STUDIES[i].right)return false;f.sideDone|=1<<i;f.service=Math.min(999,f.service+1);return true;}

// The completed charter's existing recommendation changes what each local
// keeper tells the visitor. No new flags, rewards, rights or Hush revelations.
const CHARTER_AFTERMATH=Object.freeze({
 'crownwater':{
  preserve:'Sere has laid the survey copies on the public table. Visitors may compare them here; the sites themselves remain in their communities.',
  licensed:'Sere keeps the research licences next to their dates of review. An independent observer can see where permission ends.',
  sealed:'Sere has removed vulnerable coordinates from the visitor copies, not the observation method. A keeper can still challenge the redacted account.'
 },
 'verdant-reach':{
  preserve:'Nevi records the tidewings from the existing trail. No nesting material leaves the reserve to make a more impressive academy display.',
  licensed:'Nevi has marked the observation hours in the permit ledger. Visiting researchers must stand back when the flock changes course.',
  sealed:'Nevi posts the census totals but covers the nesting coordinates. A blank on the visitor map is not an invitation to search for a nest.'
 },
 'shattered-coast':{
  preserve:'Tessa has separated the loose salvage on the public counter from the surveyed hull. The wreck stays with the coast that watches it.',
  licensed:'Tessa keeps a fragment permit clipped to its inventory. A licence to examine one piece does not grant the right to tow the wreck away.',
  sealed:'Tessa supplies the dated manifest without the vulnerable reef bearings. A broker may request a witnessed visit, not simply buy the way in.'
 },
 'skyroot-highlands':{
  preserve:'Oren welcomes students at the public observatory. The instruments remain on the heights; the academy must come to the reading.',
  licensed:'Oren writes each visiting scholar beside the measurement conditions. If a second observer disagrees, both readings stay in the record.',
  sealed:'Oren has published the water-measurement procedure without sensitive site coordinates. The upper basin and lower garden can still compare their commitments.'
 },
 'silent-basin':{
  preserve:'Dain returns the rubbing to the survey board beside the marked path. The notch can be studied without carrying away the stone.',
  licensed:'Dain compares the guest researcher’s drawing with the local copy. The permit covers a method, not a claim about who made the foundations.',
  sealed:'Dain keeps the drawing public and the vulnerable path in local custody. The missing attribution remains a missing attribution.'
 },
 'drowned-archive':{
  preserve:'Sova leaves the pressure witnesses in service where they were installed. A visitor can ask about the readings without removing a gauge.',
  licensed:'Sova has posted the paired calibration schedule for visiting instrument technicians. An unexplained difference is still an unexplained difference.',
  sealed:'Sova shares the two readings and their uncertainty, not directions to vulnerable chambers. Any further visit requires the community’s permission.'
 },
});
export function charterAftermath(f,id){
 return f?.step===7&&Object.hasOwn(CHARTER_AFTERMATH,id)&&Object.hasOwn(CHARTER_AFTERMATH[id],f.choice)?CHARTER_AFTERMATH[id][f.choice]:'';
}
