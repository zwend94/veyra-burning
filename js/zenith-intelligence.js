// Optional Liberation intelligence work, through the ordinary side-job runner.
// Two physical public desks, one surviving paper trail, no separate save engine.
import { G, V3 } from './core.js';
import { zenithPoint } from './zenith.js';
import { grant } from './commerce.js';
import { note } from './journal.js';

export const ZENITH_INTEL_KIND='road_zenith_clearance',ZENITH_INTEL_RECEIPT='roadZenithClearance';
const TITLE='A Clearance That Never Was';
const done=()=>G.flags.granted?.[ZENITH_INTEL_RECEIPT]===1;
const available=()=>!!G.joined&&G.story>=2&&!G.prologueActive&&!done();
// Side of each existing desk, outside the normal three-metre interaction
// radius; its actual furniture and ordinary journal/map action remain intact.
export const clearancePoint=id=>id==='records'?zenithPoint('hub-records').add(V3(4.5,0,0)):id==='observatory'?zenithPoint('hub-observatory').add(V3(-4.5,0,0)):null;
export function createZenithIntelligence(H){
 const {step,converse,choose,later,toast,npcMark,makeJob,startJob,running}=H;
 const within=at=>G.zone==='space'&&G.mode==='foot'&&!G.prologueActive&&G.player?.alive!==false&&G.api.dockedAt?.()==='zenith'&&G.api.playerPos().distanceTo(at)<=3;
 const physical=(id,text,label,brief,answers)=>()=>{
  let at,live=false;const s=step(text,{cp:true,marker:()=>({zone:'space',pos:clearancePoint(id),label}),
   start:(s,b)=>{at=clearancePoint(id);live=true;let h;
    const valid=()=>live&&!s.done&&running()===ZENITH_INTEL_KIND&&within(at);
    const open=()=>{if(!valid())return;choose('Zenith public records',TITLE,brief,[
     ...answers.map(a=>({t:a.t,f:later(()=>{if(!valid())return;if(!a.correct){toast(a.feedback,'info');return;}s.done=true;h?.remove();toast('Evidence copied.','good');})})),
     {t:'Leave the record',f:later()}
    ]);};
    h=b.interact({zone:'space',pos:at,r:2.8,footOnly:true,label,f:open});
   }});
  const release=s.end;s.end=()=>{live=false;release();};return s;
 };
 const opening=()=>choose('Moth','A Clearance That Never Was','I bought the public departure sheet. Is it a lie? A transit clerk at Zenith recorded a clearance, then marked the same convoy denied. Somebody has made an authorization look like an arrival. Copy the Meridian record and compare it with the Grand Concourse navigation register. Bring me the contradiction, not a rumour.',[
  {t:'Investigate the clearance (240 cr)',f:later(()=>{if(available()&&!running())startJob(makeJob(ZENITH_INTEL_KIND));})},{t:'Not now',f:later()}
 ]);
 const record=physical('records','Copy the Meridian freight clearance','Read the Meridian freight clearance','Meridian records desk: clearance Z-17, authorization signed, departure column pending. No recipient signature is recorded.',[{t:'Copy clearance Z-17',correct:true}]);
 const sky=physical('observatory','Compare the Grand Concourse navigation register','Compare the Grand navigation register','Grand navigation register: Z-17, departure denied at the gate; Z-71, departure authorised and recipient signed. Which contradicts the public clearance?',[
  {t:'Z-17: authorised, departure denied',correct:true},{t:'Z-71: recipient signed',correct:false,feedback:'Z-71 has a receipt. Compare the clearance number from the Meridian copy.'}
 ]);
 return {
  jobs:{[ZENITH_INTEL_KIND]:()=>({title:TITLE,reward:240,xp:180,roams:true,desc:'Compare two public Zenith records for Moth and identify a false assumption about a civilian clearance.',
   steps:()=>[record(),sky(),step('Take the two records back to Moth',{cp:true,talk:'moth',marker:()=>npcMark('moth'),onTalk:s=>converse([
    ['Moth','A stamp that admits it denied passage. I paid for that stamp once, and the clerks sold me a second copy with the lie still in it.','Z-17 never departed.'],
    ['Moth','Good. We can ask who barred the gate without calling missing people dead. I will send the actual number to the contacts at Halden.','Keep the record intact.']
   ],()=>{if(running()===ZENITH_INTEL_KIND&&!done())s.done=true;})})],
   win:()=>{if(grant({},ZENITH_INTEL_RECEIPT).ok){note('Moth received both Zenith records: clearance Z-17 was signed, but departure was denied. No arrival was asserted.');G.api.radio('Moth','The clerk can keep the stamp. We have the contradiction.');}}
  })},
  deeds:{[ZENITH_INTEL_KIND]:[0,['kindling',2]]},
  offers:()=>available()?[{kind:ZENITH_INTEL_KIND,title:TITLE,who:'moth',hint:'Compare the Meridian and Grand Concourse records at Zenith.'}]:[],
  finished:()=>done()?[{kind:ZENITH_INTEL_KIND,title:TITLE}]:[],
  spent:kind=>kind===ZENITH_INTEL_KIND&&done(),
  services:(id,busy)=>id==='moth'?(available()?[{t:'Ask about the Zenith clearance',note:TITLE,off:busy,f:later(opening)}]:done()?[{t:'What happened to the Zenith copy?',note:TITLE,f:later(()=>converse([['Moth','The clearance is in the ledger, intact. The people behind it still deserve an account of what happened. No second fee for the same copy.','Understood.']]))}]:[]):[],
 };
}
