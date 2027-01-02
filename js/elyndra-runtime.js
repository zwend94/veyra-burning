// Everything on Elyndra that exists only while its surface is mounted. Chart,
// places and save-facing records stay in elyndra.js and its catalogues.
import {G,V3} from './core.js';
import {skyHour} from './planet-sky.js';
import {roomLight} from './sky-light.js';
import {addProvider,setFloor,lineClear,solid} from './world.js';
import {acquireRegional} from './asset-library.js';
import {ELYNDRA_SURFACE_VARIANTS} from './regional-asset-variants.js';
import {placeAssets} from './asset-places.js';
import {mountTransport} from './transport-runtime.js';
import {props,COASTAL_PROPS,CINDER_PROPS,CONSERVATION_PROPS,PAD_PROPS} from './elyndra-asset-catalog.js';
import {ELYNDRA_CRAFT} from './craft-places.js';
import {ARCHIPELAGO_PROPS,HARBOUR_PROPS} from './elyndra-scene-data.js';
import {HARBOUR,HARBOUR_SPOTS,ROOMS} from './elyndra-harbour-data.js';
import {createHarbour} from './elyndra-harbour.js';
import {OWNER,HOME} from './elyndra-catalog.js';
import {createArchipelagoActivity} from './elyndra-archipelago-activity.js';
import {createCinderPractice} from './elyndra-cinder-practice.js';
import {createCoastalShift} from './elyndra-shift.js';
import {createElyndraCompact} from './elyndra-compact.js';
import {createElyndraAirTraffic} from './elyndra-air-traffic.js';
import {EDGE as ELYNDRA_EDGE,ELYNDRA,REGIONS,CAMPAIGN,CHARTER_FIELD,CHARTER_START,CHARTER_RECOMMENDATIONS,cleanElyndra,groundHeight,spawnPoint,npcPoint,researchPoint,region,progress,dailySurvey,dailySurveyDue,rank,consultationStage,startConsultation,consultationWitness,concludeConsultation} from './elyndra-data.js';
import {sidePoint,studyFor,readStudy,studied,submitted,submitStudy,charterAftermath} from './elyndra-studies.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {grant,spend} from './commerce.js';
import {note,bump} from './journal.js';
import {addXp} from './rpg.js';
import {ui} from './ui.js';
import {makeOwnedGround} from './ground.js';
import {claimGround,groundRecord} from './vehicle-state.js';
import {removeVehicle,placePlayer,P} from './player.js';
import {storeItem,takeStored} from './safehouse.js';
import {linkNodes,populate} from './crowd.js';
import {REEF_VILLAGE} from './elyndra-reef-village-data.js';
// Rooms whose roofs keep the sun out: the harbour, Crownwater's reading hall and four open work rooms, the reef village.
const ROOFED=[...Object.values(ROOMS).map(r=>({x:r.x,z:r.z,w:r.w,d:r.d,top:HARBOUR.y+r.h})),{x:0,z:-57,w:42,d:27,top:16,k:.8},
 ...[[59,125,20,16,8],[63,149,26,17,8.5],[116,134,30,20,10.5],[131,160,24,16,7.5]].map(([x,z,w,d,h])=>({x,z,w,d,top:8+h,k:.8})),
 ...[[347,226,20,18,4.1],[381,220,18,17,4.5],[372,241,18,13,3.55]].map(([x,z,w,d,h])=>({x,z,w,d,top:REEF_VILLAGE.y+h,k:.8}))];

