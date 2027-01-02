// Ashwater's three unarmed standing contacts used thirteen separate
// figureMat mesh submissions each. Preserve every triangle, shade, joint
// and the existing animator; only combine its rigid mesh render work.
import { THREE } from './core.js';
import { figureMat } from './people.js';
import { BODY_JOINTS, compactRigidParts } from './rig-batch.js';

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
