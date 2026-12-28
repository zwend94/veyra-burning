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
// Ten district-link openings, eight Court and one Halden Dominion Quarter
// opening are retained, plus the exact new owner-approved Listening Court.
const {HALDEN_SANCTUARY_CUT}=await import('../js/halden-sanctuary-plan.js');
const allCuts=G.places.flatMap(p=>surfaceCuts(p.id));assert.equal(allCuts.length,20);
assert.equal(allCuts.filter(c=>c!==HALDEN_SANCTUARY_CUT).length,19);
assert.ok(surfaceCuts('halden').includes(HALDEN_SANCTUARY_CUT));
const oldNorth=G.places.find(p=>p.id==='halden').boxes;
const railAt=x=>oldNorth.some(b=>b.y1>.5&&b.y0<1&&x>b.x0&&x<b.x1&&40.2>b.z0&&40.2<b.z1);
assert.ok(!railAt(232)&&railAt(222)&&railAt(242),'Listening Court pedestrian gate clear, both adjacent old rails intact');
for(const c of surfaceCuts('court')){const mid=(c.lo+c.hi)/2,x=c.axis==='x'?mid:(c.wall.x0+c.wall.x1)/2,z=c.axis==='z'?mid:(c.wall.z0+c.wall.z1)/2;
  assert.ok(!G.places.find(p=>p.id==='court').boxes.some(b=>b.y1>180.4&&b.y0<181&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1),'Court opening is clear at '+x+','+z);}
