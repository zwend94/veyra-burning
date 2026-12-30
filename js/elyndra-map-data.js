// What Elyndra's chart shows at boot: places and field studies, without the
// activities behind them. No registrations and no engine state.
import {V3} from './core.js';
import {EXPEDITION_SPOTS as SPOTS} from './elyndra-geography.js';
import {GEOGRAPHIC_SITES,LAGOON_PLATFORM} from './elyndra-archipelago.js';
import {VILLAGE_SPOTS} from './elyndra-reef-village-data.js';
import {CINDER_PRACTICE} from './elyndra-cinder-state.js';
export const MARKET_LOCUS='elyndra-pelagic-exchange';
export const SHIFT_SPOTS={sal:[59,8,122],orla:[63,8,146],fara:[116,8,132],pell:[131,8,158]};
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
export const compactMap=()=>[
 {id:MARKET_LOCUS,name:'Pelagic Exchange',key:'researcher',blurb:'Crownwater hydrograph hall and working public waterfront.'},
 {id:'elyndra-cinder-steps',name:'Cinder Steps',key:'barometer',blurb:'Follow the basalt avenue south from Silent Basin. Public heat gauges and a practice community.'},
 {id:'elyndra-vesper-cells',name:'Vesper Cells',key:'steward',blurb:'An independent heat-workers’ settlement farther along the same walkable ridge.'}
].map(({id,name,key,blurb})=>{const p=V3(...SPOTS[key]);return{id,name,x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true,blurb};});
export const shiftMap=()=>[
 {id:'elyndra-lab-annex',name:'Pelagic specimen lab',key:'sal',blurb:'A working public sample lab and instrument keeper.'},
 {id:'elyndra-packing-annex',name:'Pelagic packing room',key:'orla',blurb:'Public outbound samples and shipping observations.'},
 {id:'elyndra-operations-hall',name:'Pelagic operations room',key:'fara',blurb:'Shift lead handles the daily work register.'},
 {id:'elyndra-crew-court',name:'Coastal crew court',key:'pell',blurb:'Workers take a shaded rest here.'}
].map(({key,...q})=>{const p=V3(...SHIFT_SPOTS[key]);return {...q,p,x:p.x,y:p.y,z:p.z,layer:'surface',kind:'place',noTaxi:true};});
export function cinderPracticeMap(){const p=V3(...CINDER_PRACTICE.east);return{id:'elyndra-cinder-practice',name:'Cinder observation court',x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true,blurb:'Contemporary practice and paired observations, after the heat account.'};}
export const archipelagoMap=()=>[...GEOGRAPHIC_SITES,LAGOON_PLATFORM,...Object.values(VILLAGE_SPOTS)].map(q=>({...q,p:V3(q.x,q.y,q.z),layer:'surface',kind:'place',noTaxi:true}));
