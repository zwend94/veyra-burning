// The exterior kit on capital hulls and Zenith: every fitting stands on its
// hull, leaves docking, flight and combat targets clear, stays in budget and
// releases what it takes. Real GLBs, real procedural hulls; no rendering.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{};
const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=noop;
const {THREE,V3,Kit,G}=await import('../js/core.js');
const {buildCapital}=await import('../js/capitals.js');
const {buildZenith,zenithFlightPath,ZENITH_POS}=await import('../js/zenith.js');const {buildZenithExterior}=await import('../js/zenith-exterior.js');
const {HULLS,PAINT,hullFor}=await import('../js/fleet-detail-data.js');
const {createFleetDetail,mergeDetail,rowMatrix,detailRange}=await import('../js/fleet-detail.js');
const {createAssetLibrary,memoryBudget}=await import('../js/asset-library.js');
const root=new URL('../',import.meta.url);
const fetcher=async url=>{const b=await readFile(url);return {ok:true,headers:{get:()=>null},json:async()=>JSON.parse(b),text:async()=>b.toString(),
  arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};};
const library=createAssetLibrary({fetcher,root,budget:memoryBudget()});
const manifest=await library.listing();
const kit=new Map();
for(const id of new Set(Object.values(HULLS).flatMap(h=>h.rows.map(r=>r[0])))){
  const entry=manifest.find(a=>a.id===id);assert.ok(entry,'registered '+id);
  assert.ok(entry.triangles<=800&&entry.draws<=2&&entry.bytes<=16*1024,id+' stays a light kit piece');
  kit.set(id,(await library.get(id)));
}
const scenes=new Map([...kit].map(([id,l])=>[id,l.scene]));
const bounds=id=>new THREE.Box3(new THREE.Vector3(...manifest.find(a=>a.id===id).boundsM[0]),new THREE.Vector3(...manifest.find(a=>a.id===id).boundsM[1]));
const normal={'+x':[1,0,0],'-x':[-1,0,0],'+y':[0,1,0],'-y':[0,-1,0],'+z':[0,0,1],'-z':[0,0,-1]};
// Inspect the exact authored mesh in Kit.build immediately before the
// production Ship.group packing step (the existing global tint jitter means
// independent builds intentionally differ). Compare complete expanded bytes,
// triangle order, original triangle totals, collision radius and storage.
const originalBuild=Kit.prototype.build;
function complete(g) {
 const hash=createHash('sha256'),ix=g.index?.array,count=ix?.length||g.attributes.position.count;
 let bytes=g.index?.array.byteLength||0;
 for(const [name,a] of Object.entries(g.attributes)){hash.update(name);const N=a.itemSize;bytes+=a.array.byteLength;
  if(!ix){hash.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));continue;}
  const expanded=new a.array.constructor(count*N);
  for(let i=0;i<count;i++)expanded.set(a.array.subarray(ix[i]*N,(ix[i]+1)*N),i*N);
  hash.update(Buffer.from(expanded.buffer));
 }
 return {hash:hash.digest('hex'),bytes,tri:count/3};
}
const authored={dreadnought:[86376,812.5006523074701],frigate:[15380,190.87430418995638],carrier:[86936,377.9695849017573],station:[81500,285.5770103895487],relay:[7496,36.675400542610234],wreck:[29888,248.81128361547297],tender:[33700,199.87496091306684],lighter:[29468,125.6950675245453],ownedSentinel:[30652,138.37449186898573],ownedWayfarer:[32812,140.5801770800574],ownedBastion:[33172,132.8993980422786]};
let sourceBytes=0,packedBytes=0;
// The three player-owned corvettes now have authored quality variants. Keep
// the original exact triangle baseline for Low and independently assert exact
// shipped counts for Medium/High; all other original types are unchanged.
const ownedQualityTriangles={ownedSentinel:[30652,30844,31108],ownedWayfarer:[32812,33028,33220],ownedBastion:[33172,33460,33676]};
function verifiedCapital(type, quality=G.quality) {
 const before=new WeakMap();let b;
 Kit.prototype.build=function(...args){const g=originalBuild.apply(this,args);g.traverse(m=>{if(m.geometry)before.set(m.geometry,complete(m.geometry));});return g;};
 const priorQuality=G.quality;
 try{G.quality=quality;b=buildCapital(type);}finally{G.quality=priorQuality;Kit.prototype.build=originalBuild;}
 let src=0,packed=0,tris=0;
 for(const group of [b.fore,b.aft,b.spin])group?.traverse(m=>{const g=m.geometry;if(!g)return;const original=before.get(g),actual=complete(g);assert.ok(original,type+' actual source captured');assert.equal(actual.hash,original.hash,type+' complete vertex bytes and order invariant');assert.equal(actual.tri,original.tri);src+=original.bytes;packed+=actual.bytes;tris+=actual.tri;});
 const expected=ownedQualityTriangles[type]?.[quality]??authored[type][0];
 assert.equal(tris,expected,type+' exact authored triangle total at quality '+quality);assert.equal(b.r,authored[type][1],type+' original collision radius');if(['dreadnought','carrier','wreck'].includes(type))assert.ok(packed<src,type+' actual compact storage');else assert.equal(packed,src,type+' repeated class keeps exact array-sharing format');sourceBytes+=src;packedBytes+=packed;return b;
}
const models={dreadnought:verifiedCapital('dreadnought'),frigate:verifiedCapital('frigate'),carrier:verifiedCapital('carrier'),
  corvette:verifiedCapital('ownedSentinel'),zenith:buildZenith()};