N.updateSurfaceRoads(V3(2400,30,800),0);
const near=N.surfaceRoadStats();assert.ok(near.visible>0&&near.visible<near.batches);
let disposals=0;for(const m of W.roots.city.children.filter(m=>m.isMesh)){m.geometry.addEventListener('dispose',()=>disposals++);}
N.updateSurfaceRoads(V3(-20000,0,20000),0);assert.equal(N.surfaceRoadStats().visible,0);assert.equal(disposals,near.meshes);
const peak={};for(const quality of [0,2]){let visible=0,triangles=0,meshes=0;for(const route of N.NETWORK_ROUTES)for(const row of roadPlan(route.points,{halfWidth:route.width/2,maxStep:100}).rows){N.updateSurfaceRoads(V3(...row.center),quality);const s=N.surfaceRoadStats();visible=Math.max(visible,s.visible);triangles=Math.max(triangles,s.triangles);meshes=Math.max(meshes,s.meshes);}peak[quality]={visible,triangles,meshes};}
N.updateSurfaceRoads(V3(-20000,0,20000),0);
assert.equal(N.surfaceRoute('halden','ward').length,5);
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
const body={p:V3(3200,150,-1135.5),v:V3(3,-.1,0),w:.35,h:1.8,ground:true};
for(let i=0;i<365;i++){body.v.set(3,-.1,0);W.moveBody(body,.05);}
assert.ok(body.p.x>3253&&Math.abs(body.p.y-150)<.1,'Pier pedestrian approach stays clear and supported');
N.releaseSurfaceRoads();assert.equal(N.surfaceRoadStats().visible,0);assert.equal(N.surfaceRoadStats().colliders,0);
console.log(JSON.stringify({stats,heapDeltaMB,peak,driven:results,pierWalk:body.p.toArray()}));
const {districtGroundPath}=await imp('surface-path.js');
for(const id of ['collegium','anchorage','glass']){
  const p=G.places.find(p=>p.id===id),ends=SURFACE_ROAD_PROPOSALS.flatMap(r=>r.from===id?[r.points[0]]:r.to===id?[r.points.at(-1)]:[]);
  if(id==='anchorage')ends.push([2390,30,730]);
  for(let i=1;i<ends.length;i++){const path=districtGroundPath(p,ends[0],ends[i]);assert.ok(path,`district connector at ${id} is clear`);}
}
// Combined local lanes and major bridges, with one vehicle and no repositioning
// between districts. This catches seam/pad/path defects hidden by isolated legs.
N.ensureSurfaceRoads();
const {claimGround}=await imp('vehicle-state.js'),{makeOwnedGround,recordGroundParking}=await imp('ground.js');
const owner={planet:'veyra',id:'apron-runabout'},home={pos:[2390,30.74,730],yaw:-Math.PI/2};
G.flags={};claimGround(G.flags,owner.planet,owner.id,'apron-runabout');
const h=makeOwnedGround('apron-runabout','city',owner,home);assert.ok(h);h.parked=false;
const anchor=G.places.find(p=>p.id==='anchorage'),college=G.places.find(p=>p.id==='collegium');
const r0=SURFACE_ROAD_PROPOSALS.find(r=>r.from==='collegium'&&r.to==='anchorage'),r1=SURFACE_ROAD_PROPOSALS.find(r=>r.from==='halden'&&r.to==='collegium');
const first=[...r0.points].reverse(),second=[...r1.points].reverse();
const local0=districtGroundPath(anchor,[2390,30,730],first[0]),local1=districtGroundPath(college,first.at(-1),second[0]);
assert.ok(local0&&local1);
const combined=[...local0.map(([x,z])=>[x,30,z]),...first.slice(1),...local1.slice(1).map(([x,z])=>[x,120,z]),...second.slice(1)];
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
const U=await imp('urban-neighborhood.js');
N.ensureSurfaceRoads();
for(const b of U.urbanBoxes) {
  assert.ok(b.x0>=1880&&b.x1<=1960&&b.z0>=870&&b.z1<=1050,'building stays in surveyed footprint');
  assert.ok(b.y1<98,'occupied masses stay below reserved air lane');
  for(let ix=4;ix<=7;ix++)for(let iz=2;iz<=3;iz++)assert.ok(!C.chunk(ix,iz).boxes.some(q=>overlapBox(b,q)),'new structure clears actual seeded city');
}
for(let x=1880;x<=1960;x+=2)for(let z=960-U.urbanHalfWidth(x)+.5;z<960+U.urbanHalfWidth(x)-.5;z+=3){
  if(x>=1898.8&&x<=1943.2&&Math.abs(z-1028)<=3.2)assert.equal(N.cityGroundSupport(x,z,U.urbanY(x)+.2),-Infinity,'pedestrian ramp footprint excluded');else assert.ok(Math.abs(N.cityGroundSupport(x,z,U.urbanY(x)+.2)-U.urbanY(x))<.03,'continuous widened drive support');
}
for(const p of [[1920,75,888],[1920,75,1037],[1905,U.urbanY(1905),981.5]])assert.ok(!W.solid(p[0],p[1]+1,p[2],.35,.8).length,'open plaza/stall access');
assert.ok(W.solid(1905,85,910,.4).length,'building is physically solid');
N.updateSurfaceRoads(V3(1920,75,960),0);const nearUrban=U.urbanStats();assert.ok(nearUrban.meshes>0&&nearUrban.meshes<=2,'compact near block');
N.updateSurfaceRoads(V3(0,100,0),0);assert.equal(U.urbanStats().meshes,0,'far block disposed');
const uy=U.urbanY,drivePath=[[1870,uy(1870),960],[1918,uy(1918),960],[1920,75,998],[1920,75,1004]];
const car=makeGround('apron-runabout','city',V3(drivePath[0][0],drivePath[0][1]+.74,960),-Math.PI/2);car.parked=false;
let k=1,n=0;for(;n<5000&&k<drivePath.length;n++){
  const target=drivePath[k],dx=target[0]-car.pos.x,dz=target[2]-car.pos.z,d=Math.hypot(dx,dz);
  if(d<2.4){k++;continue;}
  const f=V3(0,0,-1).applyQuaternion(car.q),a=Math.atan2((f.x*dz-f.z*dx)/d,(f.x*dx+f.z*dz)/d);
  driveGround(car,.05,{steer:Math.max(-1,Math.min(1,a*1.7)),throttle:d<12||Math.abs(a)>.2?.28:.72});
}
assert.equal(k,drivePath.length,'drove from the existing bridge into the new side street: '+JSON.stringify(car.pos.toArray()));
car.group.removeFromParent();car.dispose?.();G.vehicles=G.vehicles.filter(v=>v!==car);
const ramp=U.URBAN_RAMP,walker={p:V3(1920,75,960),v:V3(),w:.35,h:1.8,ground:true};
const walkPath=points=>{
  let leg=0,steps=0;
  for(;leg<points.length&&steps<5000;steps++){
    const [x,z]=points[leg],dx=x-walker.p.x,dz=z-walker.p.z,d=Math.hypot(dx,dz);
    if(d<.35){leg++;continue;}
    walker.v.set(dx/d*4,-.2,dz/d*4);W.moveBody(walker,.05);
    assert.ok(walker.ground,'walk stayed supported on the actual deck');
  }
  assert.equal(leg,points.length,'walk passed every route waypoint, including the guarded ramp entry: '+JSON.stringify(walker.p.toArray()));
};
// Validate the full face-to-face route, not an artificial start on the ramp.
const up=U.urbanPath({id:'urban:overlook',x:ramp.end[0],y:ramp.end[1],z:ramp.end[2]}).map(p=>[p[0],p[2]]);
up[up.length-1]=[1942,1028];
assert.ok(up.some(p=>p[0]===1895&&p[1]===1028),'route approaches open west end before climbing');
walkPath(up);
assert.ok(walker.p.x>1941&&Math.abs(walker.p.y-ramp.end[1])<.15,'walked up the elevated promenade: '+JSON.stringify(walker.p.toArray()));
const upper=walker.p.toArray();
const down=U.urbanExit({x:walker.p.x,y:walker.p.y+1.1,z:walker.p.z});assert.ok(down?.length);
walkPath(down);
assert.ok(Math.hypot(walker.p.x-1920,walker.p.z-960)<.5&&Math.abs(walker.p.y-75)<.1,'returned down the protected ramp through open west end');
assert.equal(N.cityGroundSupport(ramp.end[0]-1,ramp.end[2],ramp.end[1]+1),-Infinity,'upper pedestrian deck and low underside not offered as drive support');
const probe=makeGround('apron-runabout','city',V3(1895,uy(1895)+.74,1028),-Math.PI/2);probe.parked=false;
for(let i=0;i<200;i++)driveGround(probe,.05,{steer:0,throttle:1});
assert.ok(probe.pos.x<1899,'vehicle cannot enter the low pedestrian ramp footprint');
const {validGroundParking,groundFor}=await imp('ground.js');
assert.ok(!validGroundParking(groundFor('city','apron-runabout'),'city',{pos:[1908,uy(1908)+.74,1028],yaw:-Math.PI/2}),'cannot park or restore underneath the low promenade');
probe.group.removeFromParent();probe.dispose?.();G.vehicles=G.vehicles.filter(v=>v!==probe);
const around=U.urbanExit({x:1944,y:uy(1944)+1.1,z:910});
assert.ok(around?.length>2,'detour from outside a street block avoids its collider');
for(let i=1;i<around.length;i++){const a=around[i-1],b=around[i],L=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let j=0;j<=L;j++){const t=j/Math.max(L,1);assert.ok(U.urbanClear(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])),'detour stays on clear supported blocks');}}
G.mode='foot';const marks=N.urbanSurfacePlaces(()=> 'street'),market=marks.find(m=>m.id==='urban:market'),view=marks.find(m=>m.id==='urban:overlook');
assert.ok(N.surfaceDirections({x:1920,y:75,z:960},market)?.legs.length,'local market guidance');assert.ok(N.surfaceDirections({x:1920,y:75,z:960},view)?.legs.some(l=>l.pts.some(p=>p[0]===ramp.from[0]&&p[1]===ramp.from[2])),'map shows actual elevated ramp entry');
const col=G.places.find(p=>p.id==='collegium');const collegeOrigin={x:col.x,y:col.y,z:col.z,place:{id:'collegium'}};
assert.ok(N.surfaceDirections(collegeOrigin,market)?.legs?.length,'district-to-neighborhood map link');
const carMarker={id:'apron:vehicle',x:1920,y:75.74,z:1004};
assert.ok(N.surfaceDirections(collegeOrigin,carMarker)?.legs.length,'district can route to a parked runabout in the Exchange');
assert.ok(N.surfaceDirections({x:1920,y:75,z:960},carMarker)?.legs.length,'local parked runabout route');
const mapArea=N.urbanSurfaceArea(()=> 'street');assert.ok(mapArea.geo.decks.length===40&&mapArea.geo.blocks.length>=6,'map includes surveyed footprint and solid buildings');
const merchant=(await imp('merchants.js')).merchant('s_exchange_provisions');
assert.ok(merchant?.stall&&merchant.keeper&&merchant.stock.length===3,'authored market counter uses the real commerce registry');
N.releaseSurfaceRoads();assert.equal(U.urbanStats().meshes,0);assert.equal(W.solid(1905,85,910,.4).length,0,'new urban provider removed during zone cleanup');
console.log(JSON.stringify({urban:{footprint:[80,180],solidBoxes:U.urbanBoxes.length,driveFrames:n,upperPromenade:upper,returnedToCrossroads:walker.p.toArray(),mapMarkers:marks.length,nearUrban,cleanup:true}}));

