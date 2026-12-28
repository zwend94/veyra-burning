// Six optional field studies, one per community. The evidence must be read at
// its own physical station before an observation can be submitted to the local keeper.
import { REGIONS } from './elyndra-data.js';
export const STUDIES=[
 {title:'Terms of publication',question:'Two community records agree about the tide, but one contains a private berth address. What can the academy publish?',evidence:'The twin records agree to within one mark. One witness withheld permission to publish their address.',answers:['Publish the address with both readings','Publish the method and anonymised readings','Discard both observations'],right:1,report:'The academy publishes a method anyone can reproduce, without exposing the witness.'},
 {title:'Tidewing census',question:'The flight log records six adults and two young tidewings. How many birds should count toward the total?',evidence:'The ranger’s plate records six adult tidewings and two juveniles in one flock. The juveniles are counted separately by age.',answers:['Six; juveniles do not count','Ten; add two expected migrants','Eight; retain age categories'],right:2,report:'The ranger records the eight observed animals, with the two young retained as their own category.'},
 {title:'The spare claim',question:'The wreck receipt bears seal 17. Which licence permits moving only a loose fragment without taking the hull?',evidence:'The fragment receipt bears seal 17. Seal 12 is a survey-only permit; 23 claims a whole wreck without local consent.',answers:['Seal 17, fragment only','Seal 12, entire wreck','Seal 23, unrestricted removal'],right:0,report:'The harbour retains ownership of the wreck. Only the already detached fragment moves.'},
 {title:'A channel in balance',question:'The intake reads six measures. The lower garden needs four and the upper basin needs two. How much is unallocated?',evidence:'Intake 6, lower garden 4, upper basin 2. The surplus calculation counts both communities.',answers:['Two; ignore the upper basin','Zero; both commitments exhaust the flow','Six; the intake is unclaimed'],right:1,report:'Both downstream commitments remain recorded. The reserve is explicitly zero.'},
 {title:'The missing maker',question:'The rubbing proves the same cut appears on three stones. What does it establish about who cut them?',evidence:'Three different surfaces show the same repeated notch. No dated inscription, seal or author is present.',answers:['A specific ancient order built them','The notch identifies the Hush','The repeated cut, not the maker'],right:2,report:'The surveyor publishes the repeated feature and leaves authorship unassigned.'},
 {title:'Pressure witness',question:'The outer witness and the inner witness read 4 and 3 at the same time. What belongs in the public register?',evidence:'Outer witness 4; inner witness 3. An observer notes a possible calibration fault but has not established it.',answers:['Both readings and their one-unit difference','A fabricated average without uncertainty','The outer reading alone'],right:0,report:'The register preserves both readings. A calibration check, not a historical claim, is commissioned.'}
];
export const sidePoint=r=>[r.x-31,r.y,r.z+27];
export const studyFor=r=>STUDIES[r.act];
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
