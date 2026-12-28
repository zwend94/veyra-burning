// Actual local field contacts at new geography. No external AI, new
// campaign or overlapping NPC system. Each role and local record persists.
import {G,V3} from './core.js';
import {ui} from './ui.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {grant} from './commerce.js';
import {addXp} from './rpg.js';
import {note,CODEX} from './journal.js';
import {registerContact,nudge} from './relations.js';
import {GEOGRAPHIC_SITES,LAGOON_PLATFORM} from './elyndra-archipelago.js';
import {FIELD_IDS,cleanArchipelagoSurvey,archipelagoAct} from './elyndra-archipelago-state.js';
const WORLD='elyndra';
const PEOPLE=[
 {id:'elyndra-ria-lom',name:'Cartographer Ria Lom',coat:0x549b9c,topic:'Pelagic tide routes',body:'The reef shelf shelters ordinary marine life. The coastal traders need a tide chart, while our volunteers want the shallow nursery untroubled. No one disputes the open deep-water channel.',opts:[['public','Publish the practical deep-water route'],['protected','Publish the deep route and mark the nursery for quiet observation']],after:{public:'The public chart identifies the navigable deep-water channel.',protected:'The nursery is marked as a quiet observation area; the deep-water route remains public.'}},
 {id:'elyndra-tal-vesk',name:'Warden Tal Vesk',coat:0x577c58,topic:'Verdant headland woodland',body:'This trail crosses the upper woodland. We count habitat conditions, not private nesting coordinates. Visitors can learn from the ridge without giving an individual animal a target.',opts:[['habitat','Record only the habitat conditions'],['trail','Publish the general walking trail and habitat conditions']],after:{habitat:'The field account preserves habitat observations without a specific nesting location.',trail:'The walking route is public but nesting coordinates remain private.'}},
 {id:'elyndra-ivo-sel',name:'Surveyor Ivo Sel',coat:0xb18c69,topic:'Fractured eastern chain',body:'The deep reefs hide material and wreck fragments, but a glimpse does not establish a salvage claim. Our watch records navigation hazards. Would you publish a hazard notice or ask a second local witness to inspect the account?',opts:[['notice','Publish the marked hazard without asserting ownership'],['witness','Keep the unverified fragment location for a witnessed inspection']],after:{notice:'The navigation notice marks the observed hazard and makes no salvage claim.',witness:'The fragment is pending a witnessed inspection; no owner was entered.'}},
 {id:'elyndra-dana-myr',name:'Thermal Keeper Dana Myr',coat:0x8a655a,topic:'Second caldera saddle',body:'The new ridge exposes old basalt, active heat and uncertain fractures. We publish a safe-saddle observation from here, not a claim about ancient authors or the Hush.',opts:[['warning','Record the safe saddle and warning about the molten bowl'],['uncertain','Record the paired uncertainty and retain the warning']],after:{warning:'The public record includes the observed safe saddle and molten-bowl warning.',uncertain:'The paired uncertainty is recorded without removing the hazard warning.'}}
];
for(let i=0;i<PEOPLE.length;i++){const p=PEOPLE[i],q=GEOGRAPHIC_SITES[i];registerContact(p.id,p.name,'Elyndra');CODEX[q.id]={id:q.id,cat:'places',title:q.name,text:q.blurb};}
CODEX[LAGOON_PLATFORM.id]={id:LAGOON_PLATFORM.id,cat:'places',title:LAGOON_PLATFORM.name,text:LAGOON_PLATFORM.blurb};
const point=q=>V3(q.x,q.y,q.z),read=()=>cleanArchipelagoSurvey(G.flags.elyndra?.archipelagoSurvey);
export function createArchipelagoActivity(root){
 const handles=[],actors=[];
 const near=q=>G.zone===WORLD&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(point(q))<4.15;
 const action=(q,k,id,v,fn)=>{if(!near(q))return false;const s=archipelagoAct(read(),k,id,v);if(!s)return false;G.flags.elyndra.archipelagoSurvey=s;fn?.(s);G.api.save();return true;};
 const choose=(p,text,opts=[])=>ui.choose({name:p.name,sub:p.topic,text,opts:[...opts,{t:'Leave'}]});
 const handle=(q,label,f)=>handles.push(G.api.interact({zone:WORLD,footOnly:true,pos:point(q),r:3.05,label,f:()=>{if(near(q))f();}}));
 for(let i=0;i<GEOGRAPHIC_SITES.length;i++){
  const q=GEOGRAPHIC_SITES[i],p=PEOPLE[i];actors.push({p,pos:point(q).add(V3(1.6,0,-1.7)),g:null});
  handle(q,'Talk to '+p.name,()=>{
   const s=read(),v=s.choices[q.id],opts=[];if(!v)opts.push(...p.opts.map(([value,t])=>({t,f:()=>action(q,'observe',q.id,value,()=>{if(grant({credits:65},'elyndra-archipelago-'+q.id).ok)addXp(25,'Elyndra geographic observation');nudge(p.id,7,'archipelago-first-record');note(q.name+': '+p.after[value]);ui.toast('Field record entered · +65 credits','good');})})));
   if(i===0&&s.count===FIELD_IDS.length&&!s.reported)opts.push({t:'File the four regional observations as a public field map',f:()=>action(q,'report',null,null,()=>{if(grant({credits:200,items:[['repair_kit',1]]},'elyndra-archipelago-map').ok)addXp(70,'Elyndra field map');nudge(p.id,10,'archipelago-report');note('Elyndra field map: four separate contemporary observations linked into a single route account.');ui.banner('Elyndra field map filed','+200 credits · +70 XP','mission-completed');})});
   choose(p,v?p.after[v]+(s.reported?' The four regional observations are on record.':''):p.body,opts);
  });
 }
 const platform=LAGOON_PLATFORM,p={name:'Lagoon depth register',topic:'Public observation platform'};
 handle(platform,'Record the lagoon depth',()=>choose(p,'The marked shallows shelter a living reef; the outer channel is visibly deeper. The register retains the observation without revealing private research coordinates.',read().platform?[]:[{t:'Enter the tidal depth observation',f:()=>action(platform,'platform',null,null,()=>{if(grant({credits:70},'elyndra-lagoon-depth').ok)addXp(25,'Lagoon depth observation');note('Pelagic Lagoon: protected shallows observed from the physical floating platform.');ui.toast('Lagoon observation recorded','good');})}]));
 const remove=q=>{if(q.g){if(q.g.userData.cloth)q.g.userData.j?.hips?.children[0]?.geometry?.dispose();q.g.removeFromParent();q.g=null;}};
 return{
  update(dt,cam){if(!cam)return;for(const q of actors){const d=q.pos.distanceToSquared(cam);if(d>75**2){remove(q);continue;}if(!q.g&&d<48**2){q.g=makePerson({...LOOKS.rebel,coat:q.p.coat,coat2:0xc2b7a1,trousers:0x303b41});q.g.position.copy(q.pos);root.add(q.g);}if(q.g){q.g.visible=d<52**2;if(q.g.visible)animatePerson(q.g,{talk:0},dt);}}},
  dispose(){for(const h of handles)h.remove();for(const q of actors)remove(q);},
  objective(){const s=read();if(!s.count||s.reported)return null;const q=s.count===FIELD_IDS.length?GEOGRAPHIC_SITES[0]:GEOGRAPHIC_SITES.find(q=>!s.choices[q.id]);return{site:q,title:'Elyndra geographic field map',text:s.count===FIELD_IDS.length?'Return to Cartographer Ria Lom to file the four observations.':'Follow the '+q.name+' trail or fly near its coast and land on safe solid ground.'};},
  marker(){const a=this.objective();return a?{pos:point(a.site),label:a.title}:null;}
 };
}
export const archipelagoMap=()=>[...GEOGRAPHIC_SITES,LAGOON_PLATFORM].map(q=>({...q,p:point(q),layer:'surface',kind:'place',noTaxi:true}));
