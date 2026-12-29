// Loader for the repository's deliberately narrow GLB profile. This is not a
// general glTF importer. Standard exported GLBs also work in a full loader.
import * as T from './vendor/three/build/three.module.min.js';
import { acquireAssetVariant } from './asset-variants.js';
import { ASSET_QUALITY } from './asset-quality.js';
import './regional-asset-variants.js';
import { finishProfile, canFinish, applyRigidFinish } from './surface-finish.js';

const CAP=256*1024,MAX_NODES=48,WIDTH={SCALAR:1,VEC3:3,VEC4:4},MATERIALS=3;
// A larger manifest is metadata only. Models remain lazy and ref-counted;
// cap both resident distinct models and clone leases (including in-flight loads).
export const ASSET_LIMITS=Object.freeze({registry:256,manifestBytes:1024*1024,resident:64,leases:256,concurrentLoads:4,loadTimeoutMs:30000});
const MiB=1024*1024;
// Tighter than the resident count alone on phones and low-memory devices. Counts
// the file bytes and triangles of distinct models; instances share geometry.
export function memoryBudget(){
  const small=(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)||
    (typeof navigator!=='undefined'&&navigator.deviceMemory<=4);
  return small?{bytes:8*MiB,triangles:150000}:{bytes:24*MiB,triangles:400000};
}
async function readManifest(r){
  const advertised=Number(r.headers?.get('content-length')||0);
  ok(!advertised||advertised<=ASSET_LIMITS.manifestBytes,'manifest byte limit');
  if(!r.body?.getReader){
    // Non-streaming test adapters and older clients.
    if(!r.text)return r.json();
    const text=await r.text();ok(new TextEncoder().encode(text).byteLength<=ASSET_LIMITS.manifestBytes,'manifest byte limit');
    return JSON.parse(text);
  }
  const reader=r.body.getReader(),decoder=new TextDecoder(),parts=[];let bytes=0;
  try{
    for(;;){
      const {done,value}=await reader.read();if(done)break;
      bytes+=value.byteLength;
      if(bytes>ASSET_LIMITS.manifestBytes){await reader.cancel();err('manifest byte limit');}
      parts.push(decoder.decode(value,{stream:true}));
    }
    parts.push(decoder.decode());return JSON.parse(parts.join(''));
  }finally{reader.releaseLock();}
}
const ROOT=new URL('../',import.meta.url);
const HASH=/^[a-f0-9]{64}$/;
export async function matchesAssetHash(buffer,hash){
  if(!globalThis.crypto?.subtle||!HASH.test(hash))return false;
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));
  return Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')===hash;
}
const err=m=>{throw new Error('Asset profile: '+m);};
const ok=(cond,m)=>{if(!cond)err(m);};
const arr=(value,max,name)=>{ok(Array.isArray(value)&&value.length<=max,name);return value;};
const int=(value,lo,hi)=>Number.isInteger(value)&&value>=lo&&value<=hi;
const finite=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
const noKeys=(o,keys)=>Object.keys(o).every(k=>keys.includes(k));

