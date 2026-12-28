// Exact shadow-only batching for the named articulated NPCs in the lower city.
// Keep every original color mesh, material, transform and animation. The proxy
// reuses one bounded buffer of the original currently posed shadow triangles.
import { THREE } from './core.js';
import { retireGpuResource } from './gpu.js';

const batches = new WeakMap(), inverse = new THREE.Matrix4(), matrix = new THREE.Matrix4(), pt = new THREE.Vector3();
const material = new THREE.MeshBasicMaterial({colorWrite:false, depthWrite:false, side:THREE.FrontSide});

export function clearRigShadow(rig) {
  const b = batches.get(rig);
  if (!b) return;
  b.proxy.removeFromParent(); retireGpuResource(b.proxy.geometry);
  for (const mesh of b.sources) mesh.castShadow = true;
  batches.delete(rig);
}

export function syncRigShadow(rig) {
  let b = batches.get(rig);
  if (!b) {
    const sources = [];
    rig.traverse(mesh => { if (mesh.isMesh && mesh.castShadow) sources.push(mesh); });
    // These are baked rigid procedural meshes, not arbitrary models. Reject
    // unsupported material/geometry semantics rather than alter their shadows.
    if (sources.length < 3 || sources.some(mesh => {
      const m = mesh.material, g = mesh.geometry;
      return mesh.isSkinnedMesh || mesh.isInstancedMesh || mesh.morphTargetInfluences ||
        !m?.isMeshStandardMaterial || m.side !== THREE.FrontSide || m.shadowSide != null ||
        m.alphaTest || m.transparent || !m.visible || mesh.customDepthMaterial ||
        g.index || !g.attributes.position || g.drawRange.start !== 0 || g.drawRange.count !== Infinity;
    })) return;
    const capacity = sources.reduce((n,mesh)=>n+mesh.geometry.attributes.position.count,0);
    const geo = new THREE.BufferGeometry(), positions = new Float32Array(capacity*3);
    geo.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
    // Bounds below are recomputed from active vertices, not unused capacity.
    geo.boundingSphere = new THREE.Sphere();
    const proxy = new THREE.Mesh(geo,material);
    proxy.name='namedRigShadow'; proxy.castShadow=true; proxy.receiveShadow=false;
    // Only original shadow submissions are disabled; color/depth remain intact.
    for(const mesh of sources) mesh.castShadow=false;
    rig.add(proxy);
    b={sources,proxy,positions}; batches.set(rig,b);
  }
  rig.updateWorldMatrix(true,true);
  inverse.copy(rig.matrixWorld).invert();
  let n=0, radiusSq=0;
  for(const mesh of b.sources) {
    let visible=true;
    for(let m=mesh;m!==rig;m=m.parent)if(!m.visible){visible=false;break;}
    if(!visible)continue;
    matrix.multiplyMatrices(inverse,mesh.matrixWorld);
    const attr=mesh.geometry.attributes.position;
    for(let i=0;i<attr.count;i++){
      pt.fromBufferAttribute(attr,i).applyMatrix4(matrix);
      b.positions[n++]=pt.x;b.positions[n++]=pt.y;b.positions[n++]=pt.z;
      radiusSq=Math.max(radiusSq,pt.lengthSq());
    }
  }
  const geo=b.proxy.geometry;
  geo.setDrawRange(0,n/3); geo.attributes.position.needsUpdate=true;
  geo.boundingSphere.center.set(0,0,0);
  geo.boundingSphere.radius=Math.sqrt(radiusSq)+1e-4;
  b.proxy.visible=n>0;
}