let cachedFlags,record;
function flags(){if(cachedFlags!==G.flags||!record||G.flags.elyndra!==record){cachedFlags=G.flags;record=G.flags.elyndra=cleanElyndra(G.flags.elyndra);}return record;}
function removePerson(g){if(g.userData.cloth)g.userData.j?.hips?.children[0]?.geometry?.dispose();g.removeFromParent();}
// Select the nearest local prop rather than the first region in registration
// order. One lease maximum, 100m activation / 150m release and small hysteresis.
export function createElyndraDressing(parent,scene,acquire=acquireRegional(ELYNDRA_SURFACE_VARIANTS)){
 let key=null,lease=null,epoch=0,dead=false;
 const distance=(cam,p)=>Math.hypot(cam.x-p[0],cam.y-p[1],cam.z-p[2]);
 function release(){epoch++;if(key!=null&&props[key].fallback){const f=scene.fallbacks.get(props[key].fallback);if(f)f.visible=true;}key=null;if(lease){lease.scene.removeFromParent();lease.release();lease=null;}}
 function update(cam){
  if(dead||!cam)return;let nearest=null,dist=100;
  props.forEach((s,i)=>{const d=distance(cam,s.p);if(d<dist){nearest=i;dist=d;}});
  const current=key==null?Infinity:distance(cam,props[key].p);
  if(current<150&&(nearest==null||nearest===key||current<=dist+12))return;
  if(nearest===key)return;
  release();if(nearest==null)return;
  key=nearest;const ticket=epoch,spec=props[key];
  Promise.resolve().then(()=>acquire(spec.id)).then(l=>{if(!l)return;if(dead||ticket!==epoch){l.release();return;}lease=l;l.scene.position.set(...spec.p);parent.add(l.scene);if(spec.fallback){const f=scene.fallbacks.get(spec.fallback);if(f)f.visible=false;}}).catch(()=>{});
 }
 return {update,dispose(){dead=true;release();}};
}

