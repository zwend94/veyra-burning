// The Long Drain Road: clear of the world, walkable and drivable both ways, held by its rails, streamed and released.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const {G,V3}=await imp('core.js'),W=await imp('world.js'),C=await imp('city.js'),D=await imp('drain-road.js');
const {DISTRICTS,buildDistrict}=await imp('districts.js'),{buildFootings}=await imp('footings.js'),{buildDeeps}=await imp('deeps.js'),{buildSilt}=await imp('silt.js'),{buildDeepLevels}=await imp('deeplevels.js');
G.zone='city';G.mode='foot';G.handles=[];G.vehicles=[];G.npcs={};G.flags={};G.cargo={};G.credits=500;G.time=0;let shop=null;
G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true}};
G.api={interact(o){const h={...o,remove(){G.handles.splice(G.handles.indexOf(h),1);}};G.handles.push(h);return h;},shop:id=>{shop=id;},save(){}};
const feet=buildFootings(),deeps=buildDeeps(),silt=buildSilt(),depths=buildDeepLevels(),road=D.buildDrainRoad();
G.places=[silt,deeps,...depths,feet,road];
const N=await imp('surface-network.js');await imp('apron-transit.js');const {makeGround,driveGround,validGroundParking,groundFor}=await imp('ground.js'),{overlapBox}=await imp('road.js'),{BAYS}=await imp('apron-transit.js'),K=await imp('commerce.js');
N.ensureSurfaceRoads();
const others=[feet,deeps,silt,...depths].flatMap(p=>p.boxes),cells=['-4,4','-3,4','-3,3','-2,3'].flatMap(k=>C.chunk(...k.split(',').map(Number)).boxes),old=DISTRICTS.flatMap(d=>buildDistrict(d).boxes);
for(const b of [...D.drainBoxes,...D.drainHomes]){const hit=[...others,...cells,...old].filter(k=>overlapBox(b,k)&&!(k.y1===-899||Math.abs(k.y1+848)<.01&&Math.abs(b.y1+848)<1.2));assert.deepEqual(hit.map(k=>[k.x0,k.y0,k.z0]),[],'clear of the existing lower city at '+[b.x0,b.y0,b.z0].map(Math.round));}

// ---------------- on foot, from the square's street to the culvert and back, on the floor all the way
const walker=(x,y,z)=>({p:V3(x,y,z),v:V3(),w:.35,h:1.8,ground:true});
let low=0;const walkTo=(b,x,z)=>{for(let n=0;n<6000;n++){const dx=x-b.p.x,dz=z-b.p.z,d=Math.hypot(dx,dz);if(d<.6)return true;b.v.set(dx/d*5.5,b.ground?-.6:b.v.y-.9,dz/d*5.5);W.moveBody(b,.05);low=Math.min(low,b.p.y);if(b.p.y<-899.5)return false;}return false;};
const line=D.DRAIN_ROAD.points,pathUp=[[-990,1441],...line.slice(1).map(p=>[p[0],p[2]]),[-524,1204],[-500,1204],[-486,1204]];
let b=walker(-1055,-899,1441);for(const [x,z] of pathUp)assert.ok(walkTo(b,x,z),`walked up to ${x},${z}; at ${b.p.toArray().map(Math.round)}`);
assert.ok(Math.abs(b.p.y+848)<.1,'inside the culvert');assert.ok(walkTo(b,-486,1180),'and on towards the Undercroft');
b=walker(-486,-848,1204);for(const [x,z] of [...pathUp].reverse().slice(1))assert.ok(walkTo(b,x,z),`walked down to ${x},${z}; at ${b.p.toArray().map(Math.round)}`);
// the parapet holds: walking straight at it anywhere leaves you on the road
for(const [x,z,dx,dz] of [[-900,1440,0,1],[-900,1440,0,-1],[-654,1300,1,0],[-654,1300,-1,0],[-523,1204,0,-1],[-523,1204,0,1],[-498,1204,0,1]]){
  const y=W.groundAt(x,x<-600?-840:-846,z);b=walker(x,y,z);for(let i=0;i<120;i++){b.v.set(dx*5,b.ground?-.6:b.v.y-.9,dz*5);W.moveBody(b,.05);}assert.ok(b.p.y>y-1,`rail holds at ${x},${z}`);}
