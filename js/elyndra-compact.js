// The Heat Between: post-charter investigation connecting the coastal
// Open Measure to local geothermal workers and a Dominion-aligned lay witness.
// Uses ordinary local handles, merchants, property, relations, and existing save/grant APIs.
import {G,V3} from './core.js';
import {ui} from './ui.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {grant} from './commerce.js';
import {addXp,addStanding} from './rpg.js';
import {note,bump,CODEX} from './journal.js';
import {registerContact,nudge} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket} from './economy.js';
import {registerResidence,visitRegisteredResidence} from './safehouse.js';
import {EXPEDITION_SPOTS as SPOTS} from './elyndra-geography.js';
import {cleanCompact,compactAct,compactObjective,compactReply} from './elyndra-compact-state.js';
const WORLD='elyndra',MARKET='elyndra-pelagic-outfitters',MARKET_LOCUS='elyndra-pelagic-exchange',HOME='elyndra-pelagic-suite';
const CONTACTS=Object.freeze({
 researcher:{id:'elyndra-mera',name:'Hydrographer Mera Senn',look:'hero',coat:0x80adb1},
 witness:{id:'elyndra-iren',name:'Witness Iren Voss',look:'hero',coat:0x4b3b40},
 steward:{id:'elyndra-nera',name:'Heat Steward Nera Aven',look:'hero',coat:0xad805b}
});
for(const p of Object.values(CONTACTS))registerContact(p.id,p.name,'Elyndra');
// The local chart locus distinguishes this walk-in commodity counter
// from Crownwater Stores at the flight recovery district. Keep the
// merchant's parent place for ordinary merchant guidance; its actual
// spot and shop/commodity IDs remain unchanged.
registerMarket({who:MARKET,world:WORLD,zone:WORLD,place:MARKET_LOCUS,name:'Pelagic Outfitters',mul:{medgel:.95,filters:.88,coolant:1.06}});
registerMerchant({id:MARKET,name:'Pelagic Outfitters',spec:'general',goods:true,who:MARKET,place:'crownwater',marketPlace:MARKET_LOCUS,zone:WORLD,world:WORLD,spot:SPOTS.dock,faction:'traders',purse:840,mul:1,buys:['utility','material','salvage','component'],stock:[['medkit',5],['repair_kit',4],['boost_charge',2],['circuit',3]],services:['repair','craft']});
registerResidence({id:HOME,zone:WORLD,name:'Pelagic Quay Suite',price:1450,blurb:'A mineral-shell lodging facing the tide exchange; shared stash, wardrobe and rest. No teleport.'});
Object.assign(CODEX,{
 'elyndra-heat-compact':{id:'elyndra-heat-compact',cat:'places',title:'Cinder Steps and Vesper Cells',text:'A basalt ridge south of Silent Basin. Heat workers keep a paired gauge beside a small practice community. Their commitments are contemporary, not evidence about the ancient stones.'},
 'elyndra-pelagic-exchange':{id:'elyndra-pelagic-exchange',cat:'places',title:'Pelagic Exchange',text:'Crownwater’s hydrographic reading hall and supply quay. Instruments face the ocean; public observations retain marked uncertainties.'}
});
const today=()=>Math.floor(Date.now()/86400000);
const at=key=>V3(...SPOTS[key]);
const state=()=>cleanCompact(G.flags.elyndra?.compact);
const open=()=>G.flags.elyndra?.step===7;
const alive=key=>G.zone===WORLD&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(at(key))<4.2;
const answer=(name,sub,text,opts=[])=>ui.choose({name,sub,text,opts:[...opts,{t:'Leave'}]});
const ending={publish:'Open review: observers outside both institutions may read the instrument comparison.',review:'Protected review: the disputed reading stays with both custodians before publication.',hold:'Deferred renewal: no witness is forced to declare a conclusion; existing heat allocations stand.'};
export function createElyndraCompact(root){
 const handles=[],cast=[];
 function action(key,kind,value,progress){
  if(!alive(key))return false;
  const s=compactAct(state(),kind,value,G.flags.elyndra?.step);
  if(!s)return false;G.flags.elyndra.compact=s;progress?.(s);G.api.save();return true;
 }
 const interact=(key,label,fn)=>{const h=G.api.interact({zone:WORLD,footOnly:true,pos:at(key),r:3.1,label,f:()=>{if(alive(key))fn();}});handles.push(h);};
 const ownTalk=(key,text,opts=[])=>answer(CONTACTS[key].name,key==='researcher'?'Open Measure · Hydrography':key==='witness'?'Cinder practice community':'Vesper heat workers',text,opts);
 function researcher(){
  const s=state();if(!open())return ownTalk('researcher','The exchange receives pressure accounts from six quays. Finish the existing public charter before asking us to adjudicate a disputed heat reading.');
  if(s.step===0)return ownTalk('researcher','Cinder Steps sends two heat figures for the same cooling account. The workers depend on the supply; a Dominion-aligned witness says her community was asked to publish names as well as numbers. Would you go south of Silent Basin and examine the actual paired gauge? I cannot certify a report from hearsay.',[{t:'Open The Heat Between',f:()=>action('researcher','start',null,()=>{nudge(CONTACTS.researcher.id,5,'heat-compact-start');note('The Heat Between: Mera asks for an independent geothermal reading.');})}]);
  if(s.step===4)return ownTalk('researcher',`You brought the two measurements, Iren's testimony, and Nera's custody terms. ${compactReply(s,'witness')} ${compactReply(s,'steward')} The charter allows publication, a further protected review, or a deferred renewal. None can establish the origin of the Hush.`,[
   ['Publish the comparison and separate corrections','publish'],['Commission a protected paired review','review'],['Defer renewal without changing heat shares','hold']
  ].map(([t,v])=>({t,f:()=>action('researcher','accord',v,()=>{
   const reward=grant({credits:650,items:[['repair_kit',2]]},'elyndra-heat-accord');if(reward.ok){addXp(165,'The Basin Accord');bump('jobs');addStanding('traders',v==='publish'?4:2);}
   nudge(CONTACTS.researcher.id,v==='publish'?15:v==='review'?12:5,'heat-accord');nudge(CONTACTS.witness.id,v==='review'?15:v==='hold'?10:4,'heat-accord');nudge(CONTACTS.steward.id,v==='hold'?10:13,'heat-accord');
   note('The Basin Accord: '+ending[v]);ui.banner('The Basin Accord',reward.ok?'+650 credits · +165 XP':'Agreement recorded','mission-completed');
  })})));
  return ownTalk('researcher',s.step===5?compactReply(s,'researcher'):'The report is still open. Go to the marked gauge, witness, and heat steward before asking me to certify it.');
 }
 function witness(){
  const s=state();
  if(!open())return ownTalk('witness','I practise attention in this room. The Dominion licenses our gatherings, and calls discipline a duty. Some colleagues prefer that language; others simply want an evening without machinery.');
  if(s.step===2)return ownTalk('witness','The gauge reads pressure in two loops, not belief. One reading was recorded by a worker who attends our evening practice; the other was copied by a clerk. I will affirm both readings, but publication of names could cost workers their positions. Can the Open Measure record the testimony without naming those people?',[
   {t:'Publish both readings and acknowledged testimony',f:()=>action('witness','witness','open',()=>{nudge(CONTACTS.witness.id,-4,'heat-witness');nudge(CONTACTS.researcher.id,7,'heat-witness');note('Iren consented to her own testimony; no worker identities are entered.');})},
   {t:'Seal witness names, publish the two readings',f:()=>action('witness','witness','redact',()=>{nudge(CONTACTS.witness.id,16,'heat-witness');note('The heat readings are shared without identities; source testimony remains under seal.');})}
  ]);
  return ownTalk('witness',compactReply(s,'witness')||'Read the paired gauge in the public court first. A reading is not a revelation.');
 }
 function steward(){
  const s=state();if(!open())return ownTalk('steward','The heat network is operated by these cells and the coastal pump crews. If someone disputes a reading, we still have to keep the homes warm.');
  if(s.step===3)return ownTalk('steward','The calibration labels agree. The maintenance clocks do not. Iren wants the community protected, while Mera needs an independent method. A second custodian could expose unsafe copying; a primary local log could protect the crews from outsiders replacing their accounts. Who should hold the working record?',[
   {t:'Keep the primary account with local crews',f:()=>action('steward','custody','local',()=>{nudge(CONTACTS.steward.id,18,'heat-custody');note('Vesper crews retain the original heat log. The coast receives only a checked comparison.');})},
   {t:'Use a jointly inspected two-key ledger',f:()=>action('steward','custody','joint',()=>{nudge(CONTACTS.steward.id,10,'heat-custody');nudge(CONTACTS.researcher.id,12,'heat-custody');note('Two custodians check the heat record; neither can overwrite the other.');})}
  ]);
  const opts=[];if(s.step===5&&(s.daily===null||today()>s.daily)){
   const day=today();opts.push({t:'Record the daily heat inspection',f:()=>{if(day!==today())return;action('steward','daily',day,()=>{grant({credits:s.custody==='local'?90:110});addXp(25,'Daily geothermal inspection');note('Vesper Cells: paired heat gauges checked. '+compactReply(s,'steward'));ui.toast('Heat inspection recorded.','good');});}});
  }
  return ownTalk('steward',compactReply(s,'steward')||'Talk to the witness after reading the gauge. We do not certify an unseen account.',opts);
 }
 for(const [key,fn] of [['researcher',researcher],['witness',witness],['steward',steward]]){
  const p=CONTACTS[key],g=makePerson({...LOOKS[p.look],coat:p.coat,coat2:key==='witness'?0xc9a48d:0xd5d8c0,trousers:0x394b4c});
  g.position.copy(at(key)).add(V3(0,0,-1.3));root.add(g);cast.push(g);
  interact(key,'Talk to '+p.name,fn);
 }
 interact('barometer','Read the paired geothermal gauge',()=>answer('Cinder Steps · paired gauge','Working instruments','Upper loop: 4.8. Lower loop: 5.1. Both calibration seals are intact; the two time stamps differ. No reading establishes what the other would have shown at the same instant.',open()&&state().step===1?[{t:'Record the difference and time stamps',f:()=>action('barometer','gauge',null,()=>note('Both heat-loop readings and their different time stamps recorded.'))}]:[]));
 interact('dock','Browse Pelagic Outfitters',()=>G.api.shop(MARKET));
 interact('suite','Pelagic Quay Suite',()=>{const pl=G.places.find(p=>p.id==='crownwater'&&p.zone===WORLD);if(pl)visitRegisteredResidence(HOME,pl,at('suite'));});
 for(const [key,bit,title,body] of [
  ['archive',1,'Read the sealed maintenance margin','A maintenance worker left an unlabeled margin beside a copy. It says a second inspection was requested and never scheduled. It cannot tell us why.'],
  ['overlook',2,'Read the overlook survey plate','The basalt rim grew from repeated flows. The ravine preserves neither the first settlement nor its names. A modern railing is dated in the heat workers’ own register.']
 ])interact(key,title,()=>answer('Independent field note','Unattributed observation',body,open()&&!(state().seen&bit)?[{t:'Record the observation without an attribution',f:()=>action(key,'discover',bit,()=>{if(grant({credits:65},'elyndra-compact-discovery-'+bit).ok)addXp(25,'Elyndra field discovery');note(body);})}]:[]));
 return {
  update(dt,cam){for(const g of cast){g.visible=!cam||g.position.distanceToSquared(cam)<170**2;if(g.visible)animatePerson(g,{},dt);}},
  dispose(){for(const h of handles)h.remove();for(const g of cast){if(g.userData.cloth)g.userData.j?.hips?.children[0]?.geometry?.dispose();g.removeFromParent();}},
  objective:()=>open()?compactObjective(state()):null,
  marker(){const s=this.objective();return s?{pos:at(s.spot),label:s.title}:null;}
 };
}
export const compactMap=()=>[
 {id:MARKET_LOCUS,name:'Pelagic Exchange',key:'researcher',blurb:'Crownwater hydrograph hall and working public waterfront.'},
 {id:'elyndra-cinder-steps',name:'Cinder Steps',key:'barometer',blurb:'Follow the basalt avenue south from Silent Basin. Public heat gauges and a practice community.'},
 {id:'elyndra-vesper-cells',name:'Vesper Cells',key:'steward',blurb:'An independent heat-workers’ settlement farther along the same walkable ridge.'}
].map(({id,name,key,blurb})=>{const p=at(key);return{id,name,x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true,blurb};});
