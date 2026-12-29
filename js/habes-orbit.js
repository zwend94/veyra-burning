import { orbitDressing } from './orbit-dressing.js';
// Civilian orbital palace: shared capital docking, collision, shopping and
// chart navigation. No combat encounter or allegiance gate.
import {G,THREE,V3,Kit,rng,mats} from './core.js';
import {zoneRoot,addProvider} from './world.js';
import {buildCapital} from './capitals.js';
import {makeDockPlace,chartFacility} from './orbit-facilities.js';
import {registerOrbit} from './universe.js';
import {registerMerchant} from './merchants.js';
import {advanceOperation,operationStage} from './orbital-ledger.js';
import {grant} from './commerce.js';
import {addXp,addStanding} from './rpg.js';
import {CODEX,note,unlock} from './journal.js';
import {ui} from './ui.js';
import {HORBIT,HPOS,HR} from './habes-data.js';
import {royalHull,buildRoyalFleet} from './habes-fleet.js';
import {buildHabesMists,tickHabesMists} from './habes-mists.js';
import {tickHabesGlobe} from './habes-globe.js';
import {cleanCourt,courtOrbitStep} from './habes-court-state.js';
import {createHabesPassage} from './habes-passage.js';
import {DRIFT,SPOT as DRIFT_SPOTS,dressDriftStation,createDriftStation} from './habes-drift-station.js';
const at=(x,y,z)=>V3(HPOS[0]+x,HPOS[1]+y,HPOS[2]+z);
export const PALACE='marrowlight-exchange',YACHT='habes-ceremonial-yacht';
const P=at(-900,550,5900),Y=at(3700,1000,8100),F=at(-3500,500,8500),FLEET=at(1500,700,5600);
const FLEET_VIEW=FLEET.clone().add(V3(0,0,440));
const FLEET_APPROACH=FLEET.clone().add(V3(0,0,700));
const FLEET_NAME='Fleet in Review';
const fleetChart={id:'habes-fleet-in-review',name:FLEET_NAME,x:FLEET_VIEW.x,y:FLEET_VIEW.y,z:FLEET_VIEW.z,
  p:FLEET_VIEW,layer:'orbit',kind:'place',ship:true,arrival:FLEET_APPROACH,skipRadius:260};
