import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Box3,Vector3,Quaternion,AnimationMixer,Raycaster,Group,DoubleSide} from '../js/vendor/three/build/three.module.min.js';
import {decodeHeroGLB,HERO_LIMITS,HERO_PATH} from '../js/hero-model.js';
import {createPerformance} from '../js/hero-performance.js';
import {decodeLibraryGLB,inspectLibraryGLB,createAssetLibrary,ASSET_LIMITS} from '../js/asset-library.js';
import {inspectGltfAsset} from '../js/asset-gltf-profile.js';
import {manifestFiles,readManifests,readShard} from '../tools/asset-manifests.mjs';
import {CATALOGUE_INDEX} from '../js/asset-library.js';
import {SETS,walkAssetRoom} from '../js/asset-showroom-sets.js';

const root=new URL('../',import.meta.url);
const raw=await readFile(new URL('assets/manifest.json',root),'utf8'),list=readManifests().assets;
assert.equal(new Set(list.map(a=>a.id)).size,list.length);
assert.equal(new Set(list.map(a=>a.path)).size,list.length);
assert.ok(list.some(a=>a.license==='CC0-1.0')&&list.some(a=>a.animations?.length));
const all=await readdir(new URL('assets/',root),{recursive:true,withFileTypes:true});
const payloads=all.filter(x=>x.isFile()&&x.name!=='CREDITS.md'&&x.name!==CATALOGUE_INDEX&&!manifestFiles().includes(x.name))
  .map(x=>'assets/'+x.parentPath.split('/assets/').at(-1)+'/'+x.name).sort();
assert.deepEqual(payloads,list.map(a=>a.path).sort(),'all assets budgeted and credited');
const bytes=new Map();
for(const a of list){
  const f=await readFile(new URL(a.path,root));bytes.set(a.path,f);
  assert.equal(f.length,a.bytes);
  assert.equal(createHash('sha256').update(f).digest('hex'),a.sha256);
  assert.ok(a.license&&a.creator&&a.attribution&&a.sourceUrl&&a.optimization&&a.use);
  if(a.format==='skinned-glb'){
    // The close-up character has its own strict loader and ceiling.
    const hero=decodeHeroGLB(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength));
    assert.equal(a.id,'valech-hero');assert.equal(a.path,HERO_PATH);
    assert.equal(hero.triangles,a.triangles);assert.equal(hero.draws,a.draws);assert.equal(Object.keys(hero.bones).length,a.bones);
    const skin=hero.meshes.find(m=>m.name==='hero-skin');
    assert.deepEqual(skin.material.color.toArray(),[.22,.57,1],'skin-only PBR blue tint');
    for(const m of hero.meshes.filter(m=>m!==skin))assert.deepEqual(m.material.color.toArray(),[1,1,1],'iris/crest/uniform material unchanged');

    assert.ok(a.bytes<=HERO_LIMITS.bytes&&hero.triangles<=HERO_LIMITS.triangles&&hero.draws<=HERO_LIMITS.draws);
    const box=new Box3();for(const m of hero.meshes){m.geometry.computeBoundingBox();box.union(m.geometry.boundingBox);
      const w=m.geometry.attributes.skinWeight;for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-5,'skin weights sum to one');}
    assert.ok(box.min.y>=-1e-4&&box.min.y<.01&&box.max.y>1.65&&box.max.y<1.82,'stands on the floor at his own height');
    // Articulated fingers, lids, eyes and jaw: rest is unrotated, and posing is repeatable.
    for(const n of ['jaw','eye.L','lid.R','finger13.L','finger53.R'])assert.ok(hero.bones[n],n);
    const act=createPerformance(hero),turned=()=>Object.values(hero.bones).map(b=>b.quaternion.toArray().map(v=>+v.toFixed(6)));
    act.update(0,{gesture:'rest'});act.update(3,{gesture:'offer',speaking:true});const first=turned();
    assert.ok(hero.bones['forearm.R'].quaternion.angleTo(new Quaternion())>.8,'offered hand comes forward');
    act.update(3,{gesture:'offer',speaking:true});assert.deepEqual(turned(),first);
    act.reset();act.update(0,{gesture:'rest',still:true});assert.ok(hero.bones['forearm.R'].quaternion.angleTo(new Quaternion())<1e-6);
    let freed=0;for(const m of hero.meshes)m.geometry.addEventListener('dispose',()=>freed++);
    hero.dispose();hero.dispose();assert.equal(freed,a.draws);
    const broken=Buffer.from(f);broken.writeUInt32LE(3,4);
    assert.throws(()=>decodeHeroGLB(broken.buffer.slice(broken.byteOffset,broken.byteOffset+broken.length)),/header/);
    continue;
  }
  if(a.format==='webp'){
    assert.equal(f.toString('ascii',8,12),'WEBP');assert.ok(a.bytes<=24*1024);
    assert.match((a.sourceArchiveSha256??a.sourceSha256),/^[0-9a-f]{64}$/);assert.ok(a.downloadUrl&&a.licenseUrl);
    continue;
  }
  if (a.profile==='gltf2') {
    const {metrics}=inspectGltfAsset(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength),a.category,a.qualityTier);
    for (const [key,value] of Object.entries(metrics)) assert.equal(value,a[key],a.id+' '+key);
    continue;
  }
  const model=decodeLibraryGLB(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength));
  assert.equal(model.triangles,a.triangles);assert.equal(model.draws,a.draws);
  assert.deepEqual(model.animations.map(x=>x.name),a.animations);
  const size=new Box3().setFromObject(model.scene).getSize(new Vector3()).toArray().map(x=>+x.toFixed(3));
  assert.deepEqual(size,a.dimensionsM);
  if(a.collision&&a.collision.type==='box')assert.deepEqual([a.collision.min,a.collision.max],a.boundsM);
  if(a.animations.includes('Consult')){
    const mixer=new AnimationMixer(model.scene),head=model.scene.getObjectByName('assetNode_2');
    mixer.clipAction(model.animations.find(c=>c.name==='Consult')).play();
    mixer.update(.61);assert.ok(head.quaternion.angleTo(head.quaternion.clone().identity())>.02);
    mixer.stopAllAction();mixer.uncacheRoot(model.scene);
  }
  if(a.animations.includes('Cycle')){
    // The door leaves part by the middle of the clip and meet again at its end.
    const mixer=new AnimationMixer(model.scene),leaf=model.scene.getObjectByName('assetNode_1'),shut=leaf.position.x;
    mixer.clipAction(model.animations.find(c=>c.name==='Cycle')).play();
    mixer.update(2.5);assert.ok(Math.abs(leaf.position.x-shut)>1);
    mixer.stopAllAction();mixer.uncacheRoot(model.scene);
  }
  model.dispose();model.dispose();
}
// Compact profile: no stored normals shades flat, and colour is normalised 16-bit.
const compact=bytes.get('assets/props/command-console.glb'),asBuffer=f=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength);
const flat=decodeLibraryGLB(asBuffer(compact));
flat.scene.traverse(o=>{if(!o.isMesh)return;
  assert.equal(o.geometry.attributes.normal,undefined);assert.equal(o.geometry.attributes.color.itemSize,4);assert.ok(o.geometry.attributes.color.normalized);
  if(o.material.isMeshStandardMaterial)assert.ok(o.material.flatShading);});
