import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js',import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':any(),apply:()=>any(),set:()=>true,construct:()=>any()});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),localStorage:{getItem:()=>null,setItem:noop}});
const {THREE,V3}=await import('../js/core.js'),{buildCapital}=await import('../js/capitals.js'),{createAssetLibrary}=await import('../js/asset-library.js'),{placeAssets,placedBoxes,collisionOf}=await import('../js/asset-places.js'),{createCinderCrew,cinderCrewRows,CINDER_CREW}=await import('../js/cinder-crew.js');
const root=new URL('../',import.meta.url),fetcher=async url=>{const f=await readFile(new URL(url.pathname.slice(1),root));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};};
const lib=createAssetLibrary({fetcher,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}}),list=await lib.listing(),parent=new THREE.Group();
const b=buildCapital('station'),pos=V3(400,300,-1400),p={id:'cinder',y:pos.y+b.dock.floorY,cap:{pos,dock:b.dock}};
const rows=cinderCrewRows(p),ship=rows[0],manifest=list.find(x=>x.id===ship.id);
assert.equal(rows.length,3);assert.ok(rows.every(r=>list.some(x=>x.id===r.id)));
const overlap=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0&&a.z0<b.z1&&a.z1>b.z0;
const solid=placedBoxes(collisionOf(manifest),[ship.at[0],ship.y,ship.at[1]],ship.turn)[0];
const boxes=b.boxes.map(q=>({...q,x0:q.x0+pos.x,x1:q.x1+pos.x,y0:q.y0+pos.y,y1:q.y1+pos.y,z0:q.z0+pos.z,z1:q.z1+pos.z}));
assert.ok(!boxes.some(q=>overlap(q,solid)),'native freighter bounds clear dock geometry');
for(const [x,y,z]of b.dock.pads){
 const pad={x0:pos.x+x-10,x1:pos.x+x+10,y0:p.y,y1:p.y+25,z0:pos.z+z-10,z1:pos.z+z+10};
 assert.ok(!overlap(pad,solid),'all three established landing circles are clear');
}
for(const row of rows.slice(1)){
 const r={x0:row.at[0]-.8,x1:row.at[0]+.8,y0:row.y,y1:row.y+2,z0:row.at[1]-.8,z1:row.at[1]+.8};
 assert.ok(!boxes.some(q=>overlap(q,r))&&!overlap(r,solid),'actor prompt on walkable floor outside ship');
 assert.ok(Math.hypot(row.at[0]-ship.at[0],row.at[1]-ship.at[1])<15,'actor belongs to service recess');
}
const stats=rows.map(r=>list.find(x=>x.id===r.id));
assert.ok(stats.reduce((n,a)=>n+a.draws,0)<=13&&stats.reduce((n,a)=>n+a.triangles,0)<7500&&stats.reduce((n,a)=>n+a.bytes,0)<224*1024);
let foot=true,lastChoice=null,handles=[],providers=new Set(),quality=0;
const encounter=createCinderCrew({getPlace:()=>p,parent:()=>parent,place:opt=>placeAssets({...opt,provide:(z,f)=>{providers.add(f);return()=>providers.delete(f)},acquire:lib.get,manifest:lib.listing,quality:()=>quality}),interact:h=>{const h2={...h,remove(){handles=handles.filter(x=>x!==h2)}};handles.push(h2);return h2;},onFoot:()=>foot,choose:c=>lastChoice=c});
encounter.load();encounter.load();assert.equal(handles.length,2);assert.equal(providers.size,1);assert.equal(encounter.mounted.mounted,0);
const eye=V3(ship.at[0]+7,ship.y+1.5,ship.at[1]);encounter.update(.016,eye);assert.equal(await encounter.mounted.ready,3);
encounter.update(.033,eye);assert.deepEqual(handles.map(h=>h.zone),['space','space']);
assert.deepEqual(encounter.mounted.group.children.map(o=>o.userData.placementId).sort(),rows.map(r=>r.id).sort());
// Check the actual three simultaneously visible native leases, not merely
// the canonical entries in the registry. Both dialogue actors stay present
// at every tier, while optional freighter detail shares the original cap.
const tierStats=[];
for(const q of [0,1,2,3,0]){
 quality=q;encounter.update(.033,eye);assert.equal(await encounter.mounted.ready,3);encounter.update(.033,eye);
 const mounted=encounter.mounted.group.children;assert.equal(mounted.length,3);assert.ok(mounted.every(o=>o.visible));
 assert.deepEqual(handles.map(h=>h.zone),['space','space'],'both named interactions remain available');
 const shipMesh=mounted.find(o=>o.userData.placementId===ship.id),expected=ship.id+(q===0?'':q===1?'-medium':'-high');assert.equal(shipMesh?.userData.assetVariantId,expected);
 let draws=0,triangles=0;for(const node of mounted)node.traverseVisible(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 const bytes=lib.usage().bytes;
 assert.ok(draws<=13&&triangles<7500&&bytes<224*1024,'original simultaneous Cinder cap q'+q+' '+JSON.stringify({draws,triangles,bytes}));
 tierStats.push({draws,triangles,bytes});
}
assert.ok(tierStats[0].triangles<tierStats[1].triangles&&tierStats[1].triangles<tierStats[2].triangles);assert.deepEqual(tierStats[0],tierStats[4]);assert.deepEqual(tierStats[2],tierStats[3],'Ultra retains all three approved native profiles');
console.log('Cinder simultaneous native quality tiers',JSON.stringify({low:tierStats[0],medium:tierStats[1],high:tierStats[2],ultra:tierStats[3]}));
for(const [i,h] of handles.entries()){
 h.f();assert.equal(lastChoice.name,CINDER_CREW[i].name);assert.equal(lastChoice.opts.length,3);
 lastChoice.opts[0].f();assert.equal(lastChoice.text,CINDER_CREW[i].topics[0][1]);assert.deepEqual(lastChoice.opts.at(-1),{t:'Leave'});
}
foot=false;encounter.update(.016,eye);assert.deepEqual(handles.map(h=>h.zone),['','']);assert.equal(encounter.mounted.mounted,1);
encounter.unload();encounter.unload();assert.equal(handles.length,0);assert.equal(providers.size,0);assert.equal(parent.children.length,0);assert.deepEqual(lib.usage(),{bytes:0,triangles:0,loading:0,queued:0});
console.log('Cinder crew: real GLB assets, clear floor/pads, actual prompts/dialogues, complete lifecycle; '+JSON.stringify(stats.map(a=>({id:a.id,draws:a.draws,triangles:a.triangles,bytes:a.bytes}))));
