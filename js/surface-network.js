// Approved existing-district network. Bridge geometry is streamed by nearby
// batch; actual deck/rail contact is generated from the same sampled rows.
import {G,THREE,V3,Kit} from './core.js';
import {roots,addDeck} from './world.js';
import {roadPlan,roadBatches,makeRoadSupport} from './road.js';
import {bridgeCollider} from './bridge-collision.js';
import {districtGroundPath} from './surface-path.js';
import {SURFACE_ROAD_PROPOSALS} from './surface-road-plan.js';
export const SURFACE_IDS=['halden','glass','anchorage','collegium','pier','ward','canopy'];
// The surveyed Pier centreline crosses its live landing pad. Keep both
// main road links and join them outside the pad, then walk along its clear
// north edge; no new rail cut, no road vehicle in the landing circle.
const [a,b,c,d,e,f]=SURFACE_ROAD_PROPOSALS;
const pierJoin=[3200,150,-1135.5];
const pierPath=[[3206,150,-1135.5],[3255,150,-1135.5]];
const combined=[...e.points.slice(0,-1),[3200,150,-1134],pierJoin,[3200,150,-1137],...f.points.slice(2)];
export const NETWORK_ROUTES=[a,b,c,d,{from:'glass',to:'ward',points:combined,width:12},{from:'pier-road',to:'pier',points:pierPath,width:2,pedestrian:true}];
const cutPoint=(a,b,d)=>{const L=Math.hypot(b[0]-a[0],b[2]-a[2]),t=d/L;return a.map((x,i)=>x+(b[i]-x)*t);};
function physicalPoints(route){
  const p=route.points.map(q=>[...q]);
  if(route.pedestrian)return [p[0],[3208,150,-1135.5]];
  p[0]=cutPoint(p[0],p[1],15);
  p[p.length-1]=cutPoint(p.at(-1),p.at(-2),15);
  return p;
}
const plans=NETWORK_ROUTES.map(r=>{
  const plan=roadPlan(r.points,{halfWidth:r.width/2,maxStep:8}),physical=roadPlan(physicalPoints(r),{halfWidth:r.width/2,maxStep:8});
  return {...r,plan,physical,support:makeRoadSupport(plan)};
});
const railHeight=1.2,railHalf=.15,deckThickness=.5;
function railRow(r,side){
  const edge=side==='left'?r.left:r.right,dx=r.left[0]-r.right[0],dz=r.left[2]-r.right[2],l=Math.hypot(dx,dz),x=dx/l*railHalf,z=dz/l*railHalf;
  return {center:[edge[0],edge[1]+railHeight,edge[2]],left:[edge[0]+x,edge[1]+railHeight,edge[2]+z],right:[edge[0]-x,edge[1]+railHeight,edge[2]-z],distance:r.distance};
}
const openRail=(route,side,r0,r1)=>route.from==='glass'&&route.to==='ward'&&side==='left'&&r0.center[2]<=-1134&&r1.center[2]>=-1137&&Math.abs(r0.center[0]-3200)<1&&Math.abs(r1.center[0]-3200)<1;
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
  let floor=-Infinity;for(const p of plans)if(!p.pedestrian)floor=Math.max(floor,p.support(x,z,ceiling));return floor;
}
// Decks are already solid; only their actual street-level volumes are
// drivable. Aircraft pad circles stay reserved for flight.
export function cityGroundSupport(x,z,ceiling=Infinity){
  let h=surfaceRoadSupport(x,z,ceiling);
  for(const p of G.places){
    if(!SURFACE_IDS.includes(p.id)||p.id==='pier'||p.y>ceiling||Math.abs(x-p.x)>160||Math.abs(z-p.z)>160)continue;
    if(p.pads?.some(q=>Math.hypot(q.x-x,q.z-z)<16))continue;
    if(p.boxes.some(b=>Math.abs(b.y1-p.y)<.01&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1))h=Math.max(h,p.y);
  }
  return h;
}
const material=new THREE.MeshLambertMaterial({vertexColors:true});
const colors={top:new THREE.Color(0x53636a),bottom:new THREE.Color(0x303c43),rail:new THREE.Color(0x6a9c99),line:new THREE.Color(0xc8b888)};
const data=[];
function bounds(rows){return rows.reduce((b,r)=>({x0:Math.min(b.x0,r.left[0],r.right[0]),x1:Math.max(b.x1,r.left[0],r.right[0]),y0:Math.min(b.y0,r.center[1]),y1:Math.max(b.y1,r.center[1]),z0:Math.min(b.z0,r.left[2],r.right[2]),z1:Math.max(b.z1,r.left[2],r.right[2])}),{x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity});}
for(const route of plans)for(const batch of roadBatches(route.physical)){
  const rows=route.physical.rows.slice(batch.first,batch.end+1);data.push({route,rows,box:bounds(rows),active:false});
}
let cleanup=[],pierMarking=null,liveMesh=null;
export function initPierWalk(place){
  if(pierMarking||place?.id!=='pier')return;
  const K=new Kit(),x=(3208+3255)/2-place.x,z=-1135.5-place.z;
  for(const side of [-1,1])K.box(x,.10,z+side*.85,47,.02,.1,0xc8b888,{flat:true});
  pierMarking=K.build({cast:false});place.group.add(pierMarking);
}
export function ensureSurfaceRoads(){
  if(cleanup.length)return;
  for(const r of plans){
    const deck=bridgeCollider(r.physical,{thickness:deckThickness});cleanup.push(addDeck('city',deck));
    for(const side of ['left','right'])for(const plan of railRuns(r,side)){
      const rail=bridgeCollider(plan,{thickness:railHeight});rail.walkable=false;cleanup.push(addDeck('city',rail));
    }
  }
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
    if(!batch.route.pedestrian&&i%2){
      const stripe=r=>{const dx=r.left[0]-r.right[0],dz=r.left[2]-r.right[2],l=Math.hypot(dx,dz),x=dx/l*.075,z=dz/l*.075,p=r.center;return [[p[0]+x,p[1]+.02,p[2]+z],[p[0]-x,p[1]+.02,p[2]-z]];};
      const [l,r]=stripe(a),[L,R]=stripe(b);quad(l,L,R,r,colors.line);
    }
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
  ensureSurfaceRoads();const radius=quality===0?530:820;let changed=false;
  for(const b of data){const q=b.box,dx=Math.max(q.x0-pos.x,0,pos.x-q.x1),dz=Math.max(q.z0-pos.z,0,pos.z-q.z1),dy=Math.max(q.y0-pos.y,0,pos.y-q.y1),dist=Math.hypot(dx,dz,dy);
    if(dist<radius&&!b.active){b.active=true;changed=true;}else if(dist>radius+120&&b.active){b.active=false;changed=true;}}
  // One batched draw for all currently relevant road/guardrail geometry.
  if(changed)rebuildMesh();
}
export function releaseSurfaceRoads(){disposeMesh();for(const b of data)b.active=false;for(const f of cleanup)f();cleanup=[];}
export const surfaceRoadStats=()=>({routes:plans.length,batches:data.length,visible:data.filter(b=>b.active).length,meshes:liveMesh?1:0,triangles:(liveMesh?.geometry.attributes.position.count||0)/3,colliders:cleanup.length});
export function surfaceMap(layerOf){
  return plans.map(r=>({name:r.pedestrian?'Lantern Pier foot link':r.from+' – '+r.to,layer:layerOf(r.points[0][1]),layers:[layerOf(r.points[0][1]),layerOf(r.points.at(-1)[1])],points:r.points.map(([x,y,z])=>[x,z]),pedestrian:!!r.pedestrian}));
}
// Use graph links for directions without drawing a straight line through a
// district building. The Pier leg ends at the road junction for vehicles.
const logical=[
  ...SURFACE_ROAD_PROPOSALS.slice(0,4),
  {from:'glass',to:'pier-road',points:[...e.points.slice(0,-1),pierJoin]},
  {from:'pier-road',to:'ward',points:[pierJoin,[3200,150,-1280],...f.points.slice(3)]},
  {from:'pier-road',to:'pier',points:[pierJoin,...pierPath],pedestrian:true},
];
export function surfaceRoute(from,to){
  if(![...SURFACE_IDS,'pier-road'].includes(from)||![...SURFACE_IDS,'pier-road'].includes(to)||from===to)return [];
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
const cityNames={halden:'Halden Terrace',glass:'Glass Market',anchorage:'Anchorage',collegium:'Orrery Collegium',pier:'Lantern Pier',ward:'Quiet Ward',canopy:'Canopy Gardens','pier-road':'Lantern Pier junction'};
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
function walkInside(id,a,b){
  const place=G.places.find(p=>p.id===id);if(!place)return null;
  const radius=G.mode==='drive'?2.75:.65,k=[id,radius,...a.map(Math.round),...b.map(Math.round)].join(',');
  if(!pathCache.has(k)){pathCache.set(k,districtGroundPath(place,a,b,{radius}));if(pathCache.size>64)pathCache.delete(pathCache.keys().next().value);}
  return pathCache.get(k);
}
export function surfaceDirections(me,q){
  if((G.mode!=='drive'&&G.mode!=='foot')||me.indoors)return null;
  const to=SURFACE_IDS.includes(q.id)?q.id:nearDistrict(q);
  if(!to)return null;
  let from=me.place?.id,route=[];
  if(SURFACE_IDS.includes(from)){
    if(from===to)return null;
    route=surfaceRoute(from,to);
  }else {
    const near=nearestLink(me);if(!near)return null;
    const {r,i,p}=near,left={from:'road',to:r.from,points:[p,...r.points.slice(0,i).reverse()]},right={from:'road',to:r.to,points:[p,...r.points.slice(i)]};
    const options=[left,right].map(leg=>[leg,...surfaceRoute(leg.to,to)]);
    route=options.sort((a,b)=>a.reduce((n,r)=>n+length(r.points),0)-b.reduce((n,r)=>n+length(r.points),0))[0];
  }
  if(!route.length)return null;
  const legs=[],steps=[];
  function addInside(id,a,b){
    const pts=walkInside(id,a,b);if(pts){legs.push({place:id,pts});return true;}return false;
  }
  if(SURFACE_IDS.includes(from))addInside(from,[me.x,me.y,me.z],route[0].points[0]);
  for(let i=0;i<route.length;i++){
    const r=route[i];if(i&&SURFACE_IDS.includes(r.from))addInside(r.from,route[i-1].points.at(-1),r.points[0]);
    legs.push({place:r.from,pts:r.points.map(([x,y,z])=>[x,z])});
    steps.push(r.pedestrian?`Use the pedestrian link to ${cityNames[r.to]}.`:`Follow the surface bridge to ${cityNames[r.to]}.`);
  }
  if(to==='pier'&&G.mode==='drive')steps.push('Park clear of the road, then walk the marked Pier approach beside the landing pad.');
  else if(q.x!=null&&q.z!=null)addInside(to,route.at(-1).points.at(-1),[q.x,q.y??route.at(-1).points.at(-1)[1],q.z]);
  return {steps,legs};
}
