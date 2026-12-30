import {cleanSecondTally,tallyOrigin,tallyAct,tallyBrief,tallyObjective,SECOND_TALLY} from './elyndra-second-tally.js';
import {VILLAGE_SPOTS} from './elyndra-reef-village-data.js';
import {cleanReefVillage,reefVillageAct} from './elyndra-reef-village-state.js';
// Actual local field contacts at new geography. No external AI, new
// campaign or overlapping NPC system. Each role and local record persists.
import {G,V3} from './core.js';
import {ui} from './ui.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {grant} from './commerce.js';
import {addXp} from './rpg.js';
import {note,CODEX,unlock} from './journal.js';
import {registerContact,nudge} from './relations.js';
import {GEOGRAPHIC_SITES,LAGOON_PLATFORM} from './elyndra-archipelago.js';
import {FIELD_IDS,cleanArchipelagoSurvey,archipelagoAct} from './elyndra-archipelago-state.js';
import {dailySurveyDue,dailySurvey} from './elyndra-data.js';
const WORLD='elyndra';
const villagePeople={
 hall:{id:'elyndra-nera-sen',name:'Assembly Keeper Nera Sen',coat:0x9db79d,topic:'Tide Assembly Hall'},
 lab:{id:'elyndra-tovin-arel',name:'Instrument Attendant Tovin Arel',coat:0x529aa1,topic:'Reef Calibration House'},
 kitchen:{id:'elyndra-mira-voss',name:'Kitchen Steward Mira Voss',coat:0xc09973,topic:'Mooring Kitchen'}
};
for(const [key,p] of Object.entries(villagePeople)){registerContact(p.id,p.name,'Elyndra');const q=VILLAGE_SPOTS[key];CODEX[q.id]={id:q.id,cat:'places',title:q.name,text:q.blurb};}
const villageRead=()=>cleanReefVillage(G.flags.elyndra?.reefVillage),today=()=>Math.floor(Date.now()/86400000);
const PEOPLE=[
 {id:'elyndra-ria-lom',name:'Cartographer Ria Lom',coat:0x549b9c,topic:'Pelagic tide routes',body:'The reef shelf shelters ordinary marine life. The coastal traders need a tide chart, while our volunteers want the shallow nursery untroubled. No one disputes the open deep-water channel.',opts:[['public','Publish the practical deep-water route'],['protected','Publish the deep route and mark the nursery for quiet observation']],after:{public:'The public chart identifies the navigable deep-water channel.',protected:'The nursery is marked as a quiet observation area; the deep-water route remains public.'}},
 {id:'elyndra-tal-vesk',name:'Warden Tal Vesk',coat:0x577c58,topic:'Verdant headland woodland',body:'This trail crosses the upper woodland. We count habitat conditions, not private nesting coordinates. Visitors can learn from the ridge without giving an individual animal a target.',opts:[['habitat','Record only the habitat conditions'],['trail','Publish the general walking trail and habitat conditions']],after:{habitat:'The field account preserves habitat observations without a specific nesting location.',trail:'The walking route is public but nesting coordinates remain private.'}},
 {id:'elyndra-ivo-sel',name:'Surveyor Ivo Sel',coat:0xb18c69,topic:'Fractured eastern chain',body:'The deep reefs hide material and wreck fragments, but a glimpse does not establish a salvage claim. Our watch records navigation hazards. Would you publish a hazard notice or ask a second local witness to inspect the account?',opts:[['notice','Publish the marked hazard without asserting ownership'],['witness','Keep the unverified fragment location for a witnessed inspection']],after:{notice:'The navigation notice marks the observed hazard and makes no salvage claim.',witness:'The fragment is pending a witnessed inspection; no owner was entered.'}},
 {id:'elyndra-dana-myr',name:'Thermal Keeper Dana Myr',coat:0x8a655a,topic:'Second caldera saddle',body:'The new ridge exposes old basalt, active heat and uncertain fractures. We publish a safe-saddle observation from here, not a claim about ancient authors or the Hush.',opts:[['warning','Record the safe saddle and warning about the molten bowl'],['uncertain','Record the paired uncertainty and retain the warning']],after:{warning:'The public record includes the observed safe saddle and molten-bowl warning.',uncertain:'The paired uncertainty is recorded without removing the hazard warning.'}}
];
for(let i=0;i<PEOPLE.length;i++){const p=PEOPLE[i],q=GEOGRAPHIC_SITES[i];registerContact(p.id,p.name,'Elyndra');CODEX[q.id]={id:q.id,cat:'places',title:q.name,text:q.blurb};}
CODEX[LAGOON_PLATFORM.id]={id:LAGOON_PLATFORM.id,cat:'places',title:LAGOON_PLATFORM.name,text:LAGOON_PLATFORM.blurb};
for(const [ending,id] of Object.entries(SECOND_TALLY.codex))CODEX[id]={id,cat:'places',title:ending==='publish'?'Pelagic corrected public tally':'Pelagic protected witness tally',text:ending==='publish'?'The public tally records two timestamps from one source, not ownership of an unverified fragment.':'The public deep-water route remains available while the local ledger protects the unverified fragment coordinates.'};
const tallyRead=()=>cleanSecondTally(G.flags.elyndra?.secondTally);
const point=q=>V3(q.x,q.y,q.z),read=()=>cleanArchipelagoSurvey(G.flags.elyndra?.archipelagoSurvey);
export function createArchipelagoActivity(root){
 const handles=[],actors=[];let disposed=false;
 const near=q=>G.zone===WORLD&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(point(q))<4.15;
 const action=(q,k,id,v,fn)=>{if(!near(q))return false;const s=archipelagoAct(read(),k,id,v);if(!s)return false;G.flags.elyndra.archipelagoSurvey=s;fn?.(s);if(k==='observe'||k==='platform')unlock(q.id);G.api.save();return true;};
 // Older completed observation records predate their registered Codex unlock.
 // Recover only the journal entry when the player revisits the real site;
 // unlock's once-only guard leaves rewards, choices, and repeat visits intact.
 const restoreObservation=(q,observed)=>{if(observed&&unlock(q.id))G.api.save();};
 const choose=(p,text,opts=[])=>ui.choose({name:p.name,sub:p.topic,text,opts:[...opts,{t:'Leave'}]});
 const tallyDo=(q,a,v,after)=>{if(!near(q))return false;const t=tallyAct(tallyRead(),a,v,{observed:!!read().choices['pelagic-reef-overlook'],origin:tallyOrigin(G.flags)});if(!t)return false;G.flags.elyndra.secondTally=t;after?.(t);G.api.save();return true;};
 const tallyOpt=(q,a,v,t,after)=>({t,f:()=>tallyDo(q,a,v,after)});
 const tallyText=(site)=>tallyBrief(site,tallyRead(),tallyOrigin(G.flags));
 const section=(body,extra)=>extra?body+'\n\n'+extra:body;
 const handle=(q,label,f)=>handles.push(G.api.interact({zone:WORLD,footOnly:true,pos:point(q),r:3.05,label,f:()=>{if(near(q))f();}}));
 for(let i=0;i<GEOGRAPHIC_SITES.length;i++){
  const q=GEOGRAPHIC_SITES[i],p=PEOPLE[i];actors.push({p,pos:point(q).add(V3(1.6,0,-1.7)),g:null});
  handle(q,'Talk to '+p.name,()=>{
   const s=read(),v=s.choices[q.id],opts=[];restoreObservation(q,v);if(!v)opts.push(...p.opts.map(([value,t])=>({t,f:()=>action(q,'observe',q.id,value,()=>{if(grant({credits:65},'elyndra-archipelago-'+q.id).ok)addXp(25,'Elyndra geographic observation');nudge(p.id,7,'archipelago-first-record');note(q.name+': '+p.after[value]);ui.toast('Field record entered · +65 credits','good');})})));
   if(i===0&&s.count===FIELD_IDS.length&&!s.reported)opts.push({t:'File the four regional observations as a public field map',f:()=>action(q,'report',null,null,()=>{if(grant({credits:200,items:[['repair_kit',1]]},'elyndra-archipelago-map').ok)addXp(70,'Elyndra field map');nudge(p.id,10,'archipelago-report');note('Elyndra field map: four separate contemporary observations linked into a single route account.');ui.banner('Elyndra field map filed','+200 credits · +70 XP','mission-completed');})});
   const tally=tallyRead(),site=i===0?'ria':i===2?'ivo':null;
   if(i===0&&v&&tally.step===0)opts.push(tallyOpt(q,'start',null,SECOND_TALLY.start,()=>{note('Ria requested an independent comparison of the repeated mooring entry.');ui.toast('The Second Tally · investigate the lagoon register','info');}));
   if(i===2&&tally.step===2){
    for(const [id,t] of Object.entries(SECOND_TALLY.witness))opts.push(tallyOpt(q,'witness',id,t,()=>{note('The Second Tally: Ivo confirmed the source tag repeats.');ui.toast('Second account recorded · Tide Assembly Hall','good');}));
    opts.push({t:SECOND_TALLY.badWitness,f:()=>{if(near(q)&&tallyRead().step===2)choose(p,'A repeated tag proves neither ownership nor a second witness. Read the source rather than the claim.');}});
   }
   const body=v?p.after[v]+(s.reported?' The four regional observations are on record.':''):p.body;
   choose(p,section(body,site&&(v||tally.step)?tallyText(site):''),opts);
  });
 }
 const platform=LAGOON_PLATFORM,p={name:'Lagoon depth register',topic:'Public observation platform'};
 handle(platform,'Record the lagoon depth',()=>{
  const observed=read().platform;restoreObservation(platform,observed);
  const opts=observed?[]:[{t:'Enter the tidal depth observation',f:()=>action(platform,'platform',null,null,()=>{if(grant({credits:70},'elyndra-lagoon-depth').ok)addXp(25,'Lagoon depth observation');note('Pelagic Lagoon: protected shallows observed from the physical floating platform.');ui.toast('Lagoon observation recorded','good');})}];
  // The platform is another physical place to complete the existing
  // Crownwater daily survey, not a second daily reward or state authority.
  const day=today(),flags=G.flags,regional=flags.elyndra;
  const due=observed&&regional&&dailySurveyDue(regional,'crownwater',day);
  if(due){
   for(const [t,line] of [["Record today's lagoon survey method",'The public tide method is recorded at the lagoon platform without naming private witnesses.'],["Record today's observation consent",'The lagoon survey keeps unconsented identities out of the public tide account.']])opts.push({t,f:()=>{
    if(disposed||G.flags!==flags||today()!==day||!near(platform)||!read().platform||!dailySurvey(G.flags.elyndra,'crownwater',day))return;
    grant({credits:65});addXp(20,'Daily field survey');note('Crownwater: '+line);G.api.save();ui.banner('Survey recorded','+65 credits · +20 XP');
   }});
  }
  if(tallyRead().step===1){
   for(const [id,t] of Object.entries(SECOND_TALLY.reading))opts.push(tallyOpt(platform,'read',id,t,()=>{note('The Second Tally: the lagoon register records two times but one source.');ui.toast('First account recorded · Shattered East Watch','good');}));
   opts.push({t:SECOND_TALLY.badReading,f:()=>{if(near(platform)&&tallyRead().step===1)choose(p,'Both lines carry the same source tag. The times differ, not the identity of the instrument. Keep those facts separate.');}});
  }
  choose(p,section('The marked shallows shelter a living reef; the outer channel is visibly deeper. The register retains the observation without revealing private research coordinates.'+(due?' Today you can file the Crownwater daily tide survey here instead of the academy register. It is one survey across both locations.':''),tallyText('platform')),opts);
 });
 const villageDo=(q,a,v,after)=>{if(!near(q))return false;const st=reefVillageAct(villageRead(),a,v,today());if(!st)return false;G.flags.elyndra.reefVillage=st;after?.(st);G.api.save();return true;};
 const villageOption=(q,a,v,t,after)=>({t,f:()=>villageDo(q,a,v,after)});
 const localPolicy=s=>s.policy==='shared'?'The shared dry lockers are marked for both the survey crews and licensed boats.':s.policy==='reserved'?'The emergency lockers remain reserved for crews writing public forecasts.':'The assembly has not yet chosen a locker policy.';
 for(const [key,q] of Object.entries(VILLAGE_SPOTS)){const p=villagePeople[key];actors.push({p,pos:point(q).add(V3(key==='hall'?-.4:1.2,0,key==='kitchen'?-1.7:1.5)),g:null});handle(q,'Talk to '+p.name,()=>{
  const s=villageRead(),d=today(),opt=[];
  if(key==='hall'){
   if(s.step===0&&(s.last===null||d>s.last))opt.push(villageOption(q,'start',null,'Accept the terrace mooring duty',()=>{note('Nera asked for an in-person calibration and locker decision.');nudge(p.id,3,'terrace-start');}));
   if(s.step===3)opt.push(villageOption(q,'file',null,'File the terrace mooring duty',state=>{if(grant({credits:110,items:[['medkit',1]]},'pelagic-terrace-'+state.last).ok)addXp(32,'Pelagic terrace duty');nudge(p.id,7,'terrace-first-duty');nudge(villagePeople.lab.id,5,'terrace-first-duty');nudge(villagePeople.kitchen.id,5,'terrace-first-duty');note('Pelagic Terrace duty filed: '+localPolicy(state));ui.banner('Terrace duty filed','+110 credits · +32 XP','mission-completed');}));
   if(tallyRead().step===3)for(const [ending,t] of Object.entries(SECOND_TALLY.ending))opt.push(tallyOpt(q,'decide',ending,t,state=>{
    if(grant(SECOND_TALLY.reward[ending],'elyndra-second-tally').ok)addXp(45,'The Second Tally');
    nudge(p.id,8,'second-tally');nudge(PEOPLE[0].id,ending==='publish'?9:5,'second-tally');nudge(PEOPLE[2].id,ending==='protect'?9:5,'second-tally');
    unlock(SECOND_TALLY.codex[ending]);note('The Second Tally: '+tallyBrief('hall',state));ui.banner('The Second Tally filed','+180 credits · +45 XP','mission-completed');
   }));
   return choose(p,section('The crews share the headland route into the lagoon. The instrument house records a tide reading while the kitchen keeps spare dry supplies. Both need you in person. '+localPolicy(s),tallyText('hall')),opt);
  }
  if(key==='lab'){
   if(s.step===1){opt.push(villageOption(q,'read','normal','File the observed tide reading with its timestamp',()=>note('Elyndra terrace timestamp preserved.')),villageOption(q,'read','uncertain','File the reading and retain calibration uncertainty',()=>note('Elyndra terrace uncertainty preserved.')));}
   return choose(p,'The chart shows the logged depth, but the sensor interval is not a promise that every wave is identical. Our public observation can acknowledge that.',opt);
  }
  if(s.step===2){opt.push(villageOption(q,'decide','shared','Share dry lockers with residents and licensed boats',()=>note('The Mooring Kitchen will trial shared lockers.')),villageOption(q,'decide','reserved','Reserve emergency lockers for crews keeping public forecasts',()=>note('The Mooring Kitchen will reserve weather-duty stores.')));}
  opt.push({t:'Rest at the shared table',f:()=>{if(near(q)){G.api.heal(18);G.api.save();ui.toast('Rested in the Mooring Kitchen.','good');}}});
  return choose(p,'Our stores are limited; either transparent allocation can work if crews know the terms. '+localPolicy(s),opt);
 });}
 const remove=q=>{if(q.g){if(q.g.userData.cloth)q.g.userData.j?.hips?.children[0]?.geometry?.dispose();q.g.removeFromParent();q.g=null;}};
 return{
  update(dt,cam){if(!cam)return;for(const q of actors){const d=q.pos.distanceToSquared(cam);if(d>75**2){remove(q);continue;}if(!q.g&&d<48**2){q.g=makePerson({...LOOKS.rebel,coat:q.p.coat,coat2:0xc2b7a1,trousers:0x303b41});q.g.position.copy(q.pos);root.add(q.g);}if(q.g){q.g.visible=d<52**2;if(q.g.visible)animatePerson(q.g,{talk:0},dt);}}},
  dispose(){disposed=true;for(const h of handles)h.remove();for(const q of actors)remove(q);},
  objective(){const t=tallyObjective(tallyRead());if(t?.site){const q=t.site==='platform'?LAGOON_PLATFORM:t.site==='ivo'?GEOGRAPHIC_SITES[2]:VILLAGE_SPOTS.hall;return{site:q,title:SECOND_TALLY.title,text:t.text};}const v=villageRead();if(v.step){const q=v.step===1?VILLAGE_SPOTS.lab:v.step===2?VILLAGE_SPOTS.kitchen:VILLAGE_SPOTS.hall;return{site:q,title:'Pelagic terrace duty',text:'Walk to '+q.name+' to '+(v.step===1?'record the reading.':v.step===2?'choose how to allocate the lockers.':'file both observations.')};}const s=read();if(!s.count||s.reported)return null;const q=s.count===FIELD_IDS.length?GEOGRAPHIC_SITES[0]:GEOGRAPHIC_SITES.find(q=>!s.choices[q.id]);return{site:q,title:'Elyndra geographic field map',text:s.count===FIELD_IDS.length?'Return to Cartographer Ria Lom to file the four observations.':'Follow the '+q.name+' trail or fly near its coast and land on safe solid ground.'};},
  marker(){const a=this.objective();return a?{pos:point(a.site),label:a.title}:null;}
 };
}
export const archipelagoMap=()=>[...GEOGRAPHIC_SITES,LAGOON_PLATFORM,...Object.values(VILLAGE_SPOTS)].map(q=>({...q,p:point(q),layer:'surface',kind:'place',noTaxi:true}));
