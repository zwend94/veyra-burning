// Explicit local-only proposal adapter. No boot imports, content writes,
// named actors, gameplay interactions, rewards, or shared resource disposal.
import { G, V3 } from './core.js';
import { active, addStation, addDevelopmentStation, hasDevelopmentStation } from './crowd.js';
import { groundAt, solid } from './world.js';

export const localDevelopmentHost = (loc=globalThis.location) => !!loc &&
  ['http:','https:'].includes(loc.protocol) && ['localhost','127.0.0.1','[::1]'].includes(loc.hostname);
const target='js/development-npc.js placeDevelopmentNpc',viewer='tools/development-mcp/preview.html';
const review='Review the placement and integrate through existing game systems; run their acceptance checks.';
const reject=()=>{throw new Error('Invalid development NPC station definition');};
function stationSpec(definition) {
 const request=definition?.request, station=definition?.integration?.station,p=request?.placement;
 if(definition?.version!==1||!['civilian','military'].includes(request?.kind)||definition?.asset?.id!=='townsfolk'||
   (request.assetId!==undefined&&request.assetId!=='townsfolk')||typeof request.id!=='string'||!/^[a-z][a-z0-9-]{0,39}$/.test(request.id)||
   typeof request.location!=='string'||!request.location||request.location.length>80||!station||!p||
   definition.integration.mode!=='proposal'||definition.integration.target!==target||definition.integration.instructions!==review||
   definition.preview?.viewer!==viewer||definition.preview?.assetId!=='townsfolk'||
   typeof request.name!=='string'||!request.name||request.name.length>80||
   typeof request.occupation!=='string'||!request.occupation||request.occupation.length>80||
   !Number.isInteger(request.seed)||request.seed<0||request.seed>0xffffffff||
   station.name!==request.name||station.job!==request.occupation||station.seed!==request.seed||
   !['x','y','z','yaw'].every(k=>Number.isFinite(p[k])&&p[k]===station[k])||
   ['x','y','z'].some(k=>Math.abs(p[k])>100000)||Math.abs(p.yaw)>7)reject();
 // The asset reference/path is informational; only the engine's known seeded
 // crowd builder is used. Provenance comparison belongs to MCP validation.
 return {request,id:'dev-npc:'+request.id,spec:{name:station.name,job:station.job,seed:station.seed,x:station.x,y:station.y,z:station.z,yaw:station.yaw}};
}
const ensureLocal=()=>{if(!localDevelopmentHost())throw new Error('Development NPCs require an explicit loopback browser');};
// A preview is a private deterministic station, not a fake live district.
export function previewDevelopmentNpc(definition){
 ensureLocal();const {spec}=stationSpec(definition);
 const person=addStation({id:'dev-preview',people:[]},spec);person.previewSeed=spec.seed;return person;
}
const width=.36, height=1.95;
const overlaps=(a,p)=>Math.abs((a.y??a.pos?.y)-p.y)<2.1&&Math.hypot((a.x??a.pos?.x)-p.x,(a.z??a.pos?.z)-p.z)<1.15;
export function placeDevelopmentNpc(place,definition) {
 ensureLocal();const {request,id,spec}=stationSpec(definition),p=V3(spec.x,spec.y,spec.z);
 const me=G.api?.playerPos?.();
 if(!place||!Array.isArray(place.people)||!Array.isArray(place.nodes)||place.cap||place.alive===false||place.hidden||
   place.id!==request.location||place.zone!==G.zone||active!==place||!G.places.includes(place)||
   G.mode!=='foot'||G.player?.alive!==true||G.crossing||G.frozen||G.prologueActive||G.heat>0||!me||
   G.api?.placeAt?.(me)!==place||G.api?.placeAt?.(V3(p.x,p.y+1,p.z))!==place||
   Math.abs(me.y-(p.y+1.1))>2.5||Math.hypot(me.x-p.x,me.z-p.z)>25||Math.hypot(me.x-p.x,me.z-p.z)<1.25)
   throw new Error('Development station requires a current safe local ground scene and footprint');
 if(hasDevelopmentStation(id)||G.npcs?.[request.id]||G.npcs?.[id]||
    G.places.some(q=>(Array.isArray(q.npcs)&&q.npcs.some(n=>n.id===request.id||n.id===id))||(Array.isArray(q.people)&&q.people.some(a=>a.id===request.id||a.id===id))))
   throw new Error('Development station id conflicts with existing content or placement');
 for(const [x,z] of [[0,0],[-width,-width],[-width,width],[width,-width],[width,width]]){
  const foot=groundAt(p.x+x,p.y,p.z+z,.05);
  if(!Number.isFinite(foot)||Math.abs(foot-p.y)>.16)throw new Error('Development station has no level local floor');
 }
 if(solid(p.x,p.y+height/2+.025,p.z,width,height/2-.025).length||
   place.people.some(a=>overlaps(a,p))||Object.values(G.npcs||{}).some(a=>a.zone===G.zone&&overlaps(a,p)))
   throw new Error('Development station footprint is occupied');
 return addDevelopmentStation(place,id,spec);
}
