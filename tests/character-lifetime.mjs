// Exact named native actor and lease path. Existing native authoring
// texture probe substitutes DataTexture for GPU transcoding, not the GLB rig.
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
const tURL=new URL('../js/vendor/three/build/three.module.min.js',import.meta.url).href,decoderURL=new URL('../js/asset-gltf.js',import.meta.url).href;
const wrapper=`import {decodeGltfAsset as decode} from ${JSON.stringify(decoderURL)};import {DataTexture} from ${JSON.stringify(tURL)};const probe={load(_url,onLoad){onLoad(new DataTexture(new Uint8Array([255,255,255,255]),1,1))}};export const decodeGltfAsset=(b,profile,opts)=>decode(b,profile,{...opts,textureLoader:probe});`;
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){if(s==='three')return {url:${JSON.stringify(tURL)},shortCircuit:true};if(s==='./asset-gltf.js'&&c.parentURL.endsWith('/js/asset-library.js'))return {url:'data:text/javascript,'+encodeURIComponent(${JSON.stringify(wrapper)}),shortCircuit:true};return next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)}),element=()=>({style:{},children:[],appendChild:noop,addEventListener:noop,setAttribute:noop,classList:{add:noop,remove:noop,toggle:noop},getContext:()=>ctx});
globalThis.document={createElement:element,getElementById:element,body:element(),head:element(),addEventListener:noop};globalThis.window=globalThis;globalThis.self=globalThis;globalThis.addEventListener=noop;globalThis.removeEventListener=noop;globalThis.matchMedia=()=>({matches:false,addEventListener:noop});globalThis.innerWidth=1280;globalThis.innerHeight=720;
const WHO=process.argv.includes('marsh')?'marsh':'odessa', SITE=WHO==='marsh'?'canopy':'halden';
let requests=[],pauseModel=false,beginPending,pendingSignal;
globalThis.fetch=async (u,options={})=>{
  requests.push(String(u));
  if(pauseModel&&String(u).includes('/characters/'+WHO+'.glb')){pendingSignal=options.signal;beginPending?.();await new Promise((_,reject)=>{if(pendingSignal.aborted)reject(pendingSignal.reason);else pendingSignal.addEventListener('abort',()=>reject(pendingSignal.reason),{once:true});});}
  try{return new Response(await readFile(new URL(u)))}catch(e){console.log('native fetch failed',String(u),e.code);return new Response(null,{status:404})}
};globalThis.VBTelemetry={capture:(where,e)=>console.log(where,e.message)};
const {G,THREE,V3}=await import('../js/core.js'),{roots}=await import('../js/world.js'),{DISTRICTS,buildDistrict}=await import('../js/districts.js'),{addNamed,initCrowd,updateCrowd}=await import('../js/crowd.js'),{disposeHeroBlade,makePerson,LOOKS,namedLook,figureMat}=await import('../js/people.js'),{assetResources}=await import('../js/asset-library.js');await import('../js/character-models.js');
const d=DISTRICTS.find(q=>q.id===SITE),b=buildDistrict(d,{surfaceRoads:true}),pl={id:d.id,zone:'city',x:(d.cx+.5)*320,y:d.y,z:(d.cz+.5)*320,folk:d.folk,seed:11,...b};roots.city.add(b.group);addNamed(pl);
// The lease counts below are Odessa's alone: her neighbours with figures of their own keep their built-in ones here.
for(const [id,m] of Object.entries(G.npcs))if(id!==WHO)m.group.userData.figure?.release();
const scene=new THREE.Scene();scene.add(roots.city);initCrowd(scene);const n=G.npcs[WHO],near=n.pos.clone().add(V3(0,0,3)),far=n.pos.clone().add(V3(0,0,300));const cam=new THREE.PerspectiveCamera(60,1,.1,1000);cam.position.copy(near).add(V3(0,1.6,0));cam.lookAt(n.pos);Object.assign(G,{cam,places:[],zone:'city',mode:'foot',flags:{},time:2,quality:0,player:null});const wait=ms=>new Promise(r=>setTimeout(r,ms));
const read=()=>({visible:n.group.visible,active:n.group.userData.figure?.active,asset:n.group.userData.figure?.asset,meshes:n.group.userData.figure?.meshes.length,resources:assetResources()});
const figure=n.group.userData.figure;
if(WHO==='marsh'){
  // storefronts.js deliberately uses this exact generic look for stall keepers.
  // It must retain the existing rigid body batch, not acquire Marsh's named model.
  const {syncNamedCivilian,clearNamedCivilian}=await import('../js/rig-batch.js');
  const generic=makePerson(LOOKS.marsh);
  assert.equal(generic.userData.figure,undefined,'anonymous borrowed Marsh look stays procedural');
  assert.equal(LOOKS.marsh.model,undefined);assert.equal(namedLook('marsh').model,'marsh');
  assert.equal(namedLook('odessa'),LOOKS.odessa,'all existing named look identities unchanged');
  const bodies=()=>{let count=0;generic.traverseVisible(m=>{if(m.isMesh&&m.material===figureMat)count++;});return count;};
  assert.equal(bodies(),13);assert.ok(syncNamedCivilian(generic),'existing anonymous keeper is batch eligible');
  assert.equal(bodies(),1);clearNamedCivilian(generic);assert.equal(bodies(),13,'generic keeper restores exact parts');
  assert.ok(figure,'actual named Canopy actor alone has a figure');
  assert.equal(syncNamedCivilian(n.group),null,'named streamed actor is never processed as a static rigid stall');
}
async function loadNear(){for(let i=0;i<150&&!figure.active;i++){updateCrowd(near,1/30);await wait(20)}assert.ok(figure.active,'native authored '+WHO+' loaded');}
const empty=()=>assert.deepEqual(assetResources(),{bytes:0,triangles:0,loading:0,queued:0,gpuBytes:0,resident:0,leases:0});
const watchDisposal=()=>{let n=0;figure.meshes[0].geometry.addEventListener('dispose',()=>n++);return ()=>n;};
await loadNear();const start=read();assert.equal(start.asset,WHO);if(WHO==='marsh')assert.equal(start.meshes,7,'actual named Marsh retains seven streamed meshes');assert.equal(start.resources.leases,1);assert.ok(start.active&&start.visible);const first=watchDisposal();
updateCrowd(far,.1);const away=read();assert.equal(away.visible,false);assert.equal(away.active,false);assert.equal(away.meshes,0);assert.equal(first(),1);assert.equal(n.group.userData.figure,figure);empty();
const count=requests.length;for(let i=0;i<5;i++)updateCrowd(far,.1);assert.equal(requests.length,count);assert.equal(first(),1);empty();
await loadNear();assert.equal(n.group.userData.figure,figure);assert.equal(assetResources().leases,1);const second=watchDisposal();
G.zone='space';updateCrowd(near,.1);const offworld=read();assert.equal(offworld.visible,false);assert.equal(offworld.active,false);assert.equal(second(),1);empty();
// A real model acquisition pending in the actual loader must be aborted on
// the same visibility transition; it may not reattach a hidden rig later.
G.zone='city';pauseModel=true;const started=new Promise(resolve=>{beginPending=resolve;});updateCrowd(near,.1);
await Promise.race([started,wait(5000).then(()=>{throw Error('model acquisition did not reach fetch');})]);assert.equal(assetResources().leases,1);updateCrowd(far,.1);assert.ok(pendingSignal.aborted,'visibility cancels pending acquisition');
for(let i=0;i<100&&assetResources().bytes>0;i++)await wait(10);empty();assert.equal(figure.active,false);assert.equal(figure.meshes.length,0);const afterAbort=requests.length;
for(let i=0;i<5;i++)updateCrowd(far,.1);assert.equal(requests.length,afterAbort);empty();pauseModel=false;
await loadNear();assert.equal(n.group.userData.figure,figure);assert.equal(assetResources().leases,1);const third=watchDisposal();const returned=read();assert.equal(returned.visible,true);
// Existing explicit terminal disposal and short handover warmth are unchanged.
disposeHeroBlade(n.group);disposeHeroBlade(n.group);assert.equal(n.group.userData.figure,undefined);await wait(3400);assert.equal(third(),1);empty();
console.log('ok native '+WHO+' lifetime',JSON.stringify({near:start,far:away,zone:offworld,return:returned,pendingAborted:pendingSignal.aborted,final:assetResources()}));
