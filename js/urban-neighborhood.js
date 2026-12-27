// Orrery–Anchorage Phase I: surveyed urban block in the clear city-grid gap.
// Store geometry in world coordinates so render, support, map and collision agree.
import {G,Kit,V3} from './core.js';
import {roots,addProvider} from './world.js';
import {boundedGroundPath} from './surface-path.js';
export const URBAN={x0:1880,x1:1960,z0:870,z1:1050,cx:1920,cz:960};
export const urbanY=x=>120-(x-1600)*90/640;
const {x0,x1,cx,cz}=URBAN;
// Widen only within the independently surveyed footprint. All original road
// endpoints and the rest of the slope are identically retained.
export function urbanRoad(route,points){
  if(route.from!=='collegium'||route.to!=='anchorage')return {points};
  const p=points.flatMap((a,i)=>a[0]===1600&&a[2]===960&&points[i+1]?.[0]===2240
    ? [a,...[1880,1896,1944,1960].map(x=>[x,urbanY(x),cz])] : [a]);
  return {points:p,halfWidths:p.map(a=>a[2]===cz&&a[0]>=1896&&a[0]<=1944?90:6)};
}
export const urbanHalfWidth=x=>6+84*Math.max(0,Math.min(1,(x-x0)/16,(x1-x)/16));
const box=(x,y,z,w,h,d)=>({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});
const pieces=[];
function solid(x,y,z,w,h,d,c){pieces.push({x,y,z,w,h,d,c,solid:true});}
function detail(x,y,z,w,h,d,c,glow=0){pieces.push({x,y,z,w,h,d,c,glow});}
// A genuinely walkable plaza, four low-rise street blocks and sheltered
// stalls. The air lanes cross overhead at y105 and 127; roof heights and
// protrusions remain below 98m. Road and plaza remain wide and unobstructed.
for(const [x,z,w,d,h,c] of [
  [1905,910,16,26,12,0x8a877a],[1935,910,16,26,13,0x526d72],
  [1905,1008,16,26,13,0x7e7467],[1935,1008,16,26,10,0x626e70],
  [1909,885,12,12,8,0x858e83],[1931,885,12,12,10,0x697e83],
]){
  const y=urbanY(x+w/2),s=z<cz?1:-1;
  // Deep structural cores under the occupied frontage make the deck a
  // supported metropolitan block instead of a thin isolated platform.
  solid(x,y-14,z,w-1,28,d-2,0x48555b);
  solid(x,y+h/2,z,w,h,d,c);
  detail(x,y+h-.5,z,w+.35,.8,d+.35,0x394b50);
  detail(x+w*.22,y+h+1,z-d*.25,3,2,4,0x536168);
  // Deep street-facing bays and glazing; decor stays against actual wall.
  for(let a=-w/2+2;a<w/2-1;a+=4)for(let level=4;level<h-1;level+=3)
    detail(x+a,y+level,z+s*(d/2+.035),2.45,1.55,.07,0xe5c69b,level===4?.6:0);
  for(let a=-w/2+2;a<w/2-1;a+=4)detail(x+a,y+1.7,z+s*(d/2+.045),2.9,2.2,.09,0x314e52);
  detail(x,y+3.4,z+s*(d/2+.5),w-.5,.22,1.2,0x376e72);
  detail(x,y+3.8,z+s*(d/2+.18),5,.45,.25,0xe9b576,.8);
}
// Plaza seats and planters with physical collision. Canopied market
// counters are open from the circulation side, not painted onto a bridge.
for(const x of [1905,1935]) {
  const z=985,y=urbanY(x+3);
  solid(x,y+.6,z,5,1.2,2,0x6d7a70);
  detail(x,y+1.15,z,4.6,.2,1.7,0x56734e);
  for(const dz of [-1,1]) for(const dx of [-1,1])solid(x+dx*2.4,y+1.7,z+dz*1.6,.18,3.4,.18,0x586e70);
  solid(x,y+3.55,z,5.2,.25,3.8,0x9d8665);
}
for(const x of [1908,1932]) {
  const y=urbanY(x+1.5);
  solid(x,y+.35,937,3,.7,1.2,0x626d65);
  detail(x,y+.8,937,2.8,.3,1,0x657d4c);
}
// Accessible upper promenade: ramps 4m above the descending grade, with
// a level overlook; no new build/flight coordinates or save fields.
export const URBAN_RAMP={from:[1899,urbanY(1899),1028],to:[1931,urbanY(1899)+4,1028],end:[1943,urbanY(1899)+4,1028],width:6};
export const URBAN_MARKERS=[
  {id:'urban:exchange',name:'Exchange crossroads',point:[1920,urbanY(1920),960],blurb:'The boulevard and two public streets meet here.'},
  {id:'urban:market',name:'Exchange market plaza',point:[1920,urbanY(1920),985],blurb:'Sheltered counters, open civic plaza and street frontage.'},
  {id:'urban:overlook',name:'Exchange overlook',point:URBAN_RAMP.end,blurb:'Walk up the public promenade from the market level.',pedestrian:true}
];
export const urbanBoxes=pieces.filter(p=>p.solid).map(p=>box(p.x,p.y,p.z,p.w,p.h,p.d));
export const URBAN_SHOP={id:'s_exchange_provisions',point:[1905,urbanY(1905),981.5]};
let clear=null,mesh=null,shopHandle=null;
export function ensureUrbanNeighborhood(){
  if(!clear)clear=addProvider('city',(x,z,r,out)=>{
    if(x+r<URBAN.x0||x-r>URBAN.x1||z+r<URBAN.z0||z-r>URBAN.z1)return;
    for(const b of urbanBoxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);
  });
}
function unload(){
  if(!mesh)return;
  mesh.removeFromParent();mesh.traverse(o=>{if(o.isMesh)o.geometry.dispose();});mesh=null;
}
export function updateUrbanNeighborhood(pos,quality=G.quality){
  ensureUrbanNeighborhood();
  const p=G.player?.pos,shop=URBAN_SHOP.point,close=p&&Math.hypot(p.x-shop[0],p.y-shop[1],p.z-shop[2])<60;
  if(close&&!shopHandle&&G.api?.interact)shopHandle=G.api.interact({zone:'city',footOnly:true,pos:V3(...shop),r:3,label:'Browse Exchange Provisions',f:()=>{if(G.zone==='city'&&G.mode==='foot')G.api.shop(URBAN_SHOP.id);}});
  else if(!close&&shopHandle){shopHandle.remove();shopHandle=null;}
  const r=quality===0?400:650,d=Math.hypot(pos.x-cx,pos.z-cz,pos.y-75);
  if(d>r+100){unload();return;}if(mesh||d>r)return;
  const k=new Kit();for(const p of pieces)k.box(p.x,p.y,p.z,p.w,p.h,p.d,p.c,{flat:true,glow:p.glow||undefined});
  mesh=k.build({compact:true,cast:false});roots.city.add(mesh);
}
export function releaseUrbanNeighborhood(){unload();shopHandle?.remove();shopHandle=null;clear?.();clear=null;}
export const urbanStats=()=>({boxes:urbanBoxes.length,meshes:mesh?.children.length||0,triangles:mesh?.children.reduce((n,o)=>n+(o.geometry?.attributes.position.count||0)/3,0)||0});
export function urbanMap(layerOf){
  const item=({id,name,point,blurb,pedestrian})=>{const p=V3(...point);return {id,name,x:p.x,y:p.y,z:p.z,p,layer:layerOf(p.y),kind:'place',noTaxi:true,blurb,pedestrian};};
  return URBAN_MARKERS.map(item);
}
export const urbanRoadMap=layerOf=>[
  {name:'Exchange cross street',points:[[1920,882],[1920,1037]],layer:layerOf(75)},
  {name:'Market promenade',points:[[1899,1028],[1931,1028],[1943,1028]],layer:layerOf(82),pedestrian:true}
];
export function urbanNear(q){
  return q.x>=URBAN.x0&&q.x<=URBAN.x1&&Math.abs(q.z-URBAN.cz)<=urbanHalfWidth(q.x)&&Math.abs((q.y??urbanY(q.x))-urbanY(q.x))<15;
}
const cross=[1920,960],entry=[1899,1028],approach=[1895,1028];
export function urbanClear(x,z,radius=.45){
  if(x<1840||x>2000||Math.abs(z-960)+radius>Math.min(urbanHalfWidth(x-radius),urbanHalfWidth(x+radius))-.15)return false;
  // The guarded promenade can only be entered through its open west end.
  if(x+radius>=1898.8&&x-radius<=1943.2&&Math.abs(z-1028)<=3.2+radius)return false;
  const y=urbanY(x);
  return !urbanBoxes.some(b=>b.x0<x+radius&&b.x1>x-radius&&b.z0<z+radius&&b.z1>z-radius&&b.y0<y+3.4&&b.y1>y+.05);
}
function path(a,b,radius){return boundedGroundPath(a,b,{clear:(x,z)=>urbanClear(x,z,radius),center:cross,extent:100});}
function aboveRamp(q){
  if(q.x<1899||q.x>1943||Math.abs(q.z-1028)>3)return false;
  const h=urbanY(1899)+Math.min(4,(q.x-1899)/8);
  return h-urbanY(q.x)>.6&&Math.abs(q.y-h-1.1)<.5;
}
export function urbanExit(q,radius=.45){
  if(aboveRamp(q)){
    const p=path(approach,cross,radius);
    return p&&[[q.x,q.z],entry,...p];
  }
  return path([q.x,q.z],cross,radius);
}
export function urbanPath(q,radius=.45){
  const goal=q.id==='urban:overlook'?approach:[q.x,q.z],p=path(cross,goal,radius);
  if(!p)return null;
  const rows=p.map(([x,z])=>[x,urbanY(x),z]);
  if(q.id==='urban:overlook')rows.push(URBAN_RAMP.from,URBAN_RAMP.to,URBAN_RAMP.end);
  return rows;
}

// Map geometry comes from surveyed support/solid data, not decorative pixels.
export function urbanMapArea(layerOf){
  const decks=[];
  for(let x=URBAN.x0;x<URBAN.x1;x+=2){const w=Math.min(urbanHalfWidth(x),urbanHalfWidth(x+2));decks.push([x,960-w,x+2,960+w,0]);}
  const blocks=urbanBoxes.filter(b=>b.y1>urbanY((b.x0+b.x1)/2)+.6&&b.y0<98).map(b=>[b.x0,b.z0,b.x1,b.z1,b.y1-75]);
  return {id:'urban:exchange',name:'Exchange neighborhood',x:1920,z:960,y:75,layer:layerOf(75),row:true,geo:{decks,blocks,paths:[[1920,882,1920,1037]],pads:[],bounds:[1880,870,1960,1050]}};
}
