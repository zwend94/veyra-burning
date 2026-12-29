import {createFold} from './chandra-fold.js';
import {G,V3} from './core.js';
import {zoneRoot} from './world.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {registerMerchant} from './merchants.js';
import {registerMarket,lasting} from './economy.js';
import {grant,spend} from './commerce.js';
import {addXp,stand} from './rpg.js';
import {note} from './journal.js';
import {storeItem,takeStored,openResidenceAmenities} from './safehouse.js';
import {ui} from './ui.js';
import {narrativeOffers,narrativeAdvance,narrativeObjective,narrativeCues,narrativeAftermath} from './chandra-narrative.js';
import {state,advance,STEPS,SITES,ZONE,CAPITAL,height} from './chandra-data.js';

const stock=(id,name,spec,stock,site,services=[],goods=false)=>registerMerchant({id,who:id,name,spec,stock,goods,place:CAPITAL,zone:ZONE,world:ZONE,spot:[...SITES[site].slice(0,1),0,SITES[site][1]],faction:'traders',mul:1,purse:900,buys:['utility','material','medical','food'],services});
registerMarket({who:'chandra-ceramics',world:ZONE,zone:ZONE,place:CAPITAL,name:'Ceramic Exchange',mul:{lumen:1.25,medgel:.83,saltroot:.92}});
registerMarket({who:'chandra-lakecrest-market',world:ZONE,zone:ZONE,place:'chandra-lakecrest',name:'Lakecrest Public Market',mul:{saltroot:.82,medgel:1.05,silk:1.12}});
stock('chandra-ceramics','Ceramic Exchange','general',[['medkit',4],['repair_kit',5],['boost_charge',4],['circuit',8],['weave_fibre',7]],'market',['repair','craft'],true);
stock('chandra-garden-store','Garden Museum Shop','food',[['sunfruit',6],['bitterleaf',4],['quiet_salts',3],['steam_bun',5]],'garden',['food']);
registerMerchant({id:'chandra-lakecrest-market',who:'lakecrest-market',name:'Lakecrest Public Market',spec:'food',goods:true,stock:[['sunfruit',9],['steam_bun',6],['medkit',3],['repair_kit',2]],place:'chandra-lakecrest',zone:ZONE,world:ZONE,spot:[372,0,-199],faction:'traders',mul:1,purse:750,buys:['utility','food','medical'],services:['food']});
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
  lakecrestMarket:['Market steward','Lakecrest public market',0x7b927c],
};
const DIALOG=[
 ['Mara folds one emergency delivery slip into two identical receipts. “I grew up in the old low-water wards. When a pump failed, we knew who got the invoice and who got wet. Now this flood-control lot has been paid twice. The Assembly cannot afford to mistake its own signature for proof. Will you follow the receipt?”',[['Take the public commission','accept']]],
 ['“My office approved the second payment,” Senn admits. “If I conceal that, I keep my desk and lose my purpose. Identical lot, different intermediaries. Neither receipt proves a crime by itself.”',[['Record the two receipts','inspect']]],
 ['Ione lays the signed account beside an ordinary register of declared interests. “The signatures are genuine. The intermediary has a family interest that was not declared. Keep the finding narrow. A family tie is not itself a conviction.”',[['Certify the copy','verify']]],
 ['“I had students who could prove a claim and no room in which to be heard,” Neris says. “Publish now and the evidence stays visible, though the parties may harden. Offer mediation and we may recover funds sooner, but the delay must be accountable.”',[['Publish the record','publish'],['Offer a mediated hearing','mediate']]],
 ['Pel opens a letter from the lake households. “I represent the people who receive the water, not the company that sold the pump. Do not let their children pay the price for a vendor’s decision. We want a remedy the other worlds could apply on their own terms.”',[['Record the delegation’s terms','listen']]],
 ['Essa points to the reservoir’s low-water mark. “These are seasonal readings, not campaign slogans. If the disputed purchase is suspended, the emergency allocation is still due. Our reserve is real and limited. Keep the two accounts separate.”',[['Compare the watershed account','compare']]],
 ['“We cannot vote water into a reservoir,” Mara says. “An independent review establishes oversight but transfers authority to a new office. A sunset clause preserves emergency powers only until a named date. We need your recommendation, and a record of its cost.”',[['Recommend independent review','review'],['Recommend a sunset clause','sunset']]],
 ['Ren taps the vacant chair beside the witness register. “I opposed part of your recommendation. I will sign that you made it honestly. If a clerk can erase my objection today, someone else can erase your vote tomorrow.”',[['Witness the proposed reform','witness']]],
 ['Mara leaves the competing proposal on the table. “The Assembly can adopt your recommendation without pretending the opposition never spoke. The households will judge us by the next delivery, not the applause. Shall we ratify the recorded terms?”',[['Ratify the recommendation','ratify']]],
];
const leave={t:'Leave'};
const LOCAL_CAST={
  academy:['School of the Listening Margin','Public teaching hall'],
  academyArchive:['Listening Margin archive','Public transcriptions'],
  academyGarden:['Listening Margin garden','Witness notices'],
  culture:['Lakecrest cultural hall','Loan exhibition'],
};
const point=site=>{const [x,z]=SITES[site];return V3(x,height(x,z),z);};
const owned=()=>state(G.flags).residence===true;

