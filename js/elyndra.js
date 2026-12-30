import { acquireRegional } from './asset-library.js';
import { ELYNDRA_SURFACE_VARIANTS } from './regional-asset-variants.js';
import {VILLAGE_ROUTE} from './elyndra-reef-village-data.js';
import {placeAssets} from './asset-places.js';
import {createArchipelagoActivity,archipelagoMap} from './elyndra-archipelago-activity.js';
import {archipelagoHot,GEOGRAPHIC_SITES,GEOGRAPHIC_TRAILS} from './elyndra-archipelago.js';
import {ARCHIPELAGO_PROPS} from './elyndra-scene-data.js';
import {createCinderPractice,cinderPracticeMap} from './elyndra-cinder-practice.js';
import {createCoastalShift,shiftMap} from './elyndra-shift.js';
import {paintElyndraBasins as orbitalPaint} from './elyndra-orbital-art.js';
import { createLocalGlobe } from './celestial-view.js';
// One registration and self-contained local campaign for Elyndra. The main engine only imports this module.
import {G,THREE,V3} from './core.js';
import {zoneRoot,addProvider,setFloor,lineClear,solid,groundAt} from './world.js';
import {registerPlanet,registerZoneRuntime} from './universe.js';
import {hotGround} from './elyndra-geography.js';
import {createElyndraCompact,compactMap} from './elyndra-compact.js';
import {registerElyndraOrbit} from './elyndra-orbit.js';
import {createElyndraAirTraffic} from './elyndra-air-traffic.js';
import {ELYNDRA,EORBIT,TOP,RADIUS,CENTER,EDGE,REGIONS,CAMPAIGN,groundHeight,padPoint,spawnPoint,npcPoint,researchPoint,region,cleanElyndra,progress,dailySurvey,dailySurveyDue,rank,consultationStage,startConsultation,consultationWitness,concludeConsultation} from './elyndra-data.js';
import {sidePoint,studyFor,readStudy,studied,submitted,submitStudy,charterAftermath} from './elyndra-studies.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {registerMerchant} from './merchants.js';
import {registerMarket} from './economy.js';
import {grant,spend} from './commerce.js';
import {note,bump} from './journal.js';
import {addXp} from './rpg.js';
import {ui} from './ui.js';
import {registerGround,makeOwnedGround} from './ground.js';
import {buildRover,ROVER,WHEEL_R} from './khrover.js';
import {claimGround,groundRecord} from './vehicle-state.js';
import {removeVehicle,placePlayer} from './player.js';
import {storeItem,takeStored,registerLeasedResidence} from './safehouse.js';
import {linkNodes,populate} from './crowd.js';
const root=zoneRoot(ELYNDRA),center=V3(...CENTER);
const paint=orbitalPaint;
function makeGlobe(quality){return createLocalGlobe(RADIUS,center,{paint,air:[.4,.78,.91],dusk:[.32,.64,.66],glow:[.5,.9,1.1]},quality);}
registerElyndraOrbit(makeGlobe);
let scene=null,removeBoxes=null,removeFloor=null,handles=[],cast=[],cachedFlags,record,rover=null,companion=null,dressing=null,compact=null,coastalShift=null,coastalProps=null,cinderPractice=null,archipelagoActivity=null,airTraffic=null;
export function flags(){if(cachedFlags!==G.flags||!record||G.flags.elyndra!==record){cachedFlags=G.flags;record=G.flags.elyndra=cleanElyndra(G.flags.elyndra);}return record;}
const save=()=>G.api.save(), today=()=>Math.floor(Date.now()/86400000), near=(p,r=4)=>G.mode==='foot'&&G.zone===ELYNDRA&&G.player?.alive&&G.player.pos.distanceTo(V3(...p))<r;
const LOCAL_STOCK={salvage:[['medkit',4],['repair_kit',5],['boost_charge',2],['circuit',8],['scrap',12]]};
const COMMODITIES={crownwater:{medgel:.9,lumen:1.18,silk:1.1},'verdant-reach':{medgel:1.2,filters:1.15,saltroot:1.05},'shattered-coast':{coolant:.82,lumen:.9,filters:1.12}};
for(const r of REGIONS){if(COMMODITIES[r.id])registerMarket({who:r.id+'-stores',world:ELYNDRA,zone:ELYNDRA,place:r.id,name:r.name+' Stores',mul:COMMODITIES[r.id]});registerMerchant({id:r.id+'-stores',name:r.name+' Stores',spec:r.kind==='salvage'?'salvage':'general',goods:!!COMMODITIES[r.id],who:COMMODITIES[r.id]?r.id+'-stores':null,place:r.id,zone:ELYNDRA,world:ELYNDRA,spot:[r.x+17,r.y,r.z-10],faction:'traders',purse:750,mul:1.02,buys:['utility','material','salvage','component'],stock:LOCAL_STOCK[r.kind]||[['medkit',4],['repair_kit',3],['boost_charge',2],['circuit',4],['scrap',5]],services:['repair','craft']});}
registerLeasedResidence({id:'crownwater-residence',name:'Crownwater residence',zone:ELYNDRA,place:'Crownwater',price:900,owned:flags=>flags.elyndra?.residence});
const OWNER={planet:ELYNDRA,id:'tide-runner'},HOME={pos:[-10,8+ROVER.rest,25],yaw:0};
registerGround(ELYNDRA,'tide-runner',{spec:{...ROVER,name:'Tiderunner',max:20,boost:32,bodyHeight:3.4},build:()=>buildRover(0x74a49a),support:(x,z)=>{const h=groundHeight(x,z);return h>1&&!hotGround(x,z)?h:NaN;},maxRise:.8,maxDrop:.9,animate:(v,s,dt)=>v.wheels.forEach(w=>w.rotation.x-=s*dt/WHEEL_R)});
const leave={t:'Leave'};
function payStep(r){if(!progress(flags(),r.id))return false;grant({credits:90},'elyndra-step-'+r.act);addXp(45,'Elyndra charter');note(`${r.name}: an observation entered on the public charter.`);save();return true;}
function finalChoice(choice){const f=flags();if(!progress(f,'crownwater',choice))return;G.api.metricMission?.('complete','elyndra-main');grant({credits:850,items:[['repair_kit',2]]},'elyndra-charter-complete');addXp(300,'Elyndra charter');bump('jobs');note(`Open Measure recommendation: ${choice}. The stone's authors remain unknown.`);save();ui.banner('Charter filed',`+850 credits · ${rank(f)}`,'mission-completed');}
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
function talk(r){if(!near(npcPoint(r)))return;const f=flags();
 if(r.act===0&&f.step===0)return dialogue(r.person,'The academy gives no verdict before it can state its uncertainty. Take a charter to five communities; no exclusive oath is required.',[{t:'Accept the open charter',f:()=>{if(payStep(r)){G.api.metricMission?.('start','elyndra-main');claimGround(G.flags,ELYNDRA,OWNER.id,'tide-runner');save();ui.toast('Tiderunner available in the capital yard. Fly between islands.','good');}}}]);
 if(r.act===0&&f.step===6)return dialogue(r.person,'The observations agree that an archive exists. They do not agree on its author, or on who may remove it. The council asks for a recommendation, not a declaration of certainty.',[{t:'Preserve the sites in place',f:()=>finalChoice('preserve')},{t:'License limited public research',f:()=>finalChoice('licensed')},{t:'Seal vulnerable locations, publish methods',f:()=>finalChoice('sealed')},...precedentOption(r,f)]);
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
 if(r.act!==0&&f.step===r.act)opts.push({t:'Where is the observation?',f:()=>G.api.radio(r.person,r.kind==='archive'?'Follow the marked covered ramp to the below-water register.':'The public station is east of this courtyard. Record what you can observe, not what you wish it meant.')});
 const accounts=f.consultation&&[0,1,5].includes(r.act)?consultationLine(f,r):'', aftermath=charterAftermath(f,r.id);
 dialogue(r.person,`${r.blurb} Your charter rank: ${rank(f)}.${f.step===7?' Recommendation recorded: '+f.choice+'.':''}${accounts?' '+accounts:''}${aftermath?' '+aftermath:''}`,opts);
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
function research(r){if(!near(researchPoint(r)))return;const f=flags();if(f.step===r.act&&r.act>0){dialogue(r.person,'The reading belongs to the community that maintains it. The witness recorded a number and an uncertainty; the author of the old work is not established.',[{t:'Enter the observation',f:()=>payStep(r)}]);return;}
 const day=today();if(!dailySurveyDue(f,r.id,day))return ui.toast('This observation is not due.','info');
 const [prompt,...choices]=DAILY[r.act];dialogue(r.person,prompt,choices.map(([t,line])=>({t,f:()=>{
  const current=flags();if(!near(researchPoint(r))||today()!==day||!dailySurvey(current,r.id,day))return;
  const credits=(current.choice==='preserve'&&r.kind==='forest'||current.choice==='licensed'&&r.kind==='salvage'||current.choice==='sealed'&&r.kind==='archive')?100:65;grant({credits});addXp(20,'Daily field survey');note(r.name+': '+line);save();ui.banner('Survey recorded','+'+credits+' credits · +20 XP');
 }})));
}
function inspectStudy(r,point=sidePoint(r)){if(!scene||!near(point)||G.prologueActive)return;const f=flags(),study=studyFor(r),mounted=scene,session=G.flags;readStudy(f,r.id);save();dialogue(study.title,study.evidence,[{t:'Record this reading',f:()=>{if(scene===mounted&&G.flags===session&&flags()===f&&near(point)&&!G.prologueActive)ui.toast('Return to '+r.person+' with your conclusion.','good');}}]);}
function reportStudy(r){if(!scene||!near(npcPoint(r))||G.prologueActive)return;const f=flags(),study=studyFor(r),mounted=scene,session=G.flags;dialogue(r.person,study.question,study.answers.map((t,i)=>({t,f:()=>{if(scene!==mounted||G.flags!==session||flags()!==f||!near(npcPoint(r))||G.prologueActive)return;if(submitStudy(f,r.id,i)){grant({credits:160},'elyndra-study-'+r.id);addXp(55,'Open Measure study');note(study.report);save();ui.banner('Study accepted','+160 credits · +55 XP');}else ui.toast('The evidence does not support that conclusion. Read it again.','info');}})));}
function residence(){const f=flags();if(!near([55,8,-10]))return;if(!f.residence)return dialogue('Crownwater lodging','A one-room lease on the public quay, payable once. The bed restores health and the residence remains yours on return.',[{t:'Lease this residence — 900 cr',f:()=>{if(!f.residence&&spend(900)){f.residence=true;save();ui.toast('Residence leased.','good');}else ui.toast('Insufficient credits.','bad');}}]);dialogue('Your Crownwater residence','A bed, a view of the ocean, and no obligation to attend the academy.',[{t:'Rest and save',f:()=>{G.api.heal(9999);save();}},{t:'Store one medkit in your shared stash',f:()=>{if(storeItem('medkit',1)){save();ui.toast('Stored one medkit.','good');}else ui.toast('No medkit or no storage room.','info');}},{t:'Retrieve one medkit from your shared stash',f:()=>{if(takeStored('medkit',1)){save();ui.toast('Retrieved one medkit.','good');}else ui.toast('None stored or pack full.','info');}}]);}
function transit(r){if(!near([r.x-15,r.y,r.z+10]))return;dialogue('Public ferry desk','Civilian electric ferries connect the six quays. Your owned craft stays parked; call it from any dry pad after arrival.',REGIONS.filter(q=>q!==r).map(q=>({t:q.name+' — 30 cr',f:()=>{if(!near([r.x-15,r.y,r.z+10]))return;if(!spend(30)){ui.toast('Need 30 credits.','bad');return;}const p=spawnPoint(q);placePlayer(...p,0);const pl=G.places.find(x=>x.zone===ELYNDRA&&x.id===q.id);if(pl)G.api.arrive(pl);save();}})));}
function addHandle(pos,label,f){handles.push(G.api.interact({zone:ELYNDRA,footOnly:true,pos:V3(...pos),r:3.1,label,f}));}
function load(){if(scene)return;scene=buildElyndraScene();root.add(scene.group);dressing=createElyndraDressing(root,scene);removeFloor=setFloor(ELYNDRA,groundHeight);removeBoxes=addProvider(ELYNDRA,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});flags();
 for(const r of REGIONS){const p=npcPoint(r),person=makePerson({...LOOKS.hero,coat:0xb1bcaa,coat2:0x4d797c,trousers:0x344c4a});person.position.set(...p);root.add(person);cast.push({person,r});addHandle(p,'Talk to '+r.person,()=>talk(r));addHandle([r.x+17,r.y,r.z-10],'Browse '+r.name+' Stores',()=>G.api.shop(r.id+'-stores'));addHandle(researchPoint(r),r.task,()=>research(r));addHandle([r.x-15,r.y,r.z+10],'Take a public ferry',()=>transit(r));addHandle(sidePoint(r),'Study: '+studyFor(r).title,()=>inspectStudy(r));}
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


 compact=createElyndraCompact(root);coastalShift=createCoastalShift(root);cinderPractice=createCinderPractice();archipelagoActivity=createArchipelagoActivity(root);airTraffic=createElyndraAirTraffic();
 coastalProps=placeAssets({parent:root,zone:ELYNDRA,rows:[...COASTAL_PROPS,...CINDER_PROPS,...ARCHIPELAGO_PROPS,...CONSERVATION_PROPS],ground:groundHeight,acquire:acquireRegional(ELYNDRA_SURFACE_VARIANTS)});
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


}
function removePerson(g){if(g.userData.cloth)g.userData.j?.hips?.children[0]?.geometry?.dispose();g.removeFromParent();}
// Three additional approved original fixtures sit on authored work counters.
 // The room's procedural furniture remains usable without a model lease.
