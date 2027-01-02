import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop=()=>{};const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {G,V3,THREE}=await import('../js/core.js');
const {HZONE,HORBIT,POINTS,DISTRICTS,ROADS,NORTH_PROMENADE,SOUTH_PROMENADE,CHOICES,HABES_MODELS,act,cleanHabes,height,homeHeight}=await import('../js/habes-data.js');
const {groundAt,solid,moveBody,zoneRoot}=await import('../js/world.js');
const {surfaceFor,orbitFor,orbitJump,registerOrbit,planetTransit,savedPlace}=await import('../js/universe.js');
const {merchant}=await import('../js/merchants.js');
const {ui}=await import('../js/ui.js');
const {buyResidence,owned,homes,registerResidence}=await import('../js/safehouse.js');
const {rpgLoad,rpgSave,XP}=await import('../js/rpg.js');
const {journalLoad,journalSave,unlocked}=await import('../js/journal.js');
const {HABES_LANDMARKS}=await import('../js/habes-landmarks.js');
const {createSaves,stow,upgrade}=await import('../js/saves.js');
const {VEH}=await import('../js/ships.js');
await import('../js/habes.js');
const {createHabesDressing}=await import('../js/habes-runtime.js');
const {createAssetLibrary}=await import('../js/asset-library.js');
const {value,nudge,knownContacts}=await import('../js/relations.js');
const {civicAction,cleanCivic,dispatchView,SETTLEMENTS}=await import('../js/habes-civic.js');
const {settleHabesGarden}=await import('../js/habes-leisure.js');
const {newGarden,gardenMove}=await import('../js/zenith-games.js');
const {buy,listing}=await import('../js/commerce.js');
const {spawnShips,removeEnts}=await import('../js/combat.js');
const {setBox}=await import('../js/player.js');
const {dayKey}=await import('../js/contracts.js');
registerOrbit({zone:'space'});const p=surfaceFor(HZONE),o=orbitFor(HORBIT),handles=[];
assert.equal(orbitJump('space',p).zone,HORBIT);assert.equal(planetTransit(HZONE,p,'depart').zone,HORBIT);
Object.assign(G,{zone:HZONE,mode:'foot',flags:{},credits:10000,player:{alive:true,pos:V3(),hp:10,maxHp:100,focus:5,focusMax:60},places:p.regions(),handles,vehicles:[],ents:[]});rpgLoad();
let opts=[],line='',saves=0,shop='';
ui.choose=q=>{opts=q.opts;line=q.text;};ui.banner=ui.toast=()=>{};
G.api={save(){saves++;},radio(){},shop(id){shop=id;},dockedAt:()=>G.docked,interact(d){const h={...d,remove(){handles.splice(handles.indexOf(h),1);}};handles.push(h);return h;},removeEnts(){}};
await (await import('../js/universe.js')).prepareZone('habes');
p.load();p.load();
// Tessivar's apron owns its authored paved footprint. The polar terrain
// must stop exactly at that boundary, while the adjacent original land stays.
const habesRoot=zoneRoot(HZONE),groundMesh=habesRoot.getObjectByName('Habes ground');habesRoot.updateMatrixWorld(true);
const down=(x,z)=>new THREE.Raycaster(V3(x,60,z),V3(0,-1,0),0,100);
for(const [x,z] of [[534.90,355.53],[529.72,310.96],[543,180]]){
 assert.equal(down(x,z).intersectObject(groundMesh).length,0,'quay apron exclusively owns paved visual footprint');
 assert.ok(down(x,z).intersectObject(habesRoot,true).some(h=>Math.abs(h.point.y-.03)<.001), 'quay apron remains a visible continuous surface');
}
for(const [x,z] of [[550,355],[401,175],[540,360]])assert.ok(down(x,z).intersectObject(groundMesh).length>0,'clipped terrain has no gap outside quay apron');

