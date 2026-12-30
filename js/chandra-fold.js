// A new independent, post-hearing investigation preserves the civic campaign.
// This is dialogue and public practice, not revelation or unearned Hush power.
import {G,V3} from './core.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {ui} from './ui.js';
import {grant} from './commerce.js';
import {addXp,addStanding} from './rpg.js';
import {note,CODEX} from './journal.js';
import {registerContact,nudge} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket,lasting} from './economy.js';
import {registerResidence,visitRegisteredResidence} from './safehouse.js';
import {WILD_SITES as S} from './chandra-wilds-data.js';
import {height} from './chandra-data.js';
import {foldState,foldAct,foldObjective} from './chandra-fold-state.js';
const WORLD='chandra',MARKET='chandra-margin-exchange',HOME='chandra-margin-lodge';
const PEOPLE={reader:{id:'chandra-isha',name:'Archivist Isha Drenn',coat:0x74617e},keeper:{id:'chandra-lor',name:'Keeper Lor Harin',coat:0x574562},recorder:{id:'chandra-vel',name:'Surveyor Vel Tern',coat:0x956e80}};
for(const q of Object.values(PEOPLE))registerContact(q.id,q.name,'Chandra');
registerMarket({who:MARKET,world:WORLD,zone:WORLD,place:'chandra-orchard',name:'Margin Refuge Provisions',mul:{medgel:.93,botanicals:1.08,saltroot:.84}});
registerMerchant({id:MARKET,who:MARKET,name:'Margin Refuge Provisions',place:'chandra-orchard',zone:WORLD,world:WORLD,spot:[S.market[0],height(...S.market),S.market[1]],spec:'general',goods:true,faction:'traders',purse:720,mul:1,buys:['utility','food','medical','material'],stock:[['quiet_salts',5],['medkit',4],['weave_fibre',5],['bitterleaf',3]],services:['food']});
registerResidence({id:HOME,zone:WORLD,name:'Margin Refuge Lodge',price:1150,blurb:'A small stone lodging by the western walking path, with shared locker and rest.'});
Object.assign(CODEX,{
 'chandra-margin-grove':{id:'chandra-margin-grove',cat:'places',title:'Margin Grove',text:'An orchard field station beyond the western forest ridges. The civic archivists record contemporary practice and the margins of disputed copies.'},
 'chandra-folded-sky':{id:'chandra-folded-sky',cat:'places',title:'Hall of the Folded Sky',text:'A living practice hall near weathered stone. The standing markers are not signed, and no contemporary custodian claims to have founded all of them.'}
});
const at=k=>V3(S[k][0],height(...S[k]),S[k][1]);
const read=()=>foldState(G.flags.chandra?.fold),day=()=>Math.floor(Date.now()/86400000),ready=()=>G.flags.chandra?.step===9;
const verdict={commons:'The hall belongs to public visitors; the custodians publish separate uncertainties.',supervised:'The hall opens by supervised visits, the observations remain public.',deferred:'The hall stays as it was pending an independent survey. No religious conclusion was entered.'};
export function createFold(root){
 let disposed=false;
 const handles=[],cast=[],ambient=[],near=k=>!disposed&&G.zone===WORLD&&G.mode==='foot'&&G.player?.alive!==false&&!G.prologueActive&&G.api.playerPos().distanceTo(at(k))<4.2;
 const handle=(k,label,fn)=>{const h=G.api.interact({zone:WORLD,footOnly:true,pos:at(k),r:3.1,label,f:()=>{if(near(k))fn();}});handles.push(h);};
 const action=(k,kind,arg,on)=>{if(!near(k)||(kind==='daily'&&arg!==day()))return false;const s=foldAct(read(),kind,arg,G.flags.chandra?.step);if(!s)return false;G.flags.chandra.fold=s;on?.(s);G.api.save();return true;};
 const reply=(name,sub,text,opts=[])=>ui.choose({name,sub,text,opts:[...opts,{t:'Leave'}]});
 const talk=(k,text,opts=[])=>reply(PEOPLE[k].name,k==='reader'?'Public field archive':k==='keeper'?'Keeper of the Folded Sky':'Independent field survey',text,opts);
 // Actions apply to the exact local record and save that displayed the
 // choice, not a newly loaded slot or a later version of its public hearing.
 const yes=(k,kind,arg,t,fn)=>{const session=G.flags,record=session.chandra?.fold;return {t,f:()=>{if(G.flags===session&&session.chandra?.fold===record&&near(k))action(k,kind,arg,fn);}};};
 const rel=(k,n,key)=>nudge(PEOPLE[k].id,n,key);
 function reader(){
  const s=read();
  if(!ready())return talk('reader','The Assembly docket is not yet ratified. Finish its public hearing before adjudicating a new dispute.');
  if(s.step===0)return talk('reader','The Listening Margin scholars and the Folded Sky keepers agree about one thing: years ago someone moved a marker. They disagree about who remembers it correctly. The surveyor made two documentary rubbings. Walk to the recorder table before judging either account.',[yes('reader','start',null,'Open The Unwritten Margin',()=>{rel('reader',5,'fold-start');note('Isha requests a fresh examination of two copies.');})]);
  if(s.step===2)return talk('reader','The two impressions agree on the groove spacing but carry different dates on contemporary sheets. A keeper declined to add a name to the copy. Record testimony as evidence without calling anyone an impostor. Do you preserve the public witness names or seal unnamed workers’ accounts?',[
   yes('reader','testimony','public','Publish the signed witness accounts',()=>{rel('reader',13,'fold-testimony');rel('keeper',-4,'fold-testimony');}),
   yes('reader','testimony','protected','Seal workers’ identities, retain public measurements',()=>{rel('keeper',13,'fold-testimony');rel('reader',6,'fold-testimony');})
  ]);
  if(s.step===5)return talk('reader','Your account distinguishes what we can measure from what each group has experienced. '+(s.testimony==='protected'?'The protected testimony will stay sealed. ':'The named witnesses agreed to publication. ')+(s.practice==='silence'?'You brought an account of silent attention.':'You brought a counted practice record.')+' How should the institutions manage the visitation path?',[
   ...[['commons','Maintain a public commons path'],['supervised','Open scheduled supervised visits'],['deferred','Keep limits pending an independent survey']].map(([v,t])=>yes('reader','access',v,t,()=>{
    if(grant({credits:690,items:[['quiet_salts',2]]},'chandra-folded-sky').ok){addXp(170,'The Unwritten Margin');addStanding('traders',3);}
    rel('reader',v==='commons'?14:8,'fold-resolution');rel('keeper',v==='supervised'?15:8,'fold-resolution');rel('recorder',v==='deferred'?15:7,'fold-resolution');
    lasting(G.flags,'chandra-fold-access',MARKET,'medgel',v==='commons'?.93:v==='supervised'?.97:1);
    note('The Unwritten Margin: '+verdict[v]);ui.banner('The Unwritten Margin complete','The record retains both observations.','mission-completed');
   }))
  ]);
  if(s.step===6)return talk('reader',verdict[s.access]+' '+(s.adviser?'Isha has agreed to keep a copy of your field notes for recurring visits.':'The archive will retain your field notes.'),[yes('reader','adviser',!s.adviser,s.adviser?'Release Isha as your field adviser':'Invite Isha as your recurring field adviser',()=>rel('reader',s.adviser?0:5,'fold-adviser'))]);
  return talk('reader','Follow the marked account. The two traditions keep their own records.');
 }
 function recorder(){
  const s=read();
  if(s.step===1)return talk('recorder','Twin ink impressions. One was made after a storm and the other before the recent terrace was laid. The indentation widths are identical; the sheet labels conflict. This is not proof of age or who moved a stone.',[yes('recorder','observe',null,'Record the indistinguishable grooves and conflicting dates',()=>{rel('recorder',8,'fold-observation');note('The rubbings match in spacing, but dates on the sheets differ.');})]);
  return talk('recorder',s.step===6?verdict[s.access]:'The record table is open. We measure surfaces independently of preferred interpretations.');
 }
 function keeper(){
  const s=read();
  if(s.step===4){
   const opts=[];
   if(!(s.reflections&1))opts.push(yes('keeper','reflect',1,'Observe the eastern light through the ribs',()=>note('Eastern rib: the sliver of sky changes with time, not according to one witness.')));
   if(!(s.reflections&2))opts.push(yes('keeper','reflect',2,'Compare the empty place where a marker once stood',()=>note('West recess: water marks could be contemporary. No founding date was established.')));
   if(s.reflections===3)for(const [v,t] of [['silence','Choose a silent practice of attention'],['count','Choose a counted observation practice']])opts.push(yes('keeper','practice',v,t,()=>{rel('keeper',v==='silence'?12:6,'fold-practice');rel('recorder',v==='count'?10:4,'fold-practice');}));
   return talk('keeper','Our practice does not depend on proving the archive wrong. Look at both physical details before deciding how you want to keep the account. Silent attention and counting observations are contemporary practices, not new abilities.',opts);
  }
  if(s.step===6){const opts=[];if(s.last===null||day()>s.last){const d=day();opts.push(yes('keeper','daily',d,'Complete a daily reflection at the hall',()=>{grant({credits:80});addXp(20,'Folded Sky daily reflection');note('Repeated visit: '+verdict[s.access]);}));}return talk('keeper',verdict[s.access],opts);}
  return talk('keeper','We keep the hall because people need a place to practise and disagree. Trace the modern markers on the path after the archive asks you to.');
 }
 for(const [k,fn] of [['reader',reader],['recorder',recorder],['keeper',keeper]]){const p=PEOPLE[k],g=makePerson({...LOOKS.rebel,coat:p.coat,coat2:0xc4b5ac,trousers:0x393444});g.position.copy(at(k)).add(V3(0,0,-1.25));root.add(g);cast.push(g);handle(k,'Talk to '+p.name,fn);}
 // Two occupational locals use existing rig and deterministic motion,
 // staying in their own hall perimeter. Named interaction targets never move.
 for(const q of [{x:-404,z:-139,span:5,coat:0x7d6885},{x:-441.6,z:-260,span:5,coat:0x63586b}]){
  const g=makePerson({...LOOKS.rebel,coat:q.coat,coat2:0xc4b5ac,trousers:0x393444});
  g.position.set(q.x,height(q.x,q.z),q.z);root.add(g);ambient.push({g,...q,t:0});
 }
 handle('sanctuary','Inspect the contemporary path markers',()=>reply('Hall of the Folded Sky','Witness markers','An old sleeve encloses a newly dated peg. The keeper records when the peg was replaced, not when the stone was laid.',read().step===3?[yes('sanctuary','trace',null,'Trace the modern markers',()=>note('A modern marker replaces a weathered piece; the archive cannot infer its origin.'))]:[]));
 for(const [site,bit,title,body] of [['cache',1,'Read the weathered field cache','A shallow niche holds a dry folded cloth and a modern route slip. Nothing dates the older stone.'],['rubbing',2,'Read the unmarked edge rubbing','A note records alternate positions for an old terrace. No tradition claims all of the marks.']])handle(site,title,()=>reply('Western uplands','Unmarked field record',body,ready()&&!(read().seen&bit)?[yes(site,'find',bit,'Record this unmarked observation',()=>{if(grant({credits:55},'chandra-fold-find-'+bit).ok)addXp(25,'Western field discovery');note(body);})]:[]));
 handle('market','Browse Margin Refuge Provisions',()=>G.api.shop(MARKET));
 handle('lodge','Visit Margin Refuge Lodge',()=>{const pl=G.places.find(p=>p.id==='chandra-orchard'&&p.zone===WORLD);if(pl)visitRegisteredResidence(HOME,pl,at('lodge'));});
 return {update(dt){for(const g of cast){const me=G.api.playerPos?.();g.visible=!!me&&g.position.distanceToSquared(me)<190**2;if(g.visible)animatePerson(g,{talk:0},dt);}for(const q of ambient){const me=G.api.playerPos?.();q.g.visible=!!me&&q.g.position.distanceToSquared(me)<130**2;if(q.g.visible){q.t=(q.t+dt)%24;const a=q.t<12?q.t:24-q.t,z=q.z+(a/12-.5)*q.span;q.g.position.set(q.x,height(q.x,z),z);q.g.rotation.y=q.t<12?Math.PI:0;animatePerson(q.g,{speed:.44},dt);}}},dispose(){disposed=true;for(const h of handles)h.remove();for(const g of [...cast,...ambient.map(q=>q.g)]){if(g.userData.cloth)g.userData.j?.hips?.children[0]?.geometry?.dispose();g.removeFromParent();}},objective(){const q=ready()?foldObjective(read()):null;return q?{title:q.title,text:q.text}:null;},marker(){const q=ready()?foldObjective(read()):null;return q?{pos:at(q.site),label:q.title}:null;}};
}
