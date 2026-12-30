// Deterministic metadata scalability proof. Synthetic rows are never fetched as models.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { ASSET_LIMITS, createAssetLibrary, fetchManifestShard } from '../js/asset-library.js';
const {assets:source}=JSON.parse(await readFile(new URL('../assets/manifest.json',import.meta.url),'utf8'));
assert.ok(source.length>0&&source.length<=ASSET_LIMITS.registry);
const real=source.find(a=>a.id==='witness-terminal')??source.find(a=>a.format==='glb');
assert.ok(real,'a native base model is required to prove explicit demand and cleanup');
const root=new URL('https://fixture.invalid/'), assetsRoot=new URL('assets/',root), requests=[];
const filler=(n,tag)=>Array.from({length:n},(_,i)=>({...real,id:`scale-${tag}-${i}`,path:`assets/props/scale-${tag}-${i}.glb`}));
const base=[...source,...filler(ASSET_LIMITS.registry-source.length,'base')];
const payloads=new Map(), rows=[];
for(const tag of 'abcdefghij'){
 const assets=filler(tag==='j'?2:256,tag),file=`manifest-scale${tag}.json`, raw=Buffer.from(JSON.stringify({version:1,assets}));
 assert.ok(assets.length<=ASSET_LIMITS.registry&&raw.length<=ASSET_LIMITS.manifestBytes);
 const descriptor={file,bytes:raw.length,sha256:createHash('sha256').update(raw).digest('hex')};
 rows.push(descriptor);payloads.set(file,raw);
}
const baseRaw=Buffer.from(JSON.stringify({version:1,assets:base,shards:rows}));assert.ok(baseRaw.length<=ASSET_LIMITS.manifestBytes);
const fetcher=async u=>{requests.push(u.pathname);if(u.pathname==='/assets/manifest.json')return new Response(baseRaw);const b=payloads.get(u.pathname.split('/').pop());if(b)return new Response(b);if(u.pathname==='/'+real.path)return new Response(await readFile(new URL('..'+u.pathname,import.meta.url)));throw Error('unexpected binary '+u.pathname);};
const lib=createAssetLibrary({root,fetcher,budget:{bytes:24<<20,triangles:400000}});
assert.equal((await lib.listing()).length,256);
const downloaded=await Promise.all(rows.map(async row=>fetchManifestShard(assetsRoot,await lib.shardDescriptor(row.file),fetcher)));
const results=await Promise.allSettled([...downloaded,downloaded.at(-1)].map(shard=>lib.addShard(shard)));
assert.equal(results.filter(r=>r.status==='fulfilled').length,10);
assert.equal(results.filter(r=>r.status==='rejected').length,1);
assert.match(results.find(r=>r.status==='rejected').reason.message,/manifest asset id/,'concurrent duplicate refuses without partial publication');
const all=await lib.listing();assert.equal(all.length,2562);assert.equal(new Set(all.map(x=>x.id)).size,2562);
const unchanged=JSON.stringify(all);for(const invalid of [[...filler(1,'collision'),base[0]], [{...base[0],id:'local-dup'},{...base[0],id:'local-dup'}],filler(257,'oversize'),[{...base[0],id:'too-large',note:'x'.repeat(ASSET_LIMITS.manifestBytes)}]]){
 await assert.rejects(lib.addShard(invalid),/manifest (?:asset id|shard limit)/);assert.equal(JSON.stringify(await lib.listing()),unchanged);
}
await assert.rejects(fetchManifestShard(assetsRoot,{file:'manifest-oversize.json',bytes:ASSET_LIMITS.manifestBytes+1,sha256:'a'.repeat(64)},fetcher),/shard descriptor/);
const before={usage:lib.usage(),resources:lib.resources()};assert.deepEqual(before,{usage:{bytes:0,triangles:0,loading:0,queued:0},resources:{gpuBytes:0,resident:0,leases:0}});
assert.equal(requests.length,11);assert.ok(requests.every(x=>x.endsWith('.json')));assert.deepEqual(ASSET_LIMITS,{registry:256,manifestBytes:1048576,resident:64,leases:256,concurrentLoads:4,loadTimeoutMs:30000});
const asset=await lib.get(real.id);assert.equal(asset.triangles,real.triangles);assert.equal(lib.resources().leases,1);assert.equal(requests.length,12);asset.release();assert.deepEqual(lib.resources(),before.resources);
console.log(JSON.stringify({base:256,extraRows:rows.map((r,i)=>i===9?2:256),rows:all.length,unique:new Set(all.map(a=>a.id)).size,baseBytes:baseRaw.length,shardBytes:rows.map(a=>a.bytes),largest:Math.max(baseRaw.length,...rows.map(a=>a.bytes)),limits:ASSET_LIMITS,before,requests:requests.length,transactionalRejections:6,explicitRealGLB:real.id,afterRelease:lib.resources()}));
