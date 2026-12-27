// Local civic conclusion of The Thirsting World. Earlier custody stays intact.
import { G,V3 } from './core.js';
import { ui } from './ui.js';
import { roots } from './world.js';
import { height,SITES } from './khland.js';
import { FRONTIER as F } from './khfrontier-data.js';
import { makePerson,LOOKS,animatePerson } from './people.js';
import { registerMerchant } from './merchants.js';
import { registerContact,nudge } from './relations.js';
import { grant } from './commerce.js';
import * as R from './rpg.js';
import { note } from './journal.js';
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
 registerMerchant({id:r.id+'_supply',who:r.id+'_supply',name:r.name+' Supply',spec:'salvage',place:r.id,zone:'kharuun',world:'kharuun',spot:[r.market.x,0,r.market.z],faction:'traders',mul:1,purse:600,buys:['food','drink','medical','material','component'],stock:[['steam_bun',5],['culvert_tea',5],['coag_spray',3],['repair_kit',3]]});
}
const pos=q=>V3(q.x,height(q.x,q.z),q.z), k=()=>G.flags.kharuun, a=()=>k()?.act4, b=()=>k()?.act5;
const ready=()=>k()?.act3?.step===6;
const A=()=>a()?.step||0,B=()=>b()?.step||0;
export function createAct45(){
 const handles=[],cast=[];
 const near=q=>G.zone==='kharuun'&&G.mode==='foot'&&!G.prologueActive&&G.api.playerPos().distanceTo(pos(q))<4.6;
 const choose=(name,text,opts)=>ui.choose({name,sub:'The Thirsting World',text,opts:[...opts,{t:'Leave'}]});
 const handle=(q,label,fn,show=()=>true)=>{const h=G.api.interact({zone:'kharuun',pos:pos(q),r:3.4,footOnly:true,label,f:()=>{if(show()&&near(q))fn();}});handles.push({h,show});};
 function advance(rec,step,message){rec.step=step;if(message)note(message);G.api.save();}
 function read(i){
   const r=F[i], bit=1<<i;
   if(A()!==1||a().receipts&bit)return;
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
   if(B()===4)text=endings[b().choice][1];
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
   handle(r.receipt,'Read '+r.name+' receipt',()=>read(i),()=>A()===1&&!((a().receipts||0)&1<<i));
   handle(r.contact,'Talk to '+names[i],()=>witness(i));
   handle(r.market,'Browse '+r.name+' Supply',()=>G.api.shop(r.id+'_supply'));
 }
 function hadda(){
   if(!ready())return null;
   if(A()===0)return {text:'The Reach is closed. Irongrave’s fee register still does not match the road receipts. Visit Glass Expanse, Redscar Canyon, and the yard itself.',opts:[{t:'Open Irongrave’s ledger inquiry',f:()=>{if(ready()&&!A()){k().act4={step:1,receipts:0};G.api.save();}}}]};
   if(A()===4)return {text:remedies[a().choice][1],opts:[{t:'Close Irongrave’s account',f:()=>{if(A()===4&&grant({credits:680},'kharuun_irongrave_act4').ok){R.addXp(R.XP.job,'job');advance(a(),5);}}}]};
   if(A()!==5)return {text:'Keep the three receipts separate. The verifier in Irongrave can compare them.',opts:[]};
   if(!B())return {text:'The receipts are settled. Hear what the three road communities require of a final water arrangement, then return to the public sitting.',opts:[{t:'Convene the water sitting',f:()=>{if(A()===5&&!B()){k().act5={step:1,witnesses:0};G.api.save();}}}]};
   if(B()===2)return {text:'The communities have spoken. The earlier meter, weir and Reach records stay as written. No claim travels beyond Kharuun. What should the sitting adopt?',opts:Object.entries(endings).map(([id,[t,line]])=>({t,f:()=>{if(B()!==2)return;b().choice=id;R.addStanding('traders',8);for(const c of ids)nudge(c,5,'water-sitting');advance(b(),3,line);}}))};
   if(B()===3)return {text:endings[b().choice][1],opts:[{t:'Enter the final local settlement',f:()=>{if(B()===3&&grant({credits:840},'kharuun_thirsting_act5').ok){R.addXp(R.XP.job,'job');advance(b(),4,'The Thirsting World is settled under the local community’s chosen terms.');}}}]};
   return {text:B()===4?endings[b().choice][1]:'Visit the remaining representatives before a final sitting.',opts:[]};
 }
 const point=()=>{if(A()===1)return F.find((_,i)=>!(a().receipts&1<<i))?.receipt;if(A()===2||A()===3)return F[2].contact;if(A()===4)return SITES.well;if(B()===1)return F.find((_,i)=>!(b().witnesses&1<<i))?.contact;if(B()===2||B()===3)return SITES.well;};
 const objective=()=>{const p=point();if(!p)return null;return {title:A()<5?'Irongrave’s Ledger':'The Thirsting World',text:A()===1?'Collect three independent delivery receipts':A()===2?'Compare the receipts at Irongrave':A()===3?'Decide the remedy with the yard verifier':A()===4?'Return to Warden Hadda':B()===1?'Hear the three local representatives':'Return to the public water sitting'};};
 return {hadda,objective,marker(){const p=point();return p?{pos:pos(p),label:objective().text}:null;},update(dt){for(const {h,show} of handles)h.zone=show()?'kharuun':'';const p=G.api.playerPos();for(const {g,q} of cast){g.visible=Math.hypot(p.x-q.x,p.z-q.z)<180;if(g.visible)animatePerson(g,{},dt);}},dispose(){for(const {h} of handles)h.remove();for(const {g} of cast){if(g.userData.cloth)g.userData.j.hips.children[0].geometry.dispose();g.removeFromParent();}}};
}