// Glassway Terrace: exact seeded survey, paved side-street support, actual
// ground controller and moveBody, map routing and resource lifecycle.
const J=await imp('glassway-neighborhood.js'),jY=J.glasswayY;
const survey={x0:1871.5,x1:1968.5,z0:-100,z1:100,y0:15,y1:96};
let surveyed=0;
for(let x=5;x<7;x++)for(let z=-2;z<2;z++)for(const b of C.chunk(x,z).boxes){surveyed++;assert.ok(!overlapBox(b,survey),'clear full corridor footprint');}
for(const b of J.glasswayBoxes)assert.ok(b.x0>=1872&&b.x1<=1968&&b.z0>=-100&&b.z1<=100&&b.y0>15&&b.y1<96,'structures preserve surveyed enclosure and aircraft lanes');
N.ensureSurfaceRoads();
for(let z=-100;z<=100;z+=2)for(let x=1920-J.glasswayHalfWidth(z)+.5;x<1920+J.glasswayHalfWidth(z)-.5;x+=3){
  if(J.glasswayRampFootprint(x,z))assert.equal(N.cityGroundSupport(x,z,jY(z)+.2),-Infinity);
  else assert.ok(Math.abs(N.cityGroundSupport(x,z,jY(z)+.2)-jY(z))<.03,'continuous widened drive support');
}
assert.ok(W.solid(1888,jY(-58)+8,-58,.35,.8).length,'street mass is physically solid');
for(const p of [[1920,0],[1900,0],J.GLASSWAY_SHOP.point.filter((_,i)=>i!==1)])assert.ok(J.glasswayClear(...p,.45),'walkable public destinations');
const jk=J.GLASSWAY_RAMP,jwalker={p:V3(1920,48,0),v:V3(),w:.35,h:1.8,ground:true};
function jwalk(points){
 let leg=0,steps=0;
 for(;leg<points.length&&steps<7000;steps++){
  const [x,z]=points[leg],dx=x-jwalker.p.x,dz=z-jwalker.p.z,d=Math.hypot(dx,dz);
  if(d<.35){leg++;continue;}
  jwalker.v.set(dx/d*4,-.2,dz/d*4);W.moveBody(jwalker,.05);assert.ok(jwalker.ground,'stayed on actual deck');
 }
 assert.equal(leg,points.length,'entire walk had a clear route: '+JSON.stringify(jwalker.p.toArray()));
}
const jmark=J.glasswayMap(()=> 'street'),jmarket=jmark.find(m=>m.id==='glassway:market'),jview=jmark.find(m=>m.id==='glassway:terrace');
jwalk(J.glasswayPath(jmarket));jwalk(J.glasswayExit({x:jwalker.p.x,y:jwalker.p.y+1.1,z:jwalker.p.z}));
jwalk(J.glasswayPath(jview));assert.ok(jwalker.p.z< -30&&Math.abs(jwalker.p.y-jk.end[1])<.15,'reached upper terrace');
const terracePose=jwalker.p.toArray();
jwalk(J.glasswayExit({x:jwalker.p.x,y:jwalker.p.y+1.1,z:jwalker.p.z}));assert.ok(Math.hypot(jwalker.p.x-1920,jwalker.p.z)<.6&&Math.abs(jwalker.p.y-48)<.15,'returned from terrace on marked open approach');
const jcar=makeGround('apron-runabout','city',V3(1920,jY(126)+.74,126),0);jcar.parked=false;
const jdrive=[[1920,0],[1900,0], [1896,0]];
let ji=0,jframes=0;
for(;ji<jdrive.length&&jframes<5000;jframes++){
 const [x,z]=jdrive[ji],dx=x-jcar.pos.x,dz=z-jcar.pos.z,d=Math.hypot(dx,dz);
 if(d<2.35){ji++;continue;}
 const f=V3(0,0,-1).applyQuaternion(jcar.q),e=Math.atan2((f.x*dz-f.z*dx)/d,(f.x*dx+f.z*dz)/d);
 driveGround(jcar,.05,{steer:Math.max(-1,Math.min(1,e*1.7)),throttle:d<12||Math.abs(e)>.2?.28:.75});
}
assert.equal(ji,jdrive.length,'new street driven with actual controller');jcar.parked=true;
assert.ok(validGroundParking(groundFor('city','apron-runabout'),'city',{pos:jcar.pos.toArray(),yaw:new THREE.Euler().setFromQuaternion(jcar.q,'YXZ').y},jcar.box),'parking accepted on new plaza');
assert.ok(!validGroundParking(groundFor('city','apron-runabout'),'city',{pos:[1954,jk.end[1]+.74,-31],yaw:0}),'no drive/parking on upper terrace');
jcar.group.removeFromParent();jcar.dispose?.();G.vehicles=G.vehicles.filter(v=>v!==jcar);
const glass=G.places.find(p=>p.id==='glass'),anchorage=G.places.find(p=>p.id==='anchorage');
const start={x:1785,z:-695,y:60,place:glass},fromJ={x:1896,z:0,y:49.1};
G.mode='foot';
assert.ok(N.surfaceDirections(start,jview)?.legs.at(-1).pts.some(p=>p[0]===1954&&p[1]===23),'district to new overlook includes open entrance');
assert.ok(N.surfaceDirections(fromJ,{id:'anchorage',x:2375,z:695,y:30})?.legs[0].pts.at(-1)[0]===1920,'neighborhood to district exits to boulevard');
assert.ok(N.surfaceDirections(fromJ,market)?.legs.some(l=>l.place==='urban'),'cross-neighborhood routing');
assert.ok(N.surfaceDirections({x:1920,z:985,y:76.1},jmarket)?.legs.some(l=>l.place==='glassway'),'Exchange to Glassway route');
G.mode='drive';
assert.ok(N.surfaceDirections(start,jview)?.steps.some(s=>/Park/.test(s)),'driving directions require dismount before terrace');
const area=N.urbanSurfaceAreas(()=> 'street').find(a=>a.id==='glassway:cross');assert.equal(area.geo.decks.length,100);
N.updateSurfaceRoads(V3(1920,48,0),0);const jstats=J.glasswayStats();assert.ok(jstats.meshes<=2&&jstats.triangles<2500);
// Walk both calls using the real map, body, scene and format-2 storage.
// Only the main-loop handle registry and radio delivery are stand-ins.
const {createSaves}=await imp('saves.js'),storage=new Map(),handles=new Set(),heard=[];
const disk=createSaves({ls:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},ships:{},title:()=>''});
const cook=jmark.find(m=>m.id==='glassway:supper'),credits=G.credits;
let writes=0;
G.player={pos:V3(),alive:true};G.mode='foot';
G.api={
  interact(spec){const h={...spec,remove:()=>handles.delete(h)};handles.add(h);return h;},
  save(){writes++;assert.ok(disk.write(1,{v:2,story:1,flags:G.flags}));},
  radio:(who,line)=>heard.push([who,line])
};
function refresh(){
  G.player.pos.copy(jwalker.p).y+=1.1;
  J.updateGlassway(G.player.pos,0);
  const stats=J.glasswayStats();
  assert.ok(stats.meshes===2&&stats.triangles<2500&&stats.boxes===23);
  assert.equal(W.roots.city.children.filter(o=>o.name==='Glassway Terrace').length,1);
}
function action(pattern){
  const a=[...handles].filter(h=>pattern.test(h.label));
  assert.equal(a.length,1,String(pattern));return a[0].f;
}
function go(points){jwalk(points);refresh();}
const leave=()=>go(J.glasswayExit(G.player.pos));
function lens(z){
  const {position,color}=W.roots.city.getObjectByName('Glassway Terrace').userData.glow.geometry.attributes;
  for(let i=0;i<position.count;i++)if(position.getX(i)>1950&&Math.abs(position.getZ(i)-z)<.25&&position.getY(i)>jk.end[1]+2)
    return Math.max(color.getX(i),color.getY(i),color.getZ(i));
  assert.fail('missing signal at '+z);
}
refresh();
const {position:wall,normal:face}=W.roots.city.getObjectByName('Glassway Terrace').userData.lit.geometry.attributes;
// Both posts stand on the existing 30 cm rails, clear of the walkable
// deck at character height. Neither the awning nor the tray covers the hatch approach.
for(const mesh of W.roots.city.getObjectByName('Glassway Terrace').children){
  const v=mesh.geometry.attributes.position;
  for(let k=0;k<v.count;k++){
    const x=v.getX(k),y=v.getY(k),z=v.getZ(k);
    assert.ok(!(x>1951.15&&x<1956.85&&z>-31.85&&z<23&&y<jk.end[1]+2),'clear ramp corridor');
    assert.ok(!(Math.abs(x-cook.x)<1&&Math.abs(z-cook.z)<1&&y<cook.y+2),'clear hatch approach');
  }
}
for(const [x,sign] of [[1899.05,1],[1938.95,-1]]){
  let count=0;
  for(let i=0;i<wall.count;i++)if(Math.abs(wall.getX(i)-x)<.002&&wall.getY(i)>55&&wall.getY(i)<67&&wall.getZ(i)<-46){
    assert.ok(sign*face.getX(i)>.99,'upper glass faces boulevard');count++;
  }
  assert.ok(count>=6,'flush upper windows present');
}
for(const bad of [undefined,'constructor','unknown',1,['market'],{id:'docks'}]){
  G.flags={glasswaySupper:bad};refresh();assert.ok(action(/Answer the supper bell/));
}
go(J.glasswayPath(jview));
[...handles].find(h=>h.label==='Read the supper lamp'&&h.pos.z===-31).f();
assert.match(heard.at(-1)[1],/striped hatch/);assert.equal(writes,0);leave();
for(const [i,choice] of ['docks','market'].entries()){
  G.flags={sentinel:17};go(J.glasswayPath(cook));refresh();
  assert.equal(handles.size,4,'one shop and three supper handles');
  const stale=action(/Answer/);G.flags={sentinel:17};stale();refresh();
  assert.equal(G.flags.glasswaySupper,undefined,'previous slot cannot start call');
  const ring=action(/Answer/);G.mode='drive';ring();G.mode='foot';G.zone='space';ring();G.zone='city';
  assert.equal(writes,2*i);ring();ring();refresh();assert.equal(writes,2*i+1);
  G.flags=disk.read(1).flags;refresh();assert.equal(G.flags.glasswaySupper,'ready');
  assert.ok(action(/Browse Glassway/));action(/Ask for directions/)();
  const docks=action(/Call the Anchorage/),market=action(/Call the market/);
  docks();market();assert.equal(writes,2*i+1,'remote lamp presses ignored');
  leave();go([...J.glasswayPath(jview).slice(0,-1),[1954,-21]]);
  if(i)go([[1954,-31]]);
  const signal=i?market:docks;signal();signal();refresh();
  assert.equal(writes,2*i+2);assert.equal(G.flags.glasswaySupper,choice);
  assert.ok(lens(i?-32:-21)>1&&lens(i?-21:-32)<.1,'only selected lamp lit');
  J.releaseGlassway();assert.equal(handles.size,0);signal();
  G.flags=disk.read(1).flags;refresh();
  assert.deepEqual(G.flags,{sentinel:17,glasswaySupper:choice});
  assert.ok(lens(i?-32:-21)>1&&lens(i?-21:-32)<.1,'signal survives remount');
  action(/Listen to the crew/)();go([[1954,i?-21:-31]]);action(/Check the dark lamp/)();
  leave();go(J.glasswayPath(cook));action(/Visit the night cook/)();
  assert.match(heard.at(-1)[1],i?/cracked cups/:/brass boat/);
  assert.equal(writes,2*i+2);assert.equal(G.credits,credits);leave();
}
G.player.pos.set(0,120,0);J.updateGlassway(G.player.pos,0);assert.equal(handles.size,0);
N.updateSurfaceRoads(V3(0,120,0),0);assert.equal(J.glasswayStats().meshes,0);N.releaseSurfaceRoads();assert.equal(W.solid(1888,jY(-58)+8,-58,.35,.8).length,0,'zone clears new provider');
console.log(JSON.stringify({glassway:{surveyed,footprint:[96,200],terracePose,returned:jwalker.p.toArray(),driveFrames:jframes,geometry:jstats,cleanup:true}}));
