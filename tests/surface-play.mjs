// Actual mounted network, approved rail changes and deterministic traversal.
import assert from "node:assert/strict";
import { register } from 'node:module';
const noop = () => {};
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.parent = null; this.style = {}; this.dataset = {}; this.attrs = {}; this.className = ''; this._t = ''; this.disabled = false; this.ls = {}; this.title = '';
    this.classList = { add: c => { if (!this.className.split(' ').includes(c)) this.className += ' ' + c; }, remove: c => { this.className = this.className.split(' ').filter(x => x !== c).join(' '); }, toggle: (c, on) => on ? this.classList.add(c) : this.classList.remove(c), contains: c => this.className.split(' ').includes(c) }; }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  insertBefore(c, ref) {
    if (ref == null) return this.appendChild(c);
    if (!this.children.includes(ref)) throw new Error('Reference is not a child');
    if (c === ref) return c;
    c.remove();
    c.parent = this;
    this.children.splice(this.children.indexOf(ref), 0, c);
    return c;
  }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  set textContent(v) { this.children.forEach(c => c.parent = null); this.children = []; this._t = String(v); }
  get textContent() { return this._t + this.children.map(c => c.textContent).join(' '); }
  setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k]; }
  addEventListener(k, f) { (this.ls[k] ||= []).push(f); }
  get isConnected() { let e = this; while (e.parent) e = e.parent; return e === doc.body || e === doc.uiRoot || e === doc.head; }
  get offsetParent() { return this.isConnected ? this.parent : null; }
  get clientWidth() { return 320; } get clientHeight() { return 200; }
  all() { return this.children.flatMap(c => [c, ...c.all()]); }
  querySelectorAll(sel) { const a = this.all(); if (sel === '[data-k]') return a.filter(e => e.dataset.k); return a.filter(e => e.tagName === 'BUTTON' && !e.disabled); }
  contains(e) { return e === this || this.all().includes(e); }
  focus() { doc.activeElement = this; this.onfocus?.(); }
  click() { if (this.disabled) return; let stop = false; for (let e = this; e; e = e.parent) for (const f of e.ls.click || []) f({ target: this, stopPropagation: noop, preventDefault: noop }); this.onclick?.(); }
  closest(s) { for (let e = this; e; e = e.parent) if (e.tagName === 'BUTTON') return e; return null; }
  get firstChild() { return this.children[0]; } animate() {} getContext() { return null; } blur() {}
}
const doc = { activeElement: null, createElement: t => new El(t), head: new El('head'), body: new El('body'), uiRoot: new El('div'), addEventListener: noop, exitPointerLock: noop };
doc.getElementById = id => doc.uiRoot;

