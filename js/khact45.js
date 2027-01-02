// Local civic conclusion of The Thirsting World. Earlier custody stays intact.
import { G,V3 } from './core.js';
import { ui } from './ui.js';
import { roots } from './world.js';
import { height,SITES } from './khland.js';
import { FRONTIER as F } from './khfrontier-data.js';
import { makePerson,LOOKS,animatePerson } from './people.js';
import { lasting } from './economy.js';
import { nudge } from './relations.js';
import { grant } from './commerce.js';
import * as R from './rpg.js';
import { note } from './journal.js';
import {carryMenu,carryObjective,CARRY_TITLE} from './kh-shared-carry.js';
import {GREEN} from './khgreen-data.js';
import {FRONTIER_NAMES as names,FRONTIER_IDS as ids} from './kharuun-catalog.js';
const work=[
 {title:'A name on the salvage',brief:'A crate has come back to the sorting desk. The household is owed its property, not public exposure. Inspect the receipt and decide how the returned stock can be logged without identifying the family.',finding:'The label records a household name and an inventory number; no owner authorized publication.',choices:['File the inventory number alone','Return the tag to the clerk unread'],lines:['The public ledger can identify the crate without identifying its household.','The clerk will keep the sealed household tag with the returns.'],after:['The sorting clerk has pinned a receipt with the inventory number only. The household line is blank.','The seal is intact in the private returns ledger; the public shelf records only the returned crate.']},
 {title:'Before the next wash',brief:'Last season a driver treated our old wash mark as a promise of safe passage. Read the dated gauge for the road crew; decide whether today\'s reading should be public at the supply stall or retained with our route witness.',finding:'The wash gauge reads below the warning mark today. The next crossing is not guaranteed.',choices:['Post the observed reading at the supply stall','Keep a dated copy with the route witness'],lines:['A dated public reading goes beside the supply stall.','The route witness retains the dated reading for the next comparison.'],after:['A dated chalk mark at the supply stall shows the last observation, not a promise that the crossing is safe.','The witness keeps the dated reading in the route book beside the older wash observations.']},
 {title:'The reclaimed shelves',brief:'The yard has recovered a lot of usable fittings. The mechanic wants repair stock now; the maintenance clerk needs an accountable public inventory. Read the receipt before deciding where the parts belong.',finding:'The fittings were returned in usable condition. Their past allocation is not a present ownership claim.',choices:['List the parts available for local repair','Reserve them for the next public maintenance inventory'],lines:['The local repair inventory lists the returned parts.','The public maintenance inventory retains the returned fittings.'],after:['The repair foreman has entered the fittings on the public shelf list. No new debt is attached.','The returned fittings are entered in the next public maintenance inventory rather than the private account.']}
];
const lines=[
 'The old freight docket says six containers departed. The arrival docket records four; the two remaining containers were held for a cancelled crossing, not delivered.',
 'The Redscar wash register confirms the late crossing and two returned containers. The crossing log cannot establish who collected the fee.',
 'The Irongrave invoice charges for six delivered containers. Only four arrived. A separate charge posted the same two missing containers as storage.'
];
const remedies={
 audit:['Publish an audited, redacted account','Publish the discrepancy and encourage a fresh count; witness names stay private.'],
 restitution:['Negotiate a witnessed restitution covenant','Require the fee to be returned in the next witnessed account; no admission beyond the documented error.'],
 withdraw:['Withdraw the disputed claim locally','Do not extend the disputed charge; retain the underlying receipts with their witnesses.']
};
const endings={
 metered:['Retain metering under public local review','Meters remain subject to a public correction hearing and cannot remove neutral access.'],
 brokered:['Broker water under a witnessed term','An agreed term governs deliveries; a neutral clerk records renewals and objections.'],
 freed:['Recognize free local access with a maintenance obligation','Community maintenance replaces the disputed fee; communities still account for every shared delivery.']
};
const pos=q=>V3(q.x,height(q.x,q.z),q.z), k=()=>G.flags.kharuun, a=()=>k()?.act4, b=()=>k()?.act5;
 // The existing local settlements have different maintenance priorities.
 // Posted prices reflect bounded assistance through the shared market
 // mechanism, not a new economy, new reward, or claim on any other world.
