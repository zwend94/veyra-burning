import './chandra-seven-catalog.js';
import {SEVEN_ROADS,PLACES as SEVEN_PLACES,CHART as SEVEN_CHART,W as sevenPoint} from './chandra-seven-data.js';
import './chandra-northern-catalog.js';
import {NORTHERN_ROAD,NORTHERN_SPURS,NORTHERN_PAD,NORTHERN_SPAWN,NORTHERN_SITES} from './chandra-northern-data.js';
import {WILD_ROAD,WILD_SPURS} from './chandra-wilds-data.js';
import {paintChandraHighlands as orbitalPaint} from './chandra-orbital-art.js';
import { createLocalGlobe } from './celestial-view.js';
// Content registration only. Chandra uses the existing travel, map, player,
// commerce, recovery and save interfaces. No engine or combat forks.
import {G,V3} from './core.js';
import {registerPlanet} from './universe.js';
import {registerPlanetRuntime} from './planet-package.js';
import {registerGround} from './ground.js';
import {ROVER,buildRover,WHEEL_R} from './khrover.js';
import {populate} from './crowd.js';
import {CHANDRA_SURFACE_VARIANTS} from './regional-asset-variants.js';
import {CHANDRA_SURFACE_ASSET_IDS} from './chandra-asset-catalog.js';
export {CERAMIC_PROP_ROWS,NORTH_PROP_ROWS,WILD_PROP_ROWS,CULTURAL_PROP_ROWS,CHANDRA_SURFACE_ASSET_IDS} from './chandra-asset-catalog.js';
import {setupChandraOrbit} from './chandra-orbit.js';

