// Native exact Halden rail, deck and path, reused approved GLBs, quiet practice.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {imp} from './node-dom.mjs';
const P=await imp('halden-sanctuary-plan.js'),{buildSanctuaryGeometry}=await imp('halden-sanctuary.js'),{buildDistrict,DISTRICTS}=await imp('districts.js'),{chunk}=await imp('city.js'),{THREE}=await imp('core.js'),{createAssetLibrary}=await imp('asset-library.js'),{placeAssets}=await imp('asset-places.js');
const original=buildDistrict(DISTRICTS[0],{surfaceRoads:false}),halden=buildDistrict(DISTRICTS[0],{surfaceRoads:true}),court=buildSanctuaryGeometry();
const shell=court.group.children[0].children;
assert.equal(shell.length,2,'art stays in original lit and emissive batches');
const triangles=shell.reduce((n,m)=>n+m.geometry.index.count/3,0);
const buffers=shell.reduce((n,m)=>n+m.geometry.index.array.byteLength+Object.values(m.geometry.attributes).reduce((b,a)=>b+a.array.byteLength,0),0);
assert.ok(triangles<=22000&&buffers<=1024*1024,'court shell stays within 22k triangles and 1 MiB');
console.log('Court shell',triangles,'triangles',buffers,'bytes');
const hit=(boxes,x,z,r=.45)=>boxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<1.85&&b.y1>.25);
assert.ok(hit(original.boxes,232,40,.5),'original surveyed north barrier');assert.ok(!hit(halden.boxes,232,40,.5),'new gate is an actual rail opening');assert.ok(hit(halden.boxes,220,40,.5),'neighboring rail preserved');
assert.ok(hit(court.boxes,222.96,25.52,.15),'west wall lamp has a solid return');
// Sweep across the plane of each doorway. Inside the nave two existing
// columns flank the side routes, so walk around them on either side.
for(const s of [-1,1]){
  for(let i=-26;i<=26;i++){
    assert.ok(!hit(court.boxes,232+i/10,19+s*9),'front and rear width');
    assert.ok(!hit(court.boxes,232+s*8,19+i/10),'side door width');
  }
  for(const z of [17,21])for(let d=0;d<=10;d+=.1)assert.ok(!hit(court.boxes,232+s*d,z),'walk past side columns');
}
const world=[...halden.boxes,...court.boxes];assert.equal(chunk(0,0).boxes.length,0,'existing reserved Halden cell');
const points=[[232,88],[232,43.5],[232,31],[207,31],[207,30.9],[232,30.5],[232,8],[236,7.1],[244,7],[246,12],[250,11.1],[246,13],[245,30],[245,34]];
for(let i=1;i<points.length;i++){const [a,z]=points[i-1],[b,d]=points[i];for(let t=0;t<=1;t+=.01){const x=a+(b-a)*t,y=z+(d-z)*t;assert.ok(!hit(world,x,y),`route collision ${i} at ${x.toFixed(2)},${y.toFixed(2)}`);assert.ok(world.some(q=>x>q.x0&&x<q.x1&&y>q.z0&&y<q.z1&&Math.abs(q.y1)<.001)||Math.abs(y-40)<.01,`route lacks ground ${x},${y}`);}}
for(const p of halden.pads)assert.ok(!court.boxes.some(b=>b.x1>p.x-12&&b.x0<p.x+12&&b.z1>p.z-12&&b.z0<p.z+12),'existing pad clearance');
const lib=createAssetLibrary({fetcher:async url=>{const f=await readFile(new URL('../'+url.pathname.slice(1),import.meta.url));return {ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};},root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
const parent=new THREE.Group(),handles=new Set(),placed=placeAssets({parent,zone:'city',rows:P.SANCTUARY_MODELS,acquire:lib.get,manifest:lib.listing,provide:(_z,fn)=>{handles.add(fn);return()=>handles.delete(fn);}});placed.update(.1,{x:232,y:1,z:21});assert.equal(await placed.ready,P.SANCTUARY_MODELS.length);let draws=0,tri=0;placed.group.traverse(m=>{if(m.isMesh){draws++;tri+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});assert.ok(draws<=30&&tri<18000&&lib.usage().bytes<400000);const bytes=lib.usage().bytes;placed.update(.1,{x:2000,y:300,z:2000});assert.equal(placed.mounted,0);assert.equal(lib.usage().bytes,0);placed.dispose();assert.equal(handles.size,0);
const r=P.newQuietRound();assert.equal(P.quietTick(r,1,{distance:0,speed:0}),null);assert.ok(P.beginListening(r));assert.equal(P.quietTick(r,1,{distance:0,speed:1}),'interrupted');assert.equal(r.index,0);for(const s of P.QUIET_STATIONS){assert.ok(P.beginListening(r));assert.equal(P.quietTick(r,1,{distance:1,speed:0,paused:true}),null);assert.equal(r.held,0);let result=null;for(let i=0;i<40&&!result;i++)result=P.quietTick(r,.1,{distance:1,speed:0});assert.ok(result==='next'||result==='complete');}assert.ok(r.done);assert.equal(P.beginListening(r),false);assert.equal(P.newQuietRound().index,0);
console.log(`Listening Court: native connected route, preserved landing pads; ${draws} GLB draws / ${tri} tris / ${bytes} bytes; all leases evicted; repeatable and interruptible quiet intervals pass`);process.exit(0);
