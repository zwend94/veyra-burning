import {cleanPetition,petitionAct,petitionOrigin,petitionBrief,petitionObjective,PETITION} from './habes-petition.js';
// A Crown Held in Trust, part two: the second register, the compact
// marriage, the pilots' claim, the fleet's unsigned order and the renewal
// council (docs/lore/HABES_COURT.md). Opens only after the first campaign is
// closed, reads its ending, and needs no other world. Optional format-2
// state lives in flags.habesCourt and is cleaned on every read.
import {G,V3,Kit} from './core.js';
import {ui} from './ui.js';
import {note,CODEX,bump,unlock} from './journal.js';
import {grant} from './commerce.js';
import {addXp,addStanding} from './rpg.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {zoneRoot} from './world.js';
import {registerContact,nudge} from './relations.js';
import {HZONE,height} from './habes-data.js';

export const COURT_SPOTS=Object.freeze({lectern:[-10,-60],almanac:[406,-342],halric:[-443,-287],corvane:[385,216],wenna:[-338,-264],tarn:[426,250],odile:[470,193],ledger:[8,-64],council:[0,-57.5]});
const MARRIAGE=['betrothal','refuse','letters'],PILOTS=['seat','role','refuse'],ORDER=['publish','quiet'];
for(const [id,name] of [['habes-wenna','Wenna Aulren'],['habes-tarn','Tarn Tessivar'],['habes-odile','Harbour master Odile Varre'],['habes-halric','Steward Halric Aulren'],['habes-corvane','Lady Corvane Tessivar']])registerContact(id,name,'Habes');
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
const pick=(v,list)=>list.includes(v)?v:null;
// Steps: 0 waiting, 1 two charter copies, 2 two house heads, 3 marriage
// choice, 4 harbour master and ledger (pilots choice), 5 fleet order in
// orbit, 6 publish or keep it quiet, 7 renewal council, 8 closed.
export function cleanCourt(raw){
 const a=plain(raw)?raw:{};let step=int(a.step,8),seen=int(a.seen,31);
 const marriage=pick(a.marriage,MARRIAGE),pilots=pick(a.pilots,PILOTS),order=pick(a.order,ORDER);
 if(step>=2&&(seen&3)!==3)step=1;if(step>=3&&(seen&12)!==12)step=2;if(step>=4&&!marriage)step=3;
 if(step>=5&&!pilots)step=4;if(step>=7&&!order)step=6;if(step===0)seen=0;
 const safe={step,seen,marriage:step>=4?marriage:null,pilots:step>=5?pilots:null,order:step>=7?order:null};
 if(step===8&&Object.hasOwn(a,'petition'))safe.petition=cleanPetition(a.petition);return safe;
}
// Pure transitions; a stale or repeated action returns null.
export function courtAct(state,action,arg,first){
 const s=cleanCourt(state),n=s.step;
 if(action==='open'&&n===0&&first===7)s.step=1;
 else if(action==='read'&&n===1&&(arg===0||arg===1)&&!(s.seen&1<<arg)){s.seen|=1<<arg;if((s.seen&3)===3)s.step=2;}
 else if(action==='house'&&n===2&&(arg===2||arg===3)&&!(s.seen&1<<arg)){s.seen|=1<<arg;if((s.seen&12)===12)s.step=3;}
 else if(action==='marriage'&&n===3&&MARRIAGE.includes(arg)){s.marriage=arg;s.step=4;}
 else if(action==='harbour'&&n===4&&!(s.seen&16))s.seen|=16;
 else if(action==='pilots'&&n===4&&(s.seen&16)&&PILOTS.includes(arg)){s.pilots=arg;s.step=5;}
 else if(action==='order'&&n===5)s.step=6;
 else if(action==='decide'&&n===6&&ORDER.includes(arg)){s.order=arg;s.step=7;}
 else if(action==='council'&&n===7)s.step=8;
 else return null;
 return s;
}
export function courtEnding(s,first){
 const c=cleanCourt(s);if(c.step<7)return null;
 const id=c.pilots==='seat'&&c.order==='publish'?'third-seat':c.marriage==='betrothal'&&c.pilots!=='seat'?'joined-houses':c.order==='quiet'&&c.pilots==='refuse'?'quiet-crown':'written-balance';
 const T={
  'third-seat':['The Third Seat','The council restores the struck line. A pilots\' chair stands beside the two houses, and the fleet\'s unsigned order hangs in the gallery for anyone to read.'],
  'joined-houses':['The Joined Houses','Aulren and Tessivar vote as one family now. The renewal passes quickly, and the petition court fills with people asking who will check a single house.'],
  'quiet-crown':['The Quiet Crown','The order stays sealed and the pilots go home without a seat. The Crown keeps its calm, and Sena Rell starts a third copy of the register that she shows nobody.'],
  'written-balance':['The Written Balance','Nobody wins outright. The pilots get a written role, the houses keep their votes, and every renewal from now on must be read aloud in the hall.']
 }[id];
 const after={audit:'The independent auditors sign the minutes.',joint:'Both house keys turn in the same lock.',crown:'The Regent\'s review clock starts again.'}[first]||'';
 return {id,title:T[0],text:T[1]+(after?' '+after:'')};
}
const LORE={
 'habes-second-register':{id:'habes-second-register',cat:'places',title:'The Second Register',text:'The founding charter had three signatories. The third, a guild of harbour pilots from the closed-register years, was struck from the public copy and survives only in the Silverfall almanac.'},
 'habes-fleet-review':{id:'habes-fleet-review',cat:'places',title:'The Fleet in Review',text:'Court carriers, garden frigates and ceremonial yachts that leave dock only for coronations and renewals. Who commands them during a vacancy has never been written down.'},
 'habes-lantern-drift':{id:'habes-lantern-drift',cat:'places',title:'The Lantern Drift',text:'An ionized nebula around the Habes system. For three centuries only pilots on a closed register could cross it; the charter opened the register, and the old pilot families still argue about the price.'}
};
Object.assign(CODEX,LORE);
for(const [ruling,id] of Object.entries(PETITION.codex))CODEX[id]={id,cat:'places',title:ruling==='waitlist'?'The first public berth register':'The witnessed harbour rota',text:ruling==='waitlist'?'The register lists times, berth sizes and declared exceptions rather than family names. The earlier Crown renewal remains binding.':'The limited harbour rota pairs a house clerk with an independent witness and expires at review. No council vote was reassigned.'};

