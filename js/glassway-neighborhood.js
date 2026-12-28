// Phase I: a second, shallow-gradient neighborhood on the approved
// Anchorage–Glass Market road. Coordinates are in Veyra metres.
import {glasswaySupper} from './glassway-supper.js';
import {G,Kit,V3,THREE} from './core.js';
import {roots,addProvider} from './world.js';
import {boundedGroundPath} from './surface-path.js';
import {acquireAsset} from './asset-library.js';
import {GLASSWAY_ANCHOR,GLASSWAY,GLASSWAY_RAMP,GLASSWAY_SHOP,GLASSWAY_HATCH,GLASSWAY_PARKING,GLASSWAY_TERRACE,gx,gz,localZ,glasswayY} from './glassway-layout.js';
export {GLASSWAY,GLASSWAY_RAMP,GLASSWAY_SHOP,glasswayY};
const [cx,cy,cz]=GLASSWAY_ANCHOR;
export const glasswayHalfWidth=z=>6+42*Math.max(0,Math.min(1,(100-Math.abs(localZ(z)))/20));
export function glasswayRoad(route,points){
  if(route.from!=='anchorage'||route.to!=='glass')return null;
  const p=points.flatMap((a,i)=>a[0]===cx&&a[2]===gz(640)&&points[i+1]?.[2]===gz(-640)?[a,...[100,80,-80,-100].map(z=>[cx,glasswayY(gz(z)),gz(z)])]:[a]);
  return {points:p,halfWidths:p.map(a=>a[0]===cx?glasswayHalfWidth(a[2]):6)};
}
const pieces=[],panes=[],pane=new THREE.PlaneGeometry().toNonIndexed();
function add(x,y,z,w,h,d,c,solid=false,glow=0){pieces.push({x,y,z,w,h,d,c,solid,glow});}
const block=(x,y,z,w,h,d,c)=>add(x,y,z,w,h,d,c,true);
const trim=(x,y,z,w,h,d,c,glow)=>add(x,y,z,w,h,d,c,false,glow);
// Terraced occupied masses and structural undercroft; clear through-street,
// crossing/plaza and walking spine. No structure intrudes into traffic lanes.
for(const [lx,lz,w,d,h,c] of [
  [-32,-58,22,28,22,0xb8ab95],[-32,57,22,28,18,0x8d9b98],
  [33,58,22,28,25,0x778b89],[31,-61,24,28,21,0x9e927c],
  [-32,-24,22,16,11,0xa9a18d],[-32,24,22,16,12,0x8b9c9a],
]){
  const x=gx(lx),z=gz(lz),y=glasswayY(z+d/2),s=x<cx?1:-1;
  block(x,y-12,z,w-1,24,d-1,0x45555b);
  block(x,y+h/2,z,w,h,d,c);
  block(x-s*2,y+h+2,z,w-7,4,d-8,0x6b7978);
  trim(x,y+h-.15,z,w+.1,.3,d+.1,0x374d4f);
  for(let a=-d/2+2;a<d/2-1;a+=4){
    // Keep the bright street-level reveals. Flush upper panes need only
    // the outward face, at the original glass surface on either side.
    trim(x+s*(w/2+.025),y+4,z+a,.05,2.15,2.4,0xd2d5b4,.35);
    for(let k=8;k<h-2;k+=4)panes.push([x+s*(w/2+.05),y+k,z+a,s]);
    trim(x+s*(w/2+.045),y+1.8,z+a,.09,2.6,2.8,0x284950);
  }
  trim(x+s*(w/2+.35),y+3.4,z,.7,.22,d-.2,0x397d79);
}
// Low planters and a sheltered pedestrian provisions counter. Keep full
// clearance on the marked plaza crossing and both ramp approaches.
for(const [lx,lz] of [[18,13],[18,-13],[-11,40],[-11,-40]]){
 const x=gx(lx),z=gz(lz);
 const y=glasswayY(z+1.4);block(x,y+.32,z,2.2,.64,2.8,0x607770);
 trim(x,y+.75,z,1.9,.25,2.5,0x657d4c);
}
const sx=gx(-32),sz=gz(-16),sy=glasswayY(sz);
block(sx,sy+2.15,sz,9.3,4.5,2.2,0x596663);
pieces.at(-1).collisionDepth=3.5;
trim(sx,sy+1.8,sz+1.12,8.8,2.5,.05,0x31565a);
trim(sx,sy+3.65,sz+1.13,7,.45,.07,0xe9b576,.8);
const hatch=GLASSWAY_HATCH,supper=glasswaySupper(hatch,GLASSWAY_RAMP.end[1]);
export const GLASSWAY_MARKERS=[
 {id:'glassway:cross',name:'Glassway crossroads',point:[...GLASSWAY_ANCHOR],blurb:'The sheltered crossing between Anchorage and Glass Market.'},
 {id:'glassway:market',name:'Glassway provisions',point:GLASSWAY_SHOP.point,pedestrian:true,blurb:'A public provisions counter on the descending boulevard.'},
 {id:'glassway:supper',name:'Six Minutes Fast',point:hatch,pedestrian:true,blurb:'Answer the supper bell at the striped hatch beside Glassway provisions.'},
 {id:'glassway:parking',name:'Glassway plaza parking',point:GLASSWAY_PARKING,blurb:'A clear ground-vehicle parking area beside the west plaza.'},
 {id:'glassway:terrace',name:'Glassway terrace',point:GLASSWAY_TERRACE,pedestrian:true,blurb:'Take the south ramp to the two supper signals on the upper terrace.'}
];
export const glasswayBoxes=pieces.filter(p=>p.solid).map(p=>({x0:p.x-p.w/2,x1:p.x+p.w/2,y0:p.y-p.h/2,y1:p.y+p.h/2,z0:p.z-(p.collisionDepth||p.d)/2,z1:p.z+(p.collisionDepth||p.d)/2}));
let clear=null,mesh=null,shopHandle=null,facade=null,facadeKey=null,pending=false,generation=0,failed=false;
export function ensureGlassway(){
 if(!clear)clear=addProvider('city',(x,z,r,out)=>{
  if(x+r<GLASSWAY.x0||x-r>GLASSWAY.x1||z+r<GLASSWAY.z0||z-r>GLASSWAY.z1)return;
  for(const b of glasswayBoxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);
 });
}
function unloadFacade(){generation++;pending=false;failed=false;facade?.release();facade=null;facadeKey=null;}
let drawnStage=null;
function unload(){unloadFacade();disposeBatch();}
function disposeBatch(){if(mesh){mesh.removeFromParent();mesh.traverse(o=>{if(o.isMesh)o.geometry.dispose();});mesh=null;}}
export function updateGlassway(pos,quality=G.quality){
 ensureGlassway();supper.update();
 const p=G.player?.pos,shop=GLASSWAY_SHOP.point,close=p&&Math.hypot(p.x-shop[0],p.y-shop[1],p.z-shop[2])<60;
 if(close&&!shopHandle&&G.api?.interact)shopHandle=G.api.interact({zone:'city',footOnly:true,pos:V3(...shop),r:3,label:'Browse Glassway provisions',f:()=>{if(G.zone==='city'&&G.mode==='foot')G.api.shop(GLASSWAY_SHOP.id);}});
 else if(!close&&shopHandle){shopHandle.remove();shopHandle=null;}
 const r=quality===0?400:650,d=Math.hypot(pos.x-cx,pos.z-cz,pos.y-cy);
 if(d>r+100){if(mesh)unload();return;}
 if((mesh&&drawnStage!==supper.state())||(!mesh&&d<=r)){
  disposeBatch();drawnStage=supper.state();
  const k=new Kit();
  for(const p of pieces)k.box(p.x,p.y,p.z,p.w,p.h,p.d,p.c,{flat:true,glow:p.glow||undefined});
  for(const [x,y,z,s] of panes)k.add(pane,0xd2d5b4,x,y,z,2.4,2.15,1,{flat:true,ry:s*Math.PI/2});
  supper.draw(k,drawnStage);
  mesh=k.build({compact:true,cast:false});mesh.name='Glassway Terrace';roots.city.add(mesh);
 }
 // The shared, optional asset is a street-facing skin within the authored
 // occupied wall. Keep collision, commerce and a complete fallback at all
 // qualities. Generation token prevents stale asynchronous scene attachment.
 const detail=Math.hypot(pos.x-sx,pos.y-sy,pos.z-sz), low=quality===0;
 const id=low?'storefront-provisions':'exchange-storefront', near=low?45:110, far=low?65:155;
 // On mobile mount one compact native 174-triangle facade only near the
 // counter, not the high-quality 480-triangle bay. Retain the procedural
 // fallback at every distance and during loading or failure. Generation also
 // invalidates the previous variant on a graphics-quality change.
 if((facadeKey!==null&&(facadeKey!==id||detail>far||!mesh)))unloadFacade();
 if(detail<near&&mesh&&!facade&&!pending&&!failed&&typeof location!=='undefined'){
  pending=true;facadeKey=id;const epoch=generation;
  acquireAsset(id).then(a=>{
    if(epoch!==generation){a.release();return;}
    pending=false;facade=a;
    // Model faces +Z. Low facade fits the 9.3×4.5 m counter backing
    // and ≤3.5 m authored collision depth; all paths stay unchanged.
    a.scene.position.set(sx,sy,sz+(low?1.08:.13));
    if(low)a.scene.scale.set(1.5,1.1,1);
    a.scene.name='Glassway provisions '+id;roots.city.add(a.scene);
  }).catch(()=>{if(epoch===generation){pending=false;failed=true;}});
 }
}
export function releaseGlassway(){unload();supper.release();shopHandle?.remove();shopHandle=null;clear?.();clear=null;}
export const glasswayStats=()=>({boxes:glasswayBoxes.length,meshes:mesh?.children.length||0,triangles:mesh?.children.reduce((n,o)=>n+(o.geometry?.attributes.position.count||0)/3,0)||0,optionalFacade:!!facade,facadeId:facade?facadeKey:null,facadeTriangles:facade?countTriangles(facade.scene):0});
function countTriangles(scene){let t=0;scene.traverse(o=>{if(o.isMesh)t+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});return t;}
const cross=[cx,cz],entry=[gx(34),gz(23)],approach=[gx(34),gz(28)];
export function glasswayRampFootprint(x,z){return Math.abs(x-gx(34))<3.2&&z>=gz(-32.2)&&z<=gz(23.2);}
export function glasswayNear(q){return Math.abs(localZ(q.z))<=100&&Math.abs(q.x-cx)<=glasswayHalfWidth(q.z)&&Math.abs((q.y??glasswayY(q.z))-glasswayY(q.z))<15;}
export function glasswayClear(x,z,r=.45){
 if(Math.abs(localZ(z))>135||Math.abs(x-cx)+r>Math.min(glasswayHalfWidth(z-r),glasswayHalfWidth(z+r))-.15)return false;
 if(Math.abs(x-gx(34))<=3.2+r&&z+r>=gz(-32.2)&&z-r<=gz(23.2))return false;
 const y=glasswayY(z);
 return !glasswayBoxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<y+3.4&&b.y1>y+.05);
}
const path=(a,b,r)=>boundedGroundPath(a,b,{clear:(x,z)=>glasswayClear(x,z,r),center:cross,extent:135});
function aboveRamp(q){
 if(Math.abs(q.x-gx(34))>3||q.z>gz(23)||q.z<gz(-32))return false;
 const h=GLASSWAY_RAMP.from[1]+Math.min(4,(gz(23)-q.z)/10);
 return h-glasswayY(q.z)>.6&&Math.abs(q.y-h-1.1)<.5;
}
export function glasswayExit(q,r=.45){
 if(aboveRamp(q)){const a=path(approach,cross,r);return a&&[[q.x,q.z],entry,...a];}
 return path([q.x,q.z],cross,r);
}
export function glasswayPath(q,r=.45){
 const upper=q.id==='glassway:terrace',p=path(cross,upper?approach:[q.x,q.z],r);
 if(!p)return null;
 return upper?[...p,entry,[gx(34),gz(-17)],[gx(34),gz(-31)]]:p;
}
export function glasswayMap(layerOf){
 return GLASSWAY_MARKERS.map(m=>{const p=V3(...m.point);return {...m,x:p.x,y:p.y,z:p.z,p,layer:layerOf(p.y),kind:'place',noTaxi:true};});
}
export const glasswayRoadMap=layerOf=>[
 {name:'Glassway plaza crossing',points:[[gx(-42),cz],[gx(28),cz]],layer:layerOf(cy)},
 {name:'Glassway upper terrace',points:[[gx(34),gz(23)],[gx(34),gz(-17)],[gx(34),gz(-32)]],layer:layerOf(GLASSWAY_RAMP.end[1]),pedestrian:true}
];
export function glasswayMapArea(layerOf){
 const decks=[];for(let z=gz(-100);z<gz(100);z+=2){const w=Math.min(glasswayHalfWidth(z),glasswayHalfWidth(z+2));decks.push([cx-w,z,cx+w,z+2,0]);}
 const blocks=glasswayBoxes.filter(b=>b.y1>glasswayY((b.z0+b.z1)/2)+.6).map(b=>[b.x0,b.z0,b.x1,b.z1,b.y1-cy]);
 return {id:'glassway:cross',name:'Glassway Terrace',x:cx,z:cz,y:cy,layer:layerOf(cy),row:true,geo:{decks,blocks,paths:[[gx(-42),cz,gx(28),cz]],pads:[],bounds:[GLASSWAY.x0,GLASSWAY.z0,GLASSWAY.x1,GLASSWAY.z1]}};
}