const root = new URL('../', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { if (s === 'three') return { url: ${JSON.stringify(new URL('js/vendor/three/build/three.module.min.js', root).href)}, shortCircuit: true }; return next(s, c); }`));
const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop), set: (t, k, v) => { t[k] = v; return true; } });
const ce = doc.createElement; doc.createElement = t => { const e = ce(t); if (t === 'canvas') e.getContext = ctx; return e; };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.document = doc; globalThis.window = globalThis; const keys = []; globalThis.addEventListener = (k, f) => { if (k === 'keydown') keys.push(f); }; globalThis.removeEventListener = (k, f) => { const i = keys.indexOf(f); if (i >= 0) keys.splice(i, 1); };
globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.requestAnimationFrame = noop; globalThis.cancelAnimationFrame = noop; globalThis.devicePixelRatio = 1; globalThis.localStorage = { getItem: () => null, setItem: noop };
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [], userAgent: 'node' }, configurable: true });
const imp = p => import(new URL('js/' + p, root));
const {G,V3,THREE}=await imp('core.js'),W=await imp('world.js'),C=await imp('city.js');
const {DISTRICTS,buildDistrict}=await imp('districts.js');
const {SURFACE_ROAD_PROPOSALS}=await imp('surface-road-plan.js'),{surfaceCuts,cutRailCollider,cutRailVisual}=await imp('surface-rails.js');
const N=await imp('surface-network.js'),{roadPlan,roadHeight,roadEnvelope,overlapBox}=await imp('road.js');
const {driveGround,makeGround}=await imp('ground.js');await imp('apron-transit.js');
G.zone='city';G.quality=0;G.vehicles=[];
G.places=DISTRICTS.map(d=>{const base=buildDistrict(d),live=buildDistrict(d,{surfaceRoads:true}),cuts=surfaceCuts(d.id);
  assert.deepEqual(live.boxes,base.boxes.flatMap(b=>cutRailCollider(b,cuts)),'exactly the approved rail collider intervals change');
  assert.deepEqual(live.pads,base.pads);assert.deepEqual(live.spots,base.spots);assert.deepEqual(live.nodes,base.nodes);assert.deepEqual(live.npcs,base.npcs);
  return {...d,...live,x:(d.cx+.5)*320,z:(d.cz+.5)*320,zone:'city'};
});
W.addProvider('city',(x,z,r,out)=>{for(const p of G.places)if(Math.abs(p.x-x)<r+170&&Math.abs(p.z-z)<r+170)for(const b of p.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
const MP=await imp('metro-plan.js');W.addProvider('city',(x,z,r,out)=>{MP.boxesNear(x,z,r,out);if(!G.flags?.hush)for(const b of MP.SEALS)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
globalThis.gc?.();const beforeDeck=process.memoryUsage().heapUsed;N.ensureSurfaceRoads();globalThis.gc?.();const heapDeltaMB=+((process.memoryUsage().heapUsed-beforeDeck)/1048576).toFixed(2);const stats=N.surfaceRoadStats();assert.ok(stats.routes===6&&stats.colliders>6);
for(const r of N.NETWORK_ROUTES){
  const plan=roadPlan(r.points,{halfWidth:r.width/2,maxStep:4});
  for(const row of plan.rows){
    const [x,y,z]=row.center;
    assert.ok(Math.abs(W.groundAt(x,y+.6,z)-y)<.08,`mounted surface at ${r.from} ${row.center}`);
    if(!r.pedestrian)assert.ok(Math.abs(N.cityGroundSupport(x,z,y+.6)-y)<.08);
  }
}
const pier=G.places.find(p=>p.id==='pier');
const walk=N.NETWORK_ROUTES.find(r=>r.pedestrian);
assert.ok(Math.min(...walk.points.map(p=>Math.abs(p[2]-pier.pads[0].z)))>14);
assert.equal(N.cityGroundSupport(pier.pads[0].x,pier.pads[0].z,200),-Infinity,'Pier landing pad not drivable');
// Eight relocated district-link openings and the original Halden lookout gate; one unused Collegium opening closes
// because the former long Halden–Collegium bridge is replaced by the
// existing Concord access. Preserve all Court and Listening Court cuts.
const {HALDEN_SANCTUARY_CUT}=await import('../js/halden-sanctuary-plan.js');
const allCuts=G.places.flatMap(p=>surfaceCuts(p.id));assert.equal(allCuts.length,19);
assert.equal(allCuts.filter(c=>c!==HALDEN_SANCTUARY_CUT).length,18);
assert.ok(surfaceCuts('halden').includes(HALDEN_SANCTUARY_CUT));
const oldNorth=G.places.find(p=>p.id==='halden').boxes;
assert.ok(!oldNorth.some(b=>b.y1>.5&&b.y0<1&&185>b.x0&&185<b.x1&&279.8>b.z0&&279.8<b.z1),'existing Halden south gate preserved with capped local lookout');
assert.ok(Math.abs(W.groundAt(185,.6,310))<.05&&W.groundAt(185,.6,316)<-100,'safe short lookout, no old bridge');
const railAt=x=>oldNorth.some(b=>b.y1>.5&&b.y0<1&&x>b.x0&&x<b.x1&&40.2>b.z0&&40.2<b.z1);
assert.ok(!railAt(232)&&railAt(222)&&railAt(242),'Listening Court pedestrian gate clear, both adjacent old rails intact');
for(const c of surfaceCuts('court')){const mid=(c.lo+c.hi)/2,x=c.axis==='x'?mid:(c.wall.x0+c.wall.x1)/2,z=c.axis==='z'?mid:(c.wall.z0+c.wall.z1)/2;
  assert.ok(!G.places.find(p=>p.id==='court').boxes.some(b=>b.y1>180.4&&b.y0<181&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1),'Court opening is clear at '+x+','+z);}
N.updateSurfaceRoads(V3(-1120,30,-1120),0);
const near=N.surfaceRoadStats();assert.ok(near.visible>0&&near.visible<near.batches);
// Apply the same legal binary keyboard/proportional touch commands that the
// ordinary browser driver uses. Every named route and special connector
// must traverse actual mounted geometry without teleport or extra time.
{
 const {surfaceDriveInput}=await import('./surface-driver.js'),U=await imp('urban-neighborhood.js'),J=await imp('compact-glassway.js');
 const R=U.URBAN,Y=U.urbanY(R.cz),park=J.GLASSWAY_PARKING;
 const routes=N.NETWORK_ROUTES.filter(r=>!r.pedestrian).map(r=>({id:r.from+'-'+r.to,points:r.points}));
 routes.push({id:'urban-exchange',points:[[R.cx,U.urbanY(R.cz-50),R.cz-50],[R.cx,Y,R.cz],[R.cx-14,Y,R.cz],[R.cx-17,Y,R.cz]]},{id:'urban-glassway',points:[[-1130,30+15*15/137,-1252],[park[0],park[1],-1252],park]},{id:'halden-collegium',points:[...MP.METRO_ROADS.find(r=>r.to==='halden').points.slice().reverse(),[-1320,180,-985],[-1320,194,-1125],[-1320,194,-1380],...N.NETWORK_ROUTES.find(r=>r.from==='concord'&&r.to==='collegium').points.slice(1)]});
 for(const {id,points} of routes)for(const touch of [false,true]){
   const [a,b]=points,yaw=Math.atan2(-(b[0]-a[0]),-(b[2]-a[2])),v=makeGround('apron-runabout','city',V3(a[0],a[1]+.74,a[2]),yaw);v.parked=false;
   let leg=1,n=0;
   while(leg<points.length&&n++<24000){const target=points[leg],dx=target[0]-v.pos.x,dz=target[2]-v.pos.z,dist=Math.hypot(dx,dz);if(dist<3){leg++;continue;}
     const f=V3(0,0,-1).applyQuaternion(v.q),err=Math.atan2(f.x*dz/dist-f.z*dx/dist,(f.x*dx+f.z*dz)/dist);
     driveGround(v,.05,surfaceDriveInput({err,dist,tick:n,speed:v.vel.length(),touch}));
   }
   assert.equal(leg,points.length,'actual mounted route with '+(touch?'touch':'keyboard')+' commands '+id+': '+v.pos.toArray());
   v.group.removeFromParent();v.dispose?.();G.vehicles=G.vehicles.filter(q=>q!==v);
 }
 console.log('All 16 named keyboard/touch-command traversals use original 24000-step limit and actual collision');
}

// The shop fixture must reach the Glass Market dealer from the real taxi
// spawn by ordinary walking. This tests the same authored graph, current
// compact district geometry and shared route collision, not a teleport.
{
 const glass=G.places.find(p=>p.id==='glass'),npc=glass.npcs.find(n=>n.id==='cassius'),N=glass.nodes,L=(await imp('crowd.js')).linkNodes(N,glass.boxes);
 const at=glass.spots.spawn,near=q=>N.map((n,i)=>({i,d:Math.hypot(n[0]-q.x,n[2]-q.z)})).filter(o=>L[o.i].length).sort((a,b)=>a.d-b.d)[0].i;
 const a=near(at),b=near(npc),prev=new Map([[b,-1]]),queue=[b];
 for(let i=0;i<queue.length&&!prev.has(a);i++)for(const j of L[queue[i]])if(!prev.has(j)){prev.set(j,queue[i]);queue.push(j);}
 assert.ok(prev.has(a),'native Glass taxi and Cassius are on one reachable graph');
 const route=[];for(let i=a;i!==-1;i=prev.get(i))route.push(N[i]);route.push([npc.x,npc.y,npc.z]);
 const walker={p:V3(at.x,at.y+.05,at.z),v:V3(),w:.35,h:1.8,ground:true},goal=V3(npc.x,npc.y,npc.z);let n=0,leg=0;
 while(n<4500&&leg<route.length&&walker.p.distanceTo(goal)>2.5){
   const [x,y,z]=route[leg],dx=x-walker.p.x,dz=z-walker.p.z,d=Math.hypot(dx,dz);if(d<.45){leg++;continue;}
   walker.v.set(dx/d*6,-.2,dz/d*6);W.moveBody(walker,1/30);n++;
   assert.ok(walker.ground,'ordinary Cassius path remains on physical support');
 }
 assert.ok(walker.p.distanceTo(goal)<=2.5,'ordinary Cassius route from taxi actually traversable: '+walker.p.toArray());
 console.log('Cassius authored route',n/30,'simulated seconds; interaction approach',walker.p.distanceTo(goal).toFixed(2),'m');
}

let disposals=0;for(const m of W.roots.city.children.filter(m=>m.isMesh)){m.geometry.addEventListener('dispose',()=>disposals++);}
N.updateSurfaceRoads(V3(-20000,0,20000),0);assert.equal(N.surfaceRoadStats().visible,0);assert.equal(disposals,near.meshes);
const peak={};for(const quality of [0,2]){let visible=0,triangles=0,meshes=0;for(const route of N.NETWORK_ROUTES)for(const row of roadPlan(route.points,{halfWidth:route.width/2,maxStep:100}).rows){N.updateSurfaceRoads(V3(...row.center),quality);const s=N.surfaceRoadStats();visible=Math.max(visible,s.visible);triangles=Math.max(triangles,s.triangles);meshes=Math.max(meshes,s.meshes);}peak[quality]={visible,triangles,meshes};}
N.updateSurfaceRoads(V3(-20000,0,20000),0);
assert.equal(N.surfaceRoute('halden','ward').length,6);
const routes=N.NETWORK_ROUTES.filter(r=>!r.pedestrian);
const results=[];
for(const route of routes.flatMap(r=>[r,{...r,from:r.to,to:r.from,points:[...r.points].reverse()}])){
  const p=route.points, first=p[0],second=p[1],yaw=Math.atan2(-(second[0]-first[0]),-(second[2]-first[2]));
  const v=makeGround('apron-runabout','city',V3(first[0],first[1]+.74,first[2]),yaw);v.parked=false;
  let leg=1,frames=0,maxFrames=Math.ceil(p.slice(1).reduce((n,q,i)=>n+Math.hypot(q[0]-p[i][0],q[2]-p[i][2]),0)/.25)+4000;
  for(;frames<maxFrames&&leg<p.length;frames++){
    const target=p[leg],dx=target[0]-v.pos.x,dz=target[2]-v.pos.z,dist=Math.hypot(dx,dz);
    if(dist<(leg===p.length-1?3:3.5)){leg++;continue;}
    const forward=V3(0,0,-1).applyQuaternion(v.q),cross=forward.x*dz/dist-forward.z*dx/dist,dot=(forward.x*dx+forward.z*dz)/dist;
    const steer=Math.max(-1,Math.min(1,Math.atan2(cross,dot)*1.5));
    driveGround(v,.05,{steer,throttle:dist<12||Math.abs(steer)>.3?.35:.85});
    assert.ok(Number.isFinite(v.pos.y)&&Math.abs(v.pos.y-v.D.rest-N.cityGroundSupport(v.pos.x,v.pos.z,v.pos.y+1))<.15);
  }
  const end=p.at(-1),distance=Math.hypot(end[0]-v.pos.x,end[2]-v.pos.z);
  results.push({from:route.from,to:route.to,leg,frames,distance:+distance.toFixed(2),pos:v.pos.toArray().map(n=>+n.toFixed(2))});
  // Release fixture resources; no real save/ownership created.
  v.group.removeFromParent();v.dispose?.();G.vehicles=G.vehicles.filter(o=>o!==v);
  assert.ok(leg===p.length&&distance<3.1,JSON.stringify(results));
}
for(const route of routes){
  const body={p:V3(...route.points[0]),v:V3(),w:.35,h:1.8,ground:true};
  let leg=1,frames=0;
  for(;leg<route.points.length&&frames<50000;frames++){
    const t=route.points[leg],dx=t[0]-body.p.x,dz=t[2]-body.p.z,d=Math.hypot(dx,dz);
    if(d<.3){leg++;continue;}
    body.v.set(dx/d*8,-.2,dz/d*8);W.moveBody(body,.05);
    assert.ok(body.ground&&Math.abs(W.groundAt(body.p.x,body.p.y+.3,body.p.z)-body.p.y)<.1,'walking stays on deck');
  }
  assert.equal(leg,route.points.length,`walked the full ${route.from}-${route.to} bridge`);
}
const body={p:V3(-1600,150,-815.5),v:V3(3,-.1,0),w:.35,h:1.8,ground:true};
for(let i=0;i<365;i++){body.v.set(3,-.1,0);W.moveBody(body,.05);}
assert.ok(body.p.x>-1547&&Math.abs(body.p.y-150)<.1,'Pier pedestrian approach stays clear and supported');
N.releaseSurfaceRoads();assert.equal(N.surfaceRoadStats().visible,0);assert.equal(N.surfaceRoadStats().colliders,0);
console.log(JSON.stringify({stats,heapDeltaMB,peak,driven:results,pierWalk:body.p.toArray()}));
const {districtGroundPath}=await imp('surface-path.js');
for(const id of ['collegium','anchorage','glass']){
  const p=G.places.find(p=>p.id===id),ends=SURFACE_ROAD_PROPOSALS.flatMap(r=>r.from===id?[r.points[0]]:r.to===id?[r.points.at(-1)]:[]);
  if(id==='anchorage')ends.push([-1130,30,-1190]);
  for(let i=1;i<ends.length;i++){const path=districtGroundPath(p,ends[0],ends[i]);assert.ok(path,`district connector at ${id} is clear`);}
}
// Combined local lanes and major bridges, with one vehicle and no repositioning
// between districts. This catches seam/pad/path defects hidden by isolated legs.
N.ensureSurfaceRoads();
const {claimGround}=await imp('vehicle-state.js'),{makeOwnedGround,recordGroundParking}=await imp('ground.js');
const owner={planet:'veyra',id:'apron-runabout'},home={pos:[-1130,30.74,-1190],yaw:-Math.PI/2};
G.flags={};claimGround(G.flags,owner.planet,owner.id,'apron-runabout');
const h=makeOwnedGround('apron-runabout','city',owner,home);assert.ok(h);h.parked=false;
const anchor=G.places.find(p=>p.id==='anchorage'),college=G.places.find(p=>p.id==='collegium');
const r0=SURFACE_ROAD_PROPOSALS.find(r=>r.from==='collegium'&&r.to==='anchorage'),r1=SURFACE_ROAD_PROPOSALS.find(r=>r.from==='concord'&&r.to==='collegium');
const first=[...r0.points].reverse(),second=[...r1.points].reverse();
const local0=districtGroundPath(anchor,[-1130,30,-1190],first[0]),local1=districtGroundPath(college,first.at(-1),second[0]);
assert.ok(local0&&local1);
const combined=[...local0.map(([x,z])=>[x,30,z]),...first.slice(1),...local1.slice(1).map(([x,z])=>[x,120,z]),...second.slice(1),[-1320,194,-1125],[-1320,180,-985],[-1368,180,-975],...(await imp('metro-plan.js')).METRO_ROADS.find(r=>r.to==='halden').points.slice(1)];
let waypoint=1,elapsed=0;
for(;waypoint<combined.length&&elapsed<25000;elapsed++){
  const t=combined[waypoint],dx=t[0]-h.pos.x,dz=t[2]-h.pos.z,d=Math.hypot(dx,dz);
  if(d<2){waypoint++;continue;}
  const f=V3(0,0,-1).applyQuaternion(h.q),e=Math.atan2((f.x*dz-f.z*dx)/d,(f.x*dx+f.z*dz)/d);
  driveGround(h,.05,{steer:Math.max(-1,Math.min(1,e*1.6)),throttle:d<12||Math.abs(e)>.2?.24:.85});
}
assert.equal(waypoint,combined.length,'one vehicle drives from local bay via Anchorage/Collegium to Halden: '+JSON.stringify({waypoint,elapsed,pos:h.pos.toArray()}));
h.parked=true;assert.ok(recordGroundParking(h),'new district parking is accepted');
const at=h.pos.toArray();
h.group.removeFromParent();h.dispose?.();G.vehicles=G.vehicles.filter(v=>v!==h);
G.flags=JSON.parse(JSON.stringify(G.flags));const restored=makeOwnedGround('apron-runabout','city',owner,home);
assert.deepEqual(restored.pos.toArray(),at,'cross-district parking restores without returning to Anchorage');
restored.group.removeFromParent();restored.dispose?.();G.vehicles=G.vehicles.filter(v=>v!==restored);N.releaseSurfaceRoads();
console.log(JSON.stringify({combinedDistricts:['anchorage','collegium','halden'],frames:elapsed}));
// Phase I representative neighborhood: actual widened deck, existing seeded
// towers, side street, shops, upper promenade, route guidance and persistence.
const U=await imp('urban-neighborhood.js'),{URBAN:rgn,URBAN_RAMP:ramp,URBAN_SHOP:shop}=U,centerY=U.urbanY(rgn.cz);
N.ensureSurfaceRoads();
for(const b of U.urbanBoxes) {
  assert.ok(b.x0>=rgn.x0&&b.x1<=rgn.x1&&b.z0>=rgn.z0&&b.z1<=rgn.z1,'building stays in fitted compact footprint');
  assert.ok(b.y1<98,'occupied masses stay below reserved air lane');
  for(let ix=-5;ix<=-4;ix++)for(let iz=-5;iz<=-4;iz++)assert.ok(!C.chunk(ix,iz).boxes.some(q=>overlapBox(b,q)),'structure clears actual seeded city');
  assert.ok(!MP.BOXES.some(q=>overlapBox(b,q)),'Exchange clears fixed Dominion');
  assert.ok(!G.places.some(p=>p.boxes.some(q=>overlapBox(b,q))),JSON.stringify({b,hits:G.places.flatMap(p=>p.boxes.filter(q=>overlapBox(b,q)).map(q=>({id:p.id,q}))).slice(0,3)}));
}
for(let z=rgn.z0;z<=rgn.z1;z+=2)for(let x=rgn.cx-U.urbanHalfWidth(z)+.5;x<rgn.cx+U.urbanHalfWidth(z)-.5;x+=2){
 if(z>=ramp.from[2]-.2&&z<=ramp.end[2]+.2&&Math.abs(x-ramp.from[0])<=2.2)assert.equal(N.cityGroundSupport(x,z,U.urbanY(z)+.2),-Infinity,'pedestrian ramp footprint excluded');
 else assert.ok(Math.abs(N.cityGroundSupport(x,z,U.urbanY(z)+.2)-U.urbanY(z))<.03,'continuous widened drive support');
}
for(const p of [[rgn.cx-24,centerY,rgn.cz],[rgn.cx+24,centerY,rgn.cz],shop.point])assert.ok(!W.solid(p[0],p[1]+1,p[2],.35,.8).length,'open plaza/stall access');
const block=U.urbanBoxes.find(b=>b.y1>U.urbanY((b.z0+b.z1)/2)+5);
const insideBlock=[(block.x0+block.x1)/2,(block.y0+block.y1)/2,(block.z0+block.z1)/2];
assert.ok(W.solid(...insideBlock,.4).length,'building is physically solid');
N.updateSurfaceRoads(V3(rgn.cx,centerY,rgn.cz),0);const nearUrban=U.urbanStats();assert.ok(nearUrban.meshes>0&&nearUrban.meshes<=2,'compact near block');
N.updateSurfaceRoads(V3(0,100,0),0);assert.equal(U.urbanStats().meshes,0,'far block disposed');
const uy=U.urbanY,drivePath=[[rgn.cx,uy(rgn.cz-50),rgn.cz-50],[rgn.cx,centerY,rgn.cz],[rgn.cx-14,centerY,rgn.cz],[rgn.cx-17,centerY,rgn.cz]];
const car=makeGround('apron-runabout','city',V3(drivePath[0][0],drivePath[0][1]+.74,drivePath[0][2]),Math.PI);car.parked=false;
let k=1,n=0;for(;n<5000&&k<drivePath.length;n++){
  const target=drivePath[k],dx=target[0]-car.pos.x,dz=target[2]-car.pos.z,d=Math.hypot(dx,dz);
  if(d<2.4){k++;continue;}
  const f=V3(0,0,-1).applyQuaternion(car.q),a=Math.atan2((f.x*dz-f.z*dx)/d,(f.x*dx+f.z*dz)/d);
  driveGround(car,.05,{steer:Math.max(-1,Math.min(1,a*1.7)),throttle:d<12||Math.abs(a)>.2?.28:.72});
}
assert.equal(k,drivePath.length,'drove from the compact boulevard into the new side street: '+JSON.stringify(car.pos.toArray()));
car.group.removeFromParent();car.dispose?.();G.vehicles=G.vehicles.filter(v=>v!==car);
const walker={p:V3(rgn.cx,centerY,rgn.cz),v:V3(),w:.35,h:1.8,ground:true};
const walkPath=points=>{
  assert.ok(points?.length,'route exists');
  let leg=0,steps=0;
  for(;leg<points.length&&steps<5000;steps++){
    const [x,z]=points[leg],dx=x-walker.p.x,dz=z-walker.p.z,d=Math.hypot(dx,dz);
    if(d<.35){leg++;continue;}
    walker.v.set(dx/d*4,-.2,dz/d*4);W.moveBody(walker,.05);
    assert.ok(walker.ground,'walk stayed supported on the actual deck');
  }
  assert.equal(leg,points.length,'walk passed every route waypoint, including the guarded ramp entry: '+JSON.stringify(walker.p.toArray()));
};
const up=U.urbanPath({id:'urban:overlook',x:ramp.end[0],y:ramp.end[1],z:ramp.end[2]})?.map(p=>[p[0],p[2]]);
assert.ok(up?.some(p=>Math.abs(p[0]-ramp.from[0])<.01&&Math.abs(p[1]-(ramp.from[2]-4))<.01),'route approaches open north end before climbing');
walkPath(up);
assert.ok(Math.abs(walker.p.z-ramp.end[2])<1&&Math.abs(walker.p.y-ramp.end[1])<.15,'walked up the elevated promenade: '+JSON.stringify(walker.p.toArray()));
const upper=walker.p.toArray();walkPath(U.urbanExit({x:walker.p.x,y:walker.p.y+1.1,z:walker.p.z}));
assert.ok(Math.hypot(walker.p.x-rgn.cx,walker.p.z-rgn.cz)<.5&&Math.abs(walker.p.y-centerY)<.1,'returned down the protected ramp');
assert.equal(N.cityGroundSupport(ramp.end[0],ramp.end[2]-1,ramp.end[1]+1),-Infinity,'upper pedestrian deck and low underside not offered as drive support');
const probe=makeGround('apron-runabout','city',V3(ramp.from[0],uy(ramp.from[2]-4)+.74,ramp.from[2]-4),Math.PI);probe.parked=false;
for(let i=0;i<200;i++)driveGround(probe,.05,{steer:0,throttle:1});
assert.ok(probe.pos.z<ramp.from[2],'vehicle cannot enter the pedestrian ramp footprint');
const {validGroundParking,groundFor}=await imp('ground.js');
assert.ok(!validGroundParking(groundFor('city','apron-runabout'),'city',{pos:[ramp.from[0],uy(ramp.from[2]+9)+.74,ramp.from[2]+9],yaw:Math.PI}),'cannot park or restore underneath the promenade');
probe.group.removeFromParent();probe.dispose?.();G.vehicles=G.vehicles.filter(v=>v!==probe);
// Exact ordinary market approach from failed hosted urban-walk artifact:
 // the awning is overhead, not in the pedestrian body's path. Preserve the
 // vehicle exclusion while proving actual grounded return to the crossroads.
 const marketFoot={x:-1287.9806713078133,z:-1364.4150374787753,y:65.09621910441396};
 assert.ok(U.urbanClear(marketFoot.x,marketFoot.z,.45),'walking fits under the actual market canopy');
 assert.ok(!U.urbanClear(marketFoot.x,marketFoot.z,2.75),'vehicle headroom/footprint remains blocked');
 walker.p.set(marketFoot.x,uy(marketFoot.z),marketFoot.z);walker.ground=true;
 walkPath(U.urbanExit(marketFoot));assert.ok(Math.hypot(walker.p.x-rgn.cx,walker.p.z-rgn.cz)<.5,'market customer has a supported return route');
const candidates=[];for(let z=rgn.z0;z<=rgn.z1;z+=2)for(let x=rgn.x0;x<=rgn.x1;x+=2){if(!U.urbanClear(x,z))continue;const around=U.urbanExit({x,y:uy(z)+1.1,z});if(around?.length>2)candidates.push(around);}
const around=candidates[0];assert.ok(around?.length>2,'detour from outside a street block avoids its collider');
for(let i=1;i<around.length;i++){const a=around[i-1],b=around[i],L=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let j=0;j<=L;j++){const t=j/Math.max(L,1);assert.ok(U.urbanClear(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])),'detour stays on clear supported blocks');}}
G.mode='foot';const marks=N.urbanSurfacePlaces(()=> 'street'),market=marks.find(m=>m.id==='urban:market'),view=marks.find(m=>m.id==='urban:overlook'),origin={x:rgn.cx,y:centerY,z:rgn.cz};
assert.ok(N.surfaceDirections(origin,market)?.legs.length,'local market guidance');assert.ok(N.surfaceDirections(origin,view)?.legs.some(l=>l.pts.some(p=>p[0]===ramp.from[0]&&p[1]===ramp.from[2])),'map shows actual elevated ramp entry');
const col=G.places.find(p=>p.id==='collegium'),collegeOrigin={x:col.x,y:col.y,z:col.z,place:{id:'collegium'}};
assert.ok(N.surfaceDirections(collegeOrigin,market)?.legs?.length,'district-to-neighborhood map link');
const carMarker={id:'apron:vehicle',x:rgn.cx-17,y:centerY+.74,z:rgn.cz};
assert.ok(N.surfaceDirections(collegeOrigin,carMarker)?.legs.length,'district routing to parked runabout');
assert.ok(N.surfaceDirections(origin,carMarker)?.legs.length,'local parked runabout route');
const mapArea=N.urbanSurfaceArea(()=> 'street');assert.ok(mapArea.geo.decks.length===40&&mapArea.geo.blocks.length>=6,'map includes surveyed footprint and solid buildings');
const merchant=(await imp('merchants.js')).merchant('s_exchange_provisions');assert.ok(merchant?.stall&&merchant.keeper&&merchant.stock.length===3,'existing counter uses real commerce registry');
N.releaseSurfaceRoads();assert.equal(U.urbanStats().meshes,0);assert.equal(W.solid(...insideBlock,.4).length,0,'urban provider removed during zone cleanup');
console.log(JSON.stringify({urban:{footprint:[66,80],solidBoxes:U.urbanBoxes.length,driveFrames:n,upperPromenade:upper,returnedToCrossroads:walker.p.toArray(),mapMarkers:marks.length,nearUrban,cleanup:true}}));

// Relocated Glassway: actual shared deck, open store, ordinary vehicle and
// walking input, upper terrace, navigation, both persistent supper choices.
const J=await imp('compact-glassway.js'),F=await imp('compact-frontage.js'),jk=J.GLASSWAY_RAMP,jg=J.GLASSWAY,ja=J.GLASSWAY_ANCHOR;
const jY=x=>30+(x+1145)*15/137;
for(const b of F.frontageBoxes){
 assert.ok(b.x0>=jg.x0&&b.x1<=jg.x1&&b.z0>=jg.z0&&b.z1<=jg.z1&&b.y1<96,'occupied compact street enclosure/air lanes');
 assert.ok(!G.places.some(p=>p.boxes.some(q=>overlapBox(b,q)))&&!MP.BOXES.some(q=>overlapBox(b,q)), 'frontage avoids relocated authored district solids');
}
N.ensureSurfaceRoads();
let surveyed=0;
for(let x=jg.x0;x<=jg.x1;x+=2)for(let z=jg.z0+.4;z<jg.z1;z+=2){
 const h=F.frontageSupport(x,z);if(!Number.isFinite(h))continue;surveyed++;
 if(J.glasswayRampFootprint(x,z))assert.equal(N.cityGroundSupport(x,z,h+.2),-Infinity);
 else assert.ok(Math.abs(N.cityGroundSupport(x,z,h+.2)-h)<.04,'continuous widened drive support');
}
assert.ok(surveyed>400,'whole real widened footprint sampled');
const solidFront=F.frontageBoxes.find(b=>b.y1-b.y0>8),frontProbe=[(solidFront.x0+solidFront.x1)/2,(solidFront.y0+solidFront.y1)/2,(solidFront.z0+solidFront.z1)/2];
assert.ok(W.solid(...frontProbe,.35,.8).length,'street mass is physically solid');
for(const q of [ja,J.GLASSWAY_PARKING,J.GLASSWAY_SHOP.point])assert.ok(J.glasswayClear(q[0],q[2],.45),'walkable public destinations');
const jwalker={p:V3(...ja),v:V3(),w:.35,h:1.8,ground:true};
function jwalk(points){
 assert.ok(points?.length,'walk route exists');
 let leg=0,steps=0;
 for(;leg<points.length&&steps<7000;steps++){
  const [x,z]=points[leg],dx=x-jwalker.p.x,dz=z-jwalker.p.z,d=Math.hypot(dx,dz);
  if(d<.25){leg++;continue;}
  jwalker.v.set(dx/d*4,-.2,dz/d*4);W.moveBody(jwalker,.05);assert.ok(jwalker.ground,'stayed on actual deck');
 }
 assert.equal(leg,points.length,'entire walk had a clear route: '+JSON.stringify(jwalker.p.toArray()));
}
const jmark=J.glasswayMap(()=> 'street'),jmarket=jmark.find(m=>m.id==='glassway:market'),jview=jmark.find(m=>m.id==='glassway:terrace');
jwalk(J.glasswayPath(jmarket));jwalk(J.glasswayExit({x:jwalker.p.x,y:jwalker.p.y+1.1,z:jwalker.p.z}));
jwalk(J.glasswayPath(jview));assert.ok(jwalker.p.x<-1084&&Math.abs(jwalker.p.y-jk.end[1])<.15,'reached upper terrace');
const terracePose=jwalker.p.toArray();
jwalk(J.glasswayExit({x:jwalker.p.x,y:jwalker.p.y+1.1,z:jwalker.p.z}));assert.ok(Math.hypot(jwalker.p.x-ja[0],jwalker.p.z-ja[2])<.6&&Math.abs(jwalker.p.y-ja[1])<.15,'returned from terrace on marked open approach');
const jcar=makeGround('apron-runabout','city',V3(-1130,jY(-1130)+.74,-1252),-Math.PI/2);jcar.parked=false;
const jdrive=[[-1104,-1252],[-1104,-1262]];let ji=0,jframes=0;
for(;ji<jdrive.length&&jframes<5000;jframes++){
 const [x,z]=jdrive[ji],dx=x-jcar.pos.x,dz=z-jcar.pos.z,d=Math.hypot(dx,dz);
 if(d<2.1){ji++;continue;}
 const f=V3(0,0,-1).applyQuaternion(jcar.q),e=Math.atan2((f.x*dz-f.z*dx)/d,(f.x*dx+f.z*dz)/d);
 driveGround(jcar,.05,{steer:Math.max(-1,Math.min(1,e*1.7)),throttle:d<12||Math.abs(e)>.2?.25:.75});
}
assert.equal(ji,jdrive.length,'new plaza bay reached with actual controller');jcar.parked=true;
assert.ok(validGroundParking(groundFor('city','apron-runabout'),'city',{pos:jcar.pos.toArray(),yaw:new THREE.Euler().setFromQuaternion(jcar.q,'YXZ').y},jcar.box),'parking accepted on new plaza');
assert.ok(!validGroundParking(groundFor('city','apron-runabout'),'city',{pos:[jk.end[0]+1,jk.end[1]+.74,jk.end[2]],yaw:0}),'no drive/parking on upper terrace');
jcar.group.removeFromParent();jcar.dispose?.();G.vehicles=G.vehicles.filter(v=>v!==jcar);
const glass=G.places.find(p=>p.id==='glass'),anchorage=G.places.find(p=>p.id==='anchorage'),start={x:-1095,z:-1335,y:60,place:glass},fromJ={x:J.GLASSWAY_PARKING[0],z:J.GLASSWAY_PARKING[2],y:J.GLASSWAY_PARKING[1]+1.1};
G.mode='foot';
assert.ok(N.surfaceDirections(start,jview)?.legs.at(-1).pts.some(p=>p[0]===jk.from[0]&&p[1]===jk.from[2]),'district to overlook includes open entrance');
assert.ok(N.surfaceDirections(fromJ,{id:'anchorage',x:-1145,z:-1225,y:30})?.legs[0].pts.at(-1)[0]===ja[0],'neighborhood to district exits to boulevard');
assert.ok(N.surfaceDirections(fromJ,market)?.legs.some(l=>l.place==='urban'),'cross-neighborhood routing');
assert.ok(N.surfaceDirections({x:market.x,z:market.z,y:market.y+1.1},jmarket)?.legs.some(l=>l.place==='glassway'),'Exchange to Glassway route');
G.mode='drive';
assert.ok(N.surfaceDirections(start,jview)?.steps.some(s=>/Park/.test(s)),'driving directions require dismount before terrace');
const area=N.urbanSurfaceAreas(()=> 'street').find(a=>a.id==='glassway:cross');assert.ok(area.geo.decks.length>20&&area.geo.blocks.length>=6,'actual compact map includes walkable area and authored solids');
N.updateSurfaceRoads(V3(...ja),0);const jstats=J.glasswayStats();assert.ok(jstats.meshes<=5&&jstats.triangles<4000,'bounded authored fallback/sign/signal mesh group; unchanged full-scene budget remains required');
const {createSaves}=await imp('saves.js'),storage=new Map(),handles=new Set(),heard=[];
const disk=createSaves({ls:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},ships:{},title:()=>''});
const cook=jmark.find(m=>m.id==='glassway:supper'),credits=G.credits;
let writes=0;G.player={pos:V3(),alive:true};G.mode='foot';
G.api={interact(spec){const h={...spec,remove:()=>handles.delete(h)};handles.add(h);return h;},save(){writes++;assert.ok(disk.write(1,{v:2,story:1,flags:G.flags}));},radio:(who,line)=>heard.push([who,line])};
function refresh(){G.player.pos.copy(jwalker.p).y+=1.1;J.updateGlassway(G.player.pos,0);const stats=J.glasswayStats();assert.ok(stats.meshes<=5&&stats.triangles<4000&&stats.boxes>=20);assert.equal(W.roots.city.children.filter(o=>o.name==='Glassway Supper Signals').length,1);}
function action(pattern){const a=[...handles].filter(h=>pattern.test(h.label));assert.equal(a.length,1,String(pattern));return a[0].f;}
function go(points){jwalk(points);refresh();}
const leave=()=>go(J.glasswayExit(G.player.pos));
function lens(x){
 const {position,color}=W.roots.city.getObjectByName('Glassway Supper Signals').userData.glow.geometry.attributes;
 for(let i=0;i<position.count;i++)if(Math.abs(position.getX(i)-x)<.65&&Math.abs(position.getZ(i)+1263.6)<.3&&position.getY(i)>jk.end[1]+2)
   return Math.max(color.getX(i),color.getY(i),color.getZ(i));
 assert.fail('missing signal at '+x);
}
refresh();
for(const bad of [undefined,'constructor','unknown',1,['market'],{id:'docks'}]){G.flags={glasswaySupper:bad};refresh();assert.ok(action(/Answer the supper bell/));}
go(J.glasswayPath(jview));
[...handles].find(h=>h.label==='Read the supper lamp'&&h.pos.x===-1085).f();
assert.match(heard.at(-1)[1],/striped hatch/);assert.equal(writes,0);leave();
for(const [i,choice] of ['docks','market'].entries()){
 G.flags={sentinel:17};go(J.glasswayPath(cook));refresh();assert.equal(handles.size,4,'one shop and three existing supper handles');
 const stale=action(/Answer/);G.flags={sentinel:17};stale();refresh();assert.equal(G.flags.glasswaySupper,undefined,'previous slot cannot start call');
 const ring=action(/Answer/);G.mode='drive';ring();G.mode='foot';G.zone='space';ring();G.zone='city';
 assert.equal(writes,2*i);ring();ring();refresh();assert.equal(writes,2*i+1);
 G.flags=disk.read(1).flags;refresh();assert.equal(G.flags.glasswaySupper,'ready');assert.ok(action(/Browse Glassway/));action(/Ask for directions/)();
 const docks=action(/Call the Anchorage/),marketSignal=action(/Call the market/);docks();marketSignal();assert.equal(writes,2*i+1,'remote lamp presses ignored');
 leave();go([...J.glasswayPath(jview).slice(0,-1),[-1073,-1262]]);if(i)go([[-1085,-1262]]);
 const signal=i?marketSignal:docks;signal();signal();refresh();assert.equal(writes,2*i+2);assert.equal(G.flags.glasswaySupper,choice);
 assert.ok(lens(i?-1085:-1073)>1&&lens(i?-1073:-1085)<.1,'only selected lamp lit');
 J.releaseGlassway();assert.equal(handles.size,0);signal();G.flags=disk.read(1).flags;refresh();assert.deepEqual(G.flags,{sentinel:17,glasswaySupper:choice});assert.ok(lens(i?-1085:-1073)>1&&lens(i?-1073:-1085)<.1,'signal survives remount');
 action(/Listen to the crew/)();go([[i?-1073:-1085,-1262]]);action(/Check the dark lamp/)();leave();go(J.glasswayPath(cook));action(/Visit the night cook/)();
 assert.match(heard.at(-1)[1],i?/cracked cups/:/brass boat/);assert.equal(writes,2*i+2);assert.equal(G.credits,credits);leave();
}
G.player.pos.set(0,120,0);J.updateGlassway(G.player.pos,0);assert.equal(handles.size,0);N.updateSurfaceRoads(V3(0,120,0),0);assert.equal(J.glasswayStats().meshes,0);N.releaseSurfaceRoads();assert.equal(W.solid(...frontProbe,.4).length,0,'zone clears provider');
console.log(JSON.stringify({glassway:{surveyed,terracePose,returned:jwalker.p.toArray(),driveFrames:jframes,geometry:jstats,cleanup:true}}));
