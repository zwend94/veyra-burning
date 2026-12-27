import {G,V3} from './core.js';
import {zoneRoot} from './world.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {registerMerchant} from './merchants.js';
import {grant,spend} from './commerce.js';
import {addXp,stand} from './rpg.js';
import {note} from './journal.js';
import {storeItem,takeStored} from './safehouse.js';
import {ui} from './ui.js';
import {state,advance,STEPS,SITES,ZONE,CAPITAL,height} from './chandra-data.js';

const stock=(id,name,spec,stock,site,services=[])=>registerMerchant({id,who:id,name,spec,stock,place:CAPITAL,zone:ZONE,world:ZONE,spot:[...SITES[site].slice(0,1),0,SITES[site][1]],faction:'traders',mul:1,purse:900,buys:['utility','material','medical','food'],services});
stock('chandra-ceramics','Ceramic Exchange','general',[['medkit',4],['repair_kit',5],['boost_charge',4],['circuit',8],['weave_fibre',7]],'market',['repair','craft']);
stock('chandra-garden-store','Garden Museum Shop','food',[['sunfruit',6],['bitterleaf',4],['quiet_salts',3],['steam_bun',5]],'garden',['food']);
const CAST={
  assembly:['Clerk Mara Vei','Assembly clerk',0x56797f],
  ministry:['Auditor Senn Rake','Independent accounts office',0x83866c],
  archive:['Ione Kelt','Records keeper',0x546b86],
  university:['Professor Neris Aven','Civic College adviser',0x927f55],
  embassy:['Envoy Pel Orrun','Visiting representative',0x667e78],
  garden:['Keeper Essa Fenn','Watershed curator',0x69844a],
  civic:['Witness Ren Sova','Public docket',0x7e6254],
  market:['Rill Venn','Ceramic Exchange',0x577d78],
  residence:['Caretaker Tovan Erre','Votive Residences',0x6d8170],
  lakecrest:['Delegate Sallin Tor','Lakecrest public hall',0x5d8586],
  orchard:['Researcher Yven Mell','Orchard Rise college annex',0xa58d60],
};
const DIALOG=[
 ['A flood-control contract paid twice for one delivery. The money is public. The signature is private. Will you follow the receipt?',[['Take the public commission','accept']]],
 ['Here are both disbursements. Identical lot, different intermediaries. No charge is proved yet.',[['Record the two receipts','inspect']]],
 ['The signatures are ordinary, not forged. The conflict is an undisclosed family interest. The record belongs to the public.',[['Certify the copy','verify']]],
 ['Publication protects the record but may harden the parties. A mediated hearing gets an answer first, at the risk of delay.',[['Publish the record','publish'],['Offer a mediated hearing','mediate']]],
 ['Our water allocation depends on this contract. Do not punish the households for a vendor’s decision.',[['Record the delegation’s terms','listen']]],
 ['The watershed log separates the emergency allocation from the disputed purchase. The reserve is real, not infinite.',[['Compare the watershed account','compare']]],
 ['An independent review gives an outside body continuing authority. A sunset clause returns emergency authority on a fixed date. Both cost somebody something.',[['Recommend independent review','review'],['Recommend a sunset clause','sunset']]],
 ['The public witness register is open. Your recommendation and objection will appear on the same page.',[['Witness the proposed reform','witness']]],
 ['The assembly can adopt a public review or a limited term. The delegation will judge us by deliveries, not applause.',[['Ratify the recommendation','ratify']]],
];
const leave={t:'Leave'};
const point=site=>{const [x,z]=SITES[site];return V3(x,height(x,z),z);};
const owned=()=>state(G.flags).residence===true;

