// Local Elyndra civilian air lanes. Uses the existing passive ship controller
// and native surface campaign lifecycle; never a mission or travel authority.
import {G,V3} from './core.js';
import {solid} from './world.js';
import {VEH} from './ships.js';
import {ELYNDRA,groundHeight,EDGE,TOP} from './elyndra-data.js';

const LOCAL_CAP=2,CIVIL_CAP=5,INTERVAL=12,RANGE=650;
const route=(id,type,name,from,to)=>Object.freeze({id,type,name,from:Object.freeze(from),to:Object.freeze(to)});
export const ELYNDRA_AIR_ROUTES=Object.freeze([
 route('academy-coast','freighter','Crownwater coastal supply freighter',[-430,205,-120],[950,205,-120]),
 route('highland-reading','shuttle','Skyroot research shuttle',[180,340,-730],[-1050,340,-730]),
 route('southern-archive','barge','Drowned Archive instrument barge',[-1050,320,470],[1120,320,470]),
 route('verdant-canopy','shuttle','Verdant Reach conservation observer',[-1250,240,-430],[-650,240,-430]),
 route('fractured-reef','freighter','Shattered Coast licensed salvage freighter',[630,220,-500],[1250,220,-500]),
 route('silent-stone','shuttle','Silent Basin site survey shuttle',[-950,340,710],[-950,340,1280]),
]);
function laneDistance(q,p){
 const [ax,,az]=q.from,[bx,,bz]=q.to,dx=bx-ax,dz=bz-az;
 const f=Math.max(0,Math.min(1,((p.x-ax)*dx+(p.z-az)*dz)/(dx*dx+dz*dz)));
 return Math.hypot(p.x-ax-dx*f,p.z-az-dz*f);
}
// Native terrain and current solid providers are the authority: if a newly
// authored structure crosses a lane, postpone the flight rather than clip it.
export function elyndraAirRouteClear(q){
 const a=V3(...q.from),b=V3(...q.to),r=VEH[q.type].r+4,n=Math.ceil(a.distanceTo(b)/16),p=V3();
 for(let i=0;i<=n;i++){
  p.copy(a).lerp(b,i/n);
  if(Math.abs(p.x)+r>EDGE||Math.abs(p.z)+r>EDGE||p.y+r>=TOP||solid(p.x,p.y,p.z,r,r).length)return false;
  for(const [x,z] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(groundHeight(p.x+x,p.z+z)+r>=p.y)return false;
 }
 return true;
}
export function createElyndraAirTraffic(){
 let flights=[],owner=null,wait=0,disposed=false;
 const remove=list=>{const live=list.map(f=>f.e).filter(e=>G.ents?.includes(e));if(live.length)G.api.removeEnts(live);};
 const clear=()=>{remove(flights);flights=[];wait=0;};
 return {
  update(dt,cam){
   if(disposed||typeof G.api?.spawnShips!=='function'||typeof G.api?.removeEnts!=='function'||!Array.isArray(G.ents))return;
   if(owner&&owner!==G.flags){clear();owner=G.flags;return;}owner=G.flags;
   if(G.zone!==ELYNDRA||G.prologueActive||G.crossing||G.skip||!G.player?.alive||!['foot','fly','drive'].includes(G.mode)||!cam||cam.y>=TOP-50){clear();return;}
   const nearby=ELYNDRA_AIR_ROUTES.filter(q=>laneDistance(q,cam)<RANGE);
   if(!nearby.length){clear();return;}
   const retired=flights.filter(f=>!f.e.alive||f.e.arrived||!G.ents.includes(f.e)||!nearby.includes(f.q));
   remove(retired);flights=flights.filter(f=>!retired.includes(f));
   if(!(dt>0))return;
   wait=Math.max(0,wait-Math.min(dt,1));
   if(wait>0||flights.length>=LOCAL_CAP||G.ents.filter(e=>e.zone===ELYNDRA&&e.kind==='ship'&&e.faction==='civil'&&e.alive).length>=CIVIL_CAP)return;
   const q=nearby.filter(q=>!flights.some(f=>f.q===q)).sort((a,b)=>laneDistance(a,cam)-laneDistance(b,cam))[0];
   if(!q)return;
   wait=INTERVAL;if(!elyndraAirRouteClear(q))return;
   const src=V3(...q.from),dest=V3(...q.to);
   for(const e of G.api.spawnShips(q.type,'civil',1,src,{spread:0,dest,face:dest,passive:true,name:q.name})){
    e.mission=false;e.keep=false;e.passive=true;flights.push({e,q});
   }
  },
  refresh:clear,
  dispose(){if(disposed)return;disposed=true;clear();}
 };
}
