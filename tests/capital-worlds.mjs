// Actual registered planets and orbital facilities: reserve approach clearance
// against production centers, public docks, and existing collision providers.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),window:globalThis,innerWidth:960,innerHeight:540,addEventListener:()=>{},matchMedia:()=>({matches:false,addEventListener:()=>{}})});
const {G,V3,THREE}=await import('../js/core.js');
const {buildSpace,updateSpace,caps,CAPS,BELT,fleetDetail,PR,PC,setVeyraGlobePresentation}=await import('../js/space.js');
const {registerOrbit,orbitFor,allOrbits,destinationsFrom,chartedPlanetsFrom,orbitJump}=await import('../js/universe.js');
const {groundAt,zoneRoot,solid}=await import('../js/world.js');
const {createCapitalFacility}=await import('../js/capital-facility.js');
const {deck}=await import('../js/capital-frame.js');
const {CAPITAL_BERTH,CAPITAL_ZONES,capitalLocation,capitalYard}=await import('../js/capital-state.js');
const {findOrbitalCapital,dockDecision,orbitalCapitalVisible}=await import('../js/orbit-facilities.js');
G.places=[];G.handles=[];G.flags={capitalFleet:{owned:{sentinel:{owned:true}},active:'sentinel'}};
G.zone='space';G.mode='foot';G.api={dockedAt:()=>CAPITAL_BERTH,interact:o=>({...o,remove(){}}),removeEnts(){}};
registerOrbit({zone:'space',name:'Veyra orbit',capitals:()=>caps});
for(const name of ['veyra','kharuun','elyndra','chandra','habes'])await import('../js/'+name+'.js');
assert.equal([...allOrbits()].length,5);
const localGlobeMeshes=()=>zoneRoot('space').children.filter(o=>o.geometry?.type==='SphereGeometry'&&[PR,PR*1.028].includes(o.geometry.parameters.radius));
assert.deepEqual(localGlobeMeshes(),[],'Veyra globe not allocated/attached at import or registration');
buildSpace();assert.deepEqual(localGlobeMeshes(),[],'facility/collision init does not allocate presentation');
assert.equal(setVeyraGlobePresentation(true),true);assert.equal(setVeyraGlobePresentation(true),false);
const firstGlobes=localGlobeMeshes();assert.equal(firstGlobes.length,2);assert.deepEqual(firstGlobes.map(o=>o.renderOrder),[-90,-89]);
for(const m of firstGlobes)assert.ok(m.position.equals(PC)&&!m.frustumCulled);