export function createChandraCampaign(hooks={}){
  const root=zoneRoot(ZONE), cast=[], handles=[];
  const near=(pos)=>G.zone===ZONE&&G.mode==='foot'&&G.player?.alive!==false&&G.api.playerPos().distanceTo(pos)<4.2;
  const interact=(site,label,fn)=>{
    const pos=point(site);
    const h=G.api.interact({zone:ZONE,footOnly:true,pos,r:3.5,label,f:()=>{if(near(pos))fn();}});
    handles.push(h);return h;
  };
  function commit(site,action){
    if(!near(point(site)))return;
    const r=advance(G.flags,site,action);
    if(!r)return;
    if(r.credits)grant({credits:r.credits},'chandra-act-'+r.step);
    if(r.xp)addXp(r.xp,'Chandra public commission');
    if(r.step===1)hooks.claimCarriage?.();
    if(r.step===9){stand('traders',3);note('The Votive assembly recorded the local reform and the public objection.');}
    G.api.save();ui.toast(r.step===9?'The reform is on record.':'Your evidence is entered in the docket.','good');
  }
  function residence(){
    if(!owned())return ui.choose({name:CAST.residence[0],sub:CAST.residence[1],text:'A small apartment beside the common garden. One address, no political obligation. Price: 900 credits.',opts:[{t:'Buy apartment (900)',f:()=>{
      if(!near(point('residence'))||owned())return;
      if(!spend(900))return ui.toast('Not enough credits.','bad');
      state(G.flags).residence=true;G.api.save();ui.toast('Apartment acquired.','good');
    }},leave]});
    const opts=[{t:'Rest and save',f:()=>{if(near(point('residence'))){G.api.heal(999);G.api.save();ui.toast('Rested at your Votive address.','good');}}},
      {t:'Store one medkit',f:()=>{if(near(point('residence'))&&storeItem('medkit',1)){G.api.save();ui.toast('Medkit stored in your shared locker.','good');}}},
      {t:'Retrieve one medkit',f:()=>{if(near(point('residence'))&&takeStored('medkit',1)){G.api.save();ui.toast('Medkit retrieved.','good');}}},leave];
    ui.choose({name:'Your Votive apartment',sub:'Owned residence',text:'A bed and a locker, on your own terms.',opts});
  }
  function talk(site){
    if(site==='residence')return residence();
    const f=state(G.flags), entry=STEPS[f.step], speaker=CAST[site],opts=[leave];
    let text='The public docket is open during the hearing.';
    if(entry?.[2]===site){const [line,choices]=DIALOG[f.step];text=line;opts.unshift(...choices.map(([t,a])=>({t,f:()=>commit(site,a)})));}
    else if(f.step===9){
      text=f.response==='publish'?'The vendor appealed the public record, and we have retained both copies.':'The negotiated account is now signed by every party; the delayed copy has been published.';
      text+=' '+(f.reform==='review'?'The independent review office has accepted the ledger. Its first report will be public.':'The emergency authority now has an expiration date. The calendar is public.');
      if(!f.accountability&&((site==='archive'&&f.reform==='review')||(site==='ministry'&&f.reform==='sunset'))){
        const a=f.reform;
        opts.unshift({t:a==='review'?'Witness the independent review docket':'Enter the sunset deadline',f:()=>{
          if(!near(point(site))||f.accountability||f.reform!==a)return;
          f.accountability=a;grant({credits:170},'chandra-accountability');addXp(35,'Accountability docket');
          note(a==='review'?'An independent reviewer countersigned the public docket.':'The ministry calendar now lists the statutory expiration.');G.api.save();ui.toast('Accountability record filed.','good');
        }});
      }
    }
    if(f.step===9&&site==='embassy'){
      if(!f.liaison)opts.unshift({t:'Carry two diplomatic copies',f:()=>{if(near(point(site))&&!f.liaison){f.liaison='lakecrest';G.api.save();ui.toast('Deliver the reform copy to Lakecrest.','info');}}});
      if(f.liaison==='return')opts.unshift({t:'Submit the two acknowledged copies',f:()=>{if(near(point(site))&&f.liaison==='return'){f.liaison='done';grant({credits:380},'chandra-liaison');addXp(60,'Liaison copies');f.civic=Math.min(100,f.civic+6);G.api.save();ui.toast('Both records acknowledged.','good');}}});
    }
    if(site==='lakecrest'||site==='orchard'){
      text=site==='lakecrest'?'The residents maintain their own common garden. A right to inspect the record is a useful thing.':'The annex accepts copies of the watershed report for independent students to compare.';
      if(f.liaison===site)opts.unshift({t:'Hand over the public reform copy',f:()=>{if(near(point(site))&&f.liaison===site){f.liaison=site==='lakecrest'?'orchard':'return';G.api.save();ui.toast('Delivery acknowledged.','good');}}});
    }
    if(site==='market')opts.unshift({t:'Browse wares',f:()=>{if(near(point(site)))G.api.shop('chandra-ceramics');}});
    if(site==='garden')opts.unshift({t:'Museum shop',f:()=>{if(near(point(site)))G.api.shop('chandra-garden-store');}});
    if(site==='university'&&f.step>=4){
      opts.unshift({t:f.adviser?'Release civic adviser':'Invite Neris as civic adviser',f:()=>{
        if(!near(point(site)))return;f.adviser=!f.adviser;G.api.save();ui.toast(f.adviser?'Neris will annotate your civic dossier.':'Neris returns to the college.','info');
      }});
      if(f.adviser){text+=' Your adviser’s assessment: '+(f.response==='publish'?'Publication protects the original evidence. Keep the disputed account separate from the allocation.':'Mediation needs a public deadline so the record cannot disappear.');}
    }
    ui.choose({name:speaker[0],sub:speaker[1],text,opts});
  }
  for(const [site,[name,role,coat]] of Object.entries(CAST)){
    const pos=point(site),group=makePerson({...LOOKS.rebel,coat,coat2:0xd2c7ac,trousers:0x444746,height:1.72});
    group.position.copy(pos);group.rotation.y=Math.PI;root.add(group);cast.push(group);
    interact(site,site==='residence'?'Visit Votive residence':('Talk to '+name),()=>talk(site));
  }
  interact('shore','Log Commonwater shoreline sample',()=>{
    const f=state(G.flags);
    if(!f.shoreSurvey){f.shoreSurvey=true;if(f.service==='assigned')f.service='sampled';grant({credits:110,items:[['botanicals',1]]},'chandra-shore');addXp(30,'Commonwater survey');G.api.save();ui.toast('Shore survey entered in the public record.','good');}
    else if(f.service==='assigned'){f.service='sampled';G.api.save();ui.toast('New shoreline sample collected. Return to the witness desk.','good');}
    else ui.toast('Commonwater is already catalogued.','info');
  });
  // A repeatable two-location commission, persisted through reload; never a free-credit button.
  interact('service','File a public service note',()=>{
    const f=state(G.flags);
    if(f.step<9)return ui.toast('Finish the public hearing first.','info');
    if(f.service==='assigned')return ui.toast('The witness desk needs the Commonwater sample.','info');
    if(f.service!=='sampled'){f.service='assigned';G.api.save();return ui.toast('Survey Commonwater Shore, then return here.','info');}
    f.service=null;
    const serial=(Number.isSafeInteger(f.services)&&f.services>=0?f.services:0)+1;f.services=serial;f.civic=Math.min(100,f.civic+2);
    grant({credits:90},'chandra-service-'+serial);addXp(10,'Civic service');G.api.save();ui.toast('Public service commission paid.','good');
  });
  return {
    update(dt){for(const g of cast)animatePerson(g,{talk:0},dt);},
    objective(){const f=state(G.flags),e=STEPS[f.step];return e?{title:e[0],text:e[1]}:f.service?{title:'Public Service',text:f.service==='assigned'?'Survey Commonwater Shore.':'Return to the public witness table.'}:['lakecrest','orchard','return'].includes(f.liaison)?{title:'Liaison Copies',text:f.liaison==='return'?'Return to Liaison Court.':'Deliver the copy to '+(f.liaison==='lakecrest'?'Lakecrest.':'Orchard Rise.')}:null;},
    marker(){const f=state(G.flags),e=STEPS[f.step];return e?{pos:point(e[2]),label:e[1]}:f.service?{pos:point(f.service==='assigned'?'shore':'service'),label:'Public service'}:['lakecrest','orchard','return'].includes(f.liaison)?{pos:point(f.liaison==='return'?'embassy':f.liaison),label:'Liaison Copies'}:null;},
    dispose(){for(const h of handles)h.remove();for(const g of cast)g.removeFromParent();}
  };
}
