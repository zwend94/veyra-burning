import { acquireRegional } from './asset-library.js';
import { ELYNDRA_VARIANTS } from './regional-asset-variants.js';
import { orbitDressing } from './orbit-dressing.js';
// Elyndra's independent orbit uses the common facility, chart and orbit operation interfaces.
import { G, THREE, V3, Kit } from './core.js';
import { zoneRoot, addProvider } from './world.js';
import { buildCapital } from './capitals.js';
import { registerOrbit } from './universe.js';
import { mountOrbitGlobe } from './celestial-view.js';
import { makeDockPlace, chartFacility } from './orbit-facilities.js';
import { createOrbitalOperations } from './orbital-activities.js';
import { registerMerchant } from './merchants.js';
import { operationStage } from './orbital-ledger.js';
import { CODEX,unlock,unlocked,note } from './journal.js';
import { ui } from './ui.js';
import { CENTER,EORBIT } from './elyndra-data.js';
const at=(x,y,z)=>[CENTER[0]+x,CENTER[1]+y,CENTER[2]+z];
const assets={}, details={}, root=zoneRoot(EORBIT);
const defs=[{id:'open-water-station',name:'Open Water Observatory',p:at(-2000,800,6900),type:'tender',blurb:'Public ocean-observation station, merchant counter and survey fleet dock.'},{id:'chart-assembly',name:'Chart Assembly',p:at(4200,-400,8500),type:'tender',blurb:'Independent survey archive and civilian supply depot.'}];
// Existing public civilian hulls, with different work at the two native
// research stations. Four distinct lane heights keep the capped traffic apart.
const archiveDock=defs[1].id,A=defs[1].p;
// Existing Chart Assembly shop moves beside the arrival bay, opposite its
// public archive. The original Zenith module uses Elyndra's regional finish.
export const CHART_SUPPLY_ROW=Object.freeze({id:'zenith-retail-counter',at:[A[0]+14,A[2]+12],y:A[1]-49,turn:0,range:32,solid:false});
const supplySpot=d=>d.id===archiveDock?[CHART_SUPPLY_ROW.at[0],CHART_SUPPLY_ROW.y,CHART_SUPPLY_ROW.at[1]+6]:[d.p[0]+8,d.p[1]-49,d.p[2]-59];
const trafficRoutes={
 'open-water-station':[['freighter','Oceanographic tender'],['shuttle','Reef sample shuttle'],['barge','Instrument barge'],['shuttle','Coastal survey shuttle']],
 'chart-assembly':[['shuttle','Public archive courier'],['freighter','Survey freight'],['barge','Calibration barge'],['shuttle','Exchange passenger shuttle']],
};
for(const d of defs)registerMerchant({id:d.id+'-supply',name:d.name+' Supply',spec:'orbital',place:d.id,zone:EORBIT,world:'elyndra',spot:supplySpot(d),faction:'traders',purse:1400,buys:['material','utility','component','salvage'],stock:[['repair_kit',5],['shield_cell',3],['boost_charge',4],['circuit',6]],services:['repair','craft']});
const survey=createOrbitalOperations({zone:EORBIT,dock:defs[0].id,desk:defs[0].name,counter:p=>V3(p.pos.x-10,p.y,p.pos.z+25),peaceful:true,contract:{id:'ocean-drift',title:'Ocean Drift',name:'Released sensor canister',p:at(-3700,700,9800)},sites:[{id:'cloud-reading',name:'Cloud Reading',p:at(2500,750,7800),verb:'Read the Cloud Reading',xp:45,discovery:'Wind records from the most recent passage; one instrument is out of calibration.'},{id:'reef-lens',name:'Reef Lens',p:at(-1800,-800,11400),verb:'Read the Reef Lens',xp:45,discovery:'Seafloor charts, published with vulnerable habitat coordinates withheld.'}],reward:{credits:540,xp:90,faction:'traders',standing:2},briefing:'A sensor canister drifted off the survey lane. Return its reading, not an interpretation.'});
// The independent archive is a real public service, not a second survey
// mission. It reads only earned observations from the existing orbital ledger.
const archiveId='chart-assembly-comparison';
export const CHART_ARCHIVE_ROW=Object.freeze({id:'command-console',at:[A[0]-15,A[2]+15.6],y:A[1]-49,turn:0,range:32,solid:false});
const archiveAt=V3(CHART_ARCHIVE_ROW.at[0],CHART_ARCHIVE_ROW.y,CHART_ARCHIVE_ROW.at[1]+2.4);
const publicRecords=['cloud-reading','reef-lens'];
CODEX[archiveId]={id:archiveId,cat:'places',title:'Chart Assembly · independent comparison',text:'The public comparison keeps the cloud calibration warning beside the reef survey. The readings cover different observations, not one conclusion. Vulnerable habitat coordinates remain withheld.'};
const hasRecord=id=>operationStage(G.flags,EORBIT,id)===4;
const atArchive=()=>!G.prologueActive&&G.zone===EORBIT&&G.mode==='foot'&&G.player?.alive&&G.api.dockedAt()===archiveDock&&G.player.pos.distanceTo(archiveAt)<4;
function archiveDialog(){
 if(!atArchive())return;
 const chart=survey.chart().filter(q=>publicRecords.includes(q.id)),complete=publicRecords.every(hasRecord),filed=unlocked(archiveId);
 const opts=chart.filter(q=>!hasRecord(q.id)).map(q=>({t:'Mark '+q.name,f:()=>{
  if(!atArchive()||hasRecord(q.id))return;
  G.waypoint={zone:EORBIT,pos:q.p.clone(),label:q.name};ui.toast('Waypoint: '+q.name,'info');archiveDialog();
 }}));
 if(complete&&!filed)opts.push({t:'File the independent comparison',f:()=>{
  if(!atArchive()||!publicRecords.every(hasRecord)||!unlock(archiveId))return;
  note('Chart Assembly filed an independent comparison, retaining the calibration warning and public habitat redactions.');G.api.save();archiveDialog();
 }});
 opts.push({t:'Leave'});
 ui.choose({name:'Chart Assembly',sub:'Public survey archive',text:[...chart.map(q=>q.name+': '+(hasRecord(q.id)?'Observation received.':'No observation received; the registered prospect can be marked for a visit.')),
  filed?'The independent comparison is in your Codex.':complete?'Both observations are present. File a cautious comparison without publishing vulnerable habitat coordinates.':'Bring both independent observations before filing a comparison.'],opts});
}
// Original monitoring skiffs are small, distant civilian scenery alongside
// research facilities, never flight-controlled craft or dockable chart points.
export const ELYNDRA_ORBIT_MODELS=Object.freeze([
 {id:'elyndra-monitoring-skiff',at:[CENTER[0]-2650,CENTER[2]+6650],y:CENTER[1]+960,turn:1,range:1500,solid:false},
 {id:'elyndra-monitoring-skiff',at:[CENTER[0]+4800,CENTER[2]+8750],y:CENTER[1]-260,turn:3,range:1500,solid:false},
 {id:'cargo-tug',at:[CENTER[0]+4850,CENTER[2]+8250],y:CENTER[1]-240,turn:3,range:2100}
]);
export function registerElyndraOrbit(makeGlobe){
 const globe=mountOrbitGlobe(root,makeGlobe);
 let mounted=false,handles=[],traffic=[],next=0,archiveFallback,supplyFallback,generation=0;
 const acquire=acquireRegional(ELYNDRA_VARIANTS);
 const dressing=orbitDressing(EORBIT,ELYNDRA_ORBIT_MODELS,{acquire}),archiveDressing=orbitDressing(EORBIT,[CHART_ARCHIVE_ROW,CHART_SUPPLY_ROW],{acquire});
 const showing=row=>archiveDressing.placed?.group.children.some(m=>m.visible&&m.userData.placementId===row.id&&m.position.x===row.at[0]&&m.position.y===row.y&&m.position.z===row.at[1]);
 function init({linkNodes}={}){if(Object.keys(assets).length)return;
 for(const d of defs){const b=buildCapital(d.type),pos=V3(...d.p),g=new THREE.Group();g.position.copy(pos);g.add(b.fore,b.aft);root.add(g);
 const k=new Kit();for(const s of [-1,1]){k.box(s*126,18,-55,5,58,116,0x728b86);for(let j=0;j<5;j++)k.box(s*126,20+j*8,-55,6,1,118,0x77c9c2);}
 g.add(k.build({cast:false,receive:false}));const boxes=b.boxes.map(q=>({...q,x0:q.x0+pos.x,x1:q.x1+pos.x,y0:q.y0+pos.y,y1:q.y1+pos.y,z0:q.z0+pos.z,z1:q.z1+pos.z}));
 // The existing station mouth emitters hold a pedestrian-only field, as
 // at the other native orbital docks. Vehicle collision ignores foot boxes.
 const [mx,,mz]=b.dock.mouth,fy=b.dock.floorY;
 boxes.push({x0:pos.x+mx-44,x1:pos.x+mx+44,y0:pos.y+fy-1,y1:pos.y+fy+27,z0:pos.z+mz,z1:pos.z+mz+1.4,foot:true});
 for(const s of [-1,1])boxes.push({x0:pos.x+s*126-3,x1:pos.x+s*126+3,y0:pos.y-11,y1:pos.y+47,z0:pos.z-113,z1:pos.z+3});
 // One collision envelope independent of optional native model lease. Its
 // fallback is visible on missing/evicted loads, never a second usable desk.
 if(d.id===archiveDock){
  const x=CHART_ARCHIVE_ROW.at[0],y=CHART_ARCHIVE_ROW.y,z=CHART_ARCHIVE_ROW.at[1];
  boxes.push({x0:x-.7,x1:x+.7,y0:y,y1:y+1.4,z0:z-.262,z1:z+.366});
  const a=new Kit();a.box(-15,-48.45,15.6,1.4,1.1,.6,0x586f75,{flat:true});a.box(-15,-47.8,15.65,1.3,.4,.48,0x8bbdcc,{glow:1.2});
  archiveFallback=a.build({cast:false,receive:false});archiveFallback.name='Chart Assembly archive fallback';g.add(archiveFallback);
  // Exact registered retail envelope, shared by the actual lease and one
  // local non-duplicated collider; fallback remains walkable on failed loads.
  const [sx,sz]=CHART_SUPPLY_ROW.at,sy=CHART_SUPPLY_ROW.y;
  boxes.push({x0:sx-4.5,x1:sx+4.5,y0:sy,y1:sy+4,z0:sz-2,z1:sz+1.1});
  const b=new Kit();b.box(14,-47,11.55,8.45,3.85,2.9,0x7baba6,{flat:true});b.box(14,-45.8,13,7.2,.16,.08,0xb5e3dd,{flat:true,glow:1.1});
  supplyFallback=b.build({cast:false,receive:false});supplyFallback.name='Chart Assembly supply fallback';g.add(supplyFallback);
 }
 const c=assets[d.id]={id:d.id,name:d.name,type:d.type,faction:'civil',pos,group:g,fore:b.fore,aft:b.aft,dock:b.dock,boxes,r:230,defs:[],subs:[],alive:true,dying:0};
 const pl=makeDockPlace(EORBIT,d.id,c,d,{folk:0,lampColor:0x8ae3d5}); pl.links=linkNodes?linkNodes(pl.nodes,boxes,90):[];G.places.push(pl);details[d.id]=pl;
 addProvider(EORBIT,(x,z,r,out)=>{if(Math.abs(x-pos.x)<220+r&&Math.abs(z-pos.z)<250+r)out.push(...boxes);});
 }}
 function load(){if(mounted)return;mounted=true;const current=++generation;globe.load();survey.load();dressing.load();archiveDressing.load();handles.push(G.api.interact({zone:EORBIT,footOnly:true,pos:archiveAt,r:3.4,label:'Read Chart Assembly public archive',f:archiveDialog}));for(const d of defs){const p=V3(...supplySpot(d));handles.push(G.api.interact({zone:EORBIT,footOnly:true,pos:p,r:3.4,label:'Browse '+d.name+' Supply',f:()=>{
   if(G.api.dockedAt()!==d.id)return;
   if(d.id===archiveDock&&(!mounted||current!==generation||G.prologueActive||G.zone!==EORBIT||G.mode!=='foot'||!G.player?.alive||G.player.pos.distanceTo(p)>=3.8))return;
   G.api.shop(d.id+'-supply');
  }}));}}
 function clearTraffic(){const live=traffic.filter(e=>e.alive&&G.ents.includes(e));if(live.length)G.api.removeEnts(live);traffic=[];next=0;}
 function unload(){if(!mounted)return;mounted=false;globe.unload();survey.unload();dressing.unload();archiveDressing.unload();if(archiveFallback)archiveFallback.visible=true;if(supplyFallback)supplyFallback.visible=true;handles.forEach(h=>h.remove());handles=[];clearTraffic();}
 function ambient(p,civ){
  if(!mounted||G.prologueActive||G.zone!==EORBIT)return;
  // The shared ambient pass normally removes arrived non-mission craft first.
  // Also retire any still-listed local arrivals, never another system's actors.
  const arrived=traffic.filter(e=>e.alive&&G.ents.includes(e)&&e.arrived);
  if(arrived.length)G.api.removeEnts(arrived);
  traffic=traffic.filter(e=>e.alive&&G.ents.includes(e));
  if(civ.filter(e=>e.alive&&G.ents.includes(e)).length>=4||traffic.length>=4)return;
  const d=defs.find(q=>p.distanceToSquared(V3(...q.p))<2700**2);if(!d)return;
  const lanes=trafficRoutes[d.id],i=Array.from({length:lanes.length},(_,j)=>(next+j)%lanes.length).find(j=>!traffic.some(e=>e.elyndraLane===d.id+':'+j));
  if(i==null)return;
  next=(i+1)%lanes.length;
  const [ship,name]=lanes[i],side=i%2?1:-1,y=450+i*110,source=V3(...d.p).add(V3(side*2100,y,830)),target=V3(...d.p).add(V3(-side*2300,y,830));
  for(const e of G.api.spawnShips(ship,'civil',1,source,{spread:0,dest:target,passive:true,name,face:target})){
   // G.api.spawnShips defaults to mission ownership. These are ambient.
   e.mission=false;e.elyndraLane=d.id+':'+i;traffic.push(e);
  }
 }
 registerOrbit({zone:EORBIT,name:'Elyndra orbit',updateGlobeQuality:globe.updateQuality,chartTitle:'Space above Elyndra',clearHeat:true,init,load,unload,refresh(){survey.refresh();clearTraffic();},ambient,capitals:()=>assets,update(_dt,cam){for(const c of Object.values(assets))c.group.visible=!cam||cam.distanceToSquared(c.pos)<4400**2;survey.update();dressing.update(_dt,cam);archiveDressing.update(_dt,cam);if(archiveFallback)archiveFallback.visible=!showing(CHART_ARCHIVE_ROW);if(supplyFallback)supplyFallback.visible=!showing(CHART_SUPPLY_ROW);},operations:{marker:()=>survey.marker()},chart:()=>({places:[...defs.map(d=>chartFacility(d.id,assets[d.id],d)).filter(Boolean),...survey.chart()],geo:{lanes:[defs.map(d=>[d.p[0],d.p[2]])]}})});
}