const count=handles.length;
assert.equal(G.places.length,9);assert.ok(G.places.filter(q=>DISTRICTS.some(d=>d.id===q.id)).every(q=>q.people.length>0)); // Corrowmere's four places fill as it is approached (corrowmere.mjs)
for(const r of ROADS)for(let j=1;j<r.length;j++){
 const [x,z]=r[j-1],[X,Z]=r[j],len=Math.hypot(X-x,Z-z);
 for(let t=0;t<=1;t+=1/Math.ceil(len)){const a=x+(X-x)*t,b=z+(Z-z)*t,y=height(a,b);
 assert.equal(y,0,'flat connected public bypass');assert.equal(solid(a,y+1,b,2.8,.8).length,0,`runabout clearance ${a},${b}`);}
}
// Both direct roads share the same map, terrain and reusable collision system.
// They avoid palace detours and preserve public access at the original junctions.
const routeLength=line=>line.slice(1).reduce((d,b,i)=>d+Math.hypot(b[0]-line[i][0],b[1]-line[i][1]),0);
const throughPalace=[[-330,-207],[-110,-115],[-110,130],[0,130],[110,130],[110,-115],[285,-287]];
const southernDetour=[[325,298],[110,130],[0,130],[-110,130],[-290,378]];
const {roadPlan,roadHeight}=await import('../js/road.js');
const {makeGround,driveGround}=await import('../js/ground.js'),{removeVehicle}=await import('../js/player.js');
function nearRoute(line,x,z){let best=Infinity;for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[c,d]=line[i],dx=c-a,dz=d-b,f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(x-a-f*dx,z-b-f*dz));}return best;}
for(const [path,detour,ratio,marker] of [[NORTH_PROMENADE,throughPalace,.65,'habes-north-promenade'],[SOUTH_PROMENADE,southernDetour,.82,'habes-south-promenade']]){
 assert.ok(p.chart().geo.roads.includes(path));assert.ok(p.chart().places.some(q=>q.id===marker&&q.noTaxi));
 assert.ok(routeLength(path)<routeLength(detour)*ratio,'real direct route shorter than old palace detour');
 const ribbon=roadPlan(path.map(([x,z])=>[x,.12,z]),{halfWidth:7,maxStep:12});
 for(const row of ribbon.rows){for(const f of [-.82,0,.82]){const a=row.center,x=a[0]+(row.left[0]-a[0])*f,z=a[2]+(row.left[2]-a[2])*f;assert.ok(Math.abs(roadHeight(ribbon,x,z)-.12)<.0001);assert.equal(height(x,z),0);assert.equal(groundAt(x,1,z),0);assert.equal(solid(x,1,z,.35,.75).length,0,'continuous paved walking lane');}}
 for(const route of [path,[...path].reverse()]){
  const [a,b]=route,angle=(x,z)=>Math.atan2(-x,-z),v=makeGround('rover',HZONE,V3(a[0],.74,a[1]),angle(b[0]-a[0],b[1]-a[1]));v.parked=false;
  let i=1,steps=0,maxDeviation=0;const heading=V3();
  try{while(i<route.length&&steps++<12000){const [x,z]=route[i],dx=x-v.pos.x,dz=z-v.pos.z,d=Math.hypot(dx,dz);if(d<2.4){i++;continue;}
   heading.set(0,0,-1).applyQuaternion(v.q);const target=angle(dx,dz),current=angle(heading.x,heading.z),error=Math.atan2(Math.sin(target-current),Math.cos(target-current)),steer=Math.max(-1,Math.min(1,-1.8*error));
   driveGround(v,1/30,{steer,throttle:d<12?.17:.35});assert.ok(Math.abs(v.pos.y-v.D.rest)<.08,'runabout stays on terrain support');maxDeviation=Math.max(maxDeviation,nearRoute(path,v.pos.x,v.pos.z));}
  assert.equal(i,route.length,'actual shared runabout drives complete route');assert.ok(maxDeviation<6.5,'runabout remains on specific paved corridor');
  }finally{removeVehicle(v);}
 }
 console.log(marker+': '+Math.round(routeLength(path))+'m, '+Math.round((1-routeLength(path)/routeLength(detour))*100)+'% shorter; bidirectional shared runabout drive and paved walking clearance.');
}
for(const q of G.places) {for(const a of [q.pads[0],q.spots.spawn]){assert.equal(groundAt(a.x,a.y+2,a.z),a.y);assert.equal(solid(a.x,a.y+1,a.z,.32,.8).length,0,`${q.id} landing and spawn clearance`);}}
for(const [k,[x,z]] of Object.entries(POINTS))assert.equal(solid(x,height(x,z)+1,z,.32,.8).length,0,`${k} interaction clearance`);
for(const [x,a,b] of [[-35,-35,-47],[-409,-252,-261],[409,254,244],[369,-331,-341],[-326,335,324]]){
 const walker={p:V3(x,0,a),v:V3(0,0,-2.5),w:.32,h:1.75,ground:true};
 for(let i=0;i<Math.ceil((a-b)/2.5*60);i++){walker.v.set(0,0,-2.5);moveBody(walker,1/60);}
 assert.ok(Math.abs(walker.p.z-b)<.12,'walked through actual open room doorway '+x);
}
for(let z=95;z>=-51;z-=1){assert.equal(groundAt(0,1,z),0);assert.equal(solid(0,1,z,.32,.8).length,0,'palace central avenue');}
for(const x of [-72,72]){const walker={p:V3(x,0,0),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<720;i++){walker.v.set(0,0,-2.5);moveBody(walker,1/60);}assert.ok(walker.p.z<-29,'Walk into public gallery '+x);}
const passenger={p:V3(375,0,295),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<650;i++){passenger.v.set(0,0,-2.5);moveBody(passenger,1/60);}assert.ok(passenger.p.z<268,'walk beneath native entrance canopy to Tessivar merchant');assert.equal(solid(375,1,268,.32,.75).length,0);assert.ok(solid(379.8,1,268,.6,.75).length>0,'native canopy column collision');
const gardenWalk={p:V3(-433,0,-221),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<365;i++){gardenWalk.v.set(0,0,-2.5);moveBody(gardenWalk,1/60);}assert.ok(gardenWalk.p.z<-236,'walk into Aulren public greenhouse');const overlook={p:V3(345,0,-326),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<360;i++){overlook.v.set(0,0,-2.5);moveBody(overlook,1/60);}assert.ok(overlook.p.z<-340,'dry public approach to waterfall overlook');assert.ok(p.chart().places.some(q=>q.id==='silverfall-overlook'));assert.ok(p.chart().places.some(q=>q.id==='quiet-isle-terrace'));
assert.ok(p.chart().places.some(q=>q.id==='glassmere-court-gallery'));assert.ok(G.places[0].nodes.some(n=>Math.abs(n[0])>=60),'Glassmere walk graph extends beyond royal avenue');
function click(label,choice){const h=handles.find(h=>h.label===label);assert.ok(h,label);G.player.pos.copy(h.pos);opts=[];h.f();if(choice!==undefined){const q=opts[choice];assert.ok(q?.f,label+' choice');q.f();}}
assert.ok(handles.some(h=>h.label==='Play Aulren garden table'));click('Browse Aulren Public Garden Supply');assert.equal(shop,'habes-aulren-garden');assert.equal(merchant(shop).place,'aulren-terrace');click('Browse Tessivar Passenger Stores');assert.equal(shop,'habes-quay-stores');
// Existing accessible landmarks: walk the real surface collision from
// each district's public ground, including the passenger room's door.
const discoveryPaths=[
 [[-385,-245],[-385,-277]],
 [[385,260],[385,276],[361,276],[361,249],[366,249],[366,240],[359,240]],
 [[345,-325],[345,-346]]
];
const originalRpg=rpgSave(),originalJournal=journalSave(),originalFlags=JSON.parse(JSON.stringify(G.flags)),originalCredits=G.credits;
const walkTo=(body,[x,z])=>{
 for(let n=0;n<3000;n++){
  const delta=V3(x-body.p.x,0,z-body.p.z),d=delta.length();if(d<.1)return;
  body.v.copy(delta.setLength(Math.min(2.5,d*60)));moveBody(body,1/60);
 }
 assert.fail('blocked discovery path to '+x+','+z);
};
for(const [i,d] of HABES_LANDMARKS.entries()){
 const [x,z]=d.point,h=handles.find(h=>h.label===d.label);assert.ok(h,d.label);
 assert.equal(solid(x,height(x,z)+1,z,.36,.8).length,0,d.label+' clear');
 const [start,...route]=discoveryPaths[i],body={p:V3(start[0],height(...start),start[1]),v:V3(),w:.32,h:1.75,ground:true};
 for(const target of route)walkTo(body,target);
 G.player.pos.copy(body.p);assert.ok(G.player.pos.distanceTo(h.pos)<.2);
 const xp=rpgSave().xp;G.zone='city';h.f();assert.equal(unlocked(d.id),false);
 G.zone=HZONE;G.player.alive=false;h.f();assert.equal(unlocked(d.id),false);
 G.player.alive=true;G.player.pos.x+=50;h.f();assert.equal(unlocked(d.id),false);
 G.player.pos.copy(body.p);h.f();assert.ok(unlocked(d.id));assert.equal(rpgSave().xp,xp+XP.discovery);
 const saved=JSON.parse(JSON.stringify({journal:journalSave(),rpg:rpgSave()}));
 journalLoad(saved.journal);rpgLoad(saved.rpg);h.f();assert.equal(rpgSave().xp,xp+XP.discovery);
 for(const choice of Object.keys(CHOICES)){
  G.flags.habes={step:7,evidence:15,choice};h.f();assert.ok(line.endsWith(d.after[choice]));
  assert.equal(rpgSave().xp,xp+XP.discovery);assert.equal(G.flags.habes.choice,choice);
 }
 G.flags=JSON.parse(JSON.stringify(originalFlags));
}
assert.equal(G.credits,originalCredits);assert.equal(journalSave().codex.filter(id=>HABES_LANDMARKS.some(d=>d.id===id)).length,3);
rpgLoad(originalRpg);journalLoad(originalJournal);G.flags=originalFlags;
console.log('Three accessible Habes cultural discoveries: physical approach, one-time XP, persisted journal, three outcome callbacks; no credits or campaign alterations.');
click('Talk to Regent Mirren Ashvale',0);click('The succession register',0);click('The public witness',0);
assert.equal(G.flags.habes.step,2);click('Talk to Regent Mirren Ashvale',0);
click('Aulren maintenance account',0);click('Tessivar passenger manifest',0);click('Talk to Regent Mirren Ashvale',0);click('Talk to Archivist Sena Rell',0);const before=G.credits;click('Talk to Regent Mirren Ashvale',0);
assert.equal(G.flags.habes.step,7);assert.equal(G.flags.habes.choice,'audit');assert.equal(G.flags.econ.lasting['habes-public-charter:habes-glassmere-stores'].mul,.90);assert.equal(value('habes-dara'),34);assert.equal(G.credits,before+1800);assert.equal(act(G.flags.habes,'close'),null);
click('Talk to Archivist Sena Rell',0);click('Read the Silverfall receipt',0);click('Talk to Archivist Sena Rell',0);assert.equal(G.flags.habes.review,3);
// The optional mediation follows all three physical interiors, leaves the
// Crown ending intact and supports a separate independent-player liaison path.
click('Public council clerk',0);
click('Read Aulren’s steward agreement',0);click('Read Tessivar’s passenger petition',0);click('Read the waterfall trust receipt',0);
assert.equal(G.flags.habes.civic.mediation.papers,7);click('Public council clerk',1);const mFunds=G.credits;click('Public council clerk',0);assert.equal(G.credits,mFunds+650);
assert.equal(G.flags.habes.civic.mediation.stage,4);assert.equal(G.flags.habes.civic.mediation.resolution,'pool');assert.equal(G.flags.habes.choice,'audit');
assert.equal(value('habes-vey'),25);assert.equal(value('habes-neris'),25);click('Talk to Dara Vos — Quiet Isle',1);assert.equal(G.flags.habes.civic.liaison,'independent');
// Optional reception uses existing envoys, both liaison paths and a durable account.
const beforeReception=JSON.parse(JSON.stringify(G.flags));
const scenes=[];G.api.cinematic={register:q=>{scenes.push(q);return true;},play:()=>true,seen:()=>false};G.api.playerPos=()=>G.player.pos;
for(const [liaison,decision,option] of [['guide','open',0],['independent','separate',1]]){
 G.flags=JSON.parse(JSON.stringify(beforeReception));G.flags.habes.civic.liaison=liaison;
 const balances=[G.credits,value('habes-dara'),value('habes-vey'),value('habes-neris')];
 click('Talk to Dara Vos — Quiet Isle',0);assert.equal(p.campaign.objective().title,'The Open Invitation');
 assert.equal(p.campaign.marker().label,'Hear Envoy Vey Arlan');
 click('Talk to Envoy Vey Arlan',0);assert.equal(p.campaign.marker().label,'Hear Envoy Neris Venn');
 click('Talk to Envoy Neris Venn',0);assert.equal(p.campaign.marker().label,'Return to Dara at Quiet Isle');
 click('Talk to Dara Vos — Quiet Isle');const choose=opts[option].f;
 G.player.pos.set(99999,0,99999);choose();assert.equal(G.flags.habes.civic.reception.choice,null);
 click('Talk to Dara Vos — Quiet Isle',option);choose();
 assert.equal(G.flags.habes.civic.reception.choice,decision);
 assert.equal(G.flags.habes.choice,'audit');assert.equal(G.flags.habes.civic.mediation.resolution,'pool');
 assert.equal(p.campaign.objective(),null);
 assert.deepEqual([G.credits,value('habes-dara'),value('habes-vey'),value('habes-neris')],[balances[0],balances[1]+(option?5:12),balances[2]+(option?10:5),balances[3]+(option?5:10)]);
 G.flags=JSON.parse(JSON.stringify(G.flags));click('Talk to Dara Vos — Quiet Isle');assert.match(line,option?/Separate audiences/:/public gallery/);
 const view=opts.find(o=>o.t.startsWith('View story scene:'));assert.ok(view);const sceneCount=scenes.length, sceneFlags=JSON.stringify(G.flags),sceneCredits=G.credits;
 G.player.pos.set(99999,0,99999);view.f();await Promise.resolve();assert.equal(scenes.length,sceneCount);
 click('Talk to Dara Vos — Quiet Isle');opts.find(o=>o.t.startsWith('View story scene:')).f();await Promise.resolve();assert.equal(scenes.length,sceneCount+1);assert.equal(scenes.at(-1).id,'habes.reception.'+decision);assert.equal(scenes.at(-1).beats.length,3);assert.equal(JSON.stringify(G.flags),sceneFlags);assert.equal(G.credits,sceneCredits);
 click('Talk to Envoy Vey Arlan');assert.match(line,option?/publish its register/:/unpatroned guests/);
 click('Talk to Envoy Neris Venn');assert.match(line,option?/passenger list/:/never seen the gallery/);
}
assert.equal(cleanCivic({reception:{accepted:true,heard:3,choice:'open'}}).reception.choice,null);
const courierFunds=G.credits,realNow=Date.now,courierDay=dayKey();
Date.now=()=>courierDay*86_400_000+86_399_999;
try{
 p.campaign.update(.01);
 const aulrenDesk=handles.find(h=>h.label==='Aulren service desk'),tessivarDesk=handles.find(h=>h.label==='Tessivar passenger docket');
 assert.equal(aulrenDesk.zone,HZONE,'the Aulren desk is public before enrollment');
 assert.equal(tessivarDesk.zone,HZONE,'the Tessivar desk is public before enrollment');
 for(const [desk,start] of [[aulrenDesk,[-385,-245]],[tessivarDesk,[385,260]]]){
  const body={p:V3(start[0],0,start[1]),v:V3(),w:.32,h:1.75,ground:true};
  walkTo(body,[desk.pos.x,desk.pos.z]);
  assert.ok(body.p.distanceTo(desk.pos)<desk.r,'a walking player reaches the public desk');
 }
 const courierSaves=saves;
 click('Tessivar passenger docket');assert.match(line,/Aulren/);assert.ok(!opts.some(o=>o.f));
 click('Aulren service desk');const acceptDocket=opts[0].f;
 G.player.pos.set(0,0,0);acceptDocket();assert.equal(saves,courierSaves,'unattended offer cannot enroll a player');
 click('Aulren service desk',0);assert.equal(G.flags.habes.civic.dispatch.stage,1);
 assert.equal(p.campaign.marker().label,'Collect the Aulren signature');
 click('Tessivar passenger docket');assert.match(line,/Aulren/);assert.ok(!opts.some(o=>o.f));
 click('Aulren service desk',0);assert.equal(p.campaign.marker().label,'Collect the Tessivar signature');
 click('Tessivar passenger docket');const priorSlotSignature=opts[0].f;
 G.flags=upgrade({v:2,story:0,flags:JSON.parse(JSON.stringify(G.flags))},{}).flags;
 priorSlotSignature();
 assert.equal(G.flags.habes.civic.dispatch.stage,2);
 click('Tessivar passenger docket',0);assert.equal(p.campaign.marker().label,'Return the signed public docket');
 click('Tessivar passenger docket');assert.match(line,/Glassmere/);assert.ok(!opts.some(o=>o.f));
 click('Charter courier office');const returnDocket=opts[0].f;
 G.zone=HORBIT;returnDocket();G.zone=HZONE;assert.equal(G.credits,courierFunds);
 returnDocket();returnDocket();assert.equal(G.credits,courierFunds+160);
 assert.equal(G.flags.habes.civic.dispatch.day,courierDay);assert.equal(G.flags.habes.civic.dispatch.stage,4);
 click('Charter courier office');assert.ok(!opts.some(o=>o.f));assert.equal(G.credits,courierFunds+160);
 const paidCivic=G.flags.habes.civic;

 Date.now=()=>(courierDay+1)*86_400_000+86_399_999;
 click('Charter courier office',0);click('Aulren service desk',0);click('Tessivar passenger docket',0);
 click('Charter courier office');const expiredDocket=opts[0].f,priorSaves=saves;
 Date.now=()=>(courierDay+2)*86_400_000;
 expiredDocket();assert.equal(G.credits,courierFunds+160,'yesterday’s open dialogue does not pay after UTC rollover');
 assert.equal(G.flags.habes.civic.dispatch.stage,3);assert.equal(saves,priorSaves,'expired selection does not write a save');
 click('Charter courier office',0);assert.equal(G.flags.habes.civic.dispatch.day,courierDay+2);
 G.flags.habes.civic=paidCivic;
}finally{Date.now=realNow;}
assert.ok(merchant('habes-quiet-isle-salon'));
const table=newGarden();for(const i of [1,0,2,3,5,4,6,7,9,8,10,11,13,12,14,15])assert.ok(gardenMove(table,i));assert.ok(table.done&&table.score[0]>table.score[1]);const leisureFunds=G.credits;assert.ok(settleHabesGarden(table));assert.equal(settleHabesGarden(table),false);assert.equal(settleHabesGarden(table,'Aulren Terrace'),false,'same first-win reward across both venues');assert.equal(G.credits,leisureFunds+60);
for(const decision of Object.keys(SETTLEMENTS)){let c={};for(const [a,b] of [['accept'],['paper',0],['paper',1],['paper',2],['resolve',decision],['close'],['liaison','guide']]){c=civicAction(c,a,b,99);assert.ok(c,a);}
 assert.equal(c.mediation.stage,4);assert.equal(c.mediation.resolution,decision);assert.equal(c.liaison,'guide');
}
let day={};for(const a of ['dispatch-accept','dispatch-aulren','dispatch-tessivar','dispatch-return']){day=civicAction(day,a,null,99);assert.ok(day,a);}
assert.equal(civicAction(day,'dispatch-return',null,99),null);assert.equal(civicAction(day,'dispatch-accept',null,98),null);assert.equal(dispatchView(day.dispatch,100).stage,0);
assert.equal(civicAction(day,'dispatch-accept',null,100).dispatch.stage,1);
assert.equal(cleanCivic({mediation:{stage:4,papers:0,resolution:'pool'}}).mediation.stage,1);
click('Visit Glassmere garden residence');assert.match(opts[0].t,/1400/);
const money=G.credits;assert.ok(buyResidence('habes-glassmere-residence'));assert.equal(G.credits,money-1400);assert.ok(owned('habes-glassmere-residence'));assert.equal(buyResidence('habes-glassmere-residence'),false);
assert.ok(buyResidence('habes-silverfall-suite'));assert.ok(buyResidence('habes-tessivar-berth'));G.credits+=5000;assert.ok(buyResidence('zenith'));assert.ok(buyResidence('sump'));assert.ok(homes().own.includes('zenith')&&homes().own.includes('sump'));assert.equal(registerResidence({id:'zenith',name:'duplicate',zone:'space',price:1,blurb:'x'}),false);
G.credits+=7000;
click('Glassmere transport office',0);assert.ok(G.flags.habes.ground['glassmere-car']);assert.equal(G.vehicles.length,1);
assert.ok(merchant('habes-glassmere-stores'));assert.ok(saves>=10);
const copied=upgrade({v:2,story:0,flags:JSON.parse(JSON.stringify(G.flags)),last:'glassmere',lastZone:HZONE,owned:['kestrel']},VEH);assert.equal(cleanHabes(copied.flags.habes).choice,'audit');assert.equal(cleanHabes(copied.flags.habes).civic.mediation.resolution,'pool');assert.equal(cleanHabes(copied.flags.habes).civic.dispatch.stage,4);assert.equal(cleanHabes(copied.flags.habes).civic.reception.choice,'separate');
nudge('tamsin',12,'fixture-veyra-contact');const roster=knownContacts();
assert.ok(roster.some(c=>c.world==='Habes'&&c.name==='Dara Vos'&&c.value===value('habes-dara')));
assert.ok(roster.some(c=>c.world==='Veyra'&&c.name==='Tamsin'));
const savedRoster=knownContacts(upgrade({v:2,story:0,flags:JSON.parse(JSON.stringify(G.flags)),owned:['kestrel']},VEH).flags);
assert.deepEqual(savedRoster,roster);
p.unload();assert.equal(handles.length,0);assert.equal(zoneRoot(HZONE).children.length,0);p.load();assert.equal(handles.length,count+1);p.unload();
G.zone=HORBIT;assert.deepEqual(knownContacts(),roster);G.places=[];o.init();o.init();assert.equal(G.places.length,3);const station=G.places[0];assert.equal(savedPlace(G.places,station.id,HORBIT),station);assert.equal(groundAt(station.pads[0].x,station.y+1,station.pads[0].z),station.y);o.setGlobePresentation(false);o.load();o.load();assert.equal(handles.length,5+3+5+4);assert.equal(zoneRoot(HORBIT).getObjectByName('local-planet-globe'),undefined,'private arrival has no local globe');o.setGlobePresentation(true);assert.ok(zoneRoot(HORBIT).getObjectByName('local-planet-globe'));assert.equal(handles.length,5+3+5+4);
const stores=handles.find(h=>h.label==='Browse Marrowlight Passenger Stores');
const driftStore=handles.find(h=>h.label==='Browse Threadneedle Stores');
const dispatch=handles.find(h=>h.label==='Read Threadneedle Light dispatch');
const drift=G.places.find(p=>p.id==='threadneedle-light');
for(const h of [stores,driftStore,dispatch]){
 assert.ok(solid(h.pos.x,h.pos.y+.6,h.pos.z-2.4,.32,.5).length,'solid counter behind the service prompt');
}
const walk=(body,to)=>{
 const delta=to.clone().sub(body.p);delta.y=0;
 const n=Math.ceil(delta.length()*12);
 if(!n)return;
 body.v.copy(delta).multiplyScalar(60/n);
 for(let i=0;i<n;i++){
  body.v.y=-22/60;
  moveBody(body,1/60);
  assert.ok(body.ground&&Math.abs(body.p.y-to.y)<.06,'level walk under native collision');
 }
 assert.ok(body.p.distanceTo(to)<.12,'walk reached its arrival target');
};
const arrivalWalk=(port,handle)=>{
 const craft={type:'kestrel',D:VEH.kestrel,zone:HORBIT,pos:port.pads[0].clone(),q:new THREE.Quaternion(),parked:true};
 craft.pos.y+=craft.D.rest;setBox(craft);
 G.vehicles.push(craft);
 const start=port.pads[0].clone().add(V3(-4.9,0,0));
 const corner=start.clone().add(V3(0,0,-13));
 assert.ok(start.distanceTo(corner)+corner.distanceTo(handle.pos)<35,'service is within a 35 m walking route');
 const body={p:start.clone(),v:V3(),w:.32,h:1.75,ground:true};
 for(const next of [corner,handle.pos]){
  for(let i=0;i<=20;i++){
   const pos=body.p.clone().lerp(next,i/20);
   assert.equal(groundAt(pos.x,pos.y+2,pos.z),pos.y);
   assert.equal(solid(pos.x,pos.y+1,pos.z,.36,.8).length,0,'arrival aisle clears counter and parked Kestrel');
  }
  walk(body,next);
 }
 G.player.pos.copy(body.p).y+=1.1;
 G.docked=port.id;
 handle.f();
 walk(body,corner);walk(body,start);
 G.vehicles.pop();
};
const receipts=[];
for(const [port,handle,id] of [[station,stores,'marrowlight-passenger-stores'],[drift,driftStore,'threadneedle-stores']]){
 arrivalWalk(port,handle);
 assert.equal(shop,id);
 assert.deepEqual(merchant(id).spot,handle.pos.toArray());
 assert.deepEqual(merchant(id).services,['repair','craft']);
 const offer=listing(id).find(q=>q.id==='repair_kit');
 const fundsBefore=G.credits;
 assert.ok(buy(id,offer.key).ok,'existing checkout at the relocated counter');
 assert.equal(G.credits,fundsBefore-offer.price);
 assert.equal(listing(id).find(q=>q.key===offer.key).left,offer.left-1);
 receipts.push({id,key:offer.key,left:offer.left-1});
}
arrivalWalk(drift,dispatch);
assert.equal(G.flags.orbitalOps[HORBIT]['lantern-buoy'],1);
const buoy=o.chart().places.find(p=>p.id==='lantern-buoy');
assert.ok(buoy?.arrival);
G.mode='fly';
G.veh={zone:HORBIT,D:{space:true},pos:buoy.p.clone(),vel:V3()};
o.update(1/60);
handles.find(h=>h.label==='Recover the manifest').f();
assert.equal(G.flags.orbitalOps[HORBIT]['lantern-buoy'],3);
G.mode='foot';
o.update(1/60);
arrivalWalk(drift,dispatch);
assert.equal(G.flags.orbitalOps[HORBIT]['lantern-buoy'],4);
const desk=handles.find(h=>h.label==='Passenger witness desk'),clock=handles.find(h=>h.label==='Read passenger clock');assert.ok(desk&&clock);
G.docked=station.id;G.player.pos.copy(desk.pos);const funds=G.credits;desk.f();assert.equal(G.credits,funds);
G.mode='fly';G.veh={zone:HORBIT,D:{space:true},pos:clock.pos.clone(),vel:V3(60,0,0)};clock.f();assert.equal(G.flags.orbitalOps?.[HORBIT]?.['passenger-clock'],undefined);
G.veh.vel.set(0,0,0);clock.f();assert.equal(G.flags.orbitalOps[HORBIT]['passenger-clock'],4);G.mode='foot';G.player.pos.copy(desk.pos);desk.f();desk.f();assert.equal(G.credits,funds+350);
const manifest=handles.find(h=>h.label==='Read the Amber Sill passenger manifest'),transfer=handles.find(h=>h.label==='Marrowlight diplomatic register'),yacht=G.places[1];
for(const h of [manifest,transfer]){assert.equal(groundAt(h.pos.x,h.pos.y+2,h.pos.z),h.pos.y);assert.equal(solid(h.pos.x,h.pos.y+1,h.pos.z,.32,.8).length,0);}
const copyFunds=G.credits;G.player.pos.copy(transfer.pos);transfer.f();assert.equal(G.credits,copyFunds);
G.docked=yacht.id;G.player.pos.copy(manifest.pos);manifest.f();assert.equal(G.flags.orbitalOps[HORBIT]['amber-sill-manifest'],4);
G.docked=station.id;G.player.pos.copy(transfer.pos);transfer.f();transfer.f();assert.equal(G.credits,copyFunds+290);
arrivalWalk(station,desk);
G.player.pos.copy(transfer.pos);transfer.f();
let fileAudit=opts.find(q=>q.t==='File the public passage audit').f;
const auditSaves=saves;
G.player.pos.x+=10;fileAudit();assert.equal(saves,auditSaves);
G.player.pos.copy(transfer.pos);
// Actual zone unload/load invalidates its callback even when flags and location
// still match. A visual-only globe transition must *not* invalidate a fresh one.
const staleAudit=fileAudit;o.unload();o.load();staleAudit();assert.equal(saves,auditSaves,'old mounted audit callback denied after full orbit reentry');
const currentTransfer=handles.find(h=>h.label==='Marrowlight diplomatic register');assert.ok(currentTransfer);currentTransfer.f();fileAudit=opts.find(q=>q.t==='File the public passage audit').f;
o.setGlobePresentation(false);assert.equal(zoneRoot(HORBIT).getObjectByName('local-planet-globe'),undefined);fileAudit();fileAudit();assert.equal(saves,auditSaves+1,'live receipt survives presentation-only suspension exactly once');o.setGlobePresentation(true);assert.equal(handles.length,5+3+5+4);
assert.equal(G.credits,copyFunds+290,'archival audit cannot repay previous dispatches');
const auditId='habes-public-passage-audit';
const disk=new Map();
const storage={getItem:key=>disk.get(key)??null,setItem:(key,value)=>disk.set(key,value)};
const save=stow({v:2,story:1,flags:G.flags,credits:G.credits,cargo:G.cargo,owned:['kestrel'],
 rpgx:{journal:journalSave(),rpg:rpgSave()},last:station.id,lastZone:HORBIT});
