import {G,V3} from './core.js';
import {roots} from './world.js';
import {ui} from './ui.js';
import {height} from './khland.js';
import {GREEN} from './khgreen-data.js';
import {greenState,greenAct,greenObjective} from './khgreen-state.js';
import {createGreenTraffic} from './kh-green-traffic.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {registerContact,nudge} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket,lasting} from './economy.js';
import {registerResidence,visitRegisteredResidence} from './safehouse.js';
import {grant} from './commerce.js';
import {addXp,addStanding} from './rpg.js';
import {note,CODEX} from './journal.js';
import {carryMenu} from './kh-shared-carry.js';
const ZONE='kharuun',day=()=>Math.floor(Date.now()/86400000);
const actDone=()=>G.flags.kharuun?.act5?.step===4;
const record=()=>greenState(G.flags.kharuun?.green);
const pos=(i,k)=>{const q=GREEN[i][k];return V3(q.x,height(q.x,q.z),q.z);};
const names=['Merchant representative Vela Norr','Civic Custodian Oren Vale'],people=['kharuun-vela','kharuun-oren'];
const termText={cooperative:'The cooperative posts its list and the civic forum keeps a separate review copy. Neither can change the other’s account.',civic:'The forum validates the account under public review, with the cooperative’s independent record preserved.',review:'The two registers remain open for a time-limited joint review. No new regional debt is asserted.'};
for(let i=0;i<2;i++){
 const q=GREEN[i],market=q.id+'-supply',home=q.id+'-home';
 registerContact(people[i],names[i],'Kharuun');
 registerMarket({who:market,world:ZONE,zone:ZONE,place:q.id,name:q.name+' Provisions',mul:i?{medgel:.97,lumen:1.08,filters:.86}:{saltroot:.79,medgel:.94,spice:.86}});
 registerMerchant({id:market,who:market,name:q.name+' Provisions',spec:i?'general':'food',goods:true,place:q.id,zone:ZONE,world:ZONE,spot:pos(i,'market').toArray(),faction:'traders',mul:1,purse:900,buys:['food','material','medical','utility'],stock:i?[['medkit',5],['repair_kit',4],['circuit',5],['weave_fibre',8]]:[['sunfruit',8],['steam_bun',5],['culvert_tea',4],['medkit',3]],services:i?['repair','craft']:['food']});
 registerResidence({id:home,zone:ZONE,name:q.name+' Guesthouse',price:i?1700:1350,blurb:'A furnished stone residence with a private bed and shared stash; no teleport.'});
 CODEX[q.id]={id:q.id,cat:'places',title:q.name,text:q.blurb+' The green precinct operates within the same watershed as Ashwater and the dry settlements.'};
}
export function createGreenCampaign(){
 const handles=[],cast=[],traffic=createGreenTraffic();let disposed=false;
 const near=(i,k)=>G.zone===ZONE&&G.mode==='foot'&&G.player?.alive!==false&&!G.prologueActive&&G.api.playerPos().distanceTo(pos(i,k))<4.25;
 const handle=(i,k,label,fn)=>{const h=G.api.interact({zone:ZONE,footOnly:true,pos:pos(i,k),r:3.05,label,f:()=>{if(near(i,k))fn();}});handles.push(h);};
 const decision=(i,k,action,arg,fn)=>{if(!near(i,k))return false;const f=greenAct(record(),action,arg,G.flags.kharuun?.act5?.step);if(!f)return false;G.flags.kharuun.green=f;fn?.(f);G.api.save();return true;};
 const offer=(i,k,action,arg,t,fn)=>({t,f:()=>decision(i,k,action,arg,fn)});
 const dialog=(name,text,opts=[])=>ui.choose({name,sub:'The Common Step',text,opts:[...opts,{t:'Leave'}]});
 const reply=(i,text,opts=[])=>{const c=i===1?carryMenu('court',()=>!disposed&&near(1,'contact')):{text:'',opts:[]};return dialog(names[i],text+c.text,[...opts,...c.opts]);};
 const rel=(i,n,key)=>nudge(people[i],n,key);
 const outcomes={metered:'The basin retained corrected public metering.',brokered:'The basin now renews a witnessed delivery term.',freed:'The basin adopted local access with a maintenance obligation.'};
 function representative(){
  const f=record(),precedent=outcomes[G.flags.kharuun?.act5?.choice]||'The first basin account is still open.';
  if(!actDone())return reply(0,'The garden and market supply travelers, but any change to the regional account waits for Hadda’s completed water sitting.');
  if(f.step===0)return reply(0,precedent+' Our district sends seed and produce through the same roads that carry spare fittings to the dry settlements. A delivery copy counts the green precinct twice. Please inspect our own record before speaking for anyone.',[offer(0,'contact','start',null,'Open The Common Step',()=>{rel(0,5,'green-inquiry');note('Vela requests a measured examination of the new maintenance receipt.');})]);
  if(f.step===2)return reply(0,'You have both line counts. The duplicate is a posting error, not a reason to take resources from another town. Should the cooperative retain a primary ledger with a public copy, or should both precincts keep matched independent entries?',[
   offer(0,'contact','account','local','Keep the cooperative primary account with a public copy',()=>rel(0,13,'green-account')),
   offer(0,'contact','account','shared','Keep independent matched public entries',()=>{rel(0,7,'green-account');rel(1,10,'green-account');})
  ]);
  if(f.step===5)return reply(0,'Your record keeps the basin settlement intact. '+(f.account==='shared'?'The records are matched but independently held.':'The cooperative holds the primary copy.')+' '+(f.allocation==='essential'?'Essential domestic service comes first during the next maintenance window.':'The repair crews retain a working maintenance lot, with domestic service protected.')+' We need a practical local term, not a second settlement of Kharuun’s water.',[
   ...[['cooperative','Recognize a cooperative supply term'],['civic','Require a civic public review term'],['review','Keep a joint review period before renewal']].map(([v,t])=>offer(0,'contact','term',v,t,()=>{
    if(grant({credits:730,items:[['repair_kit',2]]},'kharuun-green-term').ok){addXp(170,'The Common Step');addStanding('traders',3);}
    rel(0,v==='cooperative'?16:8,'green-term');rel(1,v==='civic'?16:8,'green-term');
    lasting(G.flags,'kharuun-green-maintenance:aureate',GREEN[0].id+'-supply','medgel',v==='cooperative'?.90:.98);
    lasting(G.flags,'kharuun-green-maintenance:highwater',GREEN[1].id+'-supply','filters',v==='civic'?.90:.98);
    note('The Common Step: '+termText[v]);ui.banner('The Common Step complete','The regional account remains intact.','mission-completed');
   }))
  ]);
  if(f.step===6){
   const choices=[offer(0,'contact','adviser',!f.adviser,f.adviser?'Release Vela as your local contact':'Invite Vela as your recurring local contact',()=>rel(0,4,'green-adviser'))];
   if(!f.alcove)choices.push(...[['seats','Keep the shaded public seating alcove'],['supplies','Reserve the alcove for cooperatively posted supplies']].map(([v,t])=>offer(0,'contact','alcove',v,t,()=>{rel(0,4,'green-public-alcove');if(v==='supplies')lasting(G.flags,'green-common-alcove',GREEN[0].id+'-supply','medgel',.95);note('Aureate public alcove: '+t);})));
   const d=day();
   if(!f.service&&(f.day===null||d>f.day))choices.push(offer(0,'contact','serviceStart',d,'Accept the daily Green Delivery Register',()=>note('Compare the dated entry at the Highwater Court maintenance register.')));
   if(f.service==='read')choices.push(offer(0,'contact','serviceClose',d,'File the checked Green Delivery Register',()=>{grant({credits:95});addXp(20,'Green Delivery Register');note('The local registry recorded another dated maintenance entry.');}));
   return reply(0,termText[f.term]+' '+(f.alcove==='supplies'?'The cooperative keeps a posted supply bench in the market. ':f.alcove==='seats'?'The market retains a shaded public seat. ':'')+(f.adviser?'Vela retains your local field notes.':'The local archive remains open.'),choices);
  }
  return reply(0,'The account still needs the marked public records, not a guess.');
 }
 function custodian(){
  const f=record();
  if(f.step===4)return reply(1,'A domestic reserve protects households; a maintenance lot keeps old pumps working in the next dry interval. Neither should consume the whole working stock. Which obligation should be recorded first when a delayed delivery is reallocated?',[
   offer(1,'contact','allocation','essential','Prioritize the household reserve with maintenance protection',()=>{rel(1,15,'green-allocation');rel(0,6,'green-allocation');}),
   offer(1,'contact','allocation','work','Prioritize the repair lot with protected household reserve',()=>{rel(1,9,'green-allocation');rel(0,13,'green-allocation');})
  ]);
  if(f.step===6)return reply(1,termText[f.term]+' '+(f.court==='study'?'The public study bench preserves the maintenance models.':f.court==='garden'?'The public garden remains a place to rest.':'The court can preserve its garden seat or fit a public engineering study bench.'),f.court?[]:[... [['garden','Retain a public garden seat'],['study','Set up a public engineering study bench']].map(([v,t])=>offer(1,'contact','court',v,t,()=>{rel(1,4,'green-public-court');if(v==='study')lasting(G.flags,'green-common-court',GREEN[1].id+'-supply','filters',.96);note('Highwater civic court: '+t);} ))]);
  return reply(1,f.step===6?termText[f.term]:'The civic court maintains an independent posting. Record the delivery receipt before asking it to certify a priority.');
 }
 for(let i=0;i<2;i++){
  const q=GREEN[i],g=makePerson({...LOOKS.rebel,coat:i?0xa49b83:0x668879,coat2:0xe7dabb,trousers:0x665844});g.position.copy(pos(i,'contact')).add(V3(0,0,-1.3));roots.kharuun.add(g);cast.push(g);
  handle(i,'contact','Talk to '+names[i],i?custodian:representative);
  handle(i,'record','Read '+q.name+' maintenance record',()=>{
   const f=record(),text=i?'The court received twelve repair bundles. The wagon manifest and the workshop receipt agree; the next maintenance priority is not yet entered.':'The cooperative records one delivery of twelve bundles. The public posting added a duplicate line; the original delivery did not double.';
   const opts=[];if(actDone()&&f.step===(i?3:1))opts.push(offer(i,'record',i?'read2':'read1',null,'Record the independently witnessed count',()=>note(text)));
   if(i===1&&f.step===6&&f.service==='assigned')opts.push(offer(i,'record','serviceRead',null,'Record the dated delivery observation',()=>note('Highwater Court: today’s count checked; return the copy to Vela.')));
   dialog(q.name+' maintenance record',text,opts);
  });
  handle(i,'market','Browse '+q.name+' Provisions',()=>G.api.shop(q.id+'-supply'));
  handle(i,'home','Visit '+q.name+' Guesthouse',()=>{const pl=G.places.find(p=>p.id===q.id&&p.zone===ZONE);if(pl)visitRegisteredResidence(q.id+'-home',pl,pos(i,'home'));});
  handle(i,'secret','Read '+q.name+' unmarked field record',()=>{
   const f=record(),bit=1<<i,line=i?'A stone sleeve protects a contemporary repair note. The displaced column does not name the first settlers.':'A garden mark records a season when the lower path ran dry. It predates the latest account, but cannot establish rights today.';
   dialog(q.name+' field note',line,actDone()&&!(f.seen&bit)?[offer(i,'secret','find',bit,'Record the separate observation',()=>{if(grant({credits:60},'kharuun-green-find-'+bit).ok)addXp(25,'Verdant field discovery');note(line);})]:[]);
  });
 }
 return {update(dt,cam){traffic.update(dt,cam);for(const g of cast){g.visible=!!cam&&g.position.distanceToSquared(cam)<170**2;if(g.visible)animatePerson(g,{talk:0},dt);}},dispose(){disposed=true;traffic.dispose();for(const h of handles)h.remove();for(const g of cast){if(g.userData.cloth)g.userData.j?.hips?.children[0]?.geometry?.dispose();g.removeFromParent();}},objective(){const e=actDone()?greenObjective(record()):null;return e?{title:e[2],text:e[3]}:null;},marker(){const e=actDone()?greenObjective(record()):null;return e?{pos:pos(e[0],e[1]),label:e[2]}:null;}};
}
