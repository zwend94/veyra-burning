// First authored compact seam: the port-to-market boulevard's sheltered
// pedestrian frontage. All surfaces/collision derive from the same coordinates.
// Mount only when the relocated districts and original Glassway are integrated.
import {THREE,Kit,V3,G,sign} from './core.js';
import {roots,addProvider} from './world.js';
import {roadHeight} from './road.js';
import {compactBoulevardPlan} from './connected-worlds-plan.js';
import {acquireAsset} from './asset-library.js';
import {placeAssets} from './asset-places.js';
const Y=x=>30+(x+1145)*15/137;
export const FRONTAGE={x0:-1134,x1:-1022,z0:-1280,z1:-1258};
const FRONTAGE_PAVEMENT=compactBoulevardPlan();
export const FRONTAGE_SHOP={point:[-1082,Y(-1082),-1274.4],id:'s_glassway_provisions'};
const blocks=[];
const solid=(x,y,z,w,h,d,c)=>blocks.push({x,y,z,w,h,d,c,solid:true});
const visual=(x,y,z,w,h,d,c,glow)=>blocks.push({x,y,z,w,h,d,c,glow});
const colors=[0xb1a38a,0x6a827d,0x827a9a,0xa9a18d,0x748b8e];
// Mixed inhabited structures: port-side repair and provisions, shaded market
// arcades and upper residential bays. Deep podiums, distinct trim and inset
// openings rather than identical unbroken wall panels.
for(const [i,x] of [-1119,-1101,-1082,-1063,-1044].entries()){
 const w=14,d=9,z=-1275.5,y=Y(x+w/2),h=[15,21,11,24,18][i],c=colors[i];
 if(i!==2)solid(x,y+h/2-1,z,w,h+2,d,c);
 else {
  // Open, genuinely walkable provisions room. Floor joins the graded
  // avenue at the doorway; walls/roof/counter share visible collision.
  const floor=Y(x);
  // The street already extends continuously under the room. No second floor
  // AABB or raised lip: real player gravity/steering must cross the doorway
  // on the same graded deck. Align only the visible tiled insert to it.
  const slope=Math.atan(15/137);visual(x,floor+.035,z,w/Math.cos(slope),.06,d,0x787b71);blocks.at(-1).rz=slope;
  solid(x,floor+2.25,z-d/2+.2,w,4.5,.4,c);
  for(const side of [-1,1]){
   solid(x+side*(w/2-.2),floor+2.25,z,.4,4.5,d,c);
   solid(x+side*4.95,floor+2.25,z+d/2-.2,4.1,4.5,.4,c);
  }
  solid(x,floor+4.1,z+d/2-.2,5.8,.8,.4,c);
  solid(x,floor+(h+4.5)/2,z,w,h-4.5,d,c);
  solid(x,floor+.47,z-2.4,5.8,.94,1.1,0x526a68);
  visual(x,floor+.98,z-2.4,6.1,.12,1.3,0xc1a27c);
  for(const side of [-1,1])for(let shelf=0;shelf<3;shelf++){
   visual(x+side*5.5,Y(x+side*5.5)+.42+shelf*.75,z-2.6,1.1,.14,3,0x9c9d83);
   for(let j=0;j<3;j++)visual(x+side*5.5,Y(x+side*5.5)+.65+shelf*.75,z-3.5+j*.9,.65,.45,.6,colors[(j+shelf)%colors.length]);
  }
 }
 if(i!==2)solid(x,y-10,z,w-1,18,d-1,0x434e55);else solid(x,Y(x-w/2)-10,z,w-1,18,d-1,0x434e55);
 visual(x,y+h,z,w+.4,.6,d+.3,0x394a4c);
 visual(x,y+h+2,z,w-5,4,d-3,0x6d777b);
 for(const off of [-6,-2,2,6]){
   if(i!==2||Math.abs(off)>3)visual(x+off,y+2,z+d/2+.04,2.6,2.8,.08,0x223e43);
   visual(x+off,y+3.65,z+d/2+.15,3.1,.18,.3,i<2?0xd8a65d:0x8ddecb,.65);
   for(let level=6;level<h-1;level+=4)visual(x+off,y+level,z+d/2+.03,2.6,1.7,.07,i<2?0xe0b975:0x8ebfc1,.28);
 }
 visual(x,y+4.3,z+d/2+.8,w+.1,.3,1.6,0x376e72);
 visual(x,y+4.7,z+d/2+.05,8,.45,.14,i===2?0xffd395:0x769f98,.7);
}
// Actual benches, planters and lamp columns stay outside the travel strip.
for(const x of [-1113,-1092,-1072,-1051,-1030]){
 const y=Y(x+.9);
 solid(x,y+.35,-1267,1.4,.7,1.8,0x67796b);
 visual(x,y+.83,-1267,1.2,.3,1.5,0x567a55);
 visual(x,y+2.3,-1261.5,.16,4.6,.16,0x43525a);
 visual(x,y+4.5,-1261.5,.7,.16,.65,0xffd5a1,.8);
}
export const frontageBoxes=blocks.filter(b=>b.solid).map(b=>({x0:b.x-b.w/2,x1:b.x+b.w/2,y0:b.y-b.h/2,y1:b.y+b.h/2,z0:b.z-b.d/2,z1:b.z+b.d/2}));
export const frontageSupport=(x,z,ceiling=Infinity)=>roadHeight(FRONTAGE_PAVEMENT,x,z,ceiling);
export function mountCompactFrontage({root=roots.city,acquire=acquireAsset,interaction=true}={}){
 const group=new THREE.Group();group.name='Port–Market seam frontage';
 root.add(group);let fallback=null;
 const makeFallback=()=>{const k=new Kit();for(const b of blocks)k.box(b.x,b.y,b.z,b.w,b.h,b.d,b.c,{flat:true,glow:b.glow,rz:b.rz});fallback=k.build({compact:true,cast:false,staticBuffers:true});const banner=sign('GLASSWAY PROVISIONS',7.6,'#d8f3de',{ratio:7,bg:'#284c4e'});banner.position.set(-1082,Y(-1082)+4.25,-1270.1);banner.userData.ownTexture=true;fallback.add(banner);group.add(fallback);};
 const dropFallback=()=>{if(!fallback)return;fallback.removeFromParent();fallback.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.userData.ownTexture){o.material.map.dispose();o.material.dispose();}}});fallback=null;};

 const dropSolids=addProvider('city',(x,z,r,out)=>{for(const b of frontageBoxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
 // Procedural occupied walls are always good fallback; existing authored GLBs
 // attach within their surveyed facade/sidewalk footprint at interaction range.
 const assets=[
  {id:'metro-civic-colonnade',x:-1101,z:-1270.1,y:Y(-1099),yaw:0,s:.8},
  {id:'street-tree',x:-1030,z:-1267,y:Y(-1029),yaw:0,s:.8},
  {id:'compact-port-upper',x:-1119,z:-1270.5,y:Y(-1112)+4.4,yaw:0,s:[1,1,1]},
  {id:'compact-market-upper',x:-1063,z:-1270.4,y:Y(-1056)+4.5,yaw:0,s:[1,1.64,1]}
 ];
 let generation=0,closed=false,active=[],pending=false,inside=false,attempted=false,handle=null,renderQuality=G.quality;
 // These two render-only alternatives have identical registered envelopes.
 // Keep the original compact Low skin. The existing asset placer resolves
 // the authored Medium/High family with bounded near-field swaps; the
 // surveyed room/counter remains the only collision and interaction owner.
 // The existing inside gate remains the outer stream boundary (55/80 Low,
 // 110/150 otherwise). Allow its own hysteresis from the facade centre.
 const facadeRow={at:[-1082,-1278.7],y:Y(-1082),scale:.93,solid:false};
 const fronts=placeAssets({parent:group,zone:'city',acquire,quality:()=>renderQuality,rows:[
  {...facadeRow,id:'storefront-provisions',range:100,when:()=>inside&&renderQuality===0&&typeof location!=='undefined'},
  {...facadeRow,id:'frontage-provisions',range:170,when:()=>inside&&renderQuality>0&&typeof location!=='undefined'}
 ]});
 function clear(){generation++;for(const a of active)a.release();active=[];pending=false;attempted=false;}
 const stats=()=>{let meshes=0,triangles=0;fallback?.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return {blocks:frontageBoxes.length,boxes:frontageBoxes.length,meshes,triangles,assets:[...active.map(a=>a.scene.name),...fronts.group.children.map(o=>o.userData.assetVariantId)],pending};};
 const update=(pos,quality=G.quality)=>{
  if(closed)return;renderQuality=quality;
  const near=Math.hypot(pos.x+1082,pos.y-Y(-1082),pos.z+1269),load=quality===0?55:110,unload=quality===0?80:150;
  const visible=near<(fallback?620:520);if(visible&&!fallback)makeFallback();else if(!visible&&fallback)dropFallback();
  const nextInside=near<=load||(inside&&near<unload);
  if(!nextInside&&inside)clear();inside=nextInside;fronts.update(0,pos);
  if(inside&&!attempted&&!pending&&typeof location!=='undefined'){
   pending=true;attempted=true;const epoch=generation;
   const selected=quality===0?[assets[0],assets[pos.x<-1082?2:3]]:assets;
   Promise.all(selected.map(async a=>{try{const r=await acquire(a.id);if(closed||epoch!==generation){r.release();return;}r.scene.position.set(a.x,a.y,a.z);r.scene.rotation.y=a.yaw;if(Array.isArray(a.s))r.scene.scale.set(...a.s);else r.scene.scale.setScalar(a.s);r.scene.name=a.id;group.add(r.scene);active.push(r);}catch{}})).finally(()=>{if(epoch===generation)pending=false;});
  }
  const p=G.player?.pos,here=interaction&&p&&Math.hypot(p.x+1082,p.y-Y(-1082),p.z+1269)<60&&G.api?.interact;
  if(here&&!handle)handle=G.api.interact({zone:'city',footOnly:true,pos:V3(...FRONTAGE_SHOP.point),r:3,label:'Browse Glassway provisions',f:()=>{if(G.mode==='foot'&&G.zone==='city')G.api.shop(FRONTAGE_SHOP.id);}});
  else if(!here&&handle){handle.remove();handle=null;}
 };
 function release(){if(closed)return;closed=true;clear();fronts.dispose();handle?.remove();dropSolids();dropFallback();group.removeFromParent();}
 return {group,update,release,stats};
}
