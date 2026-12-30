// Local civic conclusion of The Thirsting World. Earlier custody stays intact.
import { G,V3 } from './core.js';
import { ui } from './ui.js';
import { roots } from './world.js';
import { height,SITES } from './khland.js';
import { FRONTIER as F } from './khfrontier-data.js';
import { makePerson,LOOKS,animatePerson } from './people.js';
import { registerMerchant } from './merchants.js';
import { registerMarket,lasting } from './economy.js';
import { registerContact,nudge } from './relations.js';
import { grant } from './commerce.js';
import * as R from './rpg.js';
import { note } from './journal.js';
import {carryMenu,carryObjective,CARRY_TITLE} from './kh-shared-carry.js';
import {GREEN} from './khgreen-data.js';
const work=[
 {title:'A name on the salvage',brief:'A returned crate bears a household tag. Ask the registry before deciding what may be copied.',finding:'The label records a household name and an inventory number; no owner authorized publication.',choices:['File the inventory number alone','Return the tag to the clerk unread'],lines:['The public ledger can identify the crate without identifying its household.','The clerk will keep the sealed household tag with the returns.'],after:['The sorting clerk has pinned a receipt with the inventory number only. The household line is blank.','The seal is intact in the private returns ledger; the public shelf records only the returned crate.']},
 {title:'Before the next wash',brief:'The road crew needs a dry-weather observation. Read the canyon gauge and recommend whose copy should be kept.',finding:'The wash gauge reads below the warning mark today. The next crossing is not guaranteed.',choices:['Post the observed reading at the supply stall','Keep a dated copy with the route witness'],lines:['A dated public reading goes beside the supply stall.','The route witness retains the dated reading for the next comparison.'],after:['A dated chalk mark at the supply stall shows the last observation, not a promise that the crossing is safe.','The witness keeps the dated reading in the route book beside the older wash observations.']},
 {title:'The reclaimed shelves',brief:'One lot of spare fittings was returned. Check its receipt and decide how to identify the stock.',finding:'The fittings were returned in usable condition. Their past allocation is not a present ownership claim.',choices:['List the parts available for local repair','Reserve them for the next public maintenance inventory'],lines:['The local repair inventory lists the returned parts.','The public maintenance inventory retains the returned fittings.'],after:['The repair foreman has entered the fittings on the public shelf list. No new debt is attached.','The returned fittings are entered in the next public maintenance inventory rather than the private account.']}
];
const names=['Salvage clerk Lio Venn','Route witness Ressa Darr','Yard verifier Cato Merr'];
const ids=['glass_clerk','redscar_witness','irongrave_verifier'];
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
for(let i=0;i<F.length;i++){
 const r=F[i];registerContact(ids[i],names[i],'Kharuun');
 registerMarket({who:r.id+'_supply',world:'kharuun',zone:'kharuun',place:r.id,name:r.name+' Supply',mul:[{lumen:.72,filters:1.12,coolant:1.25},{saltroot:1.28,filters:1.18,spice:.88},{coolant:.78,filters:.82,lumen:1.08}][i]});
 registerMerchant({id:r.id+'_supply',who:r.id+'_supply',name:r.name+' Supply',spec:'salvage',goods:true,place:r.id,zone:'kharuun',world:'kharuun',spot:[r.market.x,0,r.market.z],faction:'traders',mul:1,purse:600,buys:['food','drink','medical','material','component'],stock:i===0?[['steam_bun',5],['culvert_tea',5],['coag_spray',3],['repair_kit',3],['scrap',10],['circuit',5]]:i===1?[['steam_bun',8],['culvert_tea',12],['coag_spray',4],['repair_kit',3]]:[['steam_bun',5],['culvert_tea',5],['coag_spray',3],['repair_kit',7],['circuit',5]]});
}
const pos=q=>V3(q.x,height(q.x,q.z),q.z), k=()=>G.flags.kharuun, a=()=>k()?.act4, b=()=>k()?.act5;
 // The existing local settlements have different maintenance priorities.
 // Posted prices reflect bounded assistance through the shared market
 // mechanism, not a new economy, new reward, or claim on any other world.