flat.dispose();
const example=bytes.get('assets/props/witness-terminal.glb');
function modify(mutate){
  const n=example.readUInt32LE(12),rec=JSON.parse(example.toString('utf8',20,20+n));mutate(rec);
  const j=Buffer.from(JSON.stringify(rec)),p=Buffer.alloc((4-j.length%4)%4,32),bin=example.subarray(20+n);
  const h=Buffer.from(example.subarray(0,20));h.writeUInt32LE(j.length+p.length,12);h.writeUInt32LE(20+j.length+p.length+bin.length,8);
  const x=Buffer.concat([h,j,p,bin]);return x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength);
}
assert.throws(()=>inspectLibraryGLB(modify(j=>{j.buffers[0].uri='https://example.invalid/tracking.bin';})),/external/);
assert.throws(()=>inspectLibraryGLB(modify(j=>{j.bufferViews[0].byteLength=999999;})),/buffer layout/);
assert.throws(()=>inspectLibraryGLB(modify(j=>{j.nodes[0].children=[0];})),/node tree/);
assert.throws(()=>inspectLibraryGLB(modify(j=>{j.accessors[0].normalized=true;})),/accessor/);
assert.throws(()=>inspectLibraryGLB(modify(j=>{j.materials=[0,1,2,3].map(()=>j.materials[0]);})),/materials/);
assert.throws(()=>inspectLibraryGLB(modify(j=>{j.images=[{uri:'//example.invalid/in.jpg'}];})),/unsupported/);
let requests=0,fail=false;
const fake=async url=>{
  const path=url.pathname.slice(1);requests++;
  if(path==='assets/manifest.json')return {ok:true,json:async()=>JSON.parse(raw)};
  if(path==='assets/'+CATALOGUE_INDEX)return new Response(await readFile(new URL(path,root)));
  const f=bytes.get(path);return {ok:!!f&&!fail,arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};
};
const lib=createAssetLibrary({fetcher:fake,root:new URL('https://fixture.invalid/')});
const [a,b]=await Promise.all([lib.get('witness-terminal'),lib.get('witness-terminal')]);
assert.equal(requests,2,'one manifest and one model fetch');
assert.notEqual(a.scene,b.scene);
let g,disposed=0;b.scene.traverse(o=>{if(!g&&o.isMesh)g=o.geometry;});g.addEventListener('dispose',()=>disposed++);
a.release();a.release();assert.equal(disposed,0);b.release();assert.equal(disposed,1);
fail=true;await assert.rejects(lib.get('witness-terminal'),/unavailable/);fail=false;
const c=await lib.get('witness-terminal');assert.equal(requests,4,'failed entry can be retried');c.release();
await assert.rejects(lib.get('https://example.invalid/'),/unknown/);
// Registry growth does not preload or retain GLBs. Use 80 unique synthetic
// registrations backed by one real validated GLB payload; every acquisition
// uses the actual loader/decode/release path, including entries past index 64.
const template=list.find(x=>x.id==='witness-terminal'),payload=bytes.get(template.path);
const extended=Array.from({length:80},(_,i)=>({...template,id:'capacity-'+i,path:'assets/props/capacity-'+i+'.glb'}));
let syntheticFetches=0;
const fixture=(records)=>createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async url=>{
  if(url.pathname==='/assets/manifest.json')return new Response(JSON.stringify({version:1,assets:records}),{headers:{'Content-Type':'application/json'}});
  syntheticFetches++;return new Response(payload);
}});
// The loader rejects same-size corrupt bytes (even without a service worker),
 // retries once bypassing caches, and never retains a failed reservation.
{
  const requested=[];let corrupt=true,retry=false;
  const loader=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async(url,opts)=>{
    if(url.pathname==='/assets/manifest.json')return new Response(JSON.stringify({version:1,assets:[template]}));
    requested.push([url.search,opts.cache]);const b=Buffer.from(payload);
    if(corrupt&&!(retry&&opts.cache==='reload'))b[b.length-1]^=1;
    return new Response(b);
  }});
  await assert.rejects(loader.get(template.id),/digest mismatch/);
  assert.equal(loader.usage().bytes,0);
  assert.deepEqual(requested,[[`?sha256=${template.sha256}`,undefined],[`?sha256=${template.sha256}`,'reload']]);
  retry=true;(await loader.get(template.id)).release();
  corrupt=false;(await loader.get(template.id)).release();
  assert.equal(loader.usage().bytes,0);
}
const large=fixture(extended);
assert.equal((await large.listing()).length,80);
assert.equal(syntheticFetches,0,'manifest listing is metadata only');
let releases=0;
for(const a of extended){
  const model=await large.get(a.id);let mesh;
  model.scene.traverse(o=>{if(!mesh&&o.isMesh)mesh=o;});assert.ok(mesh);
  mesh.geometry.addEventListener('dispose',()=>releases++);
  model.release();model.release();
}
assert.equal(syntheticFetches,80,'all 80 distinct registry entries decode, including beyond 64');
assert.equal(releases,80,'last lease releases each decoded model; repeated release is harmless');
const retained=await Promise.all(extended.slice(0,ASSET_LIMITS.resident).map(a=>large.get(a.id)));
await assert.rejects(large.get(extended[ASSET_LIMITS.resident].id),/resident asset limit/);
retained[0].release();
const after=await large.get(extended[ASSET_LIMITS.resident].id);after.release();
retained.slice(1).forEach(a=>a.release());
const clones=await Promise.all(Array.from({length:ASSET_LIMITS.leases},()=>large.get(extended[0].id)));
await assert.rejects(large.get(extended[0].id),/asset lease limit/);
clones.forEach(a=>a.release());
const recycled=await large.get(extended[79].id);recycled.release();
const oversized=Array.from({length:ASSET_LIMITS.registry+1},(_,i)=>({...template,id:'too-many-'+i}));
await assert.rejects(fixture(oversized).listing(),/manifest version or count/);
await assert.rejects(fixture([extended[0],extended[0]]).listing(),/manifest asset id/);
const overBytes=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async()=>new Response(' '.repeat(ASSET_LIMITS.manifestBytes+1))});
await assert.rejects(overBytes.listing(),/manifest byte limit/);
// Memory budget by bytes and triangles, a bounded number of loads in flight,
// and reservations handed back on release and on failure.
{
  const served={peak:0,now:0,fail:false};
  const make=budget=>createAssetLibrary({budget,root:new URL('https://fixture.invalid/'),fetcher:async url=>{
    if(url.pathname==='/assets/manifest.json')return new Response(JSON.stringify({version:1,assets:extended}));
    served.now++;served.peak=Math.max(served.peak,served.now);
    await new Promise(r=>setTimeout(r,2));served.now--;
    return served.fail?new Response('',{status:404}):new Response(payload);
  }});
  const roomy={bytes:64*1024*1024,triangles:1e6};
  const many=make(roomy),held=await Promise.all(extended.slice(0,20).map(a=>many.get(a.id)));
  assert.ok(served.peak===ASSET_LIMITS.concurrentLoads,'loads run a few at a time: '+served.peak);
  held.forEach(a=>a.release());
  assert.deepEqual(many.usage(),{bytes:0,triangles:0,loading:0,queued:0});
  for(const budget of [{...roomy,bytes:template.bytes*3},{...roomy,triangles:template.triangles*3}]){
    const tight=make(budget),three=await Promise.all(extended.slice(0,3).map(a=>tight.get(a.id)));
    await assert.rejects(tight.get(extended[3].id),/asset memory budget/);
    (await tight.get(extended[0].id)).release();
    three.shift().release();
    (await tight.get(extended[3].id)).release();three.forEach(a=>a.release());
    assert.equal(tight.usage().bytes,0);
  }
  const broken=make({...roomy,bytes:template.bytes});
  served.fail=true;await assert.rejects(broken.get(extended[0].id),/unavailable/);
  assert.equal(broken.usage().bytes,0,'a failed load gives its reservation back');
  served.fail=false;(await broken.get(extended[1].id)).release();
  const shipped=createAssetLibrary({fetcher:fake,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
  // This explicit all-model diagnostic registers each *declared* catalogue
  // separately, as the production loader does. Flattening all deferred rows
  // was accidentally valid at 252 rows; the three speeder families bring the
  // aggregate to 258. The actual six incoming lists remain independently bounded.
  const baseRows=JSON.parse(raw), deferred=baseRows.shards.flatMap(d=>readShard(d.file,d).assets);
  await assert.rejects(shipped.addShard(oversized),/manifest shard limit/);
  if(deferred.length>ASSET_LIMITS.registry)await assert.rejects(shipped.addShard(deferred),/manifest shard limit/);
  assert.equal((await shipped.listing()).length,baseRows.assets.length,'failed shard publishes no metadata');
  for(const descriptor of baseRows.shards)await shipped.addShard(readShard(descriptor.file,descriptor).assets);
  assert.deepEqual((await shipped.listing()).map(a=>a.id).sort(),list.map(a=>a.id).sort(),'actual shard IDs all registered once');
  await assert.rejects(shipped.addShard([deferred[0]]),/manifest asset id/);
  assert.equal((await shipped.listing()).length,list.length,'cross-shard duplicate publishes nothing');
  const models=list.filter(a=>a.format==='glb'&&!a.textureSize); // Basis transcoding is covered by the browser fixture.
  // The registry limit belongs to each list; a total over all lists may pass it.
  assert.ok(models.length>64&&manifestFiles().every(file=>readShard(file).assets.length<=ASSET_LIMITS.registry));
  // Shipped registry is larger than the concurrent resident cap. Actual
  // scene-sized windows exercise every real model under the unchanged mobile
  // memory budget, returning reservations before the next window.
  for(let i=0;i<models.length;i+=16){
    (await Promise.all(models.slice(i,i+16).map(a=>shipped.get(a.id)))).forEach(a=>a.release());
    assert.deepEqual(shipped.usage(),{bytes:0,triangles:0,loading:0,queued:0});
  }
}
console.log('ok   expanded asset registry: 80 actual loads, finite resident/lease/manifest bounds and disposal');

const budgets={};
for(const [id,s] of Object.entries(SETS)){
  const rows=s.assets.map(([name])=>{const a=list.find(x=>x.id===name);assert.ok(a);return a;});
  const data=[...new Set(rows)];
  const figures={bytes:data.reduce((n,a)=>n+a.bytes,0)+(s.texture?list.find(x=>x.id===s.texture).bytes:0),triangles:rows.reduce((n,a)=>n+a.triangles,0),draws:rows.reduce((n,a)=>n+a.draws,0)};
  assert.ok(figures.bytes<=350*1024&&figures.triangles<=10000&&figures.draws<=24);budgets[id]=figures;
  const [x,z]=s.camera;assert.deepEqual(walkAssetRoom(s,x,z,0,0),[x,z]);
}
// Each modular prop has a strict project profile and separately owned collision.
// Near-field variants answer to the tier budgets instead (js/asset-budget.js).
const modular=list.filter(a=>a.family?.endsWith('-modular')&&!a.variantOf);
assert.equal(modular.length,14);
for(const a of modular){
  assert.ok(a.bytes<=32*1024&&a.triangles<=1500&&a.draws<=3);
  assert.equal(a.boundsM[0][1],0);assert.equal(a.collision.type,'none');
}
assert.ok(modular.reduce((n,a)=>n+a.bytes,0)<=192*1024);
for(const scene of ['zenithRetail','zenithLeisure','metroAmenities']){
  const spec=SETS[scene], [x,z]=spec.camera;
  const [nx,nz]=walkAssetRoom(spec,x,z,0,-2);assert.ok(Math.abs(nx-x)<1e-7&&Math.abs(nz-z+2)<1e-7);
}
// The external intake camera originally sat on the Z wall (7.0) outside the
// .28m collision clearance, making every bounded movement step invalid.
const ext=SETS['external-samples'],[ex,ez,eyaw]=ext.camera;
assert.ok(ez<=ext.room[3]-.28,'external intake starts inside collision clearance');
const [wx,wz]=walkAssetRoom(ext,ex,ez,-Math.sin(eyaw)*.6,-Math.cos(eyaw)*.6);
assert.ok(ez-wz>.12&&wx<ex,'ordinary forward motion respects camera yaw and moves');
const hit=walkAssetRoom(ext,2.2,6.5,0,-30);
assert.ok(hit[1]>=1.25+.28&&hit[1]<=1.25+.40,'external solar exhibit blocks traversal');
const extWall=walkAssetRoom(ext,0,6.5,0,30);
assert.ok(extWall[1]<=ext.room[3]-.28,'outside wall cannot be tunneled through');
const gate=decodeLibraryGLB(asBuffer(bytes.get('assets/buildings/zenith-gallery-gate.glb')));
gate.scene.updateMatrixWorld(true);
const ray=(x)=>new Raycaster(new Vector3(x,1.65,2),new Vector3(0,0,-1),0,4).intersectObject(gate.scene,true).length;
assert.equal(ray(0),0,'gallery clear walking aperture');assert.ok(ray(3.46)>0,'gallery pier is real geometry');gate.dispose();
const pos=walkAssetRoom(SETS.bridge,0,2,0,-11);
assert.ok(pos[1]>.29&&pos[1]<.46,'bridge collision stops at center console');
const wall=walkAssetRoom(SETS.bridge,0,6,30,0);
assert.ok(wall[0]>9&&wall[0]<9.29,'outside wall cannot be tunneled through');
// The bridge models must leave the prologue's own camera shots clear, so
// gameplay can swap them in without moving a camera or an actor mark.
const film=await readFile(new URL('js/prologue-bridge.js',root),'utf8');
const CAM=Function('return '+film.match(/const CAM = (\{[\s\S]*?\n\});/)[1])();
const room=new Group();
for(const name of ['horizon-bridge','bridge-dressing']){
  const f=bytes.get(list.find(x=>x.id===name).path),m=decodeLibraryGLB(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength));
  m.scene.traverse(o=>{if(o.isMesh)o.material.side=DoubleSide;});room.add(m.scene);
}
room.updateMatrixWorld(true);
const valech=[-.82,1.62,-2.27],officer=[1.23,1.58,-2.57],returns=[[-.615,.945,-.8],[.045,.945,-.8]];
const sight={wide:[valech,officer],vale:[valech],two:[valech,officer],late:[valech,officer],last:[valech],desk:returns,dispatch:returns,reports:returns};
for(const [shot,targets] of Object.entries(sight))for(const target of targets)for(const t of [0,.25,.5,.75,1]){
  const from=new Vector3(...CAM[shot].from).lerp(new Vector3(...CAM[shot].to),t),to=new Vector3(...target),reach=from.distanceTo(to);
  const hit=new Raycaster(from,to.sub(from).normalize(),.05,reach-.03).intersectObject(room,true)[0];
  assert.ok(!hit,`${shot} shot blocked at ${hit?.point.toArray().map(v=>v.toFixed(2))}`);
}
process.stdout.write(JSON.stringify({assets:list.length,bytes:list.reduce((n,a)=>n+a.bytes,0),budgets,checks:'all passed'})+'\n');

// Production batch A: exact apertures and bounded, non-colliding visual overlays.
for(const [id,w,h,d,clearW,clearH] of [
 ['dominion-assembly-portal-fit',16,16,6,8,8],
 ['listener-portal-fit',16,18,4,8,9],
 ['zenith-hub-lift-door',4,4.4,.4,3,4]
]){
 const a=list.find(v=>v.id===id);assert.deepEqual(a.dimensionsM,[w,h,d]);assert.equal(a.collision.type,'none');
 const model=decodeLibraryGLB(asBuffer(bytes.get(a.path)));model.scene.updateMatrixWorld(true);
 model.scene.traverse(o=>{if(o.isMesh)o.material.side=DoubleSide;});
 for(const x of [-clearW/2+.02,0,clearW/2-.02])for(const y of [.05,1.7,clearH-.02])
  assert.equal(new Raycaster(new Vector3(x,y,d+2),new Vector3(0,0,-1)).intersectObject(model.scene,true).length,0,id+' clear aperture');
 for(const x of [-w/2+.2,w/2-.2])assert.ok(new Raycaster(new Vector3(x,1,d+2),new Vector3(0,0,-1)).intersectObject(model.scene,true).length,id+' pier');
 model.dispose();
}
for(const id of ['dominion-standard-fit','zenith-hub-observatory-console','zenith-hub-maintenance-console']){
 const a=list.find(v=>v.id===id);assert.equal(a.collision.type,'none');assert.ok(a.draws<=3&&a.bytes<16*1024);
 assert.deepEqual(a.dimensionsM,id==='dominion-standard-fit'?[2.4,13,.7]:[5.8,1.3,1.8]);
}
console.log('ok   production batch A: surveyed open apertures and six compact visual fittings');
for(const [id,maxW] of [['glass-expanse-salvage',5],['redscar-wash-gauge',2],['irongrave-verifier-desk',1.5],['elyndra-field-canopy',9],['chandra-garden-arcade',9],['habes-reception-terrace',9],['elyndra-monitoring-skiff',9]]){
 const a=list.find(x=>x.id===id);assert.ok(a.dimensionsM[0]<=maxW&&a.draws<=3&&a.bytes<=16*1024);
 assert.equal(a.collision.type,'none');
}
const regionalCast=list.find(x=>x.id==='kharuun-field-surveyor');
assert.deepEqual(regionalCast.animations,['Idle','Walk','Consult','Work']);
assert.ok(regionalCast.bytes<=256*1024&&regionalCast.triangles<=5000&&regionalCast.draws<=10);
console.log('ok   production batch B: regional prop fits, distinct research craft, animated civilian');

// Native rigid finishes are explicitly selected and do not change the decoder,
// geometry, material count or leased model lifecycle.
const {finishProfile,canFinish,surfaceFinish}=await import('../js/surface-finish.js');
const finishes={
  'facade-bay-shop':'urban','dominion-assembly-portal-fit':'dominion','kharuun-hab':'sandstone',
  'elyndra-field-canopy':'oceanic','chandra-garden-arcade':'civic','habes-reception-terrace':'royal',
  'crooked-lantern':'hull','zenith-retail-counter':'station','metro-civic-colonnade':'civic','metro-transit-platform':'station'
};
for(const [id,profile] of Object.entries(finishes)){
  const a=list.find(x=>x.id===id);assert.equal(finishProfile(a),profile,id);
  const plain=decodeLibraryGLB(asBuffer(bytes.get(a.path))),detailed=decodeLibraryGLB(asBuffer(bytes.get(a.path)),profile);
  assert.equal(plain.draws,detailed.draws);assert.equal(plain.triangles,detailed.triangles);
  let positive=0;
  detailed.scene.traverse(o=>{
    if(!o.isMesh||!o.material.userData.rigidFinish)return;
    positive++;assert.equal(o.material.userData.rigidFinish,profile);
    const shader={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>'};
    o.material.onBeforeCompile(shader,null);
    assert.equal(shader.uniforms.vFinishAmount,surfaceFinish.amount);
    assert.match(shader.vertexShader,/vFinishP=transformed/);
    assert.match(shader.fragmentShader,/smoothstep.*width/);
    assert.match(shader.fragmentShader,/roughnessFactor=clamp/);
  });
  assert.ok(positive,id+' actually has a lit finish');plain.dispose();detailed.dispose();
}
for(const id of ['valech-command','kharuun-scrub','valech-hero'])assert.equal(finishProfile(list.find(x=>x.id===id)),null,id);
const m={name:'glass',pbrMetallicRoughness:{roughnessFactor:.9}};
assert.equal(canFinish('urban',m),false);
assert.equal(canFinish('urban',{...m,name:'painted wall',extensions:{KHR_materials_unlit:{}}}),false);
const pair=await Promise.all([lib.get('kharuun-hab'),lib.get('kharuun-hab')]);
let mat;pair[0].scene.traverse(o=>{if(o.isMesh&&o.material.userData.rigidFinish)mat=o.material;});
assert.ok(mat);let releasedFinish=0;mat.addEventListener('dispose',()=>releasedFinish++);
pair[0].release();assert.equal(releasedFinish,0);
pair[1].release();assert.equal(releasedFinish,1);
console.log('ok   named native asset finishes: opt-in, same geometry/draws, shared material and final lease disposal');

const { assetVariants, acquireRegional } = await import('../js/asset-library.js');
const definitions = assetVariants();
assert.equal(new Set(definitions.map(d=>d.id)).size,definitions.length);
const meshes = scene => {
  const result = [];
  scene.traverse(object=>{if(object.isMesh)result.push(object);});
  return result;
};
for(const definition of definitions){
  const row=list.find(item=>item.id===definition.assetId);
  assert.equal(row?.format,'glb',definition.id);
  const acquire=acquireRegional({[row.id]:definition.id},lib.get,{listing:lib.listing});
  const [base,first,second]=await Promise.all([lib.get(definition.geometryByQuality.medium ?? row.id),acquire(row.id),acquire(row.id)]);
  const original=meshes(base.scene),a=meshes(first.scene),b=meshes(second.scene);
  assert.equal(first.draws,base.draws);
  assert.equal(first.triangles,base.triangles);
  assert.equal(first.animations,base.animations);
  assert.deepEqual(new Box3().setFromObject(first.scene),new Box3().setFromObject(base.scene));
  const changed=new Set();
  for(let i=0;i<a.length;i++){
    assert.equal(a[i].geometry,original[i].geometry);
    assert.equal(b[i].geometry,original[i].geometry);
    const material=a[i].material,native=original[i].material,twin=b[i].material;
    if(!Object.hasOwn(definition.materials,native.name)){
      assert.equal(material,native);
      continue;
    }
    changed.add(material);
    assert.notEqual(material,native);
    assert.notEqual(material,twin);
    assert.deepEqual(material.color,twin.color);
    assert.equal(material.roughness,twin.roughness);
    if(definition.materials[native.name].marking){
      assert.notEqual(material.customProgramCacheKey(),native.customProgramCacheKey());
      assert.equal(material.customProgramCacheKey(),twin.customProgramCacheKey());
      const shader={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>'};
      material.onBeforeCompile(shader,null);
      assert.match(shader.fragmentShader,/markMask/);
      if(native.userData.rigidFinish)assert.match(shader.fragmentShader,/vfVariation/);
    }else assert.equal(material.onBeforeCompile,native.onBeforeCompile);
    assert.ok(!material.color.equals(native.color)||material.roughness!==native.roughness);
  }
  assert.ok(changed.size,definition.id+' has authored material slots');
  let disposed=0;
  for(const material of changed)material.addEventListener('dispose',()=>disposed++);
  first.release();first.release();
  assert.equal(disposed,changed.size);
  second.release();base.release();
}
assert.deepEqual(lib.usage(),{bytes:0,triangles:0,loading:0,queued:0});
console.log('ok   regional variants: '+definitions.length+' validated sources, deterministic finishes, shared geometry and isolated disposal');

const {CHANDRA_CIVIC_VARIANTS}=await import('../js/regional-asset-variants.js');
const low=await acquireRegional(CHANDRA_CIVIC_VARIANTS,lib.get,{listing:lib.listing,quality:'low'})('command-console');
const high=await acquireRegional(CHANDRA_CIVIC_VARIANTS,lib.get,{listing:lib.listing,quality:'high'})('command-console');
assert.equal(low.sourceId,'station-twin');
assert.equal(high.sourceId,'command-console');
assert.ok(low.triangles<high.triangles&&low.draws<=high.draws);
await assert.rejects(acquireRegional(CHANDRA_CIVIC_VARIANTS,lib.get,{quality:'low',listing:async()=>[
  ...list.filter(r=>r.id!=='station-twin'),{...list.find(r=>r.id==='station-twin'),boundsM:[]}
]})('command-console'),/Incompatible geometry/);
low.release();high.release();
assert.deepEqual(lib.usage(),{bytes:0,triangles:0,loading:0,queued:0});
// Authored quality variants are genuine geometry choices, not a renderer
// setting alias. Every variant uses the exact canonical envelope, original
// node transforms/animation tracks and material submission count.
{
 const {ASSET_QUALITY,qualityAssetId,compatibleQualityAsset}=await import('../js/asset-quality.js');
 const stats=[];
 for(const [id,f] of Object.entries(ASSET_QUALITY)){
  const base=list.find(r=>r.id===id),models=[base,...[f.medium,f.high].map(i=>list.find(r=>r.id===i))];
  assert.ok(qualityAssetId(id,0,1)===id&&qualityAssetId(id,1,1)===f.medium&&qualityAssetId(id,2,1)===f.high);
  const ultra=f.ultra??f.high;
  assert.equal(qualityAssetId(id,3,1),ultra);assert.equal(qualityAssetId(id,3,f.range*1.10),ultra);
  assert.equal(qualityAssetId(id,3,f.range*1.16),id);assert.equal(qualityAssetId(id,3,f.range*1.16,ultra),ultra);
  assert.equal(qualityAssetId(id,3,f.range*1.36,ultra),id);
  assert.equal(qualityAssetId(id,2,f.range+1),id);assert.equal(qualityAssetId(id,2,f.range+1,f.high),f.high);
  assert.equal(qualityAssetId(id,2,f.range*1.19,f.high),id);
  assert.ok(compatibleQualityAsset(base,models[1])&&compatibleQualityAsset(base,models[2]));
  assert.equal(compatibleQualityAsset(base,{...models[1],boundsM:[[0,0,0],[1,1,1]]}),false);
  assert.equal(compatibleQualityAsset(base,{...models[2],variantOf:'unrelated'}),false);
  assert.ok(models[0].triangles<models[1].triangles&&models[1].triangles<models[2].triangles);
  if (f.ultra) {
    const row=list.find(a=>a.id===f.ultra);
    assert.ok(compatibleQualityAsset(base,row));assert.ok(row.triangles>models[2].triangles);
  }
  if(models.some(a=>a.profile==='gltf2'))continue;
  const decoded=models.map(a=>decodeLibraryGLB(asBuffer(bytes.get(a.path)),finishProfile(a)));
  const joints=m=>{const p=[];m.scene.traverse(o=>{if(o.isGroup)p.push([o.name,o.position.toArray(),o.parent?.name??null]);});return p;};
  const clips=m=>m.animations.map(c=>[c.name,c.duration,c.tracks.map(t=>[t.name,Array.from(t.times),Array.from(t.values)])]);
  for(let i=1;i<decoded.length;i++){
   assert.deepEqual(joints(decoded[i]),joints(decoded[0]),id+' unchanged rig hierarchy');
   assert.deepEqual(clips(decoded[i]),clips(decoded[0]),id+' unchanged clip data');
   assert.equal(decoded[i].draws,decoded[0].draws);
   assert.equal(finishProfile(models[i]),finishProfile(base),'original material finish');
  }
  decoded.forEach(m=>m.dispose());
  stats.push([id,...models.map(a=>[a.triangles,a.draws,a.bytes])]);
 }
 const {KHARUUN_VARIANTS}=await import('../js/regional-asset-variants.js');
 const regional=acquireRegional(KHARUUN_VARIANTS,lib.get,{listing:lib.listing});
 for(const family of ['dockhand','kharuun-hab'])for(const id of [family,ASSET_QUALITY[family].medium,ASSET_QUALITY[family].high]){
  const [original,styled]=await Promise.all([lib.get(id),regional(id)]);
  assert.equal(styled.sourceId,id);
  assert.equal(styled.variant.id,KHARUUN_VARIANTS[family]);
  assert.equal(styled.triangles,original.triangles);
  assert.equal(styled.draws,original.draws);
  assert.equal(styled.animations,original.animations);
  assert.deepEqual(new Box3().setFromObject(styled.scene),new Box3().setFromObject(original.scene));
  const native=meshes(original.scene),finished=meshes(styled.scene);
  assert.ok(native.some((mesh,i)=>mesh.material!==finished[i].material),'authored family region finish actually applied '+id);
  for(let i=0;i<native.length;i++)assert.equal(native[i].geometry,finished[i].geometry);
  styled.release();original.release();
 }
 assert.deepEqual(lib.usage(),{bytes:0,triangles:0,loading:0,queued:0});
 console.log('ok quality geometry, canonical bounds and exact animation tracks '+JSON.stringify(stats));
}

// Cancel one waiter without aborting the shared decode. Cancel the last
// waiter of a pending fetch and recover using the exact same manifest ID.
{
  const url = new URL('https://cancel.invalid/');
  let unblock, begin, requests = 0, pendingSignal;
  const nextDownload = () => new Promise(resolve => { begin = resolve; });
  const library = createAssetLibrary({ root: url, fetcher: async (address, {signal}) => {
    if (address.pathname.endsWith('manifest.json')) return new Response(raw);
    requests++;
    pendingSignal = signal;
    return new Promise((resolve, reject) => {
      unblock = () => resolve(new Response(bytes.get(address.pathname.slice(1))));
      signal.addEventListener('abort', () => reject(signal.reason), {once:true});
      begin();
    });
  }});
  const a = new AbortController(), b = new AbortController();
  let started = nextDownload();
  const first = library.get('witness-terminal',{signal:a.signal});
  const second = library.get('witness-terminal',{signal:b.signal});
  await started;
  a.abort();
  await assert.rejects(first,{name:'AbortError'});
  assert.equal(pendingSignal.aborted,false);
  unblock();
  const lease = await second;
  assert.equal(requests,1);
  lease.release();
  const c = new AbortController();
  started = nextDownload();
  const cancelled = library.get('witness-terminal',{signal:c.signal});
  await started;
  c.abort();
  await assert.rejects(cancelled,{name:'AbortError'});
  assert.ok(pendingSignal.aborted);
  started = nextDownload();
  const recovered = library.get('witness-terminal');
  await started;
  unblock();
  (await recovered).release();
  assert.deepEqual(library.usage(),{bytes:0,triangles:0,loading:0,queued:0});
  assert.deepEqual(library.resources(),{gpuBytes:0,resident:0,leases:0});
}
console.log('ok   shared asset cancellation, retry and complete disposal');