export function createHabesCourt(){
 const handles=[],cast=[],marks=[];
 const state=()=>{const f=G.flags;f.habesCourt=cleanCourt(f.habesCourt);return f.habesCourt;};
 const first=()=>G.flags.habes?.step??0;
 const at=k=>{const [x,z]=COURT_SPOTS[k];return V3(x,height(x,z),z);};
 const talk=(name,sub,text,opts=[])=>ui.choose({name,sub,text,opts:[...opts,{t:'Leave'}]});
 function commit(action,arg,banner,after){const n=courtAct(state(),action,arg,first());if(!n)return false;G.flags.habesCourt=n;after?.();if(banner)ui.banner(...banner);G.api.save();syncMarks();return true;}
 const petition=()=>cleanPetition(state().petition),ptext=k=>petitionBrief(k,petition(),state(),petitionOrigin(G.flags));
 const near=k=>G.zone===HZONE&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(at(k))<4.2;
 // Local civic decisions save the accepted consequence, not only its stage.
 // Reject a held dialogue callback after leaving its actor, changing slots or
 // resolving the decision through another conversation.
 function localCommit(k,action,arg,banner,after){const flags=G.flags;return()=>flags===G.flags&&near(k)&&commit(action,arg,banner,after);}
 function petitionDo(k,action,arg,after){if(!near(k))return false;const s=state(),next=petitionAct(s.petition,action,arg,s.step,petitionOrigin(G.flags));if(!next)return false;G.flags.habesCourt={...s,petition:next};after?.(next);G.api.save();return true;}
 const popt=(k,a,v,t,after)=>({t,f:()=>petitionDo(k,a,v,after)});
 const join=(body,extra)=>extra?body+'\n\n'+extra:body;
 function handle(k,label,f,visible){const p=at(k);const h=G.api.interact({zone:HZONE,footOnly:true,pos:p,r:3.2,label,f:()=>{if(G.zone===HZONE&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(p)<4.2&&visible())f();}});handles.push({h,visible});}
 function person(k,name,look,coat,f,visible){const g=makePerson({...LOOKS[look],coat,coat2:0xd3c8ac});g.position.copy(at(k)).add(V3(0,0,-1.1));zoneRoot(HZONE).add(g);cast.push({g,visible});handle(k,'Talk to '+name,f,visible);}
 const step=()=>state().step,open=()=>first()===7;
 if(open()&&step()===0)commit('open',null,['A Crown Held in Trust','Part two: the second register']);
 handle('lectern','Read the archive copy of the founding charter',()=>{
   if(step()===1&&!(state().seen&1)){talk('Archive copy','The founding charter','Two signatures, Aulren and Tessivar, under the Crown\'s seal. But the ink of the margin has been scraped, and a third ruled line is still visible under the light.',[{t:'Note the scraped line',f:localCommit('lectern','read',0,null,()=>{note('The archive charter has a scraped third signature line.');})}]);return;}
   if(step()===6){talk('Sena Rell','The unsigned order','You have the order that moved the fleet. Copy it into the public register, or seal it until the council has met. Either is lawful.',[{t:'Publish the order',f:localCommit('lectern','decide','publish',['The unsigned order','Published in the public register'],()=>nudge('habes-sena',12,'court-order'))},{t:'Seal it until the council',f:localCommit('lectern','decide','quiet',['The unsigned order','Sealed until the council'],()=>nudge('habes-mirren',10,'court-order'))}]);return;}
   talk('Archive copy','The founding charter','The Crown\'s copy of the charter, open on its lectern for any resident to read.');
 },()=>open());
 handle('almanac','Read the observatory star almanac',()=>{
   if(step()===1&&!(state().seen&2)){talk('Silverfall almanac','The night of the signing','The observers recorded the charter signing as an event in the sky log: "three hands, three seals, the harbour pilots for the third". Nobody thought to scrape an astronomer\'s notebook.',[{t:'Copy the entry',f:localCommit('almanac','read',1,null,()=>{note('The Silverfall almanac names the harbour pilots as the charter\'s third signatory.');})}]);return;}
   talk('Silverfall almanac','Sky log','Centuries of observations, kept by the retreat\'s observers.');
 },()=>open());
 person('halric','Steward Halric Aulren','ossel',0x3c6b4a,()=>{
   if(step()===2&&!(state().seen&4)){talk('Halric Aulren','Steward of House Aulren','A third signature? Then a third vote, and every reservoir rule written since the charter is open to challenge. I propose a simpler answer: my daughter Wenna marries Tessivar\'s heir, and the houses vote as one.',[{t:'Hear him out',f:localCommit('halric','house',2,null,()=>{nudge('habes-halric',6,'court-compact');})}]);return;}
   talk('Halric Aulren','Steward of House Aulren',state().marriage==='betrothal'?'The compact holds. Wenna will learn to like the council.':'The reservoirs do not care who sits on the council. I wish the council felt the same about the reservoirs.');
 },()=>step()>=2);
 person('corvane','Lady Corvane Tessivar','mirel',0x2f5d6b,()=>{
   if(step()===2&&!(state().seen&8)){talk('Corvane Tessivar','Head of House Tessivar','If the pilots return, my passenger monopoly ends at the next renewal. So yes, I will agree to Halric\'s marriage. Tarn will do his duty. Whether he likes it is another matter.',[{t:'Note her terms',f:localCommit('corvane','house',3,null,()=>{nudge('habes-corvane',6,'court-compact');})}]);return;}
   talk('Corvane Tessivar','Head of House Tessivar','Every ship that crosses the Lantern Drift pays a pilot somewhere. The question is only whose.');
 },()=>step()>=2);
 const marriage=who=>talk(who,'The compact marriage',who==='Wenna Aulren'?'I want to run the reservoirs, not sit on a council because my father needs a vote. Tarn feels the same, I think. What would you have us do?':'I like Wenna. I like the pilots more than my mother does. If we marry, their claim dies quietly. What do you think we should do?',[
   {t:'Witness a public betrothal',f:localCommit(who==='Wenna Aulren'?'wenna':'tarn','marriage','betrothal',['The compact marriage','A public betrothal'],()=>{nudge('habes-halric',15,'court-marriage');nudge('habes-corvane',15,'court-marriage');nudge('habes-wenna',-5,'court-marriage');addStanding('traders',3);})},
   {t:'Help them refuse in public',f:localCommit(who==='Wenna Aulren'?'wenna':'tarn','marriage','refuse',['The compact marriage','Refused in the petition court'],()=>{nudge('habes-wenna',20,'court-marriage');nudge('habes-tarn',20,'court-marriage');nudge('habes-halric',-12,'court-marriage');nudge('habes-corvane',-12,'court-marriage');})},
   {t:'Carry their letters and wait',f:localCommit(who==='Wenna Aulren'?'wenna':'tarn','marriage','letters',['The compact marriage','Letters, and patience'],()=>{nudge('habes-wenna',8,'court-marriage');nudge('habes-tarn',8,'court-marriage');})}]);
 person('wenna','Wenna Aulren','wenna',0x5b8b52,()=>{if(step()===3)return marriage('Wenna Aulren');
  const p=petition(),opts=[];if(step()===8&&p.step===1&&!p.water)for(const [id,t] of Object.entries(PETITION.water))opts.push(popt('wenna','water',id,t,()=>{note('The First Petition: Wenna entered the reservoir account.');nudge('habes-wenna',5,'first-petition-water');}));
  talk('Wenna Aulren','The glasshouses',join({betrothal:'The betrothal banner looks very fine. I still check the water levels every morning.',refuse:'Thank you. The petition court has never been so full.',letters:'Tarn writes better letters than he speaks.'}[state().marriage]||'Mind the vines; they bite the impatient.',step()===8?ptext('wenna'):''),opts);
 },()=>step()>=3);
 person('tarn','Tarn Tessivar','tobin',0x2c6f7a,()=>{if(step()===3)return marriage('Tarn Tessivar');
  const p=petition(),opts=[];if(step()===8&&p.step===1&&!p.transit)for(const [id,t] of Object.entries(PETITION.transit))opts.push(popt('tarn','transit',id,t,()=>{note('The First Petition: Tarn entered the passenger account.');nudge('habes-tarn',5,'first-petition-transit');}));
  talk('Tarn Tessivar','The harbour',join(state().pilots==='seat'?"A pilots' chair. My mother has not spoken to me in three days, and I have never slept better.":'The pilots still teach the children to read the Drift. Some things do not need a vote.',step()===8?ptext('tarn'):''),opts);
 },()=>step()>=3);
 person('odile','Harbour master Odile Varre','brisk',0x34525c,()=>{
   if(step()===4&&!(state().seen&16)){talk('Odile Varre','Harbour master','My family flew the closed register for nine generations. When the charter opened it, a regent struck our line and gave our seat to nobody. Ask the Regent whose hand did it. The Ashvale ledger is behind the throne.',[{t:'Promise to look',f:localCommit('odile','harbour',null,null,()=>{nudge('habes-odile',10,'court-pilots');})}]);return;}
   const p=petition(),opts=[];
   if(step()===8&&p.step===0)opts.push(popt('odile','start',null,PETITION.start,()=>{note('Odile opened a practical berth petition after the renewal.');ui.toast('The First Petition · hear the two local accounts','info');}));
   if(step()===8&&p.step===3)opts.push(popt('odile','verify',null,PETITION.verify,v=>{
    if(grant(PETITION.reward[v.ruling],'habes-first-petition').ok)addXp(55,'The First Petition');
    nudge('habes-odile',8,'first-petition-filed');nudge('habes-wenna',v.ruling==='rota'?9:5,'first-petition-filed');nudge('habes-tarn',v.ruling==='waitlist'?9:5,'first-petition-filed');
    unlock(PETITION.codex[v.ruling]);note('The First Petition: '+petitionBrief('odile',v,state()));ui.banner('Harbour register witnessed','+150 credits · +55 XP','mission-completed');
   }));
   talk('Odile Varre','Harbour master',join({seat:'We have a chair. Now we have to earn it.',role:'A written role. Better than a scraped line.',refuse:'We waited three centuries. We can wait for the next renewal.'}[state().pilots]||"The Drift moves a little every year. So does everyone's memory.",step()===8?ptext('odile'):''),opts);
 },()=>step()>=4);
 handle('ledger','Open the Ashvale family ledger',()=>{
   if(step()===4&&(state().seen&16)){talk('Ashvale ledger','In the Regent\'s own family hand','"The pilots\' seat is struck, that the Crown need answer to two houses only." Signed by an Ashvale regent, three centuries ago. Mirren\'s ancestor. What will you recommend to the council?',[
     {t:'A third seat for the pilots',f:localCommit('ledger','pilots','seat',['The pilots\' claim','Recommend a third seat'],()=>{nudge('habes-odile',25,'court-pilots');nudge('habes-corvane',-15,'court-pilots');nudge('habes-mirren',-5,'court-pilots');})},
     {t:'A written role without a vote',f:localCommit('ledger','pilots','role',['The pilots\' claim','Recommend a written role'],()=>{nudge('habes-odile',10,'court-pilots');nudge('habes-mirren',8,'court-pilots');})},
     {t:'Leave the charter as it stands',f:localCommit('ledger','pilots','refuse',['The pilots\' claim','Leave the charter as it stands'],()=>{nudge('habes-odile',-15,'court-pilots');nudge('habes-corvane',12,'court-pilots');})}]);return;}
   if(step()===5){talk('Sena Rell','At the ledger','The Regent fell ill this morning, and the Fleet in Review has moved to its ceremonial stations on an order nobody signed. Fly up to the court carrier, slow beside it, and read the order on its beacon.');return;}
   talk('Ashvale ledger','Family accounts','Household accounts of the Ashvale regents, open to the public since the first renewal.');
 },()=>step()>=4);
 handle('council','Convene the renewal council',()=>{
   if(step()===8){const p=petition(),opts=[];
    if(p.step===2)for(const [id,t] of Object.entries(PETITION.ruling))opts.push(popt('council','rule',id,t,()=>{note('The First Petition: a practical berth rule was ordered.');ui.toast('Return to Odile to inspect the enacted register','info');}));
    talk('Witness clerk','The renewal council',ptext('council')||'The renewal has been closed. Ordinary residents retain the right to petition; speak with Odile about harbour matters.',opts);return;}
   if(step()!==7){talk('Witness clerk','The renewal council','The council cannot meet until every claim before it has been heard.');return;}
   const e=courtEnding(state(),G.flags.habes?.choice),flags=G.flags;
   talk('The renewal council',e.title,e.text,[{t:'Close the council',f:()=>{
     if(flags!==G.flags||!near('council')||step()!==7)return;
     if(!grant({credits:2200,items:[['sunfruit',3]]},'habes-renewal-council').ok)return;
     commit('council',null,[e.title,'+2200 credits'],()=>{addXp(400,'A Crown Held in Common');addStanding('traders',8);bump('jobs');note(e.title+': '+e.text);
       nudge('habes-mirren',e.id==='quiet-crown'?20:8,'court-council');nudge('habes-sena',e.id==='third-seat'?20:8,'court-council');});
   }}]);
 },()=>step()>=7);
 // Lasting marks in the audience hall and forecourt.
 function syncMarks(){
   for(const m of marks.splice(0)){m.removeFromParent();m.traverse(o=>o.geometry?.dispose());}
   const s=state();if(s.step<8)return;const K=new Kit(),o={flat:true};
   if(s.pilots==='seat'){K.box(9,.9,-63,1.6,1.8,1.4,0x2c6e62,o);K.box(9,2.4,-63.6,1.8,2.6,.3,0xc39a4e,o);}
   if(s.marriage==='betrothal'){K.box(-6,7,-69.1,3,6,.12,0x5b8b52,o);K.box(-6,10.2,-69,3.3,.3,.16,0xc39a4e,o);}
   if(s.order==='publish'){K.box(0,1.6,8,4,3,.3,0xe6dcc4,o);K.box(0,1.6,8.18,3.4,2.4,.05,0x86e8cc,{glow:1.2});}
   const g=K.build({cast:false});zoneRoot(HZONE).add(g);marks.push(g);
 }
 syncMarks();
 const goals=[null,()=>!(state().seen&1)?['Read the archive copy of the charter','lectern']:['Read the Silverfall star almanac','almanac'],
   ()=>!(state().seen&4)?['Hear Steward Halric Aulren','halric']:['Hear Lady Corvane Tessivar','corvane'],
   ()=>['Speak with Wenna Aulren or Tarn Tessivar','wenna'],
   ()=>!(state().seen&16)?['Hear harbour master Odile Varre','odile']:['Open the Ashvale ledger behind the throne','ledger'],
   ()=>['Read the fleet order above Habes','ledger'],()=>['Decide on the order at the archive lectern','lectern'],()=>['Convene the renewal council','council']];
 const goal=()=>{const n=step();return n===8?petitionObjective(petition()):n>=1&&n<=7?goals[n]():null;};
 return {
  objective:()=>{const q=goal();return q?{title:step()===8?PETITION.title:'A Crown Held in Trust: part two',text:q[0]}:null;},
  marker:()=>{const q=goal();return q?{pos:at(q[1]),label:q[0]}:null;},
  update(dt){if(open()&&step()===0)commit('open',null,['A Crown Held in Trust','Part two: the second register']);for(const {h,visible} of handles)h.zone=visible()?HZONE:'';for(const {g,visible} of cast){g.visible=visible()&&G.player?.pos.distanceTo(g.position)<165;if(g.visible)animatePerson(g,{},dt);}},
  dispose(){handles.forEach(({h})=>h.remove());handles.length=0;for(const {g} of cast)g.removeFromParent();cast.length=0;for(const m of marks.splice(0)){m.removeFromParent();m.traverse(o=>o.geometry?.dispose());}}
 };
}
// Orbit half: read the unsigned order at the court carrier while flying slowly.
export function courtOrbitStep(flags=G.flags){
 const s=cleanCourt(flags.habesCourt);if(s.step!==5)return false;const n=courtAct(s,'order');if(!n)return false;flags.habesCourt=n;return true;
}