// Existing publish/mediation and review/sunset outcomes modestly alter
// posted local terms through the shared economy, not new campaign state.
export function applyChandraMarketTerms(flags,f){
 if(f.step!==9||!['publish','mediate'].includes(f.response)||!['review','sunset'].includes(f.reform))return;
 lasting(flags,'chandra-public-record','chandra-ceramics','lumen',f.response==='publish'?.92:.97);
 lasting(flags,'chandra-public-reform','chandra-lakecrest-market','medgel',f.reform==='review'?.97:.92);
}
export function createChandraCampaign(hooks={}){
  const root=zoneRoot(ZONE), cast=[], handles=[],fold=createFold(root);applyChandraMarketTerms(G.flags,state(G.flags));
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
    if([1,5,8].includes(r.step))G.api.metricMission?.('start','chandra-main-'+({1:1,5:2,8:3}[r.step]));
    if([4,7,9].includes(r.step))G.api.metricMission?.('complete','chandra-main-'+({4:1,7:2,9:3}[r.step]));
    if(r.credits)grant({credits:r.credits},'chandra-act-'+r.step);
    if(r.xp)addXp(r.xp,'Chandra public commission');
    if(r.step===1)hooks.claimCarriage?.();
    if(r.step===9){stand('traders',3);note('The Votive assembly recorded the local reform and the public objection.');applyChandraMarketTerms(G.flags,state(G.flags));}
    G.api.save();ui.toast(r.step===9?'The reform is on record.':'Your evidence is entered in the docket.','good');
  }
  let disposed=false;
  function residence(){
    const session=G.flags, atResidence=()=>!disposed&&G.flags===session&&near(point('residence'));
    const mayUse=()=>atResidence()&&owned();
    if(!owned())return ui.choose({name:CAST.residence[0],sub:CAST.residence[1],text:'A small apartment beside the common garden. One address, no political obligation. Price: 900 credits.',opts:[{t:'Buy apartment (900)',f:()=>{
      if(!atResidence()||owned())return;
      if(!spend(900))return ui.toast('Not enough credits.','bad');
      state(G.flags).residence=true;G.api.save();ui.toast('Apartment acquired.','good');
    }},leave]});
    const opts=[{t:'Rest and save',f:()=>{if(mayUse()){G.api.heal(999);G.api.save();ui.toast('Rested at your Votive address.','good');}}},
      {t:'Store one medkit',f:()=>{if(mayUse()&&storeItem('medkit',1)){G.api.save();ui.toast('Medkit stored in your shared locker.','good');}}},
      {t:'Retrieve one medkit',f:()=>{if(mayUse()&&takeStored('medkit',1)){G.api.save();ui.toast('Medkit retrieved.','good');}}},
      {t:'Open shared locker and wardrobe',f:()=>{
        // ui.choose closes its conversation after the option callback returns.
        // Revalidate after that close rather than opening underneath the modal.
        if(mayUse())queueMicrotask(()=>{if(mayUse())openResidenceAmenities({id:'votive-apartment',name:'Votive apartment',pl:{zone:ZONE,name:'Votive Capital'}});});
      }},leave];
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
    if(site==='lakecrestMarket'){text='The passenger market maintains a public price board so visitors buy under the same terms as residents. The shore commission and the market account remain separate.';opts.unshift({t:'Browse provisions',f:()=>{if(near(point(site)))G.api.shop('chandra-lakecrest-market');}});}
    if(site==='market'){
      text='Rill sets a ceramic sample beside the repair and medical stock. Household goods remain separate from requisitions; public terms apply to travelers as well as residents.';
      if(f.step===9)text+=' '+(f.response==='publish'?'With the public record released, the Exchange posted its corrected lumen terms.':'The mediated terms are now recorded on the Exchange ledger.');
      opts.unshift({t:'Browse wares',f:()=>{if(near(point(site)))G.api.shop('chandra-ceramics');}});
    }
    if(site==='garden')opts.unshift({t:'Museum shop',f:()=>{if(near(point(site)))G.api.shop('chandra-garden-store');}});
    if(site==='university'&&f.step>=4){
      opts.unshift({t:f.adviser?'Release civic adviser':'Invite Neris as civic adviser',f:()=>{
        if(!near(point(site)))return;f.adviser=!f.adviser;G.api.save();ui.toast(f.adviser?'Neris will annotate your civic dossier.':'Neris returns to the college.','info');
      }});
      if(f.adviser){text+=' Your adviser’s assessment: '+(f.response==='publish'?'Publication protects the original evidence. Keep the disputed account separate from the allocation.':'Mediation needs a public deadline so the record cannot disappear.');}
    }
    augment(site,opts);text+=narrativeAftermath(f,site);
    ui.choose({name:speaker[0],sub:speaker[1],text,opts});
  }
  function augment(site,opts){
    const f=state(G.flags);
    const offers=narrativeOffers(f,site,SITES);
    for(const o of offers)opts.unshift({t:o.title,note:o.line,f:()=>{
      if(!near(point(site)))return;
      const r=narrativeAdvance(state(G.flags),site,SITES,o.id,o.at,o.action);
      if(!r)return;
      if(r.done){
        grant({credits:r.reward},'chandra-immersion-'+o.id);
        addXp(r.xp,r.title);note(r.line);
      }
      G.api.save();ui.toast(r.done?r.title+' — complete':r.title+' — objective updated','good');
    }});
    const cinema=G.api.cinematic;
    if(!cinema?.register||!cinema?.play||!cinema?.seen||G.prologueActive||G.heat>0)return;
    const cue=narrativeCues(f,site).find(q=>!cinema.seen(q.id));
    if(cue)opts.unshift({t:'View story scene: '+cue.title,note:'Optional cinematic',f:()=>queueMicrotask(()=>{
      if(!near(point(site))||G.prologueActive||G.heat>0||cinema.seen(cue.id)||!narrativeCues(state(G.flags),site).some(q=>q.id===cue.id))return;
      const me=G.api.playerPos(),p=point(site);
      cue.beats[0].camera={from:[me.x+5,me.y+3,me.z+5],to:[me.x+3,me.y+3.5,me.z+7],look:[p.x,p.y+1.2,p.z],seconds:3.5,fov:50};
      cinema.register(cue);cinema.play(cue.id);
    })});
  }
  for(const [site,[name,sub]] of Object.entries(LOCAL_CAST)){
    if(!SITES[site])continue;
    interact(site,'Visit '+name,()=>{
      const f=state(G.flags),opts=[leave],offers=narrativeOffers(f,site,SITES);
      augment(site,opts);
      ui.choose({name,sub,text:(offers[0]?.line||'The public record remains open to visitors.')+narrativeAftermath(f,site),opts});
    });
  }
  for(const [site,[name,role,coat]] of Object.entries(CAST)){
    const pos=point(site),group=makePerson({...LOOKS.rebel,coat,coat2:0xd2c7ac,trousers:0x444746,height:1.72});
    group.position.copy(pos);group.rotation.y=Math.PI;root.add(group);cast.push(group);
    interact(site,site==='residence'?'Visit Votive residence':('Talk to '+name),()=>talk(site));
  }
  interact('forum','Read the forum minutes',()=>{
    const f=state(G.flags);
    const account=f.step<9?'The first open session is being prepared. Any resident can submit an objection without forfeiting the right to inspect the record.':f.reform==='review'?'The independent review office will publish its first report; local market terms are posted. A recorded objection asks who appoints the reviewers; the answer and the dissent both remain public.':'The temporary authority expires on a published date. A recorded objection asks whether emergency services can continue after that date; the answer and dissent both remain public.';
    ui.choose({name:'Public civic forum',sub:'Reserved minutes',text:account,opts:[leave]});
  });
  // The existing replayable civic service rotates three actual local duties
  // and retains its existing reward ledger, serial and completion stage.
  const SERVICES=[
    {site:'shore',task:'Survey Commonwater Shore.',need:'The shoreline sample'},
    {site:'fieldCommons',task:'Record the Orchard Field Commons sample.',need:'The Orchard field sample'},
    {site:'lakecrestMarket',task:'Check the Lakecrest public provisions record.',need:'The passenger provisions record'}
  ],serviceDuty=f=>SERVICES.find(q=>q.site===f.serviceSite)||SERVICES[0];
  const sampled=(f,site)=>{if(f.service!=='assigned'||serviceDuty(f).site!==site)return false;f.service='sampled';note(serviceDuty(f).need+' entered into the public service docket.');G.api.save();ui.toast('Record filed. Return to the witness desk.','good');return true;};
  interact('shore','Log Commonwater shoreline sample',()=>{
    const f=state(G.flags);
    if(!f.shoreSurvey){f.shoreSurvey=true;if(f.service==='assigned'&&serviceDuty(f).site==='shore')f.service='sampled';grant({credits:110,items:[['botanicals',1]]},'chandra-shore');addXp(30,'Commonwater survey');G.api.save();ui.toast('Shore survey entered in the public record.','good');}
    else if(!sampled(f,'shore'))ui.toast('Commonwater is already catalogued.','info');
  });
  for(const [site,label,explanation] of [['fieldCommons','Record the public field sample','The sample bed belongs to the public study annex. Record the growth observation without claiming a cause.'],['lakecrestMarket','Check the public passenger provisions record','The passenger service record lists public goods separately from the delegated requisition. Record the published account.']]){
    interact(site,label,()=>{const f=state(G.flags);if(f.service!=='assigned'||serviceDuty(f).site!==site)return ui.toast('No active public service duty at this record.','info');
      ui.choose({name:'Public service record',sub:label,text:explanation,opts:[{t:'Enter the observation',f:()=>{if(near(point(site)))sampled(state(G.flags),site);}},leave]});});
  }
  // A repeatable two-location commission, persisted through reload; never a free-credit button.
  interact('service','File a public service note',()=>{
    const f=state(G.flags);
    if(f.step<9)return ui.toast('Finish the public hearing first.','info');
    if(f.service==='assigned')return ui.toast('The witness desk needs '+serviceDuty(f).need.toLowerCase()+'.','info');
    if(f.service!=='sampled'){const serial=Number.isSafeInteger(f.services)&&f.services>=0?f.services:0;f.serviceSite=SERVICES[serial%SERVICES.length].site;f.service='assigned';G.api.save();return ui.toast(serviceDuty(f).task+' Then return here.','info');}
    f.service=null;delete f.serviceSite;
    const serial=(Number.isSafeInteger(f.services)&&f.services>=0?f.services:0)+1;f.services=serial;f.civic=Math.min(100,f.civic+2);
    grant({credits:90},'chandra-service-'+serial);addXp(10,'Civic service');G.api.save();ui.toast('Public service commission paid.','good');
  });
  function optionalMarker(f){const q=narrativeObjective(f,SITES);return q?{pos:point(q.site),label:q.title}:null;}
  return {
    update(dt){const me=G.api.playerPos?.();for(const g of cast){g.visible=!!me&&g.position.distanceToSquared(me)<165**2;if(g.visible)animatePerson(g,{talk:0},dt);}fold.update(dt);},
    objective(){const f=state(G.flags),e=STEPS[f.step];return e?{title:e[0],text:e[1]}:f.service?{title:'Public Service',text:f.service==='assigned'?serviceDuty(f).task:'Return to the public witness table.'}:['lakecrest','orchard','return'].includes(f.liaison)?{title:'Liaison Copies',text:f.liaison==='return'?'Return to Liaison Court.':'Deliver the copy to '+(f.liaison==='lakecrest'?'Lakecrest.':'Orchard Rise.')}:narrativeObjective(f,SITES)||fold.objective();},
    marker(){const f=state(G.flags),e=STEPS[f.step];return e?{pos:point(e[2]),label:e[1]}:f.service?{pos:point(f.service==='assigned'?serviceDuty(f).site:'service'),label:'Public service'}:['lakecrest','orchard','return'].includes(f.liaison)?{pos:point(f.liaison==='return'?'embassy':f.liaison),label:'Liaison Copies'}:optionalMarker(f)||fold.marker();},
    dispose(){disposed=true;fold.dispose();for(const h of handles)h.remove();for(const g of cast)g.removeFromParent();}
  };
}
