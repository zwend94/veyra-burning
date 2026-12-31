// Actual Waterline troop factories: only opaque body joint submissions are
// compacted. Weapons, accessories, combat state and corpse animation remain.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, THREE, V3 }=await imp('core.js'), { zoneRoot }=await imp('world.js');
const { spawnTroops,removeEnts }=await imp('combat.js');
const { animatePerson,figureMat }=await imp('people.js');
const { compactWaterlineInfantry }=await imp('kh-cast-render.js');
G.zone='kharuun';zoneRoot(G.zone);G.flags={};G.ents=[];
const counts=g=>{let draws=0,triangles=0;g.traverseVisible(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});return{draws,triangles};};
for(const type of ['trooper','officer','marksman','baton','rebel']){
 const actor=spawnTroops(type,type==='rebel'?'kindling':'dominion',[V3(-324,-3,-418)],{alert:true})[0],g=actor.group;
 const before=counts(g),gearBefore=[];g.traverseVisible(m=>{if(m.isMesh&&m.material!==figureMat)gearBefore.push(m);});
 const release=compactWaterlineInfantry(g);assert.ok(release,type+' supported original rigid body');
 const mesh=g.children.find(m=>m.isSkinnedMesh),parts=mesh.skeleton.bones.map(b=>b.parent),attrs=mesh.geometry.attributes;
 assert.equal(parts.length,13);assert.equal(mesh.material,figureMat);assert.ok(mesh.castShadow&&mesh.receiveShadow);
 const after=counts(g);assert.equal(after.draws,before.draws-12);assert.equal(after.triangles,before.triangles);
 const gearAfter=[];g.traverseVisible(m=>{if(m.isMesh&&m.material!==figureMat)gearAfter.push(m);});assert.deepEqual(gearAfter,gearBefore);
 let at=0;for(const [i,p] of parts.entries()){
  assert.equal(p.visible,false);const a=p.geometry.attributes,ct=a.position.count;
  for(const key of ['position','normal','color'])assert.deepEqual(attrs[key].array.subarray(at*3,(at+ct)*3),a[key].array);
  for(let k=0;k<ct;k++){assert.equal(attrs.skinIndex.getX(at+k),i);assert.equal(attrs.skinWeight.getX(at+k),1);for(const getter of ['getY','getZ','getW'])assert.equal(attrs.skinWeight[getter](at+k),0);}
  at+=ct;
 }
 const p=V3(),expected=V3(),normal=V3(),originalNormal=V3(),local=V3(),inv=new THREE.Matrix4(),mat=new THREE.Matrix4(),skNormal=new THREE.Matrix3(),meshNormal=new THREE.Matrix3(),sourceNormal=new THREE.Matrix3();
 for(const pose of [{},{speed:6},{speed:2,aim:1,pitch:.4},{dead:.4},{dead:1}]){
  for(let n=0;n<40;n++)animatePerson(g,pose,1/60);
  g.rotation.y+=.3;g.updateMatrixWorld(true);mesh.skeleton.update();inv.copy(mesh.matrixWorld).invert();meshNormal.getNormalMatrix(mesh.matrixWorld);
  let idx=0;for(const part of parts){
   mat.multiplyMatrices(inv,part.matrixWorld);skNormal.setFromMatrix4(mat);sourceNormal.getNormalMatrix(part.matrixWorld);
   for(let i=0;i<part.geometry.attributes.position.count;i++,idx++){
    expected.fromBufferAttribute(attrs.position,idx).applyMatrix4(part.matrixWorld);p.fromBufferAttribute(attrs.position,idx);mesh.applyBoneTransform(idx,p);local.copy(p);p.applyMatrix4(mesh.matrixWorld);
    assert.ok(p.distanceTo(expected)<1e-4,type+' exact animated world position');assert.ok(mesh.boundingSphere.containsPoint(local),type+' conservative alive/dead culling bound');
    normal.fromBufferAttribute(attrs.normal,idx).applyMatrix3(skNormal).applyMatrix3(meshNormal).normalize();originalNormal.fromBufferAttribute(part.geometry.attributes.normal,i).applyMatrix3(sourceNormal).normalize();assert.ok(normal.distanceTo(originalNormal)<1e-5,type+' exact animated normals');
   }
  }
 }
 mesh.skeleton.computeBoneTexture();let geo=0,texture=0,source=0;mesh.geometry.addEventListener('dispose',()=>geo++);mesh.skeleton.boneTexture.addEventListener('dispose',()=>texture++);for(const part of parts)part.geometry.addEventListener('dispose',()=>source++);
 release();release();assert.equal(mesh.parent,null);assert.equal(geo,1);assert.equal(texture,1);assert.equal(source,0);assert.deepEqual(counts(g),before);removeEnts([actor]);assert.equal(g.parent,null);
 console.log(type,JSON.stringify({before,after,vertices:at}));
}
assert.equal(compactWaterlineInfantry(new THREE.Group()),null,'unknown rig falls back');
assert.equal(G.ents.length,0);console.log('PASS actual five Waterline troop models, intact gear and transform parity across alive/dead poses, once-only batch cleanup');