export function inspectLibraryGLB(buffer) {
  ok(buffer instanceof ArrayBuffer&&int(buffer.byteLength,32,CAP),'file size');
  const view=new DataView(buffer);
  const at=(n)=>view.getUint32(n,true);
  ok(at(0)===0x46546c67&&at(4)===2&&at(8)===buffer.byteLength,'GLB header');
  const jsonLength=at(12),binAt=20+jsonLength;
  ok(jsonLength%4===0&&binAt+8<=buffer.byteLength&&at(16)===0x4e4f534a,'JSON chunk');
  const binLength=at(binAt);
  ok(binLength%4===0&&at(binAt+4)===0x004e4942&&binAt+8+binLength===buffer.byteLength,'BIN chunk');
  const j=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(buffer,20,jsonLength)));
  ok(j&&j.asset?.version==='2.0'&&noKeys(j,['asset','scene','scenes','nodes','meshes','materials','extensionsUsed','accessors','bufferViews','buffers','animations']),'unsupported document fields');
  ok(!j.extensionsUsed||(j.extensionsUsed.length===1&&j.extensionsUsed[0]==='KHR_materials_unlit'),'extensions');
  ok(j.scene===0&&j.scenes?.length===1&&j.scenes[0].nodes?.length===1&&j.scenes[0].nodes[0]===0,'scene');
  ok(j.buffers?.length===1&&noKeys(j.buffers[0],['byteLength'])&&int(j.buffers[0].byteLength,binLength-3,binLength),'external or invalid buffer');
  const vb=arr(j.bufferViews,512,'buffer views');
  for(const v of vb)ok(v.buffer===0&&int(v.byteOffset,0,binLength)&&int(v.byteLength,1,binLength)&&v.byteOffset%4===0&&v.byteOffset+v.byteLength<=j.buffers[0].byteLength&&noKeys(v,['buffer','byteOffset','byteLength','target']),'buffer layout');
  const aa=arr(j.accessors,512,'accessors');
  const access=aa.map(a=>{
    const w=WIDTH[a.type],v=vb[a.bufferView],s=a.componentType===5126?4:a.componentType===5123?2:0;
    // The only normalised data allowed is 16-bit RGBA vertex colour.
    ok(w&&v&&s&&noKeys(a,['bufferView','componentType','count','type','min','max','normalized'])&&int(a.count,1,65535)&&w*s*a.count===v.byteLength&&(a.normalized===undefined||a.normalized===true&&s===2&&a.type==='VEC4'),'accessor');
    const off=binAt+8+v.byteOffset,n=a.count*w;
    const values=s===4?new Float32Array(buffer,off,n):new Uint16Array(buffer,off,n);
    if(s===4)for(const x of values)ok(Number.isFinite(x),'non-finite value');
    return {a,values};
  });
  function get(i,type,ct) {
    const v=access[i];
    ok(v&&v.a.type===type&&v.a.componentType===ct,'accessor type');
    return v;
  }
  const materials=arr(j.materials,MATERIALS,'materials');
  for(const m of materials)ok(noKeys(m,['name','pbrMetallicRoughness','extensions'])&&m.pbrMetallicRoughness&&noKeys(m.pbrMetallicRoughness,['baseColorFactor','metallicFactor','roughnessFactor'])&&finite(m.pbrMetallicRoughness.baseColorFactor,4)&&m.pbrMetallicRoughness.baseColorFactor.every(x=>x===1)&&[m.pbrMetallicRoughness.metallicFactor,m.pbrMetallicRoughness.roughnessFactor].every(x=>x>=0&&x<=1)&&(!m.extensions||Object.keys(m.extensions).length===1&&m.extensions.KHR_materials_unlit),'material or texture reference');
  let triangles=0,draws=0;
  const meshes=arr(j.meshes,MAX_NODES,'meshes');
  for(const mesh of meshes)for(const p of arr(mesh.primitives,MATERIALS,'primitives')){
    ok(noKeys(p,['attributes','indices','material'])&&noKeys(p.attributes,['POSITION','NORMAL','COLOR_0'])&&int(p.material,0,materials.length-1),'primitive');
    const count=get(p.attributes.POSITION,'VEC3',5126).a.count;
    // Normals may be left out: the faces then shade flat.
    if(p.attributes.NORMAL!==undefined)ok(get(p.attributes.NORMAL,'VEC3',5126).a.count===count,'attribute length');
    const colour=access[p.attributes.COLOR_0]?.a.normalized?get(p.attributes.COLOR_0,'VEC4',5123):get(p.attributes.COLOR_0,'VEC3',5126);
    ok(colour.a.count===count,'attribute length');
    const iv=get(p.indices,'SCALAR',5123).values;ok(iv.length%3===0,'triangle index length');
    for(const i of iv)ok(i<count,'triangle index range');
    triangles+=iv.length/3;draws++;
  }
  const nodes=arr(j.nodes,MAX_NODES,'nodes'),seen=new Set(),used=new Set();
  function visit(id,depth) {
    ok(int(id,0,nodes.length-1)&&!seen.has(id)&&depth<=8,'node tree');seen.add(id);
    const n=nodes[id];ok(noKeys(n,['name','translation','children','mesh'])&&(!n.translation||finite(n.translation,3)),'node properties');
    if(n.mesh!=null){ok(int(n.mesh,0,meshes.length-1)&&!used.has(n.mesh),'mesh reference');used.add(n.mesh);}
    for(const child of arr(n.children??[],MAX_NODES,'children'))visit(child,depth+1);
  }
  visit(0,0);ok(seen.size===nodes.length&&used.size===meshes.length&&triangles<=6000&&draws<=10,'geometry budget or unknown nodes');
  for(const a of arr(j.animations??[],4,'animations')){
    ok(typeof a.name==='string'&&a.name.length<=48,'animation name');
    arr(a.samplers,MAX_NODES,'samplers');
    for(const c of arr(a.channels,MAX_NODES,'animation channels')){
      const q=c.target?.path==='rotation';
      ok((q||c.target?.path==='translation')&&int(c.target.node,0,nodes.length-1),'animation target');
      const s=a.samplers[c.sampler];ok(s&&s.interpolation==='LINEAR','animation interpolation');
      const times=get(s.input,'SCALAR',5126).values,output=get(s.output,q?'VEC4':'VEC3',5126);
      ok(times.length>1&&times[0]>=0&&output.a.count===times.length&&times.at(-1)<=20,'animation samples');
      for(let i=1;i<times.length;i++)ok(times[i]>times[i-1],'animation order');
      if(q)for(let i=0;i<output.values.length;i+=4)ok(Math.abs(Math.hypot(...output.values.subarray(i,i+4))-1)<.002,'rotation value');
    }
  }
  return {j,access,triangles,draws};
}

