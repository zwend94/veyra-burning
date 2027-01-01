// Exact native external-hull presentation contract: no world teardown, no
// collision/provider/anchor replacement, deterministic static mesh remount.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { imp } from './node-dom.mjs';
const { G, THREE, V3, mats } = await imp('core.js');
const { solid } = await imp('world.js');
const { createOrbitFacilities } = await imp('orbit-stream.js');
const { createOrbitVisualResidency, setOrbitVisualSuspended } = await imp('orbit-visual-residency.js');

const zone='fixture-static-visual-orbit', other='fixture-other-visual-orbit';
const root=new THREE.Group();
Object.assign(G,{zone,places:G.places||[]});
const facility=createOrbitFacilities({zone,root});
let dressCalls=0, finishCalls=0;
const {cap,place}=facility.define({id:'visual-fixture-station',name:'Fixture Station',type:'station',pos:V3(500,200,-800),radius:340,lampColor:0x40c8d0,data:{blurb:'Fixture'},
 dress({group}){dressCalls++;group.add(new THREE.Mesh(new THREE.BoxGeometry(3,4,5),mats.hull));},
 finish(){finishCalls++;}});
const identities={group:cap.group,fore:cap.fore,aft:cap.aft,spin:cap.spin,boxes:cap.boxes,dock:cap.dock,pos:cap.pos,place:place,subsystems:cap.subs};
const collision=JSON.stringify(cap.boxes), dock=JSON.stringify(cap.dock), point=cap.boxes.find(b=>!b.foot);
const probe=()=>solid((point.x0+point.x1)/2,(point.y0+point.y1)/2,(point.z0+point.z1)/2,.2,.2);
const before=probe();assert.ok(before.length>0);
const persistent=new THREE.Group();cap.fore.add(persistent);
const fixed=()=>{
 for(const k of ['group','fore','aft','spin','boxes','dock','pos'])assert.equal(cap[k],identities[k],k+' permanent');
 assert.equal(cap.subs,identities.subsystems);assert.ok(G.places.includes(place));assert.equal(place.cap,cap);
 assert.equal(JSON.stringify(cap.boxes),collision);assert.equal(JSON.stringify(cap.dock),dock);
 assert.deepEqual(probe(),before);assert.equal(persistent.parent,cap.fore);
};
const meshes=()=>{const rows=[];cap.group.traverse(o=>{if(o.isMesh)rows.push(o);});return rows;};
function stamp(){
 const hash=createHash('sha256');const rows=meshes();
 for(const o of rows){hash.update(JSON.stringify([o.position.toArray(),o.rotation.toArray(),o.scale.toArray(),o.material.color?.getHex(),o.material.opacity]));
  for(const key of ['position','color','normal']){const a=o.geometry.attributes[key]?.array;if(a)hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}
 }return {count:rows.length,hash:hash.digest('hex')};
}
let held=0, acquired=0, released=0;
const otherOwner=createOrbitVisualResidency({zone:other,name:'other',mount(scope){acquired++;held++;scope.own(()=>{held--;released++;});}});
otherOwner.load();assert.equal(held,1);
setOrbitVisualSuspended(zone,true);facility.load();facility.load();
assert.ok(facility.requested&&!facility.mounted);assert.equal(meshes().length,0);assert.equal(dressCalls,1);assert.equal(finishCalls,0);
fixed();
setOrbitVisualSuspended(zone,false);assert.ok(facility.mounted);assert.equal(dressCalls,2);assert.equal(finishCalls,1);
const expected=stamp();assert.ok(expected.count>0);
let disposals=0;
cap.alive=false;cap.dying=12;cap.fore.position.set(0,3,4);cap.aft.rotation.x=.2;cap.group.visible=false;
for(let i=0;i<4;i++){
  const rows=meshes();for(const o of rows)o.geometry.addEventListener('dispose',()=>disposals++);
  setOrbitVisualSuspended(zone,true);setOrbitVisualSuspended(zone,true);assert.equal(meshes().length,0);
  assert.ok(facility.requested&&!facility.mounted);fixed();assert.equal(held,1);
  assert.equal(cap.alive,false);assert.equal(cap.dying,12);assert.deepEqual(cap.fore.position.toArray(),[0,3,4]);assert.equal(cap.aft.rotation.x,.2);assert.equal(cap.group.visible,false);
  facility.load();assert.equal(meshes().length,0); // external update while private deck stays active
  setOrbitVisualSuspended(zone,false);assert.ok(facility.mounted);assert.deepEqual(stamp(),expected);fixed();
}
assert.equal(disposals,expected.count*4);assert.equal(dressCalls,6);assert.equal(finishCalls,5);
setOrbitVisualSuspended(zone,true);facility.unload();assert.ok(!facility.requested&&!facility.mounted);
setOrbitVisualSuspended(zone,false);assert.equal(meshes().length,0);assert.equal(dressCalls,6);
facility.load();assert.deepEqual(stamp(),expected);assert.ok(facility.mounted);facility.unload();fixed();assert.equal(meshes().length,0);
otherOwner.unload();assert.equal(held,0);assert.equal(acquired,released);

// Failure rollback: two requested owners must not restore a partial exterior.
let live=0, fail=true;
const x=createOrbitVisualResidency({zone,name:'x',mount(s){live++;s.own(()=>live--);}});
const y=createOrbitVisualResidency({zone,name:'y',mount(s){live++;s.own(()=>live--);if(fail)throw Error('fixture mount failed');}});
setOrbitVisualSuspended(zone,true);x.load();y.load();
assert.throws(()=>setOrbitVisualSuspended(zone,false),/fixture mount failed/);
assert.equal(live,0);assert.ok(x.requested&&y.requested&&x.suspended&&!x.mounted&&!y.mounted);
fail=false;setOrbitVisualSuspended(zone,false);assert.equal(live,2);x.unload();y.unload();assert.equal(live,0);
console.log('PASS scoped external hull pause/resume, 4 exact native mesh remounts, anchor/collision/dock identity, unload isolation, suspended late load, atomic failed restore',expected);
