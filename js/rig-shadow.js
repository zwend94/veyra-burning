// Exact shadow-only batching for the named articulated NPCs in the lower city.
// Keep every original color mesh, material, transform and animation. The proxy
// reuses one bounded buffer of the original currently posed shadow triangles.
import { THREE } from './core.js';
import { retireGpuResource } from './gpu.js';

const batches = new WeakMap(), compactPositions = new WeakMap(), inverse = new THREE.Matrix4(), matrix = new THREE.Matrix4(), pt = new THREE.Vector3();
const material = new THREE.MeshBasicMaterial({colorWrite:false, depthWrite:false, side:THREE.FrontSide});

// The rigid source mesh is immutable and shared by rigs. Weld only bit-equal
// positions, keeping every original triangle's index order and winding. The
// bounded typed hash avoids constructing one string/object per source vertex.
function compactSource(attr) {
  let compact=compactPositions.get(attr);
  if(compact)return compact;
  const src=attr.array, bits=new Uint32Array(src.buffer,src.byteOffset,src.length);
  const unique=new Uint32Array(bits.length), indices=new Uint32Array(attr.count);
  let slots=1,count=0;while(slots<attr.count*2)slots*=2;
  const lookup=new Int32Array(slots);lookup.fill(-1);
  for(let i=0;i<attr.count;i++) {
    const a=i*3,x=bits[a],y=bits[a+1],z=bits[a+2];
    let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))&(slots-1);
    while(lookup[h]>=0) {
      const b=lookup[h]*3;if(unique[b]===x&&unique[b+1]===y&&unique[b+2]===z)break;
      h=(h+1)&(slots-1);
    }
    let j=lookup[h];if(j<0){j=lookup[h]=count++;unique[j*3]=x;unique[j*3+1]=y;unique[j*3+2]=z;}
    indices[i]=j;
  }
  const data=new Float32Array(unique.slice(0,count*3).buffer);
  compact={attr:new THREE.BufferAttribute(data,3),index:count<65536?new Uint16Array(indices):indices};
  compactPositions.set(attr,compact);return compact;
}

// A color batch (kh-cast-render.js) redraws parts this proxy already shadows.
function castFromColorBatch(rig, cast) {
  for (const mesh of rig.children) if (mesh.userData.colorBatch) mesh.castShadow = cast;
}

export function clearRigShadow(rig) {
  const b = batches.get(rig);
  if (!b) return;
  b.proxy.removeFromParent(); retireGpuResource(b.proxy.geometry);
  for (const mesh of b.sources) mesh.castShadow = true;
  castFromColorBatch(rig, true);
  batches.delete(rig);
}

export function syncRigShadow(rig) {
  let b = batches.get(rig);
  if (!b) {
    const sources = [];
    rig.traverse(mesh => { if (mesh.isMesh && mesh.castShadow && !mesh.userData.colorBatch) sources.push(mesh); });
    // These are baked rigid procedural meshes, not arbitrary models. Reject
    // unsupported material/geometry semantics rather than alter their shadows.
    if (sources.length < 3 || sources.some(mesh => {
      const m = mesh.material, g = mesh.geometry;
      return mesh.isSkinnedMesh || mesh.isInstancedMesh || mesh.morphTargetInfluences ||
        !m?.isMeshStandardMaterial || m.side !== THREE.FrontSide || m.shadowSide != null ||
        m.alphaTest || m.transparent || !m.visible || mesh.customDepthMaterial ||
        g.index || !(g.attributes.position?.array instanceof Float32Array) || g.attributes.position.itemSize!==3 || g.drawRange.start !== 0 || g.drawRange.count !== Infinity;
    })) return;
    let capacity=0,indexCapacity=0;
    const compact=sources.map(mesh=>{const data=compactSource(mesh.geometry.attributes.position),base=capacity;capacity+=data.attr.count;indexCapacity+=data.index.length;return {data,base,visible:false};});
    const geo = new THREE.BufferGeometry(), positions = new Float32Array(capacity*3);
    const indices=capacity<65536?new Uint16Array(indexCapacity):new Uint32Array(indexCapacity);
    geo.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
    geo.setIndex(new THREE.BufferAttribute(indices,1).setUsage(THREE.DynamicDrawUsage));
    // Bounds below are recomputed from active vertices, not unused capacity.
    geo.boundingSphere = new THREE.Sphere();
    const proxy = new THREE.Mesh(geo,material);
    proxy.name='namedRigShadow'; proxy.castShadow=true; proxy.receiveShadow=false;
    // Only original shadow submissions are disabled; color/depth remain intact.
    for(const mesh of sources) mesh.castShadow=false;
    rig.add(proxy);
    b={sources,compact,proxy,positions,indices}; batches.set(rig,b);
  }
  castFromColorBatch(rig, false);
  rig.updateWorldMatrix(true,true);
  inverse.copy(rig.matrixWorld).invert();
  let indexCount=0,radiusSq=0,changed=false;
  for(let i=0;i<b.sources.length;i++) {
    const mesh=b.sources[i],entry=b.compact[i];
    let visible=true;
    for(let m=mesh;m!==rig;m=m.parent)if(!m.visible&&!m.userData.batched){visible=false;break;}
    if(visible!==entry.visible){entry.visible=visible;changed=true;}
    if(!visible)continue;
    matrix.multiplyMatrices(inverse,mesh.matrixWorld);
    const attr=entry.data.attr;let n=entry.base*3;
    for(let j=0;j<attr.count;j++){
      pt.fromBufferAttribute(attr,j).applyMatrix4(matrix);
      b.positions[n++]=pt.x;b.positions[n++]=pt.y;b.positions[n++]=pt.z;
      radiusSq=Math.max(radiusSq,pt.lengthSq());
    }
    indexCount+=entry.data.index.length;
  }
  const geo=b.proxy.geometry;
  if(changed){let n=0;for(const entry of b.compact){if(!entry.visible)continue;const idx=entry.data.index;for(let j=0;j<idx.length;j++)b.indices[n++]=entry.base+idx[j];}geo.index.needsUpdate=true;}
  geo.setDrawRange(0,indexCount); geo.attributes.position.needsUpdate=true;
  geo.boundingSphere.center.set(0,0,0);
  geo.boundingSphere.radius=Math.sqrt(radiusSq)+1e-4;
  b.proxy.visible=indexCount>0;
}