// The live orbit still ticks while the deck restricts visual acquisition.
// Collision rocks and their authored placement are independent of swapped LOD.
{
 const root=zoneRoot('space'),belt=root.children.filter(o=>o.isInstancedMesh&&o.geometry?.userData?.axes),before=belt.map(o=>o.geometry),planet=root.children.find(o=>o.material?.uniforms?.uT);
 assert.ok(belt.length&&planet);const eye=V3(BELT.p.x+BELT.r+5000,BELT.p.y,BELT.p.z),near=BELT.p.clone(),time=planet.material.uniforms.uT.value;
 const original=fleetDetail.update,calls=[],ownedOnly={};fleetDetail.update=(set,at)=>calls.push([set,at]);
 // Zenith's belt now partitions full/coarse instances into sibling meshes,
 // rather than swapping the original geometry reference in one mesh.
 const M=new THREE.Matrix4(),positions=m=>Array.from({length:m.count},(_,i)=>{m.getMatrixAt(i,M);return Array.from(M.elements).join(',');});
 const initial=belt.map(m=>positions(m)),all=initial.flat().sort();assert.equal(all.length,700);assert.equal(new Set(all).size,700);
 const coarse=()=>root.children.filter(o=>o.isInstancedMesh&&!belt.includes(o)&&belt.some(m=>m.userData===o.userData));
 const snapshot=()=>[...belt,...coarse()].map(m=>({uuid:m.uuid,geometry:m.geometry.uuid,count:m.count,visible:m.visible,matrices:Array.from(m.instanceMatrix.array)}));
 const first=snapshot();assert.equal(coarse().length,0);
 try{
  updateSpace(.1,eye,{capitals:ownedOnly,belt:false});assert.equal(calls.at(-1)[0],ownedOnly);assert.equal(calls.at(-1)[1],eye);assert.equal(planet.material.uniforms.uT.value,time+.1);assert.deepEqual(snapshot(),first,'suspended presentation keeps original instances and allocates no coarse siblings');
  updateSpace(0,eye);assert.equal(calls.at(-1)[0],caps);const far=coarse();assert.equal(far.length,belt.length,'one coarse sibling per original pool');
  assert.ok(belt.every((m,i)=>m.geometry===before[i]&&m.count===0&&!m.visible),'far view selects coarse instances while retaining original geometry');
  assert.ok(far.every(m=>m.visible&&m.geometry!==belt.find(b=>b.userData===m.userData).geometry),'coarse pool visible with distinct geometry');
  assert.deepEqual(far.flatMap(positions).sort(),all,'far view preserves exactly all 700 authored matrices');const farState=snapshot();
  updateSpace(0,near,{capitals:ownedOnly,belt:false});assert.deepEqual(snapshot(),farState,'walking does not update or allocate belt instances');
  updateSpace(0,near);assert.equal(calls.at(-1)[0],caps);assert.deepEqual(coarse(),far,'live restoration reuses exact coarse siblings');
  const expected=initial.map(rows=>rows.filter(row=>{M.fromArray(row.split(',').map(Number));return V3().setFromMatrixPosition(M).distanceTo(near)<220+M.getMaxScaleOnAxis()*6;}).sort());
  assert.ok(expected.flat().length>0&&expected.flat().length<700,'belt-centre view has both fine and coarse selections');
  belt.forEach((m,i)=>{assert.equal(m.geometry,before[i]);assert.deepEqual(positions(m).sort(),expected[i],'live near restores exact authored fine policy');assert.equal(m.visible,m.count>0);});
  assert.deepEqual([...belt,...far].flatMap(positions).sort(),all,'near partition preserves exactly all 700 authored matrices');
  belt.forEach((m,i)=>{const sibling=far.find(o=>o.userData===m.userData),fine=new Set(expected[i]);assert.equal(sibling.visible,sibling.count>0);assert.deepEqual(positions(sibling).sort(),initial[i].filter(row=>!fine.has(row)).sort(),'exact coarse complement for each original pool');});
  // Presentation retirement must dispose only its exact owned pair. Time,
  // collision and original orbital placement remain live regardless.
  const counts=new Map(firstGlobes.flatMap(m=>[m.geometry,m.material]).map(resource=>[resource,0]));
  for(const resource of counts.keys())resource.addEventListener('dispose',()=>counts.set(resource,counts.get(resource)+1));
  const at=planet.material.uniforms.uT.value;
  assert.equal(setVeyraGlobePresentation(false),true);assert.equal(setVeyraGlobePresentation(false),false);
  assert.equal(localGlobeMeshes().length,0);assert.ok([...counts.values()].every(n=>n===1));
  updateSpace(.25,eye,{capitals:ownedOnly,belt:false});assert.equal(localGlobeMeshes().length,0,'walking update does not allocate globe');
  assert.equal(setVeyraGlobePresentation(true),true);const again=localGlobeMeshes();assert.equal(again.length,2);
  assert.equal(again[0].material.uniforms.uT.value,at+.25,'orbit clock continued while presentation absent');
  for(const [i,m] of again.entries()){
    assert.notEqual(m.geometry,firstGlobes[i].geometry);assert.notEqual(m.material,firstGlobes[i].material);
    assert.deepEqual(m.geometry.parameters,firstGlobes[i].geometry.parameters);
    assert.equal(m.material.fragmentShader,firstGlobes[i].material.fragmentShader);assert.equal(m.material.vertexShader,firstGlobes[i].material.vertexShader);
    assert.equal(m.material.uniforms.uSun,firstGlobes[i].material.uniforms.uSun,'live sun uniform identity preserved');
  }
  for(let i=0;i<2;i++){
    const pair=localGlobeMeshes(),disposals=new Map(pair.flatMap(m=>[m.geometry,m.material]).map(resource=>[resource,0]));for(const resource of disposals.keys())resource.addEventListener('dispose',()=>disposals.set(resource,disposals.get(resource)+1));
    assert.equal(setVeyraGlobePresentation(false),true);assert.equal(setVeyraGlobePresentation(false),false);assert.ok([...disposals.values()].every(n=>n===1));assert.equal(localGlobeMeshes().length,0);assert.equal(setVeyraGlobePresentation(true),true);
  }
  setVeyraGlobePresentation(false);assert.equal(localGlobeMeshes().length,0);assert.ok([...counts.values()].every(n=>n===1));
 }finally{fleetDetail.update=original;}
}
for(const orbit of allOrbits())if(orbit.zone!=='space')orbit.init?.({});
const facility=createCapitalFacility({caps,definitions:CAPS});
const initialCount=G.places.filter(p=>p.id!==CAPITAL_BERTH).length;
for (const hull of ['sentinel','sovereign-carrier']) {
G.flags={capitalFleet:{owned:{[hull]:{owned:true}},active:hull}};G.zone='space';
assert.ok(facility.sync('space'),'existing Veyra infrastructure leaves reserved approach clear for '+hull);
for(const zone of [...CAPITAL_ZONES.slice(1),'space']){
  const from=G.zone;const target=chartedPlanetsFrom(from).find(p=>p.orbit===zone);
  assert.ok(orbitJump(from,target),'actual universe route '+from+' → '+zone);
  assert.ok(facility.relocate(zone),'reserved berth clear in actual '+zone);
  G.zone=zone;
  assert.equal(capitalLocation(G),zone);const {cap,pl}=facility.berth;
  assert.equal(cap.group.parent,zoneRoot(zone));assert.equal(findOrbitalCapital(CAPITAL_BERTH,zone).asset,cap);
  assert.equal(G.places.filter(p=>p.id===CAPITAL_BERTH).length,1);assert.equal(G.places.filter(p=>p.id!==CAPITAL_BERTH).length,initialCount);
  assert.equal(G.handles.length,hull==='sentinel'?5:11);assert.ok(G.handles.some(h=>h.label==="Open the ship's office"));assert.equal(dockDecision(pl,G).ok,true);
  const p=pl.pads[0];assert.equal(groundAt(p.x,p.y+2,p.z),p.y);
  const reserve=Math.max(1800,cap.r+300,hull==='sovereign-carrier'?3060:1800);
  for(const planet of destinationsFrom(zone))assert.ok(cap.pos.distanceTo(planet.center)>planet.entryRadius+reserve,hull+' world approach '+zone);
  for(const c of Object.values(orbitFor(zone).capitals()))if(c!==cap)assert.ok(cap.pos.distanceTo(c.pos)>(c.r||500)+reserve,hull+' orbital reserve '+zone+' '+c.name);
  if(zone!=='space')assert.equal(facility.chart(zone).id,CAPITAL_BERTH);
  if(zone!=='space'){
    // Real private berth from the production orbit. Move its orbital group
    // 6km from immutable local boxes. Old c.pos-only culling would hide it.
    const r=zone==='kharuun-orbit'?4200:zone==='habes-orbit'?4600:4400,base=cap.pos.clone();
    deck.pose(base.x+6000,base.y+100,base.z,0);
    const eye=deck.at.clone();assert.ok(eye.distanceToSquared(cap.pos)>r*r,zone+' reproduces old stale anchor denial');
    G.mode='fly';assert.ok(orbitalCapitalVisible(cap,eye,r),zone+' approaches moving hull');
    assert.equal(orbitalCapitalVisible(cap,base,r),false,zone+' far moved hull can still cull in free flight');
    G.mode='foot';assert.ok(orbitalCapitalVisible(cap,eye.clone().add(V3(0,10000,0)),r),zone+' occupied hull must render even in tactical');
    const staticCap={pos:base};assert.equal(orbitalCapitalVisible(staticCap,eye,r),false,zone+' original static culling unchanged');
    assert.ok(orbitalCapitalVisible(staticCap,base,r));
    assert.ok(cap.pos.equals(base),'local origin/collision unchanged');deck.pose(base.x,base.y,base.z,0);
  }
  if(zone!=='space')assert.ok(G.places.some(q=>capitalYard(q)&&q.zone===zone),'actual public yard exists in '+zone);
  // The same presentation hook works in every opt-in orbit while leaving
  // loaded facilities, their handles and owned berth/collision identities intact.
  if(zone!=='space'&&hull==='sentinel'){
    const o=orbitFor(zone),root=zoneRoot(zone),localGlobe=()=>root.children.find(m=>m.name==='local-planet-globe'),previousQuality=G.quality;
    assert.equal(typeof o.setGlobePresentation,'function',zone+' generic globe callback');
    G.quality=0;o.setGlobePresentation(false);o.load();assert.equal(localGlobe(),undefined,zone+' private first entry does not acquire real globe');
    const objects=[...root.children],places=[...G.places],handles=[...G.handles];o.load();assert.deepEqual(root.children,objects,zone+' no duplicate facility load with globe absent');assert.deepEqual(G.places,places);assert.deepEqual(G.handles,handles);
    G.quality=1;o.updateGlobeQuality?.();assert.equal(localGlobe(),undefined);o.setGlobePresentation(true);const first=localGlobe();assert.ok(first,zone+' restores original globe factory');
    const assets=new Set();first.traverse(m=>{if(m.geometry)assets.add(m.geometry);if(m.material){assets.add(m.material);if(m.material.uniforms?.uMap?.value)assets.add(m.material.uniforms.uMap.value);}});
    const disposed=new Map([...assets].map(a=>[a,0]));for(const a of assets)a.addEventListener('dispose',()=>disposed.set(a,disposed.get(a)+1));
    o.setGlobePresentation(false);o.setGlobePresentation(false);assert.equal(localGlobe(),undefined);assert.ok([...disposed.values()].every(n=>n===1),zone+' actual globe resources released once');
    assert.deepEqual(root.children,objects);assert.deepEqual(G.places,places);assert.deepEqual(G.handles,handles);assert.equal(findOrbitalCapital(CAPITAL_BERTH,zone).asset,cap);assert.equal(groundAt(p.x,p.y+2,p.z),p.y);
    o.setGlobePresentation(true);assert.ok(localGlobe()&&localGlobe()!==first,zone+' reacquires a fresh exact local globe');assert.equal(G.places.filter(q=>q.id===CAPITAL_BERTH).length,1);
    o.setGlobePresentation(false);o.unload();assert.equal(localGlobe(),undefined);assert.ok([...disposed.values()].every(n=>n===1));
    o.load();assert.ok(localGlobe(),zone+' subsequent public entry defaults to live globe');o.unload();assert.equal(localGlobe(),undefined);assert.equal(findOrbitalCapital(CAPITAL_BERTH,zone).asset,cap);G.quality=previousQuality;
  }
  // Chandra native civic dressing must not assume a dynamic owned hull has
  // authored facility fixtures. Exercise actual load/unload with the hull mounted.
  if(['chandra-orbit','habes-orbit'].includes(zone)){
    const orbit=orbitFor(zone);orbit.load();
    // New native Habes ceremonial fleet, mist and other dressing are loaded;
    // the private aft approach must remain unobstructed by native geometry.
    for(let d=4;d<=180;d+=4)assert.ok(!solid(pl.mouth.x,pl.mouth.y,pl.mouth.z+d,3,3).some(b=>!b.foot),'clear native approach '+zone);
    assert.equal(groundAt(p.x,p.y+2,p.z),p.y);
    orbit.unload();assert.equal(findOrbitalCapital(CAPITAL_BERTH,zone).asset,cap);
  }
}
facility.clear();assert.equal(G.handles.length,0);assert.equal(G.places.length,initialCount);
for(const orbit of allOrbits())assert.equal(orbit.capitals()?.[CAPITAL_BERTH],undefined);
}
console.log('PASS actual five-world Sentinel and Sovereign berth reserve clearance, production public docks, chart, collision, recovery location and one controlled mount.');