export function decodeLibraryGLB(buffer,profile=null) {
  const {j,access,triangles,draws}=inspectLibraryGLB(buffer);
  const made=new Map();
  function material(index,flat) {
    const m=j.materials[index],unlit=!!m.extensions,key=index+(flat&&!unlit?':flat':'');
    let built=made.get(key);
    if(!built){
      built=unlit?new T.MeshBasicMaterial({vertexColors:true}):
        new T.MeshStandardMaterial({vertexColors:true,flatShading:flat,metalness:m.pbrMetallicRoughness.metallicFactor,roughness:m.pbrMetallicRoughness.roughnessFactor});
      built.name=m.name??'';
      if(!unlit&&canFinish(profile,m))applyRigidFinish(built,profile);
      made.set(key,built);
    }
    return built;
  }
  const geometries=new Set();
  const nodes=j.nodes.map((n,i)=>{
    const object=new T.Group();object.name='assetNode_'+i;object.userData.part=n.name;
    if(n.translation)object.position.fromArray(n.translation);
    if(n.mesh!=null)for(const p of j.meshes[n.mesh].primitives){
      const g=new T.BufferGeometry();geometries.add(g);
      for(const [attribute,role] of [['position','POSITION'],['normal','NORMAL'],['color','COLOR_0']]){
        if(p.attributes[role]===undefined)continue;
        const {a,values}=access[p.attributes[role]];
        g.setAttribute(attribute,new T.BufferAttribute(values,WIDTH[a.type],!!a.normalized));
      }
      g.setIndex(new T.BufferAttribute(access[p.indices].values,1));g.computeBoundingSphere();
      object.add(new T.Mesh(g,material(p.material,p.attributes.NORMAL===undefined)));
    }
    return object;
  });
  j.nodes.forEach((n,i)=>n.children?.forEach(c=>nodes[i].add(nodes[c])));
  const animations=(j.animations??[]).map(a=>new T.AnimationClip(a.name,-1,a.channels.map(c=>{
    const s=a.samplers[c.sampler],q=c.target.path==='rotation',Track=q?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
    return new Track(nodes[c.target.node].name+(q?'.quaternion':'.position'),access[s.input].values,access[s.output].values);
  })));
  let disposed=false;
  return {scene:nodes[0],animations,triangles,draws,dispose(){if(disposed)return;disposed=true;for(const g of geometries)g.dispose();for(const m of made.values())m.dispose();}};
}

