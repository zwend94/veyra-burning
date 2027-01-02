// Ordinary native production factory geometry/lifecycle check for all seven
// local and tier ground classes. No fake mounted scene or browser claim.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {G,THREE}=await import('../js/core.js');
const {buildRover,ROVER}=await import('../js/khrover.js');
const {legacyRoverVariant,LOCAL_ROVER_FIDELITY}=await import('../js/vehicle-ground-fidelity.js');
const originalWheels=[[-1.05,.6,1.55],[1.05,.6,1.55],[-1.12,.56,-.1],[1.12,.56,-.1],[-1.05,.58,-1.55],[1.05,.58,-1.55]];
const {groundFor}=await import('../js/ground.js');await import('../js/vehicle-tier-ground.js');
assert.deepEqual(ROVER.half,[1.55,2.75]);assert.equal(ROVER.seatY,1.28);
const rows=[['dustrunner',0xb08a5a],['apron',0x67948e],['tiderunner',0x74a49a],['civic-carriage',0xc5d7c2],['glassmere',0x547d75]];
assert.deepEqual(rows.map(([id,c])=>legacyRoverVariant(c)),rows.map(([id])=>id));
assert.deepEqual(LOCAL_ROVER_FIDELITY,rows.map(([id])=>id));
assert.equal(legacyRoverVariant(0x112233),'dustrunner','arbitrary custom color cannot pick another canonical class');
const hashes=new Set(),results={};
function measured(id,instance,wheels,half,bodyHeight) {
 const {group,chassis}=instance, h=createHash('sha256'), seen=new Map();
 group.updateMatrixWorld(true);
 assert.deepEqual(instance.wheels.map(w=>w.position.toArray()),wheels,'existing axle positions '+id);
 const b=new THREE.Box3().setFromObject(group);
 assert.ok(Math.max(Math.abs(b.min.x),Math.abs(b.max.x))<=half[0]+.025,id+' width');
 assert.ok(Math.max(Math.abs(b.min.z),Math.abs(b.max.z))<=half[1]+.025,id+' length');
 assert.ok(b.max.y<=bodyHeight+.05,id+' height');
 let triangles=0,draws=0;
 group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const g=mesh.geometry,a=g.attributes.position.array;
  assert.ok(a.every(Number.isFinite),id+' finite geometry');
  // Expanded source hash and triangles still count all rendered instances.
  const n=mesh.isInstancedMesh?mesh.count:1;
  for(let i=0;i<n;i++)h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
  triangles+=n*(g.index?.count||g.attributes.position.count)/3;draws++;
  if(!seen.has(g)){seen.set(g,0);g.addEventListener('dispose',()=>seen.set(g,seen.get(g)+1));}
 });
 const hash=h.digest('hex');
 assert.ok(draws<=2+wheels.length*2,id+' bounded chassis/wheel draws');
 assert.ok(triangles<=15000,id+' preserve tier triangle limit');
 const bytes=[...seen.keys()].reduce((n,g)=>n+Object.values(g.attributes).reduce((m,a)=>m+a.array.byteLength,0),0);
 instance.dispose();instance.dispose();
 assert.ok([...seen.values()].every(n=>n===1),id+' unique buffers dispose exactly once on repeats');
 return {triangles,draws,bytes,hash,min:b.min.toArray(),max:b.max.toArray()};
}
function record(id,levels) {
 assert.ok(levels[0].triangles<levels[1].triangles&&levels[1].triangles<levels[2].triangles,id+' actual ordered L/M/H geometry');
 for(const x of levels){assert.ok(!hashes.has(x.hash),id+' each class and quality must be distinct');hashes.add(x.hash);}
 for(const p of ['min','max'])for(let i=0;i<3;i++)assert.ok(Math.abs(levels[0][p][i]-levels[2][p][i])<=.15,id+' stable major envelope');
 results[id]=levels.map(({triangles,draws,bytes,hash})=>({triangles,draws,bytes,sha:hash.slice(0,12)}));
}
for(const [id,color] of rows){
 const levels=[0,1,2].map(q=>measured(id,buildRover(color,undefined,q),originalWheels,ROVER.half,3.4));
 record(id,levels);
 const different=measured(id+' custom',buildRover(0x112233,id,0),originalWheels,ROVER.half,3.4);
 assert.equal(different.hash,levels[0].hash,'explicit class maintains geometry under custom paint');
}
for(const id of ['nomad','titan']){
 const def=groundFor('kharuun',id),heavy=id==='titan',R=heavy?.68:.58,side=heavy?1.37:1.15;
 const axles=(heavy?[-2.02,0,2.02]:[-1.67,1.67]).flatMap(z=>[-1,1].map(s=>[s*side,R-def.spec.rest,z]));
 const levels=[0,1,2].map(q=>{G.quality=q;return measured(id,def.build(),axles,def.spec.half,def.spec.parkHeight)});
 record(id,levels);
}
// PT031: one actual quest-granted desert rover, not an illustrative new model.
const previousDustrunner=[['0564d0fabffe',1984,93312],['12544e509610',2056,101088],['c20b984b0953',2180,114480]];
const previousSiblings={dustrunner:['7020a9231963','eb90327be493','568bf192a20e'],apron:['32360681c8af','d56c264d9b17','75151f291dd4'],tiderunner:['afe06e205cd3','c4f8b0907fea','e8d1c8e6e825'],'civic-carriage':['4d95f135e954','e6d99d84c4c8','9b9f72d23527'],glassmere:['5560d35f8caf','427554b3b20e','62cd02770fae'],nomad:['976928579bae','9cce589a83e8','925944f1c40d']};
for(const [id,hashes] of Object.entries(previousSiblings))assert.deepEqual(results[id].map(r=>r.sha),hashes,'unaffected registered sibling geometry '+id);
const {makePerson,animatePerson,LOOKS}=await import('../js/people.js'),driver=makePerson(LOOKS.hero);
driver.position.set(0,ROVER.seatY-.55,.3);driver.rotation.y=Math.PI;
for(let i=0;i<120;i++)animatePerson(driver,{sit:true,speed:0},1/60);
driver.updateMatrixWorld(true);const seatedTop=new THREE.Box3().setFromObject(driver).max.y;
for(const [q,[oldHash,tris,bytes]] of previousDustrunner.entries()){
 G.quality=q;const instance=groundFor('kharuun','rover').build(),b=new THREE.Box3().setFromObject(instance.group);
 const roof=instance.chassis.userData.lit.geometry.attributes.position;
 let minRoof=Infinity,verts=0;
 for(let i=0;i<roof.count;i++){
  const x=roof.getX(i),y=roof.getY(i),z=roof.getZ(i);
  if(Math.abs(x)<.7&&Math.abs(z)<.9&&y>2.20&&y<2.55){minRoof=Math.min(minRoof,y);verts++;}
 }
 assert.ok(verts>=8&&minRoof>seatedTop+.08,'new actual raised shade clears the posed seated hero');
 const measuredRover=measured('registered Dustrunner',instance,originalWheels,ROVER.half,ROVER.parkHeight);
 assert.equal(measuredRover.hash.slice(0,12),results.dustrunner[q].sha,'live registered factory uses exact updated shell');
 assert.notEqual(measuredRover.hash.slice(0,12),oldHash,'authored silhouette actually differs');
 assert.deepEqual([measuredRover.triangles,measuredRover.draws,measuredRover.bytes],[tris,8,bytes],'exact prior native cost in each tier');
 for(const [actual,expected] of [[b.min.toArray(),[-1.2951,-.025,-2.23]],[b.max.toArray(),[1.2951,3.395,2.23]]])
  assert.ok(actual.every((v,i)=>Math.abs(v-expected[i])<.0001),'exact existing outer body envelope');
}
console.log('PT031 actual deployed Dustrunner shade, seated-rig clearance, exact 3-tier native cost and bounds preserved');
// Nomad is an existing purchasable registered survey rover, not a scenery prop.
const oldNomad=[['7971c49cafca',1216,66528],['cd1508f4b48b',1360,82080],['d2e5d0ac6f8b',1480,95040]];
const nomad=groundFor('kharuun','nomad');
assert.equal(nomad.spec.seatY,1.48);assert.deepEqual(nomad.spec.half,[1.48,2.7]);
const nomadAxles=[-1.67,1.67].flatMap(z=>[-1,1].map(s=>[s*1.15,.58-nomad.spec.rest,z]));
for(const [q,[oldHash,tris,bytes]] of oldNomad.entries()){
 G.quality=q;const instance=nomad.build(),b=new THREE.Box3().setFromObject(instance.group);
 const verts=instance.chassis.userData.lit.geometry.attributes.position;
 let guards=0;for(let i=0;i<verts.count;i++){const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);if(Math.abs(x)>.65&&Math.abs(x)<.9&&y>.90&&y<1.03&&z>.7&&z<1.9)guards++;}
 assert.ok(guards>=8,'raised tray side guards are real geometry behind cabin');
 if(q>=1){let seatedHatch=0;for(let i=0;i<verts.count;i++){const x=Math.abs(verts.getX(i)),y=verts.getY(i),z=verts.getZ(i);if(x>.15&&x<.67&&z>1.0&&z<1.9&&Math.abs(y-.633)<.001)seatedHatch++;}assert.ok(seatedHatch>=8,'sample covers sit into tray floor rather than float above it');}
 const actual=measured('registered Nomad',instance,nomadAxles,nomad.spec.half,nomad.spec.parkHeight);
 assert.equal(actual.hash.slice(0,12),results.nomad[q].sha);assert.notEqual(actual.hash.slice(0,12),oldHash);
 assert.deepEqual([actual.triangles,actual.draws,actual.bytes],[tris,3,bytes],'unchanged Nomad triangles and geometry bytes with three draws');
 for(const [a,e] of [[b.min.toArray(),[-1.42,-.7625,-2.35]],[b.max.toArray(),[1.42,2.005,2.35]]])assert.ok(a.every((v,i)=>Math.abs(v-e[i])<.0001),'exact old Nomad major envelope');
}
console.log('PT031 Nomad raised tapered survey tray, exact native cost and body envelope preserved');
// Titan: existing purchased heavy expedition rover, no new registry or handling.
const oldTitan=[['e3fa7f7f930a',1788,85104,1.57],['86f98f9f305d',1980,105840,1.6655],['8567786f540a',2160,125280,1.6655]];
const titan=groundFor('kharuun','titan');
assert.equal(titan.spec.seatY,1.65);assert.deepEqual(titan.spec.half,[1.77,3.25]);
const titanAxles=[-2.02,0,2.02].flatMap(z=>[-1,1].map(s=>[s*1.37,.68-titan.spec.rest,z]));
for(const [q,[oldHash,tris,bytes,top]] of oldTitan.entries()){
 G.quality=q;const instance=titan.build(),b=new THREE.Box3().setFromObject(instance.group);
 const verts=instance.chassis.userData.lit.geometry.attributes.position;
 let lockers=0;for(let i=0;i<verts.count;i++){const x=Math.abs(verts.getX(i)),y=verts.getY(i),z=verts.getZ(i);if(x>1.04&&x<1.25&&y>1.01&&y<1.35&&((z>.18&&z<.88)||(z>1.38&&z<2.08)))lockers++;}
 assert.ok(lockers>=16,'actual service compartments rise above .955m upper fender plane');
 if(q>=1){let coverBase=0;for(let i=0;i<verts.count;i++){const x=Math.abs(verts.getX(i)),y=verts.getY(i),z=verts.getZ(i);if(x>.25&&x<.86&&z>.78&&z<1.6&&Math.abs(y-1.565)<.001)coverBase++;}
  assert.ok(coverBase>=8,'roof sample covers touch 1.570 top cap');}
 const actual=measured('registered Titan',instance,titanAxles,titan.spec.half,titan.spec.parkHeight);
 assert.equal(actual.hash.slice(0,12),results.titan[q].sha);assert.notEqual(actual.hash.slice(0,12),oldHash);
 assert.deepEqual([actual.triangles,actual.draws,actual.bytes],[tris,3,bytes],'unchanged Titan triangles and geometry bytes with three draws');
 for(const [a,e] of [[b.min.toArray(),[-1.64,-.9425,-2.7082033]],[b.max.toArray(),[1.64,top,2.7082033]]])assert.ok(a.every((v,i)=>Math.abs(v-e[i])<.0001),'exact old Titan tier envelope');
}
console.log('PT031 Titan real tapered expedition enclosure and elevated lockers, exact native cost and bounds, other six hashes unchanged');
console.log('21 actual registered/legacy ground factory model variants; wheel anchors & unique disposal preserved',JSON.stringify(results));

