// Contemporary Cinder practice; a bounded optional local observation, not
// a second Hush skill tree, revelation or free power grant.
import {G,V3} from './core.js';
import {ui} from './ui.js';
import {nudge} from './relations.js';
import {addXp} from './rpg.js';
import {note} from './journal.js';
const WORLD='elyndra',today=()=>Math.floor(Date.now()/86400000);
import {CINDER_PRACTICE,cleanCinderPractice,practiceAct} from './elyndra-cinder-state.js';
const at=k=>V3(...CINDER_PRACTICE[k]),state=()=>cleanCinderPractice(G.flags.elyndra?.cinderPractice),ready=()=>G.flags.elyndra?.step===7&&G.flags.elyndra?.compact?.step===5;
// Original local practice: the record honors the Basin Accord without
// treating the modern court as evidence of ancient origins or Hush powers.
const METHODS=Object.freeze({
 count:'You counted the visible marker positions, without inferring their purpose.',
 uncertain:'You kept the uncertain marker interval explicit rather than invent an exact reading.'
});
const INTERPRETATIONS=Object.freeze({
 discipline:Object.freeze({label:'Keep the discipline interpretation',note:'A deliberate repeated practice; not a historical claim',line:'Discipline: repeat a procedure until another observer can check it.',journal:'a contemporary discipline of reproducible practice'}),
 attention:Object.freeze({label:'Keep the attention interpretation',note:'Notice difference without assigning a cause',line:'Attention: remain open to an unexpected difference without forcing it into a pattern.',journal:'a contemporary practice of attention to uncertainty'})
});
const ACCORD=Object.freeze({
 publish:'The Basin Accord allows public observations and separate corrections; Iren still distinguishes a measurement from private belief.',
 review:'The Basin Accord protects the testimony until paired review; Iren keeps observation and personal interpretation in different parts of the record.',
 hold:'The Basin Accord leaves the disputed finding unresolved. The crews retain their heat allocation; this practice does not settle that old question.'
});
const previous=f=>f.interpretation? 'Your last filed interpretation — '+INTERPRETATIONS[f.interpretation].line:'';
export function createCinderPractice(){
 const handles=[];let disposed=false;
 const near=k=>!disposed&&G.zone===WORLD&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(at(k))<4.2;
 function offer(k,a,v,t,after,description){
  // A displayed observation belongs to its exact active save, day and raw
  // record. Reopen on a new day or after Continue; no stale payout or decision.
  const session=G.flags,world=session.elyndra,record=world?.cinderPractice,day=today();
  return {t,note:description,f:()=>{
   if(!near(k)||G.flags!==session||G.flags.elyndra!==world||world?.cinderPractice!==record||today()!==day)return false;
   const before=state(),next=practiceAct(before,a,v,day,ready());if(!next)return false;
   world.cinderPractice=next;after?.(next,before);G.api.save();return true;
  }};
 }
 const reply=(sub,text,opts=[])=>ui.choose({name:'Cinder practice register',sub,text,opts:[...opts,{t:'Leave'}]});
 const handle=(k,label,fn)=>handles.push(G.api.interact({zone:WORLD,footOnly:true,pos:at(k),r:3.05,label,f:()=>{if(near(k))fn();}}));
 const accord=()=>ACCORD[G.flags.elyndra?.compact?.accord]||'Iren keeps observed measurements and personal interpretations separate.';
 const locked='Finish The Heat Between before contributing to the paired record.';
 const closed=f=>f.last!==null&&today()<=f.last;
 const completed=f=>(today()===f.last?'Today’s observations are already filed. ':'The latest filed date is ahead of today. ')+previous(f)+' Return on a later day for another observation.';
 handle('east','Observe the eastern practice court',()=>{
  const f=state(),opts=ready()&&f.step===0&&(f.last===null||today()>f.last)?[
   offer('east','observe','count','Count the visible marker intervals',()=>note('Cinder eastern practice court: counted marker positions.'),'Retain visible positions only'),
   offer('east','observe','uncertain','Preserve an uncertain observation',()=>note('Cinder eastern court: an uncertain observation retained.'),'Do not turn uncertainty into a count')
  ]:[];
  const next=!ready()?locked:closed(f)?completed(f):f.step===1?METHODS[f.method]+' Compare it at the western chime.':f.step===2?'Both observations are already compared. File a separate interpretation at the sheltered register.':accord()+' Iren asks visitors to read these seven visibly uneven modern markers before visiting the western chime. '+previous(f);
  reply('Eastern court','The modern frame is not evidence of the age of the underlying stone. '+next,opts);
 });
 handle('west','Observe the western chime',()=>{
  const f=state();
  const text=!ready()?locked:closed(f)?completed(f):f.step===0?'Begin with the seven markers in the eastern practice court.':f.step===2?'The comparison is recorded. Return to the sheltered western register to file your own interpretation.':METHODS[f.method]+' The chime occupies a different frame. Iren asks you to retain a paired reading without claiming that one frame explains the other.';
  reply('Western observation',text,ready()&&f.step===1?[offer('west','compare','paired','Record the paired interval',()=>note('Western chime compared with the eastern court.'),'Record the comparison, not a cause')]:[]);
 });
 handle('register','File a Cinder practice observation',()=>{
  const f=state(),opts=ready()&&f.step===2?Object.entries(INTERPRETATIONS).map(([id,d])=>offer('register','record',id,d.label,(s,before)=>{
   addXp(35,'Cinder paired observation');nudge('elyndra-iren',5,'cinder-practice-first');
   note('Paired observation retained as '+d.journal+'. '+METHODS[before.method]+' Completed practice '+s.visits+'.');
   ui.toast('Practice recorded · +35 XP','good');
  },d.note)):[];
  const text=!ready()?locked:closed(f)?completed(f):f.step===0?'Start at the eastern court before filing a record. '+previous(f):f.step===1?'Compare the eastern record at the western chime before filing.':METHODS[f.method]+' Iren asks for a personal interpretation beside the paired observation, not an explanation of what the old stone is. '+INTERPRETATIONS.discipline.line+' '+INTERPRETATIONS.attention.line+' Either interpretation earns the same practice reward; neither establishes Hush knowledge.';
  reply('Western register',text,opts);
 });
 return{dispose(){disposed=true;for(const h of handles)h.remove();},objective(){if(!ready())return null;return [null,{key:'west',title:'Cinder paired observation',text:'Take the eastern marker record to the western chime at Cinder Steps and compare the separate frames.'},{key:'register',title:'Cinder paired observation',text:'Return to the sheltered western register; choose your own contemporary interpretation.'}][state().step];},marker(){const q=this.objective();return q?{pos:at(q.key),label:q.title}:null;}};
}
