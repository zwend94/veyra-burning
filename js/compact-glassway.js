// Relocated Glassway market: existing provisions inventory and Six Minutes
// Fast branching activity, same IDs/save state, physically integrated with
// the compact Port–Market boulevard and accessible raised public terrace.
import {G,V3,Kit} from './core.js';
import {roots} from './world.js';
import {boundedGroundPath} from './surface-path.js';
import {frontageBoxes,frontageSupport,FRONTAGE_SHOP,mountCompactFrontage} from './compact-frontage.js';
import {glasswaySupper} from './glassway-supper.js';
const y=x=>30+(x+1145)*15/137;
export const GLASSWAY_ANCHOR=[-1082,y(-1082),-1252],GLASSWAY={cx:-1082,cz:-1252,x0:-1134,x1:-1024,z0:-1280,z1:-1246};
const start=[-1034,y(-1034),-1262],top=[-1068,y(-1034)+3.8,-1262],end=[-1090,top[1],-1262];
export const GLASSWAY_RAMP={from:start,to:top,end,width:4};
export const GLASSWAY_SHOP=FRONTAGE_SHOP,GLASSWAY_PARKING=[-1104,y(-1104),-1262],GLASSWAY_HATCH=[-1083.5,y(-1082)+.14,-1274.4],GLASSWAY_TERRACE=[-1086,top[1],-1262];
const markers=[
 ['glassway:cross','Glassway crossroads',GLASSWAY_ANCHOR,false,'Sheltered market crossing between the physically adjacent districts.'],
 ['glassway:market','Glassway provisions',GLASSWAY_SHOP.point,true,'Walk into the open provisions shop.'],
 ['glassway:supper','Six Minutes Fast',GLASSWAY_HATCH,true,'Answer the kitchen’s supper bell.'],
 ['glassway:parking','Glassway plaza parking',GLASSWAY_PARKING,false,'Clear boulevard parking; continue on foot.'],
 ['glassway:terrace','Glassway terrace',GLASSWAY_TERRACE,true,'Take the public market ramp to the two supper signals.']
];
const supper=glasswaySupper(GLASSWAY_HATCH,top[1],{anchor:GLASSWAY_ANCHOR,docks:[-1073,top[1]+.65,-1262],market:[-1085,top[1]+.65,-1262],lamps:[['docks',-1073,-1263.6,1],['market',-1085,-1263.6,2]]});
let scene=null,detail=null,stage=undefined;
export function ensureGlassway(){if(!scene)scene=mountCompactFrontage();}
function unloadDetail(){if(detail){detail.removeFromParent();detail.traverse(o=>{if(o.isMesh)o.geometry.dispose();});detail=null;}stage=undefined;}
export function updateGlassway(pos,quality=G.quality){
 ensureGlassway();scene.update(pos,quality);supper.update();
 if(Math.hypot(pos.x-GLASSWAY.cx,pos.z-GLASSWAY.cz,pos.y-GLASSWAY_ANCHOR[1])>550){unloadDetail();return;}
 const now=supper.state();if(!detail||stage!==now){unloadDetail();stage=now;const k=new Kit();supper.draw(k,stage);detail=k.build({compact:true,cast:false,staticBuffers:true});detail.name='Glassway Supper Signals';roots.city.add(detail);}
}
export function releaseGlassway(){scene?.release();scene=null;supper.release();unloadDetail();}
export const glasswayStats=()=>{const s=scene?.stats()??{blocks:0,boxes:0,meshes:0,triangles:0,assets:[],pending:false};detail?.traverse(o=>{if(o.isMesh){s.meshes++;s.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return s;};
export const glasswayRampFootprint=(x,z)=>x>=end[0]-.2&&x<=start[0]+.2&&Math.abs(z-start[2])<GLASSWAY_RAMP.width/2+.2;
export function glasswayNear(q){return q.x>=GLASSWAY.x0&&q.x<=GLASSWAY.x1&&q.z>=GLASSWAY.z0&&q.z<=GLASSWAY.z1&&Math.abs((q.y??y(q.x))-y(q.x))<15;}
export function glasswayClear(x,z,r=.45){
 const h=frontageSupport(x,z);if(!Number.isFinite(h))return false;
 if([[r,0],[-r,0],[0,r],[0,-r]].some(([dx,dz])=>!Number.isFinite(frontageSupport(x+dx,z+dz))))return false;
 if(x+r>=end[0]-.2&&x-r<=start[0]+.2&&Math.abs(z-start[2])<=GLASSWAY_RAMP.width/2+.2+r)return false;
 const floor=frontageBoxes.reduce((n,b)=>b.x0<x&&b.x1>x&&b.z0<z&&b.z1>z&&b.y1<=h+.55&&b.y1>=h?Math.max(n,b.y1):n,h);
 return !frontageBoxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<floor+3.4&&b.y1>floor+.05);
}
const cross=GLASSWAY_ANCHOR.map((n,i)=>i===1?null:n).filter(n=>n!==null),approach=[start[0]+3,start[2]];
const path=(a,b,r)=>boundedGroundPath(a,b,{clear:(x,z)=>glasswayClear(x,z,r),center:cross,extent:75,step:1.5});
function aboveRamp(q){if(!glasswayRampFootprint(q.x,q.z))return false;const h=start[1]+Math.min(top[1]-start[1],(start[0]-q.x)*(top[1]-start[1])/(start[0]-top[0]));return h-y(q.x)>.55&&Math.abs(q.y-h-1.1)<.55;}
export function glasswayExit(q,r=.45){if(aboveRamp(q)){const p=path(approach,cross,r);return p&&[[q.x,q.z],[start[0],start[2]],...p];}return path([q.x,q.z],cross,r);}
export function glasswayPath(q,r=.45){
 const upper=q.id==='glassway:terrace',p=path(cross,upper?approach:[q.x,q.z],r);
 return p&& (upper?[...p,[start[0],start[2]],[top[0],top[2]],[GLASSWAY_TERRACE[0],GLASSWAY_TERRACE[2]]]:p);
}
export const glasswayMap=layerOf=>markers.map(([id,name,point,pedestrian,blurb])=>{const p=V3(...point);return{id,name,point,pedestrian,blurb,x:p.x,y:p.y,z:p.z,p,layer:layerOf(p.y),kind:'place',noTaxi:true};});
export const glasswayRoadMap=layerOf=>[{name:'Glassway public street',points:[[GLASSWAY.x0,-1252],[GLASSWAY.x1,-1252]],layer:layerOf(GLASSWAY_ANCHOR[1])},{name:'Market terrace ramp',points:[start,top,end].map(([x,y,z])=>[x,z]),layer:layerOf(top[1]),pedestrian:true}];
export function glasswayMapArea(layerOf){
 const decks=[];for(let x=GLASSWAY.x0;x<GLASSWAY.x1;x+=2){const z0=-1280,z1=-1246;if(Number.isFinite(frontageSupport(x,z0+.2))&&Number.isFinite(frontageSupport(x,z1-.2)))decks.push([x,z0,x+2,z1,0]);}
 const blocks=frontageBoxes.filter(b=>b.y1>y((b.x0+b.x1)/2)+1).map(b=>[b.x0,b.z0,b.x1,b.z1,b.y1-GLASSWAY_ANCHOR[1]]);
 return{id:'glassway:cross',name:'Glassway Terrace',x:GLASSWAY.cx,y:GLASSWAY_ANCHOR[1],z:GLASSWAY.cz,layer:layerOf(GLASSWAY_ANCHOR[1]),row:true,geo:{decks,blocks,paths:[],pads:[],bounds:[GLASSWAY.x0,GLASSWAY.z0,GLASSWAY.x1,GLASSWAY.z1]}};
}
