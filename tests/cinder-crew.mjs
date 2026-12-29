import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js',import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':any(),apply:()=>any(),set:()=>true,construct:()=>any()});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),localStorage:{getItem:()=>null,setItem:noop}});
const {G,THREE,V3}=await import('../js/core.js'),{buildCapital}=await import('../js/capitals.js'),{createAssetLibrary}=await import('../js/asset-library.js'),{placeAssets,placedBoxes,collisionOf}=await import('../js/asset-places.js'),{createCinderCrew,cinderCrewRows,CINDER_CREW,BEARING_OPTIONS,bearingRecord}=await import('../js/cinder-crew.js');
const Rel=await import('../js/relations.js'),journal=await import('../js/journal.js'),{upgrade}=await import('../js/saves.js');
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
let foot=true,lastChoice=null,handles=[],providers=new Set(),quality=0,player=V3(),saves=0;
const encounter=createCinderCrew({getPlace:()=>p,parent:()=>parent,place:opt=>placeAssets({...opt,provide:(z,f)=>{providers.add(f);return()=>providers.delete(f)},acquire:lib.get,manifest:lib.listing,quality:()=>quality}),interact:h=>{const h2={...h,remove(){handles=handles.filter(x=>x!==h2)}};handles.push(h2);return h2;},onFoot:()=>foot,choose:c=>lastChoice=c,playerPos:()=>player,save:()=>saves++});
encounter.load();encounter.load();assert.equal(handles.length,2);assert.equal(providers.size,1);assert.equal(encounter.mounted.mounted,0);
const eye=V3(ship.at[0]+7,ship.y+1.5,ship.at[1]);encounter.update(.016,eye);assert.equal(await encounter.mounted.ready,3);
encounter.update(.033,eye);assert.deepEqual(handles.map(h=>h.zone),['space','space']);
assert.deepEqual(encounter.mounted.group.children.map(o=>o.userData.placementId).sort(),rows.map(r=>r.id).sort());
// Check the actual three simultaneously visible native leases, not merely
// the canonical entries in the registry. Both dialogue actors stay present
// at every tier, while optional freighter detail shares the original cap.
const tierStats=[];
for(const q of [0,1,2,0]){
 quality=q;encounter.update(.033,eye);assert.equal(await encounter.mounted.ready,3);encounter.update(.033,eye);
 const mounted=encounter.mounted.group.children;assert.equal(mounted.length,3);assert.ok(mounted.every(o=>o.visible));
 assert.deepEqual(handles.map(h=>h.zone),['space','space'],'both named interactions remain available');
 const shipMesh=mounted.find(o=>o.userData.placementId===ship.id),expected=ship.id;assert.equal(shipMesh?.userData.assetVariantId,expected);
 let draws=0,triangles=0;for(const node of mounted)node.traverseVisible(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 const bytes=lib.usage().bytes;
 assert.ok(draws<=13&&triangles<7500&&bytes<224*1024,'original simultaneous Cinder cap q'+q+' '+JSON.stringify({draws,triangles,bytes}));
 tierStats.push({draws,triangles,bytes});
}
assert.ok(tierStats.every(m=>JSON.stringify(m)===JSON.stringify(tierStats[0])),'original canonical Cinder set stays in its unchanged budget at every graphics quality');
console.log('Cinder simultaneous native quality tiers',JSON.stringify({low:tierStats[0],medium:tierStats[1],high:tierStats[2]}));
G.flags={unrelated:{retained:true}};G.credits=1234;G.story=99;G.journal=undefined;
const passiveSnapshot=()=>JSON.stringify({flags:G.flags,credits:G.credits,story:G.story,journal:G.journal,saves}),passive=passiveSnapshot();
for(const [i,h] of handles.entries()){
 player.copy(h.pos);h.f();assert.equal(lastChoice.name,CINDER_CREW[i].name);assert.equal(lastChoice.opts.length,i===0?4:3);
 assert.deepEqual(lastChoice.opts.slice(0,2).map(o=>o.t),CINDER_CREW[i].topics.map(t=>t[0]),'both original topic choices unchanged');
 for(const [j,topic] of CINDER_CREW[i].topics.entries()){lastChoice.opts[j].f();assert.equal(lastChoice.text,topic[1]);assert.deepEqual(lastChoice.opts.at(-1),{t:'Leave'});}
 assert.equal(passiveSnapshot(),passive,'both passive topics preserve every existing state field');
}
const opt=label=>{const o=lastChoice.opts.find(x=>x.t===label);assert.ok(o,label);return o;};
const visit=i=>{const h=handles[i];player.copy(h.pos);h.f();};
const recover=()=>{const save=upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,flags:G.flags,credits:G.credits,owned:['kestrel']})),{kestrel:1});G.flags=save.flags;G.credits=save.credits;journal.journalLoad(journal.journalSave());};
for(const policy of ['check','hold']){
 G.flags={unrelated:{retained:true}};G.journal=undefined;saves=0;
 assert.deepEqual(bearingRecord(),{step:0,choice:null});
 visit(0);const start=opt(BEARING_OPTIONS.start);
 player.x+=12;start.f();assert.equal(bearingRecord().step,0);assert.equal(saves,0,'remote stale callback denied');
 player.copy(handles[0].pos);foot=false;start.f();assert.equal(bearingRecord().step,0,'off-deck stale callback denied');foot=true;
 start.f();assert.equal(bearingRecord().step,1);assert.equal(saves,1);assert.ok(Rel.knownContacts().some(c=>c.id==='sefna-arel'&&c.name==='Sefna Arel'));recover();
 visit(0);assert.match(lastChoice.text,/waiting to hear/);assert.ok(!lastChoice.opts.some(o=>o.t===BEARING_OPTIONS.check));start.f();assert.equal(saves,1,'start cannot repeat');
 visit(1);opt(BEARING_OPTIONS.hear).f();assert.equal(bearingRecord().step,2);assert.equal(saves,2);assert.ok(Rel.knownContacts().some(c=>c.id==='ilan-oss'&&c.name==='Ilan Oss'));recover();
 visit(0);const decision=opt(BEARING_OPTIONS[policy]);player.copy(handles[1].pos);decision.f();assert.equal(bearingRecord().step,2,'other resident proximity cannot settle the choice');
 visit(0);opt(BEARING_OPTIONS[policy]).f();assert.deepEqual(bearingRecord(),{step:3,choice:policy});
 assert.equal(Rel.value('sefna-arel'),policy==='check'?9:13);assert.equal(Rel.value('ilan-oss'),policy==='check'?13:9);
 assert.ok(journal.unlocked('cinder-bearing-'+policy));assert.equal(G.credits,1234);assert.equal(G.story,99);assert.equal(saves,3);assert.deepEqual(G.flags.unrelated,{retained:true});
 const completed=passiveSnapshot();decision.f();assert.equal(passiveSnapshot(),completed,'stale final option cannot change prior consent');
 recover();for(let i=0;i<2;i++){visit(i);assert.match(lastChoice.text,policy==='check'?(i?/honest estimate/:/conditional/):(i?/slot can go/:/slot we could not use/));assert.deepEqual(lastChoice.opts.map(o=>o.t),[...CINDER_CREW[i].topics.map(t=>t[0]),'Leave']);lastChoice.opts[0].f();assert.equal(lastChoice.text,CINDER_CREW[i].topics[0][1]);}
 assert.deepEqual(bearingRecord(),{step:3,choice:policy});assert.equal(saves,3);assert.equal(G.credits,1234);
}
console.log('Cinder Bearing Held: both prior passive topics remain read-only; real two native contact handles, physical/flight range, consent order, both durable relationship outcomes, codex, save recovery, no duplicated event or currency');
foot=false;encounter.update(.016,eye);assert.deepEqual(handles.map(h=>h.zone),['','']);assert.equal(encounter.mounted.mounted,1);
encounter.unload();encounter.unload();assert.equal(handles.length,0);assert.equal(providers.size,0);assert.equal(parent.children.length,0);assert.deepEqual(lib.usage(),{bytes:0,triangles:0,loading:0,queued:0});
console.log('Cinder crew: real GLB assets, clear floor/pads, actual prompts/dialogues, complete lifecycle; '+JSON.stringify(stats.map(a=>({id:a.id,draws:a.draws,triangles:a.triangles,bytes:a.bytes}))));