assert.ok(createSaves({ls:storage,ships:VEH}).write(1,save));
const roundtrip=createSaves({ls:storage,ships:VEH}).read(1);
assert.equal(roundtrip.flags.orbitalOps[HORBIT][auditId],4);
assert.equal(roundtrip.credits,G.credits);
assert.equal(roundtrip.last,station.id);
G.flags=roundtrip.flags;G.credits=roundtrip.credits;G.cargo=roundtrip.cargo||{};
rpgLoad(roundtrip.rpgx.rpg);journalLoad(roundtrip.rpgx.journal);
assert.ok(unlocked(auditId),'the audit unlocks a lasting journal/Codex entry');
assert.equal(G.journal.log.filter(q=>q.text.includes('Filed the public passage audit')).length,1);
for(const {id,key,left} of receipts)assert.equal(listing(id).find(q=>q.key===key).left,left,'each counter retains its own stock receipt');
const restoredFunds=G.credits;
transfer.f();fileAudit();
assert.equal(G.credits,restoredFunds);
assert.equal(saves,auditSaves+1,'reload and stale archive option do not save a duplicate consequence');
G.api.spawnShips=spawnShips;G.api.removeEnts=removeEnts;
const background=spawnShips('shuttle','civil',4,station.pos.clone().add(V3(0,2000,0)),{passive:true});
o.ambient(station.pos,G.ents);
assert.deepEqual(G.ents,background,'Habes traffic respects four civilians already present');
removeEnts(background);
const seenLanes=new Set();
for(const port of G.places){
 o.ambient(port.pos,G.ents);
 const arrival=G.ents.at(-1);
 assert.ok(arrival.passive&&arrival.dest&&arrival.zone===HORBIT);
 seenLanes.add(arrival.name);
 const initial=G.ents.length;
 o.ambient(port.pos,G.ents);assert.equal(G.ents.length,initial,'one active ship per traffic lane');
 for(let i=0;i<=32;i++){
  const q=arrival.pos.clone().lerp(arrival.dest,i/32);
  assert.equal(solid(q.x,q.y,q.z,arrival.r).length,0,'civilian route clears world solids');
 }
}
assert.equal(seenLanes.size,3);
const finished=G.ents[0];finished.mission=true;finished.arrived=true;
o.ambient(drift.pos,G.ents);
assert.ok(finished.removed&&!finished.group.parent&&!G.ents.includes(finished),'arrived mission-tagged civilian ship cleaned up');
o.refresh();
assert.equal(G.ents.length,0);
o.ambient(station.pos,G.ents);
// Two real dispatches exercise both branches with an immediate actual
// save callback, withdrawal, stale offered day, an active midnight crossing,
// and a full slot reopen between the shuttle stamp and receiving desk.
const actualNow=Date.now;
const baseDay=dayKey(),countSave=G.api.save;
const capturePassage=()=>stow({...save,flags:G.flags,credits:G.credits,cargo:G.cargo,
 rpgx:{journal:journalSave(),rpg:rpgSave()}});
