// Actual existing Ashwater cistern placement, regional finish, compatibility,
// quality leases and repeated teardown. Low source hash remains canonical.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js',import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true,construct:()=>any()});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),localStorage:{getItem:()=>null,setItem:noop}});
const {THREE,V3}=await import('../js/core.js'),{KHARUUN_PLACES}=await import('../js/khdressing.js'),{height}=await import('../js/khland.js');
const {placeAssets}=await import('../js/asset-places.js'),{createAssetLibrary,acquireRegional}=await import('../js/asset-library.js'),{KHARUUN_VARIANTS}=await import('../js/regional-asset-variants.js'),{ASSET_QUALITY,compatibleQualityAsset,qualityAssetId}=await import('../js/asset-quality.js');
const root=new URL('../',import.meta.url);
const fetcher=async url=>{const f=await readFile(new URL(url.pathname.slice(1),root));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};};
const library=createAssetLibrary({fetcher,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
const id='kharuun-cistern',family=ASSET_QUALITY[id],row=KHARUUN_PLACES.find(r=>r.id===id);assert.deepEqual(row.at,[-45,42]);
const m=await library.listing(),profiles=[id,family.medium,family.high].map(k=>m.find(a=>a.id===k));assert.ok(profiles.every(Boolean));
const [base,medium,high]=profiles;assert.equal(createHash('sha256').update(await readFile(new URL(base.path,root))).digest('hex'),'8cafcc9515c01dc07a63d1efd01f4a4b8b08d0c9cc7663500650ad544c2b8b27');
assert.deepEqual(profiles.map(a=>[a.triangles,a.draws,a.bytes]),[[470,3,17524],[882,3,30560],[1610,3,55732]]);
assert.ok(compatibleQualityAsset(base,medium)&&compatibleQualityAsset(base,high));
assert.equal(qualityAssetId(id,0,5),id);assert.equal(qualityAssetId(id,1,5),family.medium);assert.equal(qualityAssetId(id,2,5),family.high);assert.equal(qualityAssetId(id,3,5),family.high);
const [x,z]=row.at,eye=V3(x,height(x,z)+1.7,z+7),parent=new THREE.Group(),providers=new Set();
const acquire=acquireRegional(KHARUUN_VARIANTS,library.get,{listing:library.listing});
let q=0;const placed=placeAssets({parent,zone:'kharuun',rows:[row],ground:height,quality:()=>q,provide:(zone,fn)=>{assert.equal(zone,'kharuun');providers.add(fn);return()=>providers.delete(fn);},manifest:library.listing,acquire:async selected=>{const lease=await acquire(selected);assert.equal(lease.sourceId,selected);assert.equal(lease.variant.id,KHARUUN_VARIANTS[id]);return lease;}});
const solid=()=>{const b=[];for(const f of providers)f(x,z,3,b);return b;},current=()=>placed.group.children[0];
placed.update(0,eye);await placed.ready;const at=current().position.clone(),collider=solid();assert.equal(collider.length,1);assert.equal(current().userData.placementId,id);
for(const [quality,selected]of [[1,medium],[2,high],[0,base],[3,high],[0,base]]){
 const previous=current(),materials=new Set(),geometries=new Set();previous.traverse(o=>{if(o.isMesh){materials.add(o.material);geometries.add(o.geometry);}});
 let md=0,gd=0;for(const o of materials)o.addEventListener('dispose',()=>md++);for(const o of geometries)o.addEventListener('dispose',()=>gd++);
 q=quality;placed.update(0,eye);assert.equal(current(),previous);assert.deepEqual(solid(),collider);await placed.ready;
 const now=current();assert.equal(now.userData.assetVariantId,selected.id);assert.equal(now.userData.placementId,id);assert.deepEqual(now.position,at);assert.deepEqual(solid(),collider);
 assert.equal(placed.group.children.length,1);assert.equal(library.usage().bytes,selected.bytes);assert.equal(library.usage().triangles,selected.triangles);
 assert.equal(previous.parent,null);assert.equal(md,materials.size);assert.equal(gd,geometries.size);
}
q=2;placed.update(0,eye);await placed.ready;const highCurrent=current();
placed.update(0,V3(x+70,eye.y,z));await placed.ready;assert.equal(current().userData.assetVariantId,id);assert.equal(highCurrent.parent,null);assert.deepEqual(solid(),collider);
placed.update(0,V3(x+1500,eye.y,z));assert.equal(placed.mounted,0);assert.equal(library.usage().bytes,0);assert.equal(solid().length,0);placed.dispose();placed.dispose();assert.equal(parent.children.length,0);assert.equal(providers.size,0);
console.log('PASS current native cistern row/quality/regional lease/footprint/disposal',JSON.stringify({row,profiles:profiles.map(a=>({id:a.id,triangles:a.triangles,bytes:a.bytes,draws:a.draws,boundsM:a.boundsM})),collider}));
