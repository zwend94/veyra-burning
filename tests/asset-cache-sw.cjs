// Deterministic service-worker behavior with real streams/digest and Cache API
// semantics. The separate Chromium fixture exercises the actual browser API.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{webcrypto,createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),origin='https://fixture.invalid';
const asset=JSON.parse(fs.readFileSync(path.join(root,'assets/manifest.json'))).assets.find(x=>x.id==='witness-terminal');
const payload=fs.readFileSync(path.join(root,asset.path)),version=asset.sha256;
const hash=x=>createHash('sha256').update(x).digest('hex');
const basic=(body,opts)=>{const r=new Response(body,opts),clone=r.clone.bind(r);Object.defineProperty(r,'type',{value:'basic'});r.clone=()=>{const c=clone();Object.defineProperty(c,'type',{value:'basic'});return c;};return r;};
const key=req=>typeof req==='string'?req:req.url;
const stores=new Map(),caches={open:async n=>{
 if(!stores.has(n))stores.set(n,new Map());
 const m=stores.get(n);return {match:async k=>m.get(key(k))?.clone(),put:async(k,r)=>{const data=await r.arrayBuffer();m.set(key(k),basic(data,{status:r.status,headers:r.headers}));},delete:async k=>m.delete(key(k)),keys:async()=>[...m.keys()].map(url=>({url})),add:async k=>m.set(key(k),basic(payload))};
},keys:async()=>[...stores.keys()],delete:async n=>stores.delete(n)};
const events={};let calls=0,offline=false,bad=false,bytes=payload;
const self={location:{origin,href:origin+'/sw.js'},crypto:webcrypto,addEventListener:(n,f)=>events[n]=f,skipWaiting(){},clients:{claim(){}}};
vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),{self,caches,URL,Request,Response,Uint8Array,Promise,fetch:async()=>{calls++;if(offline)throw Error('offline');const b=Buffer.from(bytes);if(bad)b[b.length-1]^=1;return basic(b);}});
function fetchIt(url,cache='default'){let response;events.fetch({request:{url,cache,method:'GET'},respondWith(p){response=p;}});return response;}
(async()=>{
 const url=origin+'/'+asset.path+'?sha256='+version,c=await caches.open('veyra-glb-sha256-v1');
 assert.equal((await fetchIt(url)).status,200);assert.equal(calls,1);
 assert.equal((await fetchIt(url)).status,200);assert.equal(calls,1);
 offline=true;assert.equal((await fetchIt(url)).status,200);await assert.rejects(fetchIt(url,'reload'),/offline/);offline=false;
 bad=true;assert.equal((await fetchIt(url,'reload')).status,502);assert.equal((await fetchIt(url)).status,200);bad=false;
 await c.put(url,basic(Buffer.alloc(32)));assert.equal((await fetchIt(url)).status,200);
 const old=await caches.open('veyra-v1');await old.put(url.split('?')[0],basic(payload));await c.delete(url);
 offline=true;assert.equal((await fetchIt(url)).status,200);offline=false;
 bytes=Buffer.from(payload);bytes[bytes.length-1]^=1;const next=url.split('?')[0]+'?sha256='+hash(bytes);
 assert.equal((await fetchIt(next)).status,200);assert.ok(await c.match(url),'previous release remains available');
 bytes=Buffer.from(bytes);bytes[bytes.length-2]^=1;const third=url.split('?')[0]+'?sha256='+hash(bytes);
 assert.equal((await fetchIt(third)).status,200);assert.equal(await c.match(url),undefined,'third version evicts oldest only');assert.ok(await c.match(next));
 for(let i=0;i<256;i++)await c.put(origin+'/assets/props/probe-'+i+'.glb?sha256='+version,basic(Buffer.alloc(32)));
 assert.equal((await fetchIt(third,'reload')).status,200);assert.equal((await c.keys()).length,256);
 const fresh=origin+'/assets/props/no-store.glb?sha256='+hash(bytes);
 assert.equal((await fetchIt(fresh,'no-store')).status,200);assert.equal(await c.match(fresh),undefined);
 const large = Buffer.alloc(512*1024, 1);
 bytes=large;
 const production=origin+'/assets/ships/large.glb?sha256='+hash(bytes);
 assert.equal((await fetchIt(production)).status,200,'larger production GLB verified online');
 assert.equal(await c.match(production),undefined,'disk cache still bounded by original per-entry allowance');
 bytes=Buffer.alloc(1024*1024+4, 1);
 assert.equal((await fetchIt(origin+'/assets/ships/too-large.glb?sha256='+hash(bytes))).status,502);
 bytes=Buffer.from(payload);bytes[bytes.length-1]^=1;bytes[bytes.length-2]^=1;
 assert.equal(fetchIt(origin+'/telemetry-config.json'),undefined);assert.equal(fetchIt(origin+'/speed-insights-config.json'),undefined);
 // Offline warming must not populate unchecked model bytes or monitoring JSON.
 let wait;events.message({data:{keep:[fresh,origin+'/speed-insights-config.json',origin+'/index.html']},waitUntil(p){wait=p;}});await wait;
 assert.equal(await old.match(fresh),undefined);assert.ok(await c.match(fresh),'pre-control versioned assets warm only the verified cache');assert.equal(await old.match(origin+'/speed-insights-config.json'),undefined);assert.ok(await old.match(origin+'/index.html'));
 console.log(JSON.stringify({checks:'passed',firstNetworkRequests:1,repeatNetworkRequests:0,versionCap:2,entryCap:256,offlineLegacy:true,corruptRecovery:true}));
})().catch(e=>{console.error(e);process.exitCode=1;});