export function createAssetLibrary({fetcher=fetch,root=ROOT,budget=memoryBudget()}={}) {
  const entries=new Map(),waiting=[],held={bytes:0,triangles:0};
  let manifest,leases=0,loading=0;
  // A few downloads and decodes at a time; the rest wait their turn.
  async function inTurn(work){
    if(loading>=ASSET_LIMITS.concurrentLoads)await new Promise(go=>waiting.push(go));
    else loading++;
    try{return await work();}
    finally{const next=waiting.shift();if(next)next();else loading--;}
  }
  async function listing() {
    manifest??=(async()=>{
      const r=await fetcher(new URL('assets/manifest.json',root));ok(r.ok,'manifest unavailable');
      const v=await readManifest(r);
      ok(v?.version===1&&Array.isArray(v.assets)&&v.assets.length<=ASSET_LIMITS.registry,'manifest version or count');
      const ids=new Set();
      for(const a of v.assets){ok(a&&typeof a.id==='string'&&a.id.length>0&&a.id.length<=80&&!ids.has(a.id),'manifest asset id');ids.add(a.id);}
      return v.assets;
    })().catch(e=>{manifest=null;throw e;});
    return manifest;
  }
  async function get(id) {
    ok(leases<ASSET_LIMITS.leases,'asset lease limit');
    let entry=entries.get(id);
    if(!entry){
      ok(entries.size<ASSET_LIMITS.resident,'resident asset limit');
      entry={refs:0};entry.promise=(async()=>{
        const info=(await listing()).find(a=>a.id===id&&a.format==='glb');
        ok(info&&/^assets\/[a-z-]+\/[a-z0-9-]+\.glb$/.test(info.path)&&HASH.test(info.sha256)&&int(info.bytes,32,CAP)&&int(info.triangles,0,6000),'unknown model or path');
        ok(held.bytes+info.bytes<=budget.bytes&&held.triangles+info.triangles<=budget.triangles,'asset memory budget');
        held.bytes+=info.bytes;held.triangles+=info.triangles;entry.held=info;
        return inTurn(async()=>{
          const legacy=new URL(info.path,root),url=new URL(legacy);
          url.searchParams.set('sha256',info.sha256);
          const signal=AbortSignal.timeout?.(ASSET_LIMITS.loadTimeoutMs);
          async function checked(address,cache){
            const r=await fetcher(address,{signal,...(cache?{cache}:{})});ok(r.ok,'model unavailable');
            const b=await r.arrayBuffer();ok(b.byteLength===info.bytes,'manifest size mismatch');
            ok(await matchesAssetHash(b,info.sha256),'manifest digest mismatch');
            return b;
          }
          let b;
          try{b=await checked(url);}
          catch(failure){
            // A pre-upgrade offline worker may only have the unversioned copy.
            // Accept it solely after the current manifest's exact digest check.
            if(typeof navigator!=='undefined'&&navigator.onLine===false)b=await checked(legacy);
            else if(/manifest (?:digest|size) mismatch/.test(failure.message))b=await checked(url,'reload');
            else throw failure;
          }
          const decoded=decodeLibraryGLB(b,finishProfile(info));
          if(decoded.triangles!==info.triangles||decoded.draws!==info.draws){decoded.dispose();err('manifest geometry mismatch');}
          return decoded;
        });
      })();
      entries.set(id,entry);
    }
    entry.refs++;leases++;
    function remove(decoded){
      leases--;
      if(--entry.refs===0){
        entries.delete(id);decoded?.dispose();
        if(entry.held){held.bytes-=entry.held.bytes;held.triangles-=entry.held.triangles;}
      }
    }
    let decoded;try{decoded=await entry.promise;}catch(e){remove();throw e;}
    let scene;try{scene=decoded.scene.clone(true);}catch(e){remove(decoded);throw e;}
    let released=false;
    return {scene,animations:decoded.animations,triangles:decoded.triangles,draws:decoded.draws,
      release(){if(released)return;released=true;scene.removeFromParent();remove(decoded);}};
  }
  return {get,listing,usage:()=>({...held,loading,queued:waiting.length})};
}
const library=createAssetLibrary();
export const acquireAsset=id=>library.get(id).catch(e=>{globalThis.VBTelemetry?.capture('asset-load',e);throw e;});
export const assetManifest=()=>library.listing();

// Variants use the same bounded, reference-counted model leases as native assets.
export { registerAssetVariant, assetVariant, assetVariants } from './asset-variants.js';
export const acquireVariant = (id, options) => acquireAssetVariant(id, acquireAsset, {...options, listing:assetManifest});

// Placement systems can keep their existing source IDs, transforms and caps.
export function acquireRegional(variants, acquire = acquireAsset, options) {
  return id => {
    // Placement owns its distance-based, approved quality geometry. Look up
    // the regional finish by canonical family while retaining the selected GLB.
    const family = Object.keys(ASSET_QUALITY).find(key =>
      ASSET_QUALITY[key].medium === id || ASSET_QUALITY[key].high === id);
    const canonical = family ?? id;
    if (!Object.hasOwn(variants, canonical)) return acquire(id);
    const quality = typeof options?.quality === 'function' ? options.quality() : options?.quality;
    return acquireAssetVariant(variants[canonical], acquire, {listing:assetManifest,...options,quality, selectedQualityAsset:family ? id : undefined});
  };
}
