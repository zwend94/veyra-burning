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
export function createCinderPractice(){
 const handles=[],near=k=>G.zone===WORLD&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(at(k))<4.2;
 const act=(k,a,v,f)=>{if(!near(k))return false;const s=practiceAct(state(),a,v,today(),ready());if(!s)return false;G.flags.elyndra.cinderPractice=s;f?.(s);G.api.save();return true;};
 const offer=(k,a,v,t,f)=>({t,f:()=>act(k,a,v,f)});
 const reply=(sub,text,opts=[])=>ui.choose({name:'Cinder practice register',sub,text,opts:[...opts,{t:'Leave'}]});
 const handle=(k,label,fn)=>handles.push(G.api.interact({zone:WORLD,footOnly:true,pos:at(k),r:3.05,label,f:()=>{if(near(k))fn();}}));
 handle('east','Observe the eastern practice court',()=>{
  const f=state(),opts=ready()&&f.step===0&&(f.last===null||today()>f.last)?[
   offer('east','observe','count','Count the visible marker intervals',()=>note('Cinder eastern practice court: counted marker positions.')),
   offer('east','observe','uncertain','Preserve an uncertain observation',()=>note('Cinder eastern court: an uncertain observation retained.'))
  ]:[];
  reply('Eastern court','Seven standing markers are laid at uneven intervals. The modern frame is not evidence of the age of the underlying stone. '+(ready()?'A worker keeps the paired observation register beside the western chime.':'Finish The Heat Between before contributing to the paired record.'),opts);
 });
 handle('west','Observe the western chime',()=>reply('Western observation','The workroom chime occupies a different frame from the eastern markers. Iren asks visitors to compare what they can actually observe without claiming causes.',ready()&&state().step===1?[offer('west','compare','paired','Record the paired interval',()=>note('Western chime compared with the eastern court.'))]:[]));
 handle('register','File a Cinder practice observation',()=>{
  const f=state(),opts=ready()&&f.step===2?[
   offer('register','record','discipline','Keep the discipline interpretation',s=>{addXp(35,'Cinder paired observation');nudge('elyndra-iren',5,'cinder-practice-first');note('Paired observation retained as a contemporary discipline.');ui.toast('Practice recorded · +35 XP','good');}),
   offer('register','record','attention','Keep the attention interpretation',s=>{addXp(35,'Cinder paired observation');nudge('elyndra-iren',5,'cinder-practice-first');note('Paired observation retained as a contemporary practice of attention.');ui.toast('Practice recorded · +35 XP','good');})
  ]:[];
  reply('Western register',f.last===today()?'Today’s observations are already filed. '+(f.interpretation==='discipline'?'The register retains your discipline interpretation.':'The register retains your attention interpretation.'):'The record keeps measurements distinct from private belief. A visitor may leave either contemporary interpretation.',opts);
 });
 return{dispose(){for(const h of handles)h.remove();},objective(){if(!ready())return null;return [null,{key:'west',title:'Cinder paired observation',text:'Compare the western chime with your eastern observation.'},{key:'register',title:'Cinder paired observation',text:'File your separate interpretation at the sheltered western register.'}][state().step];},marker(){const q=this.objective();return q?{pos:at(q.key),label:q.title}:null;}};
}
export function cinderPracticeMap(){const p=at('east');return{id:'elyndra-cinder-practice',name:'Cinder observation court',x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true,blurb:'Contemporary practice and paired observations, after the heat account.'};}