export function mount({scope,root,acquire,parts}){
let scene=null,cast=[],handles=[],rover=null,companion=null,compact=null,coastalShift=null,cinderPractice=null,archipelagoActivity=null,harbour=null;
const save=()=>G.api.save(), today=()=>Math.floor(Date.now()/86400000), near=(p,r=4)=>G.mode==='foot'&&G.zone===ELYNDRA&&G.player?.alive&&G.player.pos.distanceTo(V3(...p))<r;
const leave={t:'Leave'};
function payStep(r){if(!progress(flags(),r.id))return false;grant({credits:90},'elyndra-step-'+r.act);addXp(45,'Elyndra charter');note(`${r.name}: ${CHARTER_FIELD[r.id]?.journal||CHARTER_START.journal}`);save();return true;}
function finalChoice(choice){const f=flags();if(!progress(f,'crownwater',choice))return;G.api.metricMission?.('complete','elyndra-main');grant({credits:850,items:[['repair_kit',2]]},'elyndra-charter-complete');addXp(300,'Elyndra charter');bump('jobs');note(`Open Measure recommendation: ${choice}. ${CHARTER_RECOMMENDATIONS[choice].journal} The stone's authors remain unknown.`);save();ui.banner('Charter filed',`+850 credits · ${rank(f)}`,'mission-completed');}
const dialogue=(name,text,opts)=>ui.choose({name,sub:'Open Measure',text,opts:[...opts,leave]});
// The player may compare two public proceedings they personally completed.
// Neither society receives the other's records or a claim on its archives.
const reachPrecedents = Object.freeze({
 local: 'At the Reach, the field keepers retained the record and the right to refuse another survey.',
 shared: 'At the Reach, both settlements received the same redacted account on a revocable loan.',
 meter: 'At the Reach, the licensed office received an anonymous comparison; the original stayed local.',
});
function reachPrecedent(f) {
 const k=G.flags.kharuun;
 return f.step>=6&&k?.step===5&&['cut','rigged'].includes(k.choice)&&k.act2?.step===6&&['deal','fight'].includes(k.act2.choice)&&k.act3?.step===6&&k.act3.evidence===7&&Object.hasOwn(reachPrecedents,k.act3.choice)?reachPrecedents[k.act3.choice]:null;
}
function precedentOption(r,f){
 if(r.act!==0||!reachPrecedent(f))return [];
 return [{t:'Compare the Forgotten Reach hearing',f:()=>{
  const current=flags(), precedent=reachPrecedent(current);
  if(!near(npcPoint(r))||!precedent)return;
  dialogue(r.person,precedent+' Sere lays down her blank recommendation sheet. “A loan is not consent to every future use. Nor is a local refusal evidence against an observation. We can learn from their terms without importing their decision.”',
   [{t:'Return to the charter',f:()=>talk(r)}]);
 }}];
}
// Charter choices belong to the displayed save, physical witness and stage.
// An old open dialogue must never advance a replacement save or departed player.
function charterAt(point,f){
 const mounted=scene,session=G.flags,step=f.step;
 return ()=>!!mounted&&scene===mounted&&G.flags===session&&flags()===f&&f.step===step&&near(point)&&!G.prologueActive;
}
function reviewTerms(r,valid){
 if(!valid())return;
 dialogue(r.person,Object.values(CHARTER_RECOMMENDATIONS).map(d=>d.label+': '+d.terms),[{t:'Return to the recommendation',f:()=>{if(valid())talk(r);}}]);
}
function talk(r){if(!near(npcPoint(r)))return;const f=flags();
 if(r.act===0&&f.step===0){const valid=charterAt(npcPoint(r),f);return dialogue(r.person,CHARTER_START.text,[{t:'Accept the open charter',f:()=>{if(valid()&&payStep(r)){G.api.metricMission?.('start','elyndra-main');claimGround(G.flags,ELYNDRA,OWNER.id,'tide-runner');save();ui.toast('Tiderunner available in the capital yard. Fly or take public ferries between islands.','good');}}}]);}
 if(r.act===0&&f.step===6){const valid=charterAt(npcPoint(r),f);return dialogue(r.person,"You've brought a census with a missing interval, a bounded salvage permit, two water commitments, an unassigned stone and two disagreeing gauges. Our visitors disagree on how much to disclose, not whether the observations occurred. Recommend what can be shared and who may consent. All three recommendations retain ordinary access and earn the same charter reward.",[...Object.entries(CHARTER_RECOMMENDATIONS).map(([choice,d])=>({t:d.label,f:()=>{if(valid())finalChoice(choice);}})),{t:'Compare the consequences',f:()=>reviewTerms(r,valid)},...precedentOption(r,f)]);}
 const opts=[...precedentOption(r,f)];
 if(f.step===7){
  const choice=f.consultationChoice;
  if(r.act===0&&!f.consultation)opts.push({t:'Discuss the unpublished interval',f:()=>{if(!near(npcPoint(r)))return;dialogue(r.person,'A donor wants a single confident figure for the academy report. Nevi lost a census interval to a storm, and Sova has two readings that disagree. Will you hear them both before we publish?',[{t:'Hear their accounts',f:()=>{if(near(npcPoint(r))&&startConsultation(flags())){note('The Unpublished Interval: Sere requests two independent testimonies.');save();ui.toast('Consult Nevi and Sova in their communities.','good');}}}]);}});
  if(f.consultation&&!choice&&(r.act===1||r.act===5)){
   const bit=r.act===1?1:2;
   if(!(f.testimony&bit)&&submitted(f,r.id))opts.push({t:'Ask about the missing interval',f:()=>{if(!near(npcPoint(r))||!consultationWitness(flags(),r.id))return;note(r.act===1?'Nevi: a blank census interval is not evidence of absence.':'Sova: disagreement between gauges is not proof of failure.');save();ui.toast('Testimony recorded.','good');}});
  }
  if(r.act===0&&f.consultation&&!choice&&f.testimony===3)opts.push({t:'Present the two accounts',f:()=>{if(!near(npcPoint(r)))return;dialogue(r.person,'Your witnesses agree only that the record is incomplete. The donors want a single figure for the next report. We can share the method for outside review, or let the two communities review the disputed readings together first. Neither can settle the ancient record.',[{t:'Publish the method and the uncertainty',f:()=>finishConsultation(r,'method')},{t:'Give the communities the first review',f:()=>finishConsultation(r,'community')}]);}});
 }
 if((r.act===0||r.act===1)&&f.step>=2){opts.push({t:f.companion?'Release Nevi from field duty':'Invite Nevi as a field companion',f:()=>{f.companion=!f.companion;save();}});}
 if(studied(f,r.id)&&!submitted(f,r.id)){const mounted=scene,session=G.flags;opts.push({t:'Present field study: '+studyFor(r).title,f:()=>{if(scene===mounted&&G.flags===session&&flags()===f&&near(npcPoint(r)))reportStudy(r);}});}if(!studied(f,r.id))opts.push({t:'About the field study',f:()=>G.api.radio(r.person,r.act===0?'Consult the separate instrument southwest of this court or the public reading hall to the north. Return with the evidence before giving a conclusion.':'Study the separate instrument southwest of this court. Return with the evidence before giving a conclusion.')});
 if(r.act!==0&&f.step===r.act)opts.push({t:'Where is the observation?',f:()=>G.api.radio(r.person,CHARTER_FIELD[r.id].guidance)});
 const accounts=f.consultation&&[0,1,5].includes(r.act)?consultationLine(f,r):'', aftermath=charterAftermath(f,r.id);
 dialogue(r.person,`${f.step===r.act&&r.act!==0?CHARTER_FIELD[r.id].greeting:r.blurb} Your charter rank: ${rank(f)}.${f.step===7?' Recommendation recorded: '+f.choice+'.':''}${accounts?' '+accounts:''}${aftermath?' '+aftermath:''}`,opts);
}
function consultationLine(f,r){
 if(f.consultationChoice==='method')return r.act===0?'The report now shows its margins of uncertainty, not a false consensus.':r.act===1?'I can show the students exactly where the census went quiet.':'The outside reviewers can repeat our pressure method, not invent missing readings.';
 if(f.consultationChoice==='community')return r.act===0?'Both communities will submit their review before the report leaves Crownwater.':r.act===1?'The volunteers will read the missing interval together, without a deadline imposed from above.':'Nevi and I are comparing notes before anything is circulated.';
 if(r.act===0)return 'Two independent witnesses can tell us different things. Complete the census and pressure field studies before bringing their accounts.';
 if(r.act===1)return 'I missed a census during the storm. The young birds could have moved; no count is not a count of zero.';
 return 'My two gauges disagree. A technician should check both; the instruments cannot tell us what happened before they were installed.';
}
function finishConsultation(r,choice){
 if(!near(npcPoint(r))||!concludeConsultation(flags(),choice))return;
 note(choice==='method'?'The Unpublished Interval: the Open Measure published the method and its uncertainty.':'The Unpublished Interval: the communities will review their evidence first.');
 save();ui.banner('Testimonies filed','The charter recommendation stands.');
}
// Daily surveys revisit the actual community instrument and distinguish
// observational practices without adding an artificial quiz or another reward system.
const DAILY=[
 ['An academy witness has checked the anonymised tide account. Which part of the method will you enter?',['Record how the tide reading was collected','The public method describes the observation without naming a witness.'],['Record which observations require consent','The ledger leaves unconsented identities out of the public account.']],
 ['The census has another observation interval. Which part of the tidewing record should remain explicit?',['Distinguish adults and young','The observation preserves adult and juvenile categories.'],['Record the unobserved interval','A blank census interval is recorded as unknown, not zero.']],
 ['The salvage court records the condition of a returned fragment separately from its licence.',['Record the fragment inventory','The inventory identifies an object without asserting rights to the hull.'],['Record the permit limit','The account retains the limited scope of the permit.']],
 ['The upper and lower water readings belong to different stewards. Which comparison will you retain?',['Compare the two commitments','The observation preserves both downstream commitments.'],['Record the measurement conditions','The instrument record keeps the comparison reproducible.']],
 ['The modern survey shelter serves the public archive, not a claim on the old stones.',['Record the surface pattern','The public drawing describes an observable mark, not its maker.'],['Retain the location without removal','The site remains intact and the record notes its surveyed position.']],
 ['The two pressure gauges are independent instruments. Which part of the record should the engineer retain?',['Keep both witness readings','The two readings remain separate in the ledger.'],['Record the calibration uncertainty','The discrepancy is left under review without assigning a cause.']]
];
function research(r){if(!near(researchPoint(r)))return;const f=flags();if(f.step===r.act&&r.act>0){const valid=charterAt(researchPoint(r),f);dialogue(r.person,CHARTER_FIELD[r.id].observation,[{t:'Enter the observation',f:()=>{if(valid())payStep(r);}}]);return;}
 const day=today();if(!dailySurveyDue(f,r.id,day))return ui.toast('This observation is not due.','info');
 const [prompt,...choices]=DAILY[r.act];dialogue(r.person,prompt,choices.map(([t,line])=>({t,f:()=>{
  const current=flags();if(!near(researchPoint(r))||today()!==day||!dailySurvey(current,r.id,day))return;
  const credits=(current.choice==='preserve'&&r.kind==='forest'||current.choice==='licensed'&&r.kind==='salvage'||current.choice==='sealed'&&r.kind==='archive')?100:65;grant({credits});addXp(20,'Daily field survey');note(r.name+': '+line);save();ui.banner('Survey recorded','+'+credits+' credits · +20 XP');
 }})));
}
function inspectStudy(r,point=sidePoint(r)){if(!scene||!near(point)||G.prologueActive)return;const f=flags(),study=studyFor(r),mounted=scene,session=G.flags;readStudy(f,r.id);save();dialogue(study.title,study.evidence,[{t:'Record this reading',f:()=>{if(scene===mounted&&G.flags===session&&flags()===f&&near(point)&&!G.prologueActive)ui.toast('Return to '+r.person+' with your conclusion.','good');}}]);}
function reportStudy(r){if(!scene||!near(npcPoint(r))||G.prologueActive)return;const f=flags(),study=studyFor(r),mounted=scene,session=G.flags;dialogue(r.person,study.question,study.answers.map((t,i)=>({t,f:()=>{if(scene!==mounted||G.flags!==session||flags()!==f||!near(npcPoint(r))||G.prologueActive)return;if(submitStudy(f,r.id,i)){grant({credits:160},'elyndra-study-'+r.id);addXp(55,'Open Measure study');note(study.report);save();ui.banner('Study accepted','+160 credits · +55 XP');}else ui.toast('The evidence does not support that conclusion. Read it again.','info');}})));}
function residence(){const f=flags();if(!near([55,8,-10]))return;if(!f.residence)return dialogue('Crownwater lodging','A one-room lease on the public quay, payable once. The bed restores health and the residence remains yours on return.',[{t:'Lease this residence — 900 cr',f:()=>{if(!f.residence&&spend(900)){f.residence=true;save();ui.toast('Residence leased.','good');}else ui.toast('Insufficient credits.','bad');}}]);dialogue('Your Crownwater residence','A bed, a view of the ocean, and no obligation to attend the academy.',[{t:'Rest and save',f:()=>{G.api.heal(9999);save();}},{t:'Store one medkit in your shared stash',f:()=>{if(storeItem('medkit',1)){save();ui.toast('Stored one medkit.','good');}else ui.toast('No medkit or no storage room.','info');}},{t:'Retrieve one medkit from your shared stash',f:()=>{if(takeStored('medkit',1)){save();ui.toast('Retrieved one medkit.','good');}else ui.toast('None stored or pack full.','info');}}]);}
function transit(r){if(!near([r.x-15,r.y,r.z+10]))return;dialogue('Public ferry desk','Civilian electric ferries connect the six quays. Your owned craft stays parked; call it from any dry pad after arrival.',REGIONS.filter(q=>q!==r).map(q=>({t:q.name+' — 30 cr',f:()=>{if(!near([r.x-15,r.y,r.z+10]))return;if(!spend(30)){ui.toast('Need 30 credits.','bad');return;}const p=spawnPoint(q);placePlayer(...p,0);const pl=G.places.find(x=>x.zone===ELYNDRA&&x.id===q.id);if(pl)G.api.arrive(pl);save();}})).concat({t:'Emberstrand Harbour — 30 cr',f:()=>{if(!near([r.x-15,r.y,r.z+10]))return;if(!spend(30)){ui.toast('Need 30 credits.','bad');return;}placePlayer(...HARBOUR_SPOTS.arrival,0);const pl=G.places.find(x=>x.zone===ELYNDRA&&x.id===HARBOUR.id);if(pl)G.api.arrive(pl);save();}}));}
function dropRover(){if(rover){removeVehicle(rover);rover=null;}}
function addHandle(pos,label,f,mapNpc){handles.push(G.api.interact({zone:ELYNDRA,footOnly:true,pos:V3(...pos),r:3.1,label,f,mapNpc}));}
 // Owned first, so the recovered rover is released last.
 scope.own(dropRover);cachedFlags=null;
 scene=parts.scene.buildElyndraScene();scope.own(()=>{const last=scene;scene=null;last.dispose();});root.add(scene.group);
 scope.own(setFloor(ELYNDRA,groundHeight));
 scope.own(addProvider(ELYNDRA,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);}));
 const dressing=scope.own(createElyndraDressing(root,scene,acquire));flags();
 scope.own(()=>{for(const h of handles)h.remove();for(const n of cast)removePerson(n.person);if(companion)removePerson(companion);});
 for(const r of REGIONS){const p=npcPoint(r),person=makePerson({...LOOKS.hero,coat:0xb1bcaa,coat2:0x4d797c,trousers:0x344c4a});person.position.set(...p);root.add(person);cast.push({person,r});addHandle(p,'Talk to '+r.person,()=>talk(r),{name:r.person,role:'Charter contact',location:r.name});addHandle([r.x+17,r.y,r.z-10],'Browse '+r.name+' Stores',()=>G.api.shop(r.id+'-stores'));addHandle(researchPoint(r),r.task,()=>research(r));addHandle([r.x-15,r.y,r.z+10],'Take a public ferry',()=>transit(r));addHandle(sidePoint(r),'Study: '+studyFor(r).title,()=>inspectStudy(r));}
 // The academy publishes the same physical field-study evidence here.
 // This public copy deliberately shares the outdoor reading and keeper payout.
 const readingHall=[0,8,-57],readingMount=scene;
 addHandle(readingHall,'Read the public study copy',()=>{if(scene===readingMount)inspectStudy(REGIONS[0],readingHall);});
 // The surveyed sorting hall is the port's public collection counter.
 // Detached supplies share the existing market; nothing here authorizes
 // access to the wreck or changes its ownership or the charter.
 const sortingHall=[670,6,-493],sortingMount=scene;
 addHandle(sortingHall,'Inspect the public sorting counter',()=>{
  const session=G.flags,available=()=>scene===sortingMount&&G.flags===session&&near(sortingHall)&&!G.prologueActive;
  if(!available())return;
  dialogue('Shattered Coast Public Sorting Hall','The public shelves hold detached salvage and inspected supplies. Buying them is not a licence to move the wreck or claim its hull. The counter uses the same stock and posted prices as Shattered Coast Stores outside; nothing is charged until you make a purchase.',[
   {t:'Browse the shared Shattered Coast supply register',f:()=>{if(available())G.api.shop('shattered-coast-stores');}}
  ]);
 });
 addHandle([55,8,-10],'Crownwater residence',residence);
 const blind=[-622,16,-414];addHandle(blind,'Read the conservation blind register',()=>{if(!near(blind))return;dialogue('Verdant Reach field register','Wait until the flock passes before entering its count. Young birds are recorded separately, and private nesting locations do not belong on public reports. The ranger at the court checks each census against its source.',[]);});
 const skyRoom=[42,90,-1027];addHandle(skyRoom,'Read the highland instrument notice',()=>{if(!near(skyRoom))return;dialogue('Skyroot observation chamber','The upper basin records what arrives at the aqueduct; the lower basin keeps a separate account. An unused measure is never inferred before the two commitments are read.',[]);});
 const pressureRoom=[676,6,630];addHandle(pressureRoom,'Read the coastal pressure register',()=>{if(!near(pressureRoom))return;dialogue('Drowned Archive coastal shelter','Readings from the two pressure witnesses are logged separately. A mismatch is a reason to verify calibration, not to assign an ancient cause. The submerged gallery remains a protected dry passage.',[]);});
 const ruinsRoom=[-732,18,623];addHandle(ruinsRoom,'Read the public field shelter notice',()=>{if(!near(ruinsRoom))return;dialogue('Silent Basin survey shelter','A rubbing records the surface of a stone, not its author. The open archive keeps observations and interpretations in separate columns. The old marks remain where they were found.',[]);});


 compact=scope.own(createElyndraCompact(root));coastalShift=scope.own(createCoastalShift(root));cinderPractice=scope.own(createCinderPractice());archipelagoActivity=scope.own(createArchipelagoActivity(root));
 harbour=scope.own(createHarbour(root));
 const airTraffic=scope.own(createElyndraAirTraffic());
 const transport=scope.own(mountTransport({zone:ELYNDRA,rows:ELYNDRA_CRAFT,ground:groundHeight,support:(x,z)=>Math.abs(x)<ELYNDRA_EDGE&&Math.abs(z)<ELYNDRA_EDGE&&groundHeight(x,z)>=1?groundHeight(x,z):null,acquire}));
 const coastalProps=scope.own(placeAssets({parent:root,zone:ELYNDRA,rows:[...COASTAL_PROPS,...CINDER_PROPS,...ARCHIPELAGO_PROPS,...HARBOUR_PROPS,...CONSERVATION_PROPS,...PAD_PROPS,...ELYNDRA_CRAFT],ground:groundHeight,acquire}));
 scope.own(()=>{for(const p of G.places.filter(q=>q.zone===ELYNDRA)){p.people=[];p.nodes=[];p.links=[];}});
 for(const r of REGIONS){
 const town=G.places.find(q=>q.zone===ELYNDRA&&q.id===r.id);if(!town)continue;const nodes=[],wide=r.id==='crownwater'||r.id==='shattered-coast';
 // Quiet study settlements retain smaller public-court populations than
 // the working port and capital. The shared crowd renderer selects only the
 // nearest town. Offsets stay on dry, even ground away from the landing pad.
 const clear=(x,z)=>Math.abs(groundHeight(x,z)-town.y)<.08&&solid(x,town.y+1,z,1.8,.75).length===0;
 for(let x=wide?-18:-12;x<=(wide?18:12);x+=6)for(let z=wide?-61:-6;z<=(wide?28:12);z+=6){const a=town.x+x,b=town.z+z;if(wide?solid(a,town.y+1,b,.9,.75).length===0:clear(a,b))nodes.push([a,town.y,b]);}
 if(r.id==='crownwater'){
  // Extend the shared pedestrian graph into real new working annexes.
  // Keep author nodes on dry clear floor; linkNodes enforces collider
  // clearance, so neither residents nor guidance cross the laboratory walls.
  const routes=[[[18,25],[29,33],[56,38],[86,46],[98,44],[117,44],[117,115],[94,115],[59,115.5],[59,122]],[[94,115],[94,137],[75,137],[63,137],[63,146]],[[94,137],[94,149],[131,149],[131,158]],[[117,115],[116,132]],[[117,94],[126,94]]];
  for(const line of routes)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/6);for(let j=0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;if(solid(x,town.y+1,z,.62,.75).length===0&&!nodes.some(q=>Math.hypot(x-q[0],z-q[2])<1))nodes.push([x,town.y,z]);}}
 }
 town.nodes=nodes;town.links=linkNodes(nodes,scene.boxes,wide?13:6.1);
 if(!wide)town.links=town.links.map((links,i)=>links.filter(j=>{const a=nodes[i],b=nodes[j];return clear((a[0]+b[0])/2,(a[2]+b[2])/2);}));
 town.folk=r.id==='crownwater'?4:r.id==='shattered-coast'?3:2;populate(town);}
