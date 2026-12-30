// A native cross-region activity sharing the existing water round. No new
// water source, market, campaign, entitlement or save format is introduced.
import {G} from './core.js';
import {tank,tankWord} from './local-work.js';
import {grant} from './commerce.js';
import {nudge} from './relations.js';
import {addXp} from './rpg.js';
import {CODEX,note,unlock} from './journal.js';
import {ui} from './ui.js';
import {greenState} from './khgreen-state.js';

export const CARRY_TITLE='The Shared Carry';
const CHOICES=['public','paired'],SITES={redscar:1,glass:2};
const REPORTS={
 public:'The two towns post a public holding-status report. It is dated and explicitly does not promise a future crossing. Highwater can plan its next support visit without taking control of either tank.',
 paired:'The towns keep their independent dated readiness entries. The court receives only the shared availability signal, leaving each town to decide its next support visit.'
};
export const CARRY_OPTS={
 start:'Offer to check the two water-round reserves',
 redscar:'Record Redscar’s observed holding reserve',
 glass:'Record the Glass Expanse’s observed holding reserve',
 public:'Post a shared public readiness report',
 paired:'Keep paired local readiness records'
};
for(const choice of CHOICES){const id='kharuun-shared-carry-'+choice;CODEX[id]={id,cat:'places',title:CARRY_TITLE+' · '+(choice==='public'?'Public report':'Paired records'),text:REPORTS[choice]};}
const active=()=>G.flags.kharuun?.act5?.step===4;
const onFoot=()=>G.zone==='kharuun'&&G.mode==='foot'&&G.player?.alive===true&&!G.prologueActive;
export function sharedCarryState(raw){
 const f=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 if(!Number.isInteger(f.step)||f.step<1||f.step>3)return {step:0,seen:0,choice:null};
 const seen=Number.isInteger(f.seen)&&f.seen>=0&&f.seen<=3?f.seen:0;
 const choice=f.step===3&&seen===3&&CHOICES.includes(f.choice)?f.choice:null;
 return {step:choice?3:seen===3?2:1,seen,choice};
}
const record=()=>sharedCarryState(G.flags.kharuun?.sharedCarry);
export function carryObjective(raw=G.flags.kharuun?.sharedCarry){
 if(!active())return null;
 const f=sharedCarryState(raw),reach=G.flags.kharuun?.act3,green=greenState(G.flags.kharuun?.green);
 // This optional activity never masks an already active Reach or green job.
 if(reach?.step===6&&([1,3].includes(reach.field)||reach.lampPlan==='asked')||green.step>0&&green.step<6||green.service)return null;
 if(f.step===1)return !(f.seen&1)?{site:'redscar',text:'Use the water round to bring Redscar’s tank to holding, then read the canyon wash notice.'}:{site:'glass',text:'Bring the Glass Expanse’s tank to holding and visit its sorting register.'};
 if(f.step===2)return {site:'court',text:'Travel to Highwater Court and discuss the two independent observations with Oren Vale.'};
 return null;
}
function save(f){G.flags.kharuun.sharedCarry=f;G.api.save();}
export function carryMenu(place,near){
 if(!active()||!onFoot()||!near())return {text:'',opts:[]};
 const session=G.flags,region=session.kharuun,raw=region.sharedCarry;
 const f=record(),opts=[],append=(text)=>({text:' '+text,opts});
 const action=(t,fn,off=false)=>({t,off,f:()=>{
  if(!off&&G.flags===session&&G.flags.kharuun===region&&region.sharedCarry===raw&&active()&&onFoot()&&near())fn(record());
 }});
 if(place==='witness'){
  if(!f.step){opts.push(action(CARRY_OPTS.start,s=>{if(s.step)return;note('Ressa asks you to check the two real tank reserves using the existing water round.');save({step:1,seen:0,choice:null});}));return append('Highwater wants to plan a dry-road support visit. The towns must check their own reserves first.');}
  if(f.step===3)return append(REPORTS[f.choice]);
  return append('The two towns must be observed separately. Use the existing pumps and tank boards; no extra fee or new water right is involved.');
 }
 if(Object.hasOwn(SITES,place)){
  const bit=SITES[place];if(!f.step)return {text:'',opts};
  if(f.step===3)return append(REPORTS[f.choice]);
  if(f.seen&bit)return append('Your earlier observation is on record. The reading was dated, not a guarantee of current conditions.');
  if(f.step!==1)return {text:'',opts};
  const level=tank(place),title=place==='redscar'?'Redscar':'The Glass Expanse';
  opts.push(action(CARRY_OPTS[place],s=>{
   if(s.step!==1||s.seen&bit||tank(place)<45)return;
   const seen=s.seen|bit;note(title+' was observed holding water. The observation is not a promise about tomorrow.');save({step:seen===3?2:1,seen,choice:null});
  },level<45));
  return append(title+' currently has '+Math.floor(level)+' of 100 litres ('+tankWord(level)+'). At least 45 litres must be present for a holding-status observation. Fill at Ashwater or Wells and use the nearby town tank board if it is low.');
 }
 if(place==='court'){
  if(f.step===3)return append(REPORTS[f.choice]);
  if(f.step!==2)return {text:'',opts};
  for(const choice of CHOICES)opts.push(action(CARRY_OPTS[choice],s=>{
   if(s.step!==2)return;
   const reward=grant({credits:80},'kharuun-shared-carry');
   if(!reward.ok){ui.toast('This support record has already been settled.','info');return;}
   addXp(35,CARRY_TITLE);
   nudge('redscar_witness',choice==='public'?8:5,'shared-carry');
   nudge('glass_clerk',choice==='public'?7:5,'shared-carry');
   nudge('kharuun-oren',choice==='public'?5:9,'shared-carry');
   unlock('kharuun-shared-carry-'+choice);note(REPORTS[choice]);
   save({step:3,seen:3,choice});ui.banner(CARRY_TITLE+' complete','Two local observations, one independent support plan.','mission-completed');
  }));
  return append('Two dated holding-status observations reached the court. Neither gives Highwater ownership of the supply, and neither establishes tomorrow’s capacity. Decide which kind of readiness report the communities should retain.');
 }
 return {text:'',opts};
}
