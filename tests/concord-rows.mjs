// The Concord Rows: clear of the city, walkable, drivable, reachable, streamed and released.
import assert from 'node:assert/strict';
import { imp, root } from './node-dom.mjs';
const {G,V3}=await imp('core.js'),W=await imp('world.js'),C=await imp('city.js'),R=await imp('concord-rows.js'),N=await imp('surface-network.js');
const {DISTRICTS,buildDistrict}=await imp('districts.js'),{driveGround,makeGround}=await imp('ground.js'),{METRO_ROADS}=await imp('metro-plan.js');
await imp('apron-transit.js');
const {overlapBox}=await imp('road.js'),{merchant}=await imp('merchants.js'),K=await imp('commerce.js');
const report={};

// ---------------- nothing built stands in a seeded tower, another district or an air lane
const chunks=new Map(),towers=(x,z)=>{const k=Math.floor(x/320)+','+Math.floor(z/320);if(!chunks.has(k))chunks.set(k,C.chunk(...k.split(',').map(Number)).boxes);return chunks.get(k);};
const decks=DISTRICTS.flatMap(d=>buildDistrict(d,{surfaceRoads:true}).boxes);
let checked=0;
for(const b of R.rowsBoxes){
  for(const x of [b.x0,b.x1])for(const z of [b.z0,b.z1])for(const t of towers(x,z)){checked++;assert.ok(!overlapBox(b,t),'clear of the seeded city at '+[b.x0,b.y0,b.z0].map(Math.round));}
  assert.ok(!decks.some(d=>overlapBox(b,d)),'clear of the older districts');
  assert.ok(b.y1<=117.01,'roofs stay under the air lane');
}
// the widened deck itself, sampled along both edges with its supporting mass
for(let x=R.ROWS.x0;x<=R.ROWS.x1;x+=2)for(const z of [-R.ROWS.half,R.ROWS.half]){const y=R.rowY(x);assert.ok(!towers(x,z).some(b=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1>y-14&&b.y0<y+6),'deck edge is clear at '+x);}
report.boxes=R.rowsBoxes.length;report.checked=checked;

// ---------------- the carriageway is untouched: same line and grade, wider, and clear of every solid
const road=METRO_ROADS.find(r=>r.to==='halden'),wide=R.rowsRoad(road);
assert.deepEqual(wide.points.filter(p=>road.points.some(q=>q.every((n,i)=>n===p[i]))),road.points,'every surveyed point is still there');
assert.ok(wide.points.every(p=>Math.abs(p[2])>0||Math.abs(p[1]-R.rowY(p[0]))<1e-6),'on the original grade');
assert.ok(!R.rowsBoxes.some(b=>b.z0<5.3&&b.z1>-5.3&&b.y0<R.rowY((b.x0+b.x1)/2)+5.2&&b.y1>R.rowY((b.x0+b.x1)/2)),'nothing stands on the road below 5 m');
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;G.cargo={};G.credits=2000;
G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true}};let shop=null;
G.api={interact(o){const h={...o,remove(){G.handles.splice(G.handles.indexOf(h),1);}};G.handles.push(h);return h;},placeAtPoint(){},shop:id=>{shop=id;},save(){}};
const halden={...DISTRICTS.find(d=>d.id==='halden'),...buildDistrict(DISTRICTS.find(d=>d.id==='halden'),{surfaceRoads:true}),x:160,z:160,zone:'city'};
const places=R.buildConcordRows();G.places=[halden,...places];N.ensureSurfaceRoads();
const drive=pts=>{const [a,b]=pts,v=makeGround('apron-runabout','city',V3(a[0],a[1]+.74,a[2]),Math.atan2(-(b[0]-a[0]),-(b[2]-a[2])));v.parked=false;let leg=1,n=0;
  for(;n<9000&&leg<pts.length;n++){const t=pts[leg],dx=t[0]-v.pos.x,dz=t[2]-v.pos.z,d=Math.hypot(dx,dz);if(d<3.5){leg++;continue;}
    const f=V3(0,0,-1).applyQuaternion(v.q),steer=Math.max(-1,Math.min(1,Math.atan2(f.x*dz/d-f.z*dx/d,(f.x*dx+f.z*dz)/d)*1.5));driveGround(v,.05,{steer,throttle:d<12||Math.abs(steer)>.3?.3:.8});}
  const at=v.pos.clone();v.group.removeFromParent();G.vehicles=[];assert.equal(leg,pts.length,'drove the Rows; stopped at '+at.toArray().map(Math.round));return n;};