// Actual live chassis quality swap keeps the existing wheel objects and full
// group identity while releasing old native buffers exactly once.
for(const [id,color] of rows.concat([['nomad',null],['titan',null]])){
 const model=color===null?(G.quality=0,groundFor('kharuun',id).build()):buildRover(color,id,0);
 const group=model.group,chassis=model.chassis,wheels=model.wheels.slice(),arrays=model.chassis.children.filter(x=>x.isMesh).map(x=>x.geometry);
 const disposed=new Map(arrays.map(g=>[g,0]));for(const g of arrays)g.addEventListener('dispose',()=>disposed.set(g,disposed.get(g)+1));
 assert.equal(model.setVisualQuality(2),true,id);assert.equal(model.group,group);assert.equal(model.chassis,chassis);assert.deepEqual(model.wheels,wheels);
 assert.ok([...disposed.values()].every(n=>n===1),id+' old chassis disposed exactly once');
 const replacement=chassis.children.filter(x=>x.isMesh).map(x=>x.geometry);assert.ok(replacement.every(g=>!disposed.has(g)));
 assert.equal(model.setVisualQuality(2),false,id+' unchanged quality no rebuild');
 for(const g of replacement){disposed.set(g,0);g.addEventListener('dispose',()=>disposed.set(g,disposed.get(g)+1));}
 model.dispose();model.dispose();assert.ok([...disposed.values()].every(n=>n===1),id+' new chassis final dispose exactly once');
 assert.equal(model.setVisualQuality(0),false,id+' disposed model cannot recreate');
}
console.log('PASS seven existing ground models live quality swap, wheel and group identity, exact disposal');