assert.deepEqual(Object.keys(models).sort(),Object.keys(HULLS).sort());
for(const type of ['station','relay','wreck','tender','lighter'])verifiedCapital(type);
for(const type of Object.keys(ownedQualityTriangles))for(const quality of [0,1,2])if(type!=='ownedSentinel'||quality!==G.quality)verifiedCapital(type,quality);
console.log('all original capital hulls exact immutable compact buffers',JSON.stringify({sourceBytes,packedBytes,saved:sourceBytes-packedBytes}));


for(const [type,hull] of Object.entries(HULLS)){
  const m=models[type],body=new THREE.Group();body.add(m.fore,m.aft);if(type==='zenith')body.add(buildZenithExterior().group);body.updateMatrixWorld(true);
  body.traverse(o=>{if(o.material)o.material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});});
  assert.ok(PAINT[hull.paint]);
  const placed=hull.rows.map(row=>({row,box:bounds(row[0]).applyMatrix4(rowMatrix(row))}));
  for(const {row,box} of placed){
    const [piece,x,y,z,face]=row;
    // Stands on the hull: median of nine rays over its foot lands near it.
    if(piece!=='fleet-drive-cowl'){
      const n=V3(...normal[face]),a=face[1]==='x'?V3(0,0,1):V3(1,0,0),b=face[1]==='y'?V3(0,0,1):V3(0,1,0),hits=[];
      for(const i of [-3,0,3])for(const j of [-3,0,3]){
        const o=V3(x,y,z).addScaledVector(a,i).addScaledVector(b,j).addScaledVector(n,40);
        const hit=new THREE.Raycaster(o,n.clone().negate(),0,90).intersectObject(body,true)[0];
        if(hit)hits.push(40-hit.distance);
      }
      hits.sort((p,q)=>p-q);
      assert.ok(hits.length>=3&&Math.abs(hits[hits.length>>1])<=4.5,`${type} ${piece} at ${x},${y},${z} floats or is buried (${hits[hits.length>>1]})`);
    }
    // Clear of every destructible subsystem, so it can still be seen and shot.
    for(const s of m.subs||[])assert.ok(box.distanceToPoint(V3(...s.p))>Math.min(s.r*.6,12),`${type} ${piece} at ${x},${y},${z} covers ${s.name}`);
    // Clear of the bay mouth approach and the landing pads.
    if(m.dock){
      const [mx,my,mz]=m.dock.mouth;
      const lane=new THREE.Box3(V3(mx-45,my-13,mz-2),V3(mx+45,my+13,mz+320));
      assert.ok(!lane.intersectsBox(box),`${type} ${piece} at ${x},${y},${z} blocks the docking lane`);
      for(const [px,py,pz] of m.dock.pads)assert.ok(!box.intersectsSphere(new THREE.Sphere(V3(px,py+4,pz),8)),`${type} ${piece} on a pad`);
    }
  }
  const merged=mergeDetail(hull,scenes);
  let tris=0,meshes=0;
  for(const part of ['fore','aft'])for(const g of Object.values(merged[part])){
    meshes++;tris+=g.attributes.position.count/3;
    assert.ok(g.attributes.position.array.every(Number.isFinite)&&g.attributes.color.array.every(Number.isFinite));
    assert.equal(g.attributes.position.count,g.attributes.color.count);g.dispose();
  }
  assert.ok(meshes>=2&&meshes<=4&&tris>2000&&tris<=20000,type+' '+JSON.stringify({meshes,tris}));
  console.log(`ok    ${type}: ${hull.rows.length} fittings seated, ${tris} triangles in ${meshes} meshes`);
}