G.api.save=()=>{countSave();assert.ok(createSaves({ls:storage,ships:VEH}).write(1,capturePassage()));};
const savedPassage=()=>{
 const got=createSaves({ls:storage,ships:VEH}).read(1);
 assert.deepEqual(got.flags.habesPassage,G.flags.habesPassage);
 assert.equal(got.credits,G.credits);
 assert.equal(got.rpgx.rpg.xp,rpgSave().xp);
 assert.deepEqual(got.rpgx.journal,journalSave());
 assert.deepEqual(got.flags.rel,G.flags.rel);
 return got;
};
const resumePassage=()=>{
 const got=savedPassage();
 G.flags=got.flags;G.credits=got.credits;G.cargo=got.cargo||{};
 rpgLoad(got.rpgx.rpg);journalLoad(got.rpgx.journal);
 return got;
};
try{
  for(let n=0;n<2;n++){
    const startDay=baseDay+n*3;Date.now=()=> (startDay-1)*86400000+60000;
    G.mode='foot';
    const board=handles.find(h=>h.label==='Ask about Open Passage Dispatch');
    if(!n){
      // Offer belongs to yesterday. A click after midnight must not take
      // a different route behind the player's still-presented choice.
      arrivalWalk(station,board);const stale=opts.find(q=>q.t.startsWith('Accept:')).f,prior=saves;
      const before=JSON.stringify(capturePassage());
      Date.now=()=>startDay*86400000+60000;stale();
      assert.equal(saves,prior);assert.equal(JSON.stringify(capturePassage()),before);
      arrivalWalk(station,board);opts.find(q=>q.t.startsWith('Accept:')).f();savedPassage();
      arrivalWalk(station,board);const withdraw=opts.find(q=>q.t==='Withdraw dispatch').f;
      const money=G.credits,xp=rpgSave().xp,withdrawSaves=saves;
      withdraw();withdraw();assert.equal(saves,withdrawSaves+1);
      assert.equal(G.flags.habesPassage.stage,0);assert.equal(G.credits,money);assert.equal(rpgSave().xp,xp);
      assert.equal(o.operations.marker(),null);resumePassage();assert.equal(G.flags.habesPassage.stage,0);
    }else Date.now=()=>startDay*86400000+60000;
    arrivalWalk(station,board);
    const accept=opts.find(q=>q.t.startsWith('Accept:')).f,acceptSaves=saves;
    accept();accept();assert.equal(saves,acceptSaves+1);savedPassage();
    const active=G.flags.habesPassage;
    const route=active.day%2,receiver=[drift,yacht][route];
    assert.equal(active.stage,1);
    const hold=o.chart().places.find(q=>q.id==='habes-public-transfer-hold');
    assert.equal(o.operations.marker().pos,hold.p);
    assert.equal(solid(hold.p.x,hold.p.y,hold.p.z,12).length,0);
    o.refresh();o.ambient(hold.p,G.ents);
    const shuttle=G.ents.find(e=>e.habesTransfer);
    assert.ok(shuttle?.passive);
    G.mode='fly';G.veh={zone:HORBIT,D:VEH.kestrel,pos:shuttle.pos.clone().add(V3(0,0,50)),vel:V3(49,0,0)};
    o.update(1/60);
    const hail=handles.find(h=>h.label==='Hail the garden shuttle for transfer');
    assert.equal(hail.zone,HORBIT);
    const hailSaves=saves;hail.f();assert.equal(G.flags.habesPassage.stage,1);assert.equal(saves,hailSaves);
    G.veh.vel.set(0,0,0);hail.f();hail.f();
    assert.equal(G.flags.habesPassage.stage,2);assert.equal(saves,hailSaves+1);savedPassage();
    o.ambient(hold.p,G.ents);
    assert.ok(!shuttle.habesTransfer&&!shuttle.dest.equals(hold.p),'shuttle resumes its lane after transfer');
    resumePassage();
    assert.equal(G.flags.habesPassage.stage,2);
    if(!n)Date.now=()=> (startDay+1)*86400000+60000;
    assert.equal(G.flags.habesPassage.day,startDay,'an active route keeps its original offered day past midnight');
    G.mode='foot';
    const desks=handles.filter(h=>h.label==='Civilian dispatch receiving desk');
    const receivingSaves=saves;
    arrivalWalk([yacht,drift][route],desks[1-route]);
    assert.equal(G.flags.habesPassage.stage,2,'wrong station cannot countersign');assert.equal(saves,receivingSaves);
    arrivalWalk(receiver,desks[route]);
    assert.equal(G.flags.habesPassage.stage,3);assert.equal(saves,receivingSaves+1);resumePassage();
    arrivalWalk(station,board);
    const settle=opts.find(q=>q.t==='File the signed receipt').f;
    const reward=G.credits,xp=rpgSave().xp,settleSaves=saves;
    settle();settle();accept();
    assert.equal(saves,settleSaves+1);assert.equal(G.credits,reward+[210,180][route]);assert.equal(rpgSave().xp,xp+45);
    assert.equal(G.flags.habesPassage.delivered,n+1);
    assert.equal(G.flags.habesPassage.day,dayKey(),'settlement consumes the actual current day');
    assert.ok(unlocked('habes-bonded-passage'));
    const settled=resumePassage();assert.equal(settled.flags.habesPassage.delivered,n+1);
    settle();assert.equal(saves,settleSaves+1);
    assert.equal(o.operations.marker(),null);
    arrivalWalk(station,board);
    assert.ok(!opts.some(q=>q.t.startsWith('Accept:')),'one payout per UTC day');
  }
  assert.equal(value('habes-ellin'),12);
  assert.ok(unlocked('habes-bonded-passage'));
  const settledCredits=G.credits;
  resumePassage();
  assert.equal(G.flags.habesPassage.delivered,2);
  assert.equal(G.credits,settledCredits);
  assert.equal(value('habes-ellin'),12);
  assert.ok(unlocked('habes-bonded-passage'));
  o.refresh();
  arrivalWalk(station,handles.find(h=>h.label==='Ask about Open Passage Dispatch'));
  assert.ok(!opts.some(q=>q.t.startsWith('Accept:')));
  assert.equal(o.operations.marker(),null);
  console.log('Habes Passage: immediate Format 2 callback saves, both actual routes, stale day, withdrawal, midnight continuation and current-day settlement, saved XP/credits/contact/Codex, duplicate refusal.');
}finally{Date.now=actualNow;G.api.save=countSave;}
let disposedInstances=0;
const fleetMeshes=zoneRoot(HORBIT).children.find(group=>group.children.length===6&&group.children.every(mesh=>mesh.isInstancedMesh))?.children;
assert.ok(fleetMeshes,'all three fleet classes mounted lit and glow instances');
for(const mesh of fleetMeshes)mesh.addEventListener('dispose',()=>disposedInstances++);
assert.equal(fleetMeshes.length,6);
const moons = () => zoneRoot(HORBIT).getObjectByName('local-planet-globe')?.children.find(mesh => mesh.isInstancedMesh);
const firstMoons = moons();
assert.ok(firstMoons, 'the actual orbit mounts instanced moons');
let moonDisposals = 0;
firstMoons.addEventListener('dispose', () => moonDisposals++);
o.unload();assert.equal(handles.length,0);assert.equal(G.ents.length,0);
assert.equal(disposedInstances,6,'all fleet instance buffers are disposed');
assert.equal(moons(), undefined, 'departure detaches the globe');
o.load();assert.equal(handles.length,5+3+5+4);
const secondMoons = moons();
assert.ok(secondMoons && secondMoons !== firstMoons, 'return mounts fresh moon instances');
secondMoons.addEventListener('dispose', () => moonDisposals++);
o.unload();o.unload();assert.equal(handles.length,0);
console.log('Habes orbit: both merchant receipts, audit journal and Codex survived a real save-slot reopen; four-civilian cap, refresh and instance disposal passed.');
const {applyHabesMarketTerms}=await import('../js/habes-story.js');const economy=await import('../js/economy.js');
for(const choice of Object.keys(CHOICES)){let s={};for(const [action,arg] of [['accept'],['read',0],['read',1],['hearing'],['read',2],['read',3],['compact'],['choice',choice],['close']])s=act(s,action,arg);assert.equal(s.step,7);assert.equal(s.choice,choice);const flags={habes:s};applyHabesMarketTerms(flags,s);applyHabesMarketTerms(flags,s);assert.equal(Object.keys(flags.econ.lasting).length,3);assert.deepEqual(Object.values(flags.econ.lasting).map(q=>q.mul),({audit:[.90,.98,.98],joint:[.98,.90,.96],crown:[.96,.98,.90]})[choice]);const restored=upgrade({v:2,story:0,flags:JSON.parse(JSON.stringify(flags)),last:'glassmere',lastZone:HZONE},VEH);assert.equal(restored.flags.habes.choice,choice);assert.equal(Object.keys(restored.flags.econ.lasting).length,3);assert.ok(economy.buyPrice(restored.flags,'habes-glassmere-stores','silk')<=economy.buyPrice({},'habes-glassmere-stores','silk'));}
assert.equal(cleanHabes({step:7,evidence:0,choice:'audit'}).step,1);
// Strict decode real integrated catalog leases and verify late/fallback cleanup.
const lib=createAssetLibrary({root:new URL('../',import.meta.url),fetcher:async url=>{const b=await readFile(new URL(url));return new Response(b,{status:200});},budget:{bytes:8*1024*1024,triangles:150000}});
const root=new THREE.Group(),fallbacks=new Map(HABES_MODELS.map(m=>[m.id,new THREE.Group()]));let acquired=[],released=[];
const {acquireRegional}=await import('../js/asset-library.js');
const {HABES_VARIANTS}=await import('../js/regional-asset-variants.js');
const acquireHabes=acquireRegional(HABES_VARIANTS,lib.get,{listing:lib.listing});
const dressing=createHabesDressing(root,async id=>{const l=await acquireHabes(id);assert.equal(l.variant.id,HABES_VARIANTS[id]);acquired.push(id);const release=l.release;return {...l,release(){release();released.push(id);}};},fallbacks);
for(const m of HABES_MODELS){dressing.update(V3(...m.at));for(let i=0;i<80&&!acquired.includes(m.id);i++)await new Promise(r=>setTimeout(r,10));assert.ok(acquired.includes(m.id),m.id);assert.equal(fallbacks.get(m.id).visible,false);}
dressing.dispose();await new Promise(r=>setTimeout(r,20));assert.equal(root.children.length,0);assert.equal(acquired.length,released.length);assert.ok([...fallbacks.values()].every(f=>f.visible));
const lateRoot = new THREE.Group(), firstPlacement = V3(...HABES_MODELS[0].at);
let cancelledAcquisitions = 0;
const cancelled = createHabesDressing(lateRoot, () => {
  cancelledAcquisitions++;
  throw new Error('cancelled request started');
});
cancelled.update(firstPlacement);
cancelled.dispose();
await Promise.resolve();
assert.equal(lateRoot.children.length, 0);
const inFlight = [];
const late = createHabesDressing(lateRoot, id => {
  let finish, released;
  const gate = new Promise(resolve => { finish = resolve; });
  const retired = new Promise(resolve => { released = resolve; });
  const lease = gate.then(() => acquireHabes(id)).then(result => ({
    ...result,
    release() { result.release(); released(result.scene); },
  }));
  inFlight.push({ finish, retired });
  return lease;
});
late.update(firstPlacement);
await Promise.resolve();
assert.ok(inFlight.length > 0, 'at least one regional lease request started');
late.dispose();
for (const { finish } of inFlight) finish();
const lateScenes = await Promise.all(inFlight.map(({ retired }) => retired));
assert.ok(lateScenes.every(scene => !scene.parent));
assert.equal(lateRoot.children.length, 0);
const assetUsageAfterDeparture = lib.usage();
const shell=await import('../js/habes-scene.js');const geom=shell.buildHabesScene();const terrain=geom.group.getObjectByName('Habes ground');const coast=terrain.geometry.attributes.position;let seabed=0;for(let i=0;i<coast.count;i++){const x=coast.getX(i),z=coast.getZ(i),r=Math.hypot(x,z),y=coast.getY(i);if(r<=840)assert.ok(Math.abs(y-homeHeight(x,z))<.0001&&y<=height(x,z)+.0001); /* the mole's own deck lies over this ground */if(r>=1000){assert.ok(y<-18,'visual terrain finishes beneath ocean');seabed++;}}assert.ok(seabed>1000,'rounded coastal shelf continues beyond fence');const sky=geom.group.children.find(q=>q.geometry?.type==='SphereGeometry');assert.match(sky.material.vertexShader,/gl_Position=p\.xyww/,'drawn at the far plane, so no clip distance cuts it');assert.equal(sky.material.depthWrite,false);assert.equal(p.localSky,true);{const up=V3(0,1,0),hor=geom.sky.colors.hor;assert.equal(geom.sky.set({day:1,sun:up}),0);const noon=hor.g;assert.equal(geom.sky.set({day:0,sun:up}),1);assert.ok(hor.g<noon/8,'night sky is dark');geom.sky.set({day:1,sun:up});assert.equal(hor.g,noon,'and day returns unchanged');}let draws=0,tris=0;geom.group.traverse(m=>{if(m.isMesh){draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});assert.ok(draws<=25&&tris<=100000);
const releases = new Map();
geom.group.traverse(mesh => { if (mesh.isMesh) releases.set(mesh.geometry, 0); });
const surfaceGeometryBytes = Array.from(releases.keys()).reduce((sum, geometry) => sum +
  (geometry.index?.array.byteLength ?? 0) +
  Object.values(geometry.attributes).reduce((bytes, attribute) => bytes + attribute.array.byteLength, 0), 0);
releases.set(terrain.material, 0);
for (const resource of releases.keys()) resource.addEventListener('dispose', () => releases.set(resource, releases.get(resource) + 1));
const colliders = geom.boxes.length;
geom.dispose();
const firstSceneRelease = Array.from(releases.values());
const terrainDisposals = releases.get(terrain.geometry);
geom.dispose();
const disposal = {moonDisposals, cancelledAcquisitions, assetUsageAfterDeparture,
  terrainDisposals, surfaceResources: releases.size};
console.log(JSON.stringify({habesShellDraws:draws,habesShellTriangles:tris,colliders,surfaceGeometryBytes,disposal}));
assert.equal(moonDisposals, 2, 'each orbit visit releases its moon instance buffer');
assert.equal(cancelledAcquisitions, 0, 'departure before the queued request skips the acquisition');
assert.deepEqual(assetUsageAfterDeparture, { bytes: 0, triangles: 0, loading: 0, queued: 0 });
assert.ok(firstSceneRelease.every(count => count === 1), 'surface-owned geometry and terrain material released once');
assert.deepEqual(Array.from(releases.values()), firstSceneRelease, 'repeat disposal does not release the same resources again');
console.log('Habes: playable terrain/clearance, normal dialogue handles, all three campaign endings, commerce registration, residence, runabout, save, orbital docking and disposal pass');