// Distinct original common Hush architecture integrates into the existing
// Cinder native basalt sanctuary; native piers/posts are authoritative.
export const CINDER_PROPS=[
 {id:'listener-gate',at:[-700,681],y:17.82,range:65,solid:false},
 {id:'listener-practice',at:[-685,730],y:17.90,range:38,solid:false},
 {id:'listener-chime',at:[-713,731],y:18,range:34,solid:true},
 {id:'table-set',at:[-714,737],y:18,range:28,solid:false}
];
// Verdant Reach's existing census blind retains its seats, central route
// and register. Two inward-facing observation banks and the small public
// register sit within surveyed side/counter envelopes, not in the sightline.
export const CONSERVATION_PROPS=[
 {id:'zenith-hub-observatory-console',at:[-629.2,-419.5],y:16,turn:1,range:30,boxes:[[-2.9,0,-.9,2.9,1.3,.9]]},
 {id:'zenith-hub-observatory-console',at:[-614.8,-419.5],y:16,turn:3,range:30,boxes:[[-2.9,0,-.9,2.9,1.3,.9]]},
 {id:'witness-terminal',at:[-622,-410],y:17.13,range:30,solid:false}
];
export const COASTAL_PROPS=[
 {id:'command-console',at:[53.8,130],y:9.24,solid:false,range:24},
 {id:'cargo-crate',at:[69.7,153],y:9.16,solid:false,range:24},
 {id:'zenith-game-console',at:[124.76,158],y:8.95,solid:false,range:24},
 // Skyroot's public notice describes two independent accounts. Reuse the
 // existing regional instrument console in the two clear side alcoves;
 // the central notice, underlying chamber and all interaction remain original.
 {id:'command-console',at:[36,-1026],y:90,turn:1,range:24},
 {id:'command-console',at:[48,-1026],y:90,turn:3,range:24},
 // The Drowned Archive notice describes two separate pressure readings.
 // Existing surveyed bench collision stays authoritative; these native
 // instruments sit on the existing surface and face the public entrance.
 {id:'command-console',at:[671,632],y:7.42,turn:2,range:24,solid:false},
 {id:'command-console',at:[681,632],y:7.42,turn:2,range:24,solid:false}
];
export const props=[{id:'metro-transit-platform',p:[-10,8,39]},{id:'witness-terminal',p:[-670+18,16,-460-32]},{id:'zenith-retail-counter',p:[670+44,6,-440-36]},{id:'pump-skid',p:[-12,90,-1000+43]},{id:'witness-terminal',p:[-730+72,18,570-26]},{id:'pump-skid',p:[700-7,6,575+43]},{id:'table-set',p:[-6,8,-48],fallback:'crownwater-study-table'},{id:'zenith-hub-observatory-console',p:[89,9.7,57]},{id:'holo-table',p:[107,9.7,69]},{id:'command-console',p:[126,10,99]},{id:'listener-archive',p:[-714,18,695],fallback:'cinder-listener-archive'},{id:'cargo-crate',p:[-688,19.3,761]}];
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
function unload(){if(!scene)return;airTraffic?.dispose();airTraffic=null;for(const p of G.places.filter(q=>q.zone===ELYNDRA)){p.people=[];p.nodes=[];p.links=[];}dressing?.dispose();dressing=null;compact?.dispose();compact=null;coastalShift?.dispose();coastalShift=null;cinderPractice?.dispose();cinderPractice=null;archipelagoActivity?.dispose();archipelagoActivity=null;coastalProps?.dispose();coastalProps=null;for(const h of handles)h.remove();handles=[];for(const n of cast)removePerson(n.person);cast=[];if(companion)removePerson(companion);companion=null;removeBoxes();removeFloor();scene.dispose();scene=null;if(rover){removeVehicle(rover);rover=null;}}
function update(dt,cam){if(!scene)return;scene.update(cam,G.time);const f=flags();if(!G.prologueActive&&groundRecord(G.flags,ELYNDRA,OWNER.id)?.type==='tide-runner'&&(!rover||!G.vehicles.includes(rover)))rover=makeOwnedGround('tide-runner',ELYNDRA,OWNER,HOME);
 for(const n of cast){n.person.visible=!cam||n.person.position.distanceToSquared(cam)<170**2;if(n.person.visible)animatePerson(n.person,{},dt);}
 if(f.companion&&!companion){companion=makePerson({...LOOKS.hero,coat:0x597c64,coat2:0xa8bfa8});root.add(companion);companion.position.copy(G.player.pos);}
 if(!f.companion&&companion){removePerson(companion);companion=null;}
 if(companion){const p=G.player.pos,desired=p.clone().add(V3(2,-1.1,2));desired.y=groundHeight(desired.x,desired.z);companion.visible=G.mode==='foot'&&desired.y>0&&!solid(desired.x,desired.y+1,desired.z,.45,.8).length;if(companion.visible){const dist=companion.position.distanceTo(desired);if(dist>30)companion.position.copy(desired);else if(dist>1&&lineClear(companion.position.clone().add(V3(0,1,0)),desired.clone().add(V3(0,1,0))))companion.position.lerp(desired,Math.min(1,dt*2));animatePerson(companion,{speed:dist>1?1:0},dt);}}
 // One local optional catalog prop, acquired via shared budgets and released before
 // changing regions; the native merchant and survey geometry remains functional.
 dressing?.update(cam);compact?.update(dt,cam);coastalShift?.update(dt,cam);coastalProps?.update(dt,cam);archipelagoActivity?.update(dt,cam);airTraffic?.update(dt,cam);
}
// Commerce-only metadata on the existing -17 counter from buildElyndraScene.
// The established +17 market, scene geometry, collision and loading stay unchanged.
function mirroredMarket(r){
 const point=(z)=>({x:r.x-17,y:r.y,z:r.z+z});
 const themes=['general','food','salvage','medical','textile','general'];
 const names=['Scientific Supply','Tideway Provisions','Reef Salvage','Highland Field Clinic','Survey Workwear','Pressure Gallery Supplies'];
 return {anchor:'elyndraMirrorCounter',lot:r.act,slot:0,theme:themes[r.act],label:r.name+' '+names[r.act],front:point(-11.3),keeper:point(-15.3),door:point(-7.6)};
}
function regions(){return REGIONS.map(r=>({id:r.id,name:r.name,blurb:r.blurb,zone:ELYNDRA,x:r.x,y:r.y,z:r.z,pos:V3(r.x,r.y,r.z),pads:[V3(...padPoint(r))],spots:{spawn:V3(...spawnPoint(r))},nativeCounters:[mirroredMarket(r)],nodes:[],links:[],boxes:[],npcs:[],lamps:[],seed:200+r.act,...(r.id==='crownwater'?{contains:p=>p.y>0&&p.y<45&&((Math.abs(p.x)<166&&Math.abs(p.z)<164)||(p.x>80&&p.x<246&&Math.abs(p.z)<22)||(p.x>48&&p.x<145&&p.z>35&&p.z<118))}:{})}));}
let map;
function chart(){if(!map){const x0=-EDGE,z0=-EDGE,step=20,nx=EDGE*2/step,nz=nx,rgba=new Uint8ClampedArray(nx*nz*4);map={x0,z0,step,nx,nz,rgba,rows:0,bounds:[-EDGE,-EDGE,EDGE,EDGE]};map.fill=(ms=1e9)=>{const start=Date.now();for(;map.rows<nz&&Date.now()-start<ms;map.rows++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*step,z=z0+(map.rows+.5)*step,h=groundHeight(x,z),k=(map.rows*nx+i)*4;rgba.set(hotGround(x,z)?[236,116,55,255]:x<-620&&z>650&&h>0?[87,73,70,255]:h<0?[32,93,119,255]:h<9?[170,180,155,255]:h>125?[157,174,166,255]:[74,130,85,255],k);}return map.rows===nz;};}return{places:[...compactMap(),...shiftMap(),cinderPracticeMap(),...archipelagoMap(),...regions().map(r=>({...r,p:r.pos,layer:'surface',kind:'place'})),{id:'crownwater-quay',name:'Floating Observatory',x:219,y:8,z:0,p:V3(219,8,0),layer:'surface',kind:'place',noTaxi:true,blurb:'Follow the coastal promenade to this public offshore observation deck.'},{id:'crownwater-reading-hall',name:'Public Reading Hall',x:0,y:8,z:-57,p:V3(0,8,-57),layer:'surface',kind:'place',noTaxi:true,blurb:'A public academy annex for study and deliberation.'},{id:'shattered-coast-sorting-hall',name:'Public Sorting Hall',x:670,y:6,z:-493,p:V3(670,6,-493),layer:'surface',kind:'place',noTaxi:true,blurb:'The licence court sorts detached cargo without claiming the wreck.'},{id:'verdant-conservation-blind',name:'Conservation Blind',x:-622,y:16,z:-416,p:V3(-622,16,-416),layer:'surface',kind:'place',noTaxi:true,blurb:'A public field shelter overlooking the tidewing survey.'},{id:'skyroot-instrument-hall',name:'Highland Observation Chamber',x:42,y:90,z:-1026,p:V3(42,90,-1026),layer:'surface',kind:'place',noTaxi:true,blurb:'A walkable chamber beneath the elevated instruments.'},{id:'silent-basin-field-shelter',name:'Public Survey Shelter',x:-732,y:18,z:623,p:V3(-732,18,623),layer:'surface',kind:'place',noTaxi:true,blurb:'Modern records and reversible survey furniture outside the ancient stones.'},{id:'drowned-coastal-shelter',name:'Coastal Pressure Shelter',x:676,y:6,z:629,p:V3(676,6,629),layer:'surface',kind:'place',noTaxi:true,blurb:'A dry inspection and records shelter before the submerged gallery.'},...REGIONS.map(r=>{const p=V3(...sidePoint(r));return{id:r.id+'-study',name:'Field study: '+studyFor(r).title,x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true,blurb:studyFor(r).evidence};})],geo:{ground:map,roads:[...GEOGRAPHIC_TRAILS,VILLAGE_ROUTE].map(r=>r.points.map(p=>p.slice(0,2)))}};}
function relight(env,lights,scene3,low){const a=env.t*Math.PI*2;env.sunDir.value.set(Math.sin(a)*.78,Math.cos(a)*.6+.1,.55).normalize();const sun=Math.max(.08,env.sunDir.value.y);env.night.value=1-Math.max(0,Math.min(1,(sun-.08)*3));lights.dir.copy(env.sunDir.value);if(lights.dir.y<.14)lights.dir.y=.14,lights.dir.normalize();lights.sun.color.setHex(0xfff3db);lights.sun.intensity=.4+2.4*sun;lights.hemi.color.setHex(0xdef6ff);lights.hemi.groundColor.setHex(0x326859);lights.hemi.intensity=.8+.6*sun;env.fogCol.setHex(0x9ec9c9);scene3.fog.color.copy(env.fogCol);scene3.fog.density=.00055;scene3.environmentIntensity=.45;return 1;}
// The scene geometry modules are fetched only when Elyndra is first prepared.
let buildElyndraScene=null;
const runtime=registerZoneRuntime(ELYNDRA,async attempt=>{({buildElyndraScene}=await (attempt?import(`./elyndra-scene.js?vb-retry=${attempt}`):import('./elyndra-scene.js')));return {load,unload};});
registerPlanet({id:ELYNDRA,name:'Elyndra',zone:ELYNDRA,orbit:EORBIT,top:TOP,terrain:groundHeight,flightHandles:false,localSky:true,center,entryRadius:RADIUS+500,point:center,skipRadius:RADIUS+900,orbitArrival:V3(CENTER[0],CENTER[1],CENTER[2]+RADIUS+1550),body:{x:center.x,z:center.z,r:RADIUS,color:'rgba(86,180,170,.5)'},celestial:{position:center,radius:RADIUS,air:[.4,.78,.91],dusk:[.32,.64,.66],glow:[.5,.9,1.1],paint},blurb:'Mountainous ocean world; skip to its orbit, then descend to Crownwater.',regions,chart,load:runtime.load,unload:runtime.unload,relight,refresh(){cachedFlags=null;airTraffic?.refresh();if(rover){removeVehicle(rover);rover=null;}},landable(x,z,h){return h>1&&!hotGround(x,z);},fence(p){if(!G.veh&&hotGround(p.x,p.z)){if(archipelagoHot(p.x,p.z)){const q=GEOGRAPHIC_SITES[3];p.set(q.x,q.y,q.z);ui.toast('The molten caldera is unsafe. Returned to the Cinder saddle watch.','info');}else{p.set(-700,18,673);ui.toast('The molten basin is unsafe. Returned to Cinder Steps.','info');}}if(!G.veh && groundAt(p.x,p.y+.6,p.z)<0 && !(Math.abs(p.x-730)<4 && p.z>=580&&p.z<=621)){const nearest=REGIONS.reduce((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)<Math.hypot(p.x-b.x,p.z-b.z)?a:b);p.set(...spawnPoint(nearest));ui.toast('Returned to the nearest safe quay.','info');}if(Math.abs(p.x)>EDGE)p.x=Math.sign(p.x)*EDGE;if(Math.abs(p.z)>EDGE)p.z=Math.sign(p.z)*EDGE;},campaign:{update,objective:()=>{const s=CAMPAIGN[flags().step];if(s)return {title:s.title,text:s.text};const active=compact?.objective();if(active)return {title:active.title,text:active.text};const f=flags(),id=consultationStage(f);if(!id){const q=coastalShift?.objective()||cinderPractice?.objective()||archipelagoActivity?.objective();return q?{title:q.title,text:q.text}:null;}const r=region(id);return{title:'The Unpublished Interval',text:r.act===0?'Return to Sere with both accounts.':submitted(f,id)?'Ask '+r.person+' about the missing interval.':'Read and submit the '+r.name+' field study, then consult '+r.person+'.'};},marker:()=>{const f=flags(),s=CAMPAIGN[f.step];if(s){const r=region(s.region);return{pos:V3(...(r.act===0?npcPoint(r):researchPoint(r))),label:s.title};}const active=compact?.marker();if(active)return active;const id=consultationStage(f);if(!id)return coastalShift?.marker()||cinderPractice?.marker()||archipelagoActivity?.marker()||null;const r=region(id);return{pos:V3(...(r.act===0||studied(f,id)?npcPoint(r):sidePoint(r))),label:'The Unpublished Interval'};}},arrive({v,e,changeZone,banner}){changeZone(ELYNDRA);v.pos.set(-49,TOP-220,-500);e.x=-.4;G.last='crownwater';G.lastZone=ELYNDRA;banner('Elyndra','Crownwater and the Open Measure');},depart({v,e,changeZone,banner}){changeZone(EORBIT);v.pos.set(CENTER[0],CENTER[1],CENTER[2]+RADIUS+1500);e.x=Math.max(e.x,.3);banner('Elyndra orbit','Ocean below, research stations ahead');}});
