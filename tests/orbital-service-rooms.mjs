// Actual native tender decks, original room files and shared near-field leases.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const originalFetch=globalThis.fetch;let denyPath=null;globalThis.fetch=async url=>{if(denyPath&&new URL(url).pathname.endsWith(denyPath))throw Error('injected native asset fetch failure');return originalFetch(url);};
const { G,V3 }=await imp('core.js'),{ orbitFor,savedPlace,registerOrbit }=await imp('universe.js');
const { zoneRoot,solid,groundAt,moveBody }=await imp('world.js'),{ linkNodes }=await imp('crowd.js');
const { assetManifest,assetResources }=await imp('asset-library.js'),{ serviceRoomRow,serviceRoomBoxes }=await imp('orbital-service-rooms.js');
const { ORBIT:chandra }=await imp('chandra-data.js'),{ EORBIT:elyndra }=await imp('elyndra-data.js');
const {rpgLoad}=await imp('rpg.js'),{ui}=await imp('ui.js');
await imp('chandra.js');await imp('elyndra.js');if(!orbitFor('space'))registerOrbit({zone:'space'});
const noop=()=>{},handles=new Set(),wait=()=>new Promise(r=>setTimeout(r,10));ui.toast=ui.banner=noop;
G.flags={};G.mode='foot';G.player={alive:true,pos:V3()};G.quality=0;G.prologueActive=false;G.ents=[];G.vehicles=[];rpgLoad({});
G.api={interact(o){const h={...o,remove(){handles.delete(h);}};handles.add(h);return h;},save:noop,radio:noop,shop:noop,dockedAt:()=>null,playerPos:()=>G.player.pos,removeEnts:noop};
const entries=await assetManifest(),near=(a,b)=>Math.abs(a-b)<1e-5;
const sameBox=(a,b)=>['x0','x1','y0','y1','z0','z1'].every(k=>near(a[k],b[k]));
const overlap=(a,b)=>a.x0<b.x1-.001&&a.x1>b.x0+.001&&a.y0<b.y1-.001&&a.y1>b.y0+.001&&a.z0<b.z1-.001&&a.z1>b.z0+.001;
const actualModel=(zone,row)=>{let hit=null;zoneRoot(zone).traverse(o=>{if(o.userData.placementId===row.id&&o.userData.assetVariantId&&near(o.position.x,row.at[0])&&near(o.position.y,row.y)&&near(o.position.z,row.at[1])){assert.equal(hit,null,'one actual lease scene per room');hit=o;}});return hit;};
const fallback=(zone,row)=>zoneRoot(zone).getObjectByName(`Service room fallback · ${row.station}`);
const modelCounts=o=>{let draws=0,triangles=0;o.traverse(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});return {draws,triangles};};
const settle=async(orbit,eye,condition)=>{for(let i=0;i<150;i++){orbit.update(0,eye);await wait();if(condition()){orbit.update(0,eye);return;}}assert.fail('room lease did not settle');};
function walk(body,p,waypoints){const start=body.p.clone();let distance=0;for(const [x,z] of waypoints){const goal=V3(p.cap.pos.x+x,p.y,p.cap.pos.z+z);for(let i=0;i<1600;i++){const dx=goal.x-body.p.x,dz=goal.z-body.p.z,d=Math.hypot(dx,dz);if(d<.14)break;const before=body.p.clone();body.v.set(dx/d*4,-.2,dz/d*4);moveBody(body,Math.min(.05,d/4));distance+=body.p.distanceTo(before);assert.ok(Math.abs(body.p.y-p.y)<.6,'body stays on original deck');if(i===1599)assert.fail(`${p.id} blocked route ${x},${z} from ${start.toArray()} at ${body.p.toArray()}`);}}return distance;}
for(const [zone,ids] of [[chandra,['chandra-parallax','chandra-commonwater-observatory']],[elyndra,['open-water-station']]]){
 const orbit=orbitFor(zone);G.zone=zone;orbit.init({linkNodes});orbit.load();
 for(const id of ids){
  const p=savedPlace(G.places,id,zone),row=serviceRoomRow(id,p.cap.pos),boxes=serviceRoomBoxes(row),s=G.player.pos.copy(p.spots.spawn);
  assert.ok(p&&row&&fallback(zone,row),'actual native room fallback in facility');
  for(const b of boxes){assert.equal(p.boxes.filter(q=>sameBox(q,b)).length,1,'one native collision per authored component');const x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2,z=(b.z0+b.z1)/2;assert.ok(solid(x,y,z,.04,.04).some(q=>sameBox(q,b)),'actual registered collider');}
  // Entire invariant GLB envelope, except its support floor, cannot overlap
  // the tender's old boxes or other native room/service fixtures.
  const footprint={x0:row.at[0]-2.2,x1:row.at[0]+2.2,y0:row.y,y1:row.y+3.2,z0:row.at[1]-3,z1:row.at[1]+3};
  assert.ok(p.boxes.filter(b=>!boxes.some(q=>sameBox(q,b))).every(b=>!overlap(b,footprint)),id+' envelope clear of original dock furniture and walls');
  assert.equal(groundAt(row.at[0],p.y+.7,row.at[1]),p.y,'original deck floor');
  // Original zero-offset corridor and existing centerline stay freely walkable.
  const body={p:s.clone(),v:V3(),w:.35,h:1.72,ground:true},x=id==='chandra-commonwater-observatory'?14.3:-14.3;
  const route=[[0,48],[0,5],[0,-5],[0,-43],[0,-65.2],[x,-65.2]],out=walk(body,p,route);assert.ok(Math.abs(body.p.x-p.cap.pos.x-x)<.2,'inside open service room');
  const back=walk(body,p,route.slice(0,-1).reverse());assert.ok(back>0);
  const camera=V3(row.at[0],row.y+2,row.at[1]),far=camera.clone().add(V3(0,55,0)),models=[];
  if(id==='chandra-parallax'){
    denyPath='room-teahouse.glb';G.quality=0;
    for(let i=0;i<20;i++){orbit.update(0,camera);await wait();}
    assert.ok(!actualModel(zone,row),'failed real asset fetch leaves no false model');assert.ok(fallback(zone,row).visible,'failed fetch retains matching fallback');
    assert.ok(boxes.every(b=>solid((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2,.04,.04).some(q=>sameBox(q,b))),'failed fetch retains actual collision');
    orbit.update(0,far);denyPath=null;
  }
  for(const q of [0,1,2]){G.quality=q;const wanted=row.id+(['','-medium','-high'][q]);await settle(orbit,camera,()=>actualModel(zone,row)?.userData.assetVariantId===wanted);const model=actualModel(zone,row),entry=entries.find(x=>x.id===wanted);assert.ok(model.visible&&!fallback(zone,row).visible,'actual visible GLB replaces fallback');assert.deepEqual(modelCounts(model),{draws:entry.draws,triangles:entry.triangles});assert.equal(entry.draws,3);assert.equal(model.rotation.y,row.turn*Math.PI/2);models.push([wanted,entry.triangles,entry.draws,entry.bytes]);}
  const held=assetResources().leases;await settle(orbit,far,()=>actualModel(zone,row)===null);assert.ok(fallback(zone,row).visible,'fallback returns on distance eviction');assert.ok(assetResources().leases<held,'far room releases actual lease');
  for(const b of boxes)assert.ok(solid((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2,.04,.04).some(q=>sameBox(q,b)),'fallback collision persists');
  G.quality=0;await settle(orbit,camera,()=>actualModel(zone,row)?.userData.assetVariantId===row.id);await settle(orbit,far,()=>actualModel(zone,row)===null);assert.ok(fallback(zone,row).visible);
  console.log(id,JSON.stringify({distanceOut:out,distanceBack:back,components:boxes.length,models}));
 }
 orbit.unload();await wait();assert.ok(ids.every(id=>!zoneRoot(zone).getObjectByName(`Service room fallback · ${id}`)),'facility unload removes fallback geometry');let orphan=false;zoneRoot(zone).traverse(o=>{if(/^room-/.test(o.userData.placementId||''))orphan=true;});assert.ok(!orphan,'no native room lease remains after orbit unload');assert.equal(handles.size,0);
}
console.log('PASS three actual native orbital service rooms: all nine tier models, component collision, ordinary entrance/exit and fallback/lease teardown');