const line=[-1260,-900,-500,-100,40].map(x=>[x,R.rowY(x),0]);report.driven=drive(line)+drive([...line].reverse());
// turn off the road, across a plaza, and back
for(const p of R.PLANS)drive([[p.n.cx+20,R.rowY(p.n.cx+20),0],[p.n.cx+4,R.rowY(p.n.cx+4),0],[p.n.cx+2,R.rowY(p.n.cx+2),12],[p.n.cx+2,R.rowY(p.n.cx+2),20]]);

// ---------------- on foot: every place is one connected walk, and the counter, garden walk and roof are reachable
const walker=(x,y,z)=>({p:V3(x,y,z),v:V3(),w:.35,h:1.8,ground:true});
const walkTo=(b,x,z)=>{for(let n=0;n<4000;n++){const dx=x-b.p.x,dz=z-b.p.z,d=Math.hypot(dx,dz);if(d<.5)return true;b.v.set(dx/d*5,b.ground?-.6:b.v.y-.9,dz/d*5);W.moveBody(b,.05);}return false;};
for(const pl of places){
  const p=R.PLANS.find(q=>q.n.id===pl.id),seen=new Set([pl.links.findIndex(l=>l.length)]);for(const i of seen)for(const j of pl.links[i])seen.add(j);
  assert.ok(seen.size===pl.nodes.length,`${pl.id}: one connected walk (${seen.size} of ${pl.nodes.length})`);
  assert.ok(pl.people.length>40&&pl.people[0].merchant,'people and a keeper in '+pl.id);
  const s=pl.spots.spawn;assert.ok(Math.abs(W.groundAt(s.x,s.y+.6,s.z)-s.y)<.15,'spawn has floor in '+pl.id);
  assert.ok(R.rowsClear(p.pad.x,p.pad.z,11),'landing pad is clear in '+pl.id);
  let b=walker(s.x,s.y,s.z);assert.ok(walkTo(b,p.shop[0],p.shop[2]-1),'walked to the counter in '+pl.id);assert.ok(b.p.distanceTo(V3(...p.shop))<3);
  // from the garden walk behind the houses back to the road by the route the map gives
  const back={x:p.n.cx+83,y:R.rowY(p.n.cx+83),z:-34};b=walker(back.x,back.y,back.z);for(const [x,z] of R.rowsToRoad(back))assert.ok(walkTo(b,x,z),`garden walk to road in ${pl.id}: stuck at ${b.p.toArray().map(Math.round)}`);
  // footbridge: over the street and onto the roof garden, with rails that hold
  const l=p.lifts[1];b=walker(...l.head);assert.ok(walkTo(b,l.head[0],-20)&&walkTo(b,l.head[0],20)&&walkTo(b,l.head[0]+8,20),'crossed the footbridge in '+pl.id);
  assert.ok(Math.abs(b.p.y-l.head[1])<.2,'stayed up on the roof garden');walkTo(b,l.head[0]+30,20);assert.ok(Math.abs(b.p.y-l.head[1])<.2,'the parapet holds');
}
// each counter really trades
for(const pl of places){const id=R.rowsShop(pl.id).id,m=merchant(id);assert.equal(m.place,pl.id);const row=K.listing(id).find(e=>e.ok);assert.ok(row,'something to buy at '+id);const c=G.credits;assert.ok(K.buy(id,row.key).ok);assert.ok(G.credits<c);}

