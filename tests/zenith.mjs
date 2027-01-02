// Real authored meshes, dock / map registry, merchant transactions, local game
// rules and save compatibility. Browser walking/input remains an acceptance gate.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{};
const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {G,V3,mats}=await import('../js/core.js');
const {buildZenith,zenithPoint,zenithContains,chooseZenithSurfaceNode,ZENITH_POS,ZENITH_SHOPS,zenithTransitAllowed,zenithFlightPath,zenithKeeperPoint,zenithKeeperYaw,ZENITH_POINTS,ZENITH_ALL_SHOPS}=await import('../js/zenith.js');
const {caps,CAPS,buildSpace}=await import('../js/space.js');
const {groundAt,solid,lineClear,addProvider,moveBody}=await import('../js/world.js');
const {registerOrbit,savedPlace}=await import('../js/universe.js');
const {makeDockPlace,dockDecision,chartFacility}=await import('../js/orbit-facilities.js');
const {merchant,merchantRecipes}=await import('../js/merchants.js');
const {newGarden,gardenAI,gardenMove,newDials,dialMove,settleWin}=await import('../js/zenith-games.js');
const {newSandbox,sandboxAction,sandboxView,simulatorMove}=await import('../js/zenith-sandbox.js');
const {newGame,turn,legalMoves,view,aiMove,play}=await import('../js/cards.js');
const {upgrade}=await import('../js/saves.js');
const {VEH}=await import('../js/ships.js');
const {rng}=await import('../js/core.js');
const {DISTRICTS,buildDistrict}=await import('../js/districts.js');
const {linkNodes}=await import('../js/crowd.js');
const {reachable}=await import('../js/finds.js');
const {rpgLoad}=await import('../js/rpg.js');
const C=await import('../js/commerce.js');
registerOrbit({zone:'space',capitals:()=>caps});
G.zone='space';G.flags={};G.credits=1000;G.story=8;G.cargo={};G.mods=[];rpgLoad();
const authored=buildZenith();assert.ok(authored.boxes.length>20);
let draws=0,tris=0;authored.fore.traverse(m=>{if(m.isMesh){draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
assert.ok(draws<=8&&tris<=12000,JSON.stringify({draws,tris}));
// Material-only contrast correction preserves the exact previously accepted
// shell, collision envelope and batch count, and never modifies global hull.
assert.deepEqual([draws,tris,authored.boxes.length],[7,11980,646]);
const {zenithDeckMaterial}=await import('../js/zenith-visuals.js');
assert.equal(authored.fore.userData.lit.material,zenithDeckMaterial);
assert.notEqual(zenithDeckMaterial,mats.hull);assert.equal(zenithDeckMaterial.map,null);
assert.equal(zenithDeckMaterial.roughness,mats.hull.roughness);
const shaderFixture=()=>({vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <emissivemap_fragment>'});
const localShader=shaderFixture(),ordinaryHull=shaderFixture();zenithDeckMaterial.onBeforeCompile(localShader);mats.hull.onBeforeCompile(ordinaryHull);
assert.ok(localShader.fragmentShader.includes('totalEmissiveRadiance+=ambient')&&!ordinaryHull.fragmentShader.includes('totalEmissiveRadiance+=ambient'));
assert.ok(localShader.fragmentShader.includes('diffuseColor.rgb*0.24')&&localShader.fragmentShader.includes('vOP.y-71.0'));
console.log(JSON.stringify({zenithLocalDraws:draws,zenithLocalTriangles:tris,colliders:authored.boxes.length}));
buildSpace();
const {initOrbitMarket,layout}=await import('../js/orbitmarket.js');G.handles=[];initOrbitMarket();
const {MARKET_PATH,MARKET_X,RETAIL_BAYS,MARKET_SHOPS,COMMERCIAL_MODELS,commercialModelSlots,createCommercialDressing}=await import('../js/zenith-commercial.js');
const z=caps.zenith,pl=makeDockPlace('space','zenith',z,CAPS.zenith);
assert.ok(z.alive&&pl.pads.length>=2&&dockDecision(pl,{zone:'space'}).ok);
// Actual stock player autopilot uses a centripetal Catmull-Rom curve.
const {THREE:TH}=await import('../js/core.js');
for(const depart of [true,false]){
  const v={pos:depart?pl.pads[0].clone().add(V3(0,2,0)):V3(ZENITH_POS[0]+30,ZENITH_POS[1]+13,ZENITH_POS[2]+418),D:{rest:2}};
  const cv=new TH.CatmullRomCurve3(zenithFlightPath(v,pl,depart),false,'centripetal');
  for(let i=0;i<=400;i++){const p=cv.getPoint(i/400);if(p.z>ZENITH_POS[2]+165&&p.z<ZENITH_POS[2]+235){
    assert.ok(p.y>ZENITH_POS[1]+34,JSON.stringify({depart,p}));assert.equal(solid(p.x,p.y,p.z,4).length,0);
  }}
}
assert.ok(chartFacility('zenith',z,CAPS.zenith).arrival.z>pl.mouth.z);
assert.equal(savedPlace([pl],'zenith','space'),pl);assert.equal(savedPlace([pl],'zenith','city'),undefined);
const route=(points,y)=>{for(let i=0;i<points.length;i++){
  const [x,z]=points[i],q=V3(ZENITH_POS[0]+x,ZENITH_POS[1]+y,ZENITH_POS[2]+z);
  assert.ok(zenithContains(q.clone().add(V3(0,1,0))),JSON.stringify(q));
  assert.equal(groundAt(q.x,q.y+.5,q.z,.1),q.y);
  assert.equal(solid(q.x,q.y+1,q.z,.4,.8).length,0,JSON.stringify(q));
  if(i) {const a=points[i-1],p=V3(ZENITH_POS[0]+a[0],q.y+1,ZENITH_POS[2]+a[1]);assert.ok(lineClear(p,q.clone().add(V3(0,1,0))),JSON.stringify([p,q]));}
}};
route([[0,-70],[0,-17],[39,-17]],0);
route(MARKET_PATH,0);
// Drive the actual collision controller over the entire concourse in both directions.
function walk(path,y=0){const w=(n)=>V3(ZENITH_POS[0]+n[0],ZENITH_POS[1]+y,ZENITH_POS[2]+n[1]);const body={p:w(path[0]),v:V3(),w:.35,h:1.8,ground:true}; for(const n of path.slice(1)){const target=w(n);for(let step=0;body.p.distanceTo(target)>.15&&step<1800;step++){const d=target.clone().sub(body.p);body.v.copy(d).normalize().multiplyScalar(Math.min(5,d.length()/.05));body.v.y=-.2;moveBody(body,.05);assert.ok(Math.abs(body.p.y-target.y)<.02,'walk fell or climbed');}assert.ok(body.p.distanceTo(target)<.16,JSON.stringify({n,at:body.p}));}}
walk(MARKET_PATH);walk([...MARKET_PATH].reverse());
// The original commodity boards remain untouched; merchant approaches are
// now entirely interior, with no jumps, elevation change or exterior detour.
for(const [i,x] of MARKET_X.entries()){const s=layout().stalls[i];assert.equal(s.x,ZENITH_POS[0]+x);assert.equal(s.y,ZENITH_POS[1]);assert.equal(s.z,ZENITH_POS[2]+190);route([[x,215],[x,212],[x+12,212],[x+12,190]],0);}
for(const {point,side,z} of RETAIL_BAYS){
  const shop=ZENITH_SHOPS.find(m=>m.point===point),q=zenithPoint(point);
  assert.equal(q.y,ZENITH_POS[1]);assert.equal(q.x,ZENITH_POS[0]+side*31);
  assert.equal(zenithKeeperYaw(shop),-side*Math.PI/2);
  for(const pad of authored.dock.pads){const [x,,mz]=pad,path=[[x,mz],[0,mz],[0,12],[0,z],[side*31,z]];
    route(path,0);walk(path);walk([...path].reverse());}
  assert.equal(solid(q.x+side*9,q.y+.8,q.z,.4,.7).length>0,true,'physical retail counter '+point);
}
// Edge barriers prevent falls at the exposed concourse.
for(const [x,z] of [[134,55],[-420,215],[0,224],[40,205],[-355.5,190]])assert.ok(solid(ZENITH_POS[0]+x,ZENITH_POS[1]+1.4,ZENITH_POS[2]+z,.4,.7).length,JSON.stringify({x,z}));
route([[0,54],[0,30],[0,10],[0,-10],[0,-65],[0,-70]],0);
route([[0,-65],[35,-65]],0);
route([[35,-65],[12,-65],[0,-65],[0,-55],[-12,-55],[-12,-40],[-30,-40]],12);
route([[0,-55],[-34,-55],[-34,-71]],12);
route([[12,-65],[12,-40],[31,-40]],12);
for(const shop of ZENITH_SHOPS){const m=merchant(shop.id),p=zenithPoint(shop.point);assert.ok(C.listing(shop.id).every(q=>q.key));assert.equal(m.zone,'space');assert.equal(m.place,'zenith');assert.ok(m.stock.length);assert.equal(groundAt(p.x,p.y+.5,p.z,.1),p.y);assert.equal(solid(p.x,p.y+1,p.z,.4,.8).length,0);}
route([[0,-65],[12,-65],[12,-40],[-12,-40],[-30,-40]],12);
// Five new connected districts use actual shared floor/collider and lift
// registration data. Exercise all accessible desks from either lift door,
// verify bidirectional adjacent stops and reject obsolete/off-level callbacks.
const {HUB_DISTRICTS,HUB_DESKS,HUB_LIFTS,HUB_POINTS,HUB_COVERAGE,hubLiftAllowed,hubDistrictAt,hubRoutePoint,hubNodes,HUB_EXPRESS_TARGETS,hubExpressDestination}=await import('../js/zenith-hub.js');
assert.equal(HUB_DISTRICTS.length,5);assert.equal(HUB_LIFTS.length,8);
for(const a of HUB_DISTRICTS)for(const b of HUB_DISTRICTS){
  assert.equal(hubDistrictAt(a.y+1.1),a);let here=a,y=a.y+1.1,legs=0;
  if(a!==b){assert.equal(hubRoutePoint(a.y+1.1,b.y,[15,a.y+1.1,10]).point,'hub-'+a.id+'-front');assert.equal(hubRoutePoint(a.y+1.1,b.y,[12,a.y+1.1,-72]).point,'hub-'+a.id+'-directory');}
  while(here!==b){const r=hubRoutePoint(y,b.y),l=HUB_LIFTS.find(q=>q.from===r?.point);assert.ok(l);y=HUB_POINTS[l.to][1];here=hubDistrictAt(y);assert.ok(++legs<=4);}
  assert.equal(hubRoutePoint(y,b.y),null);
}
for(const l of HUB_LIFTS){
  const a=HUB_POINTS[l.from],b=HUB_POINTS[l.to];assert.ok(HUB_LIFTS.some(q=>q.from===l.to&&q.to===l.from));
  const d=HUB_DISTRICTS.findIndex(q=>q.y===a[1]),e=HUB_DISTRICTS.findIndex(q=>q.y===b[1]);assert.equal(Math.abs(d-e),1);
  const state={zone:'space',mode:'foot',alive:true,frozen:false,busy:false,point:[a[0],a[1]+1.1,a[2]]};
  assert.ok(hubLiftAllowed(l.from,state));
  for(const other of [{point:b},{mode:'fly'},{frozen:true},{busy:true},{alive:false},{zone:'city'}])assert.equal(hubLiftAllowed(l.from,{...state,...other}),false);
  route([[a[0],a[2]],[0,-76],[-a[0],a[2]]],a[1]);walk([[a[0],a[2]],[0,-76],[-a[0],a[2]]],a[1]);
}
for(const desk of HUB_DESKS){
  const [x,y,z]=HUB_POINTS['hub-'+desk.id];
  for(const side of [-5,5]){const path=[[side,-76],[10,-68],[10,z],[x,z]];route(path,y);walk(path,y);walk([...path].reverse(),y);}
}
for(const d of HUB_DISTRICTS){
  route([[12,-72]],d.y);
  const at=HUB_POINTS['hub-'+d.id+'-directory'];
  const state={zone:'space',mode:'foot',alive:true,frozen:false,busy:false,point:[at[0],at[1]+1.1,at[2]]};
  for(const t of HUB_EXPRESS_TARGETS.filter(t=>t.id!==d.id)){
    const dest=hubExpressDestination(d.id,t.id,state);assert.deepEqual(dest,t.point);
    route([[dest[0],dest[2]]],dest[1]);
  }
  for(const extra of [{zone:'city'},{mode:'fly'},{alive:false},{frozen:true},{busy:true},{point:[12,d.y,-34]},{point:[NaN,d.y,-72]}])assert.equal(hubExpressDestination(d.id,'hangar',{...state,...extra}),null);
  assert.equal(hubExpressDestination(d.id,d.id,state),null);
  assert.equal(hubExpressDestination(d.id,'not-a-deck',state),null);
}
const {ZENITH_PAVILIONS,PAVILION_POINTS,ZENITH_PUBLIC_SHOPS,ZENITH_ROOMS,ZENITH_HOSTS,ARRIVAL_ISLANDS,zenithHostDestinations}=await import('../js/zenith-pavilions.js');
const {boundedGroundPath}=await import('../js/surface-path.js');
let publicWalks=0;
for(const d of HUB_DISTRICTS){
 const point=HUB_POINTS['hub-'+d.id+'-front'];
 const state={zone:'space',mode:'foot',alive:true,frozen:false,busy:false,point:[point[0],point[1]+1.1,point[2]]};
 route([[point[0],point[2]]],d.y);
 for(const t of HUB_EXPRESS_TARGETS.filter(t=>t.id!==d.id)){
   const dst=hubExpressDestination(d.id,t.id,state,'front');
   assert.deepEqual(dst,t.id==='hangar'?t.point:HUB_POINTS['hub-'+t.id+'-front']);route([[dst[0],dst[2]]],dst[1]);
 }
 for(const extra of [{zone:'city'},{mode:'fly'},{frozen:true},{busy:true},{alive:false},{point:[12,d.y,-72]}])assert.equal(hubExpressDestination(d.id,'hangar',{...state,...extra},'front'),null);
 const rows=ZENITH_PAVILIONS.filter(a=>a.deck===d.id);assert.equal(rows.length,3);
 const clear=(x,z)=>{const p=V3(x+ZENITH_POS[0],d.y+ZENITH_POS[1],z+ZENITH_POS[2]);return Math.abs(x)<43&&z>-84&&z<14&&groundAt(p.x,p.y+.5,p.z,.1)===p.y&&!solid(p.x,p.y+1,p.z,.45,.8).length;};
 for(const a of rows){const t=PAVILION_POINTS['pavilion-'+a.id];for(const start of [[point[0],point[2]],[12,-72]]){
   const path=boundedGroundPath(start,[t[0],t[2]],{clear,center:[0,-36],extent:90,step:2});
   assert.ok(path,'public path '+d.id+' '+a.id+' '+start);route(path,d.y);walk(path,d.y);walk([...path].reverse(),d.y);publicWalks++;
 }}
}
for(const shop of ZENITH_PUBLIC_SHOPS){
 const m=merchant(shop.id),p=zenithPoint(shop.point),q=zenithKeeperPoint(shop);
 assert.ok(m.stock.length>=3&&m.zone==='space'&&m.place==='zenith');
 assert.ok(C.listing(m.id).every(q=>q.key));
 assert.equal(groundAt(q.x,q.y+.5,q.z,.1),q.y);
 assert.equal(solid(q.x,q.y+1,q.z,.35,.8).length,0,'keeper has clear standing point '+shop.id);
 assert.equal(solid(p.x,p.y+1,p.z,.35,.8).length,0,'shop clear '+shop.id);
}
const occupied=ARRIVAL_ISLANDS.reduce((n,a)=>n+a.width*a.depth,0)/(2*12*78);
assert.ok(occupied>=.35&&occupied<=.45,'programmed flank frontage remains in owner target band');
for(const a of ARRIVAL_ISLANDS){route([[a.x,a.z]],0);const q=V3(ZENITH_POS[0]+a.x,ZENITH_POS[1]+.5,ZENITH_POS[2]+a.z-2.25);assert.ok(solid(q.x,q.y,q.z,.35,.4).length,'physical lounge bench');}
for(const host of ZENITH_HOSTS){const [x,y,z]=host.point;route([[x,z]],y);assert.equal(zenithHostDestinations(host.deck).length,3);}
for(const room of ZENITH_ROOMS){
 const a=ZENITH_PAVILIONS.find(p=>p.id===room.pavilion),[x,y,z]=PAVILION_POINTS['pavilion-'+a.id],walkIn=[[x,room.front+1],[x,z]];
 route(walkIn,y);walk(walkIn,y);walk([...walkIn].reverse(),y);
 const q=V3(ZENITH_POS[0]+room.left,ZENITH_POS[1]+y+1,ZENITH_POS[2]+(room.front+room.back)/2);
 assert.ok(solid(q.x,q.y,q.z,.35,.8).length,'public room side wall collision');
}
const {ZENITH_FURNISHING_BOXES,createZenithFurnishingDressing,ZENITH_LANDMARKS}=await import('../js/zenith-furnishings.js');
const fixed=authored.boxes.filter(b=>!ZENITH_FURNISHING_BOXES.includes(b));
for(const a of ZENITH_FURNISHING_BOXES)assert.ok(!fixed.some(b=>b.x1>a.x0+.01&&b.x0<a.x1-.01&&b.y1>a.y0+.01&&b.y0<a.y1-.01&&b.z1>a.z0+.01&&b.z0<a.z1-.01),'streamed forecourt furniture clears prior geometry '+JSON.stringify(a));
const {THREE:ZTH}=await import('../js/core.js'),furnishingRoot=new ZTH.Group(),furnishing=createZenithFurnishingDressing(furnishingRoot);let disposedFurniture=0;const deckCost={};
for(const d of HUB_DISTRICTS){
 furnishing.update(V3(0,d.y+1.1,10));const stats=furnishing.stats();assert.ok(stats.deck===d.id&&stats.draws===1&&stats.triangles<=350&&furnishingRoot.children.length===1);
 furnishingRoot.children[0].traverse(o=>{if(o.isMesh)o.geometry.addEventListener('dispose',()=>disposedFurniture++);});deckCost[d.id]=stats.triangles;
 furnishing.update(V3(1,d.y+1.1,8));assert.deepEqual(furnishing.stats(),stats);
}
furnishing.update(V3(125,1.1,180));assert.equal(furnishingRoot.children.length,0);assert.equal(disposedFurniture,5,'only one active deck, all five meshes explicitly released');furnishing.clear();
console.log(JSON.stringify({furnishingBoxes:ZENITH_FURNISHING_BOXES.length,deckCost,disposedFurniture}));
// Deck interiors: solid fittings sit inside nothing else and on nobody, only the
// walked deck is resident, and leaving it frees the meshes and its sign atlas.
const {zenithInteriorBoxes,createZenithInteriorDressing,deckSigns,ROOM_NAMES}=await import('../js/zenith-interiors.js');
const fittings=zenithInteriorBoxes(),others=authored.boxes.filter(b=>!fittings.includes(b));
assert.ok(fittings.length>40&&fittings.every(b=>authored.boxes.includes(b)),'every drawn solid fitting collides');
for(const a of fittings)assert.ok(!others.some(b=>b.x1>a.x0+.02&&b.x0<a.x1-.02&&b.y1>a.y0+.02&&b.y0<a.y1-.02&&b.z1>a.z0+.02&&b.z0<a.z1-.02),'deck fitting clears prior geometry '+JSON.stringify(a));
for(const shop of ZENITH_ALL_SHOPS){const q=zenithKeeperPoint(shop);assert.equal(solid(q.x,q.y+1,q.z,.35,.8).length,0,'keeper stands clear '+shop.id);}
for(const [name,p] of Object.entries(ZENITH_POINTS)){const q=zenithPoint(name);assert.ok(!fittings.some(b=>p[0]>b.x0-.4&&p[0]<b.x1+.4&&p[2]>b.z0-.4&&p[2]<b.z1+.4&&b.y1>p[1]+.1&&b.y0<p[1]+1.8),'service point clear '+name+' '+q.toArray());}
for(const [x,y,z] of hubNodes())assert.ok(!fittings.some(b=>x>b.x0-.5&&x<b.x1+.5&&z>b.z0-.5&&z<b.z1+.5&&b.y1>y+.1&&b.y0<y+1.8),'crowd node clear');
const interiorRoot=new ZTH.Group(),interior=createZenithInteriorDressing(interiorRoot),interiorCost={};let freed=0,freedMaps=0,freedDeckMaterial=0;
zenithDeckMaterial.addEventListener('dispose',()=>freedDeckMaterial++);
for(const d of HUB_DISTRICTS){
 interior.update(V3(0,d.y+1.1,10));const stats=interior.stats();
 assert.ok(stats.deck===d.id&&stats.draws<=3&&stats.triangles<=16000&&interiorRoot.children.length===1,JSON.stringify(stats));
 assert.equal(interiorRoot.children[0].userData.lit.material,zenithDeckMaterial,'one permanent station material, not a clone per deck');
 interiorRoot.children[0].traverse(o=>{if(!o.isMesh)return;o.geometry.addEventListener('dispose',()=>freed++);o.material.map?.addEventListener('dispose',()=>freedMaps++);});
 interiorCost[d.id]=stats.triangles;interior.update(V3(1,d.y+1.1,8));assert.deepEqual(interior.stats(),stats);
}
interior.update(V3(125,1.1,180));assert.equal(interiorRoot.children.length,0);assert.equal(freedMaps,HUB_DISTRICTS.length);assert.ok(freed>=10);interior.clear();
assert.equal(freedDeckMaterial,0,'the static station still owns this shared material; remounts release meshes and sign textures instead');
assert.equal(new Set(Object.values(interiorCost)).size,HUB_DISTRICTS.length,'no two decks are the same build');
assert.deepEqual(Object.keys(ROOM_NAMES).sort(),ZENITH_ROOMS.map(r=>r.pavilion).sort(),'every room is named');
for(const d of HUB_DISTRICTS)assert.ok(deckSigns(d.id).every(s=>s.text&&s.w>0&&Math.abs(s.at[0])+s.w/2<43),'deck signs stay inside the hall '+d.id);
console.log(JSON.stringify({interiorBoxes:fittings.length,interiorCost}));
const {zenithDirections}=await import('../js/zenith-navigation.js');
for(const a of ZENITH_PAVILIONS){
 const [x,y,z]=PAVILION_POINTS['pavilion-'+a.id],target={x:x+ZENITH_POS[0],y:y+ZENITH_POS[1],z:z+ZENITH_POS[2],noTaxi:true};
 const from=V3(ZENITH_POS[0]+15,ZENITH_POS[1]+y+1.1,ZENITH_POS[2]+10),same=zenithDirections(from,target,V3(...ZENITH_POS),caps.zenith.boxes);
 assert.ok(same?.legs.length===1,'map path to actual same-floor attraction '+a.id);
 route(same.legs[0].pts.map(([x,z])=>[x-ZENITH_POS[0],z-ZENITH_POS[2]]),y);
 const other=V3(ZENITH_POS[0]+15,ZENITH_POS[1]+(y===0?60:0)+1.1,ZENITH_POS[2]+10),cross=zenithDirections(other,target,V3(...ZENITH_POS),caps.zenith.boxes);
 assert.ok(cross?.legs.length===2&&cross.steps[0].includes('express lift'),'cross-deck map path '+a.id);
}
for(const a of ZENITH_LANDMARKS){
 const [x,y,z]=a.point,target={x:x+ZENITH_POS[0],y:y+ZENITH_POS[1],z:z+ZENITH_POS[2],noTaxi:true},front=V3(ZENITH_POS[0]+15,ZENITH_POS[1]+y+1.1,ZENITH_POS[2]+10),r=zenithDirections(front,target,V3(...ZENITH_POS),caps.zenith.boxes);
 assert.ok(r?.legs.length===1,'central landmark is supported and routed');const pts=r.legs[0].pts.map(([x,z])=>[x-ZENITH_POS[0],z-ZENITH_POS[2]]);route(pts,y);walk(pts,y);walk([...pts].reverse(),y);
}
console.log(JSON.stringify({frontLiftDestinations:25,publicAttractions:ZENITH_PAVILIONS.length,publicWalks}));
route([[0,30],[0,45],[0,54]],0);walk([[0,30],[0,45],[0,54]],0);

const crowdNodes=hubNodes().map(([x,y,z])=>[ZENITH_POS[0]+x,ZENITH_POS[1]+y,ZENITH_POS[2]+z]);
const crowdLinks=linkNodes(crowdNodes,z.boxes,90);assert.ok(crowdLinks.every(a=>a.length>0));
for(let i=0;i<crowdLinks.length;i++)for(const j of crowdLinks[i])assert.equal(crowdNodes[i][1],crowdNodes[j][1],'no off-deck crowd link');
for(const side of [-44,44])assert.ok(solid(ZENITH_POS[0]+side,ZENITH_POS[1]+64,ZENITH_POS[2]-36,.4,.7).length,'grand observation window collision');
assert.equal(new Set(HUB_COVERAGE.map(r=>r.id)).size,HUB_COVERAGE.length);
for(const r of HUB_COVERAGE){assert.ok(HUB_DISTRICTS.some(d=>d.id===r.district));assert.ok(['live','fixture','external'].includes(r.status));assert.ok(r.prereq&&r.test&&r.source);for(const src of r.source.split(' / '))await readFile(new URL('../js/'+src,import.meta.url));}
console.log(JSON.stringify({fiveDecks:HUB_DISTRICTS.length,adjacentLiftEdges:HUB_LIFTS.length,liveDesks:HUB_DESKS.length,coverage:HUB_COVERAGE.length}));
assert.ok(zenithTransitAllowed({mode:'foot',zone:'city',orbitUnlocked:true},'zenith'));
assert.ok(zenithTransitAllowed({mode:'foot',zone:'space',orbitUnlocked:true},'anchorage'));
// Preserve the original narrative prerequisite in opt-in Campaign Progression.
assert.equal(zenithTransitAllowed({mode:'foot',zone:'city',orbitUnlocked:false,worldAccess:{mode:'campaign-progression'}},'zenith'),false);
// Existing and new preferences default open; the safe return route is never
// stranded by changing mode while on station. Every technical check remains.
assert.ok(zenithTransitAllowed({mode:'foot',zone:'city',orbitUnlocked:false},'zenith'));
assert.ok(zenithTransitAllowed({mode:'foot',zone:'space',orbitUnlocked:false,worldAccess:{mode:'campaign-progression'}},'anchorage'));
for(const access of [undefined,{mode:'campaign-progression'},{mode:'developer-override',overrides:{'feature:spindle-transit':'unlocked'}}])
  for(const extra of [{busy:true},{heat:2},{prologue:true},{mode:'fly'}])assert.equal(zenithTransitAllowed({mode:'foot',zone:'city',orbitUnlocked:true,worldAccess:access,...extra},'zenith'),false);
const lockedSpindle={mode:'developer-override',overrides:{'feature:spindle-transit':'locked'}};
assert.equal(zenithTransitAllowed({mode:'foot',zone:'city',orbitUnlocked:true,worldAccess:lockedSpindle},'zenith'),false);
assert.ok(zenithTransitAllowed({mode:'foot',zone:'space',orbitUnlocked:false,worldAccess:lockedSpindle},'anchorage'));
assert.equal(zenithTransitAllowed({mode:'foot',zone:'kharuun',orbitUnlocked:true},'zenith'),false);
const anchor=DISTRICTS.find(d=>d.id==='anchorage'), bld=buildDistrict(anchor,{surfaceRoads:true});
bld.links=linkNodes(bld.nodes,bld.boxes);const undo=addProvider('city',(x,z,r,out)=>{for(const b of bld.boxes)if(x+r>=b.x0&&x-r<=b.x1&&z+r>=b.z0&&z-r<=b.z1)out.push(b);});
G.zone='city';const cabin=chooseZenithSurfaceNode(bld,reachable(bld),[],p=>solid(p.x,p.y+1,p.z,.8,.9).length>0);
assert.ok(cabin,'real Anchorage reachable surface cabin');assert.equal(groundAt(cabin[0],cabin[1]+.5,cabin[2],.1),cabin[1]);
G.zone='space';undo();
let garden=newGarden();assert.equal(gardenMove(garden,99),false);for(let i=0;i<16;i++){const cell=gardenAI(garden);assert.ok(gardenMove(garden,cell));assert.equal(gardenMove(garden,cell),false);}
assert.ok(garden.done&&garden.score[0]+garden.score[1]>=16);
let dials=newDials();assert.equal(dialMove(dials,'bad'),false);for(let i=0;i<3;i++)assert.ok(dialMove(dials,'low',()=>0));assert.equal(dials.score,3);assert.equal(dialMove(dials,'low',()=>0),false);
let cards=newGame(814,0),r=rng(3);while(turn(cards)!==null){const w=turn(cards),m=aiMove(view(cards,w),1,'zenith',r);assert.ok(legalMoves(cards).length&&play(cards,m));}assert.equal(cards.phase,'over');
const liveBefore=JSON.stringify({flags:G.flags,credits:G.credits,story:G.story});const a=newSandbox(),b=newSandbox();
for(const action of ['buy','use','xp','dialogue','faction','style','companion','fund','ship','member'])assert.ok(sandboxAction(a,action));
assert.notDeepEqual(a,b);assert.equal(b.credits,250);assert.ok(a.owned.includes('stiletto')&&!b.owned.includes('stiletto'));assert.equal(sandboxView(a).paint,1);
a.race.gates.forEach(lane=>assert.ok(simulatorMove(a,lane)));assert.ok(a.race.done&&sandboxView(a).raceBest>0);assert.equal(sandboxView(b).raceBest,null);assert.equal(JSON.stringify({flags:G.flags,credits:G.credits,story:G.story}),liveBefore);
assert.ok(gardenMove(a.garden,0));assert.equal(b.garden.cells[0],0);
let writes=0;assert.equal(settleWin('garden',true,true,()=>{throw Error('sandbox reward')},()=>{throw Error('sandbox write')}),'');
assert.match(settleWin('garden',true,false,C.grant,()=>writes++),/60 cr/);assert.equal(G.credits,1060);assert.match(settleWin('garden',true,false,C.grant,()=>writes++),/already/);assert.equal(writes,1);assert.equal(G.credits,1060);
const beforeBuy=G.credits,line=C.listing('s_zenith_provisions').find(q=>q.id==='medkit');
assert.ok(line.ok&&C.buy('s_zenith_provisions',line.key).ok);assert.equal(G.credits,beforeBuy-line.price);
const save=upgrade({v:2,story:8,credits:G.credits,flags:G.flags,last:'zenith',lastZone:'space'},VEH);assert.equal(save.flags.granted['zenith-garden'],1);assert.equal(save.last,'zenith');assert.equal(save.lastZone,'space');
console.log('Zenith geometry, scoped docking and saves, walking route supports, shops, original games and fixture isolation passed');

const {createAssetLibrary}=await import('../js/asset-library.js');
const {THREE}=await import('../js/core.js');
const lib=createAssetLibrary({...(process.env.VB_ZENITH_ASSET_ROOT?{root:new URL(process.env.VB_ZENITH_ASSET_ROOT)}:{}),fetcher:async url=>{const b=await readFile(url);return {ok:true,text:async()=>b.toString(),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};}});
const manifest=await lib.listing();assert.ok(COMMERCIAL_MODELS.every(m=>!m.id||manifest.some(a=>a.id===m.id)));assert.ok(RETAIL_BAYS.every(b=>COMMERCIAL_MODELS.some(m=>m.preferred==='zenith-retail-counter'&&m.at[0]===b.side*40&&m.at[2]===b.z&&m.rot===-b.side*Math.PI/2)));
let acquired=0,released=0,drawBudget=0;const used=new Set();const visualRoot=new THREE.Group();
const dresser=createCommercialDressing(visualRoot,async id=>{const l=await lib.get(id);acquired++;used.add(id);drawBudget+=l.draws;return {...l,release(){released++;drawBudget-=l.draws;l.release();}};});
// Await actual model attachment instead of assuming 40ms of CPU/IO time.
const settle=async(check)=>{const end=Date.now()+2500;while(!check()&&Date.now()<end)await new Promise(r=>setTimeout(r,10));assert.ok(check(),"Zenith model attachment/disposal did not settle");};
const ids=new Set(manifest.map(a=>a.id));
const {EXHIBITS,nearestExhibit,exhibitApproach}=await import('../js/zenith-exhibits.js');
for(const id of ['zenith-hub-observatory-console','zenith-hub-maintenance-console']){const m=COMMERCIAL_MODELS.find(m=>m.preferred===id);assert.ok(m&&m.preferredAt[1]===m.at[1]&&m.preferredScale<=.6);}
for(const pt of [V3(31,13,-17),V3(-31,13,-17),...RETAIL_BAYS.map(b=>V3(b.side*31,0,b.z)),...HUB_DESKS.map(d=>V3(...HUB_POINTS['hub-'+d.id])),V3(-34,12,-82),V3(46,0,-17),V3(125,0,215)]){
  dresser.update(pt,true);const expected=commercialModelSlots(pt).filter(({m})=>ids.has(m.preferred)||ids.has(m.id)).length;await settle(()=>visualRoot.children.length===expected);assert.ok(visualRoot.children.length<=4&&drawBudget<=12);if(Math.abs(pt.x)>130||Math.abs(pt.x)<40||manifest.some(a=>a.id==='zenith-retail-counter'))assert.ok(visualRoot.children.length>0);
}
// New pavilion leases should be selected on the occupied floor, not on
// an identical XZ coordinate one deck above. Every reused model fits the
// authored counter envelope and is actually decoded by the shared loader.
for(const a of ZENITH_PAVILIONS){
 const p=V3(...PAVILION_POINTS['pavilion-'+a.id]),slots=commercialModelSlots(p);
 assert.ok(slots.every(({m})=>Math.abs(m.at?.[1]-p.y)<6),'on-floor dressing');
 const model=COMMERCIAL_MODELS.find(m=>m.at[0]===p.x&&m.at[1]===p.y+1.42&&m.at[2]===p.z-2.25);
 assert.ok(model&&slots.some(({m})=>m===model),'near pavilion yields its real model');
 const meta=manifest.find(m=>m.id===model.preferred);assert.ok(meta&&meta.dimensionsM[0]*model.preferredScale<=5.4&&meta.dimensionsM[2]*model.preferredScale<=1.95);
 dresser.update(p,true);await settle(()=>visualRoot.children.length===slots.filter(({m})=>ids.has(m.preferred)||ids.has(m.id)).length);assert.ok(dresser.count()<=4&&drawBudget<=12);
}
for(const a of ZENITH_LANDMARKS){
 const p=V3(...a.point),slots=commercialModelSlots(p),model=COMMERCIAL_MODELS.find(m=>m.at[0]===a.center[0]&&m.at[2]===a.center[2]&&m.preferred===a.model);
 assert.ok(model&&slots.some(({m})=>m===model),'central display is selected on approach');
 const meta=manifest.find(m=>m.id===a.model);assert.ok(meta&&meta.dimensionsM[0]*a.scale<=5.4&&meta.dimensionsM[2]*a.scale<=3.3);
 dresser.update(p,true);await settle(()=>visualRoot.children.length===slots.filter(({m})=>ids.has(m.preferred)||ids.has(m.id)).length);assert.ok(dresser.count()<=4&&drawBudget<=12);
}
// One licensed retail asset renders every existing bay with at most three
// draw calls. Validate actual instance transforms, lease limits and teardown.
dresser.clear();dresser.update(V3(0,0,-17),true);
await settle(()=>visualRoot.children.some(c=>c.name==='Zenith retail batched displays'));
const retail=visualRoot.children.find(c=>c.name==='Zenith retail batched displays');
assert.ok(retail.children.length>0&&retail.children.length<=3);
for(const mesh of retail.children){assert.ok(mesh.isInstancedMesh);assert.equal(mesh.count,RETAIL_BAYS.length);}
assert.ok(dresser.count()<=4&&drawBudget<=12);
console.log(JSON.stringify({retailInstances:RETAIL_BAYS.length,retailDraws:retail.children.length,distinctLease:1}));
dresser.clear();assert.equal(visualRoot.children.length,0);assert.equal(acquired,released);
for(const id of ['zenith-hub-observatory-console','zenith-hub-maintenance-console'])assert.ok(used.has(id),'native desk model not mounted '+id);
assert.equal(EXHIBITS.length,39);
assert.equal(new Set(EXHIBITS.map(e=>e.id)).size,39);
for(const e of EXHIBITS){
  const approach=V3(...exhibitApproach(e));
  assert.equal(nearestExhibit(approach).m,e);
  assert.equal(nearestExhibit(V3(approach.x,12,approach.z)),null);
  assert.ok(e.demonstration||ids.has(e.id));
  const q=V3(ZENITH_POS[0]+approach.x,ZENITH_POS[1]+e.y,ZENITH_POS[2]+e.z);
  assert.equal(groundAt(q.x,q.y+.5,q.z,.1),q.y);
  assert.equal(solid(q.x,q.y+1,q.z,.4,.8).length,0);
  if(!e.demonstration)assert.equal(groundAt(ZENITH_POS[0]+e.x,q.y+1.4,q.z,.1),q.y+.85);
  dresser.update(approach,true);
  await settle(()=>visualRoot.children.length===1&&(e.demonstration||used.has(e.id)));
  assert.ok(drawBudget<=12&&dresser.count()===1);
  const b=new THREE.Box3().setFromObject(visualRoot.children[0]);
  if(e.demonstration){
    let visualDraws=0;visualRoot.children[0].traverse(node=>{if(node.isMesh)visualDraws++;});
    assert.ok(visualDraws<=12,'fitted spacecraft display budget '+e.id);
    assert.ok(b.max.x-b.min.x<=2.501&&b.max.z-b.min.z<=2.501&&b.min.y>=e.y+2.64);
    continue;
  }
  assert.ok(b.min.x>=e.x-1.81&&b.max.x<=e.x+1.81&&b.min.z>=e.z-1.81&&b.max.z<=e.z+1.81&&b.min.y>=e.y+.84&&b.max.y<=e.y+3.66,JSON.stringify({id:e.id,min:b.min,max:b.max}));
}
dresser.clear();assert.equal(visualRoot.children.length,0);assert.equal(acquired,released);
if(manifest.some(a=>a.id==='zenith-retail-counter'))for(const id of ['zenith-retail-counter','zenith-restaurant-bar','zenith-dining-booth','zenith-berth-suite','zenith-game-console','zenith-gallery-gate','zenith-concourse-barrier'])assert.ok(used.has(id),'preferred GLB not loaded '+id);
let resolve;const lateRoot=new THREE.Group();const late=createCommercialDressing(lateRoot,()=>new Promise(r=>resolve=r));
late.update(V3(-40,0,8),true);await Promise.resolve();late.clear();
let dropped=0;resolve({scene:new THREE.Group(),release:()=>dropped++});await settle(()=>dropped===1);assert.equal(dropped,1);assert.equal(lateRoot.children.length,0);
for(const m of MARKET_SHOPS){const d=merchant(m.id);assert.equal(d.place,'zenith');assert.ok(C.listing(m.id).every(q=>q.key));}
console.log(JSON.stringify({connectedShops:MARKET_SHOPS.length,realAssetLeases:acquired,released}));

const H=await import('../js/safehouse.js');
G.credits=7000;G.heat=0;const oldHomes=H.homes().own.slice();
assert.ok(H.buyResidence('zenith'));assert.ok(H.owned('zenith'));assert.equal(G.credits,800);
assert.equal(H.buyResidence('zenith'),false);assert.equal(G.credits,800);
assert.deepEqual(H.homes().own,[...oldHomes,'zenith']);
const propertySave=upgrade({v:2,story:8,credits:G.credits,flags:G.flags,last:'zenith',lastZone:'space'},VEH);
assert.ok(propertySave.flags.homes.own.includes('zenith'));assert.equal(propertySave.last,'zenith');

const {newSim,simStep,recordSim,SIM_COURSES,cleanSimRecords}=await import('../js/zenith-sim.js');
const records={},practice={};for(const kind of Object.keys(SIM_COURSES)){
  const run=newSim(kind);const gates=SIM_COURSES[kind].gates;
  while(!run.done){const [x,y]=gates[run.at];simStep(run,.05,{steer:Math.max(-1,Math.min(1,(x-run.x)*10)),pitch:Math.max(-1,Math.min(1,(y-run.y)*10))});}
  assert.equal(run.hits,8);assert.ok(recordSim(records,run));assert.equal(recordSim(records,run),false);assert.ok(recordSim(practice,run));
}
assert.deepEqual(records,practice);assert.notEqual(records.zenithSim,practice.zenithSim);
assert.equal(cleanSimRecords({flight:{score:0,hits:8}}).flight,undefined);
G.flags.zenithSim=records.zenithSim;
const simSave=upgrade({v:2,story:8,credits:G.credits,flags:G.flags,last:'zenith',lastZone:'space'},VEH);
assert.deepEqual(simSave.flags.zenithSim,records.zenithSim);

const {newTargetDrill,targetTick,targetPress}=await import('../js/zenith-sim.js');
const trial=newTargetDrill(99);trial.started=true;
for(const key of trial.order){targetTick(trial,.15);assert.ok(targetPress(trial,key));}
assert.ok(trial.done&&trial.hits===10&&recordSim(practice,trial));assert.equal(records.zenithSim.targets,undefined);
assert.equal(settleWin('targets',true,true,()=>{throw Error('sandbox grant')},()=>{throw Error('sandbox save')}),'');
let simPay=0;assert.match(settleWin('flight',true,false,C.grant,()=>simPay++),/60 cr/);assert.equal(simPay,1);
assert.match(settleWin('flight',true,false,C.grant,()=>simPay++),/already/);assert.equal(simPay,1);

const {craft}=await import('../js/rpg.js');
const workshop=merchant('s_zenith_market_workshop');assert.ok(merchantRecipes(workshop).some(r=>r.id==='press_plate'));
G.cargo.scrap=4;const beforeCraft=G.credits;assert.ok(craft('press_plate',workshop.mul).ok);
assert.equal(G.cargo.scrap,undefined);assert.equal(G.cargo.plating,1);assert.equal(G.credits,beforeCraft-Math.ceil(20*workshop.mul));
assert.equal(sandboxView(a).relationship,'ally');assert.equal(sandboxView(a).companionFixture,'kept');assert.equal(sandboxView(b).companionFixture,null);

assert.equal(groundAt(ZENITH_POS[0],ZENITH_POS[1]+12.5,ZENITH_POS[2],.1),ZENITH_POS[1]);
assert.ok(solid(ZENITH_POS[0]+8,ZENITH_POS[1]+13.5,ZENITH_POS[2],.3,.6).length);

for(const shop of ZENITH_SHOPS){const p=zenithKeeperPoint(shop);assert.equal(groundAt(p.x,p.y+.5,p.z,.2),p.y);assert.equal(solid(p.x,p.y+1,p.z,.4,.8).length,0,'keeper '+shop.id);}

const Cars=await import('../js/garage.js');G.credits=5000;G.heat=0;
const price=Cars.carBuyPrice(0);assert.ok(Cars.buyCar(0));assert.equal(G.credits,5000-price);
assert.ok(Cars.buyCar(1));const cash=G.credits;assert.equal(Cars.buyCar(2),false);assert.equal(G.credits,cash);
const carSave=upgrade({v:2,story:8,credits:G.credits,flags:G.flags,last:'zenith',lastZone:'space'},VEH);assert.equal(carSave.flags.garage.cars.length,2);
assert.equal(Cars.callCar(),false,'no vehicle recall into orbit');
assert.ok(sandboxAction(a,'vehicle'));assert.equal(sandboxView(a).cars,1);assert.equal(sandboxView(b).cars,0);