// Real factory instance transforms exactly reproduce original six/four wheel
// meshes, including animated matrix and material/geometry shader inputs.
for(const id of ['nomad','titan']){
 const def=groundFor('kharuun',id),model=def.build(),batch=model.wheelBatch;
 const actual=new THREE.Matrix4(),expected=new THREE.Object3D(),radius=id==='titan'?.68:.58;
 assert.equal(batch.count,model.wheels.length);assert.equal(batch.material,(await import('../js/core.js')).mats.hull);
 assert.equal(batch.castShadow,false);assert.equal(batch.receiveShadow,true);
 assert.equal(batch.instanceMatrix.array.byteLength,batch.count*16*4);
 assert.ok(batch.boundingSphere.radius>=Math.max(...model.wheels.map(w=>w.position.length()))+batch.geometry.boundingSphere.radius+batch.geometry.boundingSphere.center.length());
 assert.ok(model.wheels.every(w=>w.children.length===0));
 function exact(spin){for(const [i,w] of model.wheels.entries()){
  expected.position.copy(w.position);expected.rotation.set(spin,0,Math.PI/2);expected.updateMatrix();batch.getMatrixAt(i,actual);
  assert.ok(actual.elements.every((v,j)=>Math.abs(v-expected.matrix.elements[j])<1e-6),id+' instance matches original clone transform');
 }}
 exact(0);def.animate(model,12,.25);exact(-3/radius);
 let disposed=0;batch.addEventListener('dispose',()=>disposed++);model.dispose();model.dispose();assert.equal(disposed,1);
}
console.log('PASS Nomad and Titan batched wheels preserve transforms, animation, material, shadow policy and dispose once');
