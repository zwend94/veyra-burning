// Local succession and compact story. No requirement to pledge allegiance,
// change the Veyra chapter, join a house, or reveal any Hush mystery.
import { afterwards } from './convergence-state.js';
import {G,V3} from './core.js';
import {missionCueOption} from './mission-cues.js';
import {dayKey} from './contracts.js';
import {cleanCivic,civicAction,dispatchView,SETTLEMENTS,RECEPTION} from './habes-civic.js';
import {bump} from './journal.js';
import {openHabesGarden} from './habes-leisure.js';
import {ui} from './ui.js';
import {note,CODEX,unlock} from './journal.js';
import {HABES_LANDMARKS} from './habes-landmarks.js';
import {grant,spend} from './commerce.js';
import {addXp,addStanding,XP} from './rpg.js';
import {registerMerchant} from './merchants.js';
import {registerMarket,lasting} from './economy.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {zoneRoot} from './world.js';
import {HZONE,HORBIT,POINTS,CHOICES,cleanHabes,act,height} from './habes-data.js';
import {claimGround,groundRecord} from './vehicle-state.js';
import {makeOwnedGround,recallOwnedGround} from './ground.js';
import {enterRover,removeVehicle} from './player.js';
import {registerResidence,visitRegisteredResidence} from './safehouse.js';
import {registerContact,nudge,value,stage} from './relations.js';