function update(dt,cam){if(!scene)return;scene.update(cam,G.time);const f=flags();if(!G.prologueActive&&groundRecord(G.flags,ELYNDRA,OWNER.id)?.type==='tide-runner'&&(!rover||!G.vehicles.includes(rover)))rover=makeOwnedGround('tide-runner',ELYNDRA,OWNER,HOME);
 for(const n of cast){n.person.visible=!cam||n.person.position.distanceToSquared(cam)<170**2;if(n.person.visible)animatePerson(n.person,{},dt);}
 if(f.companion&&!companion){companion=makePerson({...LOOKS.hero,coat:0x597c64,coat2:0xa8bfa8});root.add(companion);companion.position.copy(G.player.pos);}
 if(!f.companion&&companion){removePerson(companion);companion=null;}
 if(companion){const p=G.player.pos,desired=p.clone().add(V3(2,-1.1,2));desired.y=groundHeight(desired.x,desired.z);companion.visible=G.mode==='foot'&&desired.y>0&&!solid(desired.x,desired.y+1,desired.z,.45,.8).length;if(companion.visible){const dist=companion.position.distanceTo(desired);if(dist>30)companion.position.copy(desired);else if(dist>1&&lineClear(companion.position.clone().add(V3(0,1,0)),desired.clone().add(V3(0,1,0))))companion.position.lerp(desired,Math.min(1,dt*2));animatePerson(companion,{speed:dist>1?1:0},dt);}}
 // One local optional catalog prop, acquired via shared budgets and released before
 // changing regions; the native merchant and survey geometry remains functional.
 dressing.update(cam);compact.update(dt,cam);coastalShift.update(dt,cam);coastalProps.update(dt,cam);transport.update(dt,cam);archipelagoActivity.update(dt,cam);harbour.update(dt,cam);airTraffic.update(dt,cam);
}
function objective(){const s=CAMPAIGN[flags().step];if(s)return {title:s.title,text:s.text};const active=compact?.objective();if(active)return {title:active.title,text:active.text};const f=flags(),id=consultationStage(f);if(!id){const q=harbour?.objective()||coastalShift?.objective()||cinderPractice?.objective()||archipelagoActivity?.objective();return q?{title:q.title,text:q.text}:null;}const r=region(id);return{title:'The Unpublished Interval',text:r.act===0?'Return to Sere with both accounts.':submitted(f,id)?'Ask '+r.person+' about the missing interval.':'Read and submit the '+r.name+' field study, then consult '+r.person+'.'};}
function marker(){const f=flags(),s=CAMPAIGN[f.step];if(s){const r=region(s.region);return{pos:V3(...(r.act===0?npcPoint(r):researchPoint(r))),label:s.title};}const active=compact?.marker();if(active)return active;const id=consultationStage(f);if(!id)return harbour?.marker()||coastalShift?.marker()||cinderPractice?.marker()||archipelagoActivity?.marker()||null;const r=region(id);return{pos:V3(...(r.act===0||studied(f,id)?npcPoint(r):sidePoint(r))),label:'The Unpublished Interval'};}
function relight(env,lights,scene3,low){harbour?.setPhase(env.t);const a=env.t*Math.PI*2;env.sunDir.value.set(Math.sin(a)*.78,Math.cos(a)*.6+.1,.55).normalize();const sun=Math.max(.08,env.sunDir.value.y);env.night.value=1-Math.max(0,Math.min(1,(sun-.08)*3));lights.dir.copy(env.sunDir.value);if(lights.dir.y<.14)lights.dir.y=.14,lights.dir.normalize();const hour=skyHour(env.sunDir.value.y),night=scene.sky.set({...hour,sun:env.sunDir.value,time:G.time,quality:G.quality}),day=1-night,sky=scene.sky.colors;
 // Night is moonlit, not dim daylight: the key turns to the moon's side once the sun is well down.
 if(night>.7)lights.dir.set(-.45,.74,-.5).normalize();
 lights.sun.color.copy(sky.sun);lights.sun.intensity=night>.7?1.15:(.6+2.8*sun)*(.25+.75*day);
 lights.hemi.color.copy(sky.top).lerp(sky.hor,.6);lights.hemi.groundColor.setHex(0x326859).multiplyScalar(1-.6*night);lights.hemi.intensity=1.12+1.5*night;
 if(low){lights.hemi.intensity*=1.15+.6*night;lights.sun.intensity*=1+.4*night;}
 roomLight(ROOFED,P.pos,lights);
 env.fogCol.copy(sky.hor);scene3.fog.color.copy(env.fogCol);scene3.fog.density=.00055;scene3.environmentIntensity=.45;return 1+.15*night;}
 return {update,objective,marker,relight,refresh(){cachedFlags=null;airTraffic.refresh();dropRover();}};
}