const maintainedGoods=[['glass_supply','coolant'],['redscar_supply','filters'],['irongrave_supply','filters']];
const settlementTerms={metered:[.90,.98,.98],brokered:[.98,.90,.96],freed:[.97,.96,.90]};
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
   let text=lines[i];
   if(B()===1&&!(b().witnesses&bit)){
     return choose(names[i],['The salvage crews need a receipt they can dispute without losing their work.','The canyon drivers need a maintenance arrangement that does not depend on the weather.','The yard workers need the outstanding fee settled without closing ordinary trade.'][i],[
      {t:'Record the local maintenance request',f:()=>{if(B()!==1||!near(r.contact)||b().witnesses&bit)return;b().witnesses=(b().witnesses||0)|bit;advance(b(),b().witnesses===7?2:1);}}
     ]);
   }
   if(B()===4){
      const w=work[i],st=b().side?.[r.id],outcome=endings[b().choice][1],carry=i===1?carryMenu('witness',()=>!disposed&&near(r.contact)):{text:'',opts:[]};
      const start={t:'Offer help: '+w.title,f:()=>{if(B()!==4||!near(r.contact)||b().side?.[r.id])return;(b().side||={})[r.id]={step:1};G.api.save();}};
      if(st?.step===2)return choose(names[i],w.lines[st.choice]+carry.text,[{t:'Close '+w.title,f:()=>{if(B()!==4||!near(r.contact)||st.step!==2)return;if(grant({credits:120,items:[['repair_kit',1]]},'kharuun_frontier_'+r.id).ok){nudge(ids[i],5,'frontier-work');advance(st,3);}}},...carry.opts]);
      return choose(names[i],outcome+' '+(st?.step===3?w.lines[st.choice]+' '+w.after[st.choice]:w.brief)+carry.text,[...(st?[]:[start]),...carry.opts]);
   }
   if(i===2&&A()===2){
     return choose(names[i],'The receipts disagree with the invoice. What can you establish without guessing a culprit?',[
      {t:'Two undelivered containers were billed twice',f:()=>{if(A()===2&&near(r.contact))advance(a(),3,'The fee conflicts with the independently witnessed delivery and storage records.');}},
      {t:'The receipts prove which person took the fee',f:()=>choose(names[i],'The receipts establish a discrepancy, not the identity of a recipient.',[])}
     ]);
   }
   if(i===2&&A()===3)return choose(names[i],'An accurate account does not dictate a remedy. How should the yard proceed?',Object.entries(remedies).map(([id,[t,line]])=>({t,f:()=>{if(A()!==3||!near(r.contact))return;a().choice=id;nudge(ids[i],id==='restitution'?10:6,'irongrave-remedy');advance(a(),4,line);}})));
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
   if(A()===0)return {text:'The Reach is closed. Irongrave’s fee register still does not match the road receipts. Visit Glass Expanse, Redscar Canyon, and the yard itself.',opts:[{t:'Open Irongrave’s ledger inquiry',f:()=>{if(ready()&&!A()){k().act4={step:1,receipts:0};G.api.metricMission?.('start','kharuun-main-4');G.api.save();}}}]};
   if(A()===4)return {text:remedies[a().choice][1],opts:[{t:'Close Irongrave’s account',f:()=>{if(A()===4&&grant({credits:680},'kharuun_irongrave_act4').ok){R.addXp(R.XP.job,'job');advance(a(),5);G.api.metricMission?.('complete','kharuun-main-4');}}}]};
   if(A()!==5)return {text:'Keep the three receipts separate. The verifier in Irongrave can compare them.',opts:[]};
   if(!B())return {text:'The receipts are settled. Hear what the three road communities require of a final water arrangement, then return to the public sitting.',opts:[{t:'Convene the water sitting',f:()=>{if(A()===5&&!B()){k().act5={step:1,witnesses:0};G.api.metricMission?.('start','kharuun-main-5');G.api.save();}}}]};
   if(B()===2)return {text:'The communities have spoken. The earlier meter, weir and Reach records stay as written. No claim travels beyond Kharuun. What should the sitting adopt?',opts:Object.entries(endings).map(([id,[t,line]])=>({t,f:()=>{if(B()!==2)return;b().choice=id;R.addStanding('traders',8);for(const c of ids)nudge(c,5,'water-sitting');advance(b(),3,line);}}))};
   if(B()===3)return {text:endings[b().choice][1],opts:[{t:'Enter the final local settlement',f:()=>{if(B()===3&&grant({credits:840},'kharuun_thirsting_act5').ok){R.addXp(R.XP.job,'job');G.api.metricMission?.('complete','kharuun-main-5');advance(b(),4,'The Thirsting World is settled under the local community’s chosen terms.');}}}]};
   return {text:B()===4?endings[b().choice][1]+' The posted frontier maintenance prices now reflect the settlement terms.':'Visit the remaining representatives before a final sitting.',opts:[]};
 }
 const point=()=>{if(A()===1)return F.find((_,i)=>!(a().receipts&1<<i))?.receipt;if(A()===2||A()===3)return F[2].contact;if(A()===4)return SITES.warden;if(B()===1)return F.find((_,i)=>!(b().witnesses&1<<i))?.contact;if(B()===2||B()===3)return SITES.warden;if(B()===4){const r=F.find(q=>[1,2].includes(b().side?.[q.id]?.step));if(r)return b().side[r.id].step===1?r.receipt:r.contact;const c=carryObjective();return c?.site==='redscar'?gauge:c?.site==='glass'?salvage:c?.site==='court'?GREEN[1].contact:null;}};
 const objective=()=>{const p=point();if(!p)return null;if(B()===4){const i=F.findIndex(q=>[1,2].includes(b().side?.[q.id]?.step));if(i<0){const c=carryObjective();return c?{title:CARRY_TITLE,text:c.text}:null;}return {title:work[i].title,text:b().side[F[i].id].step===1?'Inspect the dated local record':'Return to the local witness'};}return {title:A()<5?'Irongrave’s Ledger':'The Thirsting World',text:A()===1?'Collect three independent delivery receipts':A()===2?'Compare the receipts at Irongrave':A()===3?'Decide the remedy with the yard verifier':A()===4?'Return to Warden Hadda':B()===1?'Hear the three local representatives':'Return to the public water sitting'};};
 return {hadda,objective,marker(){const p=point();return p?{pos:pos(p),label:objective().text}:null;},update(dt){for(const {h,show} of handles)h.zone=show()?'kharuun':'';const p=G.api.playerPos();for(const {g,q} of cast){g.visible=Math.hypot(p.x-q.x,p.z-q.z)<180;if(g.visible)animatePerson(g,{},dt);}},dispose(){disposed=true;for(const {h} of handles)h.remove();for(const {g} of cast){if(g.userData.cloth)g.userData.j.hips.children[0].geometry.dispose();g.removeFromParent();}}};
}