const point=k=>{const [x,z]=POINTS[k];return V3(x,height(x,z),z);};
const SHOP='habes-glassmere-stores';
for(const [id,name] of [['habes-dara','Dara Vos'],['habes-sena','Archivist Sena Rell'],['habes-mirren','Regent Mirren Ashvale'],['habes-vey','Envoy Vey Arlan'],['habes-neris','Envoy Neris Venn']])registerContact(id,name,'Habes');
export const RESIDENCE='habes-glassmere-residence';
registerResidence({id:RESIDENCE,zone:HZONE,name:'Glassmere Garden Residence',price:1400,blurb:'A private furnished room overlooking the public gardens. It shares the offworld inventory stash.'});
registerResidence({id:'habes-silverfall-suite',zone:HZONE,name:'Silverfall Overlook Suite',price:2600,blurb:'An independent hill retreat beside the waterfall. Its sealed lockers use the shared stash.'});
registerResidence({id:'habes-tessivar-berth',zone:HZONE,name:'Tessivar Coastal Residence',price:2100,blurb:'A quiet room near the passenger quay, independent of house membership.'});
const QUAY='habes-quay-stores';
registerMarket({who:SHOP,world:HZONE,zone:HZONE,place:'glassmere',name:'Glassmere Atelier',mul:{silk:1.27,spice:1.16,lumen:1.22}});
registerMarket({who:QUAY,world:HZONE,zone:HZONE,place:'tessivar-quay',name:'Tessivar Passenger Stores',mul:{coolant:.82,filters:.95,medgel:1.12}});
registerMarket({who:'habes-aulren-garden',world:HZONE,zone:HZONE,place:'aulren-terrace',name:'Aulren Public Garden Supply',mul:{saltroot:.8,silk:.9,medgel:1.02}});
registerMerchant({id:SHOP,who:SHOP,name:'Glassmere Atelier',spec:'boutique',goods:true,place:'glassmere',zone:HZONE,world:HZONE,spot:point('market').toArray(),faction:'traders',mul:1.08,purse:1600,buys:['apparel','food','drink','medical','component','material','collectible'],stock:[['glass_candy',5],['sunfruit',5],['bitterleaf',6],['weave_fibre',8],['coag_spray',3]]});
registerMerchant({id:QUAY,who:QUAY,name:'Tessivar Passenger Stores',spec:'general',goods:true,place:'tessivar-quay',zone:HZONE,world:HZONE,spot:point('tessivar').clone().add(V3(0,0,8)).toArray(),faction:'traders',mul:1.02,purse:1400,buys:['material','utility','food','drink','component'],stock:[['repair_kit',4],['night_coffee',4],['compass_pie',4],['circuit',4],['dock_resin',6]],services:['repair','craft']});
registerMerchant({id:'habes-aulren-garden',who:'habes-aulren-garden',name:'Aulren Public Garden Supply',spec:'general',goods:true,place:'aulren-terrace',zone:HZONE,world:HZONE,spot:point('aulrenMarket').toArray(),faction:'traders',mul:1,purse:1000,buys:['food','medical','material'],stock:[['botanicals',8],['bitterleaf',6],['sunfruit',6],['weave_fibre',5]],services:[]});
registerMerchant({id:'habes-quiet-isle-salon',who:'habes-quiet-isle-salon',name:'Quiet Isle Resort Stores',spec:'food',place:'quiet-isle',zone:HZONE,world:HZONE,spot:point('resortShop').toArray(),faction:'traders',mul:1.05,purse:900,buys:['food','drink','medical','apparel'],stock:[['sunfruit',6],['compass_pie',5],['bitterleaf',5],['culvert_tea',4]],services:['food']});
Object.assign(CODEX,{
 habes:{id:'habes',cat:'places',title:'Habes',text:'A wealthy charter monarchy. The large houses maintain roads, reservoirs and passenger fleets. Any resident can petition the Crown; the question is whether it has to answer.'},
 glassmere:{id:'glassmere',cat:'places',title:'Glassmere',text:'The Kept Crown stands at the end of a garden avenue. Its public office keeps a second copy of every court register.'},
 'habes-charter':{id:'habes-charter',cat:'factions',title:'Charter Office',text:'A registrar, an auditor and a second key. None is permitted to inherit the office.'},
 'marrowlight-exchange':{id:'marrowlight-exchange',cat:'places',title:'Marrowlight Exchange',text:'A public passenger terminal housed in a ceremonial orbital palace. Independent travellers use the same dock as house envoys.'}
});
for(const d of HABES_LANDMARKS)CODEX[d.id]={id:d.id,cat:'places',title:d.title,text:d.text};
const owner={planet:HZONE,id:'glassmere-car'},home={pos:[POINTS.yard[0],.74,POINTS.yard[1]],yaw:0};
// Local charter outcomes can alter modest posted supply terms through the
// existing economy. No house-allegiance lock, extra grant, or offworld effect.
const MARKET_TERMS={audit:[.90,.98,.98],joint:[.98,.90,.96],crown:[.96,.98,.90]};
const CHARTER_GOODS=[[SHOP,'silk'],[QUAY,'coolant'],['habes-aulren-garden','saltroot']];
export function applyHabesMarketTerms(flags,record){
 if(record?.step!==7||!Object.hasOwn(MARKET_TERMS,record.choice))return;
 CHARTER_GOODS.forEach(([who,good],i)=>lasting(flags,'habes-public-charter:'+who,who,good,MARKET_TERMS[record.choice][i]));
}
let checked=null;
const state=()=>{if(G.flags.habes!==checked||!checked)checked=G.flags.habes=cleanHabes(G.flags.habes);return checked;};
function write(action,arg){const n=act(state(),action,arg);if(!n)return false;checked=G.flags.habes=n;if(action==='accept')G.api.metricMission?.('start','habes-main-1');if(action==='hearing'){G.api.metricMission?.('complete','habes-main-1');G.api.metricMission?.('start','habes-main-2');}if(action==='compact'){G.api.metricMission?.('complete','habes-main-2');G.api.metricMission?.('start','habes-main-3');}if(action==='close')G.api.metricMission?.('complete','habes-main-3');applyHabesMarketTerms(G.flags,n);G.api.save();return true;}
const CIVIC_PAPERS=[
 ['aulrenPaper','Read Aulren’s steward agreement','Aulren paid the gardeners’ wages. Its court office then entered the same contribution as a new fee, though the original charter did not permit it.'],
 ['tessivarPaper','Read Tessivar’s passenger petition','Twenty-seven passengers signed one account. The manifest counts twenty-six seats; the missing seat belongs to an infant, not a missing traveller.'],
 ['silverfallPaper','Read the waterfall trust receipt','The trustees issued two keys and one ledger. The former steward died; the vacant key cannot certify a new payment.']
];
const TALK=[
 ['register','The succession register','The previous Crown signed a temporary vacancy order. The form has no expiry date and contains no public witness.'],
 ['witness','The public witness','A second copy bears the date of the vacancy. Four residents signed it, although no copy was accepted at court.'],
 ['aulren','Aulren maintenance account','The reservoir maintenance payment is genuine. The charter fee was charged again under a different heading.'],
 ['tessivar','Tessivar passenger manifest','A price increase was entered as a service charge without a recorded hearing. Its passengers paid twice.']
];
const title=n=>n<3?'The Unwritten Seat':n<5?'The Price of Passage':'A Charter for Tomorrow';
export function createHabesStory(){
 const handles=[],cast=[];let rover=null,board=null,recall=null;applyHabesMarketTerms(G.flags,state());
 function handle(p,label,f,visible=()=>true){
  const h=G.api.interact({zone:HZONE,footOnly:true,pos:p,r:3.2,label,f:()=>{
    if(G.zone===HZONE&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(p)<4.2&&visible())f();
  }});handles.push({h,visible});return h;
 }
 function person(k,name,look,coat,f,visible=()=>true){const p=point(k),g=makePerson({...LOOKS[look],coat,coat2:0xd3c8ac});g.position.copy(p).add(V3(0,0,-1.1));zoneRoot(HZONE).add(g);cast.push({g,visible});handle(p,'Talk to '+name,f,visible);}
 const talk=(name,sub,text,opts=[])=>ui.choose({name,sub,text,opts:[...opts,{t:'Leave'}]});
 const civic=()=>state().civic;
 function commitCivic(n){state().civic=n;G.api.save();}
 const at=k=>G.zone===HZONE&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(point(k))<4.2;
 function civ(action,arg,today=dayKey()){const n=civicAction(civic(),action,arg,today);if(!n)return false;commitCivic(n);return true;}
 const isClosed=()=>state().step===7;
 function residence(id,place,key){const pl=G.places.find(p=>p.zone===HZONE&&p.id===place);if(pl)visitRegisteredResidence(id,pl,point(key));}
 function council(){
  const s=state(),m=civic().mediation;
  if(!isClosed())return talk('Witness clerk','Public council','The succession account must be settled before a separate service mediation can be heard.');
  if(m.stage===0)return talk('Witness clerk','The Two Keys','A garden service trust is being renewed. Both houses claim the other kept the spare key. Our residents only ask for the receipts. Examine the Aulren, Tessivar and Silverfall papers; no allegiance is required.',[{t:'Accept the independent mediation',f:()=>civ('accept')}]);
  if(m.stage===1)return talk('Witness clerk','The Two Keys','Three original papers are needed. Ask the court to judge no one until you have all three.');
  if(m.stage===2)return talk('Witness clerk','The Two Keys','The paid wages, the passenger petition and the vacant trusteeship describe different obligations. A resolution can secure all of them. Which remedy should the clerk enter?',Object.entries(SETTLEMENTS).map(([id,q])=>({t:q.label,f:()=>civ('resolve',id)})));
  if(m.stage===3)return talk('Witness clerk','The Two Keys',SETTLEMENTS[m.resolution].text,[{t:'Certify the service settlement',f:()=>{
   const c=civic(),n=civicAction(c,'close');if(!n)return;const k=c.mediation.resolution;
   if(!grant({credits:650,items:[['sunfruit',2]]},'habes-two-keys').ok)return;
   nudge('habes-vey',k==='pool'?25:k==='ledger'?15:5,'service-trust');nudge('habes-neris',k==='pool'?25:k==='ledger'?15:5,'service-trust');nudge('habes-dara',k==='defer'?18:12,'service-trust');
   addXp(150,'The Two Keys');bump('jobs');note(SETTLEMENTS[k].text);commitCivic(n);
  }}]);
  return talk('Witness clerk','Public council',SETTLEMENTS[m.resolution].text+' The original Crown resolution remains unchanged.');
 }
 function dispatch(){
  const today=dayKey(),d=dispatchView(civic().dispatch,today);
  if(d.day!==today)return talk('Charter courier office','Public dispatch','Your dated docket is ahead of the office clock. Please return after the clock catches up.');
  if(d.stage===0)return talk('Charter courier office','Daily public dispatch','Carry the docket to the Aulren service desk, then the Tessivar passenger office and return the two signatures. A neutral courier is welcome regardless of affiliations.',[{t:'Take today’s docket',f:()=>civ('dispatch-accept',null,today)}]);
  if(d.stage===1||d.stage===2)return talk('Charter courier office','Daily public dispatch',d.stage===1?'Aulren Terrace signs first.':'Now take the docket to Tessivar Quay.');
  if(d.stage===3)return talk('Charter courier office','Daily public dispatch','Both signatures are on the docket. We will pay the normal courier fee.',[{t:'Return the signed docket',f:()=>{
   const n=civicAction(civic(),'dispatch-return',null,today);if(!n)return;
   if(!grant({credits:160,items:[['bitterleaf',1]]}).ok)return;addXp(45,'Daily public dispatch');bump('jobs');commitCivic(n);note('Delivered the dated public docket to both houses.');
  }}]);
  return talk('Charter courier office','Daily public dispatch','Today’s docket is paid. A new route is available after midnight UTC.');
 }
 function liaison(){
  if(civic().mediation.stage!==4)return talk('Dara Vos','Independent liaison','I came here to listen. We can review the service trust after the council certifies it.');
  const l=civic().liaison;
  if(l){
   const r=civic().reception;
   const lead=l==='guide'?'I will keep our village register.':'Your independent route gives the lodge a neutral witness.';
   if(r.choice)return talk('Dara Vos','Quiet Isle reception',lead+' '+RECEPTION[r.choice].text,missionCueOption('habes-dara',G).map(o=>({...o,f:()=>{if(at('quietLiaison'))o.f();}})));
   if(!r.accepted)return talk('Dara Vos','The Open Invitation',lead+' A court reception is planned. The houses disagree about whether ordinary residents belong in the gallery. Hear both envoys before suggesting a custom.',[{t:'Hear the two houses',f:()=>{if(at('quietLiaison'))civ('reception-accept');}}]);
   if(r.heard!==3)return talk('Dara Vos','The Open Invitation','Two invitations, two different promises. Hear both envoys before we answer.');
   return talk('Dara Vos','The Open Invitation','One gallery gives residents a shared voice, but neither house wants the other to claim its guests. Separate audiences make each house accountable for its own promises. Which invitation should the lodge endorse?',Object.entries(RECEPTION).map(([id,q])=>({t:q.label,f:()=>{
    if(!at('quietLiaison'))return;const n=civicAction(civic(),'reception-choose',id);if(!n)return;
    nudge('habes-dara',id==='open'?12:5,'open-invitation');
    nudge('habes-vey',id==='open'?5:10,'open-invitation');
    nudge('habes-neris',id==='open'?10:5,'open-invitation');
    note(q.text);commitCivic(n);
   }})));
  }
  return talk('Dara Vos','Independent liaison','You need not enter a house service. I can keep the village copy and plan future reviews with you, or we can stay independent and share records when needed.',[
   {t:'Ask Dara to remain your local charter liaison',f:()=>{const n=civicAction(civic(),'liaison','guide');if(n){nudge('habes-dara',15,'liaison');commitCivic(n);}}},
   {t:'Keep separate independent routes',f:()=>{const n=civicAction(civic(),'liaison','independent');if(n){nudge('habes-dara',5,'liaison-independent');commitCivic(n);}}}
  ]);
 }
 function rewardClose(){
  if(state().step!==6)return;
  const choice=state().choice,desc=CHOICES[choice];
  if(!grant({credits:1800,items:[['repair_kit',2],['sunfruit',2]]},'habes_crown_complete').ok)return;
  addXp(300,'A Crown Held in Trust');addStanding('traders',desc.standing);nudge('habes-dara',choice==='audit'?34:choice==='joint'?16:5,'habes-final');nudge('habes-sena',choice==='joint'?30:18,'habes-final');nudge('habes-mirren',choice==='crown'?35:choice==='joint'?20:8,'habes-final');note(desc.desc);write('close');ui.banner('A Crown Held in Trust','+1800 credits · Independent charter witness','mission-completed');
 }
 function regent(){
  const s=state(),n=s.step;
  if(n===0)return talk('Regent Mirren Ashvale','The Kept Crown','The seat is vacant. Two houses insist that a temporary vacancy is a permanent entitlement. I am not asking you to join either. There is an older register and a public witness copy. Read both.',[{t:'Serve as an independent witness',...afterwards(G.flags,{}),f:()=>write('accept')}]);
  if(n===2)return talk('Regent Mirren Ashvale',title(n),'A date was omitted, not lost. The public copy is admissible. Ask Aulren and Tessivar how their fees were entered.',[{t:'Open the price review',f:()=>write('hearing')}]);
  if(n===4)return talk('Regent Mirren Ashvale',title(n),'The charges can be corrected without deciding who deserves the seat. Bring the evidence to the Charter Office for a compact.',[{t:'Submit both accounts',f:()=>write('compact')}]);
  if(n===5)return talk('Regent Mirren Ashvale',title(n),'There must be a public decision. The registrar will certify your recommendation; I will answer it.');
  if(n===6)return talk('Regent Mirren Ashvale',title(n),CHOICES[s.choice].desc,[{t:'Close the public account',f:rewardClose}]);
  if(n===7)return talk('Regent Mirren Ashvale','The Kept Crown · '+stage('habes-mirren'),CHOICES[s.choice].desc+' The Charter Office employs independent witnesses. Publicly listed local market terms reflect the settlement.');
  return talk('Regent Mirren Ashvale',title(n),'There is no decision without both copies. Follow the public registry.');
 }
 function registrar(){
  const n=state().step,s=state();
  if(n===5)return talk('Archivist Sena Rell',title(n),'There are three lawful resolutions. Every choice keeps the original receipts here, where the residents may inspect them.',Object.entries(CHOICES).map(([id,c])=>({t:c.name,f:()=>{if(write('choice',id))note(c.desc);}})));
  if(n!==7)return talk('Archivist Sena Rell','Charter Office','The register is the Crown’s responsibility. The copy is ours.');
  if(s.review===0)return talk('Archivist Sena Rell','Independent review','Silverfall keeps an old service receipt. Compare it against the public figures and bring it back.',[{t:'Take the review contract',f:()=>write('review')}]);
  if(s.review===2)return talk('Archivist Sena Rell','Independent review','The receipt agrees. Not everything is a scandal.',[{t:'File the review',f:()=>{if(state().review===2&&grant({credits:240},'habes_review_once').ok){addXp(90,'Independent review');write('reward');}}}]);
  return talk('Archivist Sena Rell','Charter Office',s.review===3?'The review is closed.':'The receipt is at Silverfall.');
 }
 function visitHouse(){const pl=G.places.find(p=>p.zone===HZONE&&p.id==='glassmere');if(pl)visitRegisteredResidence(RESIDENCE,pl,point('house'));}
 function yard(){
  const owned=groundRecord(G.flags,HZONE,owner.id);
  if(owned){syncRover();if(rover?.parked&&recallOwnedGround(rover,home)){ui.toast('Runabout returned to the yard','good');G.api.save();}return;}
  return talk('Glassmere transport office','Local electric runabout','Public roads connect the gardens, coast and estates. Buy a local runabout and retain it across departures.',[{t:'Buy runabout (650 cr)',off:G.credits<650,f:()=>{if(!groundRecord(G.flags,HZONE,owner.id)&&spend(650)){claimGround(G.flags,HZONE,owner.id,'rover');syncRover();G.api.save();}}}]);
 }
 function syncRover(){
  if(!groundRecord(G.flags,HZONE,owner.id))return;
  if(!rover||!G.vehicles.includes(rover)){board?.remove();rover=makeOwnedGround('rover',HZONE,owner,home);if(rover)board=G.api.interact({zone:HZONE,pos:rover.pos.clone(),r:4,footOnly:true,label:'Board your Glassmere runabout',f:()=>enterRover(rover)});}
  if(board&&rover)board.pos.copy(rover.parked?rover.pos:V3(1e6,0,1e6));
 }
 person('regent','Regent Mirren Ashvale','oriel',0x355f5c,regent);
 person('registrar','Archivist Sena Rell','ngozi',0x7d6647,registrar);
 person('petitioner','Dara Vos','deke',0x56756b,()=>{
   const s=state();
   const desc=s.step===7?(s.choice==='audit'?'You made the register a public instrument.':s.choice==='joint'?'A compact is only useful if both houses sign it every year.':'The Crown remains. I will be there when the review expires.'):'A Crown may inherit a seat. The right to challenge an account belongs to us all.';
   talk('Dara Vos','Independent petitioner · '+stage('habes-dara'),desc+' No house badge is required.',s.step===7&&value('habes-dara')>=10?[{t:'Ask Dara to share independent dispatches',f:()=>{if(grant({items:[['bitterleaf',2]]},'habes_dara_dispatch').ok){nudge('habes-dara',8,'dispatch');note('Dara agreed to share the public petition dispatches.');G.api.save();}}}]:[]);
 },()=>civic().mediation.stage!==4);
 function envoy(i){
  const id=i?'habes-neris':'habes-vey', name=i?'Envoy Neris Venn':'Envoy Vey Arlan', house=i?'House Tessivar':'House Aulren';
  const m=civic().mediation,r=civic().reception;
  const prior=m.stage===4?SETTLEMENTS[m.resolution].text:i?'Passage should be reliable. The service charge kept the ferries running, but nobody asked the travellers.':'Our roads and reservoirs serve the estates, and the estates maintain them. We must account for the repeated fee.';
  if(r.choice)return talk(name,house+' · '+stage(id),prior+' '+(i?(r.choice==='open'?'Our ferries will bring residents who have never seen the gallery.':'Our own audience must answer directly for its passenger list.'):(r.choice==='open'?'The garden stewards will reserve space for unpatroned guests.':'Our own audience will publish its register before the date.')));
  if(r.accepted&&!(r.heard&1<<i))return talk(name,'The Open Invitation',prior+' '+(i?'Our passengers arrive without patrons. Keep their names from becoming a house trophy.':'The gardens are maintained by families, not only their patrons. I would rather account to those families than speak on another house’s behalf.'),[{t:'Record the envoy’s view',f:()=>{if(at(i?'tessivarRep':'aulrenRep'))civ('reception-hear',i);}}]);
  return talk(name,house+' · '+stage(id),prior);
 }
 person('aulrenRep','Envoy Vey Arlan','oriel',0x61806b,()=>envoy(0));
 person('tessivarRep','Envoy Neris Venn','ngozi',0x5a627b,()=>envoy(1));

 person('market','Ivo Dask','cobb',0x505d67,()=>G.api.shop(SHOP));
 handle(point('tessivar').add(V3(0,0,8)),'Browse Tessivar Passenger Stores',()=>G.api.shop(QUAY));
 handle(point('aulrenMarket'),'Browse Aulren Public Garden Supply',()=>G.api.shop('habes-aulren-garden'));
 handle(point('aulrenGame'),'Play Aulren garden table',()=>openHabesGarden('Aulren Terrace'));
 handle(point('house'),'Visit Glassmere garden residence',visitHouse);
 handle(point('yard').add(V3(4,0,0)),'Glassmere transport office',yard);
 for(let i=0;i<TALK.length;i++){const [k,n,line]=TALK[i];const ready=()=>{const s=state();return s.step===(i<2?1:3)&&!(s.evidence&1<<i);};handle(point(k),n,()=>talk('Public record',title(state().step),line,[{t:'Copy the evidence',f:()=>{if(write('read',i))note(line);}}]),ready);}
 handle(point('fall'),'Read the Silverfall receipt',()=>talk('Waterfall maintenance','Public review','The fee is listed once, with a signed receipt.',[{t:'Copy receipt',f:()=>write('reviewed')}]),()=>state().step===7&&state().review===1);
 handle(point('isle'),'Independent petition lodge',()=>talk('Quiet Isle lodge','Public hearings','The lodge publishes dates of the next hearing. Anyone may attend.'));
 handle(point('council'),'Public council clerk',council);
 handle(point('archive'),'Read the Kept Crown’s archive',()=>talk('Charter archive','A duplicate key','Before Glassmere’s present charter, the houses kept separate copies of public accounts. The Charter Office was created so no claimant could hold the only original. The exact date and authorship of older inscriptions remain unknown.'));
 CIVIC_PAPERS.forEach(([key,label,line],i)=>{const ready=()=>civic().mediation.stage===1&&!(civic().mediation.papers&1<<i);handle(point(key),label,()=>talk('Mediation record','The Two Keys',line,[{t:'Enter this evidence',f:()=>{if(civ('paper',i))note(line);}}]),ready);});
 // Each discovery is an actual local interaction beside existing scenery.
 // unlock() is the persistent once-only guard; no house allegiance, campaign
 // progression or additional credits are required or modified.
 for(const d of HABES_LANDMARKS){
  const [x,z]=d.point,p=V3(x,height(x,z),z);
  handle(p,d.label,()=>{
   if(unlock(d.id)){addXp(XP.discovery,'Habes cultural discovery');note('Discovered '+d.title);G.api.save();}
   const s=state(),after=s.step===7?d.after[s.choice]:null;
   talk(d.title,'Public heritage',d.text+(after?' '+after:''));
  });
 }
 handle(point('dispatch'),'Charter courier office',dispatch);
 for(const [key,label,a,stage] of [['aulrenDispatch','Aulren service desk','dispatch-aulren',1],['tessivarDispatch','Tessivar passenger docket','dispatch-tessivar',2]]){
  const ready=()=>{const d=dispatchView(civic().dispatch,dayKey());return d.day===dayKey()&&d.stage===stage;};
  handle(point(key),label,()=>talk(label,'Daily public dispatch','The clerk signs your dated copy.',[{t:'Collect the signature',f:()=>civ(a)}]),ready);
 }
 // Dara's lodge appointment is a local narrative companion path, not a
 // separate combat/follower engine. Independent resolution is equally valid.
 person('quietLiaison','Dara Vos — Quiet Isle','deke',0x56756b,liaison,()=>civic().mediation.stage===4);
 handle(point('salon'),'Play Quiet Isle garden table',()=>openHabesGarden());
 handle(point('resortShop'),'Browse Quiet Isle Resort Stores',()=>G.api.shop('habes-quiet-isle-salon'));
 handle(point('silverResidence'),'Visit Silverfall Overlook Suite',()=>residence('habes-silverfall-suite','silverfall','silverResidence'));
 handle(point('quayResidence'),'Visit Tessivar Coastal Residence',()=>residence('habes-tessivar-berth','tessivar-quay','quayResidence'));
 function goal(){
  const s=state(),n=s.step;
  const main=['Visit the Regent at the Kept Crown','Read the register and the public witness','Return to the Regent','Review the Aulren and Tessivar accounts','Return to the Regent','Choose a lawful charter resolution at the Charter Office','Close the account with the Regent'][n];
  if(main){const key=n===1||n===3?TALK.find((_,i)=>(n===1?i<2:i>=2)&&!(s.evidence&1<<i))?.[0]:n===5?'registrar':'regent';return {title:title(n),text:main,key};}
  if(s.review===1||s.review===2)return {title:'Independent review',text:s.review===1?'Read the receipt at Silverfall':'Return the receipt to Sena Rell',key:s.review===1?'fall':'registrar'};
  const m=s.civic.mediation;
  if(m.stage===1){const next=CIVIC_PAPERS.find((_,i)=>!(m.papers&1<<i));if(next)return {title:'The Two Keys',text:next[1],key:next[0]};}
  if(m.stage===2||m.stage===3)return {title:'The Two Keys',text:m.stage===2?'Choose the lawful remedy at the public council':'Certify the service settlement',key:'council'};
  const r=s.civic.reception;if(r.accepted&&!r.choice)return {title:'The Open Invitation',text:r.heard===3?'Return to Dara at Quiet Isle':!(r.heard&1)?'Hear Envoy Vey Arlan':'Hear Envoy Neris Venn',key:r.heard===3?'quietLiaison':!(r.heard&1)?'aulrenRep':'tessivarRep'};
  const d=dispatchView(s.civic.dispatch,dayKey());if(d.stage===1||d.stage===2||d.stage===3)return {title:'Daily public dispatch',text:['','Collect the Aulren signature','Collect the Tessivar signature','Return the signed public docket'][d.stage],key:['','aulrenDispatch','tessivarDispatch','dispatch'][d.stage]};
  return null;
 }
 const objective=()=>{const q=goal();return q?{title:q.title,text:q.text}:null;};
 const marker=()=>{const q=goal();return q?{pos:point(q.key||'regent'),label:q.text}:null;};
 syncRover();
 return {objective,marker,update(dt){for(const {h,visible} of handles)h.zone=visible()?HZONE:'';for(const {g,visible} of cast){g.visible=visible()&&G.player?.pos.distanceTo(g.position)<165;if(g.visible)animatePerson(g,{},dt);}syncRover();},dispose(){handles.forEach(({h})=>h.remove());board?.remove();recall?.remove();if(rover)removeVehicle(rover);for(const {g} of cast){if(g.userData.cloth)g.userData.j.hips.children[0].geometry.dispose();g.removeFromParent();}}};
}
