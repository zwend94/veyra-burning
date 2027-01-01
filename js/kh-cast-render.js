// Ashwater's three unarmed standing contacts used thirteen separate
// figureMat mesh submissions each. Preserve every triangle, shade, joint
// and the existing animator; only combine its rigid mesh render work.
import { THREE } from './core.js';
import { figureMat } from './people.js';

export function compactAshwaterContact(group) {
  const parts = [];
  group.traverseVisible(o => { if (o.isMesh) parts.push(o); });
  // Future outfits with glow, independent visibility, cloth or changing
  // topology keep the original render path; never strip their features.
  if (group.userData.cloth || parts.length !== 13 || parts.some(m =>
    m.material !== figureMat || !m.castShadow || !m.receiveShadow || m.isSkinnedMesh ||
    m.geometry.index || Object.keys(m.geometry.attributes).sort().join() !== 'color,normal,position' ||
    Object.values(m.geometry.attributes).some(a => a.itemSize !== 3 || a.normalized ||
      a.count !== m.geometry.attributes.position.count || !(a.array instanceof Float32Array)))) return () => {};

  return compactRigidParts(group,parts,'Ashwater rigid-joint contact',1.7);
}

// The five Waterline actors use the same procedural joint hierarchy, but
// carry independent weapons and sometimes emissive accessories. Only merge
// the thirteen opaque body pieces; all gear and glow keep their original
// draw, visibility, animation, and attachment path. Unsupported imported or
// deforming figures do not use the batch.
const BODY_JOINTS=['hips','torso','head','armL','armR','foreL','foreR','legL','legR','shinL','shinR','footL','footR'];
export function compactWaterlineInfantry(group) {
  const j=group?.userData?.j;
  if(!j || group.userData.figure || group.userData.cloth || !group.children[0]?.visible)return null;
  const parts=[];
  for(const name of BODY_JOINTS){
    const joint=j[name], meshes=joint?.children.filter(m=>m.isMesh && m.material===figureMat);
    if(!joint?.visible||meshes?.length!==1)return null;
    const m=meshes[0];
    if(!m.visible || !m.castShadow || !m.receiveShadow || m.isSkinnedMesh || m.geometry.index ||
      Object.keys(m.geometry.attributes).sort().join()!=='color,normal,position' ||
      Object.values(m.geometry.attributes).some(a=>a.itemSize!==3||a.normalized||a.count!==m.geometry.attributes.position.count||!(a.array instanceof Float32Array)))return null;
    parts.push(m);
  }
  return compactRigidParts(group,parts,'Waterline rigid-joint infantry',2.8);
}

// Central Halden's named actors use the same opaque thirteen-piece rigid-joint
// hierarchy as the deep-city cast. Batch only the compatible body meshes,
// retaining dialogue, gear, glow, shadows and the existing procedural animator.
const namedCivilianBatches=new WeakMap();
export function syncNamedCivilian(group) {
  if(!group || namedCivilianBatches.has(group)) return namedCivilianBatches.get(group)||null;
  const j=group?.userData?.j;
  if(!j || group.userData.figure || group.userData.cloth || !group.children[0]?.visible) return null;
  const parts=[];
  for(const name of BODY_JOINTS){
    const joint=j[name], meshes=joint?.children.filter(m=>m.isMesh && m.material===figureMat);
    if(!joint?.visible||meshes?.length!==1)return null;
    const m=meshes[0];
    if(!m.visible || !m.castShadow || !m.receiveShadow || m.isSkinnedMesh || m.geometry.index ||
      Object.keys(m.geometry.attributes).sort().join()!=='color,normal,position' ||
      Object.values(m.geometry.attributes).some(a=>a.itemSize!==3||a.normalized||a.count!==m.geometry.attributes.position.count||!(a.array instanceof Float32Array)))return null;
    parts.push(m);
  }
  let disposed=false;
  const release=compactRigidParts(group,parts,'Halden named-rig batch',1.7);
  const bounded=()=>{if(disposed)return;disposed=true;namedCivilianBatches.delete(group);release();};
  namedCivilianBatches.set(group,bounded);
  return bounded;
}
export function clearNamedCivilian(group) {
  const release=namedCivilianBatches.get(group); if(release) release();
}

function compactRigidParts(group,parts,name,radius) {
  const count = parts.reduce((n,m) => n+m.geometry.attributes.position.count,0);
  const geometry = new THREE.BufferGeometry();
  for (const k of ['position','normal','color']) {
    const array = new Float32Array(count*3); let start=0;
    for (const m of parts) { const src=m.geometry.attributes[k].array; array.set(src,start); start+=src.length; }
    geometry.setAttribute(k,new THREE.BufferAttribute(array,3));
  }
  const indices = new Uint8Array(count*4), weights = new Uint8Array(count*4), bones=[]; let vertex=0;
  parts.forEach((m,i) => {
    // A bone attached to each original rigid mesh inherits exactly its
    // original world transform, including the existing joint animation.
    const bone = new THREE.Bone(); m.add(bone); bones.push(bone);
    for (let j=0;j<m.geometry.attributes.position.count;j++,vertex++) {
      indices[vertex*4]=i; weights[vertex*4]=255;
    }
    m.visible=false;
  });
  geometry.setAttribute('skinIndex',new THREE.BufferAttribute(indices,4));
  geometry.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4,true));
  const mesh=new THREE.SkinnedMesh(geometry,figureMat);
  mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;
  // The appended render mesh is not the animator's first child (the rig).
  // Positions are deliberately joint-local, so each inverse bind is identity.
  // Attached mode cancels the mesh world transform each frame: the original
  // world position = jointWorld * jointLocal. Normals use the same transform.
  group.add(mesh);
  const skeleton=new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4()));
  mesh.bind(skeleton,new THREE.Matrix4());
  // Conservative local standing/gesture bound for the same 1.66–1.78m rigs.
  mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),radius);
  let disposed=false;
  return () => {
    if(disposed)return; disposed=true;
    mesh.removeFromParent(); geometry.dispose(); skeleton.dispose();
    parts.forEach((m,i)=>{bones[i].removeFromParent();m.visible=true;});
  };
}
