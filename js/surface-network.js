// Approved existing-district network. Bridge geometry is streamed by nearby
// batch; actual deck/rail contact is generated from the same sampled rows.
import {G,THREE,V3,Kit} from './core.js';
import {roots,addDeck,solid} from './world.js';
import {roadPlan,roadBatches,makeRoadSupport} from './road.js';
import {bridgeCollider} from './bridge-collision.js';
import {districtGroundPath} from './surface-path.js';
import {urbanRoad,urbanY,URBAN_RAMP,URBAN,urbanMap,urbanMapArea,urbanRoadMap,urbanNear,urbanPath,urbanExit,ensureUrbanNeighborhood,updateUrbanNeighborhood,releaseUrbanNeighborhood} from './urban-neighborhood.js';
import {GLASSWAY,GLASSWAY_RAMP,GLASSWAY_ANCHOR,GLASSWAY_PARKING,glasswayRampFootprint,glasswayMap,glasswayMapArea,glasswayRoadMap,glasswayNear,glasswayPath,glasswayExit,ensureGlassway,updateGlassway,releaseGlassway} from './compact-glassway.js';
import {compactBoulevardPlan,boulevardFronted} from './connected-worlds-plan.js';
import {SURFACE_ROAD_PROPOSALS} from './surface-road-plan.js';
import {METRO_ROADS,metroGround,BLOCK,metroRoute} from './metro-plan.js';
import {ensureFabric,updateFabric,releaseFabric} from './metropolitan-fabric.js';
import {rowsRoad,rowsMap,rowsMapArea,rowsDirections,ensureConcordRows,updateConcordRows,releaseConcordRows} from './concord-rows.js';
import {DRAIN_ROAD,drainSupport,drainDirections,ensureDrainRoad,updateDrainRoad,releaseDrainRoad} from './drain-road.js';
export const SURFACE_IDS=['halden','glass','anchorage','collegium','pier','ward','canopy'];
// The surveyed Pier centreline crosses its live landing pad. Keep both
// main road links and join them outside the pad, then walk along its clear
// north edge; no new rail cut, no road vehicle in the landing circle.
const [a,b,c,d,e,f]=SURFACE_ROAD_PROPOSALS;
const pierJoin=[-1600,150,-815.5];
const pierPath=[[-1594,150,-815.5],[-1545,150,-815.5]];
const combined=[...e.points.slice(0,-1),[-1600,150,-814],pierJoin,[-1600,150,-817],...f.points.slice(2)];
export const NETWORK_ROUTES=[a,b,c,d,{from:'glass',to:'ward',points:combined,width:12},{from:'pier-road',to:'pier',points:pierPath,width:2,pedestrian:true}];
const cutPoint=(a,b,d)=>{const L=Math.hypot(b[0]-a[0],b[2]-a[2]),t=d/L;return a.map((x,i)=>x+(b[i]-x)*t);};
function physicalPoints(route){
  const p=route.points.map(q=>[...q]);
  if(route.pedestrian)return [p[0],[-1592,150,-815.5]];
  // Concord branches off the existing Envoy Skyway and shares the final
  // Collegium approach with the east seam; own neither shared segment twice.
  if(route.from==='concord'&&route.to==='collegium')return p.slice(0,-1);
  p[0]=cutPoint(p[0],p[1],15);
  p[p.length-1]=cutPoint(p.at(-1),p.at(-2),15);
  return p;
}
const plans=NETWORK_ROUTES.map(r=>{
  const make=points=>{if(r.from==='anchorage'&&r.to==='glass')return compactBoulevardPlan(points);const u=urbanRoad(r,points);return roadPlan(u.points,{halfWidth:r.width/2,halfWidths:u.halfWidths,maxStep:8});};
  const plan=make(r.points),physical=make(physicalPoints(r));
  return {...r,plan,physical,support:makeRoadSupport(plan)};
});
// The Dominion Quarter's elevated road and service ramp use the same deck, rail,
// mesh and support path as the district links.
const metroPlans=[...METRO_ROADS,DRAIN_ROAD].map(r=>{const w=rowsRoad(r),plan=roadPlan(w?.points||r.points,{halfWidth:r.width/2,halfWidths:w?.halfWidths,maxStep:6});return {...r,plan,physical:plan,support:makeRoadSupport(plan)};});
// The public overlook is a walk-only deck with matching end and side rails.
const promenade=roadPlan([URBAN_RAMP.from,URBAN_RAMP.to,URBAN_RAMP.end],{halfWidth:URBAN_RAMP.width/2,maxStep:4});
const terrace=roadPlan([GLASSWAY_RAMP.from,GLASSWAY_RAMP.to,GLASSWAY_RAMP.end],{halfWidth:GLASSWAY_RAMP.width/2,maxStep:4});
// Preserve Halden's existing south gate and crowd graph; terminate the
// obsolete long bridge in a short, physically capped public lookout. This
// is not another district route and moves with Halden in its later phase.
const haldenLookout=roadPlan([[185,0,280],[185,0,312]],{halfWidth:6,maxStep:4});
const upperRoutes=[{from:'halden-south-gate',to:'halden-lookout',pedestrian:true,plan:haldenLookout,physical:haldenLookout},{from:'urban-ramp',to:'urban-overlook',pedestrian:true,plan:promenade,physical:promenade},{from:'glassway-ramp',to:'glassway-terrace',pedestrian:true,plan:terrace,physical:terrace}];
const urbanRoutes=[...plans,...metroPlans,...upperRoutes];
export const urbanSurfacePlaces=layer=>[...urbanMap(layer),...glasswayMap(layer),...rowsMap(layer)];
// Keep single-area export for existing consumers/tests and add aggregate.
export const urbanSurfaceArea=urbanMapArea;
export const urbanSurfaceAreas=layer=>[urbanMapArea(layer),glasswayMapArea(layer),rowsMapArea(layer)];
const railHeight=1.2,railHalf=.15,deckThickness=.5;
function railRow(r,side){
  const edge=side==='left'?r.left:r.right,dx=r.left[0]-r.right[0],dz=r.left[2]-r.right[2],l=Math.hypot(dx,dz),x=dx/l*railHalf,z=dz/l*railHalf;
  return {center:[edge[0],edge[1]+railHeight,edge[2]],left:[edge[0]+x,edge[1]+railHeight,edge[2]+z],right:[edge[0]-x,edge[1]+railHeight,edge[2]-z],distance:r.distance};
}
const overlapsRange=(a,b,lo,hi)=>Math.min(a,b)<=hi&&Math.max(a,b)>=lo;
const openRail=(route,side,r0,r1)=>{
 if(route.from==='anchorage'&&route.to==='glass'&&boulevardFronted(side,r0,r1))return true;
 if(route.from==='glass'&&route.to==='ward'&&side==='left'&&Math.abs(r0.center[0]+1600)<1&&Math.abs(r1.center[0]+1600)<1&&overlapsRange(r0.center[2],r1.center[2],-817,-814))return true;
 if(route.from==='Envoy Skyway'&&route.to==='Concord'&&side==='left'&&Math.abs(r0.center[0]+1320)<1&&Math.abs(r1.center[0]+1320)<1&&overlapsRange(r0.center[2],r1.center[2],-1388,-1372))return true;
 if(route.from==='concord'&&route.to==='collegium'&&Math.abs(r0.center[2]+1380)<1&&Math.abs(r1.center[2]+1380)<1&&overlapsRange(r0.center[0],r1.center[0],-1320,-1305))return true;
 if(route.from==='concord'&&route.to==='collegium'&&Math.abs(r0.center[2]+1864)<1&&Math.abs(r1.center[2]+1864)<1&&overlapsRange(r0.center[0],r1.center[0],-1280,-1266))return true;
 if(route.from==='collegium'&&route.to==='anchorage'&&side==='right'&&Math.abs(r0.center[0]+1280)<1&&Math.abs(r1.center[0]+1280)<1&&overlapsRange(r0.center[2],r1.center[2],-1872,-1856))return true;
 return false;
};
function railRuns(route,side){
  const rows=route.physical.rows, out=[];let run=[];
  const finish=()=>{if(run.length>1){const strips=run.slice(1).map((r,i)=>{const p=run[i],corners=[p.left,p.right,r.left,r.right],xs=corners.map(x=>x[0]),ys=corners.map(x=>x[1]),zs=corners.map(x=>x[2]);return {corners,bounds:{x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),z0:Math.min(...zs),z1:Math.max(...zs)}};});out.push({rows:run,strips});}run=[];};
  for(let i=0;i<rows.length-1;i++){
    if(openRail(route,side,rows[i],rows[i+1])){finish();continue;}
    if(!run.length)run.push(railRow(rows[i],side));run.push(railRow(rows[i+1],side));
  }
  finish();return out;
}
export function surfaceRoadSupport(x,z,ceiling=Infinity){
  let floor=-Infinity;for(const p of [...plans,...metroPlans])if(!p.pedestrian)floor=Math.max(floor,p.support(x,z,ceiling));return floor;
}
// Decks are already solid; only their actual street-level volumes are
// drivable. Aircraft pad circles stay reserved for flight.
export function cityGroundSupport(x,z,ceiling=Infinity){
  // Walk-only ramp has a low underside above the boulevard. Do not offer
  // its footprint as drive support (including parking footprint probes).
  if(glasswayRampFootprint(x,z))return -Infinity;
  if(z>=URBAN_RAMP.from[2]-.2&&z<=URBAN_RAMP.end[2]+.2&&Math.abs(x-URBAN_RAMP.from[0])<=URBAN_RAMP.width/2+.2)return -Infinity;
  let h=Math.max(surfaceRoadSupport(x,z,ceiling),metroGround(x,z,ceiling),drainSupport(x,z,ceiling));
  for(const p of G.places){
    if(!SURFACE_IDS.includes(p.id)||p.id==='pier'||p.y>ceiling||Math.abs(x-p.x)>160||Math.abs(z-p.z)>160)continue;
    if(p.pads?.some(q=>Math.hypot(q.x-x,q.z-z)<16))continue;
    if(p.boxes.some(b=>Math.abs(b.y1-p.y)<.01&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1))h=Math.max(h,p.y);
  }
  return h;
}
const material=new THREE.MeshLambertMaterial({vertexColors:true});
const colors={top:new THREE.Color(0x53636a),bottom:new THREE.Color(0x303c43),rail:new THREE.Color(0x6a9c99),line:new THREE.Color(0xc8b888),pavement:new THREE.Color(0x92918a),street:new THREE.Color(0x48565b),plaza:new THREE.Color(0x837e70)};
const data=[];
function bounds(rows){return rows.reduce((b,r)=>({x0:Math.min(b.x0,r.left[0],r.right[0]),x1:Math.max(b.x1,r.left[0],r.right[0]),y0:Math.min(b.y0,r.center[1]),y1:Math.max(b.y1,r.center[1]),z0:Math.min(b.z0,r.left[2],r.right[2]),z1:Math.max(b.z1,r.left[2],r.right[2])}),{x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity});}
for(const route of urbanRoutes)for(const batch of roadBatches(route.physical)){
  const rows=route.physical.rows.slice(batch.first,batch.end+1);data.push({route,rows,box:bounds(rows),active:false});
}
let cleanup=[],pierMarking=null,liveMesh=null;
export function initPierWalk(place){
  if(pierMarking||place?.id!=='pier')return;
  const K=new Kit(),x=(-1592-1545)/2-place.x,z=-815.5-place.z;
  for(const side of [-1,1])K.box(x,.10,z+side*.85,47,.02,.1,0xc8b888,{flat:true});
  pierMarking=K.build({cast:false});place.group.add(pierMarking);
}
export function ensureSurfaceRoads(){
  if(cleanup.length)return;
  ensureUrbanNeighborhood();ensureGlassway();ensureConcordRows();ensureDrainRoad();ensureFabric();
  for(const r of urbanRoutes){
    const deck=bridgeCollider(r.physical,{thickness:deckThickness});cleanup.push(addDeck('city',deck));
    for(const side of ['left','right'])for(const plan of railRuns(r,side)){
      const rail=bridgeCollider(plan,{thickness:railHeight});rail.walkable=false;cleanup.push(addDeck('city',rail));
    }
  }
  for(const {physical} of upperRoutes){const end=physical.rows.at(-1),a=end.left,b=end.right;
  const cap=roadPlan([[a[0],a[1]+railHeight,a[2]],[b[0],b[1]+railHeight,b[2]]],{halfWidth:railHalf,maxStep:4});
  const rail=bridgeCollider(cap,{thickness:railHeight});rail.walkable=false;cleanup.push(addDeck('city',rail));}
}
function emit(batch,pos,col){
  const quad=(a,b,c,d,color)=>{for(const p of [a,b,c,a,c,d]){pos.push(...p);col.push(color.r,color.g,color.b);}};
  const down=(p,h)=>[p[0],p[1]-h,p[2]];
  const closed=(a,b,t,c)=>{const A=down(a.left,t),B=down(a.right,t),C=down(b.left,t),D=down(b.right,t);
    quad(a.left,b.left,b.right,a.right,c);quad(A,B,D,C,colors.bottom);
    quad(A,C,b.left,a.left,c);quad(B,a.right,b.right,D,c);
  };
  for(let i=1;i<batch.rows.length;i++){
    const a=batch.rows[i-1],b=batch.rows[i];closed(a,b,deckThickness,colors.top);
    for(const side of ['left','right'])if(!openRail(batch.route,side,a,b))closed(railRow(a,side),railRow(b,side),railHeight,colors.rail);
    // Walk strips follow real variable-width geometry, independent of old
    // world-axis assumptions. The widened compact street is one floor.
    for(const side of ['left','right']){
      const aa=a[side],bb=b[side],la=Math.hypot(aa[0]-a.center[0],aa[2]-a.center[2]),lb=Math.hypot(bb[0]-b.center[0],bb[2]-b.center[2]);
      if(la<6.2&&lb<6.2)continue;
      const t=(r,e,l,d)=>[r.center[0]+(e[0]-r.center[0])*Math.min(1,d/l),r.center[1]+.025,r.center[2]+(e[2]-r.center[2])*Math.min(1,d/l)];
      const A=t(a,aa,la,6),B=t(b,bb,lb,6),C=t(b,bb,lb,lb),D=t(a,aa,la,la);quad(...(side==='left'?[D,C,B,A]:[A,B,C,D]),colors.pavement);
    }
    if(!batch.route.pedestrian&&i%2){
      const stripe=r=>{const dx=r.left[0]-r.right[0],dz=r.left[2]-r.right[2],l=Math.hypot(dx,dz),x=dx/l*.075,z=dz/l*.075,p=r.center;return [[p[0]+x,p[1]+.02,p[2]+z],[p[0]-x,p[1]+.02,p[2]-z]];};
      const [l,r]=stripe(a),[L,R]=stripe(b);quad(l,L,R,r,colors.line);
    }
  }
  if(upperRoutes.includes(batch.route)&&batch.rows.at(-1)===batch.route.physical.rows.at(-1)){
    const r=batch.rows.at(-1),a=r.left,b=r.right,top=p=>[p[0],p[1]+railHeight,p[2]];
    quad(a,b,top(b),top(a),colors.rail);quad(top(a),top(b),b,a,colors.rail);
  }
}
function disposeMesh(){if(!liveMesh)return;liveMesh.removeFromParent();liveMesh.geometry.dispose();liveMesh=null;}
function rebuildMesh(){
  const pos=[],col=[];
  for(const b of data)if(b.active)emit(b,pos,col);
  disposeMesh();if(!pos.length)return;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere();
  liveMesh=new THREE.Mesh(g,material);liveMesh.receiveShadow=true;roots.city.add(liveMesh);
}
export function updateSurfaceRoads(pos,quality=G.quality){
  ensureSurfaceRoads();updateUrbanNeighborhood(pos,quality);updateGlassway(pos,quality);updateConcordRows(pos,quality);updateDrainRoad(pos);updateFabric(pos,quality);const radius=quality===0?530:820;let changed=false;
  for(const b of data){const q=b.box,dx=Math.max(q.x0-pos.x,0,pos.x-q.x1),dz=Math.max(q.z0-pos.z,0,pos.z-q.z1),dy=Math.max(q.y0-pos.y,0,pos.y-q.y1),dist=Math.hypot(dx,dz,dy);
    if(dist<radius&&!b.active){b.active=true;changed=true;}else if(dist>radius+120&&b.active){b.active=false;changed=true;}}
  // One batched draw for all currently relevant road/guardrail geometry.
  if(changed)rebuildMesh();
}
export function releaseSurfaceRoads(){releaseUrbanNeighborhood();releaseGlassway();releaseConcordRows();releaseDrainRoad();releaseFabric();disposeMesh();for(const b of data)b.active=false;for(const f of cleanup)f();cleanup=[];}
export const surfaceRoadStats=()=>({routes:plans.length,batches:data.length,visible:data.filter(b=>b.active).length,meshes:liveMesh?1:0,triangles:(liveMesh?.geometry.attributes.position.count||0)/3,colliders:cleanup.length});
export function surfaceMap(layerOf){
  return [...[...plans,...metroPlans].map(r=>({name:r.name||(r.pedestrian?'Lantern Pier foot link':r.from+' – '+r.to),layer:layerOf(r.points[0][1]),layers:[layerOf(r.points[0][1]),layerOf(r.points.at(-1)[1])],points:r.points.map(([x,y,z])=>[x,z]),pedestrian:!!r.pedestrian})),...urbanRoadMap(layerOf),...glasswayRoadMap(layerOf)];
}
// Use graph links for directions without drawing a straight line through a
// district building. The Pier leg ends at the road junction for vehicles.
const logical=[
  ...SURFACE_ROAD_PROPOSALS.slice(0,4),
  {from:'glass',to:'pier-road',points:[...e.points.slice(0,-1),pierJoin]},
  {from:'pier-road',to:'ward',points:[pierJoin,[-1600,150,-960],...f.points.slice(3)]},
  ...METRO_ROADS.filter(r=>r.to==='halden'),
  {from:'pier-road',to:'pier',points:[pierJoin,...pierPath],pedestrian:true},
];
export function surfaceRoute(from,to){
  if(![...SURFACE_IDS,'pier-road','concord'].includes(from)||![...SURFACE_IDS,'pier-road','concord'].includes(to)||from===to)return [];
  const seen=new Set([from]),queue=[{id:from,legs:[]}];
  while(queue.length){
    const cur=queue.shift();
    for(const r of logical){
      const forward=r.from===cur.id,other=forward?r.to:r.to===cur.id?r.from:null;
      if(!other||seen.has(other))continue;
      const leg={from:cur.id,to:other,pedestrian:!!r.pedestrian,points:forward?r.points:[...r.points].reverse()},legs=[...cur.legs,leg];
      if(other===to)return legs;seen.add(other);queue.push({id:other,legs});
    }
  }
  return [];
}
const cityNames={concord:'the Dominion Quarter',halden:'Halden Terrace',glass:'Glass Market',anchorage:'Anchorage',collegium:'Orrery Collegium',pier:'Lantern Pier',ward:'Quiet Ward',canopy:'Canopy Gardens','pier-road':'Lantern Pier junction'};
const length=pts=>pts.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-pts[i][0],p[2]-pts[i][2]),0);
function nearDistrict(q) {
  return G.places.find(p=>SURFACE_IDS.includes(p.id)&&Math.abs(p.x-q.x)<=150&&Math.abs(p.z-q.z)<=150&&Math.abs(p.y-(q.y??p.y))<20)?.id;
}
function nearestLink(me){
  let best=null;
  for(const r of logical)for(let i=1;i<r.points.length;i++){
    if(G.mode==='drive'&&r.pedestrian)continue;
    const a=r.points[i-1],b=r.points[i],dx=b[0]-a[0],dz=b[2]-a[2],l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((me.x-a[0])*dx+(me.z-a[2])*dz)/l));
    const p=[a[0]+t*dx,a[1]+t*(b[1]-a[1]),a[2]+t*dz],d=Math.hypot(me.x-p[0],(me.y??p[1])-p[1],me.z-p[2]);
    if(!best||d<best.d)best={r,i,p,d};
  }
  return best&&best.d<30?best:null;
}
const pathCache=new Map();
let haldenObstacleKey=null;
// Read the collision providers themselves (including parked vehicles and
// live provider geometry). Never retain the recycled solid() buffer or
// mutable box identities. The existing district deck remains the support.
export function haldenPathObstacles(place){
  const {x,y,z}=place;
  const seen=new Set(place.boxes);
  return solid(x,y+1.725,z,158,1.675).filter(b=>!seen.has(b)&&b.y0<y+3.4&&b.y1>y+.05)
    .map(({x0,x1,y0,y1,z0,z1})=>({x0,x1,y0,y1,z0,z1}));
}
function walkInside(id,a,b){
  const place=G.places.find(p=>p.id===id);if(!place)return null;
  const radius=G.mode==='drive'?2.75:.65;
  let obstacles=[];
  if(id==='halden'){
    obstacles=haldenPathObstacles(place);
    // Revalidate positive and negative results when any provider footprint
    // moves, appears or disappears. No new save state or provider registry.
    const signature=[G.zone,place.y,...[...place.boxes,...obstacles].map(b=>[b.x0,b.x1,b.y0,b.y1,b.z0,b.z1].join(',')).sort()].join('|');
    if(signature!==haldenObstacleKey){for(const k of pathCache.keys())if(k.startsWith('halden,'))pathCache.delete(k);haldenObstacleKey=signature;}
  }
  // Exact Halden endpoints: rounding can return a previous route crossing
  // a narrow edge or obstruction when the real player has moved.
  const k=[id,radius,...(id==='halden'?a:a.map(Math.round)),...(id==='halden'?b:b.map(Math.round))].join(',');
  if(!pathCache.has(k)){pathCache.set(k,districtGroundPath(place,a,b,{radius,allowPads:G.mode==='foot',obstacles}));if(pathCache.size>64)pathCache.delete(pathCache.keys().next().value);}
  return pathCache.get(k);
}
export function surfaceDirections(me,q,skipGlassway=false){
  if((G.mode!=='drive'&&G.mode!=='foot')||me.indoors)return null;
  const originGlassway=!skipGlassway&&glasswayNear(me),targetGlassway=q.id?.startsWith('glassway:')||q.id==='shop:s_glassway_provisions'||glasswayNear(q);
  if(originGlassway||targetGlassway){
    const radius=G.mode==='drive'?2.75:.45,center={...me,x:GLASSWAY.cx,y:GLASSWAY_ANCHOR[1],z:GLASSWAY.cz,place:null};
    const park=(q.pedestrian||q.id==='shop:s_glassway_provisions')&&G.mode==='drive',dest=park?glasswayPath({id:'glassway:parking',x:GLASSWAY_PARKING[0],z:GLASSWAY_PARKING[2]},radius):targetGlassway?glasswayPath(q,radius):null;
    if(targetGlassway&&!dest)return null;
    if(originGlassway){
      const exit=glasswayExit(me,radius);if(!exit)return null;
      if(targetGlassway)return {steps:[park?'Park by the west plaza, then walk to your destination.':'Follow the public Glassway crossing.'],legs:[{place:'glassway',pts:[...exit,...dest.slice(1)]}]};
      const next=surfaceDirections(center,q,true);
      return next&&{steps:['Return to the Glassway boulevard.',...next.steps],legs:[{place:'glassway',pts:exit},...next.legs]};
    }
    // Trim the existing road directions at the actual Glassway crossroads.
    const endpoint=(id,[x,y,z])=>({id,x,y,z});
    const candidates=[surfaceDirections(me,endpoint(d.from,d.points[0]),true),surfaceDirections(me,endpoint(d.to,d.points.at(-1)),true)].filter(Boolean);
    let best=null;
    for(const route of candidates){
      const legs=[];let got=false;
      for(const leg of route.legs){const pts=[];for(let i=0;i<leg.pts.length;i++){const p=leg.pts[i],prev=leg.pts[i-1];if(prev&&prev[1]===GLASSWAY.cz&&p[1]===GLASSWAY.cz&&(prev[0]-GLASSWAY.cx)*(p[0]-GLASSWAY.cx)<=0){pts.push([GLASSWAY.cx,GLASSWAY.cz]);got=true;break;}pts.push(p);}if(pts.length)legs.push({...leg,pts});if(got)break;}
      if(got){const dist=legs.reduce((n,l)=>n+l.pts.slice(1).reduce((m,p,i)=>m+Math.hypot(p[0]-l.pts[i][0],p[1]-l.pts[i][1]),0),0);if(!best||dist<best.dist)best={dist,legs};}
    }
    return best&&{steps:['Follow the Anchorage–Glass Market boulevard to Glassway.',park?'Park by the west plaza and continue on foot.':'Follow the public crossing.'],legs:[...best.legs,{place:'glassway',pts:dest}]};
  }
  if(q.id?.startsWith('urban:')||q.id==='shop:s_exchange_provisions'||urbanNear(q)||urbanNear(me)){
    const targetUrban=q.id?.startsWith('urban:')||q.id==='shop:s_exchange_provisions'||urbanNear(q),originUrban=urbanNear(me),radius=G.mode==='drive'?2.75:.45;
    if(targetUrban&&originUrban){
      const exit=urbanExit(me,radius);if(!exit)return null;
      if(q.pedestrian&&G.mode==='drive')return {steps:['Park at the Exchange crossroads, then walk to the overlook.'],legs:[{place:'urban',pts:exit}]};
      const path=urbanPath(q,radius);if(!path)return null;
      return {steps:['Follow the Exchange cross street and marked promenade.'],legs:[{place:'urban',pts:[...exit,...path.slice(1).map(p=>[p[0],p[2]])]}]};
    }
    if(targetUrban){
      // Select either endpoint via the existing graph, then trim its road at
      // the surveyed crossroads so directions do not cross buildings.
      const route=surfaceDirections(me,{id:'anchorage',x:b.points.at(-1)[0],y:b.points.at(-1)[1],z:b.points.at(-1)[2]},skipGlassway);
      const alt=surfaceDirections(me,{id:'collegium',x:b.points[0][0],y:b.points[0][1],z:b.points[0][2]},skipGlassway);
      const candidates=[route,alt].filter(Boolean);let best=null;
      for(const r of candidates){const legs=[];let got=false;
        for(const leg of r.legs){const pts=[];for(let i=0;i<leg.pts.length;i++){const p=leg.pts[i],prev=leg.pts[i-1];if(prev&&prev[0]===URBAN.cx&&p[0]===URBAN.cx&&(prev[1]-URBAN.cz)*(p[1]-URBAN.cz)<=0){pts.push([URBAN.cx,URBAN.cz]);got=true;break;}pts.push(p);}if(pts.length)legs.push({...leg,pts});if(got)break;}
        if(!got)continue;const dist=legs.reduce((n,l)=>n+l.pts.slice(1).reduce((m,p,i)=>m+Math.hypot(p[0]-l.pts[i][0],p[1]-l.pts[i][1]),0),0);
        if(!best||dist<best.dist)best={dist,legs};
      }
      // A player at either endpoint may already be on the direct link.
      if(!best)return null;
      const path=q.pedestrian&&G.mode==='drive'?[[URBAN.cx,urbanY(URBAN.cz),URBAN.cz]]:urbanPath(q,radius);if(!path)return null;
      return {steps:['Follow the surface boulevard to the Exchange crossroads.',q.pedestrian?'Park and walk up the promenade.':'Follow the marked cross street.'],legs:[...best.legs,{place:'urban',pts:path.map(p=>[p[0],p[2]])}]};
    }
    const center={...me,x:URBAN.cx,y:urbanY(URBAN.cz),z:URBAN.cz,place:null};
    // Continue from the known graph link without recursively identifying it
    // as a neighborhood position.
    const exit=urbanExit(me,radius);return exit?directionsFromNetwork(center,q,{place:'urban',pts:exit}):null;
  }
  return drainDirections(me,q)||rowsDirections(me,q,directionsFromNetwork)||directionsFromNetwork(me,q);
}
const inQuarter=(x,z)=>x>=BLOCK.x0&&x<=BLOCK.x1&&z>=BLOCK.z0&&z<=BLOCK.z1;
function directionsFromNetwork(me,q,prefix=null){
  const quarter=id=>['concord','tacet','legation'].includes(id);
  if(q.id?.startsWith('metro:')&&(quarter(me.place?.id)||inQuarter(me.x,me.z))){
    return metroRoute({x:me.x,y:me.y??me.place?.y,z:me.z},q);
  }
  const to=SURFACE_IDS.includes(q.id)?q.id:q.id?.startsWith('metro:')?'concord':quarter(q.id)||inQuarter(q.x,q.z)&&Math.abs((q.y??180)-180)<20?'concord':nearDistrict(q);
  if(!to)return null;
  let from=quarter(me.place?.id)?'concord':me.place?.id,route=[];
  if(SURFACE_IDS.includes(from)||from==='concord'){
    if(from===to)return null;
    route=surfaceRoute(from,to);
  }else {
    const near=nearestLink(me);if(!near)return null;
    const {r,i,p}=near,left={from:'road',to:r.from,points:[p,...r.points.slice(0,i).reverse()]},right={from:'road',to:r.to,points:[p,...r.points.slice(i)]};
    const options=[left,right].map(leg=>[leg,...surfaceRoute(leg.to,to)]);
    route=options.sort((a,b)=>a.reduce((n,r)=>n+length(r.points),0)-b.reduce((n,r)=>n+length(r.points),0))[0];
  }
  if(!route.length)return null;
  const legs=prefix?[prefix]:[],steps=prefix?['Follow the cross street to the boulevard.']:[];
  function addInside(id,a,b){
    const pts=walkInside(id,a,b);if(pts){legs.push({place:id,pts});return true;}return false;
  }
  const blockedHalden=()=>({steps:[...steps,'No clear route inside Halden Terrace. Move to a clear street or landing-pad approach and check directions again.'],legs});
  if(SURFACE_IDS.includes(from)){if(!addInside(from,[me.x,me.y,me.z],route[0].points[0])&&from==='halden')return blockedHalden();}
  else if(from==='concord')legs.push({place:'concord',pts:[[me.x,me.z],[route[0].points[0][0],route[0].points[0][2]]]});
  for(let i=0;i<route.length;i++){
    const r=route[i];if(i&&SURFACE_IDS.includes(r.from)&&!addInside(r.from,route[i-1].points.at(-1),r.points[0])&&r.from==='halden')return blockedHalden();
    legs.push({place:r.from,pts:r.points.map(([x,y,z])=>[x,z])});
    steps.push(r.pedestrian?`Use the pedestrian link to ${cityNames[r.to]}.`:`Follow the city street to ${cityNames[r.to]}.`);
  }
  if(to==='pier'&&G.mode==='drive')steps.push('Park clear of the road, then walk the marked Pier approach beside the landing pad.');
  else if(to==='concord'){
    if(q.id?.startsWith('metro:')){
      const end=route.at(-1).points.at(-1);
      const quarterRoute=metroRoute({x:end[0],y:end[1],z:end[2]},q);
      if(!quarterRoute)return null;
      steps.push(...quarterRoute.steps);
      legs.push(...quarterRoute.legs);
    }else if(q.x!=null)legs.push({place:'concord',pts:[[route.at(-1).points.at(-1)[0],route.at(-1).points.at(-1)[2]],[q.x,q.z]]});
  }
  else if(q.x!=null&&q.z!=null&&!addInside(to,route.at(-1).points.at(-1),[q.x,q.y??route.at(-1).points.at(-1)[1],q.z])&&to==='halden')return blockedHalden();
  return {steps,legs};
}