const STORE='marrowlight-passenger-stores';
const SPOT=V3(P.x-18,P.y-49,P.z+18),DESK=V3(P.x+15,P.y-49,P.z+18),YACHT_LEDGER=V3(Y.x,Y.y-35,Y.z-82),TRANSFER=V3(P.x,P.y-49,P.z-74);
const arrivalDesk=(id,center,floor,z)=>({id,pos:V3(center.x+12,center.y+floor,center.z+z)});
const PASSAGE_BOARD=arrivalDesk(PALACE,P,-49,29);
const PASSAGE_DESKS=[arrivalDesk(DRIFT.id,DRIFT.pos,-49,29),arrivalDesk(YACHT,Y,-35,7)];
const desc={blurb:'Arrival hall with repair and crafting, a public clock witness desk, and an aft diplomatic register.'};
const AUDIT='habes-public-passage-audit';
CODEX[AUDIT]={id:AUDIT,cat:'places',title:'The public passage audit',text:'The Amber Sill publishes who can board. Threadneedle Light publishes which lanterns will guide them. Marrowlight now keeps the two records together so a public passage means both a seat and a lit approach.'};
const yachtDesc={blurb:'An independently chartered ceremonial vessel. Its public gallery opens to all travellers.',noHangar:true};
registerMerchant({id:STORE,who:STORE,name:'Marrowlight Passenger Stores',spec:'orbital',place:PALACE,zone:HORBIT,world:'habes',spot:SPOT.toArray(),faction:'traders',mul:1.06,purse:1800,buys:['utility','material','component','food','drink'],stock:[['repair_kit',4],['boost_charge',4],['night_coffee',6],['dock_resin',7]],services:['repair','craft']});
// Use the existing capital batch for a compact staffed counter footprint.
function reception(add, point, origin) {
  const {x,y,z}=point.clone().sub(origin);
  add(x,y+.64,z-2.4,4.8,1.28,1.25,0x2c6e62);
  add(x,y+1.34,z-2.4,5.1,.12,1.46,0xc39a4e);
}
const dispose=g=>{g?.removeFromParent();g?.traverse(o=>o.geometry?.dispose());};
export function registerHabesOrbit(globeFactory,{populate}={}){
 const root=zoneRoot(HORBIT),assets={},royal=royalHull(true);const drift=createDriftStation();let globe=null,handles=[],beacon=null,traffic=[],serial=0,mists=null,fleet=null,dropFleet=null;
 const dressing=orbitDressing(HORBIT,[{id:'relief-shuttle',at:[P.x-650,P.z-250],y:P.y+180,turn:1,range:2100},{id:'relief-shuttle',at:[Y.x+650,Y.z-250],y:Y.y+180,turn:3,range:2100}]);
 function facility(id,name,type,pos,data,r){
  const b=buildCapital(type),g=new THREE.Group();g.position.copy(pos);g.add(b.fore,b.aft);
  const boxes=b.boxes.map(q=>({...q,x0:q.x0+pos.x,x1:q.x1+pos.x,y0:q.y0+pos.y,y1:q.y1+pos.y,z0:q.z0+pos.z,z1:q.z1+pos.z}));
  const [mx,,mz]=b.dock.mouth,fy=b.dock.floorY;
  boxes.push({x0:pos.x+mx-44,x1:pos.x+mx+44,y0:pos.y+fy-1,y1:pos.y+fy+27,z0:pos.z+mz,z1:pos.z+mz+1.4,foot:true});
  // Original exterior ornament, safely clear of the proven hangar geometry.
  const K=new Kit(),o={flat:true};
  // Royal architecture grows out of the hull, never beside it: a terraced
  // crown on the spine, flanking galleries and towers, brass ring bands.
  const add=(x,y,z,w,h,d,c)=>{K.box(x,y,z,w,h,d,c,o);boxes.push({x0:pos.x+x-w/2,x1:pos.x+x+w/2,y0:pos.y+y-h/2,y1:pos.y+y+h/2,z0:pos.z+z-d/2,z1:pos.z+z+d/2});};
  const IV=0xe6dcc4,BR=0xc39a4e,JD=0x2c6e62,JL=0x86e8cc;
  if(id===DRIFT.id){
    const solid=[];
    dressDriftStation(K,add,solid);
    reception(add,DRIFT_SPOTS.store,pos);reception(add,PASSAGE_DESKS[0].pos,pos);
    for(const q of solid)boxes.push({x0:pos.x+q.x0,x1:pos.x+q.x1,y0:pos.y+q.y0,y1:pos.y+q.y1,z0:pos.z+q.z0,z1:pos.z+q.z1});
    // The shared dispatch panel stands just behind its interaction point.
    const {x,y,z}=DRIFT_SPOTS.dispatch;
    boxes.push({x0:x-1.05,x1:x+1.05,y0:y,y1:y+1.2,z0:z-2.6,z1:z-2});
  }
  else if(id===PALACE){
    reception(add,SPOT,pos);reception(add,DESK,pos);reception(add,PASSAGE_BOARD.pos,pos);
    add(0,62,-60,96,18,150,IV);K.box(0,71.6,-60,100,1.4,154,BR,o);add(0,80,-70,60,18,90,IV);K.box(0,89.6,-70,64,1.4,94,BR,o);
    for(let k=-4;k<=4;k++){K.box(k*10.5,62,15.3,7,7,.4,JL,{glow:1.4});K.box(k*6.5,80,-24.7,4.5,6,.4,JL,{glow:1.4});}
    K.cyl(0,118,-70,9,12,58,IV,{seg:16,flat:true});K.cyl(0,152,-70,.6,11,12,JD,{seg:16,flat:true});K.cyl(0,166,-70,.2,.9,16,BR,{seg:6,flat:true});
    boxes.push({x0:pos.x-12,x1:pos.x+12,y0:pos.y+89,y1:pos.y+158,z0:pos.z-82,z1:pos.z-58});
    for(const s of [-1,1]){
      add(s*87,0,-50,16,34,190,IV);K.box(s*95.3,0,-50,.4,8,170,JL,{glow:1.3});K.box(s*87,17.6,-50,18,1.2,192,BR,o);
      for(const z of [-140,40]){K.cyl(s*87,48,z,7,8,62,IV,{seg:12,flat:true});K.cyl(s*87,84,z,.4,8,12,JD,{seg:12,flat:true});for(const y of [30,50,66])K.cyl(s*87,y,z,8.4,8.4,1.2,BR,{seg:12,flat:true});
        boxes.push({x0:pos.x+s*87-8,x1:pos.x+s*87+8,y0:pos.y+17,y1:pos.y+90,z0:pos.z+z-8,z1:pos.z+z+8});}
    }
  } else {
    reception(add,PASSAGE_DESKS[1].pos,pos);
    add(0,31,-80,62,14,118,IV);K.box(0,38.6,-80,66,1.2,122,BR,o);K.sph(0,40,-96,26,14,34,0xa9e2d6,{glow:1.05});
    K.plate([[0,-50],[0,40],[46,10]],38,2,BR,{x:0,z:-70,rz:Math.PI/2,flat:true});
    for(let k=-5;k<=5;k++)K.box(k*5.2,31,-21,3.2,5,.4,JL,{glow:1.4});
    for(const s of [-1,1]){add(s*64,-8,-40,12,22,120,IV);K.box(s*70.3,-8,-40,.4,6,110,JL,{glow:1.3});}
    // Civilian ceremonial gallery in the public aft room. Clear center
    // aisle remains walkable to the manifest point and the departure hatch.
    for(const x of [-8,8]){
      K.box(x,fy+.55,-90,3.5,1.1,3.8,0x386560,o);
      K.box(x,fy+1.2,-90,3.6,.2,3.9,0xd7c9a8,o);
      K.box(x,fy+1.25,-87.7,3.5,1.35,.35,0xb29a62,o);
      boxes.push({x0:pos.x+x-1.8,x1:pos.x+x+1.8,y0:pos.y+fy,y1:pos.y+fy+1.9,z0:pos.z-92,z1:pos.z-87.4});
    }
    K.box(0,fy+.035,-90,4,.07,18,0xb29a62,o);
  }
  g.add(K.build({cast:false}));g.traverse(o=>{o.castShadow=false;if(o.isMesh&&o.material===mats.hull)o.material=royal;});root.add(g);
  const c=assets[id]={id,name,type,faction:'civil',group:g,pos,r,boxes,fore:b.fore,aft:b.aft,dock:b.dock,defs:[],subs:[],alive:true,dying:0};
  const place=makeDockPlace(HORBIT,id,c,data,{folk:id===PALACE?8:id===DRIFT.id?6:3,lampColor:0xf2d69c,seed:id===PALACE?783:id===DRIFT.id?785:784});
  G.places.push(place);addProvider(HORBIT,(x,z,r,out)=>{if(Math.abs(x-pos.x)<r+260&&Math.abs(z-pos.z)<r+250)out.push(...boxes);});
  return place;
 }
 function init({linkNodes}={}){
  if(assets[PALACE])return;
  const a=facility(PALACE,'Marrowlight Exchange','tender',P,desc,240),b=facility(YACHT,'The Amber Sill','lighter',Y,yachtDesc,160),c=facility(DRIFT.id,DRIFT.name,DRIFT.type,DRIFT.pos,DRIFT.desc,DRIFT.r);
  for(const p of [a,b,c]){p.links=linkNodes?linkNodes(p.nodes,p.boxes,90):p.nodes.map(()=>[]);if(linkNodes)populate?.(p);}
 }
 const record=id=>operationStage(G.flags,HORBIT,id);
 const reading=()=>record('passenger-clock');
 const isDock=(at,id=PALACE)=>G.zone===HORBIT&&G.mode==='foot'&&G.api.dockedAt()===id&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(at)<4.3;
 const stage=()=>record('marrowlight-review');
 const holding=P.clone().add(V3(0,650,900));
 const passage=createHabesPassage({origin:PASSAGE_BOARD,holding,isDock,destinations:PASSAGE_DESKS});
 function passageAudit(){
  const flags=G.flags,mounted=globe;
  if(record(AUDIT))return G.api.radio('Marrowlight','The joint passage audit is filed in the public archive.');
  if(record('lantern-buoy')!==4)return G.api.radio('Marrowlight','The passenger manifest is filed. To audit the route as well as the seats, settle A Lamp Adrift at Threadneedle Light and bring its public dispatch record back here.');
  ui.choose({name:'Marrowlight diplomatic register',sub:'Public passage audit',
    text:'The yacht’s manifest proves seats were open. The recovered buoy log proves which approach was lit. File both sources as one public audit?',
    opts:[{t:'File the public passage audit',f:()=>{
      if(!mounted||globe!==mounted||!isDock(TRANSFER)||G.flags!==flags||!record('amber-sill-copy')||record('lantern-buoy')!==4||!advanceOperation(flags,HORBIT,AUDIT,'collect'))return;
      unlock(AUDIT);note('Filed the public passage audit using the Amber Sill manifest and the Threadneedle lamp log.');
      G.api.save();ui.banner('Public passage audit','Open the Codex to read the joint record');
    }},{t:'Leave'}]});
 }
 function clearTraffic(){
  if(traffic.length)G.api.removeEnts(traffic);
  traffic=[];
 }
 function load(){
  if(globe)return;globe=globeFactory();root.add(globe);dressing.load();drift.load();passage.load();
  mists=buildHabesMists(V3(...HPOS));root.add(mists);fleet=buildRoyalFleet(FLEET);root.add(fleet.group);
  dropFleet=addProvider(HORBIT,(x,z,r,out)=>{for(const b of fleet.boxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);});
  const K=new Kit();K.tor(F.x,F.y,F.z,22,.9,0xd3bf76,{seg:24,rs:5,glow:1.3,flat:true});K.tor(F.x,F.y,F.z,22,.9,0x76bcb5,{ry:Math.PI/2,seg:20,rs:5,glow:1.5,flat:true});
  beacon=K.build({cast:false});root.add(beacon);
  handles=[
    G.api.interact({zone:HORBIT,footOnly:true,pos:SPOT,r:3.2,label:'Browse Marrowlight Passenger Stores',f:()=>{if(isDock(SPOT))G.api.shop(STORE);}}),
    G.api.interact({zone:HORBIT,footOnly:true,pos:DESK,r:3.2,label:'Passenger witness desk',f:()=>{if(!isDock(DESK))return;
       if(!reading()){G.api.radio('Marrowlight','A public passenger clock floats in the marked approach. Slow beside it and copy its reading. No house credential required.');return;}
       if(stage()===4){G.api.radio('Marrowlight','Your receipt is already on file.');return;}
       if(grant({credits:350},'habes_orbital_review').ok){advanceOperation(G.flags,HORBIT,'marrowlight-review','collect');addXp(70,'Marrowlight Review');addStanding('traders',3);note('Filed an ordinary passenger clock reading at Marrowlight.');G.api.save();ui.banner('Marrowlight Review','+350 credits');}
    }}),
    G.api.interact({zone:HORBIT,footOnly:true,pos:YACHT_LEDGER,r:3.2,label:'Read the Amber Sill passenger manifest',f:()=>{
      if(!isDock(YACHT_LEDGER,YACHT))return;
      if(advanceOperation(G.flags,HORBIT,'amber-sill-manifest','collect')){note('The Amber Sill’s passenger copy lists a ceremonial passage as public, not reserved.');G.api.save();ui.banner('Passenger manifest','Return the copy to Marrowlight');}
    }}),
    G.api.interact({zone:HORBIT,footOnly:true,pos:TRANSFER,r:3.2,label:'Marrowlight diplomatic register',f:()=>{
      if(!isDock(TRANSFER))return;
      if(!operationStage(G.flags,HORBIT,'amber-sill-manifest')){G.api.radio('Marrowlight','A civilian yacht called the Amber Sill holds the matching public manifest. Its gallery is open to independent travellers.');return;}
      if(operationStage(G.flags,HORBIT,'amber-sill-copy')){passageAudit();return;}
      if(grant({credits:290},'habes-amber-sill-copy').ok){advanceOperation(G.flags,HORBIT,'amber-sill-copy','collect');addXp(65,'Amber Sill records');note('Filed the Amber Sill diplomatic copy without joining a house.');G.api.save();ui.banner('Diplomatic copy','+290 credits · Reopen the register for the public passage audit');}
    }}),
    G.api.interact({zone:HORBIT,pos:F,r:90,label:'Read passenger clock',f:()=>{if(G.zone!==HORBIT||G.mode!=='fly'||G.prologueActive||!G.player?.alive||G.veh?.zone!==HORBIT||!G.veh.D.space||G.veh.pos.distanceTo(F)>=90||G.veh.vel.length()>48)return;if(advanceOperation(G.flags,HORBIT,'passenger-clock','collect')){note('Marrowlight clock: an ordinary passenger transit receipt.');G.api.save();ui.banner('Clock read','Return to the witness desk');}}})
  ];
 }
 function unload(){passage.unload();drift.unload();dropFleet?.();dropFleet=null;fleet?.dispose();fleet=null;if(mists){mists.removeFromParent();mists.userData.dispose();mists=null;}if(globe?.userData.dispose){globe.removeFromParent();globe.userData.dispose();globe=null;}dressing.unload();handles.forEach(h=>h.remove());handles=[];dispose(beacon);beacon=null;if(globe){globe.removeFromParent();globe.geometry?.dispose();globe.material?.dispose();globe=null;}clearTraffic();}
 const courtStep=()=>cleanCourt(G.flags?.habesCourt).step;
 function chart(){
  const step=courtStep();
  const review={...fleetChart,blurb:step===5
    ? 'Fly the public observation approach at 60 m/s or less to read the unsigned court order.'
    : 'A public approach to observe the court formation from astern.'};
  return {places:[
    chartFacility(PALACE,assets[PALACE],desc),
    chartFacility(YACHT,assets[YACHT],yachtDesc),
    chartFacility(DRIFT.id,assets[DRIFT.id],DRIFT.desc),
    ...drift.chart(),review,passage.chart(),
    {id:'habes-passenger-clock',name:'Passenger Clock',x:F.x,y:F.y,z:F.z,p:F,layer:'orbit',kind:'place',ship:true,
      blurb:'Public approach timing beacon.',arrival:F.clone().add(V3(0,0,260)),skipRadius:260},
  ].filter(Boolean),geo:{lanes:[[P,F,Y].map(p=>[p.x,p.z]),[P,DRIFT.pos].map(p=>[p.x,p.z])]}};
 }
 const routes=[
  {port:P,ship:'shuttle',name:'Marrowlight garden shuttle',height:650},
  {port:Y,ship:'freighter',name:'Amber Sill provisions tender',height:775},
  {port:DRIFT.pos,ship:'finch',name:'Threadneedle lamp courier',height:900},
 ];
 function ambient(p,civ){
  for(const e of traffic){
    if(e.habesTransfer&&!passage.awaiting()){
      e.habesTransfer=false;e.arrived=false;e.dest=holding.clone().add(V3(1800,0,0));
    }
  }
  const finished=traffic.filter(e=>e.alive&&G.ents.includes(e)&&((e.arrived&&!e.habesTransfer)||e.pos.distanceToSquared(p)>6000**2));
  if(finished.length)G.api.removeEnts(finished);
  traffic=traffic.filter(e=>e.alive&&G.ents.includes(e));
  if(G.prologueActive||civ.filter(e=>e.alive).length>=4||traffic.length>=4)return;
  const route=routes.find(q=>p.distanceToSquared(q.port)<3000**2);
  if(!route||traffic.some(e=>e.name===route.name))return;
  const side=serial++%2?1:-1;
  const hold=route.port===P&&passage.awaiting();
  const src=hold?holding.clone():route.port.clone().add(V3(side*1450,route.height,900));
  const dest=hold?holding.clone():route.port.clone().add(V3(-side*1800,route.height,900));
  const face=hold?holding.clone().add(V3(100,0,0)):dest;
  for(const ship of G.api.spawnShips(route.ship,'civil',1,src,{spread:0,dest,passive:true,name:route.name,face})){
    if(hold)ship.habesTransfer=true;
    traffic.push(ship);
  }
 }
 function update(dt,cam){
  if(dt>0){tickHabesMists(dt);tickHabesGlobe(dt);}
  const v=G.veh;
  if(G.zone===HORBIT&&G.mode==='fly'&&G.player?.alive&&!G.prologueActive&&v?.zone===HORBIT&&v.D.space&&
    !G.skip&&!G.crossing&&v.pos.distanceToSquared(FLEET)<520**2&&v.vel.lengthSq()<=60**2&&courtOrbitStep()){
    ui.banner('The unsigned order','Return to the archive lectern');
    note('The Fleet in Review moved on an order with no signature, only the Crown seal.');
    G.api.save();
  }
  dressing.update(dt,cam);drift.update(dt);passage.update(traffic.find(e=>e.habesTransfer));
  if(!cam)return;
  if(fleet)fleet.group.visible=cam.distanceToSquared(FLEET)<9000**2;
  for(const c of Object.values(assets))c.group.visible=cam.distanceToSquared(c.pos)<4600**2;
 }
 function marker(){
  if(G.prologueActive)return null;
  const race=drift.raceMarker();
  if(race)return race;
  if(courtStep()===5)return {pos:FLEET_VIEW,zone:HORBIT,kind:'job',title:FLEET_NAME,label:'Read the unsigned order'};
  return drift.survey.marker()??passage.marker();
 }
 registerOrbit({zone:HORBIT,name:'Habes orbit',clearHeat:true,chartTitle:'Space above Habes',init,load,unload,chart,ambient,
   capitals:()=>assets,update,refresh(){drift.refresh();passage.refresh();clearTraffic();},operations:{marker}});
}