// the fall rescue knows this floor; it is a place of its own with people and a counter
for(const r of [[-900,-894,1440],[-654,-860,1300],[-524,-847,1204]]){const p=V3(...r);p.y=W.groundAt(p.x,p.y+3,p.z);assert.ok(road.contains(p),'on the road place at '+r);}
assert.ok(!road.contains(V3(-1055,-899,1441))&&!road.contains(V3(-486,-848,1204)));assert.ok(road.floor&&road.people.length>20&&road.people[0].merchant==='s_drain_lamp');
{const seen=new Set([0]);for(const i of seen)for(const j of road.links[i])seen.add(j);assert.equal(seen.size,road.nodes.length,'one connected walk');}

// ---------------- driving both ways, turning in the yard, and out of a bay at each end
const drive=pts=>{const [a,c]=pts,v=makeGround('apron-runabout','city',V3(a[0],W.groundAt(a[0],a[1]+2,a[2])+.74,a[2]),Math.atan2(-(c[0]-a[0]),-(c[2]-a[2])));v.parked=false;let leg=1;
  for(let n=0;n<12000&&leg<pts.length;n++){const t=pts[leg],dx=t[0]-v.pos.x,dz=t[2]-v.pos.z,d=Math.hypot(dx,dz);if(d<4){leg++;continue;}
    const f=V3(0,0,-1).applyQuaternion(v.q),steer=Math.max(-1,Math.min(1,Math.atan2(f.x*dz/d-f.z*dx/d,(f.x*dx+f.z*dz)/d)*1.5));driveGround(v,.05,{steer,throttle:d<14||Math.abs(steer)>.3?.3:.7});}
  const at=v.pos.toArray().map(Math.round);v.group.removeFromParent();G.vehicles=[];assert.equal(leg,pts.length,`drove the Long Drain Road; stopped at ${at} on leg ${leg}`);};
const way=[[-1050,-899,1441],...line,[-523,-848,1204]];drive(way);drive([...way].reverse());
const def=groundFor('city','apron-runabout');for(const bay of D.DRAIN_BAYS){assert.ok(BAYS.includes(bay));assert.ok(validGroundParking(def,'city',bay.home),'the bay takes the runabout at '+bay.home.pos);}

// ---------------- directions, counter, streaming
let d=N.surfaceDirections({x:-1120,y:-897.9,z:1440},{id:'cross',x:-486,y:-848,z:1204});assert.match(d.steps.join(' '),/east wall.*footway/s);
G.mode='drive';d=N.surfaceDirections({x:-486,y:-846.9,z:1204},{id:'footings',x:-1120,y:-899,z:1440});assert.match(d.steps[1],/down to the Footings/);G.mode='foot';
assert.equal(N.surfaceDirections({x:160,y:1.1,z:160},{id:'cross',x:-486,y:-848,z:1204}),null,'from the upper city the lifts are still the way');
D.updateDrainRoad(V3(-600,-840,1250));assert.ok(D.drainStats().mesh);G.handles.find(h=>/Halfway/.test(h.label)).f();assert.equal(shop,'s_drain_lamp');assert.ok(K.buy('s_drain_lamp','culvert_tea').ok);
D.updateDrainRoad(V3(160,2,160));assert.ok(!D.drainStats().mesh&&!G.handles.some(h=>/Halfway/.test(h.label)),'nothing drawn from the streets above');
N.releaseSurfaceRoads();
console.log(JSON.stringify({boxes:D.drainBoxes.length,homes:D.drainHomes.length,nodes:road.nodes.length,people:road.people.length,lowest:+low.toFixed(1)}));
