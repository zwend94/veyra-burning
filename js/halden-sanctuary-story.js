// The Empty Launch: court-local, optional witness work. No Hush unlock or
// alignment grant; consent belongs to the witness, not the investigator.
import { G,V3 } from './core.js';
import { ui } from './ui.js';
import { registerContact,nudge,stage } from './relations.js';
import { CODEX,note,unlock } from './journal.js';
import { sanctuaryInside } from './halden-sanctuary-plan.js';
import { zenithPoint } from './zenith.js';
import { addXp } from './rpg.js';

export const NERET='halden-listener-neret', SIVI='halden-listener-sivi';
export const CASE_RECORD=[254.5,0,11.8];
const choices=['anonymous','public-only'], findings=['hold','correct','compare'], hearings=['local','joint'];
// Existing passenger concourse and an unobstructed approach to the Zenith
// directory. No new dock, taxi, building or transport mechanism.
export const ROUTE_ZENITH_OFFSET=[0,0,6];
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function cleanCourtStudy(raw){
 const v=plain(raw)?raw:{},heard=v.heard===true,accepted=heard&&v.accepted===true;
 const consent=accepted&&choices.includes(v.consent)?v.consent:null;
 const record=accepted&&v.record===true;
 const finding=consent&&record&&findings.includes(v.finding)?v.finding:null;
 const introduced=!!finding&&v.introduced===true;
 const anchorage=introduced&&v.anchorage===true,zenith=anchorage&&v.zenith===true;
 const hearing=zenith&&hearings.includes(v.hearing)?v.hearing:null;
 return {heard,accepted,consent,record,finding,introduced,anchorage,zenith,hearing};
}
export function courtStudyAct(raw,action,arg){
 const s=cleanCourtStudy(raw);
 if(action==='heard'&&!s.heard)s.heard=true;
 else if(action==='accept'&&s.heard&&!s.accepted)s.accepted=true;
 else if(action==='witness'&&s.accepted&&!s.consent&&choices.includes(arg))s.consent=arg;
 else if(action==='record'&&s.accepted&&!s.record)s.record=true;
 else if(action==='conclude'&&s.record&&s.consent&&!s.finding&&findings.includes(arg))s.finding=arg;
 else if(action==='introduce'&&s.finding&&!s.introduced)s.introduced=true;
 else if(action==='anchorage'&&s.introduced&&!s.anchorage)s.anchorage=true;
 else if(action==='zenith'&&s.anchorage&&!s.zenith)s.zenith=true;
 else if(action==='hearing'&&s.zenith&&!s.hearing&&hearings.includes(arg))s.hearing=arg;
 else return null;
 return s;
}
const descriptions={
 hold:'Carry the public contradiction forward without a judgement. The old receipt remains attached to the new account.',
 correct:'Publish the two ordinary clock readings with a correction that names no witness.',
 compare:'Send a limited comparison to another public passenger office; it must not carry a private witness name.'
};
// Sivi only speaks about the public filing, and never reopens the witness
// decision. These are reflections of recorded outcomes, not new testimony.
const neretConsent={
 anonymous:'Sivi trusted us with an anonymous observation. We may compare public receipts, but no outside office is entitled to her testimony.',
 'public-only':'Sivi chose not to give testimony. The account will stand on the public receipts alone; the hearing will not ask her to reconsider.'
};
const neretFinding={
 hold:'We retained the contradiction at Halden. A receiving office might help us understand the mismatch, but cannot make the old reading disappear.',
 correct:'We published a nameless correction at Halden. Other clerks may consult that correction, without treating it as more certain than their own receipts.',
 compare:'We agreed to an independent clock comparison. We can now ask each office to explain its own entry without asking it to endorse ours.'
};
const hearingContext=s=>[neretConsent[s.consent],neretFinding[s.finding]].filter(Boolean).join(' ');
const siviFindings={
 hold:' Neret says both readings remain in the register. I can return to the question without pretending I know the answer.',
 correct:' The public correction names no witness. A clerk can see where the readings disagree without asking me to say more.',
 compare:' An independent passenger office can compare the clocks. They need the receipts, not somebody else’s name.'
};
const siviHearings={
 local:' The local hearing keeps the question here at Halden. No other office has to accept our answer.',
 joint:' The limited joint comparison asks other offices for their public records. My boundary still stands.'
};
registerContact(NERET,'Keeper Neret','Veyra');
registerContact(SIVI,'Sivi','Veyra');
for(const [id,cat,title,description] of [
 [NERET,'people','Keeper Neret','A public Listener keeper at Halden. The Listening Court teaches attention before certainty. Neret will not call an unanswered question a failure.'],
 [SIVI,'people','Sivi','A student who keeps the public chime and transport registers. Sivi may offer testimony without surrendering her name.'],
 ['halden-empty-launch','places','The Empty Launch','A Halden public receipt records a completed rescue launch while a second ordinary log records its return empty. Neither account establishes the reason. The court keeps both timestamps.'],
 ['fractured-routes-public','places','Fractured Routes','A passenger schedule at the Anchorage and a receiving ledger at the Zenith Exchange describe the same civilian passage differently. Public service remains open while each institution considers a correction.']
])CODEX[id]={id,cat,title,text:description};
export function createCourtStudy(){
 let handle=null,routeHandle=null,routeKind=null,raw=Symbol(),current;
 const read=()=>{const v=G.flags.courtStudy;if(v!==raw){raw=v;current=cleanCourtStudy(v);}return current;};
 const valid=()=>G.zone==='city'&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&sanctuaryInside(G.player.body.p);
 const at=(pos,r=4.2)=>valid()&&Math.hypot(G.player.body.p.x-pos[0],G.player.body.p.z-pos[2])<=r;
 const present=()=>valid()&&read().accepted&&!read().record&&!read().finding;
 function remove(){handle?.remove();handle=null;}
 function sync(){
  if(!present()){remove();return;}
  if(!handle&&G.api?.interact)handle=G.api.interact({zone:'city',footOnly:true,pos:V3(...CASE_RECORD),r:2.8,label:'Compare the public rescue launch registers',f:record});
 }
 function commit(action,arg){
  if(!valid())return false;
  if(action==='record'&&!at(CASE_RECORD))return false;
  if(!['heard','record'].includes(action)){
   const id=action==='witness'?SIVI:NERET;
   const pos=G.npcs?.[id]?.pos;
   if(!pos||!at([pos.x,pos.y,pos.z])||Math.abs(G.player.body.p.y-pos.y)>3.2)return false;
  }
  return apply(action,arg);
 }
 function apply(action,arg){
  const s=courtStudyAct(read(),action,arg);if(!s)return false;G.flags.courtStudy=s;
  switch(action){
   case 'accept':nudge(NERET,5,'court-empty-launch-open');note('The Empty Launch: Neret asked for two public registers and Sivi’s voluntary account.');break;
   case 'witness':nudge(SIVI,arg==='anonymous'?12:7,'court-witness-consent');note(arg==='anonymous'?'Sivi offered a narrow anonymous observation. Her name must not be published.':'Sivi withheld testimony. The two public registers remain sufficient.');break;
   case 'record':unlock('halden-empty-launch');note('The Empty Launch: the signed rescue delivery and the empty return both have ordinary timestamps. Neither says why.');break;
   case 'conclude':nudge(NERET,arg==='hold'?12:arg==='correct'?9:7,'court-empty-launch-finding');nudge(SIVI,arg==='correct'?7:arg==='hold'?5:8,'court-empty-launch-finding');note('The Empty Launch: '+descriptions[arg]);ui.banner('The Empty Launch','The account is filed · witness identity protected','mission-completed');break;
   case 'introduce':note('Fractured Routes: compare the public passenger ledger in the Anchorage’s west concourse, then the receiving record by Zenith’s main directory. Existing normal flight and public Spindle cabin access apply; return to Neret.');break;
   case 'anchorage':note('Fractured Routes: the Anchorage passenger clerk confirmed a listed public connection was delayed, not cancelled. Compare the receiving ledger at the Zenith directory.');break;
   case 'zenith':unlock('fractured-routes-public');note('Fractured Routes: the Zenith receiving ledger used the expected arrival time, not the actual berth acknowledgement. Return the three public readings to Neret.');break;
   case 'hearing':nudge(NERET,arg==='joint'?10:8,'fractured-routes-public-filing');nudge(SIVI,5,'fractured-routes-public-filing');const earned=addXp(40,'Fractured Routes').gained;note(arg==='joint'?'Fractured Routes: request a limited joint comparison; independent institutions retain jurisdiction and any private witnesses remain excluded.':'Fractured Routes: request a local public hearing first. Independent institutions retain jurisdiction and public passage remains open.');ui.banner('Fractured Routes','Public comparison filed'+(earned?' · +'+earned+' XP':''),'mission-completed');break;
  }
  G.api.save?.();sync();updateRoute();return true;
 }
 function publicPoint(kind){
  if(kind==='anchorage'){
   const p=G.places.find(p=>p.id==='anchorage'&&p.zone==='city')?.spots?.concourse;
   return p?V3(p.x,p.y,p.z):null;
  }
  return kind==='zenith'&&G.places.some(p=>p.id==='zenith'&&p.zone==='space')?zenithPoint('marketDirectory').add(V3(...ROUTE_ZENITH_OFFSET)):null;
 }
 const routeAt=(kind,pos)=>!!pos&&G.zone===(kind==='anchorage'?'city':'space')&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.body.p.distanceTo(pos)<=4.2&&G.api.placeAt?.(G.player.body.p)?.id===(kind==='anchorage'?'anchorage':'zenith');
 function removeRoute(){routeHandle?.remove();routeHandle=null;routeKind=null;}
 function updateRoute(){
  const s=read(),kind=s.introduced&&!s.anchorage&&G.zone==='city'?'anchorage':s.anchorage&&!s.zenith&&G.zone==='space'?'zenith':null;
  if(!kind||G.prologueActive||G.mode==='title'){removeRoute();return;}
  if(kind===routeKind&&routeHandle)return;
  removeRoute();const pos=publicPoint(kind);if(!pos||!G.api?.interact)return;routeKind=kind;
  routeHandle=G.api.interact({zone:kind==='anchorage'?'city':'space',footOnly:true,pos,r:2.8,label:kind==='anchorage'?'Read the public departure receipt':'Read the public receiving receipt',f:()=>{
   if(!routeAt(kind,pos))return;
   const text=kind==='anchorage'?'Our public schedule listed a short connection from the rescue quay. The ferry actually waited on a berth acknowledgement; it was delayed, not cancelled. This is a public receipt. A passenger manifest with names is not needed.':'The receiving ledger records the expected arrival time as a delivery. The berth acknowledgement came later. These readings establish a mismatch in ordinary records, not a conspiracy or an answer about the Hush.';
   ui.choose({name:kind==='anchorage'?'Public departure clerk':'Public receiving clerk',sub:'Fractured Routes',text,opts:[{t:'Keep the public receipt only',f:()=>{if(routeAt(kind,pos))apply(kind);}}, {t:'Leave'}]});
  }});
 }
 function record(){
  if(!at(CASE_RECORD)||!present())return;
  ui.choose({name:'Public archive',sub:'The Empty Launch',text:['The public slip says a rescue launch completed the passage at 10:41. An unsigned service entry says the same launch returned without passengers at 10:37. Both clocks are ordinary and neither has been independently checked.','A third blank line was set aside for a receiving witness; it is still blank. The keeper will not fill it with what seems likely.'],opts:[{t:'Keep both public readings',f:()=>commit('record')},{t:'Leave both slips in place'}]});
 }
 const heard=()=>commit('heard');
 function offerNeret(){
  const s=read(),opts=[];
  if(s.heard&&!s.accepted)opts.push({t:'Hear about the empty rescue launch',f:()=>ui.choose({name:'Keeper Neret',sub:'The Empty Launch',text:['A rescue dispatcher signed that the vessel delivered its passengers. The return slip shows an empty vessel. Neither slip includes a receiving acknowledgement. Keeper Ilse taught me that keeping a disputed record does not mean accepting either account.','Some of my students would wait for a second witness; others want the uncertainty written where any family can read it. Both ask something of the families already waiting. This is a question about records, not proof of the Hush. Ask Sivi what she is willing to say, then compare the slips beside the east archive.'],opts:[{t:'Accept the independent witness work',f:()=>commit('accept')},{t:'Not now'}]})});
  if(s.accepted&&!s.finding)opts.push({t:'Discuss the rescue account',f:()=>ui.choose({name:'Keeper Neret',sub:'The Empty Launch · '+stage(NERET),text:!s.consent?'Sivi decides what can leave this court. Ask her first; recording a refusal is as valuable as obtaining a statement.':!s.record?'Walk to the public register beside the east archive and copy both timestamped slips.':neretConsent[s.consent]+' Both timestamps are still on the docket. Retaining the contradiction preserves the old record; a public correction warns families not to rely on it; an independent office can check both clocks before issuing its own response.',opts:s.consent&&s.record?[{t:'Retain both readings without a verdict',f:()=>commit('conclude','hold')},{t:'Publish a nameless correction',f:()=>commit('conclude','correct')},{t:'Limit publication to an independent comparison',f:()=>commit('conclude','compare')},{t:'Think on it'}]:[{t:'I will check'}]})});
  if(s.introduced&&!s.hearing)opts.push({t:'Discuss the fractured public routes',f:()=>ui.choose({name:'Keeper Neret',sub:'Fractured Routes',text:!s.anchorage?'Read the public departure receipt in the Anchorage’s west passenger concourse. The public Spindle cabin reaches Zenith after your first orbital flight; ordinary docking is also possible.':!s.zenith?'Read the public receiving receipt just inside the Zenith Exchange main directory concourse. The two ordinary institutions can disagree without any private witness being exposed.':hearingContext(s)+' We now have the Halden register, Anchorage’s delay receipt and Zenith’s later acknowledgement. A local hearing asks our clerks to explain our own discrepancy first; a limited joint comparison asks the other public offices to show their differing clocks. Neither decision gives one court authority over another or closes a passenger route.',opts:s.zenith?[{t:'File a local public hearing',f:()=>commit('hearing','local')},{t:'File a limited joint comparison',f:()=>commit('hearing','joint')},{t:'Decide later'}]:[{t:'I will check'}]})});
  if(s.hearing)opts.push({t:'Review the Fractured Routes filing',f:()=>ui.choose({name:'Keeper Neret',sub:'Fractured Routes · filed',text:hearingContext(s)+' '+(s.hearing==='joint'?'The limited joint comparison asks independent offices to publish their own timings. No office has granted a vote on someone else’s behalf.':'The local public hearing asks Halden to explain its own discrepancy first. Other worlds keep their own records and jurisdiction.'),opts:[{t:'Leave'}]})});
  if(s.finding)opts.push({t:'Review the filed rescue account',f:()=>ui.choose({name:'Keeper Neret',sub:'The Empty Launch · '+stage(NERET),text:descriptions[s.finding]+' Sivi has the same right to refuse every future hearing. '+(s.introduced?'The public passage comparison remains available.':'Another public schedule may contradict ours. Read the two existing public passenger desks: Anchorage west concourse, then Zenith main directory. We can compare them without joining a faction or disclosing an identity.'),opts:s.introduced?[{t:'Leave'}]:[{t:'Ask about the fractured public routes',f:()=>commit('introduce')},{t:'Not now'}]})});
  return opts;
 }
 function offerSivi(){
  const s=read(),opts=[];
  if(s.accepted&&!s.consent)opts.push({t:'Ask about the rescue launch',f:()=>ui.choose({name:'Sivi',sub:'Independent witness',text:['I helped check the chime at closing. I saw a launch return empty, but I cannot tell you what took place beyond the port. A keeper from another school says an open record is a duty. Neret says uncertainty is a duty too.','I will not put my name in a public packet. You may keep an anonymous observation here, or use only the public slips.'],opts:[{t:'Respect the boundary; keep an anonymous note',f:()=>commit('witness','anonymous')},{t:'Respect the refusal; use only public slips',f:()=>commit('witness','public-only')},{t:'Leave the question open'}]})});
  if(s.consent)opts.push({t:'Review your witness boundary',f:()=>ui.choose({name:'Sivi',sub:'Listener student · '+stage(SIVI),text:(s.consent==='anonymous'?'You kept the observation without my name. I cannot say more than I saw.':'You accepted that I would not provide testimony. The public account must stand without me.')+(siviFindings[s.finding]||'')+(siviHearings[s.hearing]||''),opts:[{t:'Thank you'}]})});
  return opts;
 }
 return {read,heard,offerNeret,offerSivi,update:sync,updateRoute,suspend(){remove();removeRoute();}};
}