// Zenith's autopilot curve stays clear of the new roofline.
{
  const m=models.zenith,pl={mouth:V3(...ZENITH_POS).add(V3(...m.dock.mouth)),pads:m.dock.pads.map(p=>V3(...ZENITH_POS).add(V3(...p)))};
  const boxes=HULLS.zenith.rows.map(row=>bounds(row[0]).applyMatrix4(rowMatrix(row)).translate(V3(...ZENITH_POS)).expandByScalar(4));
  for(const depart of [true,false]){
    const v={pos:depart?pl.pads[0].clone().add(V3(0,2,0)):V3(ZENITH_POS[0]+30,ZENITH_POS[1]+13,ZENITH_POS[2]+418),D:{rest:2}};
    const curve=new THREE.CatmullRomCurve3(zenithFlightPath(v,pl,depart),false,'centripetal');
    for(let i=0;i<=500;i++){const p=curve.getPoint(i/500);for(const b of boxes)assert.ok(!b.containsPoint(p),'flight path meets a fitting');}
  }
  console.log('ok    Zenith approach and departure paths clear the fittings');
}

// Lifecycle: built only in range, leases returned, disposed beyond it.
{
  const cap=(id,type,x)=>{const c={id,type,pos:V3(x,0,0),r:368,fore:new THREE.Group(),aft:new THREE.Group()};return c;};
  const caps={vigil:cap('vigil','frigate',0),sorrow:cap('sorrow','wreck',0)};
  let taken=0,returned=0;
  const acquire=async id=>{const l=await library.get(id);taken++;return {...l,release(){returned++;l.release();}};};
  const detail=createFleetDetail({acquire}),near=V3(400,0,0),far=V3(detailRange(caps.vigil)*1.4,0,0),edge=V3(detailRange(caps.vigil)*1.2,0,0);
  detail.update(caps,far);assert.equal(taken,0,'nothing loads out of range');
  detail.update(caps,near);detail.update(caps,near);await detail.ready;
  const meshes=detail.meshes(caps.vigil);
  assert.ok(meshes.every(m=>!m.castShadow&&m.userData.noShadow));
  assert.ok(meshes.length>=2&&taken===returned&&taken===new Set(HULLS.frigate.rows.map(r=>r[0])).size);
  assert.equal(detail.meshes(caps.sorrow).length,0);assert.equal(caps.vigil.fore.children.length+caps.vigil.aft.children.length,meshes.length);
  let disposed=0;for(const m of meshes)m.geometry.addEventListener('dispose',()=>disposed++);
  detail.update(caps,edge);assert.equal(detail.meshes(caps.vigil).length,meshes.length,'kept inside the hysteresis band');
  detail.update(caps,far);assert.equal(disposed,meshes.length);assert.equal(caps.vigil.fore.children.length+caps.vigil.aft.children.length,0);
  detail.update(caps,near);await detail.ready;const removed=detail.meshes(caps.vigil);let dropNum=0;
  for(const m of removed)m.geometry.addEventListener('dispose',()=>dropNum++);
  detail.drop(caps.vigil);detail.drop(caps.vigil);assert.equal(dropNum,removed.length);assert.equal(detail.meshes(caps.vigil).length,0);
  // Left before the models arrived, or the hull was removed: nothing is attached.
  detail.update(caps,near);const pending=detail.ready;detail.clear();await pending;
  assert.equal(caps.vigil.fore.children.length+caps.vigil.aft.children.length,0);assert.equal(taken,returned);
  detail.update(caps,near);await detail.ready;detail.update({},near);assert.equal(caps.vigil.fore.children.length+caps.vigil.aft.children.length,0);
  // A model that fails to load leaves the rest.
  const partial=createFleetDetail({acquire:id=>id==='fleet-radiator'?Promise.reject(new Error('offline')):acquire(id)});
  partial.update(caps,near);await partial.ready;assert.ok(partial.meshes(caps.vigil).length>=2);partial.clear();assert.equal(taken,returned);
  // Private deck suspension retains the selected hull's fittings at the same
  // camera position, retires only external detail and cancels late leases.
  const owned={...cap('owned-capital-berth','corvette',0),ownedHull:'sentinel',length:210},full={...caps,owned};
  detail.update(full,near);await detail.ready;
  const ownerMeshes=detail.meshes(owned),external=detail.meshes(caps.vigil);assert.ok(ownerMeshes.length&&external.length);
  let externalRetired=0,ownerRetired=0;for(const m of external)m.geometry.addEventListener('dispose',()=>externalRetired++);for(const m of ownerMeshes)m.geometry.addEventListener('dispose',()=>ownerRetired++);
  const priorAcquired=taken;for(let i=0;i<20;i++)detail.update({owned},near);
  assert.deepEqual(detail.meshes(owned),ownerMeshes);assert.equal(externalRetired,external.length);assert.equal(ownerRetired,0);assert.equal(detail.meshes(caps.vigil).length,0);assert.equal(taken,priorAcquired);
  detail.update(full,near);const reenter=detail.ready;detail.update({owned},near);await reenter;assert.equal(detail.meshes(caps.vigil).length,0);assert.equal(taken,returned,'late outside acquisition released on return to deck');
  detail.update(full,near);await detail.ready;assert.ok(detail.meshes(caps.vigil).length);assert.deepEqual(detail.meshes(owned),ownerMeshes);detail.clear();assert.equal(ownerRetired,ownerMeshes.length);assert.equal(taken,returned);
  console.log('ok    fittings load near, survive hysteresis, dispose far, tolerate a failed model and return every lease');
}
// Only Zenith's real civic crown switches authored quality. Same merged
// material batches, original hull and row bounds; cancellation/failed detail
// must neither remove its old fitting nor retain a late temporary lease.
{
 const cap=(id,type)=>({id,type,pos:V3(0,0,0),r:368,fore:new THREE.Group(),aft:new THREE.Group()});
 const zenith=cap('zenith','station'),shared=cap('meridian','dreadnought');
 const caps={zenith,shared},near=V3(300,0,0),edge=V3(690,0,0),beyond=V3(800,0,0),far=V3(2800,0,0);
 let q=0,taken=0,returned=0,blocked=null,hold=null;const calls=[];
 const acquire=async id=>{calls.push(id);if(id===blocked)throw new Error('offline quality fixture');if(id===hold?.id){hold.started();await hold.promise;}const l=await library.get(id);taken++;return {...l,release(){returned++;l.release();}};};
 const detail=createFleetDetail({acquire,manifest:library.listing,quality:()=>q});
 const count=cap=>detail.meshes(cap).reduce((n,m)=>n+m.geometry.attributes.position.count/3,0);
 const markers=()=>new Set(detail.meshes(zenith).map(m=>m.userData.fleetQualityVariant));
 const direct=d=>detail.update(caps,d);
 direct(near);await detail.ready;const baseline=count(zenith),other=count(shared),base=detail.meshes(zenith),ordinary=detail.meshes(shared);
 assert.equal(base.length,2);assert.equal(baseline,2946);assert.deepEqual([...markers()],['zenith-crown-spire']);assert.equal(other,13540);assert.equal(taken,returned);
 const retired=[];for(const m of base)m.geometry.addEventListener('dispose',()=>retired.push(m.geometry.id));
 q=1;direct(near);assert.deepEqual(detail.meshes(zenith),base,'old crown stays until validated complete mesh replacement');await detail.ready;
 const medium=detail.meshes(zenith);assert.equal(count(zenith),baseline+948-272);assert.equal(medium.length,2);assert.deepEqual([...markers()],['zenith-crown-spire-medium']);assert.equal(retired.length,2);assert.equal(taken,returned);
 const mediumRetired=[];for(const m of medium)m.geometry.addEventListener('dispose',()=>mediumRetired.push(m.geometry.id));
 q=2;blocked='zenith-crown-spire-high';direct(near);await detail.ready;assert.deepEqual(detail.meshes(zenith),medium,'failed detail retains existing valid visual');assert.equal(mediumRetired.length,0);assert.equal(taken,returned);
 q=1;direct(near);await detail.ready;blocked=null;q=2;direct(near);await detail.ready;
 const high=detail.meshes(zenith);assert.equal(count(zenith),baseline+3476-272);assert.equal(high.length,2);assert.deepEqual([...markers()],['zenith-crown-spire-high']);assert.equal(mediumRetired.length,2);assert.ok(count(zenith)<20000);assert.equal(taken,returned);
 assert.deepEqual(detail.meshes(shared),ordinary,'other hull using canonical crown remains untouched');assert.equal(count(shared),other);assert.ok(ordinary.every(m=>!m.userData.fleetQualityVariant));
 direct(edge);await detail.ready;assert.deepEqual(detail.meshes(zenith),high,'18% quality exit hysteresis');
 direct(beyond);await detail.ready;assert.equal(count(zenith),baseline,'distance downgrade original');
 q=0;direct(near);await detail.ready;assert.equal(count(zenith),baseline);assert.deepEqual([...markers()],['zenith-crown-spire']);
 let resume,started;const acquired=new Promise(r=>started=r);hold={id:'zenith-crown-spire-high',promise:new Promise(r=>resume=r),started};q=2;direct(near);const pending=detail.ready;
 // Wait for the real deferred acquisition, not a timing guess.
 await acquired;q=0;direct(near);await detail.ready;resume();await pending;hold=null;
 assert.deepEqual([...markers()],['zenith-crown-spire']);assert.equal(count(zenith),baseline);assert.equal(taken,returned,'late canceled detail leases returned');
 const final=detail.meshes(zenith);let dropped=0;for(const m of final)m.geometry.addEventListener('dispose',()=>dropped++);direct(far);assert.equal(dropped,2);assert.equal(detail.meshes(zenith).length,0);assert.equal(zenith.fore.children.length+zenith.aft.children.length,0);assert.equal(taken,returned);
 const offline=createFleetDetail({acquire,manifest:library.listing,quality:()=>2});blocked='zenith-crown-spire-high';offline.update({zenith},near);await offline.ready;assert.deepEqual([...new Set(offline.meshes(zenith).map(m=>m.userData.fleetQualityVariant))],['zenith-crown-spire']);offline.clear();assert.equal(taken,returned);
 console.log('ok    Zenith authored crown tiers',JSON.stringify({low:baseline,medium:baseline+948-272,high:baseline+3476-272,draws:2,leases:taken}));
}
// The production GPU sweeper can remember a recently drawn geometry after
// its owner removes it. Retire removes that stale reference; future sweeps
// still evict ordinary visibility-managed resources normally.
{
 const {sweepGpu,retireGpuResource}=await import('../js/gpu.js');
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.1,1000);
 cam.position.set(0,0,5);cam.lookAt(0,0,0);cam.updateMatrixWorld();
 const retained=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial()),ordinary=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial());
 scene.add(retained,ordinary);scene.updateMatrixWorld();let retired=0,evicted=0;
 retained.geometry.addEventListener('dispose',()=>retired++);ordinary.geometry.addEventListener('dispose',()=>evicted++);
 sweepGpu(scene,cam,1);retained.removeFromParent();retireGpuResource(retained.geometry);ordinary.removeFromParent();
 sweepGpu(scene,cam,1);sweepGpu(scene,cam,1);sweepGpu(scene,cam,1);
 assert.equal(retired,1,'permanent owned geometry disposed exactly once even after sweeps');
 assert.equal(evicted,1,'normal unneeded geometry still evicted by GPU sweep');
 retained.material.dispose();ordinary.material.dispose();
 console.log('ok    permanent geometry retirement forgets sweep ownership without disabling visibility evictions');
}
assert.equal(hullFor({id:'zenith',type:'station'}),HULLS.zenith);assert.equal(hullFor({id:'cinder',type:'station'}),null);
assert.equal(hullFor({type:'corvette',length:models.corvette.length}),HULLS.corvette);assert.equal(hullFor({type:'corvette',length:245}),null);
for(const l of kit.values())l.release();
assert.deepEqual([library.usage().bytes,library.usage().triangles],[0,0]);
console.log('ok    fleet detail');
