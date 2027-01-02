// Sparse civilian air traffic for the two green precincts. This is a local
// campaign lifecycle, not a new traffic/flight engine or orbital registry.
import {G,V3} from './core.js';
import {solid} from './world.js';
import {height,axisDist,EDGE,KTOP} from './khland.js';
import {GREEN} from './khgreen-data.js';
import {VEH} from './ships.js';

const ZONE='kharuun', LOCAL_CAP=2, CIVIL_CAP=5, INTERVAL=12, RANGE=700;
export const GREEN_TRAFFIC_ROUTES=Object.freeze([
 Object.freeze({type:'freighter',name:'Green precinct water-supply freighter',from:Object.freeze([1370,140,480]),to:Object.freeze([2130,140,480])}),
 Object.freeze({type:'shuttle',name:'Highwater maintenance shuttle',from:Object.freeze([2130,178,690]),to:Object.freeze([1370,178,690])})
]);
// Survey the existing native terrain and collision providers before admitting
// a lane. A changed structure can postpone a spawn instead of clipping it.
export function greenTrafficRouteClear(route) {
 const a=V3(...route.from),b=V3(...route.to),r=VEH[route.type].r+4,steps=Math.ceil(a.distanceTo(b)/16);
 for(let i=0;i<=steps;i++){
  const p=a.clone().lerp(b,i/steps);
  if(axisDist(p.x,p.z)>EDGE-r||p.y+r> KTOP||solid(p.x,p.y,p.z,r).length)return false;
  for(const [x,z] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(height(p.x+x,p.z+z)+r>=p.y)return false;
 }
 return true;
}
export function createGreenTraffic(){
 let ships=[],owner=null,wait=0,next=0,disposed=false;
 const remove=list=>{const mounted=list.filter(e=>G.ents?.includes(e));if(mounted.length)G.api.removeEnts(mounted);};
 const clear=()=>{remove(ships);ships=[];wait=0;next=0;};
 return {
  update(dt,cam){
   if(disposed)return;
   if(owner&&owner!==G.flags){clear();owner=G.flags;return;}owner=G.flags;
   if(G.zone!==ZONE||G.prologueActive||G.crossing||!G.player?.alive||!['foot','fly','drive'].includes(G.mode)||!cam||
      !GREEN.some(q=>Math.hypot(cam.x-q.x,cam.z-q.z)<RANGE&&cam.y<KTOP-50)){clear();return;}
   if(typeof G.api.spawnShips!=='function'||typeof G.api.removeEnts!=='function'||!Array.isArray(G.ents))return;
   const retired=ships.filter(e=>!e.alive||e.arrived||!G.ents.includes(e));remove(retired);ships=ships.filter(e=>!retired.includes(e));
   wait=Math.max(0,wait-Math.max(0,Math.min(dt,1)));
   if(wait>0||ships.length>=LOCAL_CAP||G.ents.filter(e=>e.zone===ZONE&&e.kind==='ship'&&e.faction==='civil'&&e.alive).length>=CIVIL_CAP)return;
   // Alternate two distinct public-service routes; at most one arrival per interval.
   const route=GREEN_TRAFFIC_ROUTES[(next++)%GREEN_TRAFFIC_ROUTES.length];
   // Avoid concurrent craft on the same narrow lane even if the faster
   // vehicle finished first. Retry on a subsequent update for its free peer.
   if(ships.some(e=>e.type===route.type))return;
   wait=INTERVAL;if(!greenTrafficRouteClear(route))return;
   const src=V3(...route.from),dst=V3(...route.to);
   for(const e of G.api.spawnShips(route.type,'civil',1,src,{spread:0,dest:dst,face:dst,passive:true,name:route.name})){
    e.mission=false;e.keep=false;e.passive=true;ships.push(e);
   }
  },
  dispose(){disposed=true;clear();}
 };
}