// ---------------- map and directions
const layer=()=>'surface',marks=R.rowsMap(layer);assert.equal(marks.length,10);
G.mode='foot';
// The old fixture started inside Halden's central monument. Use the actual
// supported east landing pad, and require a continuous local exit to the road.
const me={x:284,y:0,z:160,place:halden};
assert.equal(N.surfaceDirections({x:160,y:1.1,z:160,place:halden},marks[0]),null,'no fabricated Rows directions from inside the central monument');
for(const q of [...marks,...places.map(p=>({id:p.id,x:p.x,y:p.y,z:p.z}))]){const r=N.surfaceDirections(me,q);assert.ok(r&&r.steps.length&&r.legs.every(l=>l.pts.every(p=>p.every(Number.isFinite))),'directions from Halden to '+q.id);assert.deepEqual(r.legs[0]?.pts[0],[me.x,me.z],'Rows directions begin at the supported player position for '+q.id);assert.ok(r.legs[0]?.pts.length>2,'walk a real local Halden exit for '+q.id);}
const inside=N.surfaceDirections({x:-359,y:R.rowY(-359)+1.1,z:9},marks[8]);assert.match(inside.steps[0],/uphill to Paper Mile/);
const out=N.surfaceDirections({x:-359,y:R.rowY(-359)+1.1,z:9},{id:'halden',x:160,y:0,z:160});assert.ok(out?.legs.length>1,'directions out of the Rows to Halden');

// ---------------- streaming: near detail, one far outline, everything released
globalThis.location={href:root.href};
const eye=V3(-109,20,9);for(let i=0;i<6;i++)R.updateConcordRows(eye,2);
const end=Date.now()+5000;while(R.rowsStats().models.length<4&&Date.now()<end){R.updateConcordRows(eye,2);await new Promise(r=>setTimeout(r,20));}
const near=R.rowsStats();assert.ok(near.models.length>=4,'the kit models mount: '+near.models);assert.ok(near.near.length<=3);assert.ok(near.triangles<75000,'near triangles '+near.triangles);
const greens=()=>W.roots.city.children.filter(g=>g.name==='natural-veyra');
const batches=greens().flatMap(g=>g.children.filter(m=>m.isBatchedMesh));assert.equal(batches.length,near.near.length,'one native vegetation batch per occupied neighborhood');
assert.ok(batches.some(m=>Array.from({length:m.maxInstanceCount},(_,i)=>i).some(i=>m.getVisibleAt(i))),'at least one real neighborhood plant is visible from the ordinary eye');
let plantDisposals=0;for(const m of batches)m.geometry.addEventListener('dispose',()=>plantDisposals++);
R.updateConcordRows(V3(1500,60,0),2);const mid=R.rowsStats();assert.equal(mid.near.length,0);assert.ok(mid.farTriangles>0&&mid.farTriangles<9000,'far outline '+mid.farTriangles);
assert.equal(greens().length,0,'unoccupied neighborhood vegetation groups are removed');assert.equal(plantDisposals,batches.length,'every near native vegetation geometry releases on departure');
R.updateConcordRows(V3(9000,60,0),2);assert.equal(R.rowsStats().farTriangles,0,'gone when out of sight');
for(let i=0;i<4;i++)R.updateConcordRows(eye,0);assert.deepEqual(R.rowsStats().models,[],'no library models on low quality');
G.handles.find(h=>/Browse Tally/.test(h.label)).f();assert.equal(shop,'s_rows_tally');
R.releaseConcordRows();assert.equal(R.rowsStats().near.length,0);assert.equal(greens().length,0,'no native neighborhood vegetation survives release');assert.ok(!G.handles.some(h=>/Rows|footbridge|Browse/.test(h.label)));N.releaseSurfaceRoads();
report.near={triangles:near.triangles,models:near.models.length,far:mid.farTriangles};report.people=places.map(p=>p.people.length);
console.log(JSON.stringify(report));
