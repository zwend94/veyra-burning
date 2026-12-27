// Local succession and compact story. No requirement to pledge allegiance,
// change the Veyra chapter, join a house, or reveal any Hush mystery.
import {G,V3} from './core.js';
import {ui} from './ui.js';
import {note,CODEX} from './journal.js';
import {grant,spend} from './commerce.js';
import {addXp,addStanding} from './rpg.js';
import {registerMerchant} from './merchants.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {zoneRoot} from './world.js';
import {HZONE,HORBIT,POINTS,CHOICES,cleanHabes,act,height} from './habes-data.js';
import {claimGround,groundRecord} from './vehicle-state.js';
import {makeOwnedGround,recallOwnedGround} from './ground.js';
import {enterRover,removeVehicle} from './player.js';
import {registerResidence,visitRegisteredResidence} from './safehouse.js';
import {PEOPLE,nudge,value,stage} from './relations.js';

const point=k=>{const [x,z]=POINTS[k];return V3(x,height(x,z),z);};
const SHOP='habes-glassmere-stores';
for(const id of ['habes-dara','habes-sena','habes-mirren'])if(!PEOPLE.includes(id))PEOPLE.push(id);
export const RESIDENCE='habes-glassmere-residence';
registerResidence({id:RESIDENCE,zone:HZONE,name:'Glassmere Garden Residence',price:1400,blurb:'A private furnished room overlooking the public gardens. It shares the offworld inventory stash.'});
const QUAY='habes-quay-stores';
registerMerchant({id:SHOP,who:SHOP,name:'Glassmere Atelier',spec:'boutique',place:'glassmere',zone:HZONE,world:HZONE,spot:point('market').toArray(),faction:'traders',mul:1.08,purse:1600,buys:['apparel','food','drink','medical','component','material','collectible'],stock:[['glass_candy',5],['sunfruit',5],['bitterleaf',6],['weave_fibre',8],['coag_spray',3]]});
registerMerchant({id:QUAY,who:QUAY,name:'Tessivar Passenger Stores',spec:'general',place:'tessivar-quay',zone:HZONE,world:HZONE,spot:point('tessivar').clone().add(V3(0,0,8)).toArray(),faction:'traders',mul:1.02,purse:1400,buys:['material','utility','food','drink','component'],stock:[['repair_kit',4],['night_coffee',4],['compass_pie',4],['circuit',4],['dock_resin',6]],services:['repair','craft']});
Object.assign(CODEX,{
 habes:{id:'habes',cat:'places',title:'Habes',text:'A wealthy charter monarchy. The large houses maintain roads, reservoirs and passenger fleets. Any resident can petition the Crown; the question is whether it has to answer.'},
 glassmere:{id:'glassmere',cat:'places',title:'Glassmere',text:'The Kept Crown stands at the end of a garden avenue. Its public office keeps a second copy of every court register.'},
 'habes-charter':{id:'habes-charter',cat:'factions',title:'Charter Office',text:'A registrar, an auditor and a second key. None is permitted to inherit the office.'},
 'marrowlight-exchange':{id:'marrowlight-exchange',cat:'places',title:'Marrowlight Exchange',text:'A public passenger terminal housed in a ceremonial orbital palace. Independent travellers use the same dock as house envoys.'}
});
const owner={planet:HZONE,id:'glassmere-car'},home={pos:[POINTS.yard[0],.74,POINTS.yard[1]],yaw:0};
let checked=null;
const state=()=>{if(G.flags.habes!==checked||!checked)checked=G.flags.habes=cleanHabes(G.flags.habes);return checked;};
function write(action,arg){const n=act(state(),action,arg);if(!n)return false;checked=G.flags.habes=n;G.api.save();return true;}
const TALK=[
 ['register','The succession register','The previous Crown signed a temporary vacancy order. The form has no expiry date and contains no public witness.'],
 ['witness','The public witness','A second copy bears the date of the vacancy. Four residents signed it, although no copy was accepted at court.'],
 ['aulren','Aulren maintenance account','The reservoir maintenance payment is genuine. The charter fee was charged again under a different heading.'],
 ['tessivar','Tessivar passenger manifest','A price increase was entered as a service charge without a recorded hearing. Its passengers paid twice.']
];
const title=n=>n<3?'The Unwritten Seat':n<5?'The Price of Passage':'A Charter for Tomorrow';
export function createHabesStory(){
 const handles=[],cast=[];let rover=null,board=null,recall=null;
 function handle(p,label,f,visible=()=>true){
  const h=G.api.interact({zone:HZONE,footOnly:true,pos:p,r:3.2,label,f:()=>{
    if(G.zone===HZONE&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(p)<4.2&&visible())f();
  }});handles.push({h,visible});return h;
 }
 function person(k,name,look,coat,f){const p=point(k),g=makePerson({...LOOKS[look],coat,coat2:0xd3c8ac});g.position.copy(p).add(V3(0,0,-1.1));zoneRoot(HZONE).add(g);cast.push(g);handle(p,'Talk to '+name,f);}
 const talk=(name,sub,text,opts=[])=>ui.choose({name,sub,text,opts:[...opts,{t:'Leave'}]});
 function rewardClose(){
  if(state().step!==6)return;
  const choice=state().choice,desc=CHOICES[choice];
  if(!grant({credits:1800,items:[['repair_kit',2],['sunfruit',2]]},'habes_crown_complete').ok)return;
  addXp(300,'A Crown Held in Trust');addStanding('traders',desc.standing);nudge('habes-dara',choice==='audit'?34:choice==='joint'?16:5,'habes-final');nudge('habes-sena',choice==='joint'?30:18,'habes-final');nudge('habes-mirren',choice==='crown'?35:choice==='joint'?20:8,'habes-final');note(desc.desc);write('close');ui.banner('A Crown Held in Trust','+1800 credits · Independent charter witness');
 }
 function regent(){
  const s=state(),n=s.step;
  if(n===0)return talk('Regent Mirren Ashvale','The Kept Crown','The seat is vacant. Two houses insist that a temporary vacancy is a permanent entitlement. I am not asking you to join either. There is an older register and a public witness copy. Read both.',[{t:'Serve as an independent witness',f:()=>write('accept')}]);
  if(n===2)return talk('Regent Mirren Ashvale',title(n),'A date was omitted, not lost. The public copy is admissible. Ask Aulren and Tessivar how their fees were entered.',[{t:'Open the price review',f:()=>write('hearing')}]);
  if(n===4)return talk('Regent Mirren Ashvale',title(n),'The charges can be corrected without deciding who deserves the seat. Bring the evidence to the Charter Office for a compact.',[{t:'Submit both accounts',f:()=>write('compact')}]);
  if(n===5)return talk('Regent Mirren Ashvale',title(n),'There must be a public decision. The registrar will certify your recommendation; I will answer it.');
  if(n===6)return talk('Regent Mirren Ashvale',title(n),CHOICES[s.choice].desc,[{t:'Close the public account',f:rewardClose}]);
  if(n===7)return talk('Regent Mirren Ashvale','The Kept Crown · '+stage('habes-mirren'),CHOICES[s.choice].desc+' The Charter Office employs independent witnesses.');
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
 });
 person('aulrenRep','Envoy Vey Arlan','oriel',0x61806b,()=>talk('Envoy Vey Arlan','House Aulren','Our roads and reservoirs serve the estates, and the estates maintain them. We must account for the repeated fee.'));
 person('tessivarRep','Envoy Neris Venn','ngozi',0x5a627b,()=>talk('Envoy Neris Venn','House Tessivar','Passage should be reliable. The service charge kept the ferries running, but nobody asked the travellers.'));

 person('market','Ivo Dask','cobb',0x505d67,()=>G.api.shop(SHOP));
 handle(point('tessivar').add(V3(0,0,8)),'Browse Tessivar Passenger Stores',()=>G.api.shop(QUAY));
 handle(point('house'),'Visit Glassmere garden residence',visitHouse);
 handle(point('yard').add(V3(4,0,0)),'Glassmere transport office',yard);
 for(let i=0;i<TALK.length;i++){const [k,n,line]=TALK[i];const ready=()=>{const s=state();return s.step===(i<2?1:3)&&!(s.evidence&1<<i);};handle(point(k),n,()=>talk('Public record',title(state().step),line,[{t:'Copy the evidence',f:()=>{if(write('read',i))note(line);}}]),ready);}
 handle(point('fall'),'Read the Silverfall receipt',()=>talk('Waterfall maintenance','Public review','The fee is listed once, with a signed receipt.',[{t:'Copy receipt',f:()=>write('reviewed')}]),()=>state().step===7&&state().review===1);
 handle(point('isle'),'Independent petition lodge',()=>talk('Quiet Isle lodge','Public hearings','The lodge publishes dates of the next hearing. Anyone may attend.'));
 const objective=()=>{const s=state(),n=s.step;const text=['Visit the Regent at the Kept Crown','Read the register and the public witness','Return to the Regent','Review the Aulren and Tessivar accounts','Return to the Regent','Choose a lawful charter resolution at the Charter Office','Close the account with the Regent'][n]||((s.review===1)?'Read the receipt at Silverfall':s.review===2?'Return the receipt to Sena Rell':null);return text?{title:n===7?'Independent review':title(n),text}:null;};
 const marker=()=>{const s=state(),n=s.step;if(!objective())return null;const k=n===1||n===3?TALK.find((_,i)=>(n===1?i<2:i>=2)&&!(s.evidence&1<<i))?.[0]:n===5||s.review===2?'registrar':s.review===1?'fall':'regent';return {pos:point(k||'regent'),label:objective().text};};
 syncRover();
 return {objective,marker,update(dt){for(const {h,visible} of handles)h.zone=visible()?HZONE:'';for(const g of cast){g.visible=G.player?.pos.distanceTo(g.position)<165;if(g.visible)animatePerson(g,{},dt);}syncRover();},dispose(){handles.forEach(({h})=>h.remove());board?.remove();recall?.remove();if(rover)removeVehicle(rover);for(const g of cast){if(g.userData.cloth)g.userData.j.hips.children[0].geometry.dispose();g.removeFromParent();}}};
}