const maintainedGoods=[['glass_supply','coolant'],['redscar_supply','filters'],['irongrave_supply','filters']];
const settlementTerms={metered:[.90,.98,.98],brokered:[.98,.90,.96],freed:[.97,.96,.90]};
// Describe the existing measured terms from their real multipliers; there is
// no new pricing rule or new source of economic state.
const goods=['coolant','filters','filters'];
const requests=[
 'Returned freight keeps our salvage crews employed. If a receipt is wrong, a household must be able to challenge it without losing its goods or work.',
 'We have to keep road maintenance going between storms. The last dated observation should help a driver make a decision without pretending to predict the next wash.',
 'The yard lives on fittings and repairs. Settle the disputed fee without shutting the public trade that keeps our workshops running.'
];
const roleEvidence=[
 'I logged the departure and the arrival separately because the people expecting those containers still ask where their goods went.',
 'I witnessed the cancelled crossing. My route book can certify a delay and the returned containers, not the identity of the fee collector.',
 'My signature would make the invoice payable. Before I sign, I need the independently witnessed arrival and storage entries compared.'
];
const adjustment=(choice,i)=>Math.round((1-settlementTerms[choice][i])*100);
const strongest=choice=>{const i=settlementTerms[choice].indexOf(Math.min(...settlementTerms[choice]));return F[i].name+' '+goods[i]+' is the largest maintenance adjustment in these terms ('+adjustment(choice,i)+'%).';};
const localTerms=(choice,i,adopted=true)=>endings[choice][1]+' '+(adopted?'Our existing public maintenance adjustment applies':'When the sitting is entered, the adjustment will apply')+' to '+goods[i]+' at '+F[i].name+' ('+adjustment(choice,i)+'%). No other inventory receives this settlement adjustment.';
function applySettlementPrices(){
 const s=b();if(s?.step!==4||!Object.hasOwn(settlementTerms,s.choice))return;
 maintainedGoods.forEach(([who,good],i)=>lasting(G.flags,'kharuun-public-water:'+who,who,good,settlementTerms[s.choice][i]));
}

