// Build the independent pinned native city/actor corpus and its legacy proof
// before exercising only previously hidden static detail. No source assets or
// render thresholds are changed in this test.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
await import('./native-figure-buffers.mjs');
const {G}=await import('../js/core.js'),{roots}=await import('../js/world.js');
const {createStaticDormancy}=await import('../js/static-buffers.js');
const {createCityDetailResidency}=await import('../js/city-detail-residency.js');
if(typeof ArrayBuffer.prototype.transfer==='function'){
 const places=G.places.filter(p=>p.zone==='city'&&p.group),scene=roots.city;
 const detail=places.filter(p=>p.group.userData.detail),halden=places.find(p=>p.id==='halden');
 const point=p=>p.pos??p;
 const hash=()=>{
  const h=createHash('sha256'),seen=new Set();
  scene.traverse(o=>{if(!o.geometry||seen.has(o.geometry))return;seen.add(o.geometry);
   for(const [name,a] of [...Object.entries(o.geometry.attributes),['index',o.geometry.index]])if(a){assert(a.array.length>0,'visible/full restoration never leaves empty source');h.update(name).update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));}
  });return h.digest('hex');
 };
 const before=hash(),collisions=JSON.stringify(places.map(p=>[p.id,p.boxes,p.nodes,p.links]));
 let seq=0,clock=0,offworld=false;const ticks=new Map();
 const options={releaseGpu:g=>g.dispose(),schedule:f=>(ticks.set(++seq,f),seq),cancel:id=>ticks.delete(id)};
 const cache=createCityDetailResidency({archiveFor:allowed=>createStaticDormancy({...options,canSuspend:()=>!offworld&&allowed()}),now:()=>clock});
 const flush=async()=>{for(let n=0;ticks.size&&n<50000;n++){const [k,f]=ticks.entries().next().value;ticks.delete(k);f();}assert.equal(ticks.size,0);await Promise.resolve();};
 function visibility(eye){
  for(const p of detail){const q=point(p);p.group.userData.detail.visible=Math.hypot(q.x-eye.x,q.y-eye.y,q.z-eye.z)<700;}
 }
 async function tick(eye,extras={}){visibility(eye);clock+=250;cache.tick({places,eye,scene,...extras});cache.beforeDraw();await flush();}
 for(let i=0;i<60;i++)await tick(point(halden));
 const measured=cache.stats(),saving=measured.originalBytes-measured.archiveBytes;
 assert(saving>=5*1048576,'meaningful actual city detail savings around Halden, not theoretical raw capacity');
 assert.equal(cache.stats().visibleRecoveries,0);
 for(const p of detail)if(p.group.userData.detail.visible)p.group.userData.detail.traverse(o=>{if(o.geometry)for(const a of Object.values(o.geometry.attributes))assert(a.array.length>0);});
 // Boost-aware prefetch anticipates normal flight before changing visibility.
 for(let i=0;i<20;i++)await tick(point(halden),{ground:false,speed:240,flightBoost:240});
 const canopy=places.find(p=>p.id==='canopy'),toward=point(canopy),start=point(halden);
 for(let i=1;i<=24;i++){const f=i/24;await tick({x:start.x+(toward.x-start.x)*f,y:start.y+(toward.y-start.y)*f,z:start.z+(toward.z-start.z)*f},{ground:false,speed:240,flightBoost:240});}
 assert.equal(cache.stats().visibleRecoveries,0,'ordinary high speed approach prefetched before first visible frame');
 // A sudden direct recover to an archived place restores on the first
 // visible frame, without changing visibility or exposing compressed data.
 for(let i=0;i<60;i++)await tick(point(canopy));
 visibility(point(halden));cache.beforeDraw();
 assert(halden.group.userData.detail.visible);
 halden.group.userData.detail.traverse(o=>{if(o.geometry)for(const a of Object.values(o.geometry.attributes))assert(a.array.length>0);});
 // Quiesce local work before the global offworld archive takes remaining
 // live arrays. Two archives never own the same transferred backing.
 offworld=true;
 const global=createStaticDormancy({...options,canSuspend:()=>offworld});const local=cache.stats();cache.transferInto(global);
 assert.equal(cache.stats().attributes,0);assert.equal(global.stats().originalBytes,local.originalBytes);assert.equal(global.stats().archiveBytes,local.archiveBytes);
 global.suspend(places.map(p=>p.group),scene,{extend:true});await flush();
 assert(global.stats().originalBytes-global.stats().archiveBytes>=20*1048576, "unchanged whole-city backing witness");offworld=false;global.resume();
 for(const p of detail)p.group.userData.detail.visible=true;
 cache.beforeDraw();assert.equal(cache.stats().attributes,0);assert.equal(hash(),before);
 assert.equal(JSON.stringify(places.map(p=>[p.id,p.boxes,p.nodes,p.links])),collisions,'original collision and navigation remain exact');
 console.log('Native existing city detail residency '+JSON.stringify({...measured,saving,actualRestore:cache.stats()}));
}