import './chandra-civic-catalog.js';
import './chandra-towns-catalog.js';
import {ZONE,ORBIT,TOP,RADIUS,CENTER,CAPITAL,SITES,CHART,ROADS,REGIONAL_ROADS,REMOTE,VENUES,height,fence,waterAt,inBounds,leaveWater} from './chandra-data.js';
const center=V3(...CENTER);
const point=([x,z])=>V3(x,height(x,z),z);
// The Ceramic Exchange's two lateral recessed counters are already part of
// its native market-arcade collision geometry. Only metadata is added for
// their physical positions; Rill's original public counter is unchanged.
function ceramicRetailSpots(){
  const [,x,z]=VENUES.find(v=>v[0]==='Ceramic Exchange'),spots={};
  for(const [key,side] of [['ceramicWestRetail',-1],['ceramicEastRetail',1]]){
    spots[key]=point([x+side*3.9,z-8.8]);
    spots[key+'Keeper']=point([x+side*3.9,z-12.2]);
    spots[key+'Door']=point([x+side*8,z-8.8]);
  }
  return spots;
}
registerGround(ZONE,'civic-carriage',{spec:{...ROVER,name:'Civic Carriage'},build:()=>buildRover(0xc5d7c2),continuous:true,support:(x,z)=>inBounds(x,z)&&!waterAt(x,z)?height(x,z):null,animate:(v,speed,dt)=>{for(const w of v.wheels)w.rotation.x-=speed*dt/WHEEL_R;}});
const surface=registerPlanetRuntime(ZONE,{
  modules:{
    runtime:s=>import(`./chandra-runtime.js${s}`),
    scene:s=>import(`./chandra-scene.js${s}`),
    seven:s=>import(`./chandra-seven.js${s}`),
    fold:s=>import(`./chandra-fold.js${s}`),
    towns:s=>import(`./chandra-towns.js${s}`),
  },
  assets:CHANDRA_SURFACE_ASSET_IDS,variants:CHANDRA_SURFACE_VARIANTS,
});
export const chandraSurfaceAssetUsage=surface.usage,openChandraSurfaceCatalog=surface.openCatalog;
const chart=()=>({places:[...CHART,...SEVEN_CHART.map(([id,name,blurb,at])=>[id,name,blurb,sevenPoint(...at)])].map(([id,name,blurb,site])=>{const p=point(site);return{id,name,blurb,p,x:p.x,y:p.y,z:p.z,layer:'surface',kind:'place',noTaxi:true};}),geo:{roads:[...ROADS,...REGIONAL_ROADS,WILD_ROAD,...WILD_SPURS,NORTHERN_ROAD,...NORTHERN_SPURS,...SEVEN_ROADS]}});
const CIVIC_NODES=[[0,0,100],[0,0,84],[0,0,64],[0,0,12],[-90,0,12],[-90,0,84],[90,0,12],[90,0,84],[-40,0,84],[40,0,84],[-125,0,12],[-142,0,12],[-142,0,-7],[-142,0,-24]];
function regions(){
  const pos=V3(0,0,12),pl={id:CAPITAL,name:'Votive Capital',blurb:'Prosperity, counted in public.',zone:ZONE,x:0,y:0,z:12,pos,pads:[point(SITES.pad)],spots:{spawn:point(SITES.arrival),...ceramicRetailSpots()},boxes:[],nodes:CIVIC_NODES,links:[[1],[0,2,8,9],[1,3],[2,4,6],[3,5,10],[4,8],[3,7],[6,9],[5,1],[1,7],[4,11],[10,12],[11,13],[12]],npcs:[],lamps:[],folk:8,seed:8422,contains:p=>Math.abs(p.x)<164&&Math.abs(p.z)<165&&p.y>-5&&p.y<50};
  populate(pl);
  const nearby=REMOTE.map(q=>{const pos=point([q.x,q.z]),pl={id:q.id,name:q.name,blurb:q.blurb,zone:ZONE,x:pos.x,y:pos.y,z:pos.z,pos,pads:[point(q.pad)],spots:{spawn:point(q.spawn)},boxes:[],nodes:[[q.x,0,q.z+6],[q.x,0,q.z+18],[q.x+8,0,q.z+18],[q.x-8,0,q.z+18]],links:[[1],[0,2,3],[1],[1]],npcs:[],lamps:[],folk:3,seed:8422+q.x,contains:p=>Math.abs(p.x-q.x)<62&&Math.abs(p.z-q.z)<62&&Math.abs(p.y)<35};populate(pl);return pl;});
  const v=point(NORTHERN_SITES.village),spawn=point(NORTHERN_SPAWN),pad=point(NORTHERN_PAD);
  const refuge={id:'chandra-watershed-hamlet',name:'Watershed Hamlet',blurb:'Public refuge and high-country landing clearing.',zone:ZONE,x:v.x,y:v.y,z:v.z,pos:v,pads:[pad],spots:{spawn},boxes:[],nodes:[[spawn.x,spawn.y,spawn.z],[v.x,v.y,v.z]],links:[[1],[0]],npcs:[],lamps:[],folk:0,seed:8428,contains:p=>Math.hypot(p.x-v.x,p.z-v.z)<66&&Math.abs(p.y-v.y)<55};
  populate(refuge);
  // Sevenbridge's streets have no walls until its scene mounts, so its people arrive with it.
  const city=SEVEN_PLACES.map((q,i)=>{const pos=point(sevenPoint(...q.at)),pl={id:q.id,name:q.name,blurb:q.blurb,zone:ZONE,x:pos.x,y:pos.y,z:pos.z,pos,pads:q.pad?[point(sevenPoint(...q.pad))]:[],spots:{spawn:point(sevenPoint(...q.spawn))},boxes:[],nodes:[],links:[],people:[],npcs:[],lamps:[],folk:0,seed:8440+i,contains:p=>Math.hypot(p.x-pos.x,p.z-pos.z)<q.ext&&Math.abs(p.y-pos.y)<60};return pl;});
  return [pl,...nearby,refuge,...city];
}
const paint=orbitalPaint;
function makeGlobe(quality){return createLocalGlobe(RADIUS,center,{paint,air:[.68,.49,.89],dusk:[.98,.68,.46],glow:[1.0,.82,.67]},quality);}
registerPlanet({
  id:ZONE,name:'Chandra',zone:ZONE,orbit:ORBIT,top:TOP,terrain:height,landable:(x,z)=>!waterAt(x,z),fence(p){fence(p,G.mode==='fly');if(G.mode==='foot'&&waterAt(p.x,p.z)){if(leaveWater(p))return;const q=point(SITES.shore);p.copy(q);}},localSky:true,flightHandles:false,
  center,entryRadius:RADIUS+500,point:center,skipRadius:RADIUS+900,orbitArrival:center.clone().add(V3(0,0,RADIUS+1550)),
  body:{x:center.x,z:center.z,r:RADIUS,color:'rgba(147,106,184,.42)'},celestial:{position:center,radius:RADIUS,air:[.68,.49,.89],dusk:[.98,.68,.46],glow:[1.0,.82,.67],paint},
  blurb:'A republic of records, public gardens and negotiated obligations.',
  load:surface.load,unload:surface.unload,regions,chart,campaign:surface.campaign,relight:(...a)=>surface.relight(...a)??1,
  arrive({v,e,changeZone,banner}){changeZone(ZONE);v.pos.set(0,TOP-250,450);e.x=-.4;G.last=CAPITAL;G.lastZone=ZONE;banner('Chandra','Votive Capital, on the bank of Commonwater');},
  depart({v,e,changeZone,banner}){changeZone(ORBIT);v.pos.copy(center).add(V3(0,0,RADIUS+1500));e.x=Math.max(e.x,.3);banner('Chandra orbit','Passenger routes above the public shore');}
});
setupChandraOrbit(makeGlobe,populate);