const ready=()=>k()?.act3?.step===6;
const A=()=>a()?.step||0,B=()=>b()?.step||0;
export function createAct45(){
 const handles=[],cast=[];let disposed=false;applySettlementPrices();
 const near=q=>G.zone==='kharuun'&&G.mode==='foot'&&!G.prologueActive&&G.api.playerPos().distanceTo(pos(q))<4.6;
 const choose=(name,text,opts)=>ui.choose({name,sub:'The Thirsting World',text,opts:[...opts,{t:'Leave'}]});
 const handle=(q,label,fn,show=()=>true)=>{const h=G.api.interact({zone:'kharuun',pos:pos(q),r:3.4,footOnly:true,label,f:()=>{if(show()&&near(q))fn();}});handles.push({h,show});};
 function advance(rec,step,message){rec.step=step;if(rec===b()&&step===4)applySettlementPrices();if(message)note(message);G.api.save();}
 function read(i){
   const r=F[i], bit=1<<i, st=b()?.side?.[r.id], w=work[i];
   if(B()===4&&st?.step===1){
     return choose(w.title,w.finding,w.choices.map((t,j)=>({t,f:()=>{const st=b().side?.[r.id];if(B()!==4||!near(r.receipt)||st?.step!==1)return;st.choice=j;advance(st,2,w.lines[j]);}})));
   }
   // Let players revisit the same physical evidence after it has been filed.
   // Historical and side-case records are read-only; no reward or mission
   // state is touched, including during a later visit after Format-2 load.
   if(B()===4&&[2,3].includes(st?.step)&&[0,1].includes(st.choice))return choose(w.title,w.finding+' '+w.lines[st.choice]+(st.step===3?' '+w.after[st.choice]:' The witness has not yet certified this copy.'),[]);
   if(A()>=2||A()===1&&(a().receipts&bit))return choose('Filed delivery receipt',lines[i]+(A()>=4&&remedies[a().choice]?' '+remedies[a().choice][1]:''),[]);
   if(A()!==1)return;
   choose('Delivery receipt',lines[i],[{t:'Record the receipt',f:()=>{if(A()!==1||!near(r.receipt)||a().receipts&bit)return;a().receipts=(a().receipts||0)|bit;advance(a(),a().receipts===7?2:1,lines[i]);}}]);
 }
 function witness(i){
   const r=F[i],bit=1<<i;
   let text=roleEvidence[i]+' '+lines[i];
   if(B()===1){
     if(b().witnesses&bit)return choose(names[i],requests[i]+' You have already recorded our request for the sitting.',[]);
     return choose(names[i],requests[i],[
      {t:'Record the local maintenance request',f:()=>{if(B()!==1||!near(r.contact)||b().witnesses&bit)return;b().witnesses=(b().witnesses||0)|bit;advance(b(),b().witnesses===7?2:1);}}
     ]);
   }
   if(B()===2||B()===3)return choose(names[i],requests[i]+(B()===3?' '+localTerms(b().choice,i,false):' Our request is on the public sitting record.'),[]);
   if(B()===4){
      const w=work[i],st=b().side?.[r.id],outcome=localTerms(b().choice,i),carry=i===1?carryMenu('witness',()=>!disposed&&near(r.contact)):{text:'',opts:[]};
      const start={t:'Offer help: '+w.title,f:()=>{if(B()!==4||!near(r.contact)||b().side?.[r.id])return;(b().side||={})[r.id]={step:1};G.api.save();}};
      if(st?.step===2)return choose(names[i],outcome+' '+w.lines[st.choice]+carry.text,[{t:'Close '+w.title,f:()=>{if(B()!==4||!near(r.contact)||st.step!==2)return;if(grant({credits:120,items:[['repair_kit',1]]},'kharuun_frontier_'+r.id).ok){nudge(ids[i],5,'frontier-work');advance(st,3);}}},...carry.opts]);
      return choose(names[i],outcome+' '+(st?.step===3?w.lines[st.choice]+' '+w.after[st.choice]:w.brief)+carry.text,[...(st?[]:[start]),...carry.opts]);
   }
   if(i===2&&A()===2){
     return choose(names[i],'The receipts disagree with the invoice. Six departed, four arrived, two were returned. I must decide whether the invoice can be signed. What can you establish from the separate witnesses without guessing a culprit?',[
      {t:'Two undelivered containers were billed twice',f:()=>{if(A()===2&&near(r.contact))advance(a(),3,'The fee conflicts with the independently witnessed delivery and storage records.');}},
      {t:'The receipts prove which person took the fee',f:()=>choose(names[i],'The receipts establish a discrepancy, not the identity of a recipient. An accurate count protects the household expecting the freight; it is not a warrant to name a culprit.',[])}
     ]);
   }
   if(i===2&&A()===3)return choose(names[i],'An accurate account does not dictate a remedy. The yard can put a redacted correction in public, negotiate the documented fee back, or leave the disputed charge unextended and retain the witnesses’ receipts. None of these grants ownership of the missing cargo. How should we proceed?',Object.entries(remedies).map(([id,[t,line]])=>({t,note:id==='audit'?'Public redacted count':id==='restitution'?'Witnessed fee correction':'Retain local receipts; no new charge',f:()=>{if(A()!==3||!near(r.contact))return;a().choice=id;nudge(ids[i],id==='restitution'?10:6,'irongrave-remedy');advance(a(),4,line);}})));
   if(A()>=4&&B()<4)text+= ' '+remedies[a().choice][1];
   if(!ready())text='The settlement stays open to any traveler. Hadda keeps the local inquiry.';
   choose(names[i],text,[]);
 }
 for(const [i,r] of F.entries()){
   for(const [q,look,coat] of [[r.contact,'deke',r.color],[r.market,'cobb',0x826c57]]){
     const g=makePerson({...LOOKS[look],coat});g.position.copy(pos(q));roots.kharuun.add(g);g.visible=false;cast.push({g,q});
   }
   handle(r.receipt,'Read '+r.name+' receipt',()=>read(i),()=>A()>=1);
   handle(r.contact,'Talk to '+names[i],()=>witness(i));
   handle(r.market,'Browse '+r.name+' Supply',()=>G.api.shop(r.id+'_supply'));
 }
 // Each authored public shelter is a collection point for its own existing
 // regional register. No duplicate merchant, stock, market or campaign state.
 function publicSupply(q,label,title,text,index){
   const r=F[index],mid=r.id+'_supply';
   handle(q,label,()=>{
     const session=G.flags;
     const available=()=>!disposed&&G.flags===session&&G.player?.alive!==false&&near(q);
     if(!available())return;
     const c=index<2?carryMenu(r.id,available):{text:'',opts:[]};
     choose(title,text+' This public counter draws from the same stock and posted prices as '+r.name+' Supply outside; nothing is charged until you make a purchase.'+c.text,[
       {t:'Browse the shared '+r.name+' supply register',f:()=>{if(available())G.api.shop(mid);}},...c.opts
     ]);
   });
 }
 const salvage={x:F[0].x+42,z:F[0].z+44};
 publicSupply(salvage,'Inspect the salvage sorting register','Salvage sorting register','Returned tags stay with their household crates. The public ledger records the inventory number and the condition of recovered parts; no crew can infer an owner from a broken mark. The sheltered collection shelf offers inspected maintenance supplies for crews.',0);
 const gauge={x:F[1].x+39,z:F[1].z-35};
 publicSupply(gauge,'Read the canyon wash notice','Public wash watch','A dry-weather observation is dated at the shelter before crews return to the road. It cannot promise conditions tomorrow. The route witness holds the source record. Drivers can collect travel provisions and first aid before leaving the shelter.',1);
 const hall={x:F[2].x-24,z:F[2].z+40};
 publicSupply(hall,'Inspect public reclamation counter','Public Reclamation Hall','Collected repair fittings are catalogued here.',2);

 function hadda(){
   if(!ready())return null;
   if(A()===0)return {text:'Your Reach custody decision stands. Irongrave’s freight fee register still does not match the road receipts; a household should not pay twice for a container that never arrived. Collect the three independent accounts from Glass Expanse, Redscar Canyon and the yard.',opts:[{t:'Open Irongrave’s ledger inquiry',f:()=>{if(ready()&&!A()){k().act4={step:1,receipts:0};G.api.metricMission?.('start','kharuun-main-4');G.api.save();}}}]};
   if(A()===4)return {text:remedies[a().choice][1],opts:[{t:'Close Irongrave’s account',f:()=>{if(A()===4&&grant({credits:680},'kharuun_irongrave_act4').ok){R.addXp(R.XP.job,'job');advance(a(),5);G.api.metricMission?.('complete','kharuun-main-4');}}}]};
   if(A()!==5)return {text:'Keep the departure, crossing and arrival receipts separate. Yard verifier Cato Merr in Irongrave needs the independent accounts before anyone can assert a fee was owed.',opts:[]};
   if(!B())return {text:'The freight discrepancy has a local remedy. That does not grant us water rights for the next season. Hear Lio, Ressa and Cato’s actual maintenance commitments, then return to Ashwater’s public water sitting.',opts:[{t:'Convene the water sitting',f:()=>{if(A()===5&&!B()){k().act5={step:1,witnesses:0};G.api.metricMission?.('start','kharuun-main-5');G.api.save();}}}]};
   if(B()===2)return {text:'The salvage crews asked for accountable receipts, the canyon crews asked for maintainable crossings, and the yard asked for ordinary trade to remain open. The earlier meter, weir and Reach records stay as written. Each of the three settlements receives a bounded maintenance price adjustment, with the strongest local benefit depending on your chosen arrangement. No claim travels beyond Kharuun.',opts:Object.entries(endings).map(([id,[t,line]])=>({t,note:strongest(id),f:()=>{if(B()!==2)return;b().choice=id;R.addStanding('traders',8);for(const c of ids)nudge(c,5,'water-sitting');advance(b(),3,line);}}))};
   if(B()===3)return {text:endings[b().choice][1]+' '+strongest(b().choice),opts:[{t:'Enter the final local settlement',f:()=>{if(B()===3&&grant({credits:840},'kharuun_thirsting_act5').ok){R.addXp(R.XP.job,'job');G.api.metricMission?.('complete','kharuun-main-5');advance(b(),4,'The Thirsting World is settled under the local community’s chosen terms. '+endings[b().choice][1]+' '+strongest(b().choice));}}}]};
   return {text:B()===4?endings[b().choice][1]+' '+strongest(b().choice)+' Each regional witness can explain their own existing maintenance adjustment.':'Visit the remaining representatives before a final sitting.',opts:[]};
 }
 const point=()=>{if(A()===1)return F.find((_,i)=>!(a().receipts&1<<i))?.receipt;if(A()===2||A()===3)return F[2].contact;if(A()===4)return SITES.warden;if(B()===1)return F.find((_,i)=>!(b().witnesses&1<<i))?.contact;if(B()===2||B()===3)return SITES.warden;if(B()===4){const r=F.find(q=>[1,2].includes(b().side?.[q.id]?.step));if(r)return b().side[r.id].step===1?r.receipt:r.contact;const c=carryObjective();return c?.site==='redscar'?gauge:c?.site==='glass'?salvage:c?.site==='court'?GREEN[1].contact:null;}};
 const objective=()=>{const p=point();if(!p)return null;if(B()===4){const i=F.findIndex(q=>[1,2].includes(b().side?.[q.id]?.step));if(i<0){const c=carryObjective();return c?{title:CARRY_TITLE,text:c.text}:null;}return {title:work[i].title,text:b().side[F[i].id].step===1?'Inspect the existing receipt at '+F[i].name:'Return to '+names[i]+' with the finding'};}return {title:A()<5?'Irongrave’s Ledger':'The Thirsting World',text:A()===1?'Collect three independent delivery receipts; next: '+F.find((_,i)=>!(a().receipts&1<<i))?.name:A()===2?'Compare the freight receipts with Cato Merr at Irongrave':A()===3?'Choose a remedy with Yard verifier Cato Merr':A()===4?'Report the ledger remedy to Warden Hadda in Ashwater':B()===1?'Hear the three local representatives; next: '+names[F.findIndex((_,i)=>!(b().witnesses&1<<i))]:'Return to Warden Hadda at the Ashwater water sitting'};};
 return {hadda,objective,marker(){const p=point();return p?{pos:pos(p),label:objective().text}:null;},update(dt){for(const {h,show} of handles)h.zone=show()?'kharuun':'';const p=G.api.playerPos();for(const {g,q} of cast){g.visible=Math.hypot(p.x-q.x,p.z-q.z)<180;if(g.visible)animatePerson(g,{},dt);}},dispose(){disposed=true;for(const {h} of handles)h.remove();for(const {g} of cast){if(g.userData.cloth)g.userData.j.hips.children[0].geometry.dispose();g.removeFromParent();}}};
}
